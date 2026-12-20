/**
 * Shady Office Tycoon — Phase 2 Main Entry Point
 * Wires Auto-Tick + Smart Auto-Pause, localStorage persistence, and UI actions.
 */

import {
  createInitialState,
  getRoomCleanCap,
  buildRoom,
  upgradeRoom,
  demolishRoom,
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
  relocateBase,
  sabotageRival,
  toggleOverdrive,
  takeLoan,
  repayDebt,
  resolveRaid,
  resolveEvent,
  resolveVipHeist,
  pickInteractiveRoomEvent,
  tapRoomBubble,
  claimMissionReward,
  retireNow,
  isTier2Unlocked,
  isTier3Unlocked,
  tickWeek
} from './engine.js';
import { ROOM_INTERACTIVE_EVENTS } from './data.js';
import { createTimeController } from './time.js';
import { createAudioController } from './audio.js';
import { redeemPromoCode, detectInAppBrowser } from './codes.js';
import {
  loadLocalSave,
  writeLocalSave,
  clearLocalSave,
  exportSaveCode,
  importSaveCode
} from './save.js';
import {
  renderApp,
  spawnFloatingNumbers,
  spawnRoomFloat,
  syncBubbleDom
} from './ui.js';

const root = document.getElementById('app');
const timeCtrl = createTimeController(1);
const audioCtrl = createAudioController();
const inAppInfo = detectInAppBrowser(navigator.userAgent, window.location.search);
const TUTORIAL_SEEN_KEY = 'shady_tutorial_seen';

function hasSeenTutorial() {
  try {
    return window.localStorage.getItem(TUTORIAL_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

function markTutorialSeen() {
  try {
    window.localStorage.setItem(TUTORIAL_SEEN_KEY, '1');
  } catch {
    // Ignore storage errors in restricted/private browsing contexts
  }
}

let savedGame = loadLocalSave();
let gameState = savedGame || createInitialState();

const uiState = {
  screen: 'start', // "start" | "play"
  bossName: gameState.bossName || 'บอสใหญ่',
  selectedArchetype: gameState.archetype || 'sales',
  hasSavedGame: Boolean(savedGame),
  modal: inAppInfo.isInApp ? 'inapp' : null, // null | "build" | "room" | "staff" | "scripts" | "codex" | "settings" | "donate" | "inapp" | "news" | "room_event"
  tutorialStep: null, // null | "build_ops" | "build_front" | "start_time" | "explain_hud" | "inspect_front" | "claim_mission"
  tutorialReturnSpeed: null,
  pendingBuildSlotKey: null,
  inAppName: inAppInfo.appName,
  audioPrefs: audioCtrl.getPrefs(),
  promoCodeDraft: '',
  staffTab: 'roster', // "roster" | "resources" | "rescue"
  scriptsTab: 'scripts', // "scripts" | "connections" | "rivals"
  payWallet: 'dirty', // "clean" (safe) | "dirty" (+heat)
  confirmFireStaffId: null,
  selectedRoomKey: null,
  placementRoomType: null,
  monthlyReport: null,
  unlockNotice: null,
  activeBubble: null,
  zoomOut: false,
  exportCode: '',
  statusMsg: '',
  statusError: false
};

const BUBBLE_LIFETIME_MS = 8000;
let bubbleSpawnCooldownMs = 11000;

function resetBubbleTimer() {
  uiState.activeBubble = null;
  bubbleSpawnCooldownMs = 10000 + Math.random() * 4000;
}

function makeUnlockNotice(tier) {
  if (tier === 2) {
    return {
      tier: 2,
      title: 'ปลดล็อกระดับ 2: ออฟฟิศชานเมือง!',
      subtitle: 'ขยายกิจการใหญ่ขึ้นแล้ว แต่ระบบคอขวดและความลับใต้ดินเริ่มทำงานเต็มรูปแบบ',
      items: [
        'ชั้นใต้ดิน B1 และชั้น F3 สำหรับวางห้องสนับสนุนและห้องทำเงินเพิ่ม',
        'คลังทรัพยากร (ซิมผี / รายชื่อเหยื่อ / บัญชีม้า) และตลาดมืด',
        'ห้องวิจัยสำหรับผสมสคริปต์ระดับสูง',
        'ระบบหนอนบ่อนไส้ & เบาะแสสืบสวนพนักงานที่ความภักดีต่ำ'
      ]
    };
  }
  return {
    tier: 3,
    title: 'ปลดล็อกระดับ 3: ตึกหรูชายแดน!',
    subtitle: 'เข้าสู่สมรภูมิใหญ่เต็มตัว ระวังทั้งตำรวจและแก๊งคู่แข่ง!',
    items: [
      'ชั้น F4 และห้องบอต AI / ปลอมเสียง',
      'สายสัมพันธ์ใต้ดิน (สายข่าวโรงพัก, แอดมินเพจดัง, นายหน้าย้ายฐาน)',
      'แก๊งคู่แข่ง พร้อมปฏิบัติการส่งตำรวจลง, ยิงบอตป่วน และซื้อตัวลูกน้อง'
    ]
  };
}

const TUTORIAL_FLOW = [
  'build_ops',
  'build_front',
  'start_time',
  'explain_hud',
  'inspect_front',
  'claim_mission'
];

function prepareEmptyStarterForTutorial(state) {
  const next = JSON.parse(JSON.stringify(state));
  next.rooms = {};
  next.dirtyCash = 43_000; // 25,000 base + 10,000 parcel_call + 8,000 laundry
  next.heat = 0;
  if (Array.isArray(next.staff) && next.staff[0]) {
    next.staff[0].roomKey = null;
  }
  return next;
}

function finishBuildRoom(roomKey, roomType) {
  const res = buildRoom(gameState, roomKey, roomType, uiState.payWallet);
  if (!res.ok) return false;
  let nextState = res.state;

  if (uiState.tutorialStep === 'build_ops' && roomType === 'parcel_call') {
    const freeStaff = (nextState.staff || []).find((s) => !s.roomKey);
    if (freeStaff) {
      const assigned = assignStaff(nextState, freeStaff.id, roomKey);
      if (assigned.ok) nextState = assigned.state;
    }
    nextState.heat = 0;
    uiState.tutorialStep = 'build_front';
  } else if (uiState.tutorialStep === 'build_front' && roomType === 'laundry') {
    nextState.heat = 0;
    uiState.tutorialStep = 'start_time';
    timeCtrl.setSpeed(0);
  }

  uiState.modal = null;
  uiState.placementRoomType = null;
  uiState.pendingBuildSlotKey = null;
  audioCtrl.playSfx('build');
  commitState(nextState);
  return true;
}

function syncPauseFlags() {
  const tutorialPaused = Boolean(uiState.tutorialStep) && uiState.tutorialStep !== 'start_time';
  timeCtrl.setPauseFlag('modalOpen', uiState.screen !== 'play' || Boolean(uiState.modal) || tutorialPaused);
  timeCtrl.setPauseFlag('eventPending', Boolean(gameState.pendingEvent));
  timeCtrl.setPauseFlag('monthlyReportOpen', Boolean(uiState.monthlyReport));
  timeCtrl.setPauseFlag('unlockNoticeOpen', Boolean(uiState.unlockNotice));
  timeCtrl.setPauseFlag('placementMode', Boolean(uiState.placementRoomType));
  timeCtrl.setPauseFlag('hidden', document.visibilityState === 'hidden');
  timeCtrl.setPauseFlag('ended', Boolean(gameState.ending));
}

function openTutorial(defaultReturnSpeed = null) {
  uiState.tutorialReturnSpeed =
    typeof defaultReturnSpeed === 'number' ? defaultReturnSpeed : timeCtrl.getSnapshot().speed || 1;
  uiState.tutorialStep = 'build_ops';
  uiState.modal = null;
  uiState.placementRoomType = null;
  uiState.pendingBuildSlotKey = null;
  uiState.confirmFireStaffId = null;
  uiState.statusMsg = '';
  uiState.statusError = false;
  resetBubbleTimer();
  timeCtrl.setSpeed(0);
}

function closeTutorial() {
  markTutorialSeen();
  uiState.tutorialStep = null;
  uiState.pendingBuildSlotKey = null;
  const targetSpeed =
    typeof uiState.tutorialReturnSpeed === 'number' && uiState.tutorialReturnSpeed > 0
      ? uiState.tutorialReturnSpeed
      : 1;
  uiState.tutorialReturnSpeed = null;
  timeCtrl.setSpeed(targetSpeed);
  render();
}

function render() {
  syncPauseFlags();
  renderApp(root, gameState, uiState, timeCtrl.getSnapshot());
}

function commitState(nextState) {
  gameState = nextState;
  writeLocalSave(gameState);
  uiState.hasSavedGame = true;
  render();
}

// Smart Auto-Pause & Audio Auto-Suspend on tab switch / minimize
document.addEventListener('visibilitychange', () => {
  const hidden = document.visibilityState === 'hidden';
  audioCtrl.setHidden(hidden);
  syncPauseFlags();
  if (uiState.screen === 'play') render();
});

// Guard against accidental tick shifts while finger is pressing down on screen
root.addEventListener('pointerdown', () => {
  audioCtrl.unlock();
  timeCtrl.setPauseFlag('pointerHeld', true);
});
const releasePointer = () => {
  timeCtrl.setPauseFlag('pointerHeld', false);
};
window.addEventListener('pointerup', releasePointer);
window.addEventListener('pointercancel', releasePointer);

// Track inputs without re-rendering on every keystroke
root.addEventListener('input', (e) => {
  if (e.target.id === 'boss-name-input') {
    uiState.bossName = e.target.value;
  } else if (e.target.id === 'promo-code-input') {
    uiState.promoCodeDraft = e.target.value;
  }
});

// Unified delegated click handler
root.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  const action = btn.dataset.action;
  audioCtrl.unlock();
  if (action !== 'toggle-sfx' && action !== 'toggle-bgm') {
    audioCtrl.playSfx('click');
  }

  if (action === 'pick-archetype') {
    uiState.selectedArchetype = btn.dataset.archetype;
    render();
    return;
  }

  if (action === 'start-new-game') {
    let initial = createInitialState({
      bossName: uiState.bossName.trim() || 'บอสใหญ่',
      archetype: uiState.selectedArchetype
    });
    const runTutorial = !hasSeenTutorial();
    if (runTutorial) {
      initial = prepareEmptyStarterForTutorial(initial);
    }
    gameState = initial;
    writeLocalSave(gameState);
    uiState.hasSavedGame = true;
    uiState.screen = 'play';
    uiState.modal = null;
    uiState.monthlyReport = null;
    uiState.placementRoomType = null;
    uiState.pendingBuildSlotKey = null;
    resetBubbleTimer();
    timeCtrl.resetProgress();
    if (runTutorial) {
      openTutorial(1);
    } else {
      uiState.tutorialStep = null;
      timeCtrl.setSpeed(1);
    }
    render();
    return;
  }

  if (action === 'continue-save') {
    const loaded = loadLocalSave();
    if (loaded) {
      gameState = loaded;
      uiState.screen = 'play';
      uiState.modal = null;
      uiState.monthlyReport = null;
      uiState.placementRoomType = null;
      uiState.pendingBuildSlotKey = null;
      timeCtrl.resetProgress();
      if (!hasSeenTutorial()) {
        openTutorial(timeCtrl.getSnapshot().speed || 1);
      } else {
        uiState.tutorialStep = null;
      }
      render();
    }
    return;
  }

  if (action === 'open-tutorial') {
    openTutorial();
    render();
    return;
  }

  if (action === 'tutorial-next') {
    const idx = TUTORIAL_FLOW.indexOf(uiState.tutorialStep);
    if (idx >= 0 && idx < TUTORIAL_FLOW.length - 1) {
      uiState.tutorialStep = TUTORIAL_FLOW[idx + 1];
      if (uiState.tutorialStep === 'start_time') {
        timeCtrl.setSpeed(0);
      }
      render();
    } else {
      closeTutorial();
    }
    return;
  }

  if (action === 'tutorial-close') {
    closeTutorial();
    return;
  }

  if (action === 'back-to-start') {
    clearLocalSave();
    uiState.hasSavedGame = false;
    uiState.screen = 'start';
    uiState.modal = null;
    uiState.monthlyReport = null;
    render();
    return;
  }

  if (action === 'cycle-speed') {
    if (uiState.tutorialStep === 'start_time') {
      timeCtrl.setSpeed(1);
    } else {
      timeCtrl.cycleSpeed();
    }
    render();
    return;
  }

  if (action === 'toggle-zoom') {
    uiState.zoomOut = !uiState.zoomOut;
    render();
    return;
  }

  if (action === 'zoom-in') {
    uiState.zoomOut = false;
    render();
    return;
  }

  if (action === 'zoom-out') {
    uiState.zoomOut = true;
    render();
    return;
  }

  if (action === 'open-modal') {
    uiState.modal = btn.dataset.modal;
    uiState.placementRoomType = null;
    uiState.confirmFireStaffId = null;
    uiState.statusMsg = '';
    uiState.statusError = false;
    render();
    return;
  }

  if (action === 'close-modal') {
    uiState.modal = null;
    uiState.selectedRoomKey = null;
    uiState.confirmFireStaffId = null;
    uiState.statusMsg = '';
    render();
    return;
  }

  if (action === 'close-monthly') {
    uiState.monthlyReport = null;
    render();
    return;
  }

  if (action === 'close-unlock-notice') {
    uiState.unlockNotice = null;
    render();
    return;
  }

  if (action === 'set-staff-tab') {
    uiState.staffTab = btn.dataset.tab;
    uiState.confirmFireStaffId = null;
    uiState.statusMsg = '';
    render();
    return;
  }

  if (action === 'set-scripts-tab') {
    uiState.scriptsTab = btn.dataset.tab;
    uiState.statusMsg = '';
    render();
    return;
  }

  if (action === 'open-room') {
    uiState.selectedRoomKey = btn.dataset.roomKey;
    uiState.modal = 'room';
    if (uiState.tutorialStep === 'inspect_front' && String(btn.dataset.roomKey || '').startsWith('F1_')) {
      uiState.tutorialStep = 'claim_mission';
    }
    render();
    return;
  }

  if (action === 'open-build-for-slot') {
    uiState.pendingBuildSlotKey = btn.dataset.roomKey || null;
    uiState.modal = 'build';
    render();
    return;
  }

  if (action === 'set-pay-wallet') {
    uiState.payWallet = btn.dataset.wallet === 'clean' ? 'clean' : 'dirty';
    render();
    return;
  }

  if (action === 'start-placement') {
    const roomType = btn.dataset.roomType;
    if (uiState.pendingBuildSlotKey && finishBuildRoom(uiState.pendingBuildSlotKey, roomType)) {
      return;
    }
    uiState.pendingBuildSlotKey = null;
    uiState.placementRoomType = roomType;
    uiState.modal = null;
    render();
    return;
  }

  if (action === 'cancel-placement') {
    uiState.placementRoomType = null;
    uiState.pendingBuildSlotKey = null;
    render();
    return;
  }

  if (action === 'place-room-slot') {
    if (!finishBuildRoom(btn.dataset.roomKey, uiState.placementRoomType)) {
      uiState.placementRoomType = null;
      render();
    }
    return;
  }

  if (action === 'upgrade-building') {
    const prevTier2 = isTier2Unlocked(gameState);
    const prevTier3 = isTier3Unlocked(gameState);
    const res = upgradeBuilding(gameState);
    if (res.ok) {
      audioCtrl.playSfx('unlock');
      uiState.modal = null;
      if (res.tier === 2 && !prevTier2) {
        uiState.unlockNotice = makeUnlockNotice(2);
      } else if (res.tier === 3 && !prevTier3) {
        uiState.unlockNotice = makeUnlockNotice(3);
      }
      commitState(res.state);
    }
    return;
  }

  if (action === 'relocate-base') {
    const res = relocateBase(gameState, uiState.payWallet);
    if (res.ok) {
      uiState.statusMsg = 'ทุบหม้อข้าวย้ายฐานสำเร็จ! ลดความเสี่ยงเหลือ 15% แล้ว';
      uiState.statusError = false;
      commitState(res.state);
    } else {
      uiState.statusMsg = 'เงินในกระเป๋าที่เลือกไม่พอย้ายฐาน!';
      uiState.statusError = true;
      render();
    }
    return;
  }

  if (action === 'upgrade-room') {
    const res = upgradeRoom(gameState, btn.dataset.roomKey, uiState.payWallet);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'demolish-room') {
    const res = demolishRoom(gameState, btn.dataset.roomKey);
    if (res.ok) {
      if (uiState.modal === 'room') {
        uiState.modal = null;
        uiState.selectedRoomKey = null;
      } else {
        uiState.statusMsg = `ยุบห้องคืนทุน 50% (+${res.refund.toLocaleString('en-US')} เทา)`;
        uiState.statusError = false;
      }
      commitState(res.state);
    }
    return;
  }

  if (action === 'adj-launder') {
    const key = btn.dataset.roomKey;
    const delta = Number(btn.dataset.delta || 0);
    const cur = gameState.rooms[key]?.launderTarget || 0;
    const res = setLaunderTarget(gameState, key, Math.max(0, cur + delta));
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'set-launder-cap') {
    const key = btn.dataset.roomKey;
    const cap = getRoomCleanCap(gameState, key);
    const res = setLaunderTarget(gameState, key, cap);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'set-room-script') {
    const res = setRoomScript(gameState, btn.dataset.roomKey, btn.dataset.scriptId);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'shredder-burn') {
    const res = useShredderBurn(gameState);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'hire-staff') {
    const res = hireStaff(gameState, { skill: 1, wallet: uiState.payWallet });
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'assign-staff') {
    const res = assignStaff(gameState, btn.dataset.staffId, btn.dataset.roomKey);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'ask-fire-staff') {
    uiState.confirmFireStaffId = btn.dataset.staffId;
    render();
    return;
  }

  if (action === 'cancel-fire-staff') {
    uiState.confirmFireStaffId = null;
    render();
    return;
  }

  if (action === 'confirm-fire-staff') {
    const payHushMoney = btn.dataset.hush === '1';
    const res = investigateStaff(gameState, btn.dataset.staffId, { payHushMoney, wallet: uiState.payWallet });
    uiState.confirmFireStaffId = null;
    if (res.ok) {
      if (res.caught) {
        uiState.statusMsg = res.paidHush
          ? 'จับหนอนบ่อนไส้ได้! จ่ายค่าปิดปากเรียบร้อย (ความเสี่ยง -15)'
          : 'จับหนอนบ่อนไส้ได้! แต่ไม่ได้จ่ายค่าปิดปากเลยโดนแฉกลับ (ความเสี่ยง +10)';
        uiState.statusError = !res.paidHush;
      } else {
        uiState.statusMsg = 'ไล่ออกผิดคน! พนักงานคนนี้ไม่ใช่หนอน (ขวัญทีม -20)';
        uiState.statusError = true;
      }
      commitState(res.state);
    }
    return;
  }

  if (action === 'sabotage-rival') {
    const res = sabotageRival(gameState, btn.dataset.rivalId, btn.dataset.sabotage, Math.random, uiState.payWallet);
    if (res.ok) {
      const msgMap = {
        tip_police: 'ส่งเบาะแสสำเร็จ! ตำรวจลงแก๊งคู่แข่งพักงาน 4 สัปดาห์',
        bot_spam: 'ยิงบอตป่วนสำเร็จ! ลดพลังคู่แข่งและเก็บตกเงินเทา +6,000',
        poach_staff: `ซื้อตัวลูกน้อง Lv.2 (${res.staff?.name || 'คนใหม่'}) เข้าทีมแล้ว!`
      };
      uiState.statusMsg = msgMap[res.actionId] || 'ปฏิบัติการสำเร็จ!';
      uiState.statusError = false;
      commitState(res.state);
    }
    return;
  }

  if (action === 'buy-resource') {
    const res = buyResource(gameState, btn.dataset.resource, 1, uiState.payWallet);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'take-loan') {
    const res = takeLoan(gameState);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'repay-debt') {
    const res = repayDebt(gameState, 30_000);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'toggle-overdrive') {
    const res = toggleOverdrive(gameState);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'unlock-script') {
    const res = unlockScript(gameState, btn.dataset.scriptId, uiState.payWallet);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'craft-script') {
    const res = startRdCraft(gameState, btn.dataset.scriptId, uiState.payWallet);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'buy-connection') {
    const res = buyConnection(gameState, btn.dataset.conn, uiState.payWallet);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'page-admin-spin') {
    const res = usePageAdminSpin(gameState, uiState.payWallet);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'resolve-raid') {
    const res = resolveRaid(gameState, btn.dataset.choice);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'resolve-event') {
    const res = resolveEvent(gameState, Number(btn.dataset.choiceIndex));
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'retire-now') {
    const res = retireNow(gameState);
    if (res.ok) commitState(res.state);
    return;
  }

  if (action === 'export-save') {
    uiState.exportCode = exportSaveCode(gameState);
    uiState.statusMsg = 'สร้างรหัสย้ายเครื่องแล้ว คัดลอกเก็บไว้ได้เลย';
    uiState.statusError = false;
    render();
    return;
  }

  if (action === 'import-save') {
    const box = document.getElementById('save-code-box');
    const res = importSaveCode(box ? box.value : '');
    if (res.ok) {
      uiState.exportCode = '';
      uiState.statusMsg = 'นำเข้าเซฟสำเร็จ!';
      uiState.statusError = false;
      commitState(res.state);
    } else {
      uiState.statusMsg = res.error;
      uiState.statusError = true;
      render();
    }
    return;
  }

  if (action === 'toggle-sfx') {
    uiState.audioPrefs = audioCtrl.toggleSfx();
    render();
    return;
  }

  if (action === 'toggle-bgm') {
    uiState.audioPrefs = audioCtrl.toggleBgm();
    render();
    return;
  }

  if (action === 'redeem-code') {
    const input = document.getElementById('promo-code-input');
    const code = input ? input.value : uiState.promoCodeDraft;
    const res = redeemPromoCode(gameState, code, { hostname: window.location.hostname });
    uiState.statusMsg = res.message;
    uiState.statusError = !res.ok;
    if (res.ok) {
      uiState.promoCodeDraft = '';
      audioCtrl.playSfx('unlock');
      commitState(res.state);
    } else {
      audioCtrl.playSfx('warn');
      render();
    }
    return;
  }

  if (action === 'copy-game-url') {
    const url = window.location.href.split('?')[0];
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => {
          uiState.statusMsg = 'คัดลอกลิงก์เกมแล้ว! นำไปวางใน Safari หรือ Chrome ได้เลย';
          uiState.statusError = false;
          render();
        })
        .catch(() => {
          uiState.statusMsg = 'คัดลอกอัตโนมัติไม่ได้ กรุณาแตะเมนู ⋯ แล้วเลือก "เปิดใน Safari / Chrome" แทนครับ';
          uiState.statusError = true;
          render();
        });
    } else {
      uiState.statusMsg = 'กรุณาแตะเมนู ⋯ แล้วเลือก "เปิดใน Safari / Chrome" หรือคัดลอกลิงก์จากแถบด้านบนครับ';
      uiState.statusError = false;
      render();
    }
    return;
  }

  if (action === 'dismiss-inapp') {
    uiState.modal = null;
    uiState.statusMsg = '';
    render();
    return;
  }

  if (action === 'resolve-vip') {
    const accept = btn.dataset.accept === '1';
    const res = resolveVipHeist(gameState, accept);
    if (res.ok) {
      if (res.outcome === 'completed') {
        audioCtrl.playSfx('cash');
      }
      commitState(res.state);
    }
    return;
  }

  if (action === 'open-news') {
    audioCtrl.playSfx('click');
    uiState.modal = 'news';
    uiState.statusMsg = '';
    uiState.statusError = false;
    render();
    return;
  }

  if (action === 'open-room-event') {
    const roomKey = btn.dataset.roomKey || null;
    const eventId = btn.dataset.eventId || null;
    resetBubbleTimer();
    let ev = null;
    if (eventId && roomKey && gameState.rooms?.[roomKey]) {
      const found = ROOM_INTERACTIVE_EVENTS.find((x) => x.id === eventId);
      if (found) {
        ev = {
          ...JSON.parse(JSON.stringify(found)),
          type: 'room_interactive',
          roomKey,
          roomName: gameState.rooms[roomKey].type
        };
      }
    }
    if (!ev && roomKey) {
      ev = pickInteractiveRoomEvent(gameState, roomKey);
    }
    if (ev) {
      const picked = pickInteractiveRoomEvent(gameState, roomKey);
      if (eventId) {
        const exact = ROOM_INTERACTIVE_EVENTS.find((x) => x.id === eventId);
        if (exact && picked) {
          ev = {
            ...JSON.parse(JSON.stringify(exact)),
            type: 'room_interactive',
            roomKey,
            roomName: picked.roomName
          };
        }
      } else {
        ev = picked;
      }
      audioCtrl.playSfx('warn');
      gameState = { ...gameState, pendingEvent: ev };
      commitState(gameState);
    } else {
      syncBubbleDom(root, null);
    }
    return;
  }

  if (action === 'tap-room-bubble') {
    const bubbleType = btn.dataset.bubbleType;
    const roomKey = btn.dataset.roomKey || null;
    const res = tapRoomBubble(gameState, bubbleType, roomKey);
    resetBubbleTimer();
    if (res.ok) {
      audioCtrl.playSfx(bubbleType === 'transfer' ? 'cash' : 'unlock');
      commitState(res.state);
      if (res.roomKey && res.floatText) {
        spawnRoomFloat(root, res.roomKey, res.floatText, res.floatKind || 'ops');
      }
    } else {
      syncBubbleDom(root, null);
    }
    return;
  }

  if (action === 'claim-mission') {
    const res = claimMissionReward(gameState);
    if (res.ok) {
      audioCtrl.playSfx('unlock');
      if (uiState.tutorialStep === 'claim_mission') {
        markTutorialSeen();
        uiState.tutorialStep = null;
        timeCtrl.setSpeed(1);
      }
      commitState(res.state);
    }
    return;
  }

  if (action === 'reset-game') {
    clearLocalSave();
    uiState.hasSavedGame = false;
    uiState.modal = null;
    uiState.monthlyReport = null;
    resetBubbleTimer();
    uiState.screen = 'start';
    render();
  }
});

// Main Auto-Tick animation loop
let lastFrameTs = performance.now();
function loop(now) {
  const dt = now - lastFrameTs;
  lastFrameTs = now;

  syncPauseFlags();
  const ticks = timeCtrl.advance(dt);
  if (ticks > 0) {
    const prevTier2 = isTier2Unlocked(gameState);
    const prevTier3 = isTier3Unlocked(gameState);
    const prevAlert = gameState.raidAlertWeeks || 0;
    const { state: next, report } = tickWeek(gameState);
    gameState = next;
    if (report.raidTriggered) {
      audioCtrl.playSfx('raid');
    } else if (report.vipTriggered) {
      audioCtrl.playSfx('unlock');
    } else if (gameState.raidAlertWeeks > 0 && prevAlert === 0) {
      audioCtrl.playSfx('warn');
    } else if (report.laundered > 0 || report.dirtyEarned > 0) {
      audioCtrl.playSfx('cash');
    }
    if (!gameState.ending) {
      if (!prevTier2 && isTier2Unlocked(gameState)) {
        uiState.unlockNotice = makeUnlockNotice(2);
        audioCtrl.playSfx('unlock');
      } else if (!prevTier3 && isTier3Unlocked(gameState)) {
        uiState.unlockNotice = makeUnlockNotice(3);
        audioCtrl.playSfx('unlock');
      }
      if (report.monthlySummary) {
        uiState.monthlyReport = { ...report.monthlySummary, week: report.week };
      }
    }
    if (uiState.activeBubble && !gameState.rooms[uiState.activeBubble.roomKey]) {
      resetBubbleTimer();
    }
    if (uiState.tutorialStep === 'start_time') {
      uiState.tutorialStep = 'explain_hud';
    }
    writeLocalSave(gameState);
    uiState.hasSavedGame = true;
    render();
    if (!gameState.ending && report.roomOutputs) {
      spawnFloatingNumbers(root, report.roomOutputs);
    }
  } else if (uiState.screen === 'play') {
    const fill = document.getElementById('speed-progress-fill');
    if (fill) {
      fill.style.width = `${Math.round(timeCtrl.getProgress() * 100)}%`;
    }
    if (timeCtrl.isRunning() && !gameState.ending && !uiState.tutorialStep) {
      const safeDt = Math.max(0, Math.min(250, Number(dt) || 0));
      if (uiState.activeBubble) {
        uiState.activeBubble.remainingMs -= safeDt;
        if (uiState.activeBubble.remainingMs <= 0) {
          resetBubbleTimer();
          syncBubbleDom(root, null);
        }
      } else {
        bubbleSpawnCooldownMs -= safeDt;
        if (bubbleSpawnCooldownMs <= 0) {
          const roomKeys = Object.keys(gameState.rooms || {});
          if (roomKeys.length > 0) {
            const roomKey = roomKeys[Math.floor(Math.random() * roomKeys.length)];
            const pickedEv = pickInteractiveRoomEvent(gameState, roomKey);
            if (pickedEv) {
              uiState.activeBubble = {
                roomKey,
                eventId: pickedEv.id,
                remainingMs: BUBBLE_LIFETIME_MS
              };
              syncBubbleDom(root, uiState.activeBubble);
            } else {
              bubbleSpawnCooldownMs = 10000;
            }
          } else {
            bubbleSpawnCooldownMs = 10000;
          }
        }
      }
    }
  }

  requestAnimationFrame(loop);
}

render();
requestAnimationFrame(loop);
