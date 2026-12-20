/**
 * Shady Office Tycoon — Headless 1,000-Run Bot Simulation (SPEC.md Section 8)
 * Checks: Winrate (Ending A / B / C), Softlock rate (must be 0%), avg cleanCash & Heat.
 */

import { ECONOMY, ROOMS, SCRIPTS, BUILDING_TIERS } from '../src/data.js';
import {
  createInitialState,
  isTier2Unlocked,
  isTier3Unlocked,
  isPaydayWeek,
  getRoomCleanCap,
  getEffectiveBribeCost,
  getEffectiveRelocateCost,
  buildRoom,
  upgradeRoom,
  setLaunderTarget,
  unlockScript,
  setRoomScript,
  startRdCraft,
  hireStaff,
  assignStaff,
  investigateStaff,
  buyResource,
  upgradeBuilding,
  buyConnection,
  useShredderBurn,
  usePageAdminSpin,
  toggleOverdrive,
  takeLoan,
  repayDebt,
  resolveRaid,
  resolveEvent,
  canExecuteVipHeist,
  resolveVipHeist,
  getCurrentMissionStatus,
  claimMissionReward,
  retireNow,
  tickWeek
} from '../src/engine.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hasAnyNaN(state) {
  return (
    !Number.isFinite(state.dirtyCash) ||
    !Number.isFinite(state.cleanCash) ||
    !Number.isFinite(state.heat) ||
    !Number.isFinite(state.morale) ||
    !Number.isFinite(state.debt)
  );
}

/**
 * Smart player bot with realistic imperfections (occasional over-launder / aggressive play)
 * to verify healthy 65-85% winrate and 0% softlocks.
 */
function runBotStep(state, rng, aggression) {
  let s = state;

  const pickWallet = (st, cost) => {
    const tierReserve =
      st.buildingTier === 1
        ? BUILDING_TIERS[2].upgradeCleanCost
        : st.buildingTier === 2
          ? BUILDING_TIERS[3].upgradeCleanCost
          : 0;
    // Careful players (aggression < 0.62) switch to safe cleanCash when Heat rises;
    // greedy/aggressive players hoard cleanCash for retirement and keep spending dirtyCash (+Heat risk).
    if (aggression < 0.62 && st.heat >= 50 && st.cleanCash >= cost + (st.week < 110 ? tierReserve : 0)) {
      return 'clean';
    }
    return 'dirty';
  };

  // 1. Resolve any pending event or police raid immediately
  if (s.pendingEvent) {
    if (s.pendingEvent.type === 'police_raid') {
      const bribeCost = getEffectiveBribeCost(s);
      const relocCost = getEffectiveRelocateCost(s);
      // Careful players will dip into cleanCash to survive a raid; reckless players only risk dirtyCash
      const canAfford = (c) =>
        aggression < 0.68 ? s.dirtyCash >= c || s.cleanCash >= c : s.dirtyCash >= c;
      // Try emergency loan if short on cash for raid
      if (!canAfford(Math.min(bribeCost, relocCost)) && s.debt + ECONOMY.LOAN_AMOUNT <= ECONOMY.MAX_DEBT) {
        s = takeLoan(s).state;
      }
      if (canAfford(relocCost) && s.week < 215) {
        return resolveRaid(s, 'relocate').state;
      }
      if (canAfford(bribeCost)) {
        return resolveRaid(s, 'bribe').state;
      }
      return resolveRaid(s, 'surrender').state;
    }
    if (s.pendingEvent.type === 'vip_heist') {
      const check = canExecuteVipHeist(s, s.pendingEvent);
      const heatAfter = s.heat + (s.pendingEvent.heatGain || 15);
      const wantAccept = check.ok && heatAfter <= (aggression > 0.5 ? 88 : 75);
      return resolveVipHeist(s, wantAccept).state;
    }
    // Regular satirical event: pick safer choice 0 if affordable, else choice 1
    const c0 = s.pendingEvent.choices?.[0];
    const needCash =
      c0?.dirtyCash < 0
        ? -c0.dirtyCash
        : c0?.simsCost > 0 && s.resources.sims < c0.simsCost
          ? Math.abs(c0.fallbackDirtyCash || 0)
          : 0;
    const evWallet = pickWallet(s, needCash);
    const canPay0 =
      evWallet === 'clean' ? s.cleanCash >= needCash : s.dirtyCash >= needCash + 5_000 || s.cleanCash >= needCash;
    const choiceIdx = canPay0 ? 0 : 1;
    const res = resolveEvent(s, choiceIdx, rng, evWallet);
    return res.ok ? res.state : resolveEvent(s, 1, rng, 'dirty').state;
  }

  // 1.5 Claim completed Boss Mission reward if ready
  if (getCurrentMissionStatus(s).completed) {
    s = claimMissionReward(s).state;
  }

  // 2. Retire as soon as 5,000,000 cleanCash is reached
  if (s.cleanCash >= ECONOMY.GOAL_CLEAN_CASH) {
    return retireNow(s).state;
  }

  // 3. Emergency Heat management
  if (s.heat >= 72) {
    const burned = useShredderBurn(s);
    if (burned.ok) s = burned.state;
  }
  if (s.heat >= 75 && s.connections.pageAdmin) {
    const spun = usePageAdminSpin(s);
    if (spun.ok) s = spun.state;
  }

  // 4. Snitch investigation once 2+ clues are revealed
  const suspect = s.staff.find((m) => m.cluesRevealed.length >= 2);
  if (suspect) {
    s = investigateStaff(s, suspect.id, { payHushMoney: true }).state;
  }

  // 5. Repay debt when flush with dirtyCash, or take loan if broke
  if (s.debt > 0 && s.dirtyCash > 80_000) {
    s = repayDebt(s, Math.min(s.debt, s.dirtyCash - 50_000)).state;
  } else if (s.dirtyCash < 4_000 && s.debt + ECONOMY.LOAN_AMOUNT <= ECONOMY.MAX_DEBT && s.week < 220) {
    s = takeLoan(s).state;
  }

  // 6. Upgrade building tier when cleanCash allows
  if (s.buildingTier === 1 && s.cleanCash >= BUILDING_TIERS[2].upgradeCleanCost) {
    s = upgradeBuilding(s).state;
  } else if (s.buildingTier === 2 && s.cleanCash >= BUILDING_TIERS[3].upgradeCleanCost) {
    s = upgradeBuilding(s).state;
  }

  // 7. Resource management in Tier 2+
  if (isTier2Unlocked(s)) {
    if (s.resources.mules <= 1) {
      const w = pickWallet(s, 12_000);
      const r = buyResource(s, 'mules', 1, w);
      if (r.ok) s = r.state;
    }
    if (s.resources.sims < 40) {
      const w = pickWallet(s, 4_000);
      const r = buyResource(s, 'sims', 1, w);
      if (r.ok) s = r.state;
    }
    if (s.resources.leads < 35) {
      const w = pickWallet(s, 4_500);
      const r = buyResource(s, 'leads', 1, w);
      if (r.ok) s = r.state;
    }
  }

  // 8. Build rooms by priority
  const cashBuffer = 15_000;
  // B1 support rooms in Tier 2+
  if (s.buildingTier >= 2) {
    const b1Plan = ['shredder', 'sim_farm', 'data_scrape'];
    for (let i = 0; i < b1Plan.length; i += 1) {
      const key = `B1_${i}`;
      if (!s.rooms[key] && (s.dirtyCash > 40_000 || s.cleanCash > 140_000)) {
        const w = pickWallet(s, ROOMS[b1Plan[i]].buildCost);
        const res = buildRoom(s, key, b1Plan[i], w);
        if (res.ok) s = res.state;
      }
    }
  }

  // F1 front rooms (build up to 3 for clean_sweep combo + launder capacity)
  if (!s.rooms.F1_1 && s.dirtyCash > 22_000 + cashBuffer) {
    const rType = s.buildingTier >= 2 ? 'art_gallery' : 'boba';
    const res = buildRoom(s, 'F1_1', rType, pickWallet(s, ROOMS[rType].buildCost));
    if (res.ok) s = res.state;
  }
  if (!s.rooms.F1_2 && s.dirtyCash > 25_000 + cashBuffer) {
    const rType = s.buildingTier >= 2 ? 'art_gallery' : 'boba';
    const res = buildRoom(s, 'F1_2', rType, pickWallet(s, ROOMS[rType].buildCost));
    if (res.ok) s = res.state;
  }

  // F2-F4 ops rooms
  const opsSlots =
    s.buildingTier === 1
      ? ['F2_1', 'F2_2']
      : s.buildingTier === 2
      ? ['F2_1', 'F2_2', 'F3_0', 'F3_1', 'F3_2']
      : ['F2_1', 'F2_2', 'F3_0', 'F3_1', 'F3_2', 'F4_0', 'F4_1', 'F4_2'];

  for (const slot of opsSlots) {
    if (s.rooms[slot]) continue;
    let wantType = 'romance_chat';
    if (s.buildingTier >= 3 && s.dirtyCash > 110_000) wantType = 'ai_voice';
    else if (s.buildingTier >= 2 && s.dirtyCash > 65_000) wantType = 'crypto_desk';
    else if (s.dirtyCash < 32_000) wantType = 'parcel_call';

    const res = buildRoom(s, slot, wantType, pickWallet(s, ROOMS[wantType].buildCost));
    if (res.ok) {
      s = res.state;
      break; // max 1 ops build per week
    }
  }

  // 9. Hire staff for unmanned ops rooms
  const unmannedOps = Object.entries(s.rooms).find(
    ([, r]) => ROOMS[r.type]?.zone === 'ops' && !r.staffId
  );
  if (unmannedOps && (s.dirtyCash > 20_000 || s.cleanCash > 120_000)) {
    const idleStaff = s.staff.find((m) => !m.roomKey);
    if (idleStaff) {
      s = assignStaff(s, idleStaff.id, unmannedOps[0]).state;
    } else {
      const sk = s.buildingTier >= 2 ? 2 : 1;
      const hired = hireStaff(
        s,
        { skill: sk, roomKey: unmannedOps[0], wallet: pickWallet(s, ECONOMY.HIRE_COST_BASE * sk) },
        rng
      );
      if (hired.ok) s = hired.state;
    }
  }

  // 10. Unlock scripts & rotate away from stale scripts (< 35%)
  if (!s.scripts.sc_romance?.unlocked && s.dirtyCash > 18_000) {
    s = unlockScript(s, 'sc_romance', pickWallet(s, SCRIPTS.sc_romance.unlockCost)).state;
  }
  if (s.buildingTier >= 2 && !s.scripts.sc_crypto?.unlocked && s.dirtyCash > 35_000) {
    s = unlockScript(s, 'sc_crypto', pickWallet(s, SCRIPTS.sc_crypto.unlockCost)).state;
  }

  // Pick freshest high-value unlocked script for ops rooms
  const unlockedScripts = Object.entries(s.scripts)
    .filter(([, sc]) => sc.unlocked)
    .map(([id, sc]) => ({
      id,
      score: SCRIPTS[id].incomeMult * (0.4 + (0.6 * sc.freshness) / 100)
    }))
    .sort((a, b) => b.score - a.score);

  if (unlockedScripts.length > 0) {
    const bestId = unlockedScripts[0].id;
    for (const [k, r] of Object.entries(s.rooms)) {
      if (ROOMS[r.type]?.zone !== 'ops') continue;
      const curFresh = s.scripts[r.scriptId]?.freshness ?? 100;
      if (curFresh < 40 && r.scriptId !== bestId) {
        s = setRoomScript(s, k, bestId).state;
      }
    }
  }

  // 11. Upgrade rooms when rich
  if (s.dirtyCash > 70_000 || s.cleanCash > 400_000) {
    const upgradable = Object.entries(s.rooms)
      .filter(([, r]) => r.level < ECONOMY.MAX_ROOM_LEVEL)
      .sort((a, b) => a[1].level - b[1].level)[0];
    if (upgradable) {
      const upCost = Math.round(ROOMS[upgradable[1].type].buildCost * (ECONOMY.UPGRADE_COST_MULTS[upgradable[1].level] || 2));
      const up = upgradeRoom(s, upgradable[0], pickWallet(s, upCost));
      if (up.ok) s = up.state;
    }
  }

  // 12. Tier 3 Connections
  if (isTier3Unlocked(s) && (s.dirtyCash > 80_000 || s.cleanCash > 450_000)) {
    if (!s.connections.copInformant) s = buyConnection(s, 'copInformant', pickWallet(s, 45_000)).state;
    else if (!s.connections.pageAdmin) s = buyConnection(s, 'pageAdmin', pickWallet(s, 55_000)).state;
    else if (!s.connections.relocator) s = buyConnection(s, 'relocator', pickWallet(s, 40_000)).state;
  }

  // 13. Adjust F1 launder targets: keep working capital in dirtyCash, launder surplus!
  const desiredDirtyReserve =
    s.buildingTier === 1 ? 25_000 : s.buildingTier === 2 ? 70_000 : 110_000;
  let surplusDirty = Math.max(0, s.dirtyCash - desiredDirtyReserve);
  for (const [k, r] of Object.entries(s.rooms)) {
    if (ROOMS[r.type]?.zone !== 'front') continue;
    const cap = getRoomCleanCap(s, k);
    // Aggressive bots occasionally over-launder slightly when heat is moderate
    const mult = aggression > 0.7 && s.heat < 65 ? 1.25 : 1.0;
    const maxForRoom = Math.round(cap * mult);
    const target = Math.min(maxForRoom, surplusDirty);
    surplusDirty = Math.max(0, surplusDirty - target);
    if (r.launderTarget !== target) {
      s = setLaunderTarget(s, k, target).state;
    }
  }

  // 14. Payday overdrive if Heat is low enough
  if (isPaydayWeek(s.week) && s.heat < (aggression > 0.6 ? 68 : 48)) {
    s = toggleOverdrive(s, true).state;
  }

  return s;
}

function simulateRun(seed, archetype) {
  const rng = mulberry32(seed);
  // Vary bot aggression across runs (0.2 to 0.95) to represent realistic player variance
  const aggression = 0.2 + rng() * 0.75;
  let state = createInitialState({ bossName: `Bot_${seed}`, archetype });
  let peakHeat = 0;
  let softlock = false;
  let guardSteps = 0;

  while (!state.ending && guardSteps < 600) {
    guardSteps += 1;
    state = runBotStep(state, rng, aggression);
    if (state.ending) break;

    const { state: next } = tickWeek(state, rng);
    if (hasAnyNaN(next)) {
      softlock = true;
      break;
    }
    state = next;
    if (state.heat > peakHeat) peakHeat = state.heat;
  }

  if (!state.ending) softlock = true;

  return {
    archetype,
    ending: state.ending,
    week: state.week,
    cleanCash: state.cleanCash,
    finalHeat: state.heat,
    peakHeat,
    softlock
  };
}

const TOTAL_RUNS = 1000;
const ARCHETYPE_LIST = ['sales', 'tech', 'insider'];
const results = [];

for (let i = 0; i < TOTAL_RUNS; i += 1) {
  const arch = ARCHETYPE_LIST[i % ARCHETYPE_LIST.length];
  results.push(simulateRun(1000 + i * 17, arch));
}

const endingA = results.filter((r) => r.ending === 'A_RETIRED').length;
const endingC = results.filter((r) => r.ending === 'C_LEGIT').length;
const endingB = results.filter((r) => r.ending === 'B_ARRESTED').length;
const softlocks = results.filter((r) => r.softlock).length;
const wins = endingA + endingC;

const avgClean = Math.round(results.reduce((s, r) => s + r.cleanCash, 0) / TOTAL_RUNS);
const avgFinalHeat = (results.reduce((s, r) => s + r.finalHeat, 0) / TOTAL_RUNS).toFixed(1);
const avgPeakHeat = (results.reduce((s, r) => s + r.peakHeat, 0) / TOTAL_RUNS).toFixed(1);
const wonRuns = results.filter((r) => r.ending === 'A_RETIRED' || r.ending === 'C_LEGIT');
const avgWinWeek = wonRuns.length
  ? (wonRuns.reduce((s, r) => s + r.week, 0) / wonRuns.length).toFixed(1)
  : 'N/A';

console.log('=== Shady Office Tycoon — 1,000-Run Bot Simulation ===');
console.log(`Total Runs     : ${TOTAL_RUNS}`);
console.log(`Winrate (A+C)  : ${((wins / TOTAL_RUNS) * 100).toFixed(1)}% (${wins}/${TOTAL_RUNS})`);
console.log(`  - Ending A   : ${((endingA / TOTAL_RUNS) * 100).toFixed(1)}% (${endingA}) [A_RETIRED]`);
console.log(`  - Ending C   : ${((endingC / TOTAL_RUNS) * 100).toFixed(1)}% (${endingC}) [C_LEGIT]`);
console.log(`  - Ending B   : ${((endingB / TOTAL_RUNS) * 100).toFixed(1)}% (${endingB}) [B_ARRESTED]`);
console.log(`Softlock Rate  : ${((softlocks / TOTAL_RUNS) * 100).toFixed(2)}% (${softlocks})`);
console.log(`Avg Clean Cash : ${avgClean.toLocaleString()} THB`);
console.log(`Avg Final Heat : ${avgFinalHeat}% (Avg Peak: ${avgPeakHeat}%)`);
console.log(`Avg Win Week   : ${avgWinWeek} / 240`);
console.log('');
console.log('By Archetype:');
for (const arch of ARCHETYPE_LIST) {
  const sub = results.filter((r) => r.archetype === arch);
  const subWins = sub.filter((r) => r.ending === 'A_RETIRED' || r.ending === 'C_LEGIT').length;
  const subAvgClean = Math.round(sub.reduce((s, r) => s + r.cleanCash, 0) / sub.length);
  console.log(
    `  - ${arch.padEnd(7)} : Winrate ${((subWins / sub.length) * 100).toFixed(1)}% | Avg Clean ${subAvgClean.toLocaleString()} THB`
  );
}
