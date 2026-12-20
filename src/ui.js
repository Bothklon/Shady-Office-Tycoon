/**
 * Shady Office Tycoon — Phase 3 UI Renderer
 * Progressive Onboarding (Tier 1 -> 2 -> 3), Deep Mechanics Popups, Anti-Softlock, Badges
 */

import {
  ECONOMY,
  ARCHETYPES,
  BUILDING_TIERS,
  ROOMS,
  SCRIPTS,
  STAFF_TRAITS,
  RESOURCE_PACKS,
  CONNECTIONS,
  RIVAL_ACTIONS,
  ROOM_BUBBLES,
  ROOM_INTERACTIVE_EVENTS
} from './data.js';
import {
  getCalendar,
  getRoomCleanCap,
  getRoomLegitIncome,
  getEffectiveRoomCost,
  getEffectiveBribeCost,
  getEffectiveRelocateCost,
  getEffectiveHushCost,
  getUnlockedFeatures,
  computeNotificationBadges,
  getEventChoiceAvailability,
  getDirtySpendHeat,
  canAffordCost,
  canExecuteVipHeist,
  getCurrentMissionStatus,
  isPaydayWeek
} from './engine.js';
import {
  renderBuildingCrownSvg,
  renderRoomSceneSvg,
  renderEmptySlotSvg,
  renderStreetSceneSvg,
  renderUndergroundStrataSvg,
  renderCoffeeSupportBadgeSvg,
  drawCharacter
} from './art.js';
import { FANPAGE_URL, PROMO_REWARDS } from './codes.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function fmtCompact(n) {
  const v = Math.round(Number(n) || 0);
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 100_000) return `${Math.round(v / 1_000)}k`;
  return v.toLocaleString('en-US');
}

export function fmtFull(n) {
  return Math.round(Number(n) || 0).toLocaleString('en-US');
}

function floorFromKey(roomKey) {
  return String(roomKey || '').split('_')[0] || '';
}

function formatRoomSlotLabel(state, roomKey) {
  if (!roomKey) return 'ว่าง';
  const room = state.rooms?.[roomKey];
  const floor = floorFromKey(roomKey);
  if (room && ROOMS[room.type]) {
    return `${ROOMS[room.type].name} (ชั้น ${floor})`;
  }
  return floor ? `ชั้น ${floor}` : 'ว่าง';
}

function getStreetTelemetry(heat) {
  if (heat >= 80) {
    return {
      cls: 'heat-high',
      left: 'รถสายตรวจวิ่งช้าๆ หน้าตึก',
      right: 'ตำรวจนอกเครื่องแบบเดินป้วนเปี้ยน'
    };
  }
  if (heat >= 50) {
    return {
      cls: 'heat-mid',
      left: 'รถตู้ฟิล์มดำจอดแช่หน้าซอย',
      right: 'คนถือกล้องเพจแฉแอบถ่าย'
    };
  }
  return {
    cls: '',
    left: 'ถนนหน้าตึกเงียบสงบดี',
    right: 'ลูกค้าเข้าร้านชั้น F1 ปกติ'
  };
}

function getSpeedLabel(timeSnap) {
  if (timeSnap.speed === 0) return '⏸ พัก';
  if (timeSnap.autoPaused) return timeSnap.speed === 2 ? '⏸ 2x' : '⏸ 1x';
  return timeSnap.speed === 2 ? '⏩ 2x' : '▶ 1x';
}

function renderRoomMiniIconSvg(roomId) {
  const icons = {
    laundry: '<rect x="3" y="3" width="14" height="14" rx="2.5" fill="#E8F4F1" stroke="#2B5B58" stroke-width="1.6"/><circle cx="10" cy="11" r="4" fill="#A9DDD3" stroke="#2B5B58" stroke-width="1.5"/><circle cx="6.5" cy="6" r="1" fill="#D98E2B"/>',
    boba: '<path d="M6 6h8l-1 11H7z" fill="#F5DFC2" stroke="#7A4F24" stroke-width="1.5"/><line x1="10" y1="2.5" x2="11" y2="7" stroke="#2B5B58" stroke-width="1.8"/><circle cx="8.8" cy="14.5" r="1" fill="#3A281E"/><circle cx="11.2" cy="14.5" r="1" fill="#3A281E"/>',
    art_gallery: '<rect x="3" y="4" width="14" height="12" rx="1.5" fill="#FBF5E6" stroke="#8C6239" stroke-width="1.6"/><path d="M5 13l3-4 2.5 2.5L13 8l2 5z" fill="#D98E2B"/>',
    parcel_call: '<rect x="3" y="6" width="14" height="10" rx="2" fill="#F0D8B8" stroke="#6E4B28" stroke-width="1.5"/><path d="M3 9h14M10 6v10" stroke="#6E4B28" stroke-width="1.3"/>',
    romance_chat: '<path d="M10 16.5C6 13.5 3.5 11.2 3.5 8.2A3.3 3.3 0 0 1 10 6.8a3.3 3.3 0 0 1 6.5 1.4c0 3-2.5 5.3-6.5 8.3z" fill="#E07A8B" stroke="#7A2E3B" stroke-width="1.4"/>',
    crypto_desk: '<rect x="2.5" y="4" width="15" height="11" rx="2" fill="#233238" stroke="#2B5B58" stroke-width="1.5"/><path d="M5 12l3-3 2.2 1.8L14.5 6.5" fill="none" stroke="#5EEAD4" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
    ai_voice: '<rect x="7.5" y="3" width="5" height="8.5" rx="2.5" fill="#D6ECFA" stroke="#2D5A7B" stroke-width="1.5"/><path d="M5 10a5 5 0 0 0 10 0M10 15v2.5M7.5 17.5h5" fill="none" stroke="#2D5A7B" stroke-width="1.5" stroke-linecap="round"/>',
    sim_farm: '<rect x="5" y="3" width="10" height="14" rx="2" fill="#F2D99B" stroke="#6B5323" stroke-width="1.5"/><rect x="7.5" y="8" width="5" height="6" rx="1" fill="#D98E2B"/>',
    data_scrape: '<rect x="3.5" y="3.5" width="13" height="5" rx="1.5" fill="#DCE4E8" stroke="#3A4750" stroke-width="1.4"/><rect x="3.5" y="11" width="13" height="5" rx="1.5" fill="#DCE4E8" stroke="#3A4750" stroke-width="1.4"/><circle cx="6.5" cy="6" r="1" fill="#2A9D8F"/><circle cx="6.5" cy="13.5" r="1" fill="#D98E2B"/>',
    shredder: '<rect x="3.5" y="6" width="13" height="6" rx="1.5" fill="#E4DCD2" stroke="#4A3F38" stroke-width="1.5"/><path d="M6 12v5M9 12v5M11.5 12v5M14 12v5" stroke="#C84637" stroke-width="1.4" stroke-linecap="round"/>',
    rd_lab: '<path d="M8 3h4v4l3.5 7.5a2 2 0 0 1-1.8 2.8H6.3a2 2 0 0 1-1.8-2.8L8 7z" fill="#DFEFEA" stroke="#2B5B58" stroke-width="1.5"/>',
    break_room: '<path d="M4.5 8h9v5.5a3.5 3.5 0 0 1-3.5 3.5H8a3.5 3.5 0 0 1-3.5-3.5z" fill="#F5DFC2" stroke="#6E4B28" stroke-width="1.5"/><path d="M13.5 9.5h1.8a2 2 0 0 1 0 4h-1.8" fill="none" stroke="#6E4B28" stroke-width="1.5"/>'
  };
  const body = icons[roomId] || '<rect x="4" y="4" width="12" height="12" rx="2" fill="#EFE6D5" stroke="#5C554E" stroke-width="1.5"/>';
  return `<svg class="room-mini-icon" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">${body}</svg>`;
}

function renderStaffAvatarSvg(member) {
  let seed = 0;
  const raw = String(member?.id || member?.name || 'st');
  for (let i = 0; i < raw.length; i += 1) seed = (seed * 31 + raw.charCodeAt(i)) >>> 0;
  const shirts = ['#2B5B58', '#C86D51', '#5D6B8E', '#8E6A4E', '#7A5478', '#3F7D63'];
  const hairs = ['short', 'side', 'bob', 'bun', 'spiky'];
  const hairColors = ['#2A2230', '#3F2D21', '#1F2429', '#4A3326'];
  const trait = member?.trait || '';
  const bg = trait === 'sweet_talker' ? '#F6E8D8' : trait === 'tech_nerd' ? '#DFECEF' : trait === 'veteran' ? '#E9E2D4' : '#EFE7DB';
  const charSvg = drawCharacter({
    x: 50,
    y: 170,
    scale: 0.94,
    shadow: false,
    skin: seed % 3,
    shirt: shirts[seed % shirts.length],
    hairStyle: hairs[seed % hairs.length],
    hairColor: hairColors[seed % hairColors.length],
    glasses: trait === 'tech_nerd' || seed % 5 === 0,
    mustache: trait === 'veteran' && seed % 2 === 0,
    acc: trait === 'sweet_talker' ? ['headset'] : [],
    mood: member?.loyalty < 35 ? 'worried' : 'main'
  });
  return `
    <svg class="staff-avatar-svg" viewBox="0 0 100 100" width="44" height="44" aria-hidden="true">
      <rect x="0" y="0" width="100" height="100" rx="22" fill="${bg}"/>
      ${charSvg}
    </svg>
  `;
}

function renderPadlockIconSvg() {
  return `
    <svg class="ending-lock-svg" viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
      <path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10" stroke="#8C8378" stroke-width="2" stroke-linecap="round"/>
      <rect x="5" y="10" width="14" height="10.5" rx="2.5" fill="#D9D1C4" stroke="#8C8378" stroke-width="1.8"/>
      <circle cx="12" cy="15.2" r="1.4" fill="#6E665D"/>
    </svg>
  `;
}

function renderEndingMedalIconSvg(endingId) {
  if (endingId === 'A_RETIRED') {
    return `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true"><path d="M4 17h16l-1.5-8.5-4 3.2L12 6l-2.5 5.7-4-3.2z" fill="#E8B84A" stroke="#7A5212" stroke-width="1.6" stroke-linejoin="round"/><rect x="5" y="17.5" width="14" height="2.5" rx="1" fill="#C78A22"/></svg>`;
  }
  if (endingId === 'C_LEGIT') {
    return `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#D9F0E8" stroke="#236B4D" stroke-width="1.8"/><path d="M8 12.4l2.7 2.8 5.4-5.8" stroke="#236B4D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" width="26" height="26" fill="none" aria-hidden="true"><rect x="4" y="4.5" width="16" height="15" rx="2.5" fill="#F4D7D3" stroke="#A63428" stroke-width="1.7"/><path d="M8.5 4.5v15M12 4.5v15M15.5 4.5v15" stroke="#A63428" stroke-width="1.6"/></svg>`;
}

function renderStartScreen(uiState) {
  const { bossName, selectedArchetype, hasSavedGame } = uiState;
  return `
    <div class="start-screen">
      <div class="start-header">
        <h1>ออฟฟิศสายเทาตลกร้าย <span class="version-badge num">v1.0</span></h1>
        <p>ปั้นเงินครบ 5,000,000 บาทใน 5 ปี (240 สัปดาห์)</p>
      </div>

      ${
        hasSavedGame
          ? `<button type="button" class="btn btn-primary btn-block" data-action="continue-save">
              เล่นต่อจากเซฟเดิม
            </button>`
          : ''
      }

      <div class="start-card">
        <label class="field-label" for="boss-name-input">ชื่อบอสประจำตึก</label>
        <input
          id="boss-name-input"
          class="text-input"
          type="text"
          maxlength="24"
          value="${escapeHtml(bossName)}"
          placeholder="บอสใหญ่"
        />
      </div>

      <div class="start-card">
        <span class="field-label">เลือกสายบอสเริ่มต้น (3 สาย)</span>
        <div class="archetype-list">
          ${Object.values(ARCHETYPES)
            .map(
              (a) => `
            <button
              type="button"
              class="archetype-btn ${selectedArchetype === a.id ? 'is-selected' : ''}"
              data-action="pick-archetype"
              data-archetype="${a.id}"
            >
              <span class="archetype-title">${escapeHtml(a.name)}</span>
              <span class="archetype-desc">${escapeHtml(a.desc)}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </div>

      <button type="button" class="btn btn-amber btn-block" data-action="start-new-game">
        เปิดตึกเริ่มเกมใหม่
      </button>

      <div class="start-support-row">
        <button type="button" class="btn coffee-btn" data-action="open-modal" data-modal="donate">
          ${renderCoffeeSupportBadgeSvg()}
          <span>เลี้ยงกาแฟผู้พัฒนา</span>
        </button>
        <button type="button" class="btn" data-action="open-modal" data-modal="inapp">
          วิธีเปิด Safari/Chrome
        </button>
      </div>

      <div class="settings-version num">© 2026 Bothklon</div>
    </div>
  `;
}

function renderBuildingStage(state, uiState) {
  const tierDef = BUILDING_TIERS[state.buildingTier];
  const aboveGroundFloors = ['F4', 'F3', 'F2', 'F1'].filter((f) => tierDef.floors.includes(f));
  const hasBasement = tierDef.floors.includes('B1');
  const placingDef = uiState.placementRoomType ? ROOMS[uiState.placementRoomType] : null;

  const renderFloorRow = (floor) => {
    const slotsHtml = [0, 1, 2]
      .map((slot) => {
        const key = `${floor}_${slot}`;
        const room = state.rooms[key];
        if (room) {
          const def = ROOMS[room.type];
          const meta =
            def.zone === 'front'
              ? `ฟอก ${fmtCompact(room.launderTarget)}`
              : def.zone === 'ops'
              ? room.staffId
                ? 'ทำงานอยู่'
                : 'ว่างคน'
              : `Lv.${room.level}`;
          const bubble =
            uiState.activeBubble && uiState.activeBubble.roomKey === key
              ? uiState.activeBubble
              : null;
          const bubbleDef = bubble
            ? ROOM_INTERACTIVE_EVENTS.find((ev) => ev.id === bubble.eventId) ||
              ROOM_BUBBLES[bubble.type]
            : null;
          const bubbleLabel = bubbleDef ? bubbleDef.bubbleLabel || bubbleDef.label : '';
          const bubbleCls = bubbleDef ? bubbleDef.id : '';
          const isTutorialTarget =
            (uiState.tutorialStep === 'inspect_front' &&
              !uiState.modal &&
              (key === 'F1_0' || (!state.rooms.F1_0 && floor === 'F1' && slot === 0)));
          return `
            <button
              type="button"
              class="room-slot zone-${def.zone} ${def.zone === 'ops' && !room.staffId ? 'is-vacant' : ''} ${isTutorialTarget ? 'tutorial-spotlight' : ''}"
              data-action="open-room"
              data-room-key="${key}"
            >
              <div class="room-art-wrap">${renderRoomSceneSvg(room)}</div>
              <span class="room-name">${escapeHtml(def.name)}</span>
              <span class="room-meta num">${meta}</span>
              ${
                bubbleDef
                  ? `<span
                      class="room-bubble bubble-${bubbleCls}"
                      role="button"
                      tabindex="0"
                      data-action="open-room-event"
                      data-event-id="${bubbleDef.id}"
                      data-room-key="${key}"
                      aria-label="${escapeHtml(bubbleLabel)}"
                    >
                      <span class="room-bubble-ico">${bubbleDef.icon}</span>
                      <span class="room-bubble-txt">${escapeHtml(bubbleLabel)}</span>
                    </span>`
                  : ''
              }
            </button>
          `;
        }

        const canPlaceHere = Boolean(placingDef && placingDef.allowedFloors.includes(floor));
        const isTutorialEmptyTarget =
          !uiState.modal &&
          ((uiState.tutorialStep === 'build_ops' && key === 'F2_0') ||
            (uiState.tutorialStep === 'build_front' && key === 'F1_0'));
        return `
          <button
            type="button"
            class="room-slot is-empty ${canPlaceHere ? 'is-placeable' : ''} ${isTutorialEmptyTarget ? 'tutorial-spotlight' : ''}"
            data-action="${canPlaceHere ? 'place-room-slot' : 'open-build-for-slot'}"
            data-room-key="${key}"
          >
            <div class="room-art-wrap">${renderEmptySlotSvg(canPlaceHere)}</div>
            <span class="room-name">${canPlaceHere ? 'วางที่นี่' : 'ช่องว่าง'}</span>
            <span class="room-meta">ชั้น ${floor}</span>
          </button>
        `;
      })
      .join('');

    const floorCls = floor === 'B1' ? 'floor-b1' : floor === 'F1' ? 'floor-f1' : '';
    return `
      <div class="floor-row ${floorCls}">
        <div class="floor-label">${floor}</div>
        ${slotsHtml}
      </div>
    `;
  };

  const aboveGroundHtml = aboveGroundFloors.map(renderFloorRow).join('');
  const basementHtml = hasBasement ? renderFloorRow('B1') : '';
  const street = renderStreetSceneSvg(state.heat);

  return `
    <main class="stage-wrap">
      ${
        state.raidAlertWeeks > 0 && !state.ending
          ? `<div class="raid-alert-banner">
              <span>สายข่าวเตือน! ตำรวจจะลงในอีก ${state.raidAlertWeeks} สัปดาห์</span>
              <button type="button" class="btn btn-amber" data-action="open-modal" data-modal="build">ย้ายฐาน</button>
            </div>`
          : ''
      }

      ${
        state.cleanCash >= ECONOMY.GOAL_CLEAN_CASH && !state.ending
          ? `<div class="retire-banner">
              <span>ครบเป้า 5,000,000 แล้ว!</span>
              <button type="button" class="btn btn-amber" data-action="retire-now">ล้างมือในอ่างทองคำ</button>
            </div>`
          : ''
      }

      ${
        placingDef
          ? `<div class="stage-banner">
              <span>เลือกช่องสร้าง: ${escapeHtml(placingDef.name)}</span>
              <button type="button" class="btn" data-action="cancel-placement">ยกเลิก</button>
            </div>`
          : ''
      }

      <div class="stage-zoom-float" aria-label="ควบคุมซูมตึก">
        <button
          type="button"
          class="btn zoom-float-btn"
          data-action="zoom-in"
          aria-label="ซูมเข้า"
          ${!uiState.zoomOut ? 'disabled' : ''}
        >+</button>
        <button
          type="button"
          class="btn zoom-float-btn"
          data-action="zoom-out"
          aria-label="ซูมออก"
          ${uiState.zoomOut ? 'disabled' : ''}
        >−</button>
      </div>

      <div class="building-scroll ${hasBasement ? 'has-basement' : ''}">
        <div class="building-stack tier-${state.buildingTier} ${uiState.zoomOut ? 'zoom-out' : ''}">
          <div class="building-frame tier-${state.buildingTier}">
            <div class="building-crown-wrap">
              ${renderBuildingCrownSvg(state.buildingTier, state.bossName, state.fanpageSign || '')}
            </div>
            ${aboveGroundHtml}
          </div>

          <div class="street-layer ${street.cls} ${hasBasement ? 'has-basement' : ''}" aria-hidden="true">
            ${street.svg}
          </div>

          ${
            hasBasement
              ? `<div class="underground-zone">
                  ${renderUndergroundStrataSvg()}
                  <div class="underground-frame">
                    ${basementHtml}
                  </div>
                </div>`
              : ''
          }
        </div>
      </div>

      <div class="street-caption-bar ${street.cls}" aria-hidden="true">
        <div class="street-caption">${street.caption}</div>
      </div>
    </main>
  `;
}

function getSelectedWallet(uiState) {
  return uiState?.payWallet === 'clean' ? 'clean' : 'dirty';
}

function renderWalletToggle(state, uiState) {
  const wallet = getSelectedWallet(uiState);
  return `
    <div class="wallet-toggle-bar num" role="group" aria-label="เลือกกระเป๋าเงินที่ใช้จ่าย">
      <div class="wallet-toggle-label">จ่ายด้วย:</div>
      <div class="wallet-toggle-pills">
        <button
          type="button"
          class="wallet-pill ${wallet === 'clean' ? 'is-active is-clean' : ''}"
          data-action="set-pay-wallet"
          data-wallet="clean"
        >
          เงิน (${fmtCompact(state.cleanCash)}) · ปลอดภัย
        </button>
        <button
          type="button"
          class="wallet-pill ${wallet === 'dirty' ? 'is-active is-dirty' : ''}"
          data-action="set-pay-wallet"
          data-wallet="dirty"
        >
          เงินเทา (${fmtCompact(state.dirtyCash)}) · +ความเสี่ยง
        </button>
      </div>
    </div>
  `;
}

function getWalletPayMeta(state, cost, wallet, { applyDirtyHeat = true } = {}) {
  const w = wallet === 'clean' ? 'clean' : 'dirty';
  const canPaySelected = canAffordCost(state, cost, w);
  const otherWallet = w === 'clean' ? 'dirty' : 'clean';
  const canPayOther = !canPaySelected && canAffordCost(state, cost, otherWallet);
  const heatAdd = w === 'dirty' && applyDirtyHeat ? getDirtySpendHeat(cost) : 0;
  const priceTag =
    w === 'clean'
      ? `${fmtFull(cost)} บาท`
      : heatAdd > 0
        ? `${fmtFull(cost)} เทา · ความเสี่ยง +${heatAdd}%`
        : `${fmtFull(cost)} เทา`;
  const switchHint = canPayOther
    ? `สลับเป็น "${otherWallet === 'clean' ? 'เงิน (ปลอดภัย)' : 'เงินเทา (+ความเสี่ยง)'}" เพื่อจ่ายได้`
    : '';
  return { wallet: w, canPaySelected, canPayOther, heatAdd, priceTag, switchHint };
}

function renderStaffModal(state, uiState, unlocked, badges) {
  const wallet = getSelectedWallet(uiState);
  const activeTab =
    uiState.staffTab === 'resources' && !unlocked.resources
      ? 'roster'
      : uiState.staffTab || 'roster';

  const tabsHtml = `
    <div class="modal-tabs" role="tablist">
      <button type="button" class="tab-btn ${activeTab === 'roster' ? 'is-active' : ''}" data-action="set-staff-tab" data-tab="roster">
        พนักงาน (${state.staff.length})
        ${badges.details.hasSnitchClue ? '<span class="nav-dot" aria-label="มีเบาะแสหนอน"></span>' : ''}
      </button>
      ${
        unlocked.resources
          ? `<button type="button" class="tab-btn ${activeTab === 'resources' ? 'is-active' : ''}" data-action="set-staff-tab" data-tab="resources">
              คลังของ
              ${badges.details.lowSims || badges.details.lowLeads || badges.details.lowMules ? '<span class="nav-dot" aria-label="ของใกล้หมด"></span>' : ''}
            </button>`
          : ''
      }
      <button type="button" class="tab-btn ${activeTab === 'rescue' ? 'is-active' : ''}" data-action="set-staff-tab" data-tab="rescue">
        ทางรอด
      </button>
    </div>
  `;

  let bodyHtml = '';

  if (activeTab === 'roster') {
    const emptyOps = Object.entries(state.rooms).filter(
      ([, r]) => ROOMS[r.type]?.zone === 'ops' && !r.staffId
    );
    const hushCost = getEffectiveHushCost(state);
    const hirePay = getWalletPayMeta(state, ECONOMY.HIRE_COST_BASE, wallet);

    bodyHtml = `
      ${renderWalletToggle(state, uiState)}
      <div class="section-box">
        <div class="row-between">
          <h3 class="section-title">รายชื่อลูกน้อง</h3>
          <button
            type="button"
            class="btn btn-primary"
            data-action="hire-staff"
            ${!hirePay.canPaySelected ? 'disabled' : ''}
          >
            จ้างใหม่ (${hirePay.priceTag})
          </button>
        </div>
        ${hirePay.switchHint ? `<div class="muted-text wallet-hint">${hirePay.switchHint}</div>` : ''}
        ${
          state.staff.length === 0
            ? '<div class="muted-text">ยังไม่มีลูกน้องในทีม กดจ้างใหม่เพื่อเพิ่มประสิทธิภาพห้องสายเทา</div>'
            : ''
        }
        ${state.staff
          .map((m) => {
            const tDef = STAFF_TRAITS[m.trait];
            const loyaltyPct = Math.round(m.loyalty);
            const loyaltyCls = loyaltyPct < 35 ? 'is-danger' : loyaltyPct < 60 ? 'is-warn' : '';
            const confirming = uiState.confirmFireStaffId === m.id;
            const cluesHtml =
              unlocked.snitchSystem && m.cluesRevealed.length > 0
                ? `<div class="status-msg is-error">
                    <strong>เบาะแสหนอนบ่อนไส้ (${m.cluesRevealed.length}/3):</strong>
                    <ul class="clue-list">
                      ${m.cluesRevealed.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
                    </ul>
                  </div>`
                : '';

            return `
              <div class="item-card staff-card">
                <div class="staff-card-head">
                  <div class="staff-avatar-wrap">${renderStaffAvatarSvg(m)}</div>
                  <div class="staff-card-info">
                    <div class="row-between">
                      <strong>${escapeHtml(m.name)} · Lv.${m.skill}</strong>
                      <span class="tag-pill trait-pill">${escapeHtml(tDef?.name || m.trait)}</span>
                    </div>
                    <div class="muted-text">${escapeHtml(tDef?.desc || '')} · ห้อง: ${escapeHtml(formatRoomSlotLabel(state, m.roomKey))} · เงินเดือน ${fmtFull(m.salary)}</div>
                  </div>
                </div>
                <div class="num">
                  <div class="row-between">
                    <span class="muted-text">ความภักดี</span>
                    <strong>${loyaltyPct}%${loyaltyPct < 35 && unlocked.snitchSystem ? ' · เสี่ยงเป็นหนอน!' : ''}</strong>
                  </div>
                  <div class="meter-track">
                    <div class="meter-fill ${loyaltyCls}" style="width: ${loyaltyPct}%;"></div>
                  </div>
                </div>
                ${cluesHtml}
                ${
                  confirming
                    ? `<div class="section-box">
                        <strong>เลือกวิธีไล่ออก / สอบสวน ${escapeHtml(m.name)}:</strong>
                        <div class="muted-text">ถ้าเป็นหนอนจริง: ความเสี่ยง -15 | ถ้าจับผิดคน: ขวัญทีม -20</div>
                        <button
                          type="button"
                          class="btn btn-amber btn-block"
                          data-action="confirm-fire-staff"
                          data-staff-id="${m.id}"
                          data-hush="1"
                          ${!canAffordCost(state, hushCost, wallet, { allowFallback: true }) ? 'disabled' : ''}
                        >
                          จ่ายค่าปิดปาก (${fmtFull(hushCost)} ${wallet === 'clean' || state.dirtyCash < hushCost ? 'บาท' : 'เทา'}) — ปลอดภัย
                        </button>
                        <button
                          type="button"
                          class="btn btn-danger btn-block"
                          data-action="confirm-fire-staff"
                          data-staff-id="${m.id}"
                          data-hush="0"
                        >
                          ไล่ออกไม่จ่าย (เสี่ยงโดนแฉ ความเสี่ยง +10)
                        </button>
                        <button type="button" class="btn btn-block" data-action="cancel-fire-staff">
                          ยกเลิก
                        </button>
                      </div>`
                    : `<div class="btn-row">
                        ${
                          !m.roomKey && emptyOps.length > 0
                            ? `<button type="button" class="btn btn-primary" data-action="assign-staff" data-staff-id="${m.id}" data-room-key="${emptyOps[0][0]}">
                                ส่งเข้า ${escapeHtml(formatRoomSlotLabel(state, emptyOps[0][0]))}
                              </button>`
                            : ''
                        }
                        <button type="button" class="btn btn-danger" data-action="ask-fire-staff" data-staff-id="${m.id}">
                          ไล่ออก/สอบสวน
                        </button>
                      </div>`
                }
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  } else if (activeTab === 'resources') {
    const resItems = [
      {
        id: 'sims',
        label: 'ซิมผี',
        val: state.resources.sims,
        low: state.resources.sims < 20,
        pack: RESOURCE_PACKS.sims
      },
      {
        id: 'leads',
        label: 'รายชื่อเหยื่อ',
        val: state.resources.leads,
        low: state.resources.leads < 15,
        pack: RESOURCE_PACKS.leads
      },
      {
        id: 'mules',
        label: 'บัญชีม้า',
        val: state.resources.mules,
        low: state.resources.mules <= 0,
        pack: RESOURCE_PACKS.mules
      }
    ];

    bodyHtml = `
      ${renderWalletToggle(state, uiState)}
      <div class="section-box">
        <h3 class="section-title">คลังทรัพยากร & ตลาดมืด (ระดับ 2+)</h3>
        <div class="muted-text">ถ้าซิมผี รายชื่อ หรือบัญชีม้าหมด ห้องสายเทาจะหยุดทำงานทันที</div>
        ${resItems
          .map((item) => {
            const pay = getWalletPayMeta(state, item.pack.cost, wallet);
            return `
          <div class="item-card num">
            <div class="row-between">
              <strong>${item.label}: ${item.val}</strong>
              <span class="tag-pill ${item.low ? 'is-danger' : 'is-ok'}">${item.low ? 'ใกล้หมด!' : 'พร้อมใช้'}</span>
            </div>
            <button
              type="button"
              class="btn ${item.low ? 'btn-amber' : 'btn-primary'} btn-block"
              data-action="buy-resource"
              data-resource="${item.id}"
              ${!pay.canPaySelected ? 'disabled' : ''}
            >
              ซื้อตลาดมืด: ${escapeHtml(item.pack.name)} (${pay.priceTag})
            </button>
            ${pay.switchHint ? `<div class="muted-text wallet-hint">${pay.switchHint}</div>` : ''}
          </div>
        `;
          })
          .join('')}
      </div>
    `;
  } else {
    // Anti-Softlock rescue tab
    const canLoan = state.debt + ECONOMY.LOAN_AMOUNT <= ECONOMY.MAX_DEBT;
    const roomEntries = Object.entries(state.rooms);

    bodyHtml = `
      <div class="section-box num">
        <h3 class="section-title">กู้นอกระบบ</h3>
        <div class="row-between">
          <span>หนี้คงค้าง (ดอกเบี้ย 10%/เดือน)</span>
          <strong>${fmtFull(state.debt)} / ${fmtFull(ECONOMY.MAX_DEBT)}</strong>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-amber" data-action="take-loan" ${!canLoan ? 'disabled' : ''}>
            กู้นอกระบบ (+30,000 เทา)
          </button>
          <button type="button" class="btn btn-primary" data-action="repay-debt" ${state.debt <= 0 || state.dirtyCash <= 0 ? 'disabled' : ''}>
            คืนหนี้ 30,000
          </button>
        </div>
      </div>

      <div class="section-box">
        <h3 class="section-title">ยุบห้องขายคืนทุน 50%</h3>
        ${
          roomEntries.length === 0
            ? '<div class="muted-text">ไม่มีห้องให้ยุบ</div>'
            : roomEntries
                .map(([k, r]) => {
                  const def = ROOMS[r.type];
                  const refund = Math.round(
                    getEffectiveRoomCost(state, r.type) * ECONOMY.DEMOLISH_REFUND_RATE
                  );
                  return `
                    <div class="item-card num">
                      <div class="row-between">
                        <strong>${escapeHtml(def.name)} (ชั้น ${floorFromKey(k)})</strong>
                        <span>คืน +${fmtFull(refund)} เทา</span>
                      </div>
                      <button type="button" class="btn btn-danger btn-block" data-action="demolish-room" data-room-key="${k}">
                        ยุบห้องนี้ (+${fmtFull(refund)} เทา)
                      </button>
                    </div>
                  `;
                })
                .join('')
        }
      </div>
    `;
  }

  return `
    <div class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-header">
          <h2>${unlocked.resources ? 'คน · คลังของ · ทางรอด' : 'พนักงาน · ทางรอด'}</h2>
          <button type="button" class="btn modal-close-btn" data-action="close-modal">ปิด</button>
        </div>
        ${tabsHtml}
        <div class="modal-body">
          ${
            uiState.statusMsg
              ? `<div class="status-msg ${uiState.statusError ? 'is-error' : ''}">${escapeHtml(uiState.statusMsg)}</div>`
              : ''
          }
          ${bodyHtml}
        </div>
      </div>
    </div>
  `;
}

function renderScriptsModal(state, uiState, unlocked, badges) {
  const wallet = getSelectedWallet(uiState);
  let activeTab = uiState.scriptsTab || 'scripts';
  if (activeTab === 'connections' && !unlocked.connections) activeTab = 'scripts';
  if (activeTab === 'rivals' && !unlocked.rivals) activeTab = 'scripts';

  const tabsHtml =
    unlocked.connections || unlocked.rivals
      ? `<div class="modal-tabs" role="tablist">
          <button type="button" class="tab-btn ${activeTab === 'scripts' ? 'is-active' : ''}" data-action="set-scripts-tab" data-tab="scripts">
            ${unlocked.rdLab ? 'สคริปต์/ห้องวิจัย' : 'สคริปต์'}
            ${badges.details.staleScript ? '<span class="nav-dot" aria-label="สคริปต์เก่า"></span>' : ''}
          </button>
          ${
            unlocked.connections
              ? `<button type="button" class="tab-btn ${activeTab === 'connections' ? 'is-active' : ''}" data-action="set-scripts-tab" data-tab="connections">
                  สายสัมพันธ์
                </button>`
              : ''
          }
          ${
            unlocked.rivals
              ? `<button type="button" class="tab-btn ${activeTab === 'rivals' ? 'is-active' : ''}" data-action="set-scripts-tab" data-tab="rivals">
                  คู่แข่ง
                  ${badges.details.hostileRival ? '<span class="nav-dot" aria-label="คู่แข่งเดือด"></span>' : ''}
                </button>`
              : ''
          }
        </div>`
      : '';

  let bodyHtml = '';

  if (activeTab === 'scripts') {
    const payday = isPaydayWeek(state.week);
    const hasRdLab = Object.values(state.rooms).some((r) => r.type === 'rd_lab');
    const usedScriptIds = new Set(
      Object.values(state.rooms)
        .filter((r) => r.scriptId && r.staffId)
        .map((r) => r.scriptId)
    );
    const basicScripts = Object.values(SCRIPTS).filter((s) => !s.isCrafted);
    const craftedScripts = Object.values(SCRIPTS).filter((s) => s.isCrafted);

    bodyHtml = `
      ${renderWalletToggle(state, uiState)}
      <div class="section-box accent-card accent-amber">
        <div class="row-between">
          <h3 class="section-title">โหมดเร่งยอด (สัปดาห์ที่ 4)</h3>
          <button
            type="button"
            class="btn ${state.overdriveActive ? 'btn-danger' : 'btn-amber'}"
            data-action="toggle-overdrive"
            ${!payday ? 'disabled' : ''}
          >
            ${state.overdriveActive ? 'ปิดเร่งยอด' : payday ? 'เปิดเร่งยอด x2' : 'รอสัปดาห์ 4'}
          </button>
        </div>
      </div>

      <div class="section-box">
        <h3 class="section-title">สคริปต์ & ความสดของมุก</h3>
        ${basicScripts
          .map((sc) => {
            const owned = state.scripts[sc.id];
            const inUse = usedScriptIds.has(sc.id);
            if (owned?.unlocked) {
              const fresh = Math.round(owned.freshness);
              const barCls = fresh < 30 ? 'is-danger' : fresh < 60 ? 'is-warn' : '';
              return `
                <div class="item-card num">
                  <div class="row-between">
                    <strong>${escapeHtml(sc.name)}</strong>
                    <div class="pill-group">
                      ${inUse ? '<span class="tag-pill is-active-use">กำลังใช้งาน</span>' : ''}
                      <span class="tag-pill ${fresh < 30 ? 'is-danger' : 'is-ok'}">สดใหม่ ${fresh}%</span>
                    </div>
                  </div>
                  <div class="meter-track"><div class="meter-fill ${barCls}" style="width: ${fresh}%;"></div></div>
                  <div class="muted-text">รายได้ x${sc.incomeMult} · ความเสี่ยง x${sc.heatMult}${fresh < 30 ? ' · มุกเก่าแล้ว! สลับสคริปต์พักไว้' : ''}</div>
                </div>
              `;
            }
            const pay = getWalletPayMeta(state, sc.unlockCost, wallet);
            return `
              <div class="item-card num">
                <div class="row-between">
                  <strong>${escapeHtml(sc.name)}</strong>
                  <span>${pay.priceTag}</span>
                </div>
                <div class="muted-text">รายได้ x${sc.incomeMult} · ความเสี่ยง x${sc.heatMult}</div>
                <button
                  type="button"
                  class="btn btn-primary btn-block"
                  data-action="unlock-script"
                  data-script-id="${sc.id}"
                  ${!pay.canPaySelected ? 'disabled' : ''}
                >
                  ปลดล็อกสคริปต์ (${pay.priceTag})
                </button>
                ${pay.switchHint ? `<div class="muted-text wallet-hint">${pay.switchHint}</div>` : ''}
              </div>
            `;
          })
          .join('')}
      </div>

      ${
        unlocked.rdLab
          ? `<div class="section-box">
              <div class="row-between">
                <h3 class="section-title">ห้องวิจัยผสมสคริปต์ใหม่</h3>
                <span class="tag-pill ${hasRdLab ? 'is-ok' : 'is-warn'}">${hasRdLab ? 'มีห้องวิจัย' : 'ยังไม่มีห้องวิจัย'}</span>
              </div>
              ${
                state.rdQueue
                  ? `<div class="status-msg">กำลังวิจัย ${escapeHtml(SCRIPTS[state.rdQueue.targetScriptId]?.name)} (เหลือ ${state.rdQueue.weeksLeft} สัปดาห์)</div>`
                  : ''
              }
              ${craftedScripts
                .map((sc) => {
                  const owned = state.scripts[sc.id];
                  if (owned?.unlocked) {
                    const fresh = Math.round(owned.freshness);
                    const barCls = fresh < 30 ? 'is-danger' : fresh < 60 ? 'is-warn' : '';
                    return `
                      <div class="item-card num">
                        <div class="row-between">
                          <strong>${escapeHtml(sc.name)} (วิจัย)</strong>
                          <span class="tag-pill ${fresh < 30 ? 'is-danger' : 'is-ok'}">สดใหม่ ${fresh}%</span>
                        </div>
                        <div class="meter-track"><div class="meter-fill ${barCls}" style="width: ${fresh}%;"></div></div>
                        <div class="muted-text">รายได้ x${sc.incomeMult} · ความเสี่ยง x${sc.heatMult}</div>
                      </div>
                    `;
                  }

                  const reqParts = [];
                  let prereqOk = hasRdLab;
                  if (!hasRdLab) reqParts.push('ห้องวิจัย (ชั้น B1)');
                  if (sc.requiresScript && !state.scripts[sc.requiresScript]?.unlocked) {
                    prereqOk = false;
                    reqParts.push(`สคริปต์ ${SCRIPTS[sc.requiresScript].name}`);
                  }
                  if (sc.requiresSecondScript && !state.scripts[sc.requiresSecondScript]?.unlocked) {
                    prereqOk = false;
                    reqParts.push(`สคริปต์ ${SCRIPTS[sc.requiresSecondScript].name}`);
                  }
                  if (sc.requiresRoom && !Object.values(state.rooms).some((r) => r.type === sc.requiresRoom)) {
                    prereqOk = false;
                    reqParts.push(`ห้อง ${ROOMS[sc.requiresRoom].name}`);
                  }

                  const pay = getWalletPayMeta(state, sc.craftCost, wallet);
                  return `
                    <div class="item-card num">
                      <div class="row-between">
                        <strong>${escapeHtml(sc.name)}</strong>
                        <span>${pay.priceTag}</span>
                      </div>
                      <div class="muted-text">รายได้ x${sc.incomeMult} · ความเสี่ยง x${sc.heatMult}${reqParts.length ? ` · ขาด: ${reqParts.join(', ')}` : ' · เงื่อนไขครบ!'}</div>
                      <button
                        type="button"
                        class="btn btn-amber btn-block"
                        data-action="craft-script"
                        data-script-id="${sc.id}"
                        ${!prereqOk || state.rdQueue || !pay.canPaySelected ? 'disabled' : ''}
                      >
                        ผสมสคริปต์ในห้องวิจัย (2 สัปดาห์)
                      </button>
                      ${prereqOk && !state.rdQueue && pay.switchHint ? `<div class="muted-text wallet-hint">${pay.switchHint}</div>` : ''}
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : ''
      }
    `;
  } else if (activeTab === 'connections') {
    bodyHtml = `
      ${renderWalletToggle(state, uiState)}
      <div class="section-box">
        <h3 class="section-title">สายสัมพันธ์ใต้ดิน</h3>
        ${Object.values(CONNECTIONS)
          .map((c) => {
            const owned = Boolean(state.connections[c.id]);
            const lockedByTier = !unlocked.fullConnections && !owned;
            const pay = getWalletPayMeta(state, c.cost, wallet);
            const spinPay = getWalletPayMeta(state, ECONOMY.PAGE_ADMIN_SPIN_COST, wallet, { applyDirtyHeat: false });
            return `
              <div class="item-card num">
                <div class="row-between">
                  <strong>${escapeHtml(c.name)}</strong>
                  <span class="tag-pill ${owned ? 'is-ok' : ''}">${owned ? 'ประจำการ' : pay.priceTag}</span>
                </div>
                <div class="muted-text">${escapeHtml(c.desc)}</div>
                ${
                  owned && c.id === 'copInformant'
                    ? `<div class="status-msg">${
                        state.raidAlertWeeks > 0
                          ? `เตือนด่วน! ตำรวจจะบุกในอีก ${state.raidAlertWeeks} สัปดาห์`
                          : 'สายข่าวเฝ้าระวังอยู่ จะแจ้งเตือนด้านบนล่วงหน้า 2 สัปดาห์เมื่อความเสี่ยงแตะ 100%'
                      }</div>`
                    : ''
                }
                ${
                  !owned
                    ? `<button
                        type="button"
                        class="btn btn-primary btn-block"
                        data-action="buy-connection"
                        data-conn="${c.id}"
                        ${lockedByTier || !pay.canPaySelected ? 'disabled' : ''}
                      >
                        ${lockedByTier ? 'ปลดล็อกที่ระดับ 3 (ปี 3)' : `จ้างสายสัมพันธ์ (${pay.priceTag})`}
                      </button>
                      ${!lockedByTier && pay.switchHint ? `<div class="muted-text wallet-hint">${pay.switchHint}</div>` : ''}`
                    : c.id === 'pageAdmin'
                    ? `<button
                        type="button"
                        class="btn btn-amber btn-block"
                        data-action="page-admin-spin"
                        ${(state.pageAdminCooldown || 0) > 0 || !spinPay.canPaySelected ? 'disabled' : ''}
                      >
                        ${
                          (state.pageAdminCooldown || 0) > 0
                            ? `ปั่นข่าวกลบกระแส (พักใช้ ${state.pageAdminCooldown} สัปดาห์)`
                            : `ปั่นข่าวลดความเสี่ยง -15 (${spinPay.priceTag})`
                        }
                      </button>
                      ${(state.pageAdminCooldown || 0) <= 0 && spinPay.switchHint ? `<div class="muted-text wallet-hint">${spinPay.switchHint}</div>` : ''}`
                    : ''
                }
              </div>
            `;
          })
          .join('')}
      </div>
    `;
  } else {
    // Rivals Tab (Tier 3)
    bodyHtml = `
      ${renderWalletToggle(state, uiState)}
      <div class="section-box">
        <h3 class="section-title">แก๊งคู่แข่ง (ระดับ 3)</h3>
        <div class="muted-text">ถ้าความแค้นคู่แข่งแตะ 80%+ จะแอบปล่อยข่าวป่วนให้ความเสี่ยงเราพุ่ง</div>
        ${
          state.rivals.length === 0
            ? '<div class="muted-text">ยังไม่มีแก๊งคู่แข่งในพื้นที่</div>'
            : state.rivals
                .map((rv) => {
                  const host = Math.round(rv.hostility);
                  const hostCls = host >= 70 ? 'is-danger' : host >= 45 ? 'is-warn' : '';
                  const raided = rv.raidedWeeksLeft > 0;
                  return `
                    <div class="item-card num">
                      <div class="row-between">
                        <strong>${escapeHtml(rv.name)} (พลัง ${rv.power})</strong>
                        <span class="tag-pill ${raided ? 'is-ok' : host >= 70 ? 'is-danger' : 'is-warn'}">
                          ${raided ? `ตำรวจลง (${rv.raidedWeeksLeft}ส.)` : `ความแค้น ${host}%`}
                        </span>
                      </div>
                      <div class="meter-track"><div class="meter-fill ${hostCls}" style="width: ${host}%;"></div></div>
                      <div class="btn-row">
                        ${Object.values(RIVAL_ACTIONS)
                          .map((act) => {
                            const pay = getWalletPayMeta(state, act.cost, wallet);
                            const disabled =
                              !pay.canPaySelected ||
                              (act.id === 'tip_police' && raided);
                            return `
                              <button
                                type="button"
                                class="btn ${act.id === 'tip_police' ? 'btn-amber' : act.id === 'poach_staff' ? 'btn-primary' : ''}"
                                data-action="sabotage-rival"
                                data-rival-id="${rv.id}"
                                data-sabotage="${act.id}"
                                ${disabled ? 'disabled' : ''}
                              >
                                ${escapeHtml(act.name)} (${fmtCompact(act.cost)}${wallet === 'clean' ? ' บาท' : ' เทา'})
                              </button>
                            `;
                          })
                          .join('')}
                      </div>
                    </div>
                  `;
                })
                .join('')
        }
      </div>
    `;
  }

  return `
    <div class="modal-backdrop">
      <div class="modal-card">
        <div class="modal-header">
          <h2>${unlocked.rivals ? 'สคริปต์ · สายสัมพันธ์ · คู่แข่ง' : unlocked.rdLab ? 'สคริปต์ & ห้องวิจัย' : 'สคริปต์ & เร่งยอด'}</h2>
          <button type="button" class="btn modal-close-btn" data-action="close-modal">ปิด</button>
        </div>
        ${tabsHtml}
        <div class="modal-body">
          ${
            uiState.statusMsg
              ? `<div class="status-msg ${uiState.statusError ? 'is-error' : ''}">${escapeHtml(uiState.statusMsg)}</div>`
              : ''
          }
          ${bodyHtml}
        </div>
      </div>
    </div>
  `;
}

const TUTORIAL_CARDS = [
  {
    badge: '1 · เป้าหมายหลัก',
    title: 'ฟอกเงินให้ครบ 5 ล้านบาท',
    bodyHtml:
      'ห้องสายเทา (ชั้น F2+) ปั๊ม <strong>เงินเทา</strong> → ร้านบังหน้า (ชั้น F1) ฟอกเป็น <strong>เงิน</strong> เก็บเงินให้ครบ <strong>5 ล้านบาท</strong> ภายใน <strong>5 ปี (240 สัปดาห์)</strong>!'
  },
  {
    badge: '2 · เอาตัวรอด',
    title: 'คุมความเสี่ยงหนีตำรวจ',
    bodyHtml:
      'ปั่นงานหนักเกินไปเกจ<strong>ความเสี่ยง</strong>จะพุ่ง! ทะลุ 50% เพจแฉเริ่มจับตา ทะลุ 80% สายตรวจลงพื้นที่ — สร้างห้องชั้นใต้ดิน <strong>B1</strong> หรือพักงานเพื่อลดความเสี่ยง'
  },
  {
    badge: '3 · บริหารทีม',
    title: 'จัดคนเข้าห้อง & สลับมุกใหม่',
    bodyHtml:
      'กดปุ่ม <strong>พนักงาน</strong> เพื่อส่งคนเข้าห้อง (ห้องไม่มีคน = รายได้ตกเหลือ 60%) และกดปุ่ม <strong>สคริปต์</strong> เปลี่ยนมุกใหม่เมื่อมุกเก่าเริ่มซ้ำ ไม่งั้นรายได้จะตก!'
  }
];

function renderTutorialIllustration(step) {
  if (step === 0) {
    return `
      <svg class="tutorial-art-svg" viewBox="0 0 280 96" aria-hidden="true">
        <rect x="0" y="0" width="280" height="96" rx="10" fill="#F6EFE2" />
        <rect x="10" y="16" width="78" height="62" rx="8" fill="#E8DFD1" stroke="#3A322C" stroke-width="1.4" />
        <rect x="10" y="16" width="78" height="18" rx="8" fill="#5D4E86" />
        <text x="49" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFDF7">ชั้น F2+</text>
        <text x="49" y="51" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3A322C">ห้องสายเทา</text>
        <text x="49" y="67" text-anchor="middle" font-size="9.5" fill="#6F6558">ปั๊มเงินเทา</text>

        <path d="M92 47 L106 47 M102 42 L108 47 L102 52" fill="none" stroke="#C87A19" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

        <rect x="110" y="16" width="76" height="62" rx="8" fill="#FFFDF7" stroke="#3A322C" stroke-width="1.4" />
        <rect x="110" y="16" width="76" height="18" rx="8" fill="#C87A19" />
        <text x="148" y="28" text-anchor="middle" font-size="10" font-weight="700" fill="#FFFDF7">ชั้น F1</text>
        <text x="148" y="51" text-anchor="middle" font-size="11.5" font-weight="700" fill="#3A322C">ร้านบังหน้า</text>
        <text x="148" y="67" text-anchor="middle" font-size="9.5" fill="#6F6558">ฟอกให้เนียน</text>

        <path d="M190 47 L204 47 M200 42 L206 47 L200 52" fill="none" stroke="#2B5B58" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />

        <rect x="208" y="13" width="62" height="68" rx="10" fill="#2B5B58" />
        <text x="239" y="34" text-anchor="middle" font-size="10.5" font-weight="700" fill="#E3F2EF">เงิน</text>
        <text x="239" y="54" text-anchor="middle" font-size="14.5" font-weight="800" fill="#FFFDF7">5 ล้าน</text>
        <text x="239" y="70" text-anchor="middle" font-size="9.5" fill="#CBE5E0">ภายใน 5 ปี</text>
      </svg>
    `;
  }
  if (step === 1) {
    return `
      <svg class="tutorial-art-svg" viewBox="0 0 280 96" aria-hidden="true">
        <rect x="0" y="0" width="280" height="96" rx="10" fill="#F6EFE2" />
        <text x="18" y="24" font-size="11" font-weight="700" fill="#3A322C">เกจความเสี่ยง</text>
        <rect x="18" y="32" width="244" height="16" rx="8" fill="#DDD2BE" />
        <rect x="18" y="32" width="110" height="16" rx="8" fill="#3C8D62" />
        <rect x="116" y="32" width="76" height="16" fill="#D98324" />
        <rect x="188" y="32" width="74" height="16" rx="8" fill="#C44536" />
        <line x1="140" y1="28" x2="140" y2="54" stroke="#3A322C" stroke-width="1.6" stroke-dasharray="2 2" />
        <line x1="213" y1="28" x2="213" y2="54" stroke="#3A322C" stroke-width="1.6" stroke-dasharray="2 2" />
        <rect x="94" y="58" width="80" height="24" rx="6" fill="#FBE6C9" stroke="#C87A19" stroke-width="1.2" />
        <text x="134" y="74" text-anchor="middle" font-size="10.5" font-weight="700" fill="#7D4908">50% เพจแฉ</text>
        <rect x="182" y="58" width="82" height="24" rx="6" fill="#F9D9D5" stroke="#B63A2B" stroke-width="1.2" />
        <text x="223" y="74" text-anchor="middle" font-size="10.5" font-weight="700" fill="#8C261B">80% สายตรวจ</text>
        <rect x="16" y="58" width="70" height="24" rx="6" fill="#2B5B58" />
        <text x="51" y="74" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFDF7">B1 ลดเสี่ยง</text>
      </svg>
    `;
  }
  return `
    <svg class="tutorial-art-svg" viewBox="0 0 280 96" aria-hidden="true">
      <rect x="0" y="0" width="280" height="96" rx="10" fill="#F6EFE2" />
      <rect x="12" y="14" width="124" height="68" rx="9" fill="#FFFDF7" stroke="#DDD2BE" stroke-width="1.4" />
      <circle cx="38" cy="40" r="11" fill="#F3D6B8" stroke="#3A322C" stroke-width="1.3" />
      <circle cx="34.5" cy="39" r="1.4" fill="#3A322C" />
      <circle cx="41.5" cy="39" r="1.4" fill="#3A322C" />
      <path d="M26 63 C28 53, 48 53, 50 63 Z" fill="#2B5B58" />
      <text x="92" y="39" text-anchor="middle" font-size="12" font-weight="700" fill="#3A322C">พนักงาน</text>
      <text x="92" y="55" text-anchor="middle" font-size="9.5" fill="#6F6558">ส่งเข้าห้อง =</text>
      <text x="92" y="69" text-anchor="middle" font-size="9.5" font-weight="700" fill="#2B5B58">ไฟสว่างทำเงิน</text>

      <rect x="144" y="14" width="124" height="68" rx="9" fill="#FFFDF7" stroke="#DDD2BE" stroke-width="1.4" />
      <rect x="160" y="25" width="92" height="10" rx="5" fill="#E6DAC5" />
      <rect x="160" y="25" width="74" height="10" rx="5" fill="#3C8D62" />
      <text x="206" y="52" text-anchor="middle" font-size="12" font-weight="700" fill="#3A322C">ความสดของมุก</text>
      <text x="206" y="68" text-anchor="middle" font-size="10" fill="#6F6558">สลับมุกก่อนยอดตก</text>
    </svg>
  `;
}

function renderModal(state, uiState, unlocked, badges) {
  const closeHeader = (title) => `
    <div class="modal-header">
      <h2>${escapeHtml(title)}</h2>
      <button type="button" class="btn modal-close-btn" data-action="close-modal">ปิด</button>
    </div>
  `;

  if (uiState.modal === 'tutorial') {
    return '';
  }

  // Priority 0: Support & In-App Guide overlays (accessible from Start, Play, and Ending screens)
  if (uiState.modal === 'inapp') {
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader('เปิดใน Safari / Chrome กันเซฟหาย')}
          <div class="modal-body">
            <div class="status-msg is-error">
              คุณกำลังเปิดเกมผ่านแอป ${escapeHtml(uiState.inAppName || 'Facebook / LINE')} ซึ่งอาจล้างเซฟอัตโนมัติเมื่อปิดแอป
            </div>
            <div class="section-box">
              <h3 class="section-title">วิธีเปิดในเบราว์เซอร์หลัก</h3>
              <ol class="unlock-list">
                <li>แตะปุ่มเมนูจุด 3 จุด (<strong>⋯</strong> หรือ <strong>⋮</strong>) หรือปุ่มแชร์ที่มุมจอ</li>
                <li>เลือก <strong>"เปิดใน Safari"</strong> (iPhone) หรือ <strong>"เปิดใน Chrome / เบราว์เซอร์"</strong> (Android)</li>
                <li>หากมีเซฟค้างอยู่ ไปที่ <strong>ตั้งค่า › รหัสย้ายเครื่อง</strong> คัดลอกไปวางในเบราว์เซอร์ใหม่ได้ทันที</li>
              </ol>
            </div>
            <img
              class="inapp-guide-img"
              src="assets/support/inapp-guide.jpg"
              alt="ภาพสอนเปิดเกมใน Safari หรือ Chrome ช่วยกันเซฟหาย"
              loading="lazy"
            />
            ${
              uiState.statusMsg
                ? `<div class="status-msg ${uiState.statusError ? 'is-error' : ''}">${escapeHtml(uiState.statusMsg)}</div>`
                : ''
            }
            <button type="button" class="btn btn-primary btn-block" data-action="copy-game-url">
              คัดลอกลิงก์เกมไปวางใน Chrome / Safari
            </button>
            <button type="button" class="btn btn-block" data-action="dismiss-inapp">
              เข้าใจแล้ว เล่นต่อ
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (uiState.modal === 'donate') {
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader('เลี้ยงกาแฟผู้พัฒนา')}
          <div class="modal-body">
            <div class="donate-qr-frame" style="text-align: center;">
              <img src="donate-qr.jpg" alt="QR พร้อมเพย์ ค่ากาแฟผู้พัฒนา" class="donate-qr-img" />
              <p style="margin: 0; font-size: 14px;">สแกนจ่ายด้วยแอปธนาคารไหนก็ได้ ใส่เท่าไหร่ก็ได้ เล่นฟรีทั้งเกม ไม่เลี้ยงก็เล่นต่อได้เหมือนเดิม</p>
              <div class="muted-text">เล่นบนมือถือ: แคปจอนี้ไว้ แล้วเลือกภาพจากอัลบั้มในแอปธนาคาร</div>
            </div>
            <a class="btn btn-primary btn-block" href="${FANPAGE_URL}" target="_blank" rel="noopener noreferrer">
              ไปที่เพจ facebook.com/bothklon
            </a>
            <button type="button" class="btn btn-block" data-action="close-modal">
              กลับไปที่เกม
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Priority 1: Ending
  if (state.ending) {
    const info = {
      A_RETIRED: {
        title: 'ฉากจบ 1: ตำนานสายเทา (เกษียณสำเร็จ)',
        desc: 'คุณปั้นเงินครบ 5,000,000 บาทและล้างมือในอ่างทองคำได้ก่อนตำรวจจะสาวถึงตัว!'
      },
      C_LEGIT: {
        title: 'ฉากจบ 3: กลับใจเป็นนักธุรกิจหน้าร้าน',
        desc: 'ร้านบังหน้าชั้น F1 ดันขายดีจนรายได้หน้าร้านแซงเงินฟอก คุณกลายเป็นเจ้าของแฟรนไชส์ซักรีด-ชานมตัวจริง!'
      },
      B_ARRESTED: {
        title: 'ฉากจบ 2: กินข้าวแดง (จบเกม)',
        desc: 'แผนสะดุดก่อนถึงฝั่งฝัน ความเสี่ยงทะลุหรือเวลา 5 ปีหมดลงโดยเงินยังไม่ถึง 5,000,000 บาท'
      }
    }[state.ending];

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <h2>${escapeHtml(info.title)}</h2>
          </div>
          <div class="modal-body">
            <p style="margin:0;">${escapeHtml(info.desc)}</p>
            <div class="section-box num">
              <div class="row-between"><span>สัปดาห์ที่จบ</span><strong>${state.week} / 240</strong></div>
              <div class="row-between"><span>เงินสุดท้าย</span><strong>${fmtFull(state.cleanCash)} บาท</strong></div>
              <div class="row-between"><span>เงินจากหน้าร้าน</span><strong>${fmtFull(state.stats.totalCleanFromFront)} บาท</strong></div>
              <div class="row-between"><span>เงินจากการฟอก</span><strong>${fmtFull(state.stats.totalCleanFromScam)} บาท</strong></div>
              <div class="row-between"><span>จับหนอนได้</span><strong>${state.stats.snitchesCaught} คน</strong></div>
            </div>
            <button type="button" class="btn btn-primary btn-block" data-action="back-to-start">
              เริ่มรอบใหม่
            </button>
            <button type="button" class="btn coffee-btn btn-block" data-action="open-modal" data-modal="donate">
              ${renderCoffeeSupportBadgeSvg()}
              <span>เลี้ยงกาแฟผู้พัฒนา</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Priority 2: Pending Event or Police Raid
  if (state.pendingEvent) {
    const ev = state.pendingEvent;
    if (ev.type === 'police_raid') {
      const bribeCost = getEffectiveBribeCost(state);
      const relocCost = getEffectiveRelocateCost(state);
      const canLoan = state.debt + ECONOMY.LOAN_AMOUNT <= ECONOMY.MAX_DEBT;
      const firstRoom = Object.entries(state.rooms)[0];
      const firstRefund = firstRoom
        ? Math.round(getEffectiveRoomCost(state, firstRoom[1].type) * ECONOMY.DEMOLISH_REFUND_RATE)
        : 0;

      const canBribe = canAffordCost(state, bribeCost, 'dirty', { allowFallback: true });
      const canReloc = canAffordCost(state, relocCost, 'dirty', { allowFallback: true });
      const bribeUsesClean = state.dirtyCash < bribeCost && state.cleanCash >= bribeCost;
      const relocUsesClean = state.dirtyCash < relocCost && state.cleanCash >= relocCost;

      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-header" style="background: var(--neon-red);">
              <h2>${escapeHtml(ev.title)}</h2>
            </div>
            <div class="modal-body">
              <p style="margin:0;">${escapeHtml(String(ev.text || '').replace('เกจความร้อนทะลุ 100%!', 'ความเสี่ยงทะลุ 100%!'))}</p>
              <div class="section-box num">
                <div class="row-between"><span>เงินเทาที่มี</span><strong>${fmtFull(state.dirtyCash)} เทา</strong></div>
                <div class="row-between"><span>เงินที่มี (ใช้แทนได้อัตโนมัติ)</span><strong>${fmtFull(state.cleanCash)} บาท</strong></div>
                <div class="row-between"><span>หนี้นอกระบบ</span><strong>${fmtFull(state.debt)} / ${fmtFull(ECONOMY.MAX_DEBT)}</strong></div>
              </div>
              <button type="button" class="btn btn-amber btn-block" data-action="resolve-raid" data-choice="bribe" ${!canBribe ? 'disabled' : ''}>
                จ่ายส่วย (${fmtFull(bribeCost)} ${bribeUsesClean ? 'บาท · ใช้เงินแทน' : 'เทา'} → ความเสี่ยง 50%)
              </button>
              <button type="button" class="btn btn-primary btn-block" data-action="resolve-raid" data-choice="relocate" ${!canReloc ? 'disabled' : ''}>
                ทุบหม้อข้าวย้ายฐานหนี (${fmtFull(relocCost)} ${relocUsesClean ? 'บาท · ใช้เงินแทน' : 'เทา'} → ความเสี่ยง 15%)
              </button>
              ${
                canLoan && !canBribe && !canReloc
                  ? `<button type="button" class="btn btn-block" data-action="take-loan">
                      กู้นอกระบบด่วน (+30,000 เทา / ดอก 10%)
                    </button>`
                  : ''
              }
              ${
                firstRoom && !canBribe && !canReloc
                  ? `<button type="button" class="btn btn-block" data-action="demolish-room" data-room-key="${firstRoom[0]}">
                      ยุบห้อง ${escapeHtml(ROOMS[firstRoom[1].type].name)} หาเงินด่วน (+${fmtFull(firstRefund)} เทา)
                    </button>`
                  : ''
              }
              <button type="button" class="btn btn-danger btn-block" data-action="resolve-raid" data-choice="surrender">
                ยอมจำนน (จบเกม · ฉากจบ 2)
              </button>
            </div>
          </div>
        </div>
      `;
    }

    if (ev.type === 'vip_heist') {
      const check = canExecuteVipHeist(state, ev);
      return `
        <div class="modal-backdrop">
          <div class="modal-card vip-modal-card">
            <div class="modal-header vip-modal-header">
              <h2>${escapeHtml(ev.title || 'งานช้าง VIP!')}</h2>
            </div>
            <div class="modal-body">
              <div class="vip-badge-row">
                <span class="vip-chip vip-chip-gold">งานช้าง VIP</span>
                <span class="vip-chip">ระดับ ${ev.minTier || 1}+</span>
              </div>
              <p style="margin:0;">${escapeHtml(ev.text)}</p>
              <div class="section-box num">
                <div class="row-between"><span>ผลตอบแทนก้อนโต</span><strong class="vip-reward-val">+${fmtFull(ev.rewardDirty)} เทา</strong></div>
                <div class="row-between"><span>ความเสี่ยงที่เพิ่มขึ้น</span><strong class="vip-heat-val">+${ev.heatGain}% ความเสี่ยง</strong></div>
                <div class="row-between"><span>เงื่อนไขปฏิบัติการ</span><strong>${check.ok ? 'พร้อมลุย' : 'ยังไม่ครบ'}</strong></div>
                <div class="muted-text" style="margin-top:4px;">${escapeHtml(ev.reqLabel || '')}</div>
              </div>
              <button
                type="button"
                class="btn btn-amber btn-block"
                data-action="resolve-vip"
                data-accept="1"
                ${!check.ok ? 'disabled' : ''}
              >
                ${check.ok ? `ลุยงานช้าง! (+${fmtFull(ev.rewardDirty)} เทา · ความเสี่ยง +${ev.heatGain}%)` : `ยังไม่พร้อม (${escapeHtml(check.missingText)})`}
              </button>
              <button type="button" class="btn btn-block" data-action="resolve-vip" data-accept="0">
                ปล่อยผ่าน (ไม่เสียอะไร)
              </button>
            </div>
          </div>
        </div>
      `;
    }

    const availability = getEventChoiceAvailability(state, ev);
    const isRoomEvent = ev.type === 'room_interactive';
    return `
      <div class="modal-backdrop">
        <div class="modal-card ${isRoomEvent ? 'room-event-card' : ''}">
          <div class="modal-header ${isRoomEvent ? 'room-event-header' : ''}">
            <h2>${isRoomEvent ? `${escapeHtml(ev.icon || '❗')} ` : ''}${escapeHtml(ev.title)}</h2>
          </div>
          <div class="modal-body">
            ${
              isRoomEvent && ev.roomName
                ? `<div class="vip-badge-row"><span class="room-ev-chip">เหตุการณ์เฉพาะห้อง · ${escapeHtml(ev.roomName)}</span></div>`
                : ''
            }
            <p style="margin:0;">${escapeHtml(ev.text)}</p>
            <div class="section-box num">
              <div class="row-between"><span>เงินเทาที่มี</span><strong>${fmtFull(state.dirtyCash)} เทา</strong></div>
              <div class="row-between"><span>เงินที่มี (ใช้แทนได้อัตโนมัติ)</span><strong>${fmtFull(state.cleanCash)} บาท</strong></div>
            </div>
            ${(ev.choices || [])
              .map((c, i) => {
                const avail = availability[i] || { selectable: true, fallback: false, willUseCleanFallback: false, reason: null };
                const statusSuffix = !avail.selectable
                  ? avail.reason === 'INSUFFICIENT_SIMS_AND_DIRTY_CASH'
                    ? ' · (ซิมผีและเงินไม่พอ)'
                    : ' · (เงินและเงินเทาไม่พอ)'
                  : avail.willUseCleanFallback
                    ? ' · (จ่ายด้วยเงิน · ปลอดภัย)'
                    : avail.fallback
                      ? ' · (จ่ายเท่าที่มี)'
                      : '';
                return `
              <button type="button" class="btn btn-block" data-action="resolve-event" data-choice-index="${i}" ${!avail.selectable ? 'disabled' : ''}>
                ${escapeHtml(c.label)}${statusSuffix}
              </button>
            `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  // Priority 3: Progressive Onboarding Tier Unlock Celebration Modal
  if (uiState.unlockNotice) {
    const n = uiState.unlockNotice;
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header" style="background: var(--neon-teal);">
            <h2>${escapeHtml(n.title)}</h2>
          </div>
          <div class="modal-body">
            <p style="margin:0;">${escapeHtml(n.subtitle)}</p>
            <div class="section-box">
              <strong>ระบบใหม่ที่ปลดล็อกแล้ว:</strong>
              <ul class="unlock-list">
                ${n.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
              </ul>
            </div>
            <button type="button" class="btn btn-primary btn-block" data-action="close-unlock-notice">
              ลุยต่อเลย!
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Priority 4: Monthly Accounting Summary (Week 4)
  if (uiState.monthlyReport) {
    const m = uiState.monthlyReport;
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <h2>สรุปบัญชีสิ้นเดือน (สัปดาห์ที่ ${m.week})</h2>
          </div>
          <div class="modal-body">
            <div class="section-box num">
              <div class="row-between"><span>ค่าเช่าตึก</span><strong>-${fmtFull(m.rent)} บาท</strong></div>
              <div class="row-between"><span>เงินเดือนพนักงาน</span><strong>-${fmtFull(m.salaries)} บาท</strong></div>
              <div class="row-between"><span>ดอกเบี้ยหนี้ (10%)</span><strong>-${fmtFull(m.interest)} บาท</strong></div>
              <div class="row-between"><span>รวมรายจ่ายเดือนนี้</span><strong>-${fmtFull(m.totalDue)} บาท</strong></div>
              <div class="row-between"><span>เงินเทาคงเหลือ</span><strong>${fmtFull(state.dirtyCash)} บาท</strong></div>
            </div>
            <button type="button" class="btn btn-primary btn-block" data-action="close-monthly">
              รับทราบและเดินเวลาต่อ
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Priority 5: Standard User Modals
  if (!uiState.modal) return '';

  if (uiState.modal === 'news') {
    const news = state.activeNews;
    const effectDesc = (() => {
      if (!news) return '';
      const pct = Math.round((Number(news.value) - 1) * 100);
      const sign = pct >= 0 ? `+${pct}%` : `${pct}%`;
      if (news.effectType === 'income_mult') return `รายได้ห้องสายเทา ${sign}`;
      if (news.effectType === 'heat_mult') return `ความเสี่ยงจากห้องสายเทา ${sign}`;
      if (news.effectType === 'front_mult') return `รายได้หน้าร้าน F1 ${sign}`;
      return 'มีผลกระทบชั่วคราว';
    })();

    return `
      <div class="modal-backdrop">
        <div class="modal-card news-modal-card" role="dialog" aria-modal="true" aria-label="รายละเอียดข่าว">
          ${closeHeader('รายละเอียดข่าวประจำสัปดาห์')}
          <div class="modal-body">
            ${
              state.raidAlertWeeks > 0
                ? `<div class="status-msg is-error">
                    <strong>สายข่าวโรงพักเตือนด่วน!</strong> ตำรวจจะบุกในอีก ${state.raidAlertWeeks} สัปดาห์ รีบลดความเสี่ยงหรือย้ายฐานทันที
                  </div>`
                : ''
            }
            ${
              news
                ? `<div class="section-box news-detail-box">
                    <div class="row-between">
                      <span class="news-tag">ข่าวด่วน</span>
                      <span class="tag-pill is-warn num">เหลืออีก ${news.weeksLeft} สัปดาห์</span>
                    </div>
                    <p class="news-detail-text">${escapeHtml(news.text)}</p>
                    <div class="news-effect-row">
                      <span>ผลกระทบปัจจุบัน</span>
                      <strong>${escapeHtml(effectDesc)}</strong>
                    </div>
                  </div>`
                : `<div class="section-box news-detail-box">
                    <div class="row-between">
                      <span class="news-tag">ข่าวตลาด</span>
                      <span class="tag-pill is-ok">ปกติ</span>
                    </div>
                    <p class="news-detail-text">ตลาดเงียบสงบ ไม่มีผลกระทบพิเศษในสัปดาห์นี้</p>
                  </div>`
            }
            <button type="button" class="btn btn-primary btn-block" data-action="close-modal">
              รับทราบและเล่นต่อ
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (uiState.modal === 'build') {
    const wallet = getSelectedWallet(uiState);
    const nextTier = BUILDING_TIERS[state.buildingTier + 1];
    const tier3LockedByYear = nextTier?.tier === 3 && state.week < 97;
    const relocCost = getEffectiveRelocateCost(state);
    const relocPay = getWalletPayMeta(state, relocCost, wallet, { applyDirtyHeat: false });
    const roomsList = Object.values(ROOMS).filter((r) => r.minTier <= state.buildingTier);

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader('สร้างห้อง · อัปเกรด · ย้ายฐาน')}
          <div class="modal-body">
            ${renderWalletToggle(state, uiState)}
            ${
              uiState.statusMsg
                ? `<div class="status-msg ${uiState.statusError ? 'is-error' : ''}">${escapeHtml(uiState.statusMsg)}</div>`
                : ''
            }
            ${
              nextTier
                ? `<div class="section-box accent-card accent-amber num">
                    <h3 class="section-title">ย้ายขึ้นตึกใหม่ → ${escapeHtml(nextTier.name)} (ระดับ ${nextTier.tier})</h3>
                    <div>ใช้เงิน ${fmtFull(nextTier.upgradeCleanCost)} บาท ${tier3LockedByYear ? '· ปลดล็อกปีที่ 3 (สัปดาห์ 97)' : ''}</div>
                    <div class="muted-text">${
                      nextTier.tier === 2
                        ? 'ปลดล็อกชั้น B1 + F3, คลังทรัพยากร, ห้องวิจัย และระบบหนอนบ่อนไส้'
                        : 'ปลดล็อกชั้น F4, ห้องบอต AI, สายสัมพันธ์ และแก๊งคู่แข่ง'
                    }</div>
                    <button
                      type="button"
                      class="btn btn-amber btn-block"
                      data-action="upgrade-building"
                      ${state.cleanCash < nextTier.upgradeCleanCost || tier3LockedByYear ? 'disabled' : ''}
                    >
                      ย้ายขึ้นระดับ ${nextTier.tier} (${fmtFull(nextTier.upgradeCleanCost)} บาท)
                    </button>
                  </div>`
                : '<div class="section-box accent-card accent-teal"><strong>อัปเกรดตึกสูงสุด (ระดับ 3) แล้ว</strong></div>'
            }

            <div class="section-box accent-card accent-danger num">
              <div class="row-between">
                <h3 class="section-title">ทุบหม้อข้าวย้ายฐานหนีตำรวจ</h3>
                <span class="tag-pill ${state.heat >= 80 ? 'is-danger' : ''}">ความเสี่ยง ${Math.round(state.heat)}%</span>
              </div>
              <div class="muted-text">ลดความเสี่ยงเหลือ 15% ทันที (ขวัญทีม -8)${state.connections.relocator ? ' · ลด 30% จากนายหน้า!' : ''}</div>
              <button
                type="button"
                class="btn btn-danger btn-block"
                data-action="relocate-base"
                ${!relocPay.canPaySelected ? 'disabled' : ''}
              >
                ทุบหม้อข้าวย้ายฐาน (${relocPay.priceTag} → ความเสี่ยง 15%)
              </button>
              ${relocPay.switchHint ? `<div class="muted-text wallet-hint">${relocPay.switchHint}</div>` : ''}
            </div>

            <div class="section-box">
              <h3 class="section-title">เลือกห้องที่จะสร้าง (${wallet === 'clean' ? 'ใช้เงิน · ปลอดภัย' : 'ใช้เงินเทา · +ความเสี่ยง'})</h3>
              ${roomsList
                .map((r) => {
                  const cost = getEffectiveRoomCost(state, r.id);
                  const pay = getWalletPayMeta(state, cost, wallet);
                  const floorBadge =
                    r.zone === 'front'
                      ? '<span class="floor-badge floor-badge-f1">ชั้น F1</span>'
                      : r.zone === 'ops'
                      ? '<span class="floor-badge floor-badge-ops">ชั้น F2+</span>'
                      : '<span class="floor-badge floor-badge-b1">ชั้น B1</span>';
                  const detail =
                    r.zone === 'front'
                      ? `ฟอก ${fmtCompact(r.cleanCap)}/ส. · หน้าร้าน ${fmtCompact(r.legitIncome)}`
                      : r.zone === 'ops'
                      ? `ฐาน ${fmtCompact(r.baseIncome)}/ส. · ความเสี่ยง +${r.baseHeat}`
                      : 'ห้องสนับสนุนชั้นใต้ดิน';
                  const isTutorialBuildBtn =
                    (uiState.tutorialStep === 'build_ops' && r.id === 'parcel_call') ||
                    (uiState.tutorialStep === 'build_front' && r.id === 'laundry');
                  return `
                    <div class="item-card room-build-card ${isTutorialBuildBtn ? 'tutorial-spotlight' : ''}">
                      <div class="row-between">
                        <div class="room-title-group">
                          ${renderRoomMiniIconSvg(r.id)}
                          <strong>${escapeHtml(r.name)}</strong>
                        </div>
                        <span class="num room-cost-text">${pay.priceTag}</span>
                      </div>
                      <div class="row-between">
                        ${floorBadge}
                        <span class="muted-text">${detail}</span>
                      </div>
                      <button
                        type="button"
                        class="btn btn-primary btn-block ${isTutorialBuildBtn ? 'tutorial-spotlight-btn' : ''}"
                        data-action="start-placement"
                        data-room-type="${r.id}"
                        ${!pay.canPaySelected ? 'disabled' : ''}
                      >
                        ${isTutorialBuildBtn ? `สร้าง ${escapeHtml(r.name)} เลย` : 'เลือกช่องวางห้องนี้'}
                      </button>
                      ${pay.switchHint ? `<div class="muted-text wallet-hint">${pay.switchHint}</div>` : ''}
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (uiState.modal === 'room' && uiState.selectedRoomKey) {
    const wallet = getSelectedWallet(uiState);
    const key = uiState.selectedRoomKey;
    const room = state.rooms[key];
    if (!room) return '';
    const def = ROOMS[room.type];
    const upCost = Math.round(
      getEffectiveRoomCost(state, room.type) * (ECONOMY.UPGRADE_COST_MULTS[room.level] || 2)
    );
    const upPay = getWalletPayMeta(state, upCost, wallet);
    const refund = Math.round(getEffectiveRoomCost(state, room.type) * ECONOMY.DEMOLISH_REFUND_RATE);

    let zoneControls = '';
    if (def.zone === 'front') {
      const cap = getRoomCleanCap(state, key);
      const legit = getRoomLegitIncome(state, key);
      zoneControls = `
        <div class="section-box num">
          <div class="row-between"><span>รายได้หน้าร้าน/สัปดาห์</span><strong>${fmtFull(legit)} บาท</strong></div>
          <div class="row-between"><span>เพดานฟอกเนียน</span><strong>${fmtFull(cap)} / สัปดาห์</strong></div>
          <div class="row-between"><span>เป้าฟอกปัจจุบัน</span><strong>${fmtFull(room.launderTarget)} / สัปดาห์</strong></div>
          <div class="btn-row">
            <button type="button" class="btn" data-action="adj-launder" data-room-key="${key}" data-delta="-10000">-10k</button>
            <button type="button" class="btn btn-primary" data-action="set-launder-cap" data-room-key="${key}">พอดีเพดาน</button>
            <button type="button" class="btn" data-action="adj-launder" data-room-key="${key}" data-delta="10000">+10k</button>
          </div>
        </div>
      `;
    } else if (def.zone === 'ops') {
      const unlockedScripts = Object.entries(state.scripts).filter(([, s]) => s.unlocked);
      zoneControls = `
        <div class="section-box">
          <h3 class="section-title">เลือกสคริปต์ประจำห้อง</h3>
          <div class="btn-row">
            ${unlockedScripts
              .map(([sid, sc]) => {
                const sdef = SCRIPTS[sid];
                const active = room.scriptId === sid;
                return `
                  <button
                    type="button"
                    class="btn ${active ? 'btn-primary' : ''}"
                    data-action="set-room-script"
                    data-room-key="${key}"
                    data-script-id="${sid}"
                  >
                    ${escapeHtml(sdef.name)} (${Math.round(sc.freshness)}%)
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    } else if (room.type === 'shredder') {
      const cd = room.burnCooldown || 0;
      zoneControls = `
        <div class="section-box">
          <button
            type="button"
            class="btn btn-amber btn-block"
            data-action="shredder-burn"
            ${cd > 0 ? 'disabled' : ''}
          >
            ${cd > 0 ? `เผาหลักฐานฉุกเฉิน (พักใช้ ${cd} สัปดาห์)` : 'เผาหลักฐานฉุกเฉิน (ลดความเสี่ยง -12)'}
          </button>
        </div>
      `;
    }

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader(`${def.name} (ชั้น ${floorFromKey(key)} · Lv.${room.level})`)}
          <div class="modal-body">
            ${room.level < ECONOMY.MAX_ROOM_LEVEL ? renderWalletToggle(state, uiState) : ''}
            ${zoneControls}
            ${room.level < ECONOMY.MAX_ROOM_LEVEL && upPay.switchHint ? `<div class="muted-text wallet-hint">${upPay.switchHint}</div>` : ''}
            <div class="btn-row">
              <button
                type="button"
                class="btn btn-primary"
                data-action="upgrade-room"
                data-room-key="${key}"
                ${room.level >= ECONOMY.MAX_ROOM_LEVEL || !upPay.canPaySelected ? 'disabled' : ''}
              >
                ${room.level >= ECONOMY.MAX_ROOM_LEVEL ? 'เลเวลเต็มแล้ว' : `อัปเกรด (${upPay.priceTag})`}
              </button>
              <button
                type="button"
                class="btn btn-danger"
                data-action="demolish-room"
                data-room-key="${key}"
              >
                ยุบห้องคืนทุน 50% (+${fmtFull(refund)})
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (uiState.modal === 'staff') {
    return renderStaffModal(state, uiState, unlocked, badges);
  }

  if (uiState.modal === 'scripts') {
    return renderScriptsModal(state, uiState, unlocked, badges);
  }

  if (uiState.modal === 'codex') {
    const unlockedEndings = new Set(state.codex.endingsUnlocked || []);
    const endingsCatalog = [
      { id: 'A_RETIRED', code: 'ฉากจบ 1', label: 'ตำนานสายเทา' },
      { id: 'B_ARRESTED', code: 'ฉากจบ 2', label: 'กินข้าวแดง' },
      { id: 'C_LEGIT', code: 'ฉากจบ 3', label: 'กลับใจหน้าร้าน' }
    ];
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader('ทำเนียบบอส')}
          <div class="modal-body num">
            <div class="section-box stat-list">
              <h3 class="section-title">สถิติการบริหาร</h3>
              <div class="stat-row"><span>เงินเทาสะสม</span><strong>${fmtFull(state.stats.totalDirtyEarned)} บาท</strong></div>
              <div class="stat-row"><span>เงินจากหน้าร้าน</span><strong>${fmtFull(state.stats.totalCleanFromFront)} บาท</strong></div>
              <div class="stat-row"><span>เงินจากการฟอก</span><strong>${fmtFull(state.stats.totalCleanFromScam)} บาท</strong></div>
              <div class="stat-row"><span>จับหนอนสำเร็จ</span><strong>${state.stats.snitchesCaught} คน</strong></div>
              <div class="stat-row"><span>ย้ายฐานหนี</span><strong>${state.stats.relocations} ครั้ง</strong></div>
            </div>
            <div class="section-box">
              <div class="row-between">
                <h3 class="section-title">ฉากจบที่ปลดล็อก</h3>
                <span class="tag-pill">${unlockedEndings.size} / 3</span>
              </div>
              <div class="ending-grid">
                ${endingsCatalog
                  .map((e) => {
                    const isOpen = unlockedEndings.has(e.id);
                    return `
                      <div class="ending-badge ${isOpen ? `is-unlocked ending-${e.id.toLowerCase()}` : 'is-locked'}">
                        <div class="ending-badge-icon">${isOpen ? renderEndingMedalIconSvg(e.id) : renderPadlockIconSvg()}</div>
                        <div class="ending-badge-code">${e.code}</div>
                        <div class="ending-badge-label">${isOpen ? e.label : '???'}</div>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  if (uiState.modal === 'settings') {
    const audio = uiState.audioPrefs || { sfx: true, bgm: true };
    const redeemedCount = Array.isArray(state.redeemedCodes) ? state.redeemedCodes.length : 0;
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader('ตั้งค่า · โค้ด · วิธีเล่น')}
          <div class="modal-body">
            ${
              uiState.statusMsg
                ? `<div class="status-msg ${uiState.statusError ? 'is-error' : ''}">${escapeHtml(uiState.statusMsg)}</div>`
                : ''
            }

            <div class="section-box">
              <h3 class="section-title">ระบบเสียง</h3>
              <div class="btn-row">
                <button type="button" class="btn ${audio.sfx ? 'btn-primary' : ''}" data-action="toggle-sfx">
                  เสียงเอฟเฟกต์: ${audio.sfx ? 'เปิด' : 'ปิด'}
                </button>
                <button type="button" class="btn ${audio.bgm ? 'btn-primary' : ''}" data-action="toggle-bgm">
                  เพลงประกอบ: ${audio.bgm ? 'เปิด' : 'ปิด'}
                </button>
              </div>
            </div>

            <div class="section-box">
              <div class="row-between">
                <h3 class="section-title">กรอกโค้ดแฟนเพจ</h3>
                <span class="tag-pill num">รับแล้ว ${redeemedCount}/${PROMO_REWARDS.length}</span>
              </div>
              <div class="muted-text">ติดตามโค้ดทุนตั้งตัว, ลังซิม และป้ายไฟแฟนเพจได้ที่เพจ Bothklon</div>
              <input
                id="promo-code-input"
                class="text-input"
                type="text"
                maxlength="24"
                value="${escapeHtml(uiState.promoCodeDraft || '')}"
                placeholder="พิมพ์โค้ดที่นี่ (ไม่แยกพิมพ์เล็ก/ใหญ่)"
              />
              <div class="btn-row">
                <button type="button" class="btn btn-amber" data-action="redeem-code">ยืนยันใช้โค้ด</button>
                <a class="btn" href="${FANPAGE_URL}" target="_blank" rel="noopener noreferrer">เพจ Bothklon</a>
              </div>
            </div>

            <div class="section-box">
              <h3 class="section-title">วิธีเล่นสั้นๆ (4 แกนหลัก)</h3>
              <button type="button" class="btn btn-amber btn-block" data-action="open-tutorial">
                วิธีเล่น (บทสอน)
              </button>
              <ul class="guide-list">
                <li><strong>เงินเทา → เงิน:</strong> ห้องชั้น F2–F4 หาเงินเทา แล้วฟอกผ่านร้านชั้น F1 เป็นเงินให้ครบ 5,000,000 บาทใน 5 ปี (240 สัปดาห์)</li>
                <li><strong>เกจความเสี่ยง:</strong> ฟอกเกินเพดานร้านหรือใช้มุกแรงความเสี่ยงจะพุ่ง ถ้าแตะ 100% ตำรวจจะบุกทันที (จ้างสายข่าวเตือนล่วงหน้าได้ 2 สัปดาห์)</li>
                <li><strong>สัปดาห์ที่ 4 (วันเงินเดือนออก):</strong> วันจ่ายค่าเช่า/เงินเดือน/ดอกเบี้ย และเปิดโหมดเร่งยอด x2 ได้เฉพาะสัปดาห์นี้</li>
                <li><strong>ย้ายฐาน & ทางรอด:</strong> ถ้าช็อตให้กู้นอกระบบ, ยุบห้องคืนทุน 50% หรือทุบหม้อข้าวย้ายฐานลดความเสี่ยงเหลือ 15%</li>
              </ul>
            </div>

            <div class="section-box">
              <h3 class="section-title">สนับสนุน & เปิดเบราว์เซอร์</h3>
              <div class="btn-row">
                <button type="button" class="btn coffee-btn" data-action="open-modal" data-modal="donate">
                  ${renderCoffeeSupportBadgeSvg()}
                  <span>เลี้ยงกาแฟผู้พัฒนา</span>
                </button>
                <button type="button" class="btn" data-action="open-modal" data-modal="inapp">
                  ภาพสอนเปิด Safari/Chrome
                </button>
              </div>
            </div>

            <div class="section-box">
              <h3 class="section-title">รหัสย้ายเครื่อง (บันทึก / นำเข้า)</h3>
              <textarea id="save-code-box" class="code-textarea" placeholder="วางรหัส SOT1:... เพื่อนำเข้าเซฟ">${escapeHtml(uiState.exportCode || '')}</textarea>
              <div class="btn-row">
                <button type="button" class="btn btn-primary" data-action="export-save">สร้างรหัสเซฟ</button>
                <button type="button" class="btn btn-amber" data-action="import-save">นำเข้ารหัสเซฟ</button>
              </div>
            </div>

            <div class="section-box">
              <button type="button" class="btn btn-danger btn-block" data-action="reset-game">
                ล้างเซฟและเริ่มเกมใหม่
              </button>
              <div class="settings-version num">Shady Office Tycoon · v1.0 · © 2026 Bothklon</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return '';
}

export function renderApp(root, state, uiState, timeSnap) {
  if (uiState.screen === 'start') {
    root.innerHTML = `${renderStartScreen(uiState)}${
      uiState.modal === 'inapp' || uiState.modal === 'donate'
        ? renderModal(state, uiState, getUnlockedFeatures(state), computeNotificationBadges(state))
        : ''
    }`;
    return;
  }

  const cal = getCalendar(state.week);
  const heatPct = Math.round(state.heat);
  const heatCls = heatPct >= 80 ? 'is-danger' : heatPct >= 50 ? 'is-warn' : '';
  const unlocked = getUnlockedFeatures(state);
  const badges = computeNotificationBadges(state);

  const newsText = state.raidAlertWeeks > 0
    ? `สายข่าวเตือน! ตำรวจจะลงในอีก ${state.raidAlertWeeks} สัปดาห์ รีบลดความเสี่ยงหรือย้ายฐานด่วน!`
    : state.activeNews
    ? state.activeNews.text
    : 'ตลาดเงียบสงบ ชาวเน็ตยังติดใจมุกพัสดุดาวอังคารและชานมไข่มุก';

  const speedBtnCls =
    timeSnap.speed === 0
      ? 'is-paused'
      : timeSnap.autoPaused
      ? 'is-autopaused'
      : '';

  const staffNavLabel = unlocked.resources ? 'คน/คลังของ' : 'พนักงาน';
  const scriptsNavLabel = unlocked.rivals || unlocked.connections ? 'สคริปต์/สาย' : unlocked.rdLab ? 'สคริปต์/วิจัย' : 'สคริปต์';

  root.innerHTML = `
    <header class="top-hud">
      <div class="hud-top-row">
        <div class="hud-meta-group num">
          <span class="hud-time">ปี${cal.year} ด.${cal.month} ส.${cal.weekOfMonth}</span>
          <span class="hud-sep" aria-hidden="true">·</span>
          <span class="hud-morale">ขวัญ ${Math.round(state.morale)}%</span>
        </div>
        <div class="hud-btn-group">
          <button type="button" class="btn hud-dark-btn" data-action="open-modal" data-modal="codex">ทำเนียบ</button>
          <button type="button" class="btn hud-dark-btn" data-action="open-modal" data-modal="settings">ตั้งค่า</button>
        </div>
      </div>

      <div class="hud-spotlight-zone ${uiState.tutorialStep === 'explain_hud' && !uiState.modal ? 'tutorial-spotlight' : ''}">
        <div class="hud-heat-row">
          <div class="heat-wrap">
            <div class="heat-header num">
              <span>ความเสี่ยง${state.raidAlertWeeks > 0 ? ` · เตือน ${state.raidAlertWeeks}ส.` : state.connections.copInformant ? ' · มีสาย' : ''}</span>
              <strong class="heat-pct ${heatCls}">${heatPct}%</strong>
            </div>
            <div class="heat-bar-track">
              <div class="heat-bar-fill ${heatCls}" style="width: ${heatPct}%;"></div>
            </div>
          </div>
        </div>

        <div class="hud-wallet-row">
          <div class="wallet-pill wallet-clean num">
            <span class="wallet-label">เงิน / 5 ล้าน</span>
            <span class="wallet-val">${fmtCompact(state.cleanCash)}</span>
          </div>
          <div class="wallet-pill wallet-dirty num">
            <span class="wallet-label">เงินเทา</span>
            <span class="wallet-val">${fmtCompact(state.dirtyCash)}</span>
          </div>
        </div>
      </div>

      <button type="button" class="news-ticker" data-action="open-news" aria-label="แตะเพื่อดูรายละเอียดข่าว">
        <span class="news-tag">ข่าว</span>
        <span class="news-text">${escapeHtml(newsText)}</span>
        <span class="news-chevron" aria-hidden="true">›</span>
      </button>

      ${renderMissionBar(state, uiState)}
    </header>

    ${renderBuildingStage(state, uiState)}

    <nav class="bottom-bar" aria-label="เมนูหลัก">
      <button type="button" class="btn nav-btn" data-action="open-modal" data-modal="build">
        <span>สร้างห้อง</span>
        ${badges.build ? '<span class="nav-dot" aria-label="อัปเกรดหรือย้ายฐานได้"></span>' : ''}
      </button>
      <button type="button" class="btn nav-btn" data-action="open-modal" data-modal="staff">
        <span>${staffNavLabel}</span>
        ${badges.staff ? '<span class="nav-dot" aria-label="แจ้งเตือนคลังหรือหนอน"></span>' : ''}
      </button>
      <button type="button" class="btn nav-btn" data-action="open-modal" data-modal="scripts">
        <span>${scriptsNavLabel}</span>
        ${badges.scripts ? '<span class="nav-dot" aria-label="แจ้งเตือนสคริปต์หรือคู่แข่ง"></span>' : ''}
      </button>
      <button type="button" class="btn nav-btn speed-btn ${speedBtnCls} ${uiState.tutorialStep === 'start_time' && !uiState.modal ? 'tutorial-spotlight' : ''}" data-action="cycle-speed">
        <span id="speed-label">${getSpeedLabel(timeSnap)}</span>
        <span class="speed-progress-track">
          <span class="speed-progress-fill" id="speed-progress-fill" style="width: ${Math.round(timeSnap.progress * 100)}%;"></span>
        </span>
      </button>
    </nav>

    ${renderModal(state, uiState, unlocked, badges)}
    ${renderTutorialGuideCard(state, uiState)}
  `;
}

function renderMissionBar(state, uiState = {}) {
  const status = getCurrentMissionStatus(state);
  if (status.allDone || !status.mission) return '';
  const m = status.mission;
  const isTutorialMission = uiState.tutorialStep === 'claim_mission' && !uiState.modal;
  return `
    <div class="mission-bar ${status.completed ? 'is-ready' : ''} ${isTutorialMission ? 'tutorial-spotlight' : ''}" role="region" aria-label="ภารกิจบอส">
      <span class="mission-step num">ภารกิจ ${status.index + 1}/${status.total}</span>
      <span class="mission-title">${escapeHtml(m.title)}</span>
      ${
        status.completed
          ? `<button type="button" class="mission-claim-btn ${isTutorialMission ? 'tutorial-spotlight-btn' : ''}" data-action="claim-mission">รับรางวัล</button>`
          : `<span class="mission-reward num">${escapeHtml(m.rewardLabel)}</span>`
      }
    </div>
  `;
}

function renderTutorialGuideCard(state, uiState) {
  const step = uiState.tutorialStep;
  if (!step || state.ending || state.pendingEvent || uiState.monthlyReport || uiState.unlockNotice) {
    return '';
  }
  if (uiState.modal) {
    return '';
  }

  const hasOpsRoom = Object.values(state.rooms || {}).some((r) => ROOMS[r.type]?.zone === 'ops');
  const hasFrontRoom = Object.values(state.rooms || {}).some((r) => ROOMS[r.type]?.zone === 'front');

  const configs = {
    build_ops: {
      pos: uiState.modal === 'build' ? 'pos-bottom' : 'pos-bottom',
      arrow: uiState.modal === 'build' ? '' : '▲',
      text:
        uiState.modal === 'build'
          ? '1/6 · แตะปุ่มสีทองเพื่อสร้าง <strong>ห้องโทรพัสดุตกค้าง</strong> (โซนปั๊มเงินเทา)'
          : '1/6 · แตะช่องว่างบนชั้น F2 เพื่อสร้าง <strong>ห้องโทรพัสดุตกค้าง</strong> (โซนปั๊มเงินเทา)',
      ctaLabel: hasOpsRoom && uiState.modal !== 'build' ? 'มีห้องแล้ว · ถัดไป' : '',
      ctaAction: 'tutorial-next'
    },
    build_front: {
      pos: uiState.modal === 'build' ? 'pos-bottom' : 'pos-top',
      arrow: uiState.modal === 'build' ? '' : '▼',
      text:
        uiState.modal === 'build'
          ? '2/6 · แตะปุ่มสีทองเพื่อสร้าง <strong>ร้านซักรีด 24 ชม.</strong> ไว้ฟอกเงินเทาเป็นเงินสะอาด'
          : '2/6 · เยี่ยม! สมชายเข้าประจำห้องแล้ว ทีนี้แตะชั้น F1 สร้าง <strong>ร้านซักรีด 24 ชม.</strong> เอาไว้ฟอกเงินเทาเป็นเงินสะอาด',
      ctaLabel: hasFrontRoom && uiState.modal !== 'build' ? 'มีร้านแล้ว · ถัดไป' : '',
      ctaAction: 'tutorial-next'
    },
    start_time: {
      pos: 'pos-top',
      arrow: '▼',
      text: '3/6 · ฐานพร้อมแล้ว! กดปุ่ม <strong>▶ 1x</strong> ให้เวลาเดิน 1 สัปดาห์ เพื่อดูเงินเด้งจากทั้ง 2 ห้อง',
      ctaLabel: '',
      ctaAction: ''
    },
    explain_hud: {
      pos: 'pos-bottom',
      arrow: '▲',
      text: '4/6 · เป้าหมายคือเก็บ <strong>เงิน</strong> ครบ 5 ล้าน และอย่าให้ <strong>ความเสี่ยง</strong> แตะ 100%! (ทริค: ซื้อของด้วย <strong>เงิน</strong> = ปลอดภัย, ซื้อด้วย <strong>เงินเทา</strong> = +ความเสี่ยง)',
      ctaLabel: 'เข้าใจแล้ว · ถัดไป',
      ctaAction: 'tutorial-next'
    },
    inspect_front: {
      pos: 'pos-top',
      arrow: '▼',
      text: '5/6 · ทริคสำคัญ! แตะที่ <strong>ร้านบังหน้าชั้น F1</strong> เพื่อดูเพดานฟอกเนียน (ถ้าฟอกเกินเพดาน ความเสี่ยงจะพุ่ง)',
      ctaLabel: 'ถัดไป',
      ctaAction: 'tutorial-next'
    },
    claim_mission: {
      pos: 'pos-bottom',
      arrow: '▲',
      text: '6/6 · ภารกิจแรกเสร็จแล้ว! กด <strong>รับรางวัล</strong> แล้วทำตามแถบภารกิจบอสเพื่อขยายอาณาจักรได้เลย',
      ctaLabel: 'เริ่มเล่นเลย!',
      ctaAction: 'tutorial-close'
    }
  };

  const cfg = configs[step];
  if (!cfg) return '';

  return `
    <aside class="tutorial-guide-card ${cfg.pos}" role="dialog" aria-live="polite" aria-label="ตัวช่วยสอนเล่น">
      <div class="tutorial-guide-head">
        <span class="tutorial-guide-badge">
          ${cfg.arrow ? `<span class="tutorial-guide-arrow" aria-hidden="true">${cfg.arrow}</span>` : ''}
          <span>จับมือสอน</span>
        </span>
        <button type="button" class="tutorial-guide-skip" data-action="tutorial-close">ข้ามบทสอน</button>
      </div>
      <p class="tutorial-guide-text">${cfg.text}</p>
      ${
        cfg.ctaLabel
          ? `<div class="tutorial-guide-actions">
              <button type="button" class="btn btn-amber tutorial-guide-cta" data-action="${cfg.ctaAction}">
                ${escapeHtml(cfg.ctaLabel)}
              </button>
            </div>`
          : ''
      }
    </aside>
  `;
}

/** v1.5 Spawn a single auto-cleaning floating number badge above a room slot */
export function spawnRoomFloat(rootEl, roomKey, label, kind = 'ops', subLabel = '') {
  if (!rootEl || !roomKey || !label) return;
  const slotEl = rootEl.querySelector(`.room-slot[data-room-key="${roomKey}"]`);
  if (!slotEl) return;

  const badge = document.createElement('span');
  badge.className = `float-num float-${kind}`;
  badge.setAttribute('aria-hidden', 'true');

  const mainLine = document.createElement('span');
  mainLine.className = 'float-num-main';
  mainLine.textContent = label;
  badge.appendChild(mainLine);

  if (subLabel) {
    const subLine = document.createElement('span');
    subLine.className = 'float-num-sub';
    subLine.textContent = subLabel;
    badge.appendChild(subLine);
  }

  slotEl.appendChild(badge);
  let removed = false;
  const cleanup = () => {
    if (removed) return;
    removed = true;
    badge.remove();
  };
  badge.addEventListener('animationend', cleanup, { once: true });
  window.setTimeout(cleanup, 1600);
}

/** v1.5 Spawn weekly floating numbers for all rooms returned by tickWeek() */
export function spawnFloatingNumbers(rootEl, roomOutputs) {
  if (!rootEl || !roomOutputs || typeof roomOutputs !== 'object') return;
  let staggerIdx = 0;
  for (const [roomKey, out] of Object.entries(roomOutputs)) {
    if (!out || !out.label) continue;
    const delay = staggerIdx * 65;
    staggerIdx += 1;
    if (delay === 0) {
      spawnRoomFloat(rootEl, roomKey, out.label, out.kind || 'ops', out.subLabel || '');
    } else {
      window.setTimeout(() => {
        spawnRoomFloat(rootEl, roomKey, out.label, out.kind || 'ops', out.subLabel || '');
      }, delay);
    }
  }
}

/** v1.5 Sync interactive room bubble DOM without wiping active floating numbers */
export function syncBubbleDom(rootEl, activeBubble) {
  if (!rootEl) return;
  rootEl.querySelectorAll('.room-bubble').forEach((el) => el.remove());
  if (!activeBubble || !activeBubble.roomKey) return;
  const def =
    ROOM_INTERACTIVE_EVENTS.find((ev) => ev.id === activeBubble.eventId) ||
    ROOM_BUBBLES[activeBubble.type];
  if (!def) return;
  const label = def.bubbleLabel || def.label || 'เหตุการณ์!';
  const slotEl = rootEl.querySelector(`.room-slot[data-room-key="${activeBubble.roomKey}"]`);
  if (!slotEl) return;

  const btn = document.createElement('span');
  btn.className = `room-bubble bubble-${def.id}`;
  btn.setAttribute('role', 'button');
  btn.setAttribute('tabindex', '0');
  btn.dataset.action = 'open-room-event';
  btn.dataset.eventId = def.id;
  btn.dataset.roomKey = activeBubble.roomKey;
  btn.setAttribute('aria-label', label);
  btn.innerHTML = `<span class="room-bubble-ico">${def.icon}</span><span class="room-bubble-txt">${escapeHtml(label)}</span>`;
  slotEl.appendChild(btn);
}
