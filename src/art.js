/**
 * Shady Office Tycoon — Phase 4 SVG+ Art & Visual Telemetry
 * Flat Orthographic Front View · Paper-Cut Newsprint + Dim Shophouse Neon
 * Zero heavy SVG filters (feGaussianBlur / feTurbulence omitted for 60fps low-end mobile).
 * Pure string-returning functions (safe to import in node --test).
 */

function esc(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Building Roof / Crown SVG+ for Tier 1, 2, 3
 * Includes reserved Fanpage Neon Signboard slot for Phase 5 promo code system.
 */
export function renderBuildingCrownSvg(tier, bossName = 'บอสใหญ่', fanpageSignText = '', fanpageUnlocked = false) {
  const t = Number(tier) || 1;
  const isUnlocked = Boolean(fanpageUnlocked || (fanpageSignText && String(fanpageSignText).trim()));
  const signText = fanpageSignText || (isUnlocked ? '★ BOTHKLON FANCLUB ★' : 'ป้ายไฟแฟนเพจ · รอเปิดรับโค้ด');
  const signLen = [...String(signText)].length;
  const signFontSize = signLen > 30 ? '8' : signLen > 24 ? '9.5' : '10.5';
  const safeBoss = esc(bossName);
  const safeSign = esc(signText);

  if (t === 1) {
    // Tier 1: Old Shophouse (ตึกแถวเก่า) — water tank, crooked antenna, rusty AC, striped awning trim
    const signBg = isUnlocked ? '#1F3A36' : '#322E2B';
    const signBorder = isUnlocked ? '#FFE066' : '#D98E2B';
    const signTextColor = isUnlocked ? '#FFF4C2' : '#F8F3E6';
    return `
      <svg class="crown-svg tier-1" viewBox="0 0 360 66" width="100%" height="66" aria-hidden="true">
        <!-- Sky strip -->
        <rect x="0" y="0" width="360" height="66" fill="#CFC4AE"/>
        <!-- Crooked TV Antenna -->
        <g stroke="#221F1D" stroke-width="2" stroke-linecap="round">
          <line x1="42" y1="36" x2="36" y2="8"/>
          <line x1="22" y1="14" x2="52" y2="10"/>
          <line x1="27" y1="21" x2="47" y2="18"/>
        </g>
        <!-- Tin Water Tank (paper-cut with solid shadow) -->
        <rect x="64" y="15" width="30" height="23" rx="3" fill="#221F1D"/>
        <rect x="62" y="13" width="30" height="23" rx="3" fill="#9E978B" stroke="#221F1D" stroke-width="2"/>
        <line x1="62" y1="20" x2="92" y2="20" stroke="#221F1D" stroke-width="1.5"/>
        <line x1="62" y1="28" x2="92" y2="28" stroke="#221F1D" stroke-width="1.5"/>
        <!-- AC Condenser -->
        <rect x="312" y="21" width="32" height="17" fill="#221F1D"/>
        <rect x="310" y="19" width="32" height="17" fill="#D8CBB3" stroke="#221F1D" stroke-width="2"/>
        <circle cx="322" cy="27.5" r="5" fill="#5C554E" stroke="#221F1D" stroke-width="1.5"/>
        <line x1="331" y1="23" x2="338" y2="23" stroke="#221F1D" stroke-width="1.5"/>
        <line x1="331" y1="27" x2="338" y2="27" stroke="#221F1D" stroke-width="1.5"/>
        <line x1="331" y1="31" x2="338" y2="31" stroke="#221F1D" stroke-width="1.5"/>

        <!-- Reserved Fanpage Signboard Frame (Phase 5 unlocked marquee) -->
        <g data-slot="fanpage-signboard" data-unlocked="${isUnlocked ? 'true' : 'false'}">
          <line x1="126" y1="38" x2="126" y2="30" stroke="#221F1D" stroke-width="2"/>
          <line x1="274" y1="38" x2="274" y2="30" stroke="#221F1D" stroke-width="2"/>
          <rect x="104" y="8" width="194" height="24" rx="4" fill="#221F1D"/>
          <rect x="102" y="6" width="194" height="24" rx="4" fill="${signBg}" stroke="${signBorder}" stroke-width="${isUnlocked ? '2.5' : '2'}"/>
          ${isUnlocked ? `<rect x="106" y="9.5" width="186" height="17" rx="2.5" fill="none" stroke="#2A9D8F" stroke-width="1.2" stroke-dasharray="6 3"/>` : ''}
          <circle class="${isUnlocked ? 'sign-bulb-a' : ''}" cx="111" cy="18" r="${isUnlocked ? '3' : '2.5'}" fill="${isUnlocked ? '#FFE066' : '#D98E2B'}"/>
          <circle class="${isUnlocked ? 'sign-bulb-b' : ''}" cx="287" cy="18" r="${isUnlocked ? '3' : '2.5'}" fill="${isUnlocked ? '#5EEAD4' : '#2A9D8F'}"/>
          <text x="199" y="21.5" text-anchor="middle" fill="${signTextColor}" font-size="${signFontSize}" font-weight="700">${safeSign}</text>
        </g>

        <!-- Shophouse Concrete Roof Slab -->
        <rect x="4" y="36" width="352" height="28" rx="3" fill="#544E47" stroke="#221F1D" stroke-width="2"/>
        <rect x="8" y="40" width="344" height="20" fill="#3D3833"/>
        <!-- Awning Stripes -->
        <rect x="10" y="56" width="340" height="6" fill="#C84637"/>
        <rect x="30" y="56" width="22" height="6" fill="#EFE8D8"/>
        <rect x="74" y="56" width="22" height="6" fill="#EFE8D8"/>
        <rect x="118" y="56" width="22" height="6" fill="#EFE8D8"/>
        <rect x="162" y="56" width="22" height="6" fill="#EFE8D8"/>
        <rect x="206" y="56" width="22" height="6" fill="#EFE8D8"/>
        <rect x="250" y="56" width="22" height="6" fill="#EFE8D8"/>
        <rect x="294" y="56" width="22" height="6" fill="#EFE8D8"/>
        <text x="18" y="52" fill="#F8F3E6" font-size="12" font-weight="700">ตึกแถวเก่า (Tier 1)</text>
        <text x="342" y="52" text-anchor="end" fill="#E8C684" font-size="12" font-weight="700">${safeBoss}</text>
      </svg>
    `;
  }

  if (t === 2) {
    // Tier 2: Suburban Office (ออฟฟิศชานเมือง) — satellite dish, HVAC unit, teal trim signboard
    const signBg = isUnlocked ? '#1A3A3A' : '#23373B';
    const signBorder = isUnlocked ? '#FFE066' : '#2A9D8F';
    const signTextColor = isUnlocked ? '#FFF4C2' : '#F8F3E6';
    return `
      <svg class="crown-svg tier-2" viewBox="0 0 360 66" width="100%" height="66" aria-hidden="true">
        <rect x="0" y="0" width="360" height="66" fill="#C5BEAE"/>
        <!-- Satellite Dish -->
        <g>
          <line x1="40" y1="36" x2="40" y2="24" stroke="#221F1D" stroke-width="2.5"/>
          <path d="M26 16 Q40 28 54 12 Z" fill="#EFE8D8" stroke="#221F1D" stroke-width="2"/>
          <line x1="40" y1="19" x2="48" y2="11" stroke="#221F1D" stroke-width="1.5"/>
          <circle cx="49" cy="10" r="2.2" fill="#C84637"/>
        </g>
        <!-- HVAC Roof Box -->
        <rect x="304" y="16" width="40" height="22" fill="#221F1D"/>
        <rect x="302" y="14" width="40" height="22" fill="#8C9996" stroke="#221F1D" stroke-width="2"/>
        <line x1="308" y1="20" x2="336" y2="20" stroke="#221F1D" stroke-width="1.5"/>
        <line x1="308" y1="25" x2="336" y2="25" stroke="#221F1D" stroke-width="1.5"/>
        <line x1="308" y1="30" x2="336" y2="30" stroke="#221F1D" stroke-width="1.5"/>

        <!-- Reserved Fanpage Signboard Frame (Phase 5 unlocked marquee) -->
        <g data-slot="fanpage-signboard" data-unlocked="${isUnlocked ? 'true' : 'false'}">
          <rect x="86" y="7" width="196" height="25" rx="4" fill="#221F1D"/>
          <rect x="84" y="5" width="196" height="25" rx="4" fill="${signBg}" stroke="${signBorder}" stroke-width="${isUnlocked ? '2.5' : '2'}"/>
          <rect class="${isUnlocked ? 'sign-bulb-a' : ''}" x="90" y="10" width="6" height="15" rx="2" fill="${isUnlocked ? '#FFE066' : '#2A9D8F'}"/>
          <rect class="${isUnlocked ? 'sign-bulb-b' : ''}" x="268" y="10" width="6" height="15" rx="2" fill="${isUnlocked ? '#5EEAD4' : '#D98E2B'}"/>
          <text x="182" y="21" text-anchor="middle" fill="${signTextColor}" font-size="${signFontSize}" font-weight="700">${safeSign}</text>
        </g>

        <!-- Suburban Office Fascia -->
        <rect x="4" y="34" width="352" height="30" rx="3" fill="#2E3B3E" stroke="#221F1D" stroke-width="2"/>
        <rect x="4" y="34" width="352" height="6" fill="#2A9D8F"/>
        <text x="16" y="54" fill="#F8F3E6" font-size="12" font-weight="700">ออฟฟิศชานเมือง (Tier 2)</text>
        <text x="344" y="54" text-anchor="end" fill="#9BD7CE" font-size="12" font-weight="700">${safeBoss}</text>
      </svg>
    `;
  }

  // Tier 3: Border Luxury Tower (ตึกหรูชายแดน) — stepped crown, warning beacon, CCTV, gold-trimmed signboard
  const signBg3 = isUnlocked ? '#2E1F38' : '#251F2B';
  const signBorder3 = isUnlocked ? '#FFE066' : '#D98E2B';
  const signTextColor3 = isUnlocked ? '#FFF4C2' : '#FDEAC4';
  return `
    <svg class="crown-svg tier-3" viewBox="0 0 360 70" width="100%" height="70" aria-hidden="true">
      <rect x="0" y="0" width="360" height="70" fill="#B9B2A6"/>
      <!-- Left & Right Signal Spires -->
      <line x1="28" y1="36" x2="28" y2="8" stroke="#221F1D" stroke-width="2.5"/>
      <circle cx="28" cy="7" r="3.5" fill="#C84637" stroke="#221F1D" stroke-width="1.5"/>
      <line x1="332" y1="36" x2="332" y2="8" stroke="#221F1D" stroke-width="2.5"/>
      <circle cx="332" cy="7" r="3.5" fill="#C84637" stroke="#221F1D" stroke-width="1.5"/>

      <!-- Stepped Art-Deco Parapet -->
      <polygon points="48,38 66,18 294,18 312,38" fill="#3D3443" stroke="#221F1D" stroke-width="2"/>

      <!-- Reserved Fanpage Signboard Frame (Phase 5 unlocked marquee) -->
      <g data-slot="fanpage-signboard" data-unlocked="${isUnlocked ? 'true' : 'false'}">
        <rect x="78" y="8" width="208" height="25" rx="4" fill="#221F1D"/>
        <rect x="76" y="6" width="208" height="25" rx="4" fill="${signBg3}" stroke="${signBorder3}" stroke-width="${isUnlocked ? '2.8' : '2.5'}"/>
        ${isUnlocked ? `<rect x="81" y="10" width="198" height="17" rx="2.5" fill="none" stroke="#C4933F" stroke-width="1.2" stroke-dasharray="8 4"/>` : ''}
        <circle class="${isUnlocked ? 'sign-bulb-a' : ''}" cx="86" cy="18.5" r="${isUnlocked ? '3.4' : '3'}" fill="${isUnlocked ? '#FFE066' : '#D98E2B'}"/>
        <circle class="${isUnlocked ? 'sign-bulb-b' : ''}" cx="274" cy="18.5" r="${isUnlocked ? '3.4' : '3'}" fill="${isUnlocked ? '#FFE066' : '#D98E2B'}"/>
        <text x="180" y="22" text-anchor="middle" fill="${signTextColor3}" font-size="${signFontSize}" font-weight="700">${safeSign}</text>
      </g>

      <!-- Luxury Tower Header Slab -->
      <rect x="4" y="36" width="352" height="32" rx="3" fill="#28222D" stroke="#221F1D" stroke-width="2"/>
      <rect x="6" y="38" width="348" height="5" fill="#D98E2B"/>
      <rect x="6" y="61" width="348" height="4" fill="#6D597A"/>
      <text x="16" y="55" fill="#F8F3E6" font-size="12" font-weight="700">ตึกหรูชายแดน (Tier 3)</text>
      <text x="344" y="55" text-anchor="end" fill="#F2C879" font-size="12" font-weight="700">${safeBoss}</text>
    </svg>
  `;
}

/**
 * Distinct paper-cut character silhouette (no generic clone oval/dot face)
 */
function renderWorkerSvg(x, y, accent = '#2A9D8F', active = true) {
  if (!active) return '';
  return `
    <g transform="translate(${x}, ${y})">
      <!-- Layered paper shadow -->
      <rect x="2" y="13" width="16" height="14" rx="3" fill="#221F1D" opacity="0.25"/>
      <!-- Torso / Collar -->
      <path d="M1 26 L3 14 L15 14 L17 26 Z" fill="${accent}" stroke="#221F1D" stroke-width="1.5"/>
      <polygon points="7,14 9,19 11,14" fill="#F8F3E6"/>
      <!-- Angular paper-cut head -->
      <polygon points="4,4 14,3 15,12 12,14 6,14 3,11" fill="#F3D5B5" stroke="#221F1D" stroke-width="1.5"/>
      <!-- Hair cap -->
      <path d="M3 6 L5 2 L14 2 L15 6 L11 5 L6 6 Z" fill="#221F1D"/>
      <!-- Headset mic -->
      <path d="M3 7 Q2 10 5 11" fill="none" stroke="#C84637" stroke-width="1.5"/>
    </g>
  `;
}

/**
 * Room Interior SVG+ Scene (100x48 viewBox) for all 12 room types
 * Visually distinguishes staffed/active vs empty/idle rooms.
 */
export function renderRoomSceneSvg(room) {
  const type = room?.type;
  const hasStaff = Boolean(room?.staffId);
  const level = room?.level || 1;
  const lvlStars = level >= 3 ? '★★★' : level === 2 ? '★★' : '★';

  // F1: Front / Laundering Rooms
  if (type === 'laundry') {
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="#E3EFE9"/>
        <rect x="0" y="38" width="100" height="8" fill="#B5C4BC"/>
        <!-- Neon 24H strip -->
        <rect x="34" y="3" width="32" height="8" rx="2" fill="#221F1D"/>
        <text x="50" y="9.5" text-anchor="middle" fill="#6FE3D2" font-size="6.5" font-weight="700">24H WASH</text>
        <!-- 3 Washing Machines -->
        ${[10, 38, 66]
          .map(
            (mx) => `
          <rect x="${mx + 2}" y="15" width="22" height="24" rx="2" fill="#221F1D" opacity="0.2"/>
          <rect x="${mx}" y="14" width="22" height="24" rx="2" fill="#F8F3E6" stroke="#221F1D" stroke-width="1.6"/>
          <circle cx="${mx + 11}" cy="27" r="7" fill="#2A9D8F" stroke="#221F1D" stroke-width="1.5"/>
          <path d="M${mx + 6} 28 Q${mx + 11} 24 ${mx + 16} 28" fill="none" stroke="#F8F3E6" stroke-width="1.5"/>
          <rect x="${mx + 3}" y="16" width="7" height="2.5" fill="#D98E2B"/>
        `
          )
          .join('')}
        <text x="96" y="10" text-anchor="end" fill="#2D7D5B" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  if (type === 'boba') {
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="#F5ECD7"/>
        <rect x="0" y="36" width="100" height="10" fill="#C9A87C"/>
        <!-- Menu Board -->
        <rect x="8" y="5" width="34" height="16" rx="2" fill="#2B2927" stroke="#221F1D" stroke-width="1.5"/>
        <line x1="12" y1="10" x2="36" y2="10" stroke="#F2C879" stroke-width="1.5"/>
        <line x1="12" y1="15" x2="30" y2="15" stroke="#EFE8D8" stroke-width="1.5"/>
        <!-- Giant Boba Cup Prop -->
        <polygon points="56,16 74,16 71,37 59,37" fill="#D98E2B" stroke="#221F1D" stroke-width="1.6"/>
        <rect x="54" y="13" width="22" height="4" rx="1.5" fill="#F8F3E6" stroke="#221F1D" stroke-width="1.4"/>
        <line x1="65" y1="5" x2="65" y2="14" stroke="#221F1D" stroke-width="2.5"/>
        <circle cx="62" cy="33" r="1.8" fill="#221F1D"/>
        <circle cx="66" cy="34" r="1.8" fill="#221F1D"/>
        <circle cx="69" cy="32" r="1.8" fill="#221F1D"/>
        <!-- Counter -->
        <rect x="8" y="27" width="40" height="11" fill="#8C5E3C" stroke="#221F1D" stroke-width="1.5"/>
        <text x="95" y="11" text-anchor="end" fill="#8C5E3C" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  if (type === 'art_gallery') {
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="#F3EFE6"/>
        <rect x="0" y="38" width="100" height="8" fill="#CFC4B2"/>
        <!-- Framed Banana Tape Art -->
        <rect x="14" y="8" width="28" height="22" fill="#FFFDF7" stroke="#221F1D" stroke-width="2"/>
        <path d="M22 22 Q28 24 34 16" fill="none" stroke="#D98E2B" stroke-width="3" stroke-linecap="round"/>
        <line x1="25" y1="15" x2="31" y2="23" stroke="#8C8984" stroke-width="3"/>
        <!-- Pedestal Sculpture -->
        <rect x="58" y="24" width="22" height="15" fill="#D8CBB3" stroke="#221F1D" stroke-width="1.5"/>
        <polygon points="69,9 77,22 61,22" fill="#6D597A" stroke="#221F1D" stroke-width="1.5"/>
        <!-- Velvet Rope -->
        <path d="M46 34 Q52 38 58 34" fill="none" stroke="#C84637" stroke-width="2"/>
        <text x="95" y="10" text-anchor="end" fill="#6D597A" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  // F2-F4: Operations Rooms (Staffed vs Vacant visual cues)
  if (type === 'parcel_call') {
    const bg = hasStaff ? '#F4E4D8' : '#E2DBD2';
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="${bg}"/>
        <rect x="0" y="37" width="100" height="9" fill="#B5A695"/>
        <!-- Parcel Boxes Stack -->
        <rect x="8" y="22" width="18" height="16" fill="#C99E67" stroke="#221F1D" stroke-width="1.5"/>
        <line x1="8" y1="28" x2="26" y2="28" stroke="#EFE8D8" stroke-width="2"/>
        <rect x="11" y="12" width="13" height="10" fill="#D8B17C" stroke="#221F1D" stroke-width="1.5"/>
        <!-- Desk & Phone -->
        ${renderWorkerSvg(40, 10, '#C84637', hasStaff)}
        <rect x="34" y="27" width="46" height="11" fill="#7D6B5D" stroke="#221F1D" stroke-width="1.5"/>
        <rect x="60" y="21" width="14" height="6" rx="1" fill="#221F1D"/>
        <!-- Call Signal Waves when staffed -->
        ${
          hasStaff
            ? `<path d="M62 11 Q68 8 72 13" fill="none" stroke="#C84637" stroke-width="1.8"/>
               <path d="M64 7 Q72 4 77 11" fill="none" stroke="#D98E2B" stroke-width="1.6"/>`
            : `<text x="56" y="19" text-anchor="middle" fill="#5C554E" font-size="7" font-weight="700">ว่างคน</text>`
        }
        <text x="95" y="10" text-anchor="end" fill="#5C554E" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  if (type === 'romance_chat') {
    const bg = hasStaff ? '#F3DFE3' : '#E2DADA';
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="${bg}"/>
        <rect x="0" y="37" width="100" height="9" fill="#BFA9AE"/>
        <!-- Ring Light Prop -->
        <line x1="18" y1="37" x2="18" y2="20" stroke="#221F1D" stroke-width="2"/>
        <circle cx="18" cy="14" r="7" fill="none" stroke="${hasStaff ? '#FFFDF7' : '#A9A29D'}" stroke-width="3"/>
        <circle cx="18" cy="14" r="7" fill="none" stroke="#221F1D" stroke-width="1"/>
        <!-- Worker & Chat Screen -->
        ${renderWorkerSvg(36, 10, '#6D597A', hasStaff)}
        <rect x="30" y="28" width="54" height="10" fill="#6E5A63" stroke="#221F1D" stroke-width="1.5"/>
        <rect x="60" y="14" width="22" height="14" rx="2" fill="#221F1D"/>
        <rect x="62" y="16" width="18" height="10" fill="${hasStaff ? '#E87A90' : '#555250'}"/>
        ${
          hasStaff
            ? `<path d="M71 23 L67 19 A2.2 2.2 0 0 1 71 17 A2.2 2.2 0 0 1 75 19 Z" fill="#FFFDF7"/>`
            : `<text x="52" y="19" text-anchor="middle" fill="#5C554E" font-size="7" font-weight="700">ว่างคน</text>`
        }
        <text x="95" y="10" text-anchor="end" fill="#6D597A" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  if (type === 'crypto_desk') {
    const bg = hasStaff ? '#DFECE9' : '#D9DFDD';
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="${bg}"/>
        <rect x="0" y="37" width="100" height="9" fill="#9BA8A5"/>
        <!-- Triple Monitors with Fake Chart -->
        <rect x="10" y="8" width="24" height="15" rx="1.5" fill="#221F1D"/>
        <rect x="64" y="8" width="24" height="15" rx="1.5" fill="#221F1D"/>
        <polyline points="13,19 18,14 23,16 31,10" fill="none" stroke="${hasStaff ? '#2A9D8F' : '#666'}" stroke-width="2"/>
        <polyline points="67,18 72,13 78,16 85,11" fill="none" stroke="${hasStaff ? '#D98E2B' : '#666'}" stroke-width="2"/>
        ${renderWorkerSvg(40, 10, '#2A9D8F', hasStaff)}
        <rect x="20" y="28" width="60" height="10" fill="#4A4E69" stroke="#221F1D" stroke-width="1.5"/>
        ${!hasStaff ? `<text x="50" y="19" text-anchor="middle" fill="#5C554E" font-size="7" font-weight="700">ว่างคน</text>` : ''}
        <text x="96" y="10" text-anchor="end" fill="#221F1D" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  if (type === 'ai_voice') {
    const bg = hasStaff ? '#E4E0EE' : '#DBD8E0';
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="${bg}"/>
        <rect x="0" y="37" width="100" height="9" fill="#9F99AD"/>
        <!-- AI Soundwave Booth -->
        <rect x="10" y="8" width="28" height="22" rx="2" fill="#221F1D"/>
        <rect x="14" y="16" width="3" height="8" fill="${hasStaff ? '#6FE3D2' : '#555'}"/>
        <rect x="19" y="12" width="3" height="14" fill="${hasStaff ? '#D98E2B' : '#555'}"/>
        <rect x="24" y="15" width="3" height="10" fill="${hasStaff ? '#6FE3D2' : '#555'}"/>
        <rect x="29" y="13" width="3" height="12" fill="${hasStaff ? '#C84637' : '#555'}"/>
        ${renderWorkerSvg(52, 10, '#4A4E69', hasStaff)}
        <rect x="44" y="28" width="44" height="10" fill="#3B3547" stroke="#221F1D" stroke-width="1.5"/>
        ${!hasStaff ? `<text x="66" y="19" text-anchor="middle" fill="#5C554E" font-size="7" font-weight="700">ว่างคน</text>` : ''}
        <text x="95" y="10" text-anchor="end" fill="#4A4E69" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  // B1: Underground Support Rooms
  if (type === 'sim_farm') {
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="#D5D2DC"/>
        <rect x="0" y="38" width="100" height="8" fill="#8E8A96"/>
        <!-- 2 Phone Wall Racks -->
        ${[14, 52]
          .map(
            (rx) => `
          <rect x="${rx}" y="7" width="32" height="31" rx="2" fill="#3B3942" stroke="#221F1D" stroke-width="1.6"/>
          <rect x="${rx + 4}" y="11" width="6" height="9" fill="#6FE3D2"/>
          <rect x="${rx + 13}" y="11" width="6" height="9" fill="#D98E2B"/>
          <rect x="${rx + 22}" y="11" width="6" height="9" fill="#6FE3D2"/>
          <rect x="${rx + 4}" y="24" width="6" height="9" fill="#D98E2B"/>
          <rect x="${rx + 13}" y="24" width="6" height="9" fill="#6FE3D2"/>
          <rect x="${rx + 22}" y="24" width="6" height="9" fill="#C84637"/>
        `
          )
          .join('')}
        <text x="96" y="10" text-anchor="end" fill="#221F1D" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  if (type === 'data_scrape') {
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="#D4DBD9"/>
        <rect x="0" y="38" width="100" height="8" fill="#8C9996"/>
        <!-- Server Tower -->
        <rect x="12" y="7" width="22" height="31" fill="#2C3538" stroke="#221F1D" stroke-width="1.6"/>
        <line x1="16" y1="13" x2="30" y2="13" stroke="#6FE3D2" stroke-width="2"/>
        <line x1="16" y1="19" x2="30" y2="19" stroke="#6FE3D2" stroke-width="2"/>
        <line x1="16" y1="25" x2="30" y2="25" stroke="#D98E2B" stroke-width="2"/>
        <!-- Terminal Screen -->
        <rect x="44" y="12" width="42" height="20" rx="2" fill="#221F1D"/>
        <line x1="49" y1="18" x2="72" y2="18" stroke="#6FE3D2" stroke-width="1.6"/>
        <line x1="49" y1="23" x2="80" y2="23" stroke="#EFE8D8" stroke-width="1.6"/>
        <line x1="49" y1="28" x2="66" y2="28" stroke="#D98E2B" stroke-width="1.6"/>
        <text x="96" y="10" text-anchor="end" fill="#221F1D" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  if (type === 'shredder') {
    const cooling = (room?.burnCooldown || 0) > 0;
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="#DDD6CE"/>
        <rect x="0" y="38" width="100" height="8" fill="#9E9489"/>
        <!-- Giant Shredder -->
        <rect x="14" y="15" width="30" height="23" rx="2" fill="#5C554E" stroke="#221F1D" stroke-width="1.6"/>
        <rect x="19" y="8" width="20" height="8" fill="#F8F3E6" stroke="#221F1D" stroke-width="1.4"/>
        <line x1="18" y1="20" x2="40" y2="20" stroke="#221F1D" stroke-width="2"/>
        <!-- Burn Barrel -->
        <rect x="58" y="20" width="24" height="18" fill="#4A443F" stroke="#221F1D" stroke-width="1.6"/>
        ${
          cooling
            ? `<polygon points="70,8 77,19 63,19" fill="#C84637"/><polygon points="70,12 74,19 66,19" fill="#D98E2B"/>`
            : `<line x1="65" y1="17" x2="65" y2="12" stroke="#5C554E" stroke-width="1.5"/>`
        }
        <text x="96" y="10" text-anchor="end" fill="#221F1D" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  if (type === 'rd_lab') {
    return `
      <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
        <rect x="0" y="0" width="100" height="46" fill="#E6E1D3"/>
        <rect x="0" y="38" width="100" height="8" fill="#B0A795"/>
        <!-- Conspiracy Corkboard with Red Strings -->
        <rect x="10" y="6" width="54" height="24" fill="#C9A87C" stroke="#221F1D" stroke-width="1.6"/>
        <rect x="15" y="10" width="11" height="8" fill="#F8F3E6" stroke="#221F1D" stroke-width="1"/>
        <rect x="46" y="10" width="12" height="8" fill="#F8F3E6" stroke="#221F1D" stroke-width="1"/>
        <rect x="30" y="19" width="13" height="8" fill="#FDEAC4" stroke="#221F1D" stroke-width="1"/>
        <line x1="21" y1="14" x2="36" y2="22" stroke="#C84637" stroke-width="1.5"/>
        <line x1="52" y1="14" x2="36" y2="22" stroke="#C84637" stroke-width="1.5"/>
        <!-- Coffee & Script Stack -->
        <rect x="70" y="25" width="20" height="13" fill="#6D597A" stroke="#221F1D" stroke-width="1.5"/>
        <rect x="75" y="18" width="8" height="7" fill="#F8F3E6" stroke="#221F1D" stroke-width="1.4"/>
        <text x="96" y="10" text-anchor="end" fill="#221F1D" font-size="7" font-weight="700">${lvlStars}</text>
      </svg>
    `;
  }

  // break_room (default support)
  return `
    <svg class="room-art-svg" viewBox="0 0 100 46" aria-hidden="true">
      <rect x="0" y="0" width="100" height="46" fill="#E9E4D8"/>
      <rect x="0" y="38" width="100" height="8" fill="#B6AD9E"/>
      <!-- Kraft Sofa -->
      <rect x="10" y="21" width="44" height="17" rx="3" fill="#2A9D8F" stroke="#221F1D" stroke-width="1.6"/>
      <rect x="10" y="17" width="44" height="8" rx="2" fill="#248277" stroke="#221F1D" stroke-width="1.5"/>
      <!-- Instant Noodle / Coffee Table -->
      <rect x="62" y="27" width="26" height="11" fill="#8C5E3C" stroke="#221F1D" stroke-width="1.5"/>
      <rect x="68" y="20" width="10" height="7" fill="#D98E2B" stroke="#221F1D" stroke-width="1.4"/>
      <text x="96" y="10" text-anchor="end" fill="#221F1D" font-size="7" font-weight="700">${lvlStars}</text>
    </svg>
  `;
}

/**
 * Empty Room Slot SVG+ (clean architectural blueprint / paper cutout)
 */
export function renderEmptySlotSvg(canPlace = false) {
  return `
    <svg class="room-art-svg" viewBox="0 0 100 40" aria-hidden="true">
      <rect x="2" y="2" width="96" height="36" rx="3" fill="${canPlace ? '#D6EFE6' : '#E5DCC8'}" stroke="${canPlace ? '#2A9D8F' : '#8C8478'}" stroke-width="1.5" stroke-dasharray="4 3"/>
      <line x1="50" y1="12" x2="50" y2="28" stroke="${canPlace ? '#2A9D8F' : '#6E675E'}" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="42" y1="20" x2="58" y2="20" stroke="${canPlace ? '#2A9D8F' : '#6E675E'}" stroke-width="2.5" stroke-linecap="round"/>
    </svg>
  `;
}

/**
 * Street Visual Telemetry SVG+ (pointer-events: none ALWAYS enforced via CSS & attr)
 * - Heat 0-49%  : Regular customers walking into F1 front shops
 * - Heat 50-79% : Tinted black van parked + gossip page photographer taking pics
 * - Heat 80-100%: Police patrol car cruising slowly + plainclothes officer loitering
 */
export function renderStreetSceneSvg(heat) {
  const h = Number(heat) || 0;

  if (h >= 80) {
    return {
      cls: 'heat-high',
      caption: 'Heat 80%+ · รถสายตรวจวิ่งผ่านช้าๆ + ตำรวจนอกเครื่องแบบเดินป้วนเปี้ยน',
      svg: `
        <svg class="street-svg" viewBox="0 0 360 44" width="100%" height="44" aria-hidden="true">
          <!-- Sidewalk & Road -->
          <rect x="0" y="0" width="360" height="15" fill="#9E9487"/>
          <rect x="0" y="15" width="360" height="29" fill="#363432"/>
          <line x1="0" y1="15" x2="360" y2="15" stroke="#221F1D" stroke-width="2"/>
          <line x1="10" y1="30" x2="350" y2="30" stroke="#D98E2B" stroke-width="2" stroke-dasharray="14 10"/>

          <!-- Police Patrol Car -->
          <g transform="translate(36, 12)">
            <rect x="2" y="10" width="84" height="14" rx="3" fill="#221F1D" opacity="0.35"/>
            <path d="M8 10 L18 2 L60 2 L72 10 Z" fill="#F8F3E6" stroke="#221F1D" stroke-width="1.8"/>
            <rect x="2" y="9" width="82" height="13" rx="3" fill="#F8F3E6" stroke="#221F1D" stroke-width="1.8"/>
            <rect x="2" y="15" width="82" height="4" fill="#C84637"/>
            <!-- Siren Lightbar -->
            <rect x="33" y="-2" width="7" height="4" fill="#C84637" stroke="#221F1D" stroke-width="1"/>
            <rect x="40" y="-2" width="7" height="4" fill="#2A9D8F" stroke="#221F1D" stroke-width="1"/>
            <!-- Windows & Wheels -->
            <polygon points="20,4 37,4 37,9 14,9" fill="#4A4E69"/>
            <polygon points="41,4 58,4 65,9 41,9" fill="#4A4E69"/>
            <circle cx="19" cy="22" r="5" fill="#221F1D" stroke="#EFE8D8" stroke-width="1.5"/>
            <circle cx="67" cy="22" r="5" fill="#221F1D" stroke="#EFE8D8" stroke-width="1.5"/>
          </g>

          <!-- Plainclothes Officer with Sunglasses & Radio -->
          <g transform="translate(248, 2)">
            <rect x="4" y="11" width="12" height="14" rx="2" fill="#4A4E69" stroke="#221F1D" stroke-width="1.5"/>
            <polygon points="5,2 15,2 15,10 5,10" fill="#F3D5B5" stroke="#221F1D" stroke-width="1.5"/>
            <!-- Sunglasses -->
            <rect x="6" y="4.5" width="8" height="2.8" fill="#221F1D"/>
            <!-- Radio Antenna -->
            <rect x="17" y="10" width="4" height="7" fill="#221F1D"/>
            <line x1="19" y1="10" x2="19" y2="3" stroke="#221F1D" stroke-width="1.5"/>
          </g>
          <text x="278" y="12" fill="#F8F3E6" font-size="9" font-weight="700">ว.2 ตรวจพื้นที่</text>
        </svg>
      `
    };
  }

  if (h >= 50) {
    return {
      cls: 'heat-mid',
      caption: 'Heat 50–79% · รถตู้ติดฟิล์มดำจอดแช่ + คนถือกล้องเพจแฉแอบถ่าย',
      svg: `
        <svg class="street-svg" viewBox="0 0 360 44" width="100%" height="44" aria-hidden="true">
          <rect x="0" y="0" width="360" height="15" fill="#A99F90"/>
          <rect x="0" y="15" width="360" height="29" fill="#3E3B38"/>
          <line x1="0" y1="15" x2="360" y2="15" stroke="#221F1D" stroke-width="2"/>
          <line x1="10" y1="30" x2="350" y2="30" stroke="#EFE8D8" stroke-width="1.8" stroke-dasharray="14 10" opacity="0.6"/>

          <!-- Black Tinted Van Parked -->
          <g transform="translate(46, 8)">
            <rect x="2" y="16" width="90" height="10" fill="#221F1D" opacity="0.35"/>
            <path d="M4 6 Q4 2 10 2 L74 2 L88 12 L88 24 L4 24 Z" fill="#2A282B" stroke="#221F1D" stroke-width="1.8"/>
            <!-- Tinted Black Windows -->
            <rect x="12" y="6" width="24" height="8" fill="#141316" stroke="#5C554E" stroke-width="1"/>
            <rect x="40" y="6" width="24" height="8" fill="#141316" stroke="#5C554E" stroke-width="1"/>
            <polygon points="68,6 75,6 83,12 68,12" fill="#141316"/>
            <circle cx="20" cy="24" r="5" fill="#221F1D" stroke="#9E978B" stroke-width="1.5"/>
            <circle cx="72" cy="24" r="5" fill="#221F1D" stroke="#9E978B" stroke-width="1.5"/>
          </g>

          <!-- Gossip Page Photographer with Long Lens -->
          <g transform="translate(232, 2)">
            <rect x="4" y="11" width="12" height="14" rx="2" fill="#D98E2B" stroke="#221F1D" stroke-width="1.5"/>
            <polygon points="5,2 15,2 15,10 5,10" fill="#F3D5B5" stroke="#221F1D" stroke-width="1.5"/>
            <!-- Camera + Long Lens -->
            <rect x="13" y="6" width="12" height="6" fill="#221F1D"/>
            <rect x="25" y="7" width="6" height="4" fill="#5C554E" stroke="#221F1D" stroke-width="1"/>
            <!-- Flash Star -->
            <polygon points="34,5 36,9 40,9 36,11 38,15 34,12 31,15 32,11 29,9 33,9" fill="#FDEAC4"/>
          </g>
          <text x="278" y="12" fill="#FDEAC4" font-size="9" font-weight="700">แชะ! เพจแฉ</text>
        </svg>
      `
    };
  }

  // Heat 0-49%: Regular customers walking calmly to F1 front shops
  return {
    cls: '',
    caption: 'Heat ปกติ · ลูกค้าทั่วไปเดินเข้าร้านบังหน้าชั้น F1 ตามปกติ',
    svg: `
      <svg class="street-svg" viewBox="0 0 360 44" width="100%" height="44" aria-hidden="true">
        <rect x="0" y="0" width="360" height="16" fill="#B9AE9D"/>
        <rect x="0" y="16" width="360" height="28" fill="#4A4743"/>
        <line x1="0" y1="16" x2="360" y2="16" stroke="#221F1D" stroke-width="2"/>
        <line x1="10" y1="30" x2="350" y2="30" stroke="#EFE8D8" stroke-width="1.8" stroke-dasharray="14 10" opacity="0.5"/>

        <!-- Customer 1 (with laundry bag) -->
        <g transform="translate(54, 2)">
          <rect x="4" y="11" width="12" height="14" rx="2" fill="#2A9D8F" stroke="#221F1D" stroke-width="1.5"/>
          <polygon points="5,2 15,2 15,10 5,10" fill="#F3D5B5" stroke="#221F1D" stroke-width="1.5"/>
          <rect x="17" y="14" width="8" height="9" rx="2" fill="#F8F3E6" stroke="#221F1D" stroke-width="1.4"/>
        </g>

        <!-- Customer 2 (with boba cup) -->
        <g transform="translate(172, 2)">
          <rect x="4" y="11" width="12" height="14" rx="2" fill="#D98E2B" stroke="#221F1D" stroke-width="1.5"/>
          <polygon points="5,2 15,2 15,10 5,10" fill="#F3D5B5" stroke="#221F1D" stroke-width="1.5"/>
          <rect x="17" y="11" width="5" height="8" fill="#EFE8D8" stroke="#221F1D" stroke-width="1.2"/>
          <line x1="19.5" y1="8" x2="19.5" y2="11" stroke="#221F1D" stroke-width="1.5"/>
        </g>

        <!-- Customer 3 -->
        <g transform="translate(278, 3)">
          <rect x="4" y="11" width="12" height="13" rx="2" fill="#6D597A" stroke="#221F1D" stroke-width="1.5"/>
          <polygon points="5,2 15,2 15,10 5,10" fill="#F3D5B5" stroke="#221F1D" stroke-width="1.5"/>
        </g>
      </svg>
    `
  };
}

/**
 * Phase 5 Release Kit: Flat Paper-Cut In-App Browser Guide Diagram (zero emoji, zero filters).
 * Helps Facebook / LINE players tap "..." -> "Open in Safari / Chrome" so localStorage persists.
 */
export function renderInAppBrowserGuideSvg() {
  return `
    <svg class="inapp-guide-svg" viewBox="0 0 300 96" width="100%" height="96" aria-hidden="true">
      <rect x="0" y="0" width="300" height="96" rx="6" fill="#EFE8D8" stroke="#221F1D" stroke-width="2"/>
      <!-- Step 1: Tap menu dots -->
      <rect x="14" y="14" width="112" height="68" rx="5" fill="#F8F3E6" stroke="#221F1D" stroke-width="2"/>
      <rect x="14" y="14" width="112" height="18" rx="4" fill="#221F1D"/>
      <circle cx="104" cy="23" r="2.2" fill="#FFE066"/>
      <circle cx="111" cy="23" r="2.2" fill="#FFE066"/>
      <circle cx="118" cy="23" r="2.2" fill="#FFE066"/>
      <circle cx="111" cy="23" r="10" fill="none" stroke="#C84637" stroke-width="2" stroke-dasharray="4 2"/>
      <rect x="26" y="42" width="60" height="8" rx="2" fill="#D8CBB3"/>
      <rect x="26" y="56" width="84" height="8" rx="2" fill="#D8CBB3"/>
      <text x="70" y="76" text-anchor="middle" fill="#221F1D" font-size="11" font-weight="700">1. กดปุ่ม ••• / แชร์</text>

      <!-- Arrow -->
      <path d="M134 48 H160 M153 41 L161 48 L153 55" fill="none" stroke="#C84637" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Step 2: Open in external browser -->
      <rect x="168" y="14" width="118" height="68" rx="5" fill="#F8F3E6" stroke="#221F1D" stroke-width="2"/>
      <rect x="180" y="24" width="94" height="26" rx="4" fill="#2A9D8F" stroke="#221F1D" stroke-width="1.8"/>
      <circle cx="195" cy="37" r="6" fill="#F8F3E6" stroke="#221F1D" stroke-width="1.4"/>
      <path d="M192 40 L198 34 M194 34 H198 V38" fill="none" stroke="#221F1D" stroke-width="1.5" stroke-linecap="round"/>
      <text x="236" y="41" text-anchor="middle" fill="#FFFDF7" font-size="10.5" font-weight="700">เปิดเบราว์เซอร์</text>
      <text x="227" y="66" text-anchor="middle" fill="#5C554E" font-size="10" font-weight="600">Safari / Chrome</text>
      <text x="227" y="78" text-anchor="middle" fill="#221F1D" font-size="11" font-weight="700">2. เซฟไม่หายชัวร์</text>
    </svg>
  `;
}

/**
 * Phase 5 Release Kit: Flat Paper-Cut Coffee Mug Badge for "เลี้ยงกาแฟคนทำเกม"
 */
export function renderCoffeeSupportBadgeSvg() {
  return `
    <svg class="coffee-badge-svg" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 9 H16 V17 C16 19.2 14.2 21 12 21 H9 C6.8 21 5 19.2 5 17 V9 Z" fill="#D98E2B" stroke="#221F1D" stroke-width="2" stroke-linejoin="round"/>
      <path d="M16 11 H18.5 C19.9 11 21 12.1 21 13.5 C21 14.9 19.9 16 18.5 16 H16" stroke="#221F1D" stroke-width="2" stroke-linecap="round"/>
      <line x1="8" y1="5.5" x2="8" y2="3" stroke="#221F1D" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="12" y1="5.5" x2="12" y2="2.5" stroke="#221F1D" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="4" y1="21.5" x2="18" y2="21.5" stroke="#221F1D" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;
}
