/**
 * Shady Office Tycoon — Static Game Data (Single Source of Truth: SPEC.md Section 4)
 * Pure ES Module, zero DOM dependencies.
 */

export const ECONOMY = {
  GOAL_CLEAN_CASH: 5_000_000,
  MAX_WEEKS: 240,
  WEEKS_PER_MONTH: 4,
  WEEKS_PER_YEAR: 48,
  SLOTS_PER_FLOOR: 3,

  // Room upgrades (Levels 1-3)
  MAX_ROOM_LEVEL: 3,
  LEVEL_MULTS: [1.0, 1.25, 1.55],
  UPGRADE_COST_MULTS: [1.0, 1.8, 3.0],

  // Anti-softlock
  LOAN_AMOUNT: 30_000,
  MAX_DEBT: 150_000,
  DEBT_INTEREST_RATE: 0.10, // 10% per month (Week 4)
  DEMOLISH_REFUND_RATE: 0.50,

  // Laundering & Heat
  OVER_LAUNDER_STEP: 10_000,
  OVER_LAUNDER_HEAT_PER_STEP: 3,
  BRIBE_PER_TIER: 30_000,
  RELOCATE_BASE_COST: 90_000, // multiplied by buildingTier (discounted 30% with relocator)
  SHREDDER_BURN_HEAT: 12,
  SHREDDER_COOLDOWN_WEEKS: 8,
  PAGE_ADMIN_SPIN_COST: 15_000,
  PAGE_ADMIN_SPIN_HEAT: 15,
  PAGE_ADMIN_COOLDOWN_WEEKS: 6,

  // Snitch
  SNITCH_LOYALTY_THRESHOLD: 35,
  SNITCH_CHANCE_PER_WEEK: 0.15,
  SNITCH_HEAT_PER_WEEK: 2.5,
  SNITCH_CLUE_INTERVAL_WEEKS: 2,
  SNITCH_CATCH_HEAT_RELIEF: 15,
  SNITCH_HUSH_MONEY: 10_000,
  SNITCH_EXPOSE_HEAT: 10,
  WRONG_ACCUSE_MORALE_HIT: 20,

  // Freshness
  FRESHNESS_MIN: 10,
  FRESHNESS_MAX: 100,
  FRESHNESS_DECAY_PER_ROOM: 4,
  FRESHNESS_RECOVERY_IDLE: 2,

  // Staff hiring
  HIRE_COST_BASE: 5_000,
  BASE_SALARY_BY_SKILL: [2_500, 4_200, 6_500]
};

/** 4.1 Starting Archetypes */
export const ARCHETYPES = {
  sales: {
    id: 'sales',
    name: 'อดีตเซลส์ขายตรง',
    desc: 'สคริปต์ความสดใหม่ตกช้าลง 20%, รายได้คอลเซ็นเตอร์ +10%',
    freshnessDecayMult: 0.8,
    opsIncomeMult: 1.1,
    b1CostMult: 1.0,
    b1ProdMult: 1.0,
    bribeCostMult: 1.0,
    freeInformantAtTier2: false
  },
  tech: {
    id: 'tech',
    name: 'สายไอทีใต้ดิน',
    desc: 'ค่าสร้างห้องชั้น B1 ถูกกว่า 25%, ผลิตซิม/ข้อมูลได้ +25%',
    freshnessDecayMult: 1.0,
    opsIncomeMult: 1.08,
    b1CostMult: 0.75,
    b1ProdMult: 1.25,
    bribeCostMult: 1.0,
    freeInformantAtTier2: false
  },
  insider: {
    id: 'insider',
    name: 'สายเด็กเส้น',
    desc: 'เริ่มเกมมีสายข่าวโรงพักฟรี (เมื่อถึงระดับ 2), ค่าจ่ายส่วย/ปิดปากถูกลง 25%',
    freshnessDecayMult: 1.0,
    opsIncomeMult: 0.90,
    b1CostMult: 1.0,
    b1ProdMult: 1.0,
    bribeCostMult: 0.75,
    freeInformantAtTier2: true
  }
};

/** 4.2 Building Tiers */
export const BUILDING_TIERS = {
  1: {
    tier: 1,
    name: 'ตึกแถวเก่า',
    floors: ['F1', 'F2'],
    monthlyRent: 4_000,
    upgradeCleanCost: 0
  },
  2: {
    tier: 2,
    name: 'ออฟฟิศชานเมือง',
    floors: ['B1', 'F1', 'F2', 'F3'],
    monthlyRent: 12_000,
    upgradeCleanCost: 80_000
  },
  3: {
    tier: 3,
    name: 'ตึกหรูชายแดน',
    floors: ['B1', 'F1', 'F2', 'F3', 'F4'],
    monthlyRent: 28_000,
    upgradeCleanCost: 300_000
  }
};

/** 4.3 Rooms */
export const ROOMS = {
  // F1: Front / Laundering
  laundry: {
    id: 'laundry',
    name: 'ร้านซักรีด 24 ชม.',
    zone: 'front',
    allowedFloors: ['F1'],
    minTier: 1,
    buildCost: 8_000,
    cleanCap: 30_000,
    legitIncome: 2_500
  },
  boba: {
    id: 'boba',
    name: 'ร้านชานมไข่มุก',
    zone: 'front',
    allowedFloors: ['F1'],
    minTier: 1,
    buildCost: 18_000,
    cleanCap: 65_000,
    legitIncome: 5_500
  },
  art_gallery: {
    id: 'art_gallery',
    name: 'แกลเลอรีศิลปะทิพย์',
    zone: 'front',
    allowedFloors: ['F1'],
    minTier: 2,
    buildCost: 50_000,
    cleanCap: 180_000,
    legitIncome: 12_000
  },

  // F2-F4: Operations
  parcel_call: {
    id: 'parcel_call',
    name: 'ห้องโทรพัสดุตกค้าง',
    zone: 'ops',
    allowedFloors: ['F2', 'F3', 'F4'],
    minTier: 1,
    buildCost: 10_000,
    simsPerWeek: 5,
    leadsPerWeek: 0,
    baseIncome: 4_500,
    baseHeat: 1.5,
    defaultScript: 'sc_parcel',
    category: 'parcel'
  },
  romance_chat: {
    id: 'romance_chat',
    name: 'ห้องหลอกรักออนไลน์',
    zone: 'ops',
    allowedFloors: ['F2', 'F3', 'F4'],
    minTier: 1,
    buildCost: 22_000,
    simsPerWeek: 8,
    leadsPerWeek: 5,
    baseIncome: 9_500,
    baseHeat: 2.5,
    defaultScript: 'sc_romance',
    category: 'romance'
  },
  crypto_desk: {
    id: 'crypto_desk',
    name: 'ห้องคริปโต/หุ้นทิพย์',
    zone: 'ops',
    allowedFloors: ['F2', 'F3', 'F4'],
    minTier: 2,
    buildCost: 45_000,
    simsPerWeek: 12,
    leadsPerWeek: 10,
    baseIncome: 19_000,
    baseHeat: 4.5,
    defaultScript: 'sc_crypto',
    category: 'crypto'
  },
  ai_voice: {
    id: 'ai_voice',
    name: 'ห้องบอต AI / ปลอมเสียง',
    zone: 'ops',
    allowedFloors: ['F2', 'F3', 'F4'],
    minTier: 3,
    buildCost: 90_000,
    simsPerWeek: 15,
    leadsPerWeek: 15,
    baseIncome: 35_000,
    baseHeat: 6.0,
    defaultScript: 'sc_romance',
    category: 'ai'
  },

  // B1: Underground Support (Tier 2+)
  sim_farm: {
    id: 'sim_farm',
    name: 'ห้องฟาร์มซิมผี',
    zone: 'support',
    allowedFloors: ['B1'],
    minTier: 2,
    buildCost: 25_000,
    simsProduced: 25
  },
  data_scrape: {
    id: 'data_scrape',
    name: 'ห้องดูดข้อมูล',
    zone: 'support',
    allowedFloors: ['B1'],
    minTier: 2,
    buildCost: 28_000,
    leadsProduced: 20
  },
  shredder: {
    id: 'shredder',
    name: 'ห้องทำลายเอกสาร',
    zone: 'support',
    allowedFloors: ['B1'],
    minTier: 2,
    buildCost: 30_000,
    heatReduction: 2
  },
  rd_lab: {
    id: 'rd_lab',
    name: 'ห้องวิจัยมุก',
    zone: 'support',
    allowedFloors: ['B1'],
    minTier: 2,
    buildCost: 35_000,
    unlocksRd: true
  },
  break_room: {
    id: 'break_room',
    name: 'ห้องพักพนักงาน',
    zone: 'support',
    allowedFloors: ['B1'],
    minTier: 2,
    buildCost: 20_000,
    moralePerWeek: 3,
    snitchChanceMult: 0.5
  }
};

/** 4.4 Room Combos */
export const ROOM_COMBOS = {
  voice_romance: {
    id: 'voice_romance',
    name: 'เสียงหล่อโอนไว',
    desc: 'ห้องบอต AI / ปลอมเสียง อยู่ชั้นเดียวกับห้องแชตหลอกรัก → รายได้ทั้งสองห้อง +30%',
    incomeBonus: 0.30
  },
  clean_sweep: {
    id: 'clean_sweep',
    name: 'เนียนกริบ',
    desc: 'มีร้านชั้น F1 ครบ 3 ห้อง + มีห้องทำลายเอกสารชั้น B1 → ความเสี่ยงทั้งตึกขึ้นช้าลง 25%',
    heatMult: 0.75
  },
  underground_loop: {
    id: 'underground_loop',
    name: 'ครบวงจรใต้ดิน',
    desc: 'มีฟาร์มซิมผี + ห้องขุดรายชื่อชั้น B1 → ลดอัตราการใช้ซิมผี/รายชื่อของทั้งตึก 20%',
    resourceUseMult: 0.80
  },
  boba_cover: {
    id: 'boba_cover',
    name: 'ชานมบังตา',
    desc: 'ร้านชานมไข่มุกอยู่ตรงใต้ห้องสายเทาใดๆ → เพดานฟอกเงินของร้านชานม +20%',
    launderCapBonus: 0.20
  }
};

/** 4.5 Scripts & R&D Crafting */
export const SCRIPTS = {
  sc_parcel: {
    id: 'sc_parcel',
    name: 'พัสดุดาวอังคาร',
    incomeMult: 1.0,
    heatMult: 1.0,
    isCrafted: false,
    unlockCost: 0
  },
  sc_romance: {
    id: 'sc_romance',
    name: 'เจ้าชายต่างแดน',
    incomeMult: 1.3,
    heatMult: 1.2,
    isCrafted: false,
    unlockCost: 8_000
  },
  sc_crypto: {
    id: 'sc_crypto',
    name: 'คอร์สช้อนทองคำ',
    incomeMult: 1.6,
    heatMult: 1.5,
    isCrafted: false,
    unlockCost: 18_000
  },
  sc_ai_prince: {
    id: 'sc_ai_prince',
    name: 'เจ้าชายเสียงหล่อ AI',
    incomeMult: 2.1,
    heatMult: 1.6,
    isCrafted: true,
    craftWeeks: 2,
    craftCost: 25_000,
    requiresScript: 'sc_romance',
    requiresRoom: 'ai_voice'
  },
  sc_vip_parcel: {
    id: 'sc_vip_parcel',
    name: 'พัสดุทองคำ VIP',
    incomeMult: 1.8,
    heatMult: 1.3,
    isCrafted: true,
    craftWeeks: 2,
    craftCost: 20_000,
    requiresScript: 'sc_parcel',
    requiresSecondScript: 'sc_crypto'
  }
};

/** 4.6 Staff Traits & Snitch Clues */
export const STAFF_TRAITS = {
  sweet_talk: {
    id: 'sweet_talk',
    name: 'ปากหวาน',
    desc: 'ห้องแชตหลอกรัก รายได้ +25%'
  },
  fragile: {
    id: 'fragile',
    name: 'ใจบาง',
    desc: 'เวลาเจออีเวนต์โดนเหยื่อด่า ขวัญตก x2'
  },
  greedy: {
    id: 'greedy',
    name: 'หัวหมอ',
    desc: 'แอบหักเงินเทา 5% แต่ปิดยอดไว +15%'
  },
  veteran: {
    id: 'veteran',
    name: 'มือเก๋า',
    desc: 'ช่วยเพื่อนร่วมชั้นรายได้ +10%'
  }
};

export const STAFF_NAMES = [
  'สมชาย', 'น้องมิ้นต์', 'เจ๊ต้อย', 'ไอ้ปื๊ด', 'บาส', 'แพรว',
  'เก่ง', 'นุ๊ก', 'ต้อม', 'ออย', 'ป๊อป', 'เมย์', 'ตั้ม', 'หนิง'
];

export const SNITCH_CLUES = [
  'ชอบแอบออกไปคุยโทรศัพท์หลังตึกตอนพักเที่ยง',
  'ขวัญกำลังใจต่ำมากแต่ไม่ยอมลาออกสักที',
  'แอบถ่ายรูปบอร์ดรายชื่อลูกค้าเก็บไว้ในมือถือ'
];

/** Resource Market (Tier 2+) */
export const RESOURCE_PACKS = {
  leads: { id: 'leads', name: 'รายชื่อเหยื่อ (50 รายชื่อ)', amount: 50, cost: 4_500 },
  sims: { id: 'sims', name: 'ซิมผีเหมาโหล (50 ซิม)', amount: 50, cost: 4_000 },
  mules: { id: 'mules', name: 'บัญชีม้าสำรอง (2 บัญชี)', amount: 2, cost: 12_000 }
};

/** Connections (Tier 3 or week >= 97; insider gets copInformant free at Tier 2) */
export const CONNECTIONS = {
  copInformant: {
    id: 'copInformant',
    name: 'สายข่าวโรงพัก',
    desc: 'เห็นคำเตือนตำรวจลงล่วงหน้า 2 สัปดาห์',
    cost: 45_000
  },
  pageAdmin: {
    id: 'pageAdmin',
    name: 'แอดมินเพจดัง',
    desc: 'กดปั่นข่าวกลบกระแสลดความเสี่ยง -15 (พักใช้ 6 สัปดาห์)',
    cost: 55_000
  },
  relocator: {
    id: 'relocator',
    name: 'นายหน้าย้ายตึกด่วน',
    desc: 'ลดค่าย้ายฐานหนีตำรวจลง 30%',
    cost: 40_000
  }
};

/** Rival Gangs (Tier 3 or week >= 97) */
export const INITIAL_RIVALS = [
  { id: 'rv_1', name: 'แก๊งตึกแดง', power: 50, hostility: 20, raidedWeeksLeft: 0 },
  { id: 'rv_2', name: 'แก๊งซอยเก้าสายฟ้า', power: 65, hostility: 15, raidedWeeksLeft: 0 }
];

/** Rival Sabotage Actions (Tier 3+) */
export const RIVAL_ACTIONS = {
  tip_police: {
    id: 'tip_police',
    name: 'ส่งเบาะแสให้ตำรวจลง',
    desc: 'พักงานคู่แข่ง 4 สัปดาห์, ลดความแค้น -25, ลดความเสี่ยงเรา -3',
    cost: 15_000
  },
  bot_spam: {
    id: 'bot_spam',
    name: 'ยิงบอตป่วนระบบ',
    desc: 'ลดพลังคู่แข่ง -10, ลดความแค้น -20, เก็บตกเงินเทา +6,000',
    cost: 10_000
  },
  poach_staff: {
    id: 'poach_staff',
    name: 'ซื้อตัวลูกน้องคู่แข่ง',
    desc: 'ดึงลูกน้อง Lv.2 เข้าทีมทันที, ลดพลังคู่แข่ง -8 (ความแค้น +15)',
    cost: 18_000
  }
};

/** Satirical News Ticker Items (Safe cartoon tone) */
export const NEWS_POOL = [
  {
    id: 'news_mars_viral',
    text: 'ไวรัลขำกลิ้ง! ชาวเน็ตแห่เล่นมุก "พัสดุดาวอังคาร" ยอดโทรพุ่ง +20%',
    effectType: 'income_mult',
    value: 1.2,
    weeksLeft: 3
  },
  {
    id: 'news_police_campaign',
    text: 'สัปดาห์รณรงค์รู้ทันมุกเก่า! ความเสี่ยงพุ่งไวขึ้น +25%',
    effectType: 'heat_mult',
    value: 1.25,
    weeksLeft: 3
  },
  {
    id: 'news_boba_boom',
    text: 'กระแสชานมไข่มุกและซักรีด 24 ชม. ฮิตติดเทรนด์ รายได้หน้าร้าน +30%',
    effectType: 'front_mult',
    value: 1.3,
    weeksLeft: 4
  },
  {
    id: 'news_sim_crackdown',
    text: 'ค่ายมือถือตรวจเข้มซิมผี! ความเสี่ยงพุ่งไวขึ้น +15%',
    effectType: 'heat_mult',
    value: 1.15,
    weeksLeft: 2
  },
  {
    id: 'news_payday_fever',
    text: 'คนเมืองกระเป๋าตุงต้นเดือน ลูกค้าใจดีโอนไว รายได้ +15%',
    effectType: 'income_mult',
    value: 1.15,
    weeksLeft: 2
  }
];

/** Satirical Events (Auto-Pause popups) */
export const EVENTS_POOL = [
  {
    id: 'ev_angry_auntie',
    title: 'ป้าข้างบ้านโทรมาด่ากลับ!',
    text: 'เหยื่อรู้ทันมุกพัสดุดาวอังคาร สวดยับยาว 15 นาที ลูกน้องหน้าเสียทั้งชั้น',
    isVictimScold: true,
    choices: [
      {
        label: 'เลี้ยงชานมปลอบใจ (-3,000 เทา, ขวัญ +6)',
        dirtyCash: -3_000,
        morale: 6,
        heat: 0
      },
      {
        label: 'ปล่อยผ่านให้ทำใจ (ขวัญ -8, ความเสี่ยง +2)',
        dirtyCash: 0,
        morale: -8,
        heat: 2
      }
    ]
  },
  {
    id: 'ev_viral_page',
    title: 'เพจแฉลงรูปหน้าร้าน!',
    text: 'มีคนถ่ายรูปร้านบังหน้าเราไปโพสต์ถามว่า "ทำไมร้านซักรีดมีไฟเปิดทั้งตึก?"',
    isVictimScold: false,
    choices: [
      {
        label: 'ยิงโฆษณาโปรซักฟรีกลบกระแส (-8,000 เทา, ความเสี่ยง -5)',
        dirtyCash: -8_000,
        morale: 2,
        heat: -5
      },
      {
        label: 'ทำเป็นไม่รู้ไม่ชี้ (ความเสี่ยง +7)',
        dirtyCash: 0,
        morale: -3,
        heat: 7
      }
    ]
  },
  {
    id: 'ev_tech_glitch',
    title: 'บอตตอบแชตเพี้ยน!',
    text: 'สคริปต์เจ้าชายต่างแดนดันส่งสูตรต้มยำกุ้งไปให้ลูกค้าแทน ลูกค้าดันชอบ!',
    isVictimScold: false,
    choices: [
      {
        label: 'ขายสูตรอาหารต่อเลย! (+6,000 บาท, ขวัญ +4)',
        cleanCash: 6_000,
        morale: 4,
        heat: -2
      },
      {
        label: 'รีบดึงกลับเข้าสคริปต์เดิม (+5,000 เทา, ความเสี่ยง +3)',
        dirtyCash: 5_000,
        morale: 0,
        heat: 3
      }
    ]
  },
  {
    id: 'ev_staff_party',
    title: 'ลูกน้องขอจัดหมูกระทะดาดฟ้า',
    text: 'ทำงานหนักมาทั้งเดือน ทีมงานอยากตั้งเตาหมูกระทะคลายเครียด',
    isVictimScold: false,
    choices: [
      {
        label: 'บอสเลี้ยงเอง! (-4,000 เทา, ขวัญ +12, ภักดี +8)',
        dirtyCash: -4_000,
        morale: 12,
        loyaltyAll: 8,
        heat: 1
      },
      {
        label: 'งดก่อน ช่วงนี้ประหยัด (ขวัญ -6, ภักดี -5)',
        dirtyCash: 0,
        morale: -6,
        loyaltyAll: -5,
        heat: 0
      }
    ]
  },
  // --- v1.4 Tier 1+ Satirical Events (8 new) ---
  {
    id: 'ev_electric_meter',
    title: 'การไฟฟ้ามาจดมิเตอร์!',
    text: 'เจ้าหน้าที่การไฟฟ้าจ้องมิเตอร์ที่หมุนติ้วเป็นพัดลมเทอร์โบ แล้วถามว่า "ร้านนี้เปิดโรงงานอะไรครับ?"',
    isVictimScold: false,
    choices: [
      {
        label: 'อ้างเครื่องอบผ้าเสีย (-5,000 เทา, ความเสี่ยง -3)',
        dirtyCash: -5_000,
        heat: -3
      },
      {
        label: 'ตีมึนยิ้มสู้ (ความเสี่ยง +6)',
        dirtyCash: 0,
        heat: 6
      }
    ]
  },
  {
    id: 'ev_influencer_raid',
    title: 'อินฟลูฯ สายรีวิวบุกร้านบังหน้า!',
    text: 'อินฟลูฯ สายรีวิวเดินถือไม้กันสั่นเข้าร้าน ไลฟ์สดถามหา "เมนูเด็ดลับๆ ชั้นบน"',
    isVictimScold: false,
    choices: [
      {
        label: 'แจกของฟรีไล่กลับ (+4,000 บาท, ความเสี่ยง +4)',
        cleanCash: 4_000,
        heat: 4
      },
      {
        label: 'อ้างชั้นบนรีโนเวท (ความเสี่ยง -2, ขวัญ -2)',
        dirtyCash: 0,
        heat: -2,
        morale: -2
      }
    ]
  },
  {
    id: 'ev_rider_boba',
    title: 'ไรเดอร์สงสัยทำไมตึกร้างสั่งชานม 40 แก้ว',
    text: 'พี่ไรเดอร์หิ้วถุงชานมจนแขนล้า แล้วมองตึกทึบๆ อย่างสงสัยว่าคนข้างในมาจากไหนกันนัก',
    isVictimScold: false,
    choices: [
      {
        label: 'ทิปหนักปิดปาก (-2,500 เทา, ความเสี่ยง -3, ขวัญ +4)',
        dirtyCash: -2_500,
        heat: -3,
        morale: 4
      },
      {
        label: 'ปล่อยพี่แกงง (ความเสี่ยง +5)',
        dirtyCash: 0,
        heat: 5
      }
    ]
  },
  {
    id: 'ev_hia_tom_lunch',
    title: 'เฮียต้อมแวะมาส่งข้าวกล่องหน้าตึก!',
    text: 'เฮียต้อมร้านตามสั่งปากซอยขับมอเตอร์ไซค์มาจอด ถามเสียงดังว่าแก๊งข้างบนรับกะเพราไข่ดาวกี่กล่อง',
    isVictimScold: false,
    choices: [
      {
        label: 'เหมาข้าวเลี้ยงทั้งตึก (-3,500 เทา, ขวัญ +10, ความเสี่ยง -3)',
        dirtyCash: -3_500,
        morale: 10,
        heat: -3
      },
      {
        label: 'รับแค่กล่องเดียว (-500 เทา, ขวัญ +2)',
        dirtyCash: -500,
        morale: 2
      }
    ]
  },
  {
    id: 'ev_crypto_mining',
    title: 'ลูกน้องแอบใช้คอมออฟฟิศขุดเหรียญ!',
    text: 'เสียงพัดลมคอมดังสนั่นเหมือนเครื่องบินจะขึ้น พอเปิดดูพบลูกน้องแอบรันโปรแกรมขุดเหรียญกันทั้งแถว!',
    isVictimScold: false,
    choices: [
      {
        label: 'ยึดเหรียญเข้ากระเป๋า (+7,000 เทา, ขวัญ -6, ภักดี -5)',
        dirtyCash: 7_000,
        morale: -6,
        loyaltyAll: -5
      },
      {
        label: 'แบ่งคนละครึ่ง (+3,500 เทา, ขวัญ +5, ภักดี +6)',
        dirtyCash: 3_500,
        morale: 5,
        loyaltyAll: 6
      }
    ]
  },
  {
    id: 'ev_victim_callback',
    title: 'สายหลุดแต่เหยื่อโทรกลับมาโอนเอง!',
    text: 'สัญญาณเพิ่งตัดไปหยกๆ แต่เหยื่อดันโทรกลับมาถามเลขบัญชีเองเพราะกลัวพลาดสิทธิ์รับรางวัล',
    isVictimScold: false,
    choices: [
      {
        label: 'รับสายปิดยอด (+9,000 เทา, ความเสี่ยง +5)',
        dirtyCash: 9_000,
        heat: 5
      },
      {
        label: 'สงสารปล่อยไป (ขวัญ +6, ความเสี่ยง -3)',
        dirtyCash: 0,
        morale: 6,
        heat: -3
      }
    ]
  },
  {
    id: 'ev_wifi_down',
    title: 'ไวไฟตึกล่มกลางชั่วโมงทอง!',
    text: 'เราเตอร์ตึกควันขึ้นกลางชั่วโมงยอดโอนพุ่ง ลูกน้องนั่งจ้องจอกันตาปริบๆ',
    isVictimScold: false,
    choices: [
      {
        label: 'ติดเน็ตไฟเบอร์ด่วน (-6,000 เทา, ขวัญ +4)',
        dirtyCash: -6_000,
        morale: 4
      },
      {
        label: 'ใช้เน็ตมือถือตัวเอง (ขวัญ -8, ภักดี -6)',
        dirtyCash: 0,
        morale: -8,
        loyaltyAll: -6
      }
    ]
  },
  {
    id: 'ev_boss_birthday',
    title: 'วันเกิดบอส (ลูกน้องแอบซื้อเค้กมาเซอร์ไพรส์)',
    text: 'เปิดประตูออฟฟิศมาเจอไฟดับมืด ก่อนลูกน้องจะจุดเทียนร้องเพลงวันเกิดให้บอสทั้งชั้น',
    isVictimScold: false,
    choices: [
      {
        label: 'แจกโบนัสคนละซอง (-6,000 เทา, ขวัญ +15, ภักดี +12)',
        dirtyCash: -6_000,
        morale: 15,
        loyaltyAll: 12
      },
      {
        label: 'กินเค้กเสร็จทำงานต่อ (ขวัญ +4)',
        dirtyCash: 0,
        morale: 4
      }
    ]
  },
  // --- v1.4 Mega Event Pack Tier 1+ Satirical Events (9 new; total 17 Tier 1+) ---
  {
    id: 'ev_auntie_steal_power',
    title: 'ป้าข้างตึกแอบมาต่อไฟหลวงใช้!',
    text: 'สายไฟดำเส้นเบ้อเริ่มพาดข้ามกำแพงจากห้องข้างๆ มาเสียบปลั๊กหลังร้านเราหน้าตาเฉย!',
    isVictimScold: false,
    choices: [
      {
        label: 'ปล่อยใช้แลกความเงียบ (-2,000 เทา, ความเสี่ยง -3)',
        dirtyCash: -2_000,
        heat: -3
      },
      {
        label: 'ดึงปลั๊กด่ากลับ (ความเสี่ยง +4, ขวัญ +3)',
        dirtyCash: 0,
        heat: 4,
        morale: 3
      }
    ]
  },
  {
    id: 'ev_tv_scoop',
    title: "รายการทีวีขอถ่ายสกู๊ป 'ธุรกิจสู้ชีวิต'!",
    text: 'ทีมข่าวเห็นร้านซักรีดเปิดไฟทั้งคืน เลยขอสัมภาษณ์เป็นตัวอย่างธุรกิจ SME ขยันขันแข็ง',
    isVictimScold: false,
    choices: [
      {
        label: 'ออกกล้องสร้างภาพ (+8,000 บาท, ความเสี่ยง -4)',
        cleanCash: 8_000,
        heat: -4
      },
      {
        label: 'ปฏิเสธเนียนๆ (ความเสี่ยง +2, ขวัญ -2)',
        dirtyCash: 0,
        heat: 2,
        morale: -2
      }
    ]
  },
  {
    id: 'ev_city_inspectors',
    title: 'เทศกิจแวะมาตรวจทางเท้าหน้าตึก!',
    text: 'รถเทศกิจชะลอจอดหน้าป้ายร้านบังหน้า พร้อมหยิบใบสั่งขึ้นมาขยับข้อมือรอแล้ว',
    isVictimScold: false,
    choices: [
      {
        label: 'ยัดค่าปรับด่วน (-3,000 เทา, ความเสี่ยง -2)',
        dirtyCash: -3_000,
        heat: -2
      },
      {
        label: 'รีบยกป้ายหลบเข้าตึก (ขวัญ -3)',
        dirtyCash: 0,
        morale: -3
      }
    ]
  },
  {
    id: 'ev_lost_wallet',
    title: 'ลูกค้าหน้าร้านลืมกระเป๋าตังค์ไว้!',
    text: 'ลูกค้าที่แวะมาซักผ้าเดินออกไปลืมกระเป๋าตังค์ตุงๆ ทิ้งไว้บนเครื่องซักผ้าตัวริม',
    isVictimScold: false,
    choices: [
      {
        label: 'วิ่งเอาไปคืนเจ้าของ (ความเสี่ยง -5, ขวัญ +5)',
        dirtyCash: 0,
        heat: -5,
        morale: 5
      },
      {
        label: 'เก็บเงียบเข้ากระเป๋า (+5,000 เทา, ความเสี่ยง +4, ขวัญ -4)',
        dirtyCash: 5_000,
        heat: 4,
        morale: -4
      }
    ]
  },
  {
    id: 'ev_called_real_cop',
    title: 'ลูกน้องเผลอโทรไปหาตำรวจจริง!',
    text: 'ปลายสายรับแล้วพูดเสียงเข้มว่า "สวัสดีครับ สน.ครับ" ลูกน้องช็อกจนทำปากกากระเด็น!',
    isVictimScold: false,
    choices: [
      {
        label: 'หักซิมทิ้งด่วน (-10 ซิมผี หรือ -3,000 เทา, ความเสี่ยง +3)',
        simsCost: 10,
        fallbackDirtyCash: -3_000,
        heat: 3
      },
      {
        label: 'แถเป็นขายประกัน (50% ความเสี่ยง -2, 50% ความเสี่ยง +10)',
        dirtyCash: 0,
        gamble: {
          chance: 0.5,
          failHeat: 10,
          winHeat: -2
        }
      }
    ]
  },
  {
    id: 'ev_ac_leak',
    title: 'แอร์ชั้น 2 น้ำหยดใส่คอมพัง!',
    text: 'น้ำแอร์หยดลงเคสคอมดัง "ฟู่" ควันขึ้นฉุย ทั้งชั้นร้อนเหมือนเตาอบแถมเครื่องค้างไปแถบ',
    isVictimScold: false,
    choices: [
      {
        label: 'ซ่อมและซื้อเครื่องใหม่ (-5,500 เทา, ขวัญ +5)',
        dirtyCash: -5_500,
        morale: 5
      },
      {
        label: 'เอาถังน้ำรองใช้ต่อ (ขวัญ -7, ภักดี -4)',
        dirtyCash: 0,
        morale: -7,
        loyaltyAll: -4
      }
    ]
  },
  {
    id: 'ev_staff_binge_series',
    title: 'ลูกน้องติดซีรีส์ ไม่ยอมรับสาย!',
    text: 'เดินขึ้นมาตรวจงานเจอทั้งแถวจ้องจอเปิดซีรีส์ตอนอวสาน โทรศัพท์ดังรัวไม่มีใครเหลียวแล',
    isVictimScold: false,
    choices: [
      {
        label: 'ซื้อขนมมานั่งดูด้วย (-2,500 เทา, ขวัญ +8, ภักดี +6)',
        dirtyCash: -2_500,
        morale: 8,
        loyaltyAll: 6
      },
      {
        label: 'สั่งปิดจอเร่งยอด (+4,000 เทา, ขวัญ -7, ภักดี -5)',
        dirtyCash: 4_000,
        morale: -7,
        loyaltyAll: -5
      }
    ]
  },
  {
    id: 'ev_victim_fortune_teller',
    title: 'เหยื่อดันเป็นหมอดู สวนกลับทักดวงลูกน้อง!',
    text: 'ยังไม่ทันอ่านจบสคริปต์ ปลายสายดันทักแม่นเป๊ะว่าลูกน้องกำลังมีเคราะห์เรื่องความรักและงาน!',
    isVictimScold: false,
    choices: [
      {
        label: 'พาทีมไปทำบุญสะเดาะเคราะห์ (-3,000 เทา, ขวัญ +9, ความเสี่ยง -2)',
        dirtyCash: -3_000,
        morale: 9,
        heat: -2
      },
      {
        label: 'ไล่กลับไปทำงานต่อ (ขวัญ -6)',
        dirtyCash: 0,
        morale: -6
      }
    ]
  },
  {
    id: 'ev_lottery_win',
    title: 'หวยออก! ลูกน้องถูกเลขท้าย 2 ตัวทั้งชั้น',
    text: 'บ่ายสามครึ่งเสียงกรี๊ดลั่นตึก ลืมอ่านสคริปต์ไปชั่วคราวเพราะทั้งชั้นหุ้นกันซื้อเลขทะเบียนรถบอส!',
    isVictimScold: false,
    choices: [
      {
        label: 'สั่งหมูกระทะฉลอง (-2,500 เทา, ขวัญ +10, ภักดี +6)',
        dirtyCash: -2_500,
        morale: 10,
        loyaltyAll: 6
      },
      {
        label: 'สั่งเงียบเดี๋ยวข้างตึกสงสัย (ความเสี่ยง -2, ขวัญ -4)',
        dirtyCash: 0,
        heat: -2,
        morale: -4
      }
    ]
  },
  // --- v1.4 Conditional Special Events (4 earlier + 5 new = 9 total: tier >= 2 OR heat >= 40) ---
  {
    id: 'ev_social_detective',
    title: 'นักสืบโซเชียลแกะรอย IP!',
    text: 'เพจนักสืบโซเชียลโพสต์แผนที่สัญญาณชี้เป้ามาใกล้ซอยตึกเรา ชาวเน็ตแห่แชร์หลักพัน!',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'โละซิมผีทิ้ง (-20 ซิมผี หรือ -6,000 เทา, ความเสี่ยง -8)',
        simsCost: 20,
        fallbackDirtyCash: -6_000,
        heat: -8
      },
      {
        label: 'รอดราม่าซา (ความเสี่ยง +8)',
        dirtyCash: 0,
        heat: 8
      }
    ]
  },
  {
    id: 'ev_bank_mule_check',
    title: 'ธนาคารโทรเช็กยอดบัญชีม้า!',
    text: 'ฝ่ายตรวจสอบธนาคารโทรมาสอบถามความเคลื่อนไหวบัญชีม้าที่มียอดโอนเข้าถี่ยิบผิดปกติ',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'กระจายยอดหน้าร้าน (-5,000 เทา, ความเสี่ยง -5)',
        dirtyCash: -5_000,
        heat: -5
      },
      {
        label: 'วัดดวงปล่อยผ่าน (50% บัญชีม้า -1, 50% ได้ +5,000 เทา)',
        dirtyCash: 0,
        gamble: {
          chance: 0.5,
          failMules: -1,
          winDirtyCash: 5_000
        }
      }
    ]
  },
  {
    id: 'ev_feng_shui_master',
    title: 'หมอดูชื่อดังทักว่าตึกนี้ฮวงจุ้ยแรง!',
    text: 'ซินแสชื่อดังเดินผ่านหน้าตึกแล้วชะงัก ทักว่าตึกนี้ "ทางสามแพร่ง เงินเข้าไวแต่เจ้าที่แรง"',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'เช่าศาลพระภูมิ (-5,000 เทา, ขวัญ +10, ความเสี่ยง -4)',
        dirtyCash: -5_000,
        morale: 10,
        heat: -4
      },
      {
        label: 'ไม่เชื่อเรื่องงมงาย (ความเสี่ยง +3, ขวัญ -2)',
        dirtyCash: 0,
        heat: 3,
        morale: -2
      }
    ]
  },
  {
    id: 'ev_ex_staff_blackmail',
    title: 'อดีตลูกน้องเก่าโทรมาขอส่วนแบ่ง!',
    text: 'ลูกน้องเก่าที่เคยลาออกไปทักแชตมาขอยืมเงิน "ทำทุน" พร้อมแนบรูปมุมทำงานเก่าแบบมีนัยยะ',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'โอนค่าปิดปาก (-10,000 เทา, ความเสี่ยง -6)',
        dirtyCash: -10_000,
        heat: -6
      },
      {
        label: 'บล็อกแชตท้าให้แฉ (ความเสี่ยง +10, ขวัญ +3)',
        dirtyCash: 0,
        heat: 10,
        morale: 3
      }
    ]
  },
  // --- v1.4 Mega Event Pack Conditional Special Events (5 new) ---
  {
    id: 'ev_vip_leads_sale',
    title: 'พ่อค้าตลาดมืดเลหลังรายชื่อ VIP!',
    text: 'สายมืดทักแชตมาบอกว่ากำลังเทขายแฟ้มรายชื่อเหยื่อเกรดพรีเมียมราคาเหมา ลดแรงส่งท้ายเดือน',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'เหมามาทั้งหมด (-8,000 เทา, รายชื่อเหยื่อ +80, ความเสี่ยง +4)',
        dirtyCash: -8_000,
        leads: 80,
        heat: 4
      },
      {
        label: 'ไม่เอา เสี่ยงเกินไป (ความเสี่ยง -2)',
        dirtyCash: 0,
        heat: -2
      }
    ]
  },
  {
    id: 'ev_rival_spam_attack',
    title: 'คู่แข่งส่งสแปมยิงถล่มเบอร์ออฟฟิศ!',
    text: 'มือถือทุกเครื่องในห้องโทรสั่นไม่หยุดจากสายบอตปริศนาของแก๊งคู่แข่ง ทำเอาทำงานไม่ได้เลย',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'เปลี่ยนซิมผียกแผง (-25 ซิมผี หรือ -6,000 เทา, ขวัญ +4)',
        simsCost: 25,
        fallbackDirtyCash: -6_000,
        morale: 4
      },
      {
        label: 'ทนรับสายไปก่อน (ขวัญ -8, ความเสี่ยง +3)',
        dirtyCash: 0,
        morale: -8,
        heat: 3
      }
    ]
  },
  {
    id: 'ev_talkshow_invite',
    title: 'เพจดังเชิญบอสไปออกรายการโหนกระแส!',
    text: 'แอดมินเพจใหญ่ส่งข้อความเชิญ "เจ้าของร้านซักรีดปริศนา" ไปนั่งเก้าอี้ไขข้อข้องใจสดๆ หน้าไมค์!',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'ส่งทนายไปเคลียร์เงียบ (-12,000 เทา, ความเสี่ยง -10)',
        dirtyCash: -12_000,
        heat: -10
      },
      {
        label: 'ปิดเครื่องหนีไปก่อน (ความเสี่ยง +9, ขวัญ -4)',
        dirtyCash: 0,
        heat: 9,
        morale: -4
      }
    ]
  },
  {
    id: 'ev_mule_rent_hike',
    title: 'บัญชีม้าขอขึ้นค่าเช่าบัญชี!',
    text: 'เจ้าของบัญชีม้าโทรมางอแงว่า "ช่วงนี้ข่าวออกบ่อย ถ้าไม่เพิ่มค่าเช่าจะไปปิดบัญชีแล้วนะ"',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'จ่ายปิดปากตามคำขอ (-7,000 เทา, ความเสี่ยง -4)',
        dirtyCash: -7_000,
        heat: -4
      },
      {
        label: 'ตัดหางปล่อยวัด (บัญชีม้า -1, ความเสี่ยง +6)',
        dirtyCash: 0,
        mules: -1,
        heat: 6
      }
    ]
  },
  {
    id: 'ev_checkpoint_schedule',
    title: 'สายข่าวเสนอขายตารางตั้งด่าน!',
    text: 'สายลับลึกลับยื่นซองสีน้ำตาลเสนอขายตารางเวลาตั้งด่านและการลงตรวจประจำสัปดาห์',
    isVictimScold: false,
    minTier: 2,
    minHeat: 40,
    choices: [
      {
        label: 'ซื้อโพยไว้กันพลาด (-9,000 เทา, ความเสี่ยง -12)',
        dirtyCash: -9_000,
        heat: -12
      },
      {
        label: 'ประหยัดงบ วัดดวงเอา (ความเสี่ยง +4)',
        dirtyCash: 0,
        heat: 4
      }
    ]
  }
];

/** v1.5 VIP Heists (6 high-stakes targets across Tiers 1-3) */
export const VIP_HEISTS = [
  {
    id: 'vip_car_tent',
    name: 'เสี่ยเจ้าของเต็นท์รถ',
    title: 'งานช้าง VIP: เสี่ยเจ้าของเต็นท์รถ!',
    text: 'เสี่ยเต็นท์รถรายใหญ่เพิ่งขายรถหรูได้หลายคัน กำลังมองหาช่องทางโอนไวแบบไม่ต้องรอคิว',
    minTier: 1,
    reqScript: 'sc_parcel',
    reqLabel: 'ต้องปลดล็อกสคริปต์ "พัสดุดาวอังคาร"',
    rewardDirty: 45_000,
    heatGain: 14
  },
  {
    id: 'vip_amulet_madam',
    name: 'มาดามสายมูชอบเสี่ยงโชค',
    title: 'งานช้าง VIP: มาดามสายมูชอบเสี่ยงโชค!',
    text: 'มาดามเจ้าของร้านเครื่องรางออนไลน์กำลังอินกับเรื่องเนื้อคู่ต่างแดน พร้อมเปย์ไม่อั้นถ้าพูดถูกใจ',
    minTier: 1,
    reqScript: 'sc_romance',
    reqLabel: 'ต้องปลดล็อกสคริปต์ "เจ้าชายต่างแดน"',
    rewardDirty: 65_000,
    heatGain: 16
  },
  {
    id: 'vip_trade_coach',
    name: 'โค้ชเทรดทิพย์หน้าใหม่',
    title: 'งานช้าง VIP: โค้ชเทรดทิพย์หน้าใหม่!',
    text: 'โค้ชสอนเทรดชื่อดังกำลังหาโปรเจกต์ใหม่เอาไปโชว์ลูกศิษย์ มีเงินสดพร้อมโอนก้อนใหญ่!',
    minTier: 2,
    reqScript: 'sc_crypto',
    reqLabel: 'ต้องปลดล็อกสคริปต์ "คอร์สช้อนทองคำ"',
    rewardDirty: 95_000,
    heatGain: 18
  },
  {
    id: 'vip_art_collector',
    name: 'นักสะสมงานศิลปะกระเป๋าหนัก',
    title: 'งานช้าง VIP: นักสะสมงานศิลปะกระเป๋าหนัก!',
    text: 'นักสะสมตัวจริงพร้อมโอนเหมาคอลเลกชันลับราคาแรง ถ้าเรามีหน้าร้านแกลเลอรีหรือโต๊ะคริปโตรับงาน!',
    minTier: 2,
    reqRooms: ['art_gallery', 'crypto_desk'],
    reqLabel: 'ต้องมีห้อง "แกลเลอรีศิลปะทิพย์" หรือ "ห้องคริปโต/หุ้นทิพย์"',
    rewardDirty: 110_000,
    heatGain: 18
  },
  {
    id: 'vip_newbie_crypto',
    name: 'เศรษฐีคริปโตมือใหม่',
    title: 'งานช้าง VIP: เศรษฐีคริปโตมือใหม่!',
    text: 'นักลงทุนหน้าใหม่เพิ่งได้กำไรเหรียญมีม อยากลองต่อยอดในวงในระดับพรีเมียม',
    minTier: 3,
    reqScripts: ['sc_vip_parcel', 'sc_crypto'],
    reqLabel: 'ต้องปลดล็อกสคริปต์ "พัสดุทองคำ VIP" หรือ "คอร์สช้อนทองคำ"',
    rewardDirty: 150_000,
    heatGain: 20
  },
  {
    id: 'vip_property_tycoon',
    name: 'เจ้าพ่ออสังหาฯ ต่างจังหวัด',
    title: 'งานช้าง VIP: เจ้าพ่ออสังหาฯ ต่างจังหวัด!',
    text: 'เจ้าพ่อที่ดินกำลังเจรจาดีลลับทางโทรศัพท์ ถ้าปลอมเสียงได้เนียนกริบรับก้อนมหึมา!',
    minTier: 3,
    reqRoom: 'ai_voice',
    reqLabel: 'ต้องมีห้อง "ห้องบอต AI / ปลอมเสียง"',
    rewardDirty: 180_000,
    heatGain: 22
  }
];

/** v1.5 Interactive Room Events (2-choice quick popups when tapping room bubbles) */
export const ROOM_INTERACTIVE_EVENTS = [
  {
    id: 're_hesitant_victim',
    zones: ['ops'],
    icon: '📞',
    bubbleLabel: 'เหยื่อลังเล!',
    title: 'เหยื่อลังเลจะโอน',
    text: 'ปลายสายเงียบไปอึดใจเหมือนเริ่มเอะใจ ถ้าจังหวะดีปิดยอดได้ก้อนโตทันที!',
    choices: [
      {
        label: 'กดดันปิดยอดทันที (+6,000 เทา, ความเสี่ยง +3%)',
        dirtyCash: 6_000,
        heat: 3
      },
      {
        label: 'พูดหว่านล้อมใจเย็น (+3,000 เทา, ความเสี่ยง +0%)',
        dirtyCash: 3_000,
        heat: 0
      }
    ]
  },
  {
    id: 're_sleeping_staff',
    zones: ['ops', 'support'],
    icon: '❗',
    bubbleLabel: 'ลูกน้องงีบ!',
    title: 'ลูกน้องแอบงีบคาโต๊ะ',
    text: 'แอบเปิดประตูเข้ามาเจอพนักงานฟุบหลับข้างแก้วกาแฟเย็นชืด สายเข้าไม่รับ!',
    choices: [
      {
        label: 'ปลุกมาปั่นยอดต่อ (+4,000 เทา, ขวัญ -4)',
        dirtyCash: 4_000,
        morale: -4
      },
      {
        label: 'ปล่อยพัก 15 นาที (ขวัญ +6, ภักดี +4)',
        dirtyCash: 0,
        morale: 6,
        loyaltyAll: 4
      }
    ]
  },
  {
    id: 're_patrol_slow',
    zones: ['front'],
    icon: '🚓',
    bubbleLabel: 'สายตรวจผ่าน!',
    title: 'สายตรวจชะลอรถหน้าร้าน',
    text: 'รถสายตรวจชะลอไฟเลี้ยวตรงหน้าตึกพอดี ต้องรีบทำตัวให้เนียนที่สุด!',
    choices: [
      {
        label: 'แจกเครื่องดื่มฟรี (-2,000 เทา, ความเสี่ยง -6%)',
        dirtyCash: -2_000,
        heat: -6
      },
      {
        label: 'สั่งปิดไฟเงียบทั้งตึก (ความเสี่ยง -3%, ขวัญ -3)',
        dirtyCash: 0,
        heat: -3,
        morale: -3
      }
    ]
  },
  {
    id: 're_bulk_order',
    zones: ['front'],
    icon: '❗',
    bubbleLabel: 'บิลใหญ่มา!',
    title: 'ลูกค้าหน้าร้านขอเหมาบิลใหญ่',
    text: 'ลูกค้าขาจรอยากเหมาออร์เดอร์ล็อตใหญ่หน้าร้าน เป็นโอกาสดีที่จะเนียนยัดยอดฟอกเพิ่ม!',
    choices: [
      {
        label: 'รับออเดอร์ปกติ (+4,500 บาท, ความเสี่ยง -2%)',
        cleanCash: 4_500,
        heat: -2
      },
      {
        label: 'เนียนยัดยอดฟอกเพิ่ม (ฟอก +12,000 บาท จากเงินเทา, ความเสี่ยง +3%)',
        launderAmount: 12_000,
        heat: 3
      }
    ]
  },
  {
    id: 're_server_overheat',
    zones: ['support'],
    icon: '❗',
    bubbleLabel: 'เครื่องร้อนจัด!',
    title: 'เครื่องเซิร์ฟเวอร์/ซิมร้อนจัด',
    text: 'พัดลมชั้นใต้ดินหอนสนั่น กล่องซิมเริ่มอุ่นจนแทบปิ้งขนมปังได้!',
    choices: [
      {
        label: 'อัดพัดลมเร่งผลิต (+15 ซิมผี, +15 รายชื่อ, ความเสี่ยง +2%)',
        sims: 15,
        leads: 15,
        heat: 2
      },
      {
        label: 'พักเครื่องเช็กสาย (ความเสี่ยง -2%, ขวัญ +3)',
        dirtyCash: 0,
        heat: -2,
        morale: 3
      }
    ]
  },
  {
    id: 're_rival_spy',
    zones: ['front', 'ops', 'support'],
    icon: '❗',
    bubbleLabel: 'คนแปลกหน้า!',
    title: 'สายลับคู่แข่งแอบด้อมๆ มองๆ',
    text: 'ชายใส่แว่นดำยืนจ้องป้ายตึกเราไม่วางตา น่าจะเป็นสายสืบจากคู่แข่งแถวนี้!',
    choices: [
      {
        label: 'จ่ายค่าปิดปาก (-3,000 เทา, ความเสี่ยง -5%)',
        dirtyCash: -3_000,
        heat: -5
      },
      {
        label: 'ปล่อยผ่านไม่สนใจ (ความเสี่ยง +4%)',
        dirtyCash: 0,
        heat: 4
      }
    ]
  }
];

/** v1.5 Interactive Room Bubbles (kept for engine compatibility) */
export const ROOM_BUBBLES = {
  transfer: {
    id: 'transfer',
    icon: '📞',
    label: 'เหยื่อจะโอน!',
    baseDirty: 3_500
  },
  slacker: {
    id: 'slacker',
    icon: '💤',
    label: 'ลูกน้องอู้!',
    morale: 4,
    loyalty: 3
  },
  patrol: {
    id: 'patrol',
    icon: '🚓',
    label: 'สายตรวจผ่าน!',
    heatDelta: -4
  }
};

/** v1.5 Boss Missions (10 sequential short-term goals) */
export const BOSS_MISSIONS = [
  {
    id: 'm_hire_2',
    title: 'จ้างพนักงานคนที่ 2',
    rewardLabel: '+8,000 เทา',
    reward: { dirtyCash: 8_000 }
  },
  {
    id: 'm_upgrade_lv2',
    title: 'อัปเกรดห้องใดก็ได้เป็น Lv.2',
    rewardLabel: '+15,000 เทา',
    reward: { dirtyCash: 15_000 }
  },
  {
    id: 'm_unlock_script_2',
    title: 'ปลดล็อกสคริปต์ที่ 2',
    rewardLabel: '+12,000 เทา',
    reward: { dirtyCash: 12_000 }
  },
  {
    id: 'm_any_combo',
    title: 'เปิดคอมโบจัดวางห้อง 1 คอมโบ',
    rewardLabel: 'ความเสี่ยง -15%',
    reward: { heat: -15 }
  },
  {
    id: 'm_tier_2',
    title: 'อัปเกรดตึกเป็นระดับ 2',
    rewardLabel: '+25,000 บาท',
    reward: { cleanCash: 25_000 }
  },
  {
    id: 'm_b1_2_rooms',
    title: 'สร้างห้องชั้นใต้ดิน B1 อย่างน้อย 2 ห้อง',
    rewardLabel: '+40 ซิมผี · +40 รายชื่อ',
    reward: { sims: 40, leads: 40 }
  },
  {
    id: 'm_vip_1',
    title: 'ปิดงานช้าง VIP สำเร็จ 1 ครั้ง',
    rewardLabel: '+30,000 เทา',
    reward: { dirtyCash: 30_000 }
  },
  {
    id: 'm_rd_script',
    title: 'วิจัยสคริปต์ระดับสูงสำเร็จ 1 มุก',
    rewardLabel: 'ความเสี่ยง -20%',
    reward: { heat: -20 }
  },
  {
    id: 'm_tier_3',
    title: 'อัปเกรดตึกเป็นระดับ 3',
    rewardLabel: '+60,000 บาท',
    reward: { cleanCash: 60_000 }
  },
  {
    id: 'm_clean_2_5m',
    title: 'สะสมเงินครบ 2,500,000 บาท',
    rewardLabel: '+150,000 บาท',
    reward: { cleanCash: 150_000 }
  }
];
