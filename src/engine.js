/**
 * Shady Office Tycoon — Pure Core Engine (Single Source of Truth: SPEC.md Sections 3, 5, 6)
 * ZERO DOM / window / document references. 100% deterministic when RNG is injected.
 */

import {
  ECONOMY,
  ARCHETYPES,
  BUILDING_TIERS,
  ROOMS,
  SCRIPTS,
  STAFF_TRAITS,
  STAFF_NAMES,
  SNITCH_CLUES,
  RESOURCE_PACKS,
  CONNECTIONS,
  INITIAL_RIVALS,
  RIVAL_ACTIONS,
  NEWS_POOL,
  EVENTS_POOL,
  VIP_HEISTS,
  ROOM_BUBBLES,
  ROOM_INTERACTIVE_EVENTS,
  BOSS_MISSIONS
} from './data.js';

export const INITIAL_STATE = {
  version: '0.1.0',
  bossName: 'บอสใหญ่',
  archetype: 'sales', // "sales" | "tech" | "insider"
  week: 1, // 1 to 240
  buildingTier: 1, // 1, 2, 3

  // Dual-wallet economy
  dirtyCash: 25000,
  cleanCash: 0,
  debt: 0,

  // Core meters
  heat: 0, // 0-100
  morale: 75, // 0-100
  overdriveActive: false,

  // Resource bottlenecks (enforced when buildingTier >= 2 || week >= 49)
  resources: {
    leads: 60,
    sims: 60,
    mules: 3
  },

  // Building layout: key = "{FLOOR}_{SLOT}"
  rooms: {
    F1_0: { type: 'laundry', level: 1, launderTarget: 30000 },
    F2_0: { type: 'parcel_call', level: 1, staffId: 'st_1', scriptId: 'sc_parcel' }
  },

  // Staff & Snitch system
  staff: [
    {
      id: 'st_1',
      name: 'สมชาย',
      trait: 'sweet_talk',
      skill: 1,
      salary: 2500,
      loyalty: 80,
      isSnitch: false,
      cluesRevealed: [],
      roomKey: 'F2_0'
    }
  ],

  // Scripts & R&D
  scripts: {
    sc_parcel: { unlocked: true, freshness: 100 }
  },
  rdQueue: null, // { targetScriptId, weeksLeft }

  // Connections (Tier 3 or week >= 97; insider gets copInformant free at Tier 2)
  connections: {
    copInformant: false,
    pageAdmin: false,
    relocator: false
  },

  // Rival gangs (Tier 3 or week >= 97)
  rivals: [],

  // News & Events
  activeNews: null,
  pendingEvent: null,
  recentEvents: [],
  nextVipWeek: 7,
  recentVips: [],
  missionIndex: 0,
  raidAlertWeeks: 0,

  // Stats & Codex
  stats: {
    totalDirtyEarned: 0,
    totalCleanFromFront: 0,
    totalCleanFromScam: 0,
    snitchesCaught: 0,
    relocations: 0,
    vipHeistsCompleted: 0,
    bubblesTapped: 0
  },
  codex: {
    scriptsCrafted: [],
    endingsUnlocked: []
  },
  redeemedCodes: [],
  fanpageSign: '',
  ending: null // null | "A_RETIRED" | "B_ARRESTED" | "C_LEGIT"
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function clamp(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function safeNum(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function parseRoomKey(roomKey) {
  if (typeof roomKey !== 'string') return null;
  const parts = roomKey.split('_');
  if (parts.length !== 2) return null;
  const floor = parts[0];
  const slot = Number(parts[1]);
  if (!Number.isInteger(slot) || slot < 0 || slot >= ECONOMY.SLOTS_PER_FLOOR) return null;
  return { floor, slot };
}

export function createInitialState({ bossName = 'บอสใหญ่', archetype = 'sales' } = {}) {
  const state = clone(INITIAL_STATE);
  state.bossName = String(bossName || 'บอสใหญ่').slice(0, 24);
  state.archetype = ARCHETYPES[archetype] ? archetype : 'sales';
  return state;
}

/**
 * Safe save migration / sanitizer: guarantees all required fields exist and zero NaNs.
 */
export function migrateState(raw) {
  const base = createInitialState();
  if (!raw || typeof raw !== 'object') return base;

  const state = clone(base);
  state.version = typeof raw.version === 'string' ? raw.version : base.version;
  state.bossName = typeof raw.bossName === 'string' && raw.bossName.trim() ? raw.bossName : base.bossName;
  state.archetype = ARCHETYPES[raw.archetype] ? raw.archetype : base.archetype;
  state.week = Math.round(clamp(safeNum(raw.week, 1), 1, ECONOMY.MAX_WEEKS));
  state.buildingTier = Math.round(clamp(safeNum(raw.buildingTier, 1), 1, 3));

  state.dirtyCash = Math.max(0, Math.round(safeNum(raw.dirtyCash, base.dirtyCash)));
  state.cleanCash = Math.max(0, Math.round(safeNum(raw.cleanCash, 0)));
  state.debt = Math.max(0, Math.round(safeNum(raw.debt, 0)));

  state.heat = clamp(safeNum(raw.heat, 0), 0, 100);
  state.morale = clamp(safeNum(raw.morale, 75), 0, 100);
  state.overdriveActive = Boolean(raw.overdriveActive);

  state.resources = {
    leads: Math.max(0, Math.round(safeNum(raw.resources?.leads, 60))),
    sims: Math.max(0, Math.round(safeNum(raw.resources?.sims, 60))),
    mules: Math.max(0, Math.round(safeNum(raw.resources?.mules, 3)))
  };

  if (raw.rooms && typeof raw.rooms === 'object') {
    const cleanRooms = {};
    for (const [k, r] of Object.entries(raw.rooms)) {
      if (!parseRoomKey(k) || !r || !ROOMS[r.type]) continue;
      cleanRooms[k] = {
        ...r,
        type: r.type,
        level: Math.round(clamp(safeNum(r.level, 1), 1, ECONOMY.MAX_ROOM_LEVEL))
      };
      if (ROOMS[r.type].zone === 'front') {
        cleanRooms[k].launderTarget = Math.max(
          0,
          Math.round(safeNum(r.launderTarget, ROOMS[r.type].cleanCap))
        );
      }
      if (ROOMS[r.type].zone === 'ops') {
        cleanRooms[k].staffId = typeof r.staffId === 'string' ? r.staffId : null;
        cleanRooms[k].scriptId = SCRIPTS[r.scriptId] ? r.scriptId : ROOMS[r.type].defaultScript;
      }
      if (r.type === 'shredder') {
        cleanRooms[k].burnCooldown = Math.max(0, Math.round(safeNum(r.burnCooldown, 0)));
      }
    }
    state.rooms = cleanRooms;
  }

  if (Array.isArray(raw.staff)) {
    state.staff = raw.staff
      .filter((s) => s && typeof s === 'object' && typeof s.id === 'string')
      .map((s) => ({
        id: s.id,
        name: typeof s.name === 'string' ? s.name : 'พนักงาน',
        trait: STAFF_TRAITS[s.trait] ? s.trait : 'sweet_talk',
        skill: Math.round(clamp(safeNum(s.skill, 1), 1, 3)),
        salary: Math.max(0, Math.round(safeNum(s.salary, 2500))),
        loyalty: clamp(safeNum(s.loyalty, 75), 0, 100),
        isSnitch: Boolean(s.isSnitch),
        cluesRevealed: Array.isArray(s.cluesRevealed) ? s.cluesRevealed.map(String) : [],
        roomKey: typeof s.roomKey === 'string' && state.rooms[s.roomKey] ? s.roomKey : null
      }));
  }

  if (raw.scripts && typeof raw.scripts === 'object') {
    const cleanScripts = {};
    for (const [id, sc] of Object.entries(raw.scripts)) {
      if (!SCRIPTS[id] || !sc) continue;
      cleanScripts[id] = {
        unlocked: Boolean(sc.unlocked),
        freshness: clamp(safeNum(sc.freshness, 100), ECONOMY.FRESHNESS_MIN, ECONOMY.FRESHNESS_MAX)
      };
    }
    if (!cleanScripts.sc_parcel) {
      cleanScripts.sc_parcel = { unlocked: true, freshness: 100 };
    }
    state.scripts = cleanScripts;
  }

  state.rdQueue =
    raw.rdQueue && SCRIPTS[raw.rdQueue.targetScriptId]
      ? {
          targetScriptId: raw.rdQueue.targetScriptId,
          weeksLeft: Math.max(1, Math.round(safeNum(raw.rdQueue.weeksLeft, 1)))
        }
      : null;

  state.connections = {
    copInformant: Boolean(raw.connections?.copInformant),
    pageAdmin: Boolean(raw.connections?.pageAdmin),
    relocator: Boolean(raw.connections?.relocator)
  };
  if (raw.pageAdminCooldown !== undefined) {
    state.pageAdminCooldown = Math.max(0, Math.round(safeNum(raw.pageAdminCooldown, 0)));
  }

  state.rivals = Array.isArray(raw.rivals)
    ? raw.rivals
        .filter((rv) => rv && typeof rv === 'object' && rv.id)
        .map((rv) => ({
          id: String(rv.id),
          name: String(rv.name || 'แก๊งคู่แข่ง'),
          power: Math.max(1, Math.round(safeNum(rv.power, 50))),
          hostility: clamp(safeNum(rv.hostility, 20), 0, 100),
          raidedWeeksLeft: Math.max(0, Math.round(safeNum(rv.raidedWeeksLeft, 0)))
        }))
    : [];

  state.activeNews = raw.activeNews && typeof raw.activeNews === 'object' ? clone(raw.activeNews) : null;
  state.pendingEvent = raw.pendingEvent && typeof raw.pendingEvent === 'object' ? clone(raw.pendingEvent) : null;
  state.recentEvents = Array.isArray(raw.recentEvents)
    ? raw.recentEvents.filter((id) => typeof id === 'string' && id.length > 0).slice(-RECENT_EVENTS_LIMIT)
    : [];
  state.nextVipWeek = Math.max(
    1,
    Math.round(safeNum(raw.nextVipWeek, Math.max(7, state.week + 6)))
  );
  const rawRecentVips = Array.isArray(raw.recentVips)
    ? raw.recentVips
    : Array.isArray(raw.recentVipHeists)
      ? raw.recentVipHeists
      : [];
  state.recentVips = rawRecentVips
    .filter((id) => typeof id === 'string' && id.length > 0)
    .slice(-RECENT_VIPS_LIMIT);
  state.missionIndex = Math.round(
    clamp(safeNum(raw.missionIndex, 0), 0, BOSS_MISSIONS.length)
  );
  state.raidAlertWeeks = Math.max(0, Math.round(safeNum(raw.raidAlertWeeks, 0)));

  state.stats = {
    totalDirtyEarned: Math.max(0, Math.round(safeNum(raw.stats?.totalDirtyEarned, 0))),
    totalCleanFromFront: Math.max(0, Math.round(safeNum(raw.stats?.totalCleanFromFront, 0))),
    totalCleanFromScam: Math.max(0, Math.round(safeNum(raw.stats?.totalCleanFromScam, 0))),
    snitchesCaught: Math.max(0, Math.round(safeNum(raw.stats?.snitchesCaught, 0))),
    relocations: Math.max(0, Math.round(safeNum(raw.stats?.relocations, 0))),
    vipHeistsCompleted: Math.max(0, Math.round(safeNum(raw.stats?.vipHeistsCompleted, 0))),
    bubblesTapped: Math.max(0, Math.round(safeNum(raw.stats?.bubblesTapped, 0)))
  };

  state.codex = {
    scriptsCrafted: Array.isArray(raw.codex?.scriptsCrafted) ? [...raw.codex.scriptsCrafted] : [],
    endingsUnlocked: Array.isArray(raw.codex?.endingsUnlocked) ? [...raw.codex.endingsUnlocked] : []
  };

  state.redeemedCodes = Array.isArray(raw.redeemedCodes) ? [...raw.redeemedCodes] : [];
  state.fanpageSign = typeof raw.fanpageSign === 'string' ? raw.fanpageSign.slice(0, 48) : '';
  state.ending =
    raw.ending === 'A_RETIRED' || raw.ending === 'B_ARRESTED' || raw.ending === 'C_LEGIT'
      ? raw.ending
      : null;

  return state;
}

/** Progressive Onboarding unlock helpers (Section 6) */
export function isTier2Unlocked(state) {
  return state.buildingTier >= 2 || state.week >= 49;
}

export function isTier3Unlocked(state) {
  return state.buildingTier >= 3 || state.week >= 97;
}

/** Structured Progressive Onboarding feature flags for UI & tests */
export function getUnlockedFeatures(state) {
  const tier2 = isTier2Unlocked(state);
  const tier3 = isTier3Unlocked(state);
  return {
    tier: state.buildingTier,
    resources: tier2,
    snitchSystem: tier2,
    rdLab: tier2,
    b1Support: tier2,
    connections: tier3 || Boolean(state.connections?.copInformant),
    fullConnections: tier3,
    rivals: tier3
  };
}

/** Pure notification badge calculator for Bottom Bar */
export function computeNotificationBadges(state) {
  const tier2 = isTier2Unlocked(state);
  const tier3 = isTier3Unlocked(state);

  // Build / Upgrade / Relocate alerts
  const nextTier = BUILDING_TIERS[state.buildingTier + 1];
  const canUpgradeTier =
    Boolean(nextTier) &&
    state.cleanCash >= nextTier.upgradeCleanCost &&
    !(nextTier.tier === 3 && state.week < 97);

  const canUpgradeAnyRoom = Object.values(state.rooms || {}).some((room) => {
    if (!room || room.level >= ECONOMY.MAX_ROOM_LEVEL) return false;
    const cost = Math.round(
      getEffectiveRoomCost(state, room.type) * (ECONOMY.UPGRADE_COST_MULTS[room.level] || 2)
    );
    return state.dirtyCash >= cost;
  });

  const urgentRelocate =
    state.heat >= 80 && state.dirtyCash >= getEffectiveRelocateCost(state);

  // Staff / Resource / Snitch alerts
  const lowSims = tier2 && state.resources.sims < 20;
  const lowLeads = tier2 && state.resources.leads < 15;
  const lowMules = tier2 && state.resources.mules <= 0;
  const hasSnitchClue =
    tier2 && (state.staff || []).some((s) => Array.isArray(s.cluesRevealed) && s.cluesRevealed.length > 0);

  // Scripts / Rivals alerts
  const staleScript = Object.values(state.scripts || {}).some(
    (s) => s.unlocked && s.freshness < 30
  );
  const hostileRival =
    tier3 && (state.rivals || []).some((rv) => rv.raidedWeeksLeft <= 0 && rv.hostility >= 70);

  return {
    build: canUpgradeTier || canUpgradeAnyRoom || urgentRelocate,
    staff: lowSims || lowLeads || lowMules || hasSnitchClue,
    scripts: staleScript || hostileRival,
    details: {
      canUpgradeTier,
      canUpgradeAnyRoom,
      urgentRelocate,
      lowSims,
      lowLeads,
      lowMules,
      hasSnitchClue,
      staleScript,
      hostileRival
    }
  };
}

export function isPaydayWeek(week) {
  return week > 0 && week % ECONOMY.WEEKS_PER_MONTH === 0;
}

export function getCalendar(week) {
  const w = Math.max(1, Math.round(week));
  const year = Math.floor((w - 1) / ECONOMY.WEEKS_PER_YEAR) + 1;
  const weekOfYear = (w - 1) % ECONOMY.WEEKS_PER_YEAR;
  const month = Math.floor(weekOfYear / ECONOMY.WEEKS_PER_MONTH) + 1;
  const weekOfMonth = (weekOfYear % ECONOMY.WEEKS_PER_MONTH) + 1;
  return { year, month, weekOfMonth };
}

export function getEffectiveRoomCost(state, roomType) {
  const def = ROOMS[roomType];
  if (!def) return Infinity;
  const arch = ARCHETYPES[state.archetype] || ARCHETYPES.sales;
  const mult = def.zone === 'support' ? arch.b1CostMult : 1.0;
  return Math.round(def.buildCost * mult);
}

export function getEffectiveBribeCost(state) {
  const arch = ARCHETYPES[state.archetype] || ARCHETYPES.sales;
  return Math.round(ECONOMY.BRIBE_PER_TIER * state.buildingTier * arch.bribeCostMult);
}

export function getEffectiveRelocateCost(state) {
  const base = ECONOMY.RELOCATE_BASE_COST * state.buildingTier;
  return state.connections?.relocator ? Math.round(base * 0.7) : base;
}

export function getEffectiveHushCost(state) {
  const arch = ARCHETYPES[state.archetype] || ARCHETYPES.sales;
  return Math.round(ECONOMY.SNITCH_HUSH_MONEY * arch.bribeCostMult);
}

/** 4.4 Compute active Room Combos */
export function getActiveCombos(state) {
  const entries = Object.entries(state.rooms || {});

  // 1. voice_romance: ai_voice and romance_chat on the same floor
  const voiceRomanceFloors = new Set();
  for (const floor of ['F2', 'F3', 'F4']) {
    const floorTypes = entries
      .filter(([k]) => k.startsWith(`${floor}_`))
      .map(([, r]) => r.type);
    if (floorTypes.includes('ai_voice') && floorTypes.includes('romance_chat')) {
      voiceRomanceFloors.add(floor);
    }
  }

  // 2. clean_sweep: 3 F1 rooms + shredder on B1
  const f1Count = entries.filter(([k]) => k.startsWith('F1_')).length;
  const hasShredder = entries.some(([k, r]) => k.startsWith('B1_') && r.type === 'shredder');
  const cleanSweep = f1Count >= 3 && hasShredder;

  // 3. underground_loop: sim_farm + data_scrape on B1
  const hasSimFarm = entries.some(([k, r]) => k.startsWith('B1_') && r.type === 'sim_farm');
  const hasDataScrape = entries.some(([k, r]) => k.startsWith('B1_') && r.type === 'data_scrape');
  const undergroundLoop = hasSimFarm && hasDataScrape;

  // 4. boba_cover: boba on F1_s directly beneath an ops room on F2_s
  const bobaCoverKeys = new Set();
  for (let slot = 0; slot < ECONOMY.SLOTS_PER_FLOOR; slot += 1) {
    const f1Key = `F1_${slot}`;
    const f2Key = `F2_${slot}`;
    const f1Room = state.rooms?.[f1Key];
    const f2Room = state.rooms?.[f2Key];
    if (f1Room?.type === 'boba' && f2Room && ROOMS[f2Room.type]?.zone === 'ops') {
      bobaCoverKeys.add(f1Key);
    }
  }

  return {
    voiceRomanceFloors,
    cleanSweep,
    undergroundLoop,
    bobaCoverKeys
  };
}

export function getRoomCleanCap(state, roomKey) {
  const room = state.rooms?.[roomKey];
  if (!room) return 0;
  const def = ROOMS[room.type];
  if (!def || def.zone !== 'front') return 0;
  const lvlMult = ECONOMY.LEVEL_MULTS[(room.level || 1) - 1] || 1;
  const combos = getActiveCombos(state);
  const bobaBonus = combos.bobaCoverKeys.has(roomKey) ? 1.2 : 1.0;
  return Math.round(def.cleanCap * lvlMult * bobaBonus);
}

export function getRoomLegitIncome(state, roomKey) {
  const room = state.rooms?.[roomKey];
  if (!room) return 0;
  const def = ROOMS[room.type];
  if (!def || def.zone !== 'front') return 0;
  // Base legit income per SPEC.md Section 4.3 (does not scale steeply with room level)
  const newsMult =
    state.activeNews?.effectType === 'front_mult' ? safeNum(state.activeNews.value, 1) : 1;
  return Math.round(def.legitIncome * newsMult);
}

/** Calculate extra Heat when spending dirtyCash directly: min 1%, max 6% per transaction */
export function getDirtySpendHeat(cost) {
  const c = Math.max(0, safeNum(cost, 0));
  if (c <= 0) return 0;
  return Math.min(6, Math.max(1, Math.round(c / 5000)));
}

/** Check if player can afford a cost from the chosen wallet (or either wallet if allowFallback) */
export function canAffordCost(state, cost, wallet = 'dirty', { allowFallback = false } = {}) {
  const c = Math.max(0, safeNum(cost, 0));
  if (c <= 0) return true;
  if (wallet === 'clean') {
    return state.cleanCash >= c || (allowFallback && state.dirtyCash >= c);
  }
  return state.dirtyCash >= c || (allowFallback && state.cleanCash >= c);
}

/** Internal helper: deduct cost from cleanCash (+0 Heat) or dirtyCash (+Heat) */
function spendFromWallet(next, cost, wallet = 'dirty', { applyDirtyHeat = true, allowFallback = false } = {}) {
  const c = Math.max(0, safeNum(cost, 0));
  if (c <= 0) return { ok: true, walletUsed: wallet === 'clean' ? 'clean' : 'dirty', heatAdded: 0 };

  let useWallet = wallet === 'clean' ? 'clean' : 'dirty';
  if (useWallet === 'clean' && next.cleanCash < c) {
    if (allowFallback && next.dirtyCash >= c) {
      useWallet = 'dirty';
    } else {
      return { ok: false, error: 'INSUFFICIENT_CLEAN_CASH' };
    }
  } else if (useWallet === 'dirty' && next.dirtyCash < c) {
    if (allowFallback && next.cleanCash >= c) {
      useWallet = 'clean';
    } else {
      return { ok: false, error: 'INSUFFICIENT_DIRTY_CASH' };
    }
  }

  let heatAdded = 0;
  if (useWallet === 'clean') {
    next.cleanCash -= c;
  } else {
    next.dirtyCash -= c;
    if (applyDirtyHeat) {
      heatAdded = getDirtySpendHeat(c);
      next.heat = clamp(next.heat + heatAdded, 0, 100);
    }
  }
  return { ok: true, walletUsed: useWallet, heatAdded };
}

/** Build a room on an empty valid slot */
export function buildRoom(state, roomKey, roomType, wallet = 'dirty') {
  const parsed = parseRoomKey(roomKey);
  const def = ROOMS[roomType];
  if (!parsed || !def) return { ok: false, error: 'INVALID_ROOM', state };

  const tierDef = BUILDING_TIERS[state.buildingTier];
  if (!tierDef.floors.includes(parsed.floor)) return { ok: false, error: 'FLOOR_LOCKED', state };
  if (!def.allowedFloors.includes(parsed.floor)) return { ok: false, error: 'WRONG_FLOOR', state };
  if (state.buildingTier < def.minTier) return { ok: false, error: 'TIER_TOO_LOW', state };
  if (state.rooms[roomKey]) return { ok: false, error: 'SLOT_OCCUPIED', state };

  const cost = getEffectiveRoomCost(state, roomType);
  const next = clone(state);
  const paid = spendFromWallet(next, cost, wallet);
  if (!paid.ok) return { ok: false, error: paid.error, state };

  const newRoom = { type: roomType, level: 1 };
  if (def.zone === 'front') {
    newRoom.launderTarget = def.cleanCap;
  } else if (def.zone === 'ops') {
    newRoom.staffId = null;
    newRoom.scriptId = next.scripts[def.defaultScript]?.unlocked ? def.defaultScript : 'sc_parcel';
  } else if (roomType === 'shredder') {
    newRoom.burnCooldown = 0;
  }

  next.rooms[roomKey] = newRoom;
  return { ok: true, cost, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
}

/** Upgrade an existing room (Level 1 -> 2 -> 3) */
export function upgradeRoom(state, roomKey, wallet = 'dirty') {
  const room = state.rooms?.[roomKey];
  if (!room) return { ok: false, error: 'ROOM_NOT_FOUND', state };
  if (room.level >= ECONOMY.MAX_ROOM_LEVEL) return { ok: false, error: 'MAX_LEVEL', state };

  const baseCost = getEffectiveRoomCost(state, room.type);
  const mult = ECONOMY.UPGRADE_COST_MULTS[room.level] || 1.5;
  const cost = Math.round(baseCost * mult);
  const next = clone(state);
  const paid = spendFromWallet(next, cost, wallet);
  if (!paid.ok) return { ok: false, error: paid.error, state };

  next.rooms[roomKey].level += 1;

  if (ROOMS[room.type]?.zone === 'front') {
    const nextCap = getRoomCleanCap(next, roomKey);
    if (next.rooms[roomKey].launderTarget < nextCap) {
      next.rooms[roomKey].launderTarget = nextCap;
    }
  }
  return { ok: true, cost, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
}

/** Demolish a room for 50% refund of build cost (Anti-softlock) */
export function demolishRoom(state, roomKey) {
  const room = state.rooms?.[roomKey];
  if (!room) return { ok: false, error: 'ROOM_NOT_FOUND', state };

  const next = clone(state);
  const refund = Math.round(getEffectiveRoomCost(state, room.type) * ECONOMY.DEMOLISH_REFUND_RATE);
  next.dirtyCash += refund;

  if (room.staffId) {
    const st = next.staff.find((s) => s.id === room.staffId);
    if (st) st.roomKey = null;
  }
  delete next.rooms[roomKey];
  return { ok: true, refund, state: next };
}

/** Configure laundering target for an F1 room */
export function setLaunderTarget(state, roomKey, target) {
  const room = state.rooms?.[roomKey];
  if (!room || ROOMS[room.type]?.zone !== 'front') {
    return { ok: false, error: 'NOT_FRONT_ROOM', state };
  }
  const next = clone(state);
  next.rooms[roomKey].launderTarget = Math.max(0, Math.round(safeNum(target, 0)));
  return { ok: true, state: next };
}

/** Unlock a basic script with cleanCash (+0 Heat) or dirtyCash (+Heat) */
export function unlockScript(state, scriptId, wallet = 'dirty') {
  const def = SCRIPTS[scriptId];
  if (!def || def.isCrafted) return { ok: false, error: 'INVALID_SCRIPT', state };
  if (state.scripts[scriptId]?.unlocked) return { ok: false, error: 'ALREADY_UNLOCKED', state };

  const next = clone(state);
  const paid = spendFromWallet(next, def.unlockCost, wallet);
  if (!paid.ok) return { ok: false, error: paid.error, state };

  next.scripts[scriptId] = { unlocked: true, freshness: 100 };
  return { ok: true, cost: def.unlockCost, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
}

/** Assign script to an ops room */
export function setRoomScript(state, roomKey, scriptId) {
  const room = state.rooms?.[roomKey];
  if (!room || ROOMS[room.type]?.zone !== 'ops') return { ok: false, error: 'NOT_OPS_ROOM', state };
  if (!state.scripts[scriptId]?.unlocked) return { ok: false, error: 'SCRIPT_LOCKED', state };

  const next = clone(state);
  next.rooms[roomKey].scriptId = scriptId;
  return { ok: true, state: next };
}

/** Start R&D script crafting (requires rd_lab on B1, takes 2 weeks) */
export function startRdCraft(state, targetScriptId, wallet = 'dirty') {
  const def = SCRIPTS[targetScriptId];
  if (!def || !def.isCrafted) return { ok: false, error: 'NOT_CRAFTABLE', state };
  if (state.scripts[targetScriptId]?.unlocked) return { ok: false, error: 'ALREADY_UNLOCKED', state };
  if (state.rdQueue) return { ok: false, error: 'RD_BUSY', state };

  const hasRdLab = Object.values(state.rooms).some((r) => r.type === 'rd_lab');
  if (!hasRdLab) return { ok: false, error: 'NO_RD_LAB', state };

  if (def.requiresScript && !state.scripts[def.requiresScript]?.unlocked) {
    return { ok: false, error: 'MISSING_PREREQ_SCRIPT', state };
  }
  if (def.requiresSecondScript && !state.scripts[def.requiresSecondScript]?.unlocked) {
    return { ok: false, error: 'MISSING_PREREQ_SCRIPT', state };
  }
  if (def.requiresRoom && !Object.values(state.rooms).some((r) => r.type === def.requiresRoom)) {
    return { ok: false, error: 'MISSING_PREREQ_ROOM', state };
  }

  const next = clone(state);
  const paid = spendFromWallet(next, def.craftCost, wallet);
  if (!paid.ok) return { ok: false, error: paid.error, state };

  next.rdQueue = { targetScriptId, weeksLeft: def.craftWeeks || 2 };
  return { ok: true, cost: def.craftCost, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
}

/** Hire a new staff member and optionally assign to an ops room */
export function hireStaff(state, options = {}, rng = Math.random) {
  const skill = Math.round(clamp(safeNum(options.skill, 1), 1, 3));
  const hireCost = ECONOMY.HIRE_COST_BASE * skill;
  const wallet = options.wallet || 'dirty';

  const traitKeys = Object.keys(STAFF_TRAITS);
  const trait = STAFF_TRAITS[options.trait]
    ? options.trait
    : traitKeys[Math.floor(rng() * traitKeys.length)];
  const name =
    options.name || STAFF_NAMES[Math.floor(rng() * STAFF_NAMES.length)];

  const next = clone(state);
  const paid = spendFromWallet(next, hireCost, wallet);
  if (!paid.ok) return { ok: false, error: paid.error, state };

  const newId = `st_${next.staff.length + 1}_${next.week}`;
  const roomKey =
    options.roomKey &&
    next.rooms[options.roomKey] &&
    ROOMS[next.rooms[options.roomKey].type]?.zone === 'ops' &&
    !next.rooms[options.roomKey].staffId
      ? options.roomKey
      : null;

  const member = {
    id: newId,
    name,
    trait,
    skill,
    salary: options.salary || ECONOMY.BASE_SALARY_BY_SKILL[skill - 1] || 2500,
    loyalty: 80,
    isSnitch: false,
    cluesRevealed: [],
    roomKey
  };

  next.staff.push(member);
  if (roomKey) {
    next.rooms[roomKey].staffId = newId;
  }

  return { ok: true, staff: member, cost: hireCost, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
}

/** Assign existing staff member to an ops room (or unassign with null) */
export function assignStaff(state, staffId, roomKey) {
  const idx = state.staff.findIndex((s) => s.id === staffId);
  if (idx === -1) return { ok: false, error: 'STAFF_NOT_FOUND', state };
  if (roomKey !== null) {
    const room = state.rooms[roomKey];
    if (!room || ROOMS[room.type]?.zone !== 'ops') {
      return { ok: false, error: 'INVALID_OPS_ROOM', state };
    }
  }

  const next = clone(state);
  const member = next.staff[idx];

  // Clear previous room
  if (member.roomKey && next.rooms[member.roomKey]?.staffId === staffId) {
    next.rooms[member.roomKey].staffId = null;
  }

  if (roomKey !== null) {
    const prevStaffId = next.rooms[roomKey].staffId;
    if (prevStaffId && prevStaffId !== staffId) {
      const prevMember = next.staff.find((s) => s.id === prevStaffId);
      if (prevMember) prevMember.roomKey = null;
    }
    next.rooms[roomKey].staffId = staffId;
  }
  member.roomKey = roomKey;

  return { ok: true, state: next };
}

/** Investigate / fire a suspected snitch (Section 5.4) */
export function investigateStaff(state, staffId, { payHushMoney = true, wallet = 'dirty' } = {}) {
  const idx = state.staff.findIndex((s) => s.id === staffId);
  if (idx === -1) return { ok: false, error: 'STAFF_NOT_FOUND', state };

  const next = clone(state);
  const member = next.staff[idx];

  // Free room assignment
  if (member.roomKey && next.rooms[member.roomKey]?.staffId === staffId) {
    next.rooms[member.roomKey].staffId = null;
  }

  // Remove fired staff
  next.staff.splice(idx, 1);

  if (member.isSnitch) {
    next.heat = clamp(next.heat - ECONOMY.SNITCH_CATCH_HEAT_RELIEF, 0, 100);
    next.stats.snitchesCaught += 1;

    const hushCost = getEffectiveHushCost(next);
    if (payHushMoney) {
      const paid = spendFromWallet(next, hushCost, wallet, { applyDirtyHeat: false, allowFallback: true });
      if (paid.ok) {
        return { ok: true, caught: true, paidHush: true, walletUsed: paid.walletUsed, state: next };
      }
    }
    // Risk exposé if not paying hush money
    next.heat = clamp(next.heat + ECONOMY.SNITCH_EXPOSE_HEAT, 0, 100);
    return { ok: true, caught: true, paidHush: false, state: next };
  }

  // Wrong accusation: morale -20
  next.morale = clamp(next.morale - ECONOMY.WRONG_ACCUSE_MORALE_HIT, 0, 100);
  return { ok: true, caught: false, state: next };
}

/** Buy resource packs (leads, sims, mules) with cleanCash (+0 Heat) or dirtyCash (+Heat) */
export function buyResource(state, resourceType, packs = 1, wallet = 'dirty') {
  const pack = RESOURCE_PACKS[resourceType];
  const qty = Math.max(1, Math.round(safeNum(packs, 1)));
  if (!pack) return { ok: false, error: 'INVALID_RESOURCE', state };

  const totalCost = pack.cost * qty;
  const next = clone(state);
  const paid = spendFromWallet(next, totalCost, wallet);
  if (!paid.ok) return { ok: false, error: paid.error, state };

  next.resources[resourceType] += pack.amount * qty;
  return { ok: true, cost: totalCost, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
}

/** Upgrade building tier (1 -> 2: 80k clean, 2 -> 3: 300k clean & Year 3 / week >= 97) */
export function upgradeBuilding(state) {
  const nextTier = state.buildingTier + 1;
  const tierDef = BUILDING_TIERS[nextTier];
  if (!tierDef) return { ok: false, error: 'MAX_TIER', state };
  if (nextTier === 3 && state.week < 97) {
    return { ok: false, error: 'YEAR_3_REQUIRED', state };
  }
  if (state.cleanCash < tierDef.upgradeCleanCost) {
    return { ok: false, error: 'INSUFFICIENT_CLEAN_CASH', state };
  }

  const next = clone(state);
  next.cleanCash -= tierDef.upgradeCleanCost;
  next.buildingTier = nextTier;

  // Insider archetype gets free copInformant upon reaching Tier 2
  if (nextTier === 2 && ARCHETYPES[next.archetype]?.freeInformantAtTier2) {
    next.connections.copInformant = true;
  }

  // Spawn rivals upon reaching Tier 3 if not yet present
  if (nextTier === 3 && next.rivals.length === 0) {
    next.rivals = clone(INITIAL_RIVALS);
  }

  return { ok: true, tier: nextTier, state: next };
}

/** Buy a Tier 3 connection */
export function buyConnection(state, connKey, wallet = 'dirty') {
  const def = CONNECTIONS[connKey];
  if (!def) return { ok: false, error: 'INVALID_CONNECTION', state };
  if (!isTier3Unlocked(state)) return { ok: false, error: 'TIER3_LOCKED', state };
  if (state.connections[connKey]) return { ok: false, error: 'ALREADY_OWNED', state };

  const next = clone(state);
  const paid = spendFromWallet(next, def.cost, wallet);
  if (!paid.ok) return { ok: false, error: paid.error, state };

  next.connections[connKey] = true;
  return { ok: true, cost: def.cost, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
}

/** Use Shredder emergency burn (-12 Heat, 8-week cooldown) */
export function useShredderBurn(state) {
  const shredderEntry = Object.entries(state.rooms).find(
    ([, r]) => r.type === 'shredder' && (r.burnCooldown || 0) <= 0
  );
  if (!shredderEntry) return { ok: false, error: 'SHREDDER_UNAVAILABLE', state };

  const next = clone(state);
  const [key] = shredderEntry;
  next.rooms[key].burnCooldown = ECONOMY.SHREDDER_COOLDOWN_WEEKS;
  next.heat = clamp(next.heat - ECONOMY.SHREDDER_BURN_HEAT, 0, 100);
  if (next.heat < 100) next.raidAlertWeeks = 0;
  return { ok: true, state: next };
}

/** Use Page Admin spin (-15 Heat, 6-week cooldown) */
export function usePageAdminSpin(state, wallet = 'dirty') {
  if (!state.connections?.pageAdmin) return { ok: false, error: 'NO_PAGE_ADMIN', state };
  if ((state.pageAdminCooldown || 0) > 0) return { ok: false, error: 'ON_COOLDOWN', state };

  const next = clone(state);
  const paid = spendFromWallet(next, ECONOMY.PAGE_ADMIN_SPIN_COST, wallet, { applyDirtyHeat: false });
  if (!paid.ok) return { ok: false, error: paid.error, state };

  next.pageAdminCooldown = ECONOMY.PAGE_ADMIN_COOLDOWN_WEEKS;
  next.heat = clamp(next.heat - ECONOMY.PAGE_ADMIN_SPIN_HEAT, 0, 100);
  if (next.heat < 100) next.raidAlertWeeks = 0;
  return { ok: true, walletUsed: paid.walletUsed, state: next };
}

/** Toggle Overdrive (allowed only on Payday — Week 4 of month) */
export function toggleOverdrive(state, active) {
  const want = typeof active === 'boolean' ? active : !state.overdriveActive;
  if (want && !isPaydayWeek(state.week)) {
    return { ok: false, error: 'ONLY_ON_PAYDAY_WEEK', state };
  }
  const next = clone(state);
  next.overdriveActive = want;
  return { ok: true, state: next };
}

/** Anti-softlock: Take an informal loan (+30,000 dirtyCash, max debt 150,000, 10%/month interest) */
export function takeLoan(state) {
  if (state.debt + ECONOMY.LOAN_AMOUNT > ECONOMY.MAX_DEBT) {
    return { ok: false, error: 'MAX_DEBT_REACHED', state };
  }
  const next = clone(state);
  next.dirtyCash += ECONOMY.LOAN_AMOUNT;
  next.debt += ECONOMY.LOAN_AMOUNT;
  return { ok: true, amount: ECONOMY.LOAN_AMOUNT, state: next };
}

/** Repay informal debt using dirtyCash */
export function repayDebt(state, amount) {
  const pay = Math.min(state.debt, state.dirtyCash, Math.max(0, Math.round(safeNum(amount, 0))));
  if (pay <= 0) return { ok: false, error: 'NOTHING_TO_REPAY', state };
  const next = clone(state);
  next.dirtyCash -= pay;
  next.debt -= pay;
  return { ok: true, paid: pay, state: next };
}

/** Voluntary relocation ("ทุบหม้อข้าวย้ายฐาน") to reset Heat to 15% anytime */
export function relocateBase(state, wallet = 'dirty') {
  if (state.ending) return { ok: false, error: 'ALREADY_ENDED', state };
  const cost = getEffectiveRelocateCost(state);
  const next = clone(state);
  const paid = spendFromWallet(next, cost, wallet, { applyDirtyHeat: false });
  if (!paid.ok) return { ok: false, error: paid.error, state };

  next.heat = 15;
  next.morale = clamp(next.morale - 8, 0, 100);
  next.raidAlertWeeks = 0;
  next.stats.relocations += 1;
  if (next.pendingEvent?.type === 'police_raid') {
    next.pendingEvent = null;
  }
  return { ok: true, cost, walletUsed: paid.walletUsed, state: next };
}

/** Tier 3 Rival Gang Sabotage: tip_police | bot_spam | poach_staff */
export function sabotageRival(state, rivalId, actionId, rng = Math.random, wallet = 'dirty') {
  if (!isTier3Unlocked(state)) return { ok: false, error: 'TIER3_LOCKED', state };
  const actionDef = RIVAL_ACTIONS[actionId];
  if (!actionDef) return { ok: false, error: 'INVALID_ACTION', state };

  const idx = (state.rivals || []).findIndex((rv) => rv.id === rivalId);
  if (idx === -1) return { ok: false, error: 'RIVAL_NOT_FOUND', state };

  const next = clone(state);
  const rival = next.rivals[idx];

  if (actionId === 'tip_police') {
    if (rival.raidedWeeksLeft > 0) {
      return { ok: false, error: 'RIVAL_ALREADY_RAIDED', state };
    }
    const paid = spendFromWallet(next, actionDef.cost, wallet);
    if (!paid.ok) return { ok: false, error: paid.error, state };
    rival.raidedWeeksLeft = 4;
    rival.hostility = clamp(rival.hostility - 25, 0, 100);
    next.heat = clamp(next.heat - 3, 0, 100);
    return { ok: true, actionId, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
  }

  if (actionId === 'bot_spam') {
    const paid = spendFromWallet(next, actionDef.cost, wallet);
    if (!paid.ok) return { ok: false, error: paid.error, state };
    next.dirtyCash += 6_000;
    rival.power = Math.max(10, rival.power - 10);
    rival.hostility = clamp(rival.hostility - 20, 0, 100);
    return { ok: true, actionId, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
  }

  if (actionId === 'poach_staff') {
    const paid = spendFromWallet(next, actionDef.cost, wallet);
    if (!paid.ok) return { ok: false, error: paid.error, state };
    rival.power = Math.max(10, rival.power - 8);
    rival.hostility = clamp(rival.hostility + 15, 0, 100);

    const traitKeys = Object.keys(STAFF_TRAITS);
    const trait = traitKeys[Math.floor(rng() * traitKeys.length)];
    const name = STAFF_NAMES[Math.floor(rng() * STAFF_NAMES.length)];
    const newId = `st_poach_${next.staff.length + 1}_${next.week}`;

    const member = {
      id: newId,
      name,
      trait,
      skill: 2,
      salary: ECONOMY.BASE_SALARY_BY_SKILL[1] || 4_200,
      loyalty: 75,
      isSnitch: false,
      cluesRevealed: [],
      roomKey: null
    };
    next.staff.push(member);
    return { ok: true, actionId, staff: member, walletUsed: paid.walletUsed, heatAdded: paid.heatAdded, state: next };
  }

  return { ok: false, error: 'INVALID_ACTION', state };
}

/** Resolve Police Raid when Heat >= 100 (Section 5.5; auto-falls back to cleanCash if dirtyCash short) */
export function resolveRaid(state, choice, wallet = 'dirty') {
  const next = clone(state);
  const bribeCost = getEffectiveBribeCost(next);
  const relocateCost = getEffectiveRelocateCost(next);

  if (choice === 'bribe') {
    const paid = spendFromWallet(next, bribeCost, wallet, { applyDirtyHeat: false, allowFallback: true });
    if (!paid.ok) return { ok: false, error: paid.error, state };
    next.heat = 50;
    next.morale = clamp(next.morale - 10, 0, 100);
    if (next.resources.mules > 0) next.resources.mules -= 1;
    next.raidAlertWeeks = 0;
    next.pendingEvent = null;
    return { ok: true, outcome: 'bribed', walletUsed: paid.walletUsed, state: next };
  }

  if (choice === 'relocate') {
    const paid = spendFromWallet(next, relocateCost, wallet, { applyDirtyHeat: false, allowFallback: true });
    if (!paid.ok) return { ok: false, error: paid.error, state };
    next.heat = 15;
    next.morale = clamp(next.morale - 8, 0, 100);
    next.raidAlertWeeks = 0;
    next.stats.relocations += 1;
    next.pendingEvent = null;
    return { ok: true, outcome: 'relocated', walletUsed: paid.walletUsed, state: next };
  }

  if (choice === 'surrender') {
    next.ending = 'B_ARRESTED';
    if (!next.codex.endingsUnlocked.includes('B_ARRESTED')) {
      next.codex.endingsUnlocked.push('B_ARRESTED');
    }
    next.pendingEvent = null;
    return { ok: true, outcome: 'arrested', state: next };
  }

  return { ok: false, error: 'INVALID_CHOICE', state };
}

const RECENT_EVENTS_LIMIT = 10;
const RECENT_VIPS_LIMIT = 4;

/** v1.5 Check if player meets requirements to execute a VIP Heist */
export function canExecuteVipHeist(state, vip) {
  if (!vip) return { ok: false, missingText: 'ไม่พบข้อมูลงานช้าง' };
  if (vip.reqScript && !state.scripts?.[vip.reqScript]?.unlocked) {
    return { ok: false, missingText: vip.reqLabel || 'ยังไม่ปลดล็อกสคริปต์ที่กำหนด' };
  }
  if (Array.isArray(vip.reqScripts) && vip.reqScripts.length > 0) {
    const hasAnyScript = vip.reqScripts.some((sid) => state.scripts?.[sid]?.unlocked);
    if (!hasAnyScript) {
      return { ok: false, missingText: vip.reqLabel || 'ยังไม่ปลดล็อกสคริปต์ที่กำหนด' };
    }
  }
  if (vip.reqRoom && !Object.values(state.rooms || {}).some((r) => r.type === vip.reqRoom)) {
    return { ok: false, missingText: vip.reqLabel || 'ยังไม่มีห้องที่กำหนด' };
  }
  if (Array.isArray(vip.reqRooms) && vip.reqRooms.length > 0) {
    const hasAnyRoom = Object.values(state.rooms || {}).some((r) => vip.reqRooms.includes(r.type));
    if (!hasAnyRoom) {
      return { ok: false, missingText: vip.reqLabel || 'ยังไม่มีห้องที่กำหนด' };
    }
  }
  return { ok: true, missingText: '' };
}

/** v1.5 Pick a 2-choice Interactive Room Event matching the given room's zone */
export function pickInteractiveRoomEvent(state, roomKey, rng = Math.random) {
  const room = state.rooms?.[roomKey];
  if (!room) return null;
  const def = ROOMS[room.type];
  if (!def) return null;
  const eligible = ROOM_INTERACTIVE_EVENTS.filter((ev) => ev.zones.includes(def.zone));
  const pool = eligible.length > 0 ? eligible : ROOM_INTERACTIVE_EVENTS;
  const idx = Math.min(pool.length - 1, Math.max(0, Math.floor(rng() * pool.length)));
  return {
    ...clone(pool[idx]),
    type: 'room_interactive',
    roomKey,
    roomName: def.name
  };
}

/** v1.5 Pick a Tier-appropriate VIP Heist avoiding recentVips */
export function pickVipHeist(state, rng = Math.random) {
  const eligible = VIP_HEISTS.filter((v) => v.minTier <= state.buildingTier);
  const pool = eligible.length > 0 ? eligible : VIP_HEISTS;
  const recent = Array.isArray(state.recentVips) ? state.recentVips.slice(-RECENT_VIPS_LIMIT) : [];
  const nonRecent = pool.filter((v) => !recent.includes(v.id));
  const candidates = nonRecent.length > 0 ? nonRecent : pool;
  if (candidates.length === 0) return null;
  const idx = Math.min(candidates.length - 1, Math.max(0, Math.floor(rng() * candidates.length)));
  return candidates[idx];
}

/** v1.5 Resolve a pending VIP Heist (accept = true to execute, false to skip safely) */
export function resolveVipHeist(state, accept) {
  const ev = state.pendingEvent;
  if (!ev || ev.type !== 'vip_heist') {
    return { ok: false, error: 'NO_PENDING_VIP', state };
  }
  const next = clone(state);
  if (!accept) {
    next.pendingEvent = null;
    return { ok: true, outcome: 'skipped', state: next };
  }

  const check = canExecuteVipHeist(state, ev);
  if (!check.ok) {
    return { ok: false, error: 'VIP_REQUIREMENT_NOT_MET', missingText: check.missingText, state };
  }

  const rewardDirty = Math.max(0, Math.round(safeNum(ev.rewardDirty, 0)));
  const heatGain = Math.max(0, safeNum(ev.heatGain, 0));
  next.dirtyCash += rewardDirty;
  next.stats.totalDirtyEarned += rewardDirty;
  next.heat = clamp(Number((next.heat + heatGain).toFixed(2)), 0, 100);
  next.stats.vipHeistsCompleted = safeNum(next.stats.vipHeistsCompleted, 0) + 1;
  next.pendingEvent = null;
  return { ok: true, outcome: 'completed', rewardDirty, heatGain, state: next };
}

/** v1.5 Tap an interactive room bubble (zero penalty if missed, instant bonus if tapped) */
export function tapRoomBubble(state, bubbleType, roomKey = null) {
  const def = ROOM_BUBBLES[bubbleType];
  if (!def) return { ok: false, error: 'INVALID_BUBBLE', state };
  if (roomKey !== null && !state.rooms?.[roomKey]) {
    return { ok: false, error: 'ROOM_NOT_FOUND', state };
  }

  const next = clone(state);
  let floatText = '';
  let floatKind = 'bubble';
  let dirtyGain = 0;

  if (bubbleType === 'transfer') {
    dirtyGain = Math.round(def.baseDirty * next.buildingTier);
    next.dirtyCash += dirtyGain;
    next.stats.totalDirtyEarned += dirtyGain;
    floatText = `+${dirtyGain.toLocaleString('en-US')} เทา`;
    floatKind = 'ops';
  } else if (bubbleType === 'slacker') {
    next.morale = clamp(next.morale + def.morale, 0, 100);
    for (const s of next.staff) {
      s.loyalty = clamp(s.loyalty + def.loyalty, 0, 100);
    }
    floatText = `ขวัญ +${def.morale} · ภักดี +${def.loyalty}`;
    floatKind = 'support';
  } else if (bubbleType === 'patrol') {
    next.heat = clamp(Number((next.heat + def.heatDelta).toFixed(2)), 0, 100);
    if (next.heat < 100) next.raidAlertWeeks = 0;
    floatText = `ความเสี่ยง ${def.heatDelta}%`;
    floatKind = 'front';
  }

  next.stats.bubblesTapped = safeNum(next.stats.bubblesTapped, 0) + 1;
  return { ok: true, bubbleType, roomKey, dirtyGain, floatText, floatKind, state: next };
}

/** v1.5 Evaluate current sequential Boss Mission status */
export function getCurrentMissionStatus(state) {
  const idx = Math.round(clamp(safeNum(state.missionIndex, 0), 0, BOSS_MISSIONS.length));
  if (idx >= BOSS_MISSIONS.length) {
    return { mission: null, index: idx, total: BOSS_MISSIONS.length, completed: false, allDone: true };
  }
  const mission = BOSS_MISSIONS[idx];
  const rooms = Object.entries(state.rooms || {});
  let completed = false;

  switch (mission.id) {
    case 'm_hire_2':
      completed = (state.staff || []).length >= 2;
      break;
    case 'm_upgrade_lv2':
      completed = rooms.some(([, r]) => (r.level || 1) >= 2);
      break;
    case 'm_unlock_script_2':
      completed = Object.entries(state.scripts || {}).some(
        ([sid, sc]) => sid !== 'sc_parcel' && sc?.unlocked
      );
      break;
    case 'm_any_combo': {
      const c = getActiveCombos(state);
      completed =
        c.bobaCoverKeys.size > 0 ||
        c.voiceRomanceFloors.size > 0 ||
        c.cleanSweep ||
        c.undergroundLoop;
      break;
    }
    case 'm_tier_2':
      completed = state.buildingTier >= 2;
      break;
    case 'm_b1_2_rooms':
      completed = rooms.filter(([k]) => k.startsWith('B1_')).length >= 2;
      break;
    case 'm_vip_1':
      completed = safeNum(state.stats?.vipHeistsCompleted, 0) >= 1;
      break;
    case 'm_rd_script':
      completed = (state.codex?.scriptsCrafted || []).length >= 1;
      break;
    case 'm_tier_3':
      completed = state.buildingTier >= 3;
      break;
    case 'm_clean_2_5m':
      completed = state.cleanCash >= 2_500_000;
      break;
    default:
      completed = false;
  }

  return { mission, index: idx, total: BOSS_MISSIONS.length, completed, allDone: false };
}

/** v1.5 Claim reward for the current Boss Mission and advance to the next one */
export function claimMissionReward(state) {
  const status = getCurrentMissionStatus(state);
  if (status.allDone || !status.mission) {
    return { ok: false, error: 'ALL_MISSIONS_DONE', state };
  }
  if (!status.completed) {
    return { ok: false, error: 'MISSION_NOT_COMPLETED', state };
  }

  const next = clone(state);
  const rw = status.mission.reward || {};
  if (rw.dirtyCash) {
    next.dirtyCash += rw.dirtyCash;
    next.stats.totalDirtyEarned += rw.dirtyCash;
  }
  if (rw.cleanCash) {
    next.cleanCash += rw.cleanCash;
    next.stats.totalCleanFromFront += rw.cleanCash;
  }
  if (rw.heat) {
    next.heat = clamp(Number((next.heat + rw.heat).toFixed(2)), 0, 100);
    if (next.heat < 100) next.raidAlertWeeks = 0;
  }
  if (rw.morale) {
    next.morale = clamp(next.morale + rw.morale, 0, 100);
  }
  if (rw.sims) {
    next.resources.sims += rw.sims;
  }
  if (rw.leads) {
    next.resources.leads += rw.leads;
  }
  next.missionIndex = status.index + 1;
  return { ok: true, mission: status.mission, rewardLabel: status.mission.rewardLabel, state: next };
}

export { claimMissionReward as claimBossMission };

/** Check whether a satirical event is eligible for the current buildingTier / heat */
export function isEventEligible(state, ev) {
  if (!ev) return false;
  const hasTier = Number.isFinite(ev.minTier);
  const hasHeat = Number.isFinite(ev.minHeat);
  if (!hasTier && !hasHeat) return true;
  const tierOk = hasTier ? state.buildingTier >= ev.minTier : false;
  const heatOk = hasHeat ? state.heat >= ev.minHeat : false;
  if (hasTier && hasHeat) {
    return ev.conditionMode === 'and' ? tierOk && heatOk : tierOk || heatOk;
  }
  return hasTier ? tierOk : heatOk;
}

/** Pick an eligible random event while avoiding the last 10 recentEvents */
export function pickRandomEvent(state, rng = Math.random) {
  const eligible = EVENTS_POOL.filter((ev) => isEventEligible(state, ev));
  const pool = eligible.length > 0 ? eligible : EVENTS_POOL;
  const recent = Array.isArray(state.recentEvents) ? state.recentEvents.slice(-RECENT_EVENTS_LIMIT) : [];
  const nonRecent = pool.filter((ev) => !recent.includes(ev.id));
  const candidates = nonRecent.length > 0 ? nonRecent : pool;
  if (candidates.length === 0) return null;
  const idx = Math.min(candidates.length - 1, Math.max(0, Math.floor(rng() * candidates.length)));
  return candidates[idx];
}

/** Check if player can afford a single event choice (dirtyCash OR cleanCash fallback) */
export function canAffordEventChoice(state, choice) {
  if (!choice) return false;
  if (choice.simsCost > 0) {
    const hasSims = (state.resources?.sims || 0) >= choice.simsCost;
    if (hasSims) return true;
    if (choice.fallbackDirtyCash < 0) {
      const cost = -choice.fallbackDirtyCash;
      return state.dirtyCash >= cost || state.cleanCash >= cost;
    }
    return false;
  }
  if (choice.dirtyCash < 0) {
    const cost = -choice.dirtyCash;
    return state.dirtyCash >= cost || state.cleanCash >= cost;
  }
  return true;
}

/**
 * Compute per-choice availability for a satirical event.
 * Guarantees anti-softlock: if no choice is strictly affordable, the cheapest choice stays selectable.
 */
export function getEventChoiceAvailability(state, ev) {
  const choices = ev?.choices || [];
  const items = choices.map((choice) => {
    const affordable = canAffordEventChoice(state, choice);
    let reason = null;
    let willUseCleanFallback = false;
    if (!affordable) {
      reason = choice.simsCost > 0 ? 'INSUFFICIENT_SIMS_AND_DIRTY_CASH' : 'INSUFFICIENT_DIRTY_CASH';
    } else if (choice.simsCost > 0 && (state.resources?.sims || 0) < choice.simsCost && choice.fallbackDirtyCash < 0) {
      const cost = -choice.fallbackDirtyCash;
      if (state.dirtyCash < cost && state.cleanCash >= cost) willUseCleanFallback = true;
    } else if (choice.dirtyCash < 0) {
      const cost = -choice.dirtyCash;
      if (state.dirtyCash < cost && state.cleanCash >= cost) willUseCleanFallback = true;
    }
    return { affordable, selectable: affordable, fallback: false, willUseCleanFallback, reason };
  });

  if (items.length > 0 && !items.some((item) => item.selectable)) {
    let cheapestIdx = 0;
    let cheapestCost = Infinity;
    for (let i = 0; i < choices.length; i += 1) {
      const c = choices[i];
      const cost =
        c.simsCost > 0
          ? Math.abs(c.fallbackDirtyCash || 0)
          : c.dirtyCash < 0
            ? -c.dirtyCash
            : 0;
      if (cost < cheapestCost) {
        cheapestCost = cost;
        cheapestIdx = i;
      }
    }
    items[cheapestIdx].selectable = true;
    items[cheapestIdx].fallback = true;
  }

  return items;
}

/** Resolve a pending satirical event (supports wallet='clean' or 'dirty', auto-falls back to cleanCash if dirtyCash short) */
export function resolveEvent(state, choiceIndex, rng = Math.random, wallet = 'dirty') {
  const ev = state.pendingEvent;
  if (!ev) return { ok: false, error: 'NO_PENDING_EVENT', state };
  if (ev.type === 'police_raid') {
    const map = ['bribe', 'relocate', 'surrender'];
    return resolveRaid(state, map[choiceIndex] || 'surrender', wallet);
  }
  if (ev.type === 'vip_heist') {
    return resolveVipHeist(state, choiceIndex === 0);
  }

  const choice = ev.choices?.[choiceIndex];
  if (!choice) return { ok: false, error: 'INVALID_CHOICE', state };

  const availability = getEventChoiceAvailability(state, ev);
  if (!availability[choiceIndex]?.selectable) {
    return { ok: false, error: availability[choiceIndex]?.reason || 'INSUFFICIENT_DIRTY_CASH', state };
  }

  const next = clone(state);
  let outcome = null;
  let walletUsed = null;
  let heatAdded = 0;

  if (choice.simsCost > 0) {
    if (next.resources.sims >= choice.simsCost) {
      next.resources.sims = Math.max(0, next.resources.sims - choice.simsCost);
      outcome = 'paid_sims';
    } else if (choice.fallbackDirtyCash < 0) {
      const cost = -choice.fallbackDirtyCash;
      const paid = spendFromWallet(next, cost, wallet, { applyDirtyHeat: true, allowFallback: true });
      if (paid.ok) {
        walletUsed = paid.walletUsed;
        heatAdded += paid.heatAdded;
        outcome = paid.walletUsed === 'clean' ? 'paid_clean_cash' : 'paid_dirty_cash';
      } else {
        next.dirtyCash = Math.max(0, next.dirtyCash - cost);
        outcome = 'paid_dirty_cash';
      }
    }
  }

  if (choice.dirtyCash) {
    if (choice.dirtyCash < 0) {
      const cost = -choice.dirtyCash;
      const paid = spendFromWallet(next, cost, wallet, { applyDirtyHeat: true, allowFallback: true });
      if (paid.ok) {
        walletUsed = paid.walletUsed;
        heatAdded += paid.heatAdded;
      } else {
        // Anti-softlock fallback when neither wallet covers the cheapest choice
        next.dirtyCash = Math.max(0, next.dirtyCash - cost);
      }
    } else {
      next.dirtyCash = Math.max(0, next.dirtyCash + choice.dirtyCash);
      next.stats.totalDirtyEarned += choice.dirtyCash;
    }
  }
  if (choice.cleanCash) {
    next.cleanCash = Math.max(0, next.cleanCash + choice.cleanCash);
    if (choice.cleanCash > 0) {
      next.stats.totalCleanFromFront += choice.cleanCash;
    }
  }
  if (choice.sims) {
    next.resources.sims = Math.max(0, next.resources.sims + choice.sims);
  }
  if (choice.leads) {
    next.resources.leads = Math.max(0, next.resources.leads + choice.leads);
  }
  if (choice.launderAmount > 0) {
    const moved = Math.min(next.dirtyCash, Math.round(choice.launderAmount));
    if (moved > 0) {
      next.dirtyCash -= moved;
      next.cleanCash += moved;
      next.stats.totalCleanFromScam += moved;
    }
  }
  if (choice.mules) {
    next.resources.mules = Math.max(0, next.resources.mules + choice.mules);
  }
  if (choice.gamble) {
    if (rng() < choice.gamble.chance) {
      if (choice.gamble.failMules) {
        next.resources.mules = Math.max(0, next.resources.mules + choice.gamble.failMules);
      }
      if (choice.gamble.failHeat) {
        next.heat = clamp(next.heat + choice.gamble.failHeat, 0, 100);
      }
      outcome = 'gamble_fail';
    } else {
      if (choice.gamble.winDirtyCash) {
        next.dirtyCash = Math.max(0, next.dirtyCash + choice.gamble.winDirtyCash);
        next.stats.totalDirtyEarned += choice.gamble.winDirtyCash;
      }
      if (choice.gamble.winHeat) {
        next.heat = clamp(next.heat + choice.gamble.winHeat, 0, 100);
      }
      outcome = 'gamble_win';
    }
  }
  if (choice.heat) {
    next.heat = clamp(next.heat + choice.heat, 0, 100);
  }

  if (choice.morale) {
    let moraleDelta = choice.morale;
    // Fragile staff take 2x morale hit on victim-scolding events
    if (ev.isVictimScold && moraleDelta < 0) {
      const hasFragile = next.staff.some((s) => s.trait === 'fragile');
      if (hasFragile) moraleDelta *= 2;
    }
    next.morale = clamp(next.morale + moraleDelta, 0, 100);
  }

  if (choice.loyaltyAll) {
    for (const s of next.staff) {
      s.loyalty = clamp(s.loyalty + choice.loyaltyAll, 0, 100);
    }
  }

  next.pendingEvent = null;
  return { ok: true, outcome, walletUsed, heatAdded, state: next };
}

/** Retire early once cleanCash >= 5,000,000 (Ending A or Ending C) */
export function retireNow(state) {
  if (state.ending) return { ok: false, error: 'ALREADY_ENDED', state };
  if (state.cleanCash < ECONOMY.GOAL_CLEAN_CASH) {
    return { ok: false, error: 'GOAL_NOT_REACHED', state };
  }

  const next = clone(state);
  const ending =
    next.stats.totalCleanFromFront > next.stats.totalCleanFromScam ? 'C_LEGIT' : 'A_RETIRED';
  next.ending = ending;
  if (!next.codex.endingsUnlocked.includes(ending)) {
    next.codex.endingsUnlocked.push(ending);
  }
  return { ok: true, ending, state: next };
}

/**
 * Main Weekly Tick (Pure Function)
 * Advances the simulation by 1 week and returns { state, report }.
 */
export function tickWeek(state, rng = Math.random) {
  if (state.ending) {
    return { state, report: { skipped: true, reason: 'ENDED' } };
  }
  if (state.pendingEvent) {
    return { state, report: { skipped: true, reason: 'PENDING_EVENT' } };
  }

  const next = clone(state);
  const arch = ARCHETYPES[next.archetype] || ARCHETYPES.sales;
  const combos = getActiveCombos(next);
  const payday = isPaydayWeek(next.week);
  const overdrive = payday && next.overdriveActive;
  const tier2Active = isTier2Unlocked(next);
  const tier3Active = isTier3Unlocked(next);

  // Unlock rivals automatically at week 97+ if not spawned yet
  if (tier3Active && next.rivals.length === 0) {
    next.rivals = clone(INITIAL_RIVALS);
  }

  // Cooldowns tick down
  if ((next.pageAdminCooldown || 0) > 0) {
    next.pageAdminCooldown -= 1;
  }
  for (const room of Object.values(next.rooms)) {
    if (room.type === 'shredder' && (room.burnCooldown || 0) > 0) {
      room.burnCooldown -= 1;
    }
  }

  const report = {
    week: next.week,
    payday,
    dirtyEarned: 0,
    legitEarned: 0,
    laundered: 0,
    overLaunderHeat: 0,
    heatDelta: 0,
    haltedRooms: [],
    roomOutputs: {},
    monthlySummary: null,
    raidTriggered: false,
    vipTriggered: false,
    ending: null
  };

  // 1. B1 Support Production & Passive Effects
  let shredderHeatReduction = 0;
  let breakRoomCount = 0;
  for (const [roomKey, room] of Object.entries(next.rooms)) {
    const def = ROOMS[room.type];
    if (!def || def.zone !== 'support') continue;
    const lvlMult = ECONOMY.LEVEL_MULTS[(room.level || 1) - 1] || 1;
    if (def.simsProduced) {
      const simsGain = Math.round(def.simsProduced * lvlMult * arch.b1ProdMult);
      next.resources.sims += simsGain;
      report.roomOutputs[roomKey] = {
        dirty: 0,
        clean: 0,
        laundered: 0,
        sims: simsGain,
        leads: 0,
        heatDelta: 0,
        moraleDelta: 0,
        label: `+${simsGain} ซิม`,
        kind: 'support'
      };
    }
    if (def.leadsProduced) {
      const leadsGain = Math.round(def.leadsProduced * lvlMult * arch.b1ProdMult);
      next.resources.leads += leadsGain;
      report.roomOutputs[roomKey] = {
        dirty: 0,
        clean: 0,
        laundered: 0,
        sims: 0,
        leads: leadsGain,
        heatDelta: 0,
        moraleDelta: 0,
        label: `+${leadsGain} รายชื่อ`,
        kind: 'support'
      };
    }
    if (def.heatReduction) {
      const heatRed = Number((def.heatReduction * lvlMult * arch.b1ProdMult).toFixed(1));
      shredderHeatReduction += heatRed;
      report.roomOutputs[roomKey] = {
        dirty: 0,
        clean: 0,
        laundered: 0,
        sims: 0,
        leads: 0,
        heatDelta: -heatRed,
        moraleDelta: 0,
        label: `-${heatRed}% เสี่ยง`,
        kind: 'support'
      };
    }
    if (room.type === 'break_room') {
      breakRoomCount += 1;
      next.morale = clamp(next.morale + def.moralePerWeek, 0, 100);
      for (const s of next.staff) {
        s.loyalty = clamp(s.loyalty + 1, 0, 100);
      }
      report.roomOutputs[roomKey] = {
        dirty: 0,
        clean: 0,
        laundered: 0,
        sims: 0,
        leads: 0,
        heatDelta: 0,
        moraleDelta: def.moralePerWeek,
        label: `+${def.moralePerWeek} ขวัญ`,
        kind: 'support'
      };
    }
  }

  // 2. Floor Veteran Buff map
  const veteranFloors = new Set();
  for (const s of next.staff) {
    if (s.trait === 'veteran' && s.roomKey) {
      const parsed = parseRoomKey(s.roomKey);
      if (parsed) veteranFloors.add(parsed.floor);
    }
  }

  // 3. Operations Rooms (F2-F4): Dirty Income, Resource Consumption, Heat
  const newsIncomeMult =
    next.activeNews?.effectType === 'income_mult' ? safeNum(next.activeNews.value, 1) : 1;
  const newsHeatMult =
    next.activeNews?.effectType === 'heat_mult' ? safeNum(next.activeNews.value, 1) : 1;

  const scriptsUsedCount = {};
  let rawOpsHeat = 0;

  for (const [roomKey, room] of Object.entries(next.rooms)) {
    const def = ROOMS[room.type];
    if (!def || def.zone !== 'ops') continue;

    // Resource bottleneck check (Tier 2+ or week >= 49)
    if (tier2Active) {
      const useMult = combos.undergroundLoop ? 0.8 : 1.0;
      const simsNeed = Math.ceil((def.simsPerWeek || 0) * useMult);
      const leadsNeed = Math.ceil((def.leadsPerWeek || 0) * useMult);

      if (
        next.resources.mules <= 0 ||
        next.resources.sims < simsNeed ||
        next.resources.leads < leadsNeed
      ) {
        report.haltedRooms.push(roomKey);
        continue;
      }

      next.resources.sims -= simsNeed;
      next.resources.leads -= leadsNeed;
    }

    const scriptId = room.scriptId && next.scripts[room.scriptId]?.unlocked ? room.scriptId : 'sc_parcel';
    const scriptDef = SCRIPTS[scriptId] || SCRIPTS.sc_parcel;
    const freshness = next.scripts[scriptId]?.freshness ?? 100;
    scriptsUsedCount[scriptId] = (scriptsUsedCount[scriptId] || 0) + 1;

    const lvlMult = ECONOMY.LEVEL_MULTS[(room.level || 1) - 1] || 1;
    const staffMember = room.staffId ? next.staff.find((s) => s.id === room.staffId) : null;

    // Staff trait & skill multiplier
    let traitMult = 1.0;
    if (staffMember) {
      // Skill bonus: skill 1 = 1.0, skill 2 = 1.15, skill 3 = 1.3
      traitMult *= 1 + (staffMember.skill - 1) * 0.15;
      if (staffMember.trait === 'sweet_talk' && (def.category === 'romance' || scriptId === 'sc_romance' || scriptId === 'sc_ai_prince')) {
        traitMult *= 1.25;
      }
      if (staffMember.trait === 'greedy') {
        // +15% faster closing, but skims 5%
        traitMult *= 1.15 * 0.95;
      }
    } else {
      // Unmanned ops room runs at 60% auto-efficiency
      traitMult *= 0.6;
    }

    const parsed = parseRoomKey(roomKey);
    if (parsed && veteranFloors.has(parsed.floor)) {
      traitMult *= 1.1;
    }

    let comboMult = 1.0;
    if (
      parsed &&
      combos.voiceRomanceFloors.has(parsed.floor) &&
      (room.type === 'ai_voice' || room.type === 'romance_chat')
    ) {
      comboMult *= 1.3;
    }

    // Morale efficiency factor (0.70 at 0 morale -> 1.00 at 100 morale)
    const moraleMult = 0.7 + 0.3 * (next.morale / 100);

    // Exact formula from SPEC.md Section 5.2
    const income = Math.round(
      def.baseIncome *
        lvlMult *
        (0.4 + (0.6 * freshness) / 100) *
        scriptDef.incomeMult *
        traitMult *
        comboMult *
        arch.opsIncomeMult *
        moraleMult *
        newsIncomeMult *
        (payday ? 1.25 : 1) *
        (overdrive ? 2 : 1)
    );

    next.dirtyCash += income;
    next.stats.totalDirtyEarned += income;
    report.dirtyEarned += income;
    if (income > 0) {
      report.roomOutputs[roomKey] = {
        dirty: income,
        clean: 0,
        laundered: 0,
        sims: 0,
        leads: 0,
        heatDelta: 0,
        moraleDelta: 0,
        label: `+${income.toLocaleString('en-US')} เทา`,
        kind: 'ops'
      };
    }

    rawOpsHeat += def.baseHeat * scriptDef.heatMult * (overdrive ? 1.8 : 1);
  }

  // 4. F1 Front Rooms: Legit Income + Laundering + Over-laundering Heat
  for (const [roomKey, room] of Object.entries(next.rooms)) {
    const def = ROOMS[room.type];
    if (!def || def.zone !== 'front') continue;

    const legit = getRoomLegitIncome(next, roomKey);
    next.cleanCash += legit;
    next.stats.totalCleanFromFront += legit;
    report.legitEarned += legit;

    const cap = getRoomCleanCap(next, roomKey);
    const target = Math.max(0, Math.round(safeNum(room.launderTarget, 0)));
    const amount = Math.min(target, next.dirtyCash);

    if (amount > 0) {
      next.dirtyCash -= amount;
      next.cleanCash += amount;
      next.stats.totalCleanFromScam += amount;
      report.laundered += amount;

      if (amount > cap) {
        const over = amount - cap;
        const steps = Math.ceil(over / ECONOMY.OVER_LAUNDER_STEP);
        const extraHeat = steps * ECONOMY.OVER_LAUNDER_HEAT_PER_STEP;
        report.overLaunderHeat += extraHeat;
      }
    }

    const fmtLaunder =
      amount >= 1000
        ? `ฟอก +${Number((amount / 1000).toFixed(amount >= 10000 ? 0 : 1))}k`
        : amount > 0
          ? `ฟอก +${amount.toLocaleString('en-US')}`
          : '';
    report.roomOutputs[roomKey] = {
      dirty: 0,
      clean: legit,
      legit,
      laundered: amount,
      sims: 0,
      leads: 0,
      heatDelta: 0,
      moraleDelta: 0,
      label: `+${legit.toLocaleString('en-US')} บาท`,
      subLabel: fmtLaunder,
      kind: 'front'
    };
  }

  // 5. Script Freshness Update (Section 5.3)
  for (const [scriptId, sc] of Object.entries(next.scripts)) {
    if (!sc.unlocked) continue;
    const usedBy = scriptsUsedCount[scriptId] || 0;
    if (usedBy > 0) {
      const decay = ECONOMY.FRESHNESS_DECAY_PER_ROOM * usedBy * arch.freshnessDecayMult;
      sc.freshness = Math.max(ECONOMY.FRESHNESS_MIN, Number((sc.freshness - decay).toFixed(2)));
    } else {
      sc.freshness = Math.min(ECONOMY.FRESHNESS_MAX, sc.freshness + ECONOMY.FRESHNESS_RECOVERY_IDLE);
    }
  }

  // 6. R&D Crafting Queue
  if (next.rdQueue) {
    next.rdQueue.weeksLeft -= 1;
    if (next.rdQueue.weeksLeft <= 0) {
      const targetId = next.rdQueue.targetScriptId;
      next.scripts[targetId] = { unlocked: true, freshness: 100 };
      if (!next.codex.scriptsCrafted.includes(targetId)) {
        next.codex.scriptsCrafted.push(targetId);
      }
      next.rdQueue = null;
    }
  }

  // 7. Snitch System (Section 5.4 — active in Tier 2+)
  let snitchHeat = 0;
  const existingSnitch = next.staff.find((s) => s.isSnitch);
  if (existingSnitch) {
    snitchHeat = ECONOMY.SNITCH_HEAT_PER_WEEK;
    if (
      next.week % ECONOMY.SNITCH_CLUE_INTERVAL_WEEKS === 0 &&
      existingSnitch.cluesRevealed.length < SNITCH_CLUES.length
    ) {
      const nextClue = SNITCH_CLUES[existingSnitch.cluesRevealed.length];
      existingSnitch.cluesRevealed.push(nextClue);
    }
  } else if (tier2Active) {
    const chance =
      ECONOMY.SNITCH_CHANCE_PER_WEEK * (breakRoomCount > 0 ? 0.5 : 1.0);
    for (const s of next.staff) {
      if (s.loyalty < ECONOMY.SNITCH_LOYALTY_THRESHOLD && rng() < chance) {
        s.isSnitch = true;
        s.cluesRevealed = [SNITCH_CLUES[0]];
        break;
      }
    }
  }

  // 8. Rival Gangs (Tier 3+)
  let rivalHeat = 0;
  if (tier3Active && next.rivals.length > 0) {
    for (const rv of next.rivals) {
      if (rv.raidedWeeksLeft > 0) {
        rv.raidedWeeksLeft -= 1;
      } else {
        rv.hostility = clamp(rv.hostility + 1.5, 0, 100);
        if (rv.hostility >= 80 && rng() < 0.25) {
          // Rival reports us to pages/police
          rivalHeat += 4;
          rv.hostility = 40;
        }
      }
    }
  }

  // 9. Aggregate Heat Update
  const comboHeatMult = combos.cleanSweep ? 0.75 : 1.0;
  const passiveCool = rawOpsHeat === 0 && report.overLaunderHeat === 0 ? 2.0 : 0.8;
  const netHeatDelta =
    rawOpsHeat * comboHeatMult * newsHeatMult +
    report.overLaunderHeat +
    snitchHeat +
    rivalHeat -
    shredderHeatReduction -
    passiveCool;

  const prevHeat = next.heat;
  next.heat = clamp(Number((next.heat + netHeatDelta).toFixed(2)), 0, 100);
  report.heatDelta = Number((next.heat - prevHeat).toFixed(2));

  // Mule freeze risk at high Heat in Tier 2+
  if (tier2Active && next.heat >= 70 && next.resources.mules > 0 && rng() < 0.12) {
    next.resources.mules -= 1;
  }

  // 10. Overdrive morale/loyalty fatigue & reset
  if (overdrive) {
    next.morale = clamp(next.morale - 3, 0, 100);
    for (const s of next.staff) {
      s.loyalty = clamp(s.loyalty - 3, 0, 100);
    }
  }
  next.overdriveActive = false;

  // 11. Monthly Accounting on Week 4 (Payday)
  if (payday) {
    const rent = BUILDING_TIERS[next.buildingTier].monthlyRent;
    const salaries = next.staff.reduce((sum, s) => sum + safeNum(s.salary, 0), 0);
    const interest = Math.round(next.debt * ECONOMY.DEBT_INTEREST_RATE);
    const totalDue = rent + salaries + interest;

    if (next.dirtyCash >= totalDue) {
      next.dirtyCash -= totalDue;
      for (const s of next.staff) {
        s.loyalty = clamp(s.loyalty + 2, 0, 100);
      }
    } else {
      const shortfall = totalDue - next.dirtyCash;
      next.dirtyCash = 0;
      // Shortfall lowers morale & loyalty instead of causing NaN or negative cash
      next.morale = clamp(next.morale - 10, 0, 100);
      for (const s of next.staff) {
        s.loyalty = clamp(s.loyalty - 8, 0, 100);
      }
      // Unpaid rent/interest rolls into debt up to MAX_DEBT
      next.debt = Math.min(ECONOMY.MAX_DEBT, next.debt + Math.round(shortfall * 0.5));
    }

    report.monthlySummary = { rent, salaries, interest, totalDue };
  }

  // 12. News Ticker Update
  if (next.activeNews) {
    next.activeNews.weeksLeft -= 1;
    if (next.activeNews.weeksLeft <= 0) {
      next.activeNews = null;
    }
  } else if (rng() < 0.22) {
    const pick = NEWS_POOL[Math.floor(rng() * NEWS_POOL.length)];
    next.activeNews = clone(pick);
  }

  // 13. Police Raid Check (Heat >= 100)
  if (next.heat >= 100) {
    if (next.connections.copInformant && next.raidAlertWeeks === 0) {
      // 2-week advance warning!
      next.raidAlertWeeks = 2;
    } else if (next.raidAlertWeeks > 1) {
      next.raidAlertWeeks -= 1;
    } else {
      next.raidAlertWeeks = 0;
      report.raidTriggered = true;
      next.pendingEvent = {
        id: 'ev_police_raid',
        type: 'police_raid',
        title: 'ตำรวจบุกตึก!',
        text: 'เกจความร้อนทะลุ 100%! รถสายตรวจจอดเต็มหน้าตึก ต้องตัดสินใจเดี๋ยวนี้!',
        bribeCost: getEffectiveBribeCost(next),
        relocateCost: getEffectiveRelocateCost(next)
      };
    }
  } else {
    next.raidAlertWeeks = 0;
    // v1.5 VIP Heist every 6-8 weeks, or satirical random event at 18% chance (if not payday and no raid)
    if (!payday) {
      const nextVipWeek = safeNum(next.nextVipWeek, 7);
      if (next.week >= nextVipWeek) {
        const vip = pickVipHeist(next, rng);
        if (vip) {
          next.pendingEvent = { ...clone(vip), type: 'vip_heist' };
          const recentV = Array.isArray(next.recentVips) ? next.recentVips : [];
          next.recentVips = [...recentV, vip.id].slice(-RECENT_VIPS_LIMIT);
          next.nextVipWeek = next.week + 6 + Math.floor(rng() * 3); // 6 to 8 weeks
          report.vipTriggered = true;
        }
      } else if (rng() < 0.18) {
        const ev = pickRandomEvent(next, rng);
        if (ev) {
          next.pendingEvent = clone(ev);
          const recent = Array.isArray(next.recentEvents) ? next.recentEvents : [];
          next.recentEvents = [...recent, ev.id].slice(-RECENT_EVENTS_LIMIT);
        }
      }
    }
  }

  // 14. End-of-240-Weeks Check (Section 5.7)
  if (next.week >= ECONOMY.MAX_WEEKS) {
    if (next.stats.totalCleanFromFront > next.stats.totalCleanFromScam) {
      next.ending = 'C_LEGIT';
    } else if (next.cleanCash >= ECONOMY.GOAL_CLEAN_CASH) {
      next.ending = 'A_RETIRED';
    } else {
      next.ending = 'B_ARRESTED';
    }
    if (!next.codex.endingsUnlocked.includes(next.ending)) {
      next.codex.endingsUnlocked.push(next.ending);
    }
    report.ending = next.ending;
  } else {
    next.week += 1;
  }

  return { state: next, report };
}
