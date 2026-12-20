import test from 'node:test';
import assert from 'node:assert/strict';

import { createTimeController, TICK_DURATION_MS } from '../src/time.js';
import { exportSaveCode, importSaveCode } from '../src/save.js';
import { ROOMS, EVENTS_POOL, VIP_HEISTS, BOSS_MISSIONS, ROOM_INTERACTIVE_EVENTS } from '../src/data.js';
import {
  renderBuildingCrownSvg,
  renderRoomSceneSvg,
  renderStreetSceneSvg
} from '../src/art.js';
import {
  fnv1a32,
  isAllowedDomain,
  redeemPromoCode,
  detectInAppBrowser,
  FANPAGE_SIGN_TEXT
} from '../src/codes.js';

import {
  INITIAL_STATE,
  createInitialState,
  migrateState,
  getCalendar,
  getActiveCombos,
  getRoomCleanCap,
  getEffectiveRoomCost,
  getUnlockedFeatures,
  computeNotificationBadges,
  buildRoom,
  upgradeRoom,
  demolishRoom,
  setLaunderTarget,
  unlockScript,
  setRoomScript,
  startRdCraft,
  hireStaff,
  investigateStaff,
  buyResource,
  upgradeBuilding,
  buyConnection,
  useShredderBurn,
  relocateBase,
  sabotageRival,
  toggleOverdrive,
  takeLoan,
  repayDebt,
  resolveRaid,
  resolveEvent,
  canExecuteVipHeist,
  pickVipHeist,
  resolveVipHeist,
  pickInteractiveRoomEvent,
  tapRoomBubble,
  getCurrentMissionStatus,
  claimMissionReward,
  claimBossMission,
  isEventEligible,
  pickRandomEvent,
  getEventChoiceAvailability,
  getDirtySpendHeat,
  canAffordCost,
  retireNow,
  tickWeek
} from '../src/engine.js';

// Deterministic neutral RNG (never triggers random events/news/snitch unless tested explicitly)
const QUIET_RNG = () => 0.99;

test('240-week calendar, Payday week 4 bonus/expenses, and Overdrive week-4 lock', () => {
  assert.deepEqual(getCalendar(1), { year: 1, month: 1, weekOfMonth: 1 });
  assert.deepEqual(getCalendar(4), { year: 1, month: 1, weekOfMonth: 4 });
  assert.deepEqual(getCalendar(49), { year: 2, month: 1, weekOfMonth: 1 });
  assert.deepEqual(getCalendar(240), { year: 5, month: 12, weekOfMonth: 4 });

  let state = createInitialState({ archetype: 'sales' });

  // Overdrive blocked on week 1
  const odBlocked = toggleOverdrive(state, true);
  assert.equal(odBlocked.ok, false);
  assert.equal(odBlocked.error, 'ONLY_ON_PAYDAY_WEEK');

  // Advance to week 4
  state.week = 4;
  state.dirtyCash = 50_000;
  state.debt = 30_000; // 10% monthly interest = 3,000
  const odOk = toggleOverdrive(state, true);
  assert.equal(odOk.ok, true);
  assert.equal(odOk.state.overdriveActive, true);

  const { state: afterW4, report } = tickWeek(odOk.state, QUIET_RNG);
  assert.equal(report.payday, true);
  assert.equal(report.monthlySummary.rent, 4_000);
  assert.equal(report.monthlySummary.salaries, 2_500);
  assert.equal(report.monthlySummary.interest, 3_000);
  assert.equal(report.monthlySummary.totalDue, 9_500);
  assert.equal(afterW4.overdriveActive, false);
  assert.equal(afterW4.week, 5);
});

test('dual-wallet laundering and over-laundering Heat penalty (+3 per 10,000 over cap)', () => {
  let state = createInitialState({ archetype: 'insider' });
  // Remove ops room so only F1 laundry runs
  delete state.rooms.F2_0;
  state.dirtyCash = 50_000;
  // Laundry cap is 30,000; setting target to 50,000 overflows by 20,000 -> +6 Heat
  state = setLaunderTarget(state, 'F1_0', 50_000).state;

  const { state: next, report } = tickWeek(state, QUIET_RNG);
  assert.equal(report.legitEarned, 2_500);
  assert.equal(report.laundered, 50_000);
  assert.equal(report.overLaunderHeat, 6);
  assert.equal(next.cleanCash, 52_500);
  assert.equal(next.stats.totalCleanFromFront, 2_500);
  assert.equal(next.stats.totalCleanFromScam, 50_000);
  assert.ok(next.heat > 0);
});

test('script freshness decays when used (sales 20% slower) and recovers when idle', () => {
  let state = createInitialState({ archetype: 'sales' });
  state.dirtyCash = 50_000;
  state = unlockScript(state, 'sc_romance').state;
  state.scripts.sc_romance.freshness = 50;

  // F2_0 uses sc_parcel, sc_romance is idle
  const { state: next } = tickWeek(state, QUIET_RNG);
  // sales decays 4 * 1 * 0.8 = 3.2 -> 96.8
  assert.equal(next.scripts.sc_parcel.freshness, 96.8);
  // idle recovers +2 -> 52
  assert.equal(next.scripts.sc_romance.freshness, 52);
});

test('Tier 2+ resource bottlenecks halt ops rooms when sims, leads, or mules run out', () => {
  let state = createInitialState({ archetype: 'tech' });
  state.cleanCash = 100_000;
  state = upgradeBuilding(state).state;
  assert.equal(state.buildingTier, 2);

  // Tech archetype gets 25% discount on B1 rooms (sim_farm 25,000 -> 18,750)
  assert.equal(getEffectiveRoomCost(state, 'sim_farm'), 18_750);

  // Zero mules should halt F2_0
  state.resources.mules = 0;
  const { report: repNoMules } = tickWeek(state, QUIET_RNG);
  assert.equal(repNoMules.dirtyEarned, 0);
  assert.ok(repNoMules.haltedRooms.includes('F2_0'));

  // Zero sims should also halt F2_0
  state.resources.mules = 2;
  state.resources.sims = 0;
  const { report: repNoSims } = tickWeek(state, QUIET_RNG);
  assert.equal(repNoSims.dirtyEarned, 0);
  assert.ok(repNoSims.haltedRooms.includes('F2_0'));

  // Buying sims restores production
  state.dirtyCash = 20_000;
  state = buyResource(state, 'sims', 1).state;
  assert.equal(state.resources.sims, 50);
  const { report: repOk } = tickWeek(state, QUIET_RNG);
  assert.ok(repOk.dirtyEarned > 0);
  assert.equal(repOk.haltedRooms.length, 0);
});

test('room combos activate properly (boba_cover, clean_sweep, underground_loop, voice_romance)', () => {
  let state = createInitialState({ archetype: 'tech' });
  state.buildingTier = 3;
  state.dirtyCash = 500_000;

  state = buildRoom(state, 'F1_1', 'boba').state;
  state = buildRoom(state, 'F1_2', 'laundry').state;
  state = buildRoom(state, 'F2_1', 'romance_chat').state;
  state = buildRoom(state, 'F2_2', 'ai_voice').state;
  state = buildRoom(state, 'B1_0', 'shredder').state;
  state = buildRoom(state, 'B1_1', 'sim_farm').state;
  state = buildRoom(state, 'B1_2', 'data_scrape').state;

  const combos = getActiveCombos(state);
  assert.equal(combos.cleanSweep, true);
  assert.equal(combos.undergroundLoop, true);
  assert.equal(combos.voiceRomanceFloors.has('F2'), true);
  assert.equal(combos.bobaCoverKeys.has('F1_1'), true);

  // Boba clean cap = 65,000 * 1.2 = 78,000
  assert.equal(getRoomCleanCap(state, 'F1_1'), 78_000);
});

test('R&D crafting takes 2 weeks and unlocks crafted script in codex', () => {
  let state = createInitialState();
  state.buildingTier = 2;
  state.dirtyCash = 200_000;
  state = buildRoom(state, 'B1_0', 'rd_lab').state;
  state = unlockScript(state, 'sc_crypto').state;

  const res = startRdCraft(state, 'sc_vip_parcel');
  assert.equal(res.ok, true);
  assert.equal(res.state.rdQueue.weeksLeft, 2);

  const t1 = tickWeek(res.state, QUIET_RNG).state;
  assert.equal(t1.rdQueue.weeksLeft, 1);
  assert.equal(Boolean(t1.scripts.sc_vip_parcel?.unlocked), false);

  const t2 = tickWeek(t1, QUIET_RNG).state;
  assert.equal(t2.rdQueue, null);
  assert.equal(t2.scripts.sc_vip_parcel.unlocked, true);
  assert.ok(t2.codex.scriptsCrafted.includes('sc_vip_parcel'));
});

test('snitch system adds +2.5 Heat/wk, reveals clues, and handles catch vs wrong accusation', () => {
  let state = createInitialState();
  state.buildingTier = 2;
  state.dirtyCash = 100_000;
  state.heat = 40;
  state.staff[0].loyalty = 20;

  // Force RNG = 0.01 so snitch emerges
  const { state: s1 } = tickWeek(state, () => 0.01);
  assert.equal(s1.staff[0].isSnitch, true);
  assert.equal(s1.staff[0].cluesRevealed.length, 1);

  // Hire innocent staff and test wrong accusation (-20 morale)
  const hired = hireStaff(s1, { name: 'น้องบี', trait: 'veteran', skill: 1 }, QUIET_RNG);
  assert.equal(hired.ok, true);
  const wrong = investigateStaff(hired.state, hired.staff.id);
  assert.equal(wrong.ok, true);
  assert.equal(wrong.caught, false);
  assert.equal(wrong.state.morale, hired.state.morale - 20);

  // Catch real snitch with hush money -> Heat -15, snitchesCaught +1
  const heatBeforeCatch = wrong.state.heat;
  const caught = investigateStaff(wrong.state, 'st_1', { payHushMoney: true });
  assert.equal(caught.ok, true);
  assert.equal(caught.caught, true);
  assert.equal(caught.paidHush, true);
  assert.equal(caught.state.stats.snitchesCaught, 1);
  assert.equal(caught.state.heat, Math.max(0, heatBeforeCatch - 15));
});

test('Heat 100% triggers Police Raid (bribe/relocate/surrender) and copInformant gives 2-week warning', () => {
  let state = createInitialState({ archetype: 'insider' });
  state.cleanCash = 100_000;
  // Insider gets free copInformant at Tier 2
  state = upgradeBuilding(state).state;
  assert.equal(state.connections.copInformant, true);

  state.heat = 100;
  // Week 1 at 100% with informant -> warning (raidAlertWeeks = 2), no raid yet
  const w1 = tickWeek(state, QUIET_RNG);
  assert.equal(w1.report.raidTriggered, false);
  assert.equal(w1.state.raidAlertWeeks, 2);

  // Shredder emergency burn lowers Heat and clears alert
  let withShredder = buildRoom({ ...w1.state, dirtyCash: 100_000 }, 'B1_0', 'shredder').state;
  withShredder = useShredderBurn(withShredder).state;
  assert.equal(withShredder.heat, 88);
  assert.equal(withShredder.raidAlertWeeks, 0);

  // Without informant, Heat 100% triggers raid immediately
  let noInformant = createInitialState();
  noInformant.heat = 100;
  noInformant.dirtyCash = 150_000;
  const raided = tickWeek(noInformant, QUIET_RNG);
  assert.equal(raided.report.raidTriggered, true);
  assert.equal(raided.state.pendingEvent.type, 'police_raid');

  // Bribe lowers Heat to 50%
  const bribed = resolveRaid(raided.state, 'bribe');
  assert.equal(bribed.ok, true);
  assert.equal(bribed.state.heat, 50);

  // Relocate lowers Heat to 15% and increments relocations
  const relocated = resolveRaid(raided.state, 'relocate');
  assert.equal(relocated.ok, true);
  assert.equal(relocated.state.heat, 15);
  assert.equal(relocated.state.stats.relocations, 1);

  // Surrender triggers Ending B_ARRESTED
  const surrendered = resolveRaid(raided.state, 'surrender');
  assert.equal(surrendered.ok, true);
  assert.equal(surrendered.state.ending, 'B_ARRESTED');
});

test('Anti-softlock: informal loan cap (150k), repay debt, and demolish 50% refund', () => {
  let state = createInitialState();
  state.dirtyCash = 0;

  for (let i = 0; i < 5; i += 1) {
    const res = takeLoan(state);
    assert.equal(res.ok, true);
    state = res.state;
  }
  assert.equal(state.debt, 150_000);
  assert.equal(state.dirtyCash, 150_000);

  // 6th loan blocked at cap
  const capped = takeLoan(state);
  assert.equal(capped.ok, false);
  assert.equal(capped.error, 'MAX_DEBT_REACHED');

  // Repay partial debt
  const repaid = repayDebt(state, 50_000);
  assert.equal(repaid.ok, true);
  assert.equal(repaid.state.debt, 100_000);
  assert.equal(repaid.state.dirtyCash, 100_000);

  // Demolish F2_0 (parcel_call cost 10,000 -> refund 5,000)
  const demo = demolishRoom(repaid.state, 'F2_0');
  assert.equal(demo.ok, true);
  assert.equal(demo.refund, 5_000);
  assert.equal(demo.state.rooms.F2_0, undefined);
  assert.equal(demo.state.staff[0].roomKey, null);
});

test('All 3 Endings (A_RETIRED, B_ARRESTED, C_LEGIT) resolve accurately', () => {
  // Ending A: >= 5M cleanCash with more scam laundered than front legit
  let sA = createInitialState();
  sA.cleanCash = 5_100_000;
  sA.stats.totalCleanFromScam = 4_000_000;
  sA.stats.totalCleanFromFront = 1_100_000;
  const resA = retireNow(sA);
  assert.equal(resA.ok, true);
  assert.equal(resA.ending, 'A_RETIRED');

  // Ending C: week 240 with totalCleanFromFront > totalCleanFromScam
  let sC = createInitialState();
  sC.week = 240;
  delete sC.rooms.F2_0;
  sC.dirtyCash = 0;
  sC.stats.totalCleanFromFront = 900_000;
  sC.stats.totalCleanFromScam = 100_000;
  const resC = tickWeek(sC, QUIET_RNG);
  assert.equal(resC.state.ending, 'C_LEGIT');

  // Ending B: week 240 with < 5M cleanCash and scam > front
  let sB = createInitialState();
  sB.week = 240;
  sB.cleanCash = 1_200_000;
  sB.stats.totalCleanFromScam = 1_000_000;
  sB.stats.totalCleanFromFront = 200_000;
  const resB = tickWeek(sB, QUIET_RNG);
  assert.equal(resB.state.ending, 'B_ARRESTED');
});

test('migrateState safely recovers partial or corrupted saves without NaN', () => {
  const broken = {
    version: '0.0.1',
    week: 'not-a-number',
    dirtyCash: NaN,
    cleanCash: -500,
    heat: 999,
    resources: { leads: NaN },
    rooms: { INVALID: { type: 'unknown' }, F1_0: { type: 'laundry', level: 99 } }
  };

  const migrated = migrateState(broken);
  assert.equal(migrated.week, 1);
  assert.equal(migrated.dirtyCash, INITIAL_STATE.dirtyCash);
  assert.equal(migrated.cleanCash, 0);
  assert.equal(migrated.heat, 100);
  assert.equal(migrated.resources.leads, 60);
  assert.equal(migrated.rooms.INVALID, undefined);
  assert.equal(migrated.rooms.F1_0.level, 3);
  assert.equal(Number.isNaN(migrated.morale), false);
});

test('fragile staff doubles morale penalty on victim-scold event', () => {
  let state = createInitialState();
  state.staff[0].trait = 'fragile';
  state.morale = 80;
  state.pendingEvent = {
    id: 'ev_angry_auntie',
    title: 'ป้าข้างบ้านโทรมาด่ากลับ!',
    isVictimScold: true,
    choices: [{ label: 'ปล่อยผ่าน', dirtyCash: 0, morale: -8, heat: 2 }]
  };
  const res = resolveEvent(state, 0);
  assert.equal(res.ok, true);
  assert.equal(res.state.morale, 64); // 80 - 16
});

test('Auto-Tick 1x/2x timing and Smart Auto-Pause preserve progress cleanly', () => {
  const ctrl = createTimeController(1);
  assert.equal(TICK_DURATION_MS[1], 3500);
  assert.equal(TICK_DURATION_MS[2], 1750);

  // Advance 1750ms at 1x -> 50% progress, 0 ticks
  for (let i = 0; i < 7; i += 1) {
    assert.equal(ctrl.advance(250), 0);
  }
  assert.equal(ctrl.getProgress(), 0.5);

  // Auto-pause on modal, event, monthly report, placement, visibility hidden, pointerHeld
  for (const flag of ['modalOpen', 'eventPending', 'monthlyReportOpen', 'placementMode', 'hidden', 'pointerHeld']) {
    ctrl.setPauseFlag(flag, true);
    assert.equal(ctrl.isRunning(), false);
    assert.equal(ctrl.advance(250), 0);
    assert.equal(ctrl.getProgress(), 0.5); // Gauge preserved!
    ctrl.setPauseFlag(flag, false);
  }

  // Resume and finish the remaining 1750ms -> triggers 1 tick
  let ticks = 0;
  for (let i = 0; i < 7; i += 1) {
    ticks += ctrl.advance(250);
  }
  assert.equal(ticks, 1);

  // Switch to 2x (1750ms/week) -> 7 * 250ms triggers 1 tick
  ctrl.setSpeed(2);
  let fastTicks = 0;
  for (let i = 0; i < 7; i += 1) {
    fastTicks += ctrl.advance(250);
  }
  assert.equal(fastTicks, 1);
});

test('Export/Import transfer code round-trips Thai state and rejects corrupt codes', () => {
  const original = createInitialState({ bossName: 'บอสสายเทา', archetype: 'tech' });
  original.week = 55;
  original.cleanCash = 420_000;

  const code = exportSaveCode(original);
  assert.ok(code.startsWith('SOT1:'));

  const imported = importSaveCode(code);
  assert.equal(imported.ok, true);
  assert.equal(imported.state.bossName, 'บอสสายเทา');
  assert.equal(imported.state.archetype, 'tech');
  assert.equal(imported.state.week, 55);
  assert.equal(imported.state.cleanCash, 420_000);

  const bad = importSaveCode('INVALID_CODE');
  assert.equal(bad.ok, false);
});

test('Progressive Onboarding unlocks cleanly from Tier 1 -> Tier 2 -> Tier 3', () => {
  // Tier 1 (Year 1): resources, snitch, R&D, connections, rivals all hidden
  let state = createInitialState({ archetype: 'insider' });
  let u1 = getUnlockedFeatures(state);
  assert.equal(u1.resources, false);
  assert.equal(u1.snitchSystem, false);
  assert.equal(u1.rdLab, false);
  assert.equal(u1.connections, false);
  assert.equal(u1.rivals, false);

  // Upgrade to Tier 2: unlocks resources, snitch, R&D, B1 + insider free copInformant
  state.cleanCash = 100_000;
  state = upgradeBuilding(state).state;
  const u2 = getUnlockedFeatures(state);
  assert.equal(state.buildingTier, 2);
  assert.equal(u2.resources, true);
  assert.equal(u2.snitchSystem, true);
  assert.equal(u2.rdLab, true);
  assert.equal(u2.connections, true); // insider free informant
  assert.equal(u2.fullConnections, false);
  assert.equal(u2.rivals, false);

  // Tier 3 blocked before Year 3 (week 97)
  state.cleanCash = 400_000;
  const blockedT3 = upgradeBuilding(state);
  assert.equal(blockedT3.ok, false);
  assert.equal(blockedT3.error, 'YEAR_3_REQUIRED');

  // At Year 3 (week 97): upgrade to Tier 3 unlocks fullConnections + rivals
  state.week = 97;
  state = upgradeBuilding(state).state;
  const u3 = getUnlockedFeatures(state);
  assert.equal(state.buildingTier, 3);
  assert.equal(u3.fullConnections, true);
  assert.equal(u3.rivals, true);
  assert.ok(state.rivals.length >= 2);
});

test('Phase 3 Flows: voluntary relocateBase, rival sabotage actions, and hush vs expose firing', () => {
  let state = createInitialState({ archetype: 'sales' });
  state.week = 97;
  state.buildingTier = 3;
  state.dirtyCash = 500_000;
  state.heat = 88;
  state.rivals = [
    { id: 'rv_1', name: 'แก๊งตึกแดง', power: 50, hostility: 75, raidedWeeksLeft: 0 }
  ];

  // Buy relocator connection (30% discount on relocate cost: 90,000 * 3 * 0.7 = 189,000)
  state = buyConnection(state, 'relocator').state;
  const reloc = relocateBase(state);
  assert.equal(reloc.ok, true);
  assert.equal(reloc.cost, 189_000);
  assert.equal(reloc.state.heat, 15);
  assert.equal(reloc.state.stats.relocations, 1);

  // Rival sabotage: tip_police -> raidedWeeksLeft = 4
  const tipped = sabotageRival(reloc.state, 'rv_1', 'tip_police', QUIET_RNG);
  assert.equal(tipped.ok, true);
  assert.equal(tipped.state.rivals[0].raidedWeeksLeft, 4);

  // Rival sabotage: bot_spam -> power -10, hostility -20
  const spammed = sabotageRival(tipped.state, 'rv_1', 'bot_spam', QUIET_RNG);
  assert.equal(spammed.ok, true);
  assert.equal(spammed.state.rivals[0].power, 40);

  // Rival sabotage: poach_staff -> adds skill-2 staff member
  const staffBefore = spammed.state.staff.length;
  const poached = sabotageRival(spammed.state, 'rv_1', 'poach_staff', QUIET_RNG);
  assert.equal(poached.ok, true);
  assert.equal(poached.state.staff.length, staffBefore + 1);
  assert.equal(poached.staff.skill, 2);

  // Firing snitch WITHOUT hush money exposes player (+10 Heat after -15 relief = net -5)
  const snitchState = poached.state;
  snitchState.heat = 50;
  snitchState.staff[0].isSnitch = true;
  const exposed = investigateStaff(snitchState, snitchState.staff[0].id, { payHushMoney: false });
  assert.equal(exposed.ok, true);
  assert.equal(exposed.caught, true);
  assert.equal(exposed.paidHush, false);
  assert.equal(exposed.state.heat, 45);
});

test('Notification Badges trigger accurately for low sims, snitch clues, stale scripts, and upgrades', () => {
  // Fresh Tier 1 with low dirtyCash -> no badges
  let state = createInitialState();
  state.dirtyCash = 5_000;
  state.cleanCash = 0;
  let b = computeNotificationBadges(state);
  assert.equal(b.build, false);
  assert.equal(b.staff, false);
  assert.equal(b.scripts, false);

  // Enough cleanCash for Tier 2 upgrade -> build badge ON
  state.cleanCash = 80_000;
  b = computeNotificationBadges(state);
  assert.equal(b.build, true);
  assert.equal(b.details.canUpgradeTier, true);

  // Tier 2 low sims -> staff badge ON
  state = upgradeBuilding(state).state;
  state.resources.sims = 10;
  b = computeNotificationBadges(state);
  assert.equal(b.staff, true);
  assert.equal(b.details.lowSims, true);

  // Restore sims, add snitch clue -> staff badge ON
  state.resources.sims = 50;
  state.staff[0].cluesRevealed = ['แอบถ่ายรูปบอร์ดรายชื่อ'];
  b = computeNotificationBadges(state);
  assert.equal(b.staff, true);
  assert.equal(b.details.hasSnitchClue, true);

  // Stale script < 30% -> scripts badge ON
  state.scripts.sc_parcel.freshness = 25;
  b = computeNotificationBadges(state);
  assert.equal(b.scripts, true);
  assert.equal(b.details.staleScript, true);
});

test('Phase 4 SVG+ Art renders all 3 building tiers, all 12 rooms, street telemetry, with zero heavy filters', () => {
  // 3 Building Tiers with reserved fanpage signboard slot
  for (const tier of [1, 2, 3]) {
    const svg = renderBuildingCrownSvg(tier, 'บอสเทา', 'เพจสายเทา');
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes('data-slot="fanpage-signboard"'));
    assert.ok(!svg.includes('<filter'));
  }

  // All 12 room types render cleanly and distinguish staffed vs vacant
  for (const roomId of Object.keys(ROOMS)) {
    const staffed = renderRoomSceneSvg({ type: roomId, level: 2, staffId: 'st_1' });
    const vacant = renderRoomSceneSvg({ type: roomId, level: 1, staffId: null });
    assert.ok(staffed.includes('<svg'));
    assert.ok(!staffed.includes('<filter'));
    if (ROOMS[roomId].zone === 'ops') {
      assert.notEqual(staffed, vacant);
    }
  }

  // Street visual telemetry across 3 Heat ranges
  const sLow = renderStreetSceneSvg(20);
  const sMid = renderStreetSceneSvg(65);
  const sHigh = renderStreetSceneSvg(90);
  assert.equal(sLow.cls, '');
  assert.equal(sMid.cls, 'heat-mid');
  assert.equal(sHigh.cls, 'heat-high');
  assert.ok(!sHigh.svg.includes('<filter'));
});

test('Phase 5 Promo Codes: FNV-1a verification, duplicate guard, Soft Domain Lock, and In-App detection', () => {
  // Verify FNV-1a determinism & domain lock
  assert.equal(fnv1a32('SHADYSTART'), '229fcab6');
  assert.equal(isAllowedDomain('bothklon.github.io'), true);
  assert.equal(isAllowedDomain('localhost'), true);
  assert.equal(isAllowedDomain('copycat-site.example'), false);

  let state = createInitialState();

  // Blocked on unauthorized mirror domain
  const blocked = redeemPromoCode(state, 'SHADYSTART', { hostname: 'copycat-site.example' });
  assert.equal(blocked.ok, false);
  assert.equal(blocked.error, 'DOMAIN_LOCKED');

  // Redeem code 1 (case-insensitive + whitespace tolerant): +20,000 dirtyCash
  const r1 = redeemPromoCode(state, '  shadystart ', { hostname: 'bothklon.github.io' });
  assert.equal(r1.ok, true);
  assert.equal(r1.state.dirtyCash, state.dirtyCash + 20_000);

  // Duplicate redemption blocked
  const dup = redeemPromoCode(r1.state, 'SHADYSTART', { hostname: 'bothklon.github.io' });
  assert.equal(dup.ok, false);
  assert.equal(dup.error, 'ALREADY_REDEEMED');

  // Redeem code 2: +50 sims, +50 leads, +1 mule
  const r2 = redeemPromoCode(r1.state, 'GHOSTSIM50', { hostname: 'bothklon.github.io' });
  assert.equal(r2.ok, true);
  assert.equal(r2.state.resources.sims, r1.state.resources.sims + 50);
  assert.equal(r2.state.resources.leads, r1.state.resources.leads + 50);
  assert.equal(r2.state.resources.mules, r1.state.resources.mules + 1);

  // Redeem code 3: unlocks real fanpage signboard on crown SVG
  const r3 = redeemPromoCode(r2.state, 'BOTHKLONVIP', { hostname: 'bothklon.github.io' });
  assert.equal(r3.ok, true);
  assert.equal(r3.state.fanpageSign, FANPAGE_SIGN_TEXT);
  const crown = renderBuildingCrownSvg(1, 'บอสใหญ่', r3.state.fanpageSign);
  assert.ok(crown.includes('data-unlocked="true"'));
  assert.ok(crown.includes(FANPAGE_SIGN_TEXT));

  // Invalid code rejected cleanly
  const bad = redeemPromoCode(r3.state, 'NOTAREALCODE', { hostname: 'bothklon.github.io' });
  assert.equal(bad.ok, false);
  assert.equal(bad.error, 'INVALID_CODE');

  // In-App Browser detection
  assert.equal(detectInAppBrowser('Mozilla/5.0 [FBAN/FBIOS;FBAV/400.0]').isInApp, true);
  assert.equal(detectInAppBrowser('Mozilla/5.0 Line/13.5.0').isInApp, true);
  assert.equal(detectInAppBrowser('Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36').isInApp, true);
  assert.equal(detectInAppBrowser('Mozilla/5.0 TikTok/33.0.0').isInApp, true);
  assert.equal(detectInAppBrowser('Mozilla/5.0 Safari/604.1').isInApp, false);
});

test('v1.4 Event Pool: 30 satirical events, conditional filtering (minTier/minHeat), and Anti-Repeat Queue (last 10)', () => {
  // 30 total events (4 original + 17 Tier 1+ + 9 conditional special), unique IDs
  assert.equal(EVENTS_POOL.length, 30);
  const uniqueIds = new Set(EVENTS_POOL.map((e) => e.id));
  assert.equal(uniqueIds.size, 30);

  // Conditional filtering: 9 special events require tier >= 2 OR heat >= 40
  const lowState = createInitialState();
  lowState.buildingTier = 1;
  lowState.heat = 20;
  const eligibleLow = EVENTS_POOL.filter((ev) => isEventEligible(lowState, ev));
  assert.equal(eligibleLow.length, 21);

  // Unlocked when tier >= 2 (even with heat < 40)
  const tier2State = createInitialState();
  tier2State.buildingTier = 2;
  tier2State.heat = 10;
  assert.equal(EVENTS_POOL.filter((ev) => isEventEligible(tier2State, ev)).length, 30);

  // Unlocked when heat >= 40 (even at tier 1)
  const highHeatState = createInitialState();
  highHeatState.buildingTier = 1;
  highHeatState.heat = 40;
  assert.equal(EVENTS_POOL.filter((ev) => isEventEligible(highHeatState, ev)).length, 30);

  // Anti-Repeat Queue: never picks any event in recentEvents (last 10)
  const simState = createInitialState();
  simState.buildingTier = 2;
  simState.heat = 50;
  let seed = 1;
  const detRng = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 60; i += 1) {
    const picked = pickRandomEvent(simState, detRng);
    assert.ok(picked);
    assert.equal(
      simState.recentEvents.includes(picked.id),
      false,
      `Event ${picked.id} repeated while still in recentEvents`
    );
    simState.recentEvents = [...simState.recentEvents, picked.id].slice(-10);
    assert.ok(simState.recentEvents.length <= 10);
  }

  // tickWeek records triggered event into recentEvents (max 10) and migrateState handles old saves safely
  const migratedOld = migrateState({ week: 10, dirtyCash: 10_000 });
  assert.deepEqual(migratedOld.recentEvents, []);

  let tickState = createInitialState();
  tickState.week = 2; // non-payday
  const ticked = tickWeek(tickState, () => 0.01);
  assert.ok(ticked.state.pendingEvent);
  assert.equal(ticked.state.recentEvents.length, 1);
  assert.equal(ticked.state.recentEvents[0], ticked.state.pendingEvent.id);
});

test('v1.4 Event Resolution: unaffordable dirtyCash guard, anti-softlock fallback, SIM/cash choice, and 50% gamble', () => {
  // Unaffordable choice 0 is blocked when choice 1 is free
  const evMeter = EVENTS_POOL.find((e) => e.id === 'ev_electric_meter');
  let state = createInitialState();
  state.dirtyCash = 1_000;
  state.pendingEvent = evMeter;
  const availMeter = getEventChoiceAvailability(state, evMeter);
  assert.equal(availMeter[0].selectable, false);
  assert.equal(availMeter[1].selectable, true);
  const blocked = resolveEvent(state, 0);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.error, 'INSUFFICIENT_DIRTY_CASH');
  const fallbackFree = resolveEvent(state, 1);
  assert.equal(fallbackFree.ok, true);
  assert.equal(fallbackFree.state.pendingEvent, null);

  // Anti-softlock: when all choices cost dirtyCash (ev_hia_tom_lunch) and player has 0 dirtyCash, cheapest stays selectable
  const evLunch = EVENTS_POOL.find((e) => e.id === 'ev_hia_tom_lunch');
  let brokeState = createInitialState();
  brokeState.dirtyCash = 0;
  brokeState.pendingEvent = evLunch;
  const availLunch = getEventChoiceAvailability(brokeState, evLunch);
  assert.equal(availLunch[0].selectable, false);
  assert.equal(availLunch[1].selectable, true);
  assert.equal(availLunch[1].fallback, true);
  const lunchRes = resolveEvent(brokeState, 1);
  assert.equal(lunchRes.ok, true);
  assert.equal(lunchRes.state.dirtyCash, 0);
  assert.equal(lunchRes.state.pendingEvent, null);

  // ev_social_detective: prefers -20 sims, falls back to -6,000 dirtyCash
  const evDet = EVENTS_POOL.find((e) => e.id === 'ev_social_detective');
  let detSimState = createInitialState();
  detSimState.resources.sims = 30;
  detSimState.dirtyCash = 10_000;
  detSimState.heat = 50;
  detSimState.pendingEvent = evDet;
  const paidSims = resolveEvent(detSimState, 0);
  assert.equal(paidSims.ok, true);
  assert.equal(paidSims.outcome, 'paid_sims');
  assert.equal(paidSims.state.resources.sims, 10);
  assert.equal(paidSims.state.dirtyCash, 10_000);
  assert.equal(paidSims.state.heat, 42);

  let detCashState = createInitialState();
  detCashState.resources.sims = 5;
  detCashState.dirtyCash = 10_000;
  detCashState.heat = 50;
  detCashState.pendingEvent = evDet;
  const paidCash = resolveEvent(detCashState, 0);
  assert.equal(paidCash.ok, true);
  assert.equal(paidCash.outcome, 'paid_dirty_cash');
  assert.equal(paidCash.state.resources.sims, 5);
  assert.equal(paidCash.state.dirtyCash, 4_000);
  // 50 + 1 (dirty spend heat for 6,000) - 8 (event relief) = 43
  assert.equal(paidCash.state.heat, 43);

  // ev_bank_mule_check: 50% gamble (fail -1 mule / win +5,000 dirtyCash)
  const evBank = EVENTS_POOL.find((e) => e.id === 'ev_bank_mule_check');
  let bankState = createInitialState();
  bankState.resources.mules = 3;
  bankState.dirtyCash = 10_000;
  bankState.pendingEvent = evBank;

  const gambleFail = resolveEvent(bankState, 1, () => 0.1);
  assert.equal(gambleFail.ok, true);
  assert.equal(gambleFail.outcome, 'gamble_fail');
  assert.equal(gambleFail.state.resources.mules, 2);
  assert.equal(gambleFail.state.dirtyCash, 10_000);

  const gambleWin = resolveEvent(bankState, 1, () => 0.9);
  assert.equal(gambleWin.ok, true);
  assert.equal(gambleWin.outcome, 'gamble_win');
  assert.equal(gambleWin.state.resources.mules, 3);
  assert.equal(gambleWin.state.dirtyCash, 15_000);

  // ev_called_real_cop: 50% gamble heat (-2 win / +10 fail)
  const evCop = EVENTS_POOL.find((e) => e.id === 'ev_called_real_cop');
  let copState = createInitialState();
  copState.heat = 20;
  copState.pendingEvent = evCop;
  const copFail = resolveEvent(copState, 1, () => 0.1);
  assert.equal(copFail.ok, true);
  assert.equal(copFail.outcome, 'gamble_fail');
  assert.equal(copFail.state.heat, 30);
  const copWin = resolveEvent(copState, 1, () => 0.9);
  assert.equal(copWin.ok, true);
  assert.equal(copWin.outcome, 'gamble_win');
  assert.equal(copWin.state.heat, 18);

  // ev_vip_leads_sale (+80 leads) & ev_mule_rent_hike (-1 mule clamped >= 0)
  const evLeads = EVENTS_POOL.find((e) => e.id === 'ev_vip_leads_sale');
  let leadsState = createInitialState();
  leadsState.dirtyCash = 20_000;
  leadsState.resources.leads = 10;
  leadsState.pendingEvent = evLeads;
  const boughtLeads = resolveEvent(leadsState, 0);
  assert.equal(boughtLeads.ok, true);
  assert.equal(boughtLeads.state.resources.leads, 90);
  assert.equal(boughtLeads.state.dirtyCash, 12_000);

  const evMule = EVENTS_POOL.find((e) => e.id === 'ev_mule_rent_hike');
  let muleState = createInitialState();
  muleState.resources.mules = 0;
  muleState.pendingEvent = evMule;
  const droppedMule = resolveEvent(muleState, 1);
  assert.equal(droppedMule.ok, true);
  assert.equal(droppedMule.state.resources.mules, 0);
  assert.equal(droppedMule.state.heat, 6);
});

test('v1.4.4 Dual-Wallet Spending: cleanCash (+0 Heat) vs dirtyCash (+Heat formula) and auto-fallback on events/raids', () => {
  // Verify dirty spend Heat formula: Math.min(6, Math.max(1, Math.round(cost / 5000)))
  assert.equal(getDirtySpendHeat(0), 0);
  assert.equal(getDirtySpendHeat(5_000), 1);
  assert.equal(getDirtySpendHeat(10_000), 2);
  assert.equal(getDirtySpendHeat(20_000), 4);
  assert.equal(getDirtySpendHeat(50_000), 6);

  // 1) Paying with cleanCash ('clean'): deducts cleanCash and adds +0 Heat
  let cleanState = createInitialState();
  cleanState.buildingTier = 2;
  cleanState.cleanCash = 200_000;
  cleanState.dirtyCash = 0;
  cleanState.heat = 10;

  const builtClean = buildRoom(cleanState, 'F1_1', 'boba', 'clean'); // 18,000
  assert.equal(builtClean.ok, true);
  assert.equal(builtClean.walletUsed, 'clean');
  assert.equal(builtClean.heatAdded, 0);
  assert.equal(builtClean.state.cleanCash, 182_000);
  assert.equal(builtClean.state.heat, 10);

  const hiredClean = hireStaff(builtClean.state, { skill: 1, name: 'น้องคลีน', wallet: 'clean' }, QUIET_RNG); // 5,000
  assert.equal(hiredClean.ok, true);
  assert.equal(hiredClean.walletUsed, 'clean');
  assert.equal(hiredClean.heatAdded, 0);
  assert.equal(hiredClean.state.cleanCash, 177_000);
  assert.equal(hiredClean.state.heat, 10);

  const scriptClean = unlockScript(hiredClean.state, 'sc_romance', 'clean'); // 8,000
  assert.equal(scriptClean.ok, true);
  assert.equal(scriptClean.state.heat, 10);

  const resClean = buyResource(scriptClean.state, 'sims', 1, 'clean'); // 4,000
  assert.equal(resClean.ok, true);
  assert.equal(resClean.state.heat, 10);

  // 2) Paying with dirtyCash ('dirty'): deducts dirtyCash and adds Heat per formula
  let dirtyState = createInitialState();
  dirtyState.buildingTier = 2;
  dirtyState.cleanCash = 0;
  dirtyState.dirtyCash = 100_000;
  dirtyState.heat = 10;

  const builtDirty = buildRoom(dirtyState, 'F1_1', 'boba', 'dirty'); // 18,000 -> round(3.6) = +4 Heat
  assert.equal(builtDirty.ok, true);
  assert.equal(builtDirty.walletUsed, 'dirty');
  assert.equal(builtDirty.heatAdded, 4);
  assert.equal(builtDirty.state.dirtyCash, 82_000);
  assert.equal(builtDirty.state.heat, 14);

  const hiredDirty = hireStaff(builtDirty.state, { skill: 1, name: 'น้องเทา', wallet: 'dirty' }, QUIET_RNG); // 5,000 -> +1 Heat
  assert.equal(hiredDirty.ok, true);
  assert.equal(hiredDirty.heatAdded, 1);
  assert.equal(hiredDirty.state.heat, 15);

  const upDirty = upgradeRoom(hiredDirty.state, 'F1_1', 'dirty'); // 18,000 * 1.8 = 32,400 -> capped at +6 Heat
  assert.equal(upDirty.ok, true);
  assert.equal(upDirty.heatAdded, 6);
  assert.equal(upDirty.state.heat, 21);

  // 3) Event & Raid auto-fallback to cleanCash (+0 Heat) when dirtyCash is short (anti-softlock)
  const evMeter = EVENTS_POOL.find((e) => e.id === 'ev_electric_meter');
  let evState = createInitialState();
  evState.dirtyCash = 0;
  evState.cleanCash = 20_000;
  evState.heat = 30;
  evState.pendingEvent = evMeter;
  const avail = getEventChoiceAvailability(evState, evMeter);
  assert.equal(avail[0].selectable, true);
  assert.equal(avail[0].willUseCleanFallback, true);
  const evRes = resolveEvent(evState, 0);
  assert.equal(evRes.ok, true);
  assert.equal(evRes.walletUsed, 'clean');
  assert.equal(evRes.heatAdded, 0);
  assert.equal(evRes.state.cleanCash, 15_000);
  assert.equal(evRes.state.heat, 27); // 30 - 3, +0 dirty spend heat

  let raidState = createInitialState();
  raidState.dirtyCash = 0;
  raidState.cleanCash = 50_000;
  raidState.heat = 100;
  raidState.pendingEvent = { id: 'ev_police_raid', type: 'police_raid' };
  assert.equal(canAffordCost(raidState, 30_000, 'dirty', { allowFallback: true }), true);
  const raidRes = resolveRaid(raidState, 'bribe');
  assert.equal(raidRes.ok, true);
  assert.equal(raidRes.walletUsed, 'clean');
  assert.equal(raidRes.state.cleanCash, 20_000);
  assert.equal(raidRes.state.heat, 50);

  // 4) Building tier upgrade still strictly requires cleanCash
  let tierState = createInitialState();
  tierState.cleanCash = 0;
  tierState.dirtyCash = 200_000;
  const blockedTier = upgradeBuilding(tierState);
  assert.equal(blockedTier.ok, false);
  assert.equal(blockedTier.error, 'INSUFFICIENT_CLEAN_CASH');
});

test('v1.5 Fun & Juice: roomOutputs, VIP Heist, Interactive Room Events, Boss Missions, and 18% event rate', () => {
  // 1) roomOutputs returned by tickWeek for ops, front (with launder), and B1 support rooms
  let s = createInitialState();
  s.buildingTier = 2;
  s.dirtyCash = 200_000;
  s = buildRoom(s, 'B1_0', 'sim_farm', 'dirty').state;
  s = buildRoom(s, 'B1_1', 'data_scrape', 'dirty').state;
  s = buildRoom(s, 'B1_2', 'shredder', 'dirty').state;
  const { report } = tickWeek(s, QUIET_RNG);
  assert.ok(report.roomOutputs.F2_0);
  assert.ok(report.roomOutputs.F2_0.dirty > 0);
  assert.equal(report.roomOutputs.F2_0.clean, 0);
  assert.ok(report.roomOutputs.F2_0.label.includes('เทา'));
  assert.ok(report.roomOutputs.F1_0);
  assert.ok(report.roomOutputs.F1_0.clean > 0);
  assert.ok(report.roomOutputs.F1_0.laundered > 0);
  assert.ok(report.roomOutputs.F1_0.label.includes('บาท'));
  assert.ok(report.roomOutputs.F1_0.subLabel.includes('ฟอก +'));
  assert.ok(report.roomOutputs.B1_0.sims > 0);
  assert.ok(report.roomOutputs.B1_1.leads > 0);
  assert.ok(report.roomOutputs.B1_2.heatDelta < 0);
  assert.equal(typeof report.roomOutputs.B1_0.moraleDelta, 'number');

  // 2) VIP Heist: 6 targets, triggers on nextVipWeek, reqScript/reqScripts/reqRoom/reqRooms, accept & skip, anti-repeat
  assert.equal(VIP_HEISTS.length, 6);
  let vipState = createInitialState();
  vipState.week = 7;
  vipState.nextVipWeek = 7;
  vipState.heat = 10;
  const tickedVip = tickWeek(vipState, () => 0.0); // triggers vip_car_tent (reqScript sc_parcel = unlocked)
  assert.equal(tickedVip.report.vipTriggered, true);
  assert.equal(tickedVip.state.pendingEvent?.type, 'vip_heist');
  assert.ok(tickedVip.state.nextVipWeek >= 13 && tickedVip.state.nextVipWeek <= 15);
  assert.equal(canExecuteVipHeist(tickedVip.state, tickedVip.state.pendingEvent).ok, true);

  // reqRooms (any-of) check: vip_art_collector
  const artVip = VIP_HEISTS.find((v) => v.id === 'vip_art_collector');
  assert.equal(canExecuteVipHeist(createInitialState(), artVip).ok, false);
  const withArt = { ...createInitialState(), rooms: { ...createInitialState().rooms, F1_1: { type: 'art_gallery', level: 1 } } };
  assert.equal(canExecuteVipHeist(withArt, artVip).ok, true);

  // reqScripts (any-of) check: vip_newbie_crypto
  const cryptoVip = VIP_HEISTS.find((v) => v.id === 'vip_newbie_crypto');
  assert.equal(canExecuteVipHeist(createInitialState(), cryptoVip).ok, false);
  const withCrypto = { ...createInitialState(), scripts: { sc_parcel: { unlocked: true, freshness: 100 }, sc_crypto: { unlocked: true, freshness: 100 } } };
  assert.equal(canExecuteVipHeist(withCrypto, cryptoVip).ok, true);

  const accepted = resolveVipHeist(tickedVip.state, true);
  assert.equal(accepted.ok, true);
  assert.equal(accepted.outcome, 'completed');
  assert.equal(accepted.state.stats.vipHeistsCompleted, 1);
  assert.equal(accepted.state.dirtyCash, tickedVip.state.dirtyCash + tickedVip.state.pendingEvent.rewardDirty);
  assert.equal(accepted.state.heat, tickedVip.state.heat + tickedVip.state.pendingEvent.heatGain);
  assert.equal(accepted.state.pendingEvent, null);

  // Skip VIP safely without penalty
  let skipState = createInitialState();
  skipState.pendingEvent = { ...VIP_HEISTS[1], type: 'vip_heist' }; // vip_amulet_madam (needs sc_romance)
  assert.equal(canExecuteVipHeist(skipState, skipState.pendingEvent).ok, false);
  assert.equal(resolveVipHeist(skipState, true).ok, false);
  const skipped = resolveVipHeist(skipState, false);
  assert.equal(skipped.ok, true);
  assert.equal(skipped.outcome, 'skipped');
  assert.equal(skipped.state.heat, skipState.heat);
  assert.equal(skipped.state.dirtyCash, skipState.dirtyCash);

  // Pick VIP avoids recentVips
  const nextPick = pickVipHeist(tickedVip.state, () => 0.0);
  assert.notEqual(nextPick.id, tickedVip.state.pendingEvent.id);

  // 3) Interactive Room Events (6 events, 2 choices each, launderAmount & sims/leads)
  assert.equal(ROOM_INTERACTIVE_EVENTS.length, 6);
  const frontEv = pickInteractiveRoomEvent(createInitialState(), 'F1_0', () => 0.0);
  assert.equal(frontEv.type, 'room_interactive');
  assert.equal(frontEv.roomKey, 'F1_0');
  assert.equal(frontEv.choices.length, 2);

  // Test bulk order launderAmount choice
  let bulkState = createInitialState();
  bulkState.dirtyCash = 20_000;
  bulkState.cleanCash = 0;
  bulkState.heat = 10;
  bulkState.pendingEvent = { ...ROOM_INTERACTIVE_EVENTS.find((e) => e.id === 're_bulk_order'), type: 'room_interactive', roomKey: 'F1_0' };
  const bulkRes = resolveEvent(bulkState, 1, QUIET_RNG);
  assert.equal(bulkRes.ok, true);
  assert.equal(bulkRes.state.dirtyCash, 8_000);
  assert.equal(bulkRes.state.cleanCash, 12_000);
  assert.equal(bulkRes.state.heat, 13);

  // Test server overheat sims/leads choice
  let srvState = createInitialState();
  srvState.resources.sims = 10;
  srvState.resources.leads = 10;
  srvState.pendingEvent = { ...ROOM_INTERACTIVE_EVENTS.find((e) => e.id === 're_server_overheat'), type: 'room_interactive', roomKey: 'B1_0' };
  const srvRes = resolveEvent(srvState, 0, QUIET_RNG);
  assert.equal(srvRes.ok, true);
  assert.equal(srvRes.state.resources.sims, 25);
  assert.equal(srvRes.state.resources.leads, 25);

  // Legacy tapRoomBubble still works
  let bubState = createInitialState();
  bubState.buildingTier = 2;
  const b1 = tapRoomBubble(bubState, 'transfer', 'F2_0');
  assert.equal(b1.ok, true);
  assert.equal(b1.dirtyGain, 7_000);

  // 4) Boss Missions: 10 sequential missions + claimBossMission + migrateState safety
  assert.equal(BOSS_MISSIONS.length, 10);
  assert.equal(claimBossMission, claimMissionReward);
  let mState = createInitialState();
  let m0 = getCurrentMissionStatus(mState);
  assert.equal(m0.index, 0);
  assert.equal(m0.completed, false);
  assert.equal(claimBossMission(mState).ok, false);

  // Hire 2nd staff -> Mission 1 ready
  mState = hireStaff(mState, { skill: 1, name: 'น้องสอง', wallet: 'dirty' }, QUIET_RNG).state;
  m0 = getCurrentMissionStatus(mState);
  assert.equal(m0.completed, true);
  const claimed0 = claimBossMission(mState);
  assert.equal(claimed0.ok, true);
  assert.equal(claimed0.state.dirtyCash, mState.dirtyCash + 8_000);
  assert.equal(claimed0.state.missionIndex, 1);

  // 5) Main event trigger rate is 18% (0.17 triggers, 0.19 does not)
  let evRateState = createInitialState();
  evRateState.week = 2;
  evRateState.nextVipWeek = 99;
  const triggered17 = tickWeek(evRateState, () => 0.17);
  assert.ok(triggered17.state.pendingEvent);
  const skipped19 = tickWeek(evRateState, () => 0.19);
  assert.equal(skipped19.state.pendingEvent, null);

  // Old save migration safety (supports recentVipHeists alias)
  const migratedOld = migrateState({ week: 12, dirtyCash: 5000, recentVipHeists: ['vip_car_tent'] });
  assert.equal(migratedOld.missionIndex, 0);
  assert.deepEqual(migratedOld.recentVips, ['vip_car_tent']);
  assert.equal(migratedOld.stats.vipHeistsCompleted, 0);
  assert.equal(migratedOld.stats.bubblesTapped, 0);
});
