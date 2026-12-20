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
  RIVAL_ACTIONS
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
  isPaydayWeek
} from './engine.js';
import {
  renderBuildingCrownSvg,
  renderRoomSceneSvg,
  renderEmptySlotSvg,
  renderStreetSceneSvg,
  renderCoffeeSupportBadgeSvg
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

function renderStartScreen(uiState) {
  const { bossName, selectedArchetype, hasSavedGame } = uiState;
  return `
    <div class="start-screen">
      <div class="start-header">
        <h1>ออฟฟิศสายเทาตลกร้าย</h1>
        <p>ปั้นเงินขาวครบ 5,000,000 บาทใน 5 ปี (240 สัปดาห์)</p>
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
    </div>
  `;
}

function renderBuildingStage(state, uiState) {
  const tierDef = BUILDING_TIERS[state.buildingTier];
  const floorOrder = ['F4', 'F3', 'F2', 'F1', 'B1'].filter((f) => tierDef.floors.includes(f));
  const placingDef = uiState.placementRoomType ? ROOMS[uiState.placementRoomType] : null;

  const floorsHtml = floorOrder
    .map((floor) => {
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
            return `
              <button
                type="button"
                class="room-slot zone-${def.zone} ${def.zone === 'ops' && !room.staffId ? 'is-vacant' : ''}"
                data-action="open-room"
                data-room-key="${key}"
              >
                <div class="room-art-wrap">${renderRoomSceneSvg(room)}</div>
                <span class="room-name">${escapeHtml(def.name)}</span>
                <span class="room-meta num">${meta}</span>
              </button>
            `;
          }

          const canPlaceHere = Boolean(placingDef && placingDef.allowedFloors.includes(floor));
          return `
            <button
              type="button"
              class="room-slot is-empty ${canPlaceHere ? 'is-placeable' : ''}"
              data-action="${canPlaceHere ? 'place-room-slot' : 'open-build-for-slot'}"
              data-room-key="${key}"
            >
              <div class="room-art-wrap">${renderEmptySlotSvg(canPlaceHere)}</div>
              <span class="room-name">${canPlaceHere ? 'วางที่นี่' : 'ช่องว่าง'}</span>
              <span class="room-meta">${key}</span>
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
    })
    .join('');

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

      <div class="stage-header-bar">
        <span class="stage-tier-pill num">${escapeHtml(tierDef.name)} · Tier ${state.buildingTier}</span>
        <button type="button" class="btn stage-zoom-btn" data-action="toggle-zoom" aria-label="ซูมตึก">
          ${uiState.zoomOut ? 'ซูม +' : 'ซูม -'}
        </button>
      </div>

      <div class="building-scroll">
        <div class="building-frame tier-${state.buildingTier} ${uiState.zoomOut ? 'zoom-out' : ''}">
          <div class="building-crown-wrap">
            ${renderBuildingCrownSvg(state.buildingTier, state.bossName, state.fanpageSign || '')}
          </div>
          ${floorsHtml}
        </div>
      </div>

      <div class="street-layer ${street.cls}" aria-hidden="true">
        ${street.svg}
        <div class="street-caption">${street.caption}</div>
      </div>
    </main>
  `;
}

function renderStaffModal(state, uiState, unlocked, badges) {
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

    bodyHtml = `
      <div class="section-box">
        <div class="row-between">
          <h3 class="section-title">รายชื่อลูกน้อง</h3>
          <button
            type="button"
            class="btn btn-primary"
            data-action="hire-staff"
            ${state.dirtyCash < ECONOMY.HIRE_COST_BASE ? 'disabled' : ''}
          >
            จ้างใหม่ (${fmtFull(ECONOMY.HIRE_COST_BASE)} เทา)
          </button>
        </div>
        ${
          state.staff.length === 0
            ? '<div class="muted-text">ยังไม่มีลูกน้องในทีม กดจ้างใหม่เพื่อเพิ่มประสิทธิภาพห้องปฏิบัติการ</div>'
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
              <div class="item-card">
                <div class="row-between">
                  <strong>${escapeHtml(m.name)} · Lv.${m.skill}</strong>
                  <span class="tag-pill">${escapeHtml(tDef?.name || m.trait)}</span>
                </div>
                <div class="muted-text">${escapeHtml(tDef?.desc || '')} · ห้อง: ${m.roomKey || 'ว่าง'} · เงินเดือน ${fmtFull(m.salary)}</div>
                <div class="num">
                  <div class="row-between">
                    <span>ความภักดี (Loyalty)</span>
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
                        <div class="muted-text">ถ้าเป็นหนอนจริง: Heat -15 | ถ้าจับผิดคน: ขวัญทีม -20</div>
                        <button
                          type="button"
                          class="btn btn-amber btn-block"
                          data-action="confirm-fire-staff"
                          data-staff-id="${m.id}"
                          data-hush="1"
                          ${state.dirtyCash < hushCost ? 'disabled' : ''}
                        >
                          จ่ายค่าปิดปาก (${fmtFull(hushCost)} เทา) — ปลอดภัย
                        </button>
                        <button
                          type="button"
                          class="btn btn-danger btn-block"
                          data-action="confirm-fire-staff"
                          data-staff-id="${m.id}"
                          data-hush="0"
                        >
                          ไล่ออกไม่จ่าย (เสี่ยงโดนแฉ +10 Heat)
                        </button>
                        <button type="button" class="btn btn-block" data-action="cancel-fire-staff">
                          ยกเลิก
                        </button>
                      </div>`
                    : `<div class="btn-row">
                        ${
                          !m.roomKey && emptyOps.length > 0
                            ? `<button type="button" class="btn btn-primary" data-action="assign-staff" data-staff-id="${m.id}" data-room-key="${emptyOps[0][0]}">
                                ส่งเข้า ${emptyOps[0][0]}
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
      <div class="section-box">
        <h3 class="section-title">คลังทรัพยากร & ตลาดมืด (Tier 2+)</h3>
        <div class="muted-text">ถ้าซิม รายชื่อ หรือบัญชีม้าหมด ห้องปฏิบัติการจะหยุดทำงานทันที</div>
        ${resItems
          .map(
            (item) => `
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
              ${state.dirtyCash < item.pack.cost ? 'disabled' : ''}
            >
              ซื้อตลาดมืด: ${escapeHtml(item.pack.name)} (${fmtFull(item.pack.cost)} เทา)
            </button>
          </div>
        `
          )
          .join('')}
      </div>
    `;
  } else {
    // Anti-Softlock rescue tab
    const canLoan = state.debt + ECONOMY.LOAN_AMOUNT <= ECONOMY.MAX_DEBT;
    const roomEntries = Object.entries(state.rooms);

    bodyHtml = `
      <div class="section-box num">
        <h3 class="section-title">กู้นอกระบบ (Anti-Softlock)</h3>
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
                        <strong>${escapeHtml(def.name)} (${k})</strong>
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
          <button type="button" class="btn" data-action="close-modal">ปิด</button>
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
  let activeTab = uiState.scriptsTab || 'scripts';
  if (activeTab === 'connections' && !unlocked.connections) activeTab = 'scripts';
  if (activeTab === 'rivals' && !unlocked.rivals) activeTab = 'scripts';

  const tabsHtml =
    unlocked.connections || unlocked.rivals
      ? `<div class="modal-tabs" role="tablist">
          <button type="button" class="tab-btn ${activeTab === 'scripts' ? 'is-active' : ''}" data-action="set-scripts-tab" data-tab="scripts">
            ${unlocked.rdLab ? 'สคริปต์/R&D' : 'สคริปต์'}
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
    const basicScripts = Object.values(SCRIPTS).filter((s) => !s.isCrafted);
    const craftedScripts = Object.values(SCRIPTS).filter((s) => s.isCrafted);

    bodyHtml = `
      <div class="section-box">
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
        <h3 class="section-title">สคริปต์ & ความสดใหม่ (Freshness)</h3>
        ${basicScripts
          .map((sc) => {
            const owned = state.scripts[sc.id];
            if (owned?.unlocked) {
              const fresh = Math.round(owned.freshness);
              const barCls = fresh < 30 ? 'is-danger' : fresh < 60 ? 'is-warn' : '';
              return `
                <div class="item-card num">
                  <div class="row-between">
                    <strong>${escapeHtml(sc.name)}</strong>
                    <span class="tag-pill ${fresh < 30 ? 'is-danger' : 'is-ok'}">สดใหม่ ${fresh}%</span>
                  </div>
                  <div class="meter-track"><div class="meter-fill ${barCls}" style="width: ${fresh}%;"></div></div>
                  <div class="muted-text">รายได้ x${sc.incomeMult} · Heat x${sc.heatMult}${fresh < 30 ? ' · มุกเก่าแล้ว! สลับสคริปต์พักไว้' : ''}</div>
                </div>
              `;
            }
            return `
              <div class="item-card num">
                <div class="row-between">
                  <strong>${escapeHtml(sc.name)}</strong>
                  <span>${fmtFull(sc.unlockCost)} เทา</span>
                </div>
                <div class="muted-text">รายได้ x${sc.incomeMult} · Heat x${sc.heatMult}</div>
                <button
                  type="button"
                  class="btn btn-primary btn-block"
                  data-action="unlock-script"
                  data-script-id="${sc.id}"
                  ${state.dirtyCash < sc.unlockCost ? 'disabled' : ''}
                >
                  ปลดล็อกสคริปต์ (${fmtFull(sc.unlockCost)} เทา)
                </button>
              </div>
            `;
          })
          .join('')}
      </div>

      ${
        unlocked.rdLab
          ? `<div class="section-box">
              <div class="row-between">
                <h3 class="section-title">ห้อง R&D ผสมสคริปต์ใหม่</h3>
                <span class="tag-pill ${hasRdLab ? 'is-ok' : 'is-warn'}">${hasRdLab ? 'มีห้อง R&D' : 'ยังไม่มีห้อง R&D'}</span>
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
                          <strong>${escapeHtml(sc.name)} (R&D)</strong>
                          <span class="tag-pill ${fresh < 30 ? 'is-danger' : 'is-ok'}">สดใหม่ ${fresh}%</span>
                        </div>
                        <div class="meter-track"><div class="meter-fill ${barCls}" style="width: ${fresh}%;"></div></div>
                        <div class="muted-text">รายได้ x${sc.incomeMult} · Heat x${sc.heatMult}</div>
                      </div>
                    `;
                  }

                  const reqParts = [];
                  let prereqOk = hasRdLab;
                  if (!hasRdLab) reqParts.push('ห้อง R&D (B1)');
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

                  return `
                    <div class="item-card num">
                      <div class="row-between">
                        <strong>${escapeHtml(sc.name)}</strong>
                        <span>${fmtFull(sc.craftCost)} เทา</span>
                      </div>
                      <div class="muted-text">รายได้ x${sc.incomeMult} · Heat x${sc.heatMult}${reqParts.length ? ` · ขาด: ${reqParts.join(', ')}` : ' · เงื่อนไขครบ!'}</div>
                      <button
                        type="button"
                        class="btn btn-amber btn-block"
                        data-action="craft-script"
                        data-script-id="${sc.id}"
                        ${!prereqOk || state.rdQueue || state.dirtyCash < sc.craftCost ? 'disabled' : ''}
                      >
                        ผสมสคริปต์ใน R&D (2 สัปดาห์)
                      </button>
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
      <div class="section-box">
        <h3 class="section-title">สายสัมพันธ์ใต้ดิน (Connections)</h3>
        ${Object.values(CONNECTIONS)
          .map((c) => {
            const owned = Boolean(state.connections[c.id]);
            const lockedByTier = !unlocked.fullConnections && !owned;
            return `
              <div class="item-card num">
                <div class="row-between">
                  <strong>${escapeHtml(c.name)}</strong>
                  <span class="tag-pill ${owned ? 'is-ok' : ''}">${owned ? 'ประจำการ' : `${fmtFull(c.cost)} เทา`}</span>
                </div>
                <div class="muted-text">${escapeHtml(c.desc)}</div>
                ${
                  owned && c.id === 'copInformant'
                    ? `<div class="status-msg">${
                        state.raidAlertWeeks > 0
                          ? `เตือนด่วน! ตำรวจจะบุกในอีก ${state.raidAlertWeeks} สัปดาห์`
                          : 'สายข่าวเฝ้าระวังอยู่ จะแจ้งเตือนบน HUD ล่วงหน้า 2 สัปดาห์เมื่อ Heat แตะ 100%'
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
                        ${lockedByTier || state.dirtyCash < c.cost ? 'disabled' : ''}
                      >
                        ${lockedByTier ? 'ปลดล็อกที่ Tier 3 (ปี 3)' : `จ้างสายสัมพันธ์ (${fmtFull(c.cost)} เทา)`}
                      </button>`
                    : c.id === 'pageAdmin'
                    ? `<button
                        type="button"
                        class="btn btn-amber btn-block"
                        data-action="page-admin-spin"
                        ${(state.pageAdminCooldown || 0) > 0 || state.dirtyCash < ECONOMY.PAGE_ADMIN_SPIN_COST ? 'disabled' : ''}
                      >
                        ${
                          (state.pageAdminCooldown || 0) > 0
                            ? `ปั่นข่าวกลบกระแส (คูลดาวน์ ${state.pageAdminCooldown} สัปดาห์)`
                            : `ปั่นข่าวลด Heat -15 (${fmtFull(ECONOMY.PAGE_ADMIN_SPIN_COST)} เทา)`
                        }
                      </button>`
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
      <div class="section-box">
        <h3 class="section-title">แก๊งคู่แข่ง (Rivals · Tier 3)</h3>
        <div class="muted-text">ถ้าความแค้นคู่แข่งแตะ 80%+ จะแอบปล่อยข่าวป่วนให้ Heat เราพุ่ง</div>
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
                            const disabled =
                              state.dirtyCash < act.cost ||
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
                                ${escapeHtml(act.name)} (${fmtCompact(act.cost)})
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
          <h2>${unlocked.rivals ? 'สคริปต์ · สายสัมพันธ์ · คู่แข่ง' : unlocked.rdLab ? 'สคริปต์ & ห้อง R&D' : 'สคริปต์ & เร่งยอด'}</h2>
          <button type="button" class="btn" data-action="close-modal">ปิด</button>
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

function renderModal(state, uiState, unlocked, badges) {
  const closeHeader = (title) => `
    <div class="modal-header">
      <h2>${escapeHtml(title)}</h2>
      <button type="button" class="btn" data-action="close-modal">ปิด</button>
    </div>
  `;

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
        title: 'Ending A: ตำนานสายเทา (เกษียณสำเร็จ)',
        desc: 'คุณปั้นเงินขาวครบ 5,000,000 บาทและล้างมือในอ่างทองคำได้ก่อนตำรวจจะสาวถึงตัว!'
      },
      C_LEGIT: {
        title: 'Ending C: กลับใจเป็นนักธุรกิจสุจริต',
        desc: 'ร้านบังหน้าชั้น F1 ดันขายดีจนรายได้สุจริตแซงเงินฟอก คุณกลายเป็นเจ้าของแฟรนไชส์ซักรีด-ชานมตัวจริง!'
      },
      B_ARRESTED: {
        title: 'Ending B: กินข้าวแดง (จบเกม)',
        desc: 'แผนสะดุดก่อนถึงฝั่งฝัน เกจตำรวจทะลุหรือเวลา 5 ปีหมดลงโดยเงินขาวยังไม่ถึง 5,000,000 บาท'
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
              <div class="row-between"><span>เงินขาวสุดท้าย</span><strong>${fmtFull(state.cleanCash)} บาท</strong></div>
              <div class="row-between"><span>เงินขาวจากหน้าร้าน</span><strong>${fmtFull(state.stats.totalCleanFromFront)} บาท</strong></div>
              <div class="row-between"><span>เงินขาวจากการฟอก</span><strong>${fmtFull(state.stats.totalCleanFromScam)} บาท</strong></div>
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

      return `
        <div class="modal-backdrop">
          <div class="modal-card">
            <div class="modal-header" style="background: var(--neon-red);">
              <h2>${escapeHtml(ev.title)}</h2>
            </div>
            <div class="modal-body">
              <p style="margin:0;">${escapeHtml(ev.text)}</p>
              <div class="section-box num">
                <div class="row-between"><span>เงินเทาที่มี</span><strong>${fmtFull(state.dirtyCash)} บาท</strong></div>
                <div class="row-between"><span>หนี้นอกระบบ</span><strong>${fmtFull(state.debt)} / ${fmtFull(ECONOMY.MAX_DEBT)}</strong></div>
              </div>
              <button type="button" class="btn btn-amber btn-block" data-action="resolve-raid" data-choice="bribe" ${state.dirtyCash < bribeCost ? 'disabled' : ''}>
                จ่ายส่วย (${fmtFull(bribeCost)} เทา → Heat 50%)
              </button>
              <button type="button" class="btn btn-primary btn-block" data-action="resolve-raid" data-choice="relocate" ${state.dirtyCash < relocCost ? 'disabled' : ''}>
                ทุบหม้อข้าวย้ายฐานหนี (${fmtFull(relocCost)} เทา → Heat 15%)
              </button>
              ${
                canLoan && state.dirtyCash < Math.min(bribeCost, relocCost)
                  ? `<button type="button" class="btn btn-block" data-action="take-loan">
                      กู้นอกระบบด่วน (+30,000 เงินเทา / ดอก 10%)
                    </button>`
                  : ''
              }
              ${
                firstRoom && state.dirtyCash < Math.min(bribeCost, relocCost)
                  ? `<button type="button" class="btn btn-block" data-action="demolish-room" data-room-key="${firstRoom[0]}">
                      ยุบห้อง ${escapeHtml(ROOMS[firstRoom[1].type].name)} หาเงินด่วน (+${fmtFull(firstRefund)} เทา)
                    </button>`
                  : ''
              }
              <button type="button" class="btn btn-danger btn-block" data-action="resolve-raid" data-choice="surrender">
                ยอมจำนน (จบเกม Ending B)
              </button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          <div class="modal-header">
            <h2>${escapeHtml(ev.title)}</h2>
          </div>
          <div class="modal-body">
            <p style="margin:0;">${escapeHtml(ev.text)}</p>
            ${(ev.choices || [])
              .map(
                (c, i) => `
              <button type="button" class="btn btn-block" data-action="resolve-event" data-choice-index="${i}">
                ${escapeHtml(c.label)}
              </button>
            `
              )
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

  if (uiState.modal === 'build') {
    const nextTier = BUILDING_TIERS[state.buildingTier + 1];
    const tier3LockedByYear = nextTier?.tier === 3 && state.week < 97;
    const relocCost = getEffectiveRelocateCost(state);
    const roomsList = Object.values(ROOMS).filter((r) => r.minTier <= state.buildingTier);

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader('สร้างห้อง · อัปเกรด · ย้ายฐาน')}
          <div class="modal-body">
            ${
              uiState.statusMsg
                ? `<div class="status-msg ${uiState.statusError ? 'is-error' : ''}">${escapeHtml(uiState.statusMsg)}</div>`
                : ''
            }
            ${
              nextTier
                ? `<div class="section-box num">
                    <h3 class="section-title">ย้ายขึ้นตึกใหม่ → ${escapeHtml(nextTier.name)} (Tier ${nextTier.tier})</h3>
                    <div>ใช้เงินขาว ${fmtFull(nextTier.upgradeCleanCost)} บาท ${tier3LockedByYear ? '· ปลดล็อกปีที่ 3 (สัปดาห์ 97)' : ''}</div>
                    <div class="muted-text">${
                      nextTier.tier === 2
                        ? 'ปลดล็อกชั้น B1 + F3, คลังทรัพยากร, ห้อง R&D และระบบหนอนบ่อนไส้'
                        : 'ปลดล็อกชั้น F4, ห้องบอต AI, สายสัมพันธ์ และแก๊งคู่แข่ง'
                    }</div>
                    <button
                      type="button"
                      class="btn btn-amber btn-block"
                      data-action="upgrade-building"
                      ${state.cleanCash < nextTier.upgradeCleanCost || tier3LockedByYear ? 'disabled' : ''}
                    >
                      ย้ายขึ้น Tier ${nextTier.tier} (${fmtFull(nextTier.upgradeCleanCost)} ขาว)
                    </button>
                  </div>`
                : '<div class="section-box"><strong>อัปเกรดตึกสูงสุด (Tier 3) แล้ว</strong></div>'
            }

            <div class="section-box num">
              <div class="row-between">
                <h3 class="section-title">ทุบหม้อข้าวย้ายฐานหนีตำรวจ</h3>
                <span class="tag-pill ${state.heat >= 80 ? 'is-danger' : ''}">Heat ${Math.round(state.heat)}%</span>
              </div>
              <div class="muted-text">รีเซ็ต Heat เหลือ 15% ทันที (ขวัญทีม -8)${state.connections.relocator ? ' · ลด 30% จากนายหน้า!' : ''}</div>
              <button
                type="button"
                class="btn btn-danger btn-block"
                data-action="relocate-base"
                ${state.dirtyCash < relocCost ? 'disabled' : ''}
              >
                ทุบหม้อข้าวย้ายฐาน (${fmtFull(relocCost)} เทา → Heat 15%)
              </button>
            </div>

            <div class="section-box">
              <h3 class="section-title">เลือกห้องที่จะสร้าง (ใช้เงินเทา)</h3>
              ${roomsList
                .map((r) => {
                  const cost = getEffectiveRoomCost(state, r.id);
                  const detail =
                    r.zone === 'front'
                      ? `ชั้น F1 | ฟอก ${fmtCompact(r.cleanCap)} | สุจริต ${fmtCompact(r.legitIncome)}`
                      : r.zone === 'ops'
                      ? `ชั้น F2-F4 | ฐาน ${fmtCompact(r.baseIncome)} | Heat +${r.baseHeat}`
                      : `ชั้น B1 | สนับสนุน`;
                  return `
                    <div class="item-card">
                      <div class="row-between">
                        <strong>${escapeHtml(r.name)}</strong>
                        <span class="num">${fmtFull(cost)} เทา</span>
                      </div>
                      <div class="muted-text">${detail}</div>
                      <button
                        type="button"
                        class="btn btn-primary btn-block"
                        data-action="start-placement"
                        data-room-type="${r.id}"
                        ${state.dirtyCash < cost ? 'disabled' : ''}
                      >
                        เลือกช่องวางห้องนี้
                      </button>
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
    const key = uiState.selectedRoomKey;
    const room = state.rooms[key];
    if (!room) return '';
    const def = ROOMS[room.type];
    const upCost = Math.round(
      getEffectiveRoomCost(state, room.type) * (ECONOMY.UPGRADE_COST_MULTS[room.level] || 2)
    );
    const refund = Math.round(getEffectiveRoomCost(state, room.type) * ECONOMY.DEMOLISH_REFUND_RATE);

    let zoneControls = '';
    if (def.zone === 'front') {
      const cap = getRoomCleanCap(state, key);
      const legit = getRoomLegitIncome(state, key);
      zoneControls = `
        <div class="section-box num">
          <div class="row-between"><span>รายได้สุจริต/สัปดาห์</span><strong>${fmtFull(legit)} ขาว</strong></div>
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
            ${cd > 0 ? `เผาหลักฐานฉุกเฉิน (คูลดาวน์ ${cd} สัปดาห์)` : 'เผาหลักฐานฉุกเฉิน (ลด Heat -12)'}
          </button>
        </div>
      `;
    }

    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader(`${def.name} (${key} · Lv.${room.level})`)}
          <div class="modal-body">
            ${zoneControls}
            <div class="btn-row">
              <button
                type="button"
                class="btn btn-primary"
                data-action="upgrade-room"
                data-room-key="${key}"
                ${room.level >= ECONOMY.MAX_ROOM_LEVEL || state.dirtyCash < upCost ? 'disabled' : ''}
              >
                ${room.level >= ECONOMY.MAX_ROOM_LEVEL ? 'เลเวลเต็มแล้ว' : `อัปเกรด (${fmtFull(upCost)} เทา)`}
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
    return `
      <div class="modal-backdrop">
        <div class="modal-card">
          ${closeHeader('ทำเนียบบอส')}
          <div class="modal-body num">
            <div class="section-box">
              <div class="row-between"><span>เงินเทาสะสม</span><strong>${fmtFull(state.stats.totalDirtyEarned)} บาท</strong></div>
              <div class="row-between"><span>เงินขาวจากหน้าร้าน</span><strong>${fmtFull(state.stats.totalCleanFromFront)} บาท</strong></div>
              <div class="row-between"><span>เงินขาวจากการฟอก</span><strong>${fmtFull(state.stats.totalCleanFromScam)} บาท</strong></div>
              <div class="row-between"><span>จับหนอนสำเร็จ</span><strong>${state.stats.snitchesCaught} คน</strong></div>
              <div class="row-between"><span>ย้ายฐานหนี</span><strong>${state.stats.relocations} ครั้ง</strong></div>
            </div>
            <div class="section-box">
              <h3 class="section-title">ฉากจบที่ปลดล็อก</h3>
              <div>${state.codex.endingsUnlocked.length ? state.codex.endingsUnlocked.join(', ') : 'ยังไม่มี'}</div>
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
              <h3 class="section-title">ระบบเสียง (Web Audio)</h3>
              <div class="btn-row">
                <button type="button" class="btn ${audio.sfx ? 'btn-primary' : ''}" data-action="toggle-sfx">
                  SFX: ${audio.sfx ? 'เปิด' : 'ปิด'}
                </button>
                <button type="button" class="btn ${audio.bgm ? 'btn-primary' : ''}" data-action="toggle-bgm">
                  BGM: ${audio.bgm ? 'เปิด' : 'ปิด'}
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
              <ul class="guide-list">
                <li><strong>เงินเทา → เงินขาว:</strong> ห้องชั้น F2–F4 หาเงินเทา แล้วฟอกผ่านร้านชั้น F1 เป็นเงินขาวให้ครบ 5,000,000 บาทใน 5 ปี (240 สัปดาห์)</li>
                <li><strong>เกจ Heat:</strong> ฟอกเกินเพดานร้านหรือใช้มุกแรง Heat จะพุ่ง ถ้าแตะ 100% ตำรวจจะบุกทันที (จ้างสายข่าวเตือนล่วงหน้าได้ 2 สัปดาห์)</li>
                <li><strong>สัปดาห์ที่ 4 (Payday):</strong> วันจ่ายค่าเช่า/เงินเดือน/ดอกเบี้ย และเปิดโหมดเร่งยอด x2 ได้เฉพาะสัปดาห์นี้</li>
                <li><strong>ย้ายฐาน & ทางรอด:</strong> ถ้าช็อตให้กู้นอกระบบ, ยุบห้องคืนทุน 50% หรือทุบหม้อข้าวย้ายฐานรีเซ็ต Heat เหลือ 15%</li>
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
              <h3 class="section-title">รหัสย้ายเครื่อง (Export / Import)</h3>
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
    ? `สายข่าวเตือน! ตำรวจจะลงในอีก ${state.raidAlertWeeks} สัปดาห์ รีบลด Heat หรือย้ายฐานด่วน!`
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
  const scriptsNavLabel = unlocked.rivals || unlocked.connections ? 'สคริปต์/สาย' : unlocked.rdLab ? 'สคริปต์/R&D' : 'สคริปต์';

  root.innerHTML = `
    <header class="top-hud">
      <div class="hud-row-1">
        <div class="wallet-box wallet-clean num">
          <span class="wallet-label">ขาว / 5M</span>
          <span class="wallet-val">${fmtCompact(state.cleanCash)}</span>
        </div>
        <div class="wallet-box wallet-dirty num">
          <span class="wallet-label">เงินเทา</span>
          <span class="wallet-val">${fmtCompact(state.dirtyCash)}</span>
        </div>
        <button type="button" class="btn hud-icon-btn" data-action="open-modal" data-modal="codex">ทำเนียบ</button>
        <button type="button" class="btn hud-icon-btn" data-action="open-modal" data-modal="settings">ตั้งค่า</button>
      </div>

      <div class="hud-row-2">
        <div class="heat-wrap">
          <div class="heat-header num">
            <span>Heat${state.raidAlertWeeks > 0 ? ` (เตือน ${state.raidAlertWeeks}ส.)` : state.connections.copInformant ? ' (มีสาย)' : ''}</span>
            <span>${heatPct}%</span>
          </div>
          <div class="heat-bar-track">
            <div class="heat-bar-fill ${heatCls}" style="width: ${heatPct}%;"></div>
          </div>
        </div>
        <div class="hud-chip num">ปี${cal.year} ด.${cal.month} ส.${cal.weekOfMonth}</div>
        <div class="hud-chip num">ขวัญ ${Math.round(state.morale)}%</div>
      </div>

      <div class="news-ticker" role="status">
        <span class="news-tag">ข่าว</span>
        <span class="news-text">${escapeHtml(newsText)}</span>
      </div>
    </header>

    ${renderBuildingStage(state, uiState)}

    <nav class="bottom-bar" aria-label="เมนูหลัก">
      <button type="button" class="btn nav-btn" data-action="open-modal" data-modal="build">
        <span>สร้าง/อัปห้อง</span>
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
      <button type="button" class="btn nav-btn speed-btn ${speedBtnCls}" data-action="cycle-speed">
        <span id="speed-label">${getSpeedLabel(timeSnap)}</span>
        <span class="speed-progress-track">
          <span class="speed-progress-fill" id="speed-progress-fill" style="width: ${Math.round(timeSnap.progress * 100)}%;"></span>
        </span>
      </button>
    </nav>

    ${renderModal(state, uiState, unlocked, badges)}
  `;
}
