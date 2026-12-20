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
  const signFontSize = signLen > 30 ? '10' : signLen > 24 ? '11.6' : '12.8';
  const safeBoss = esc(bossName);
  const safeSign = esc(signText);

  if (t === 1) {
    // Tier 1: Old Shophouse (ตึกแถวเก่า) — enlarged TV antenna, water tank, AC condenser & signboard
    const signBg = isUnlocked ? '#1F3A36' : '#322E2B';
    const signBorder = isUnlocked ? '#FFE066' : '#D98E2B';
    const signTextColor = isUnlocked ? '#FFF4C2' : '#F8F3E6';
    return `
      <svg class="crown-svg tier-1" viewBox="0 0 360 78" width="100%" height="78" aria-hidden="true">
        <!-- Crooked TV Antenna (~25% larger, crisp silhouette) -->
        <g stroke="#221F1D" stroke-width="2.4" stroke-linecap="round">
          <line x1="34" y1="48" x2="26" y2="6"/>
          <line x1="10" y1="14" x2="44" y2="9"/>
          <line x1="14" y1="23" x2="41" y2="19"/>
          <line x1="19" y1="31" x2="38" y2="28"/>
        </g>
        <circle cx="26" cy="5.5" r="2.2" fill="#C84637" stroke="#221F1D" stroke-width="1.2"/>

        <!-- Tin Water Tank (~25% larger with lid rim & plumbing pipe) -->
        <rect x="52" y="17" width="38" height="31" rx="4" fill="#221F1D"/>
        <rect x="49" y="14" width="38" height="32" rx="4" fill="#9E978B" stroke="#221F1D" stroke-width="2.2"/>
        <rect x="47" y="11" width="42" height="5" rx="2" fill="#B6AFA2" stroke="#221F1D" stroke-width="1.8"/>
        <line x1="49" y1="24" x2="87" y2="24" stroke="#221F1D" stroke-width="1.6"/>
        <line x1="49" y1="35" x2="87" y2="35" stroke="#221F1D" stroke-width="1.6"/>
        <path d="M87 38h6v10" fill="none" stroke="#221F1D" stroke-width="2.2" stroke-linejoin="round"/>

        <!-- AC Condenser (~25% larger, balanced weight on right) -->
        <rect x="309" y="25" width="42" height="23" rx="2" fill="#221F1D"/>
        <rect x="306" y="22" width="42" height="24" rx="2" fill="#D8CBB3" stroke="#221F1D" stroke-width="2.2"/>
        <circle cx="321" cy="34" r="7.2" fill="#5C554E" stroke="#221F1D" stroke-width="1.8"/>
        <circle cx="321" cy="34" r="2.2" fill="#D8CBB3"/>
        <line x1="333" y1="27" x2="343" y2="27" stroke="#221F1D" stroke-width="1.8"/>
        <line x1="333" y1="32" x2="343" y2="32" stroke="#221F1D" stroke-width="1.8"/>
        <line x1="333" y1="37" x2="343" y2="37" stroke="#221F1D" stroke-width="1.8"/>
        <line x1="333" y1="42" x2="343" y2="42" stroke="#221F1D" stroke-width="1.8"/>

        <!-- Reserved Fanpage Signboard Frame (~20% taller & larger text) -->
        <g data-slot="fanpage-signboard" data-unlocked="${isUnlocked ? 'true' : 'false'}">
          <line x1="120" y1="48" x2="120" y2="38" stroke="#221F1D" stroke-width="2.4"/>
          <line x1="276" y1="48" x2="276" y2="38" stroke="#221F1D" stroke-width="2.4"/>
          <rect x="98" y="12" width="202" height="30" rx="5" fill="#221F1D"/>
          <rect x="96" y="9" width="202" height="30" rx="5" fill="${signBg}" stroke="${signBorder}" stroke-width="${isUnlocked ? '2.6' : '2.2'}"/>
          ${isUnlocked ? `<rect x="100" y="13" width="194" height="22" rx="3" fill="none" stroke="#2A9D8F" stroke-width="1.3" stroke-dasharray="6 3"/>` : ''}
          <circle class="${isUnlocked ? 'sign-bulb-a' : ''}" cx="106" cy="24" r="${isUnlocked ? '3.4' : '2.8'}" fill="${isUnlocked ? '#FFE066' : '#D98E2B'}"/>
          <circle class="${isUnlocked ? 'sign-bulb-b' : ''}" cx="288" cy="24" r="${isUnlocked ? '3.4' : '2.8'}" fill="${isUnlocked ? '#5EEAD4' : '#2A9D8F'}"/>
          <text x="197" y="28.2" text-anchor="middle" fill="${signTextColor}" font-size="${signFontSize}" font-weight="700">${safeSign}</text>
        </g>

        <!-- Shophouse Concrete Roof Slab -->
        <rect x="4" y="48" width="352" height="28" rx="3" fill="#544E47" stroke="#221F1D" stroke-width="2"/>
        <rect x="8" y="52" width="344" height="20" fill="#3D3833"/>
        <!-- Awning Stripes -->
        <rect x="10" y="68" width="340" height="6" fill="#C84637"/>
        <rect x="30" y="68" width="22" height="6" fill="#EFE8D8"/>
        <rect x="74" y="68" width="22" height="6" fill="#EFE8D8"/>
        <rect x="118" y="68" width="22" height="6" fill="#EFE8D8"/>
        <rect x="162" y="68" width="22" height="6" fill="#EFE8D8"/>
        <rect x="206" y="68" width="22" height="6" fill="#EFE8D8"/>
        <rect x="250" y="68" width="22" height="6" fill="#EFE8D8"/>
        <rect x="294" y="68" width="22" height="6" fill="#EFE8D8"/>
        <text x="18" y="64" fill="#F8F3E6" font-size="12" font-weight="700">ตึกแถวเก่า (ระดับ 1)</text>
        <text x="342" y="64" text-anchor="end" fill="#E8C684" font-size="12" font-weight="700">${safeBoss}</text>
      </svg>
    `;
  }

  if (t === 2) {
    // Tier 2: Suburban Office (ออฟฟิศชานเมือง) — enlarged bold satellite dish, HVAC unit & signboard
    const signBg = isUnlocked ? '#1A3A3A' : '#23373B';
    const signBorder = isUnlocked ? '#FFE066' : '#2A9D8F';
    const signTextColor = isUnlocked ? '#FFF4C2' : '#F8F3E6';
    return `
      <svg class="crown-svg tier-2" viewBox="0 0 360 78" width="100%" height="78" aria-hidden="true">
        <!-- Satellite Dish (~25% larger with bold strokes balanced against HVAC) -->
        <g>
          <rect x="27" y="40" width="22" height="6" rx="1.5" fill="#464E50" stroke="#221F1D" stroke-width="2"/>
          <line x1="38" y1="40" x2="38" y2="27" stroke="#221F1D" stroke-width="3.2" stroke-linecap="round"/>
          <line x1="31" y1="40" x2="38" y2="30" stroke="#221F1D" stroke-width="2"/>
          <line x1="45" y1="40" x2="38" y2="30" stroke="#221F1D" stroke-width="2"/>
          <path d="M16 17 Q38 35 60 11 Z" fill="#EFE8D8" stroke="#221F1D" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M23 18 Q38 28 53 14" fill="none" stroke="#B7AEA0" stroke-width="1.6"/>
          <line x1="39" y1="22" x2="51" y2="9" stroke="#221F1D" stroke-width="2.2" stroke-linecap="round"/>
          <circle cx="52.5" cy="8" r="3.4" fill="#C84637" stroke="#221F1D" stroke-width="1.5"/>
        </g>

        <!-- HVAC Roof Box (~20% larger with crisp louvers & exhaust cap) -->
        <rect x="301" y="21" width="48" height="26" rx="2" fill="#221F1D"/>
        <rect x="298" y="18" width="48" height="28" rx="2" fill="#8C9996" stroke="#221F1D" stroke-width="2.2"/>
        <rect x="304" y="13" width="14" height="5" rx="1" fill="#6F7D7A" stroke="#221F1D" stroke-width="1.8"/>
        <line x1="305" y1="25" x2="339" y2="25" stroke="#221F1D" stroke-width="1.8"/>
        <line x1="305" y1="31" x2="339" y2="31" stroke="#221F1D" stroke-width="1.8"/>
        <line x1="305" y1="37" x2="339" y2="37" stroke="#221F1D" stroke-width="1.8"/>
        <line x1="305" y1="42" x2="339" y2="42" stroke="#221F1D" stroke-width="1.6"/>

        <!-- Reserved Fanpage Signboard Frame (~20% taller & larger text) -->
        <g data-slot="fanpage-signboard" data-unlocked="${isUnlocked ? 'true' : 'false'}">
          <line x1="100" y1="46" x2="100" y2="38" stroke="#221F1D" stroke-width="2.4"/>
          <line x1="262" y1="46" x2="262" y2="38" stroke="#221F1D" stroke-width="2.4"/>
          <rect x="77" y="11" width="212" height="30" rx="5" fill="#221F1D"/>
          <rect x="75" y="8" width="212" height="30" rx="5" fill="${signBg}" stroke="${signBorder}" stroke-width="${isUnlocked ? '2.6' : '2.2'}"/>
          <rect class="${isUnlocked ? 'sign-bulb-a' : ''}" x="82" y="14" width="6.5" height="18" rx="2" fill="${isUnlocked ? '#FFE066' : '#2A9D8F'}"/>
          <rect class="${isUnlocked ? 'sign-bulb-b' : ''}" x="273.5" y="14" width="6.5" height="18" rx="2" fill="${isUnlocked ? '#5EEAD4' : '#D98E2B'}"/>
          <text x="181" y="27.2" text-anchor="middle" fill="${signTextColor}" font-size="${signFontSize}" font-weight="700">${safeSign}</text>
        </g>

        <!-- Suburban Office Fascia -->
        <rect x="4" y="46" width="352" height="30" rx="3" fill="#2E3B3E" stroke="#221F1D" stroke-width="2"/>
        <rect x="4" y="46" width="352" height="6" fill="#2A9D8F"/>
        <text x="16" y="66" fill="#F8F3E6" font-size="12" font-weight="700">ออฟฟิศชานเมือง (ระดับ 2)</text>
        <text x="344" y="66" text-anchor="end" fill="#9BD7CE" font-size="12" font-weight="700">${safeBoss}</text>
      </svg>
    `;
  }

  // Tier 3: Border Luxury Tower (ตึกหรูชายแดน) — grand spires, radar/CCTV domes, Art-Deco crown & gold signboard
  const signBg3 = isUnlocked ? '#2E1F38' : '#251F2B';
  const signBorder3 = isUnlocked ? '#FFE066' : '#D98E2B';
  const signTextColor3 = isUnlocked ? '#FFF4C2' : '#FDEAC4';
  return `
    <svg class="crown-svg tier-3" viewBox="0 0 360 82" width="100%" height="82" aria-hidden="true">
      <!-- Left & Right Grand Signal Spires + Aviation Warning Beacons -->
      <g>
        <rect x="15" y="38" width="16" height="10" rx="1.5" fill="#3D3443" stroke="#221F1D" stroke-width="2"/>
        <line x1="23" y1="38" x2="23" y2="9" stroke="#221F1D" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="16" y1="22" x2="30" y2="22" stroke="#D98E2B" stroke-width="2"/>
        <circle cx="23" cy="7.5" r="4.8" fill="#C84637" stroke="#221F1D" stroke-width="1.8"/>
        <circle cx="21.5" cy="6.2" r="1.4" fill="#FFD4CC"/>

        <rect x="329" y="38" width="16" height="10" rx="1.5" fill="#3D3443" stroke="#221F1D" stroke-width="2"/>
        <line x1="337" y1="38" x2="337" y2="9" stroke="#221F1D" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="330" y1="22" x2="344" y2="22" stroke="#D98E2B" stroke-width="2"/>
        <circle cx="337" cy="7.5" r="4.8" fill="#C84637" stroke="#221F1D" stroke-width="1.8"/>
        <circle cx="335.5" cy="6.2" r="1.4" fill="#FFD4CC"/>
      </g>

      <!-- Stepped Art-Deco Parapet Crown & Gold Trim -->
      <polygon points="34,48 56,19 304,19 326,48" fill="#3D3443" stroke="#221F1D" stroke-width="2.2" stroke-linejoin="round"/>
      <line x1="56" y1="23" x2="304" y2="23" stroke="#D98E2B" stroke-width="2"/>

      <!-- Left & Right Rooftop Security Radar / Satellite Domes -->
      <g>
        <path d="M39 48v-11a9 9 0 0 1 18 0v11z" fill="#52465B" stroke="#221F1D" stroke-width="2"/>
        <circle cx="48" cy="36" r="3" fill="#D98E2B" stroke="#221F1D" stroke-width="1.2"/>
        <path d="M303 48v-11a9 9 0 0 1 18 0v11z" fill="#52465B" stroke="#221F1D" stroke-width="2"/>
        <circle cx="312" cy="36" r="3" fill="#D98E2B" stroke="#221F1D" stroke-width="1.2"/>
      </g>

      <!-- Reserved Fanpage Signboard Frame (~20% taller & larger text) -->
      <g data-slot="fanpage-signboard" data-unlocked="${isUnlocked ? 'true' : 'false'}">
        <rect x="70" y="12" width="222" height="30" rx="5" fill="#221F1D"/>
        <rect x="68" y="9" width="222" height="30" rx="5" fill="${signBg3}" stroke="${signBorder3}" stroke-width="${isUnlocked ? '2.8' : '2.5'}"/>
        ${isUnlocked ? `<rect x="73" y="13" width="212" height="22" rx="3" fill="none" stroke="#C4933F" stroke-width="1.3" stroke-dasharray="8 4"/>` : ''}
        <circle class="${isUnlocked ? 'sign-bulb-a' : ''}" cx="79" cy="24" r="${isUnlocked ? '3.8' : '3.4'}" fill="${isUnlocked ? '#FFE066' : '#D98E2B'}"/>
        <circle class="${isUnlocked ? 'sign-bulb-b' : ''}" cx="279" cy="24" r="${isUnlocked ? '3.8' : '3.4'}" fill="${isUnlocked ? '#FFE066' : '#D98E2B'}"/>
        <text x="179" y="28.2" text-anchor="middle" fill="${signTextColor3}" font-size="${signFontSize}" font-weight="700">${safeSign}</text>
      </g>

      <!-- Luxury Tower Header Slab -->
      <rect x="4" y="48" width="352" height="32" rx="3" fill="#28222D" stroke="#221F1D" stroke-width="2"/>
      <rect x="6" y="50" width="348" height="5" fill="#D98E2B"/>
      <rect x="6" y="73" width="348" height="4" fill="#6D597A"/>
      <text x="16" y="67" fill="#F8F3E6" font-size="12" font-weight="700">ตึกหรูชายแดน (ระดับ 3)</text>
      <text x="344" y="67" text-anchor="end" fill="#F2C879" font-size="12" font-weight="700">${safeBoss}</text>
    </svg>
  `;
}

/**
 * Paper Mall SVG Scene-Kit Primitives (adapted for Shady Office Tycoon palette)
 * Soft warm dark-brown ink (#231A14), cream paper-cut backing (#FFFDF7), zero heavy SVG filters.
 */
const PM_INK = '#231A14';
const PM_GOLD = '#E8B84A';
const PM_CREAM = '#FFFDF7';

const pmF = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const pmK = (d, c, w = 1.2) => `<path d="${d}" fill="${c}" stroke="${PM_INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const pmL = (d, c = PM_INK, w = 1.2) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const pmSh = (d, o = 0.18) => `<path d="${d}" fill="${PM_INK}" opacity="${o}"/>`;
const pmTimes = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
const pmR = (x, y, w, h) => `M${x} ${y}h${w}v${h}h-${w}z`;
const pmC = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z`;
const pmShelf = (x, y, w, c) => pmSh(pmR(x, y + 2.8, w, 2.8)) + pmK(pmR(x, y, w, 2.8), c, 0.9);

function pmRoom(wall, low, floor, seam, W = 148) {
  return (
    pmF(pmR(2, 3, W - 4, 85), wall) +
    pmF(pmR(2, 68, W - 4, 20), low) +
    pmF(pmR(2, 86, W - 4, 14), floor) +
    pmL(`M2 86h${W - 4}`, PM_INK, 1) +
    pmL('M20 87L10 100M56 87l-5 13M92 87l3 13M128 87l9 13', seam, 1) +
    pmSh(`M2 28L10 34V82L2 90zM${W - 2} 28l-8 6v48l8 8z`, 0.14) +
    pmSh(pmR(2, 28, W - 4, 6), 0.16)
  );
}

function pmSpot(x, tint = '#FFE9A8') {
  return (
    pmF(`M${x - 4} 28h8l16 60h-40z`, tint, 'opacity="0.28"') +
    pmF(`M${x - 2} 28h4l8 60h-20z`, '#FFF6D4', 'opacity="0.24"')
  );
}

function pmGlass() {
  return pmF('M98 34h7L81 84h-7zM109 34h3L88 84h-3z', '#FFFDF7', 'opacity="0.18"');
}

function pmAwning(a, b, dot, W = 148) {
  const n = 12;
  const u = (W - 4) / n;
  const n1 = (v) => +v.toFixed(1);
  const pick = (odd, fn) => pmTimes(n, (i) => (i % 2 === odd ? fn(i) : ''));
  const seg = (i) => `M${n1(2 + i * u)} 3h${n1(u)}v20q0 4.5-${n1(u / 2)} 4.5t-${n1(u / 2)}-4.5z`;
  const dots = (odd) => pick(odd, (i) => pmC(n1(2 + (i + 0.5) * u), 22.5, 1.7));
  return (
    pmSh(pmR(2, 28, W - 4, 4.5), 0.22) +
    pmK(pick(0, seg), a, 0.95) +
    pmK(pick(1, seg), b, 0.95) +
    pmF(pmR(2, 3, W - 4, 3.5), '#FFFDF7', 'opacity="0.22"') +
    pmF(dots(0), dot) +
    pmF(dots(1), a)
  );
}

function pmPosts(c, W = 148) {
  return pmK(pmR(1, 3, 4, 97) + pmR(W - 5, 3, 4, 97), c, 1);
}

function pmNeon(d, c, lit = true) {
  if (!lit) return pmL(d, '#3D4446', 3.4) + pmL(d, '#687173', 1.4);
  return pmL(d, '#2B2528', 4.0) + pmL(d, c, 2.3) + pmL(d, '#FFF9E8', 0.85);
}

function pmSign(title, bg, w, accent, lv, lit = true, badgeIcon = null, fontSize = null) {
  const W = 148;
  const x = (W - w) / 2;
  const textY = /[ุู]/.test(title) ? 18 : 19.2;
  const lvFill = lit ? '#2B2528' : '#3C3936';
  const lvStroke = lit ? accent : '#8A8175';
  const lvText = lit ? '#FFF4C2' : '#D4CBB8';
  const fsAttr = fontSize ? ` style="font-size:${fontSize}px"` : '';
  const defaultIcon = lit
    ? `${pmNeon('M-4 -3.2h8v6.4h-8z', '#6FE3D2', true)}
       <circle cx="0" cy="0.3" r="2" fill="#2B2528" stroke="#FFE066" stroke-width="1"/>`
    : `<circle cx="0" cy="0" r="3.8" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;
  return (
    pmSh(pmR(x + 1, 4.5, w, 23.5), 0.3) +
    pmK(pmR(x, 2, w, 23.5), bg, 1.15) +
    pmL(pmR(x + 2, 4, w - 4, 19.5), lit ? accent : '#7A746C', 1.25) +
    `<text x="${W / 2}" y="${textY}" text-anchor="middle" class="shopsign"${fsAttr}>${esc(title)}</text>` +
    // Left Paper-Mall circular neon/star emblem badge (inset safely for mobile aspect ratios)
    `<g transform="translate(15 13.8)">
      <circle r="10.2" fill="${lit ? '#2B2528' : '#3C3936'}" stroke="${lvStroke}" stroke-width="1.5"/>
      ${badgeIcon ?? defaultIcon}
    </g>` +
    // Right compact Paper-Mall style Lv.X circular badge (~20% larger for crisp mobile legibility)
    `<g transform="translate(133 13.8)">
      <circle r="10.8" fill="${lvFill}" stroke="${lvStroke}" stroke-width="1.5"/>
      <text x="0" y="3.3" text-anchor="middle" fill="${lvText}" font-size="9.2" font-weight="800" letter-spacing="-0.2">Lv.${lv}</text>
    </g>`
  );
}

function pmVacantOverlay() {
  return `
    <rect x="2" y="25" width="144" height="75" fill="#171E21" opacity="0.48"/>
    <g transform="translate(42 56)">
      ${pmSh(pmR(1.5, 1.5, 64, 18), 0.32)}
      ${pmK(pmR(0, 0, 64, 18), '#2B3032', 1.2)}
      ${pmL(pmR(2, 2, 60, 14), '#8E8578', 0.9)}
      <text x="32" y="12" text-anchor="middle" fill="#E8DFCE" font-size="8.4" font-weight="800">ปิดไฟ · ว่างคน</text>
    </g>
  `;
}

/**
 * Paper Mall Exact-Proportion Full-Body Character (`100x170` coordinate blueprint)
 * Big expressive head, rosy cheeks, slender legs, cream paper-cut backing (#FFFDF7),
 * soft dark-brown ink (#231A14). Designed so 3-5 characters overlap naturally in a 148x102 room.
 * Anchor (x, y) is bottom-center of feet. Default scale 0.34 matches Paper Mall room height.
 */
const PM_SKIN = [
  ['#F0CBAA', '#DEB998'],
  ['#E0AD83', '#C9946B'],
  ['#C98F66', '#AD7550']
];

const PM_HEAD = 'M28 34Q28 12 50 12t22 22l2 12q-3 24-24 25T26 46z';
const PM_BODY = 'M33 81Q50 74 67 81L71 133H29z';
const PM_ARM_L = 'M33 81C24 85 19 98 18 115l13 3q3-20 8-28z';
const PM_ARM_R = 'M67 81C76 85 81 98 82 115l-13 3q-3-20-8-28z';

const PM_FRONT_HAIR = {
  short: 'M27 42L25.8 28L31 15.5L40 8L53 6.2L64 9.5L71.5 18L74 30L73 42L69 30Q60 20 46 24L31 31Z',
  side: 'M26 46Q22 8 50 6Q78 8 74 46L70 31Q62 26 58 17Q48 29 31 30Z',
  fringe: 'M26 44Q22 7 50 6Q78 7 74 44L71 32L60 33L57 27L52 33L42 33L38 27L30 34Z',
  spiky: 'M26 42L20 26L30 22L29 10L41 13L47 2L55 11L66 5L67 16L79 20L73 42L69 29L58 25L50 30L40 25L31 31Z',
  thin: 'M27 44L26 30L32 20L34 29ZM73 44L74 30L68 20L66 29ZM36 13Q50 4 64 13L58 14Q50 10 42 14Z'
};

const PM_BACK_HAIR = {
  long: 'M24 38Q14 86 27 100L73 100Q86 86 76 38L72 24Q50 0 28 24z',
  bob: 'M24 34Q16 66 28 74L72 74Q84 66 76 34L72 22Q50 0 28 22z',
  bun: 'M36 8Q36-9 50-9T64 8Q58 14 50 13T36 8z',
  pony: 'M38 10Q16 0 11 20Q7 42 17 60Q27 50 26 36Q28 26 42 22z',
  tails: 'M26 30Q6 34 12 72Q20 70 28 48zM74 30Q94 34 88 72Q80 70 72 48z'
};

const PM_CHAR_ACC = {
  apron: '<path d="M38 92h24l5 38H33z" fill="#FFFDF7" opacity="0.92"/><path d="M40 92L37 80M60 92l3-12" stroke="#FFFDF7" stroke-width="3"/>',
  denim: '<path d="M38 94h24l6 38H32z" fill="#476B94"/><path d="M40 94L37 80M60 94l3-12" stroke="#476B94" stroke-width="4"/>',
  vest: '<path d="M33 81l11-3 3 55H29zM67 81l-11-3-3 55h18z" fill="#231A14" opacity="0.52"/>',
  tie: '<path d="M47 80h6l-1.5 5L55 106l-5 6-5-6 3.5-21z" fill="#B23C36"/>',
  cardigan: '<path d="M50 80v53" stroke="#FFFDF7" stroke-width="7"/>',
  towel: '<path d="M36 78q14 9 28 0l3 26h-7l-2-17q-8 3-16 0l-2 17h-7z" fill="#F4ECD8"/>',
  hood: '<path d="M35 81q15 13 30 0l-3-6H38z" fill="#231A14" opacity="0.3"/><path d="M45 87v13M55 87v13" stroke="#F4ECD8" stroke-width="2"/>',
  collar: '<path d="M40 77l10 11 10-11 4 5-9 13-5-6-5 6-9-13z" fill="#FFFDF7"/>',
  headphones: '<path d="M33 82q17 14 34 0" fill="none" stroke="#2B3A44" stroke-width="4.5"/><circle cx="34" cy="85" r="6" fill="#C84637"/><circle cx="66" cy="85" r="6" fill="#C84637"/>',
  headset:
    '<path d="M25 39Q26 9 50 9T75 39" fill="none" stroke="#2C3238" stroke-width="4.2" stroke-linecap="round"/>' +
    '<rect x="20.5" y="37" width="7.5" height="16" rx="3.5" fill="#C84637" stroke="#231A14" stroke-width="1.8"/>' +
    '<rect x="72" y="37" width="7.5" height="16" rx="3.5" fill="#C84637" stroke="#231A14" stroke-width="1.8"/>' +
    '<path d="M24 51Q28 63 44 63" fill="none" stroke="#231A14" stroke-width="2.6" stroke-linecap="round"/>' +
    '<circle cx="45" cy="63" r="3" fill="#2C3238" stroke="#231A14" stroke-width="1.2"/>',
  overEar:
    '<path d="M23 41Q24 7 50 7T77 41" fill="none" stroke="#2B3038" stroke-width="5.2" stroke-linecap="round"/>' +
    '<rect x="18" y="35" width="9.5" height="20" rx="4.5" fill="#3B4252" stroke="#231A14" stroke-width="1.9"/>' +
    '<rect x="20.5" y="39" width="4.5" height="12" rx="2" fill="#5CE1FF"/>' +
    '<rect x="72.5" y="35" width="9.5" height="20" rx="4.5" fill="#3B4252" stroke="#231A14" stroke-width="1.9"/>' +
    '<rect x="75" y="39" width="4.5" height="12" rx="2" fill="#5CE1FF"/>',
  cap: '<path d="M26 30Q26 5 50 5t24 25z" fill="#C2463C"/><path d="M24 28h40q16 0 18 5H24z" fill="#9C342C"/>',
  shades:
    '<rect x="31" y="42" width="16" height="10" rx="3" fill="#181A1F" stroke="#231A14" stroke-width="1.8"/>' +
    '<rect x="53" y="42" width="16" height="10" rx="3" fill="#181A1F" stroke="#231A14" stroke-width="1.8"/>' +
    '<line x1="47" y1="46" x2="53" y2="46" stroke="#231A14" stroke-width="2.2"/>' +
    '<line x1="34" y1="45" x2="40" y2="45" stroke="#FFFDF7" stroke-width="1.4" opacity="0.55"/>' +
    '<line x1="56" y1="45" x2="62" y2="45" stroke="#FFFDF7" stroke-width="1.4" opacity="0.55"/>'
};

const PM_CHAR_PROP = {
  basket:
    '<path d="M56 100h34l-4 26H60z" fill="#C8A274" stroke="#231A14" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="M59 100q6-11 14-4 8-10 15 4z" fill="#F8F3E6" stroke="#231A14" stroke-width="1.8"/>' +
    '<path d="M58 110h30M59 118h28" stroke="#8C6239" stroke-width="2"/>',
  detergent:
    '<path d="M68 100h18q3 0 3 3v20q0 3-3 3H68q-3 0-3-3v-20q0-3 3-3z" fill="#2A9D8F" stroke="#231A14" stroke-width="2"/>' +
    '<path d="M73 94h8v6h-8z" fill="#D98E2B" stroke="#231A14" stroke-width="1.8"/>' +
    '<rect x="69" y="108" width="16" height="10" rx="1.5" fill="#FFFDF7"/>',
  phone:
    '<path d="M72 100h12v21H72z" fill="#2B3A44" stroke="#231A14" stroke-width="1.6"/>' +
    '<path d="M74 103h8v14h-8z" fill="#7AE7D6"/>',
  phoneHeart:
    '<path d="M71 99h14v23H71z" fill="#2B2732" stroke="#231A14" stroke-width="1.8"/>' +
    '<path d="M73 102h10v16H73z" fill="#FF85B8"/>' +
    '<path d="M78 113.5l-3.4-3.2a2.1 2.1 0 0 1 3.4-2.1 2.1 2.1 0 0 1 3.4 2.1z" fill="#FFFDF7"/>',
  handset:
    '<path d="M73 94q10 2 11 13l-2 10q-1 6-8 7l-3-5q4-1 5-6l1-6q-1-6-6-7z" fill="#2B3036" stroke="#231A14" stroke-width="1.8"/>',
  bag:
    '<path d="M66 106h22v24H66z" fill="#D8924C" stroke="#231A14" stroke-width="2"/>' +
    '<path d="M71 106q6-13 12 0" fill="none" stroke="#7A4520" stroke-width="2.8"/>',
  cup:
    '<path d="M68 98h18l-3 25H71z" fill="#F6D9B8"/><path d="M69 108h16l-2 15H71z" fill="#B9794D"/>' +
    '<path d="M78 86v14" stroke="#C84637" stroke-width="3"/><path d="M66 96h22v4H66z" fill="#FFFDF7"/>',
  mug: '<path d="M67 104h16v16H67zM83 107q8 0 0 10" fill="#FFFDF7" stroke="#2A9D8F" stroke-width="2.4"/>',
  clip: '<path d="M66 98h22v26H66z" fill="#FFFDF7" stroke="#6E787C" stroke-width="2"/><path d="M71 106h12M71 112h12" stroke="#6E787C" stroke-width="2"/>',
  towelStack:
    '<rect x="58" y="104" width="28" height="9" rx="2" fill="#EFE8D8" stroke="#231A14" stroke-width="1.8"/>' +
    '<rect x="60" y="96" width="24" height="8" rx="2" fill="#6FE3D2" stroke="#231A14" stroke-width="1.8"/>',
  files:
    '<rect x="57" y="103" width="28" height="9" rx="1.5" fill="#D8B37C" stroke="#231A14" stroke-width="1.8"/>' +
    '<rect x="59" y="95" width="26" height="8" rx="1.5" fill="#F8F3E6" stroke="#231A14" stroke-width="1.8"/>' +
    '<rect x="63" y="98" width="12" height="3" fill="#C84637"/>',
  camera:
    '<rect x="64" y="100" width="24" height="16" rx="3" fill="#2A282E" stroke="#231A14" stroke-width="2"/>' +
    '<rect x="70" y="96" width="10" height="5" rx="1.5" fill="#46444C" stroke="#231A14" stroke-width="1.6"/>' +
    '<circle cx="80" cy="108" r="5.5" fill="#5A6370" stroke="#FFFDF7" stroke-width="1.6"/>' +
    '<circle cx="80" cy="108" r="2.2" fill="#7DE0FF"/>',
  radio:
    '<rect x="70" y="97" width="14" height="24" rx="2.5" fill="#26282E" stroke="#231A14" stroke-width="2"/>' +
    '<line x1="77" y1="97" x2="77" y2="79" stroke="#231A14" stroke-width="3" stroke-linecap="round"/>' +
    '<circle cx="77" cy="78" r="2.4" fill="#EF4444"/>' +
    '<rect x="73" y="102" width="8" height="6" rx="1" fill="#5EEAD4"/>'
};

function pmCharFace(mood, dark) {
  const brow = (d) => pmL(d, PM_INK, 2.2) + pmL(d, '#5A463A', 0.9);
  const eye = (cx) =>
    `<ellipse cx="${cx}" cy="47" rx="4.2" ry="3.4" fill="${PM_CREAM}"/>` +
    `<circle cx="${cx + 0.4}" cy="47.3" r="2.7" fill="${PM_INK}"/>` +
    `<circle cx="${cx + 1.3}" cy="46.1" r="0.95" fill="${PM_CREAM}"/>`;
  const blushOpacity = mood === 'happy' ? 0.68 : 0.46;
  const blush =
    `<ellipse cx="35.5" cy="57" rx="4.8" ry="3" fill="#D47E70" opacity="${blushOpacity}"/>` +
    `<ellipse cx="64.5" cy="57" rx="4.8" ry="3" fill="#D47E70" opacity="${blushOpacity}"/>`;
  const nose = `<path d="M50 51.5L52.2 56.6Q50 57.8 47.8 56.6Z" fill="${dark}" opacity="0.7"/>`;

  if (mood === 'happy') {
    return (
      blush +
      nose +
      brow('M35.5 38q4.5-3.5 9.5-1') +
      brow('M55 37q5-2.5 9.5 1') +
      pmL('M36 49q4-5.5 8 0M56 49q4-5.5 8 0', PM_INK, 2) +
      '<path d="M43 59.5q7 2 14 0q0 9.5-7 9.5t-7-9.5z" fill="#8B2626"/>' +
      '<path d="M45 61q5 1.2 10 0v1.6q-5 1.2-10 0z" fill="#FFFDF7"/>'
    );
  }
  if (mood === 'angry') {
    return (
      blush +
      nose +
      brow('M35 36.5l10.5 4.5') +
      brow('M54.5 41l10.5-4.5') +
      eye(40) +
      eye(60) +
      pmL('M35.8 43.6L44.4 46.2M64.2 43.6L55.6 46.2', PM_INK, 1.6) +
      pmL('M44 64q6-5 12 0', '#8B2626', 2.2)
    );
  }
  if (mood === 'focused') {
    return (
      blush +
      nose +
      brow('M34.5 38l11 3') +
      brow('M54.5 41l11-3') +
      eye(40) +
      eye(60) +
      pmL('M35.5 44.5h9M55.5 44.5h9', PM_INK, 1.5) +
      pmL('M44 62.5h12', '#7C2929', 2.2)
    );
  }
  if (mood === 'confused') {
    return (
      blush +
      nose +
      brow('M35 39q5-4 10-1') +
      brow('M55 37l9.5 2.5') +
      eye(40) +
      eye(60) +
      pmL('M44 62.5q3-2.2 6 0t6 0', '#8B2626', 2)
    );
  }
  if (mood === 'tired' || mood === 'sleepy') {
    return (
      blush +
      nose +
      brow('M35.5 39q5-2 9.5-1') +
      brow('M55 38q4.5-1 9.5 1') +
      pmL('M36 47q4 3 8 0M56 47q4 3 8 0', PM_INK, 2) +
      '<ellipse cx="50" cy="63.5" rx="3.8" ry="4.6" fill="#8B2626"/>'
    );
  }
  return (
    blush +
    nose +
    brow('M36 39l9-1') +
    brow('M55 38l9 1') +
    eye(40) +
    eye(60) +
    pmL('M35.6 45.4q4.4-3.2 8.8-0.2M55.6 45.2q4.4-3 8.8 0.2', PM_INK, 1.3) +
    pmL('M45 61q5 4 10 0', '#8B2626', 2)
  );
}

export function drawCharacter({
  x = 0,
  y = 0,
  scale = 0.34,
  pose = 'stand',
  flip = false,
  top,
  shirt = '#2A9D8F',
  legs,
  pants = '#3A3F55',
  skin = 0,
  hair,
  hairStyle = 'short',
  back = null,
  hc,
  hairColor = '#2A2230',
  skirt = false,
  acc = [],
  glasses = false,
  mustache = false,
  mood,
  expression = 'calm',
  prop = null,
  shadow = true
} = {}) {
  const skinPair = Array.isArray(skin)
    ? skin
    : typeof skin === 'string'
      ? [skin, '#DEB998']
      : PM_SKIN[Number(skin) || 0] || PM_SKIN[0];
  const [skinColor, skinDark] = skinPair;
  const shirtColor = top || shirt;
  const legColor = legs || pants;

  // Allow hairStyle to map cleanly to Paper Mall front/back hair molds
  let frontKey = hairStyle;
  let backKey = back;
  const accList = [...(Array.isArray(acc) ? acc : [])];
  if (hairStyle === 'bob') {
    frontKey = 'side';
    backKey = backKey || 'bob';
  } else if (hairStyle === 'bun') {
    frontKey = 'side';
    backKey = backKey || 'bun';
  } else if (hairStyle === 'cap') {
    frontKey = 'short';
    if (!accList.includes('cap')) accList.push('cap');
  }

  const frontPath = PM_FRONT_HAIR[frontKey] || PM_FRONT_HAIR.short;
  const backPath = backKey ? PM_BACK_HAIR[backKey] || '' : '';
  const finalHairColor = hc || (typeof hair === 'string' && hair.startsWith('#') ? hair : hairColor);
  const finalMood = mood || (expression === 'calm' ? 'main' : expression);

  const overHeadAcc = accList.filter((a) => a === 'cap' || a === 'headset' || a === 'overEar' || a === 'shades');
  const bodyAcc = accList.filter((a) => a !== 'cap' && a !== 'headset' && a !== 'overEar' && a !== 'shades');

  const isSit = pose === 'sit';
  const legsBacking = isSit
    ? '<path d="M32 126h38q8 0 8 8v26h-12v-18H52v18H40v-18h-8z"/><path d="M35 162q0-7 8-7h10v7zM59 162q0-7 8-7h10v7z"/>'
    : '<rect x="36" y="126" width="12" height="38"/><rect x="52" y="126" width="12" height="38"/><path d="M31 170q0-9 9-9h9v9zM51 170v-9h9q9 0 9 9z"/>';

  const legsDraw = isSit
    ? `<path d="M32 126h38q8 0 8 8v22h-12v-16H52v16H40v-16h-8z" fill="${skirt ? skinColor : legColor}"/>` +
      `<path d="M35 162q0-7 8-7h10v7zM59 162q0-7 8-7h10v7z" fill="${PM_INK}"/>`
    : `<g fill="${skirt ? skinColor : legColor}"><rect x="36" y="126" width="12" height="38"/><rect x="52" y="126" width="12" height="38"/></g>` +
      `<path d="M31 170q0-9 9-9h9v9zM51 170v-9h9q9 0 9 9z" fill="${PM_INK}"/>`;

  const skirtDraw = skirt ? `<path d="M30 124h40l6 24H24z" fill="${legColor}"/>` : '';
  const sx = flip ? -scale : scale;
  const anchorY = isSit ? -156 : -170;

  return `
    <g transform="translate(${x} ${y}) scale(${sx} ${scale})">
      ${shadow ? `<ellipse cx="0" cy="-1" rx="${isSit ? 26 : 24}" ry="6" fill="${PM_INK}" opacity="0.2"/>` : ''}
      <g transform="translate(-50 ${anchorY})">
        <!-- Cream Paper-Cut Sticker Outline (Paper Mall Signature) -->
        <g stroke="${PM_CREAM}" fill="${PM_CREAM}" stroke-width="5" stroke-linejoin="round">
          <path d="${PM_HEAD}"/>
          <path d="${frontPath}"/>
          ${backPath ? `<path d="${backPath}"/>` : ''}
          <path d="${PM_BODY}"/>
          <path d="${PM_ARM_L}"/>
          <path d="${PM_ARM_R}"/>
          ${legsBacking}
        </g>
        <!-- Back Hair -->
        ${backPath ? `<path d="${backPath}" fill="${finalHairColor}"/>` : ''}
        <!-- Slender Legs, Shoes & Optional Skirt -->
        ${legsDraw}
        ${skirtDraw}
        <!-- Neck & Left Arm -->
        <path d="M43 66h14v8q1 4 6 6H37q5-2 6-6z" fill="${skinDark}"/>
        <circle cx="25" cy="119" r="6" fill="${skinColor}"/>
        <path d="${PM_ARM_L}" fill="${shirtColor}"/>
        <path d="${PM_ARM_L}" fill="${PM_INK}" opacity="0.16"/>
        <!-- Torso + Paper Fold Side Shadow -->
        <path d="${PM_BODY}" fill="${shirtColor}"/>
        <path d="M60 79l7 2 4 52H60z" fill="${PM_INK}" opacity="0.13"/>
        ${bodyAcc.map((a) => PM_CHAR_ACC[a] || '').join('')}
        <!-- Right Arm + Handheld Prop -->
        <path d="${PM_ARM_R}" fill="${shirtColor}"/>
        <path d="${PM_ARM_R}" fill="${PM_INK}" opacity="0.16"/>
        ${PM_CHAR_PROP[prop] || ''}
        <circle cx="76" cy="122" r="6" fill="${skinColor}"/>
        <!-- Big Paper-Mall Head + Side Cheek Depth + Front Hair + Face -->
        <path d="${PM_HEAD}" fill="${skinColor}"/>
        <path d="M62 14q10 6 10 20l2 12q-2 16-13 22 5-20 1-54z" fill="${skinDark}" opacity="0.45"/>
        <path d="${frontPath}" fill="${finalHairColor}"/>
        ${overHeadAcc.map((a) => PM_CHAR_ACC[a] || '').join('')}
        ${pmCharFace(finalMood, skinDark)}
        ${
          mustache
            ? `<path d="M40.5 60q4.5-4 9.5-1.5 5-2.5 9.5 1.5-4.5 2-9.5 0.5-5 1.5-9.5-0.5z" fill="${finalHairColor}" stroke="${PM_INK}" stroke-width="1"/>`
            : ''
        }
        ${
          glasses
            ? `<g fill="none" stroke="${PM_INK}" stroke-width="1.8"><circle cx="40" cy="47" r="7.5"/><circle cx="60" cy="47" r="7.5"/><path d="M47.5 46h5"/></g>`
            : ''
        }
      </g>
    </g>
  `;
}

/**
 * Pilot Full-Bleed Diorama Room — v1.1 Art Overhaul Round 0: `laundry` (ร้านซักรีด 24 ชม.)
 * Built 100% on Paper Mall 148x102 3-layer architecture (Back Wall > Midground Machines & Folding Counter > Foreground Customers & Signboard).
 * Theme: Grey Office / Newsprint Paper / Dim Shophouse Neon. Zero SVG <filter>.
 */
export function renderLaundryDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  // Newsprint + Dim-Neon Palette
  const wallMain = lit ? '#DBD3C4' : '#737470';
  const wallLower = lit ? '#B0AAA0' : '#565957';
  const floorMain = lit ? '#E2D8C4' : '#6A6760';
  const floorSeam = lit ? '#B9AE9A' : '#4E4B45';

  // ===== LAYER 1: BACK WALL (Packed with Paper Mall-density props) =====
  const wallTiles = pmL(
    'M2 74h144M2 80h144M16 68v18M34 68v18M52 68v18M70 68v18M88 68v18M106 68v18M124 68v18',
    lit ? '#9B958B' : '#494C4A',
    0.85
  );

  // Exposed overhead AC duct & exhaust vent pipe
  const acDuct =
    pmSh(pmR(6, 33, 136, 3.5), 0.16) +
    pmK(pmR(6, 29.5, 136, 4.5), lit ? '#9CA4A2' : '#5D6362', 0.9) +
    pmL('M28 29.5v4.5M64 29.5v4.5M100 29.5v4.5M128 29.5v4.5', PM_INK, 0.9) +
    pmF(pmR(6, 30.2, 136, 1.3), '#FFFDF7', 'opacity="0.25"');

  // Price chalkboard with masking tape (center-left wall, clear of attendant head)
  const priceBoard = `
    <g transform="translate(36 35)">
      ${pmSh(pmR(1.5, 1.5, 34, 15.5), 0.2)}
      ${pmK(pmR(0, 0, 34, 15.5), '#2B3032', 1.05)}
      <rect x="-1.5" y="-1.5" width="6.5" height="2.8" fill="#EFE4C8" transform="rotate(-14 2 0)"/>
      <rect x="29" y="-1.5" width="6.5" height="2.8" fill="#EFE4C8" transform="rotate(14 32 0)"/>
      <text x="17" y="6.8" text-anchor="middle" fill="${lit ? '#F2C879' : '#9B8F78'}" font-size="4.6" font-weight="800">ซัก 30 · อบ 40</text>
      <line x1="4" y1="9.4" x2="30" y2="9.4" stroke="${lit ? '#6FE3D2' : '#5B6A68'}" stroke-width="0.9"/>
      <text x="17" y="13.6" text-anchor="middle" fill="${lit ? '#EFE8D8' : '#9E9A90'}" font-size="4.3" font-weight="700">เปิด 24 ชม.</text>
    </g>
  `;

  // Wall clock on far-left wall above attendant
  const wallClock = `
    <g transform="translate(18 42)">
      <circle r="6.5" fill="${lit ? '#F5EFE0' : '#8A8982'}" stroke="${PM_INK}" stroke-width="1.1"/>
      <line x1="0" y1="0" x2="0" y2="-3.6" stroke="${PM_INK}" stroke-width="1.1" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="3" y2="1.2" stroke="#C84637" stroke-width="1" stroke-linecap="round"/>
      <circle r="1" fill="${PM_INK}"/>
    </g>
  `;

  // Detergent & fabric softener wall shelf (center-right wall)
  const bottles = [
    [74, '#2A9D8F', 6, 8.5],
    [81, '#D98E2B', 5.8, 7.5],
    [88, '#C85A4A', 6, 9],
    [95, '#EFE7D6', 6.5, 7],
    [102.5, '#6D597A', 6, 8.5]
  ]
    .map(
      ([bx, col, bw, bh]) =>
        pmK(pmR(bx, 50 - bh, bw, bh), col, 0.85) +
        pmF(pmR(bx + 1.1, 50 - bh + 2.4, bw - 2.2, 2.8), PM_CREAM, 'opacity="0.85"') +
        pmK(pmR(bx + bw / 2 - 1.3, 50 - bh - 2.1, 2.6, 2.1), PM_CREAM, 0.7)
    )
    .join('');

  const wallShelf = pmShelf(72, 50, 38, '#8A6343') + bottles;

  // Wall coin-changer & detergent dispenser box (right wall)
  const coinMachine = `
    <g transform="translate(114 36)">
      ${pmSh(pmR(1.8, 1.8, 24, 28), 0.22)}
      ${pmK(pmR(0, 0, 24, 28), lit ? '#9C9486' : '#5E5B55', 1.1)}
      ${pmF(pmR(2, 2, 20, 5), '#2B3032')}
      <text x="12" y="5.8" text-anchor="middle" fill="${lit ? '#FFE066' : '#8D8677'}" font-size="4.1" font-weight="800">แลกเหรียญ</text>
      ${pmK(pmR(3, 9, 7, 7), '#2A9D8F', 0.8)}
      ${pmK(pmR(12, 9, 9, 7), '#D98E2B', 0.8)}
      ${pmF(pmR(3.5, 18.5, 6, 6), '#2B3032')}
      ${pmK(pmR(12, 18.5, 9, 6), '#C85A4A', 0.8)}
    </g>
  `;

  // Hanging dim-neon tube lamp + flat spotlight cone (zero blur filter)
  const neonTube =
    (lit ? pmSpot(74, '#FFEFA8') : '') +
    pmL('M55 34v3M93 34v3', PM_INK, 1) +
    pmNeon('M48 37.5h52', '#6FE3D2', lit);

  const layerBack =
    pmRoom(wallMain, wallLower, floorMain, floorSeam) +
    wallTiles +
    acDuct +
    neonTube +
    wallClock +
    priceBoard +
    wallShelf +
    coinMachine;

  // ===== LAYER 2: MIDGROUND (Attendant + 3 Washing Machines + Folding Table + Overflowing Baskets) =====
  const midAttendant = lit
    ? drawCharacter({
        x: 20,
        y: 90,
        scale: 0.34,
        top: '#5E857F',
        legs: '#3A3F4B',
        hairStyle: 'side',
        back: 'bob',
        hc: '#3B2D25',
        acc: ['apron'],
        mood: 'happy',
        prop: 'mug',
        shadow: false
      })
    : '';

  // 3 front-loading washing machines on concrete plinth
  const machines = [36, 65, 94]
    .map((mx, idx) => {
      const spinning = lit && idx !== 2;
      const ledColor = lit ? (idx === 1 ? '#D98E2B' : '#2A9D8F') : '#4B524E';
      const drumFill = lit
        ? idx === 0
          ? '#65ABA1'
          : idx === 1
            ? '#D8A46B'
            : '#8DA39D'
        : '#444B48';
      return `
        <g transform="translate(${mx} 56)">
          ${pmSh(pmR(2, 2, 27, 36), 0.22)}
          ${pmK(pmR(0, 0, 27, 36), lit ? '#F4EDE0' : '#969B96', 1.15)}
          ${pmK(pmR(0, 0, 27, 8), lit ? '#D8CBB3' : '#787C76', 1)}
          ${pmK(pmR(2.5, 2, 8, 3.8), lit ? '#F8F3E6' : '#656963', 0.8)}
          <circle cx="16.5" cy="4" r="2" fill="${PM_INK}"/>
          <circle cx="22.5" cy="4" r="1.6" fill="${ledColor}" stroke="${PM_INK}" stroke-width="0.7"/>
          <circle cx="13.5" cy="21.5" r="8.8" fill="${lit ? '#8E9792' : '#585F5C'}" stroke="${PM_INK}" stroke-width="1.2"/>
          <circle cx="13.5" cy="21.5" r="6.3" fill="${drumFill}" stroke="${PM_INK}" stroke-width="1"/>
          ${
            spinning
              ? `<path d="M8.5 23Q11.5 19 14.5 22.5T19 21" fill="none" stroke="#FFFDF7" stroke-width="1.5" stroke-linecap="round"/>
                 <circle cx="11" cy="24.8" r="1.5" fill="#FFFDF7" opacity="0.88"/>
                 <circle cx="16" cy="19.5" r="1.2" fill="#FFFDF7" opacity="0.82"/>`
              : `<path d="M9.5 24.5Q13.5 21.5 17.5 24.5" fill="none" stroke="${lit ? '#DCE5DD' : '#5C6662'}" stroke-width="1.2" opacity="0.7"/>`
          }
          <path d="M10 17.2L13 16L10.5 22L9 21.2Z" fill="#FFFDF7" opacity="${lit ? '0.45' : '0.16'}"/>
          <rect x="20" y="19" width="2" height="4.8" rx="0.8" fill="${PM_INK}"/>
        </g>
      `;
    })
    .join('');

  // Left folding counter with stacked folded towels
  const foldingCounter = `
    <g transform="translate(5 68)">
      ${pmSh(pmR(1.5, 22, 29, 3), 0.24)}
      ${pmK(pmR(0, 3, 29, 21), '#8A6343', 1.1)}
      ${pmSh(pmR(0, 3, 29, 4.5), 0.2)}
      ${pmL('M10 9v13M20 9v13', '#66472E', 1.1)}
      ${pmK(pmR(-1, 0, 31, 4), '#D4A56E', 1.1)}
      <!-- Stacked Folded Towels -->
      ${pmK(pmR(3, -5, 11, 5), '#EFE8D8', 0.9)}
      ${pmK(pmR(4, -9, 9, 4), '#2A9D8F', 0.9)}
      ${pmK(pmR(16, -4.5, 10, 4.5), '#D98E2B', 0.9)}
    </g>
  `;

  // Right overflowing woven laundry baskets + wooden waiting stool
  const rightBaskets = `
    <g transform="translate(123 73)">
      ${pmSh('M1 19h19v3H1z', 0.22)}
      ${pmK('M2 7h17l-2 12H4z', '#C8A274', 1.1)}
      ${pmK('M3 7q4-6 8-1 4-6 7 1z', '#F8F3E6', 0.95)}
      ${pmK('M6 5q3-4 6 0z', '#E09A8B', 0.85)}
      ${pmL('M3 11.5h15M3.5 15.5h14M8 7l0.5 12M13 7l-0.5 12', '#8C6239', 0.85)}
    </g>
    <g transform="translate(105 84)">
      ${pmK(pmR(0, 0, 20, 3.8), '#B58352', 1)}
      ${pmK(pmR(2, 3.8, 2.8, 10) + pmR(15.2, 3.8, 2.8, 10), '#7A5434', 0.95)}
    </g>
  `;

  const layerMid = midAttendant + pmSh(pmR(34, 90, 90, 3.5), 0.2) + machines + foldingCounter + rightBaskets;

  // ===== LAYER 3: FOREGROUND (3 Lively Overlapping Customers + Storefront Frame + Signboard) =====
  const frontCustomers = lit
    ? drawCharacter({
        x: 50,
        y: 100,
        scale: 0.335,
        top: '#D98E2B',
        legs: '#465266',
        skirt: true,
        hairStyle: 'fringe',
        back: 'tails',
        hc: '#4A3125',
        mood: 'happy',
        prop: 'basket'
      }) +
      drawCharacter({
        x: 84,
        y: 101,
        scale: 0.33,
        top: '#EFE8D8',
        legs: '#3A4352',
        hairStyle: 'spiky',
        hc: '#2B2420',
        acc: ['tie', 'vest'],
        glasses: true,
        skin: 1,
        mood: 'main',
        prop: 'phone'
      }) +
      drawCharacter({
        x: 115,
        y: 99,
        scale: 0.325,
        pose: 'sit',
        flip: true,
        top: '#7B5E78',
        legs: '#3F3A4A',
        hairStyle: 'bun',
        hc: '#59473D',
        acc: ['cardigan'],
        skin: 1,
        mood: 'happy',
        prop: 'detergent',
        shadow: false
      })
    : `
      <rect x="2" y="25" width="144" height="75" fill="#171E21" opacity="0.48"/>
      <g transform="translate(42 56)">
        ${pmSh(pmR(1.5, 1.5, 64, 18), 0.32)}
        ${pmK(pmR(0, 0, 64, 18), '#2B3032', 1.2)}
        ${pmL(pmR(2, 2, 60, 14), '#8E8578', 0.9)}
        <text x="32" y="12" text-anchor="middle" fill="#E8DFCE" font-size="8.4" font-weight="800">ปิดไฟ · ว่างคน</text>
      </g>
    `;

  const storefrontFrame =
    pmPosts('#4D433A') +
    pmAwning(lit ? '#355354' : '#324243', lit ? '#EFE7D6' : '#969083', lit ? '#D98E2B' : '#786853') +
    pmSign('ซักรีด 24 ชม.', '#2B3032', 88, '#E0A443', lv, lit);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ร้านซักรีด 24 ชม. เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontCustomers}${storefrontFrame}</g>
    </svg>
  `;
}

/**
 * Round 1 F1 Front Shop — `boba` (ร้านชานมไข่มุกบังหน้า)
 * Full 3-layer Paper Mall 148x102 diorama: dim-neon menu & syrup wall > tea counter, sealer & barista > 3 queued boba customers.
 */
export function renderBobaDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#DFCFC0' : '#736C66';
  const wallLower = lit ? '#B79783' : '#584E49';
  const floorMain = lit ? '#E5D8C2' : '#6A655D';
  const floorSeam = lit ? '#BDA98E' : '#4E4A44';

  const miniCup = (cx, cy, col, sc = 1) =>
    `<g transform="translate(${cx} ${cy}) scale(${sc})">
      ${pmK('M-4.5-11H4.5L3.2 0h-6.4z', col, 0.9)}
      ${pmF('M-4.2-11H4.2L3.8-8h-7.6z', PM_CREAM)}
      ${pmF(pmC(-1.3, -2, 0.9) + pmC(1.3, -2, 0.9) + pmC(0, -3.8, 0.9), PM_INK)}
      ${pmK('M-5.2-12.5H5.2v2H-5.2z', '#FFFDF7', 0.75)}
      ${pmL('M0.8-12.5l1.8-4', '#C84637', 1.4)}
    </g>`;

  // ===== LAYER 1: BACK WALL (Dim-neon menu board, syrup/pearl shelves, hanging lamps) =====
  const wallLines = pmL('M2 74h144M2 80h144', lit ? '#9F7F6B' : '#49413D', 0.9);

  // Hanging pendant lamps + flat warm light cones
  const lamps = [42, 108]
    .map(
      (lx) =>
        (lit ? pmSpot(lx, '#FFE6A3') : '') +
        pmL(`M${lx} 26v7`, PM_INK, 1) +
        pmK(`M${lx - 7} 38q0-6 7-6t7 6z`, lit ? '#3A4A4B' : '#4A4E4E', 1) +
        pmF(`M${lx - 4} 38h8l-1 1.8h-6z`, lit ? '#FFF2C2' : '#6A6E6B')
    )
    .join('');

  // Dim-neon Boba Menu Board (left-center wall)
  const menuBoard = `
    <g transform="translate(34 34)">
      ${pmSh(pmR(1.6, 1.6, 50, 21), 0.22)}
      ${pmK(pmR(0, 0, 50, 21), '#282E30', 1.1)}
      ${pmL(pmR(2, 2, 46, 17), lit ? '#D98E2B' : '#635C52', 0.9)}
      ${miniCup(11, 17, '#C27D4B', 0.95)}
      <text x="32" y="9.2" text-anchor="middle" fill="${lit ? '#FFE066' : '#968B74'}" font-size="4.8" font-weight="800">ชานมไข่มุก</text>
      <line x1="19" y1="11.6" x2="45" y2="11.6" stroke="${lit ? '#6FE3D2' : '#5A6765'}" stroke-width="0.9"/>
      <text x="32" y="16.4" text-anchor="middle" fill="${lit ? '#EFE8D8' : '#969188'}" font-size="4.3" font-weight="700">แก้วละ 35 · ฟรีมุก</text>
    </g>
  `;

  // Syrup bottles & pearl jars shelf (right wall)
  const syrups = [
    [92, '#C85A4A'],
    [100, '#D98E2B'],
    [108, '#5E8E63'],
    [116, '#8B658E'],
    [124, '#C88446'],
    [132, '#4A7D8C']
  ]
    .map(
      ([sx, col]) =>
        pmK(`M${sx} 52v-8.5l1.6-1.8v-2.5h2.8v2.5l1.6 1.8v8.5z`, col, 0.85) +
        pmF(pmR(sx + 1, 46, 4, 2.8), PM_CREAM, 'opacity="0.88"')
    )
    .join('');

  const pearlJars = [96, 112, 128]
    .map(
      (jx, idx) =>
        pmK(pmR(jx, 56, 9, 10), lit ? '#F4ECD8' : '#8A877E', 0.9) +
        pmF(pmR(jx + 1, 60.5, 7, 5), idx === 1 ? '#8FAE5C' : '#3A241B') +
        pmK(pmR(jx - 0.5, 54, 10, 2.5), '#D98E2B', 0.85)
    )
    .join('');

  const syrupShelves =
    pmShelf(89, 52, 52, '#8A5A3C') + syrups + pmShelf(89, 66, 52, '#8A5A3C') + pearlJars;

  const layerBack = pmRoom(wallMain, wallLower, floorMain, floorSeam) + wallLines + lamps + menuBoard + syrupShelves;

  // ===== LAYER 2: MIDGROUND (Barista + Tea Counter + Sealer Machine + Stainless Tea Barrels) =====
  const barista = lit
    ? drawCharacter({
        x: 20,
        y: 90,
        scale: 0.34,
        top: '#D98A7A',
        legs: '#47566E',
        hairStyle: 'fringe',
        back: 'tails',
        hc: '#4A3125',
        acc: ['apron'],
        mood: 'happy',
        prop: 'cup',
        shadow: false
      })
    : '';

  const counter = `
    <g>
      ${pmSh(pmR(6, 91, 74, 4), 0.24)}
      ${pmK(pmR(5, 65, 75, 27), lit ? '#C77B68' : '#745B54', 1.15)}
      ${pmSh(pmR(5, 65, 75, 5.5), 0.2)}
      ${pmF(pmC(16, 81, 3.6) + pmC(28, 83, 4.4) + pmC(41, 80, 3.6) + pmC(54, 83, 4.4) + pmC(67, 80, 3.4), '#5E3427')}
      ${pmF(pmR(5, 89, 75, 3), '#8E4E3E')}
      ${pmK(pmR(3, 61, 79, 4.5), lit ? '#F6EFE0' : '#9B968D', 1.1)}
      <!-- 2 Stainless Steel Tea Dispensers -->
      ${[34, 44]
        .map(
          (tx) =>
            pmK(pmR(tx, 47, 8.5, 14), lit ? '#C7CECC' : '#7B807F', 0.95) +
            pmSh(pmR(tx + 5.5, 47, 3, 14), 0.2) +
            pmK(pmR(tx - 0.5, 45, 9.5, 2.5), '#4A4E50', 0.85) +
            pmL(`M${tx + 4.2} 57v3`, PM_INK, 1.3)
        )
        .join('')}
      <!-- Cup Sealer Machine -->
      <g transform="translate(55 40)">
        ${pmK('M2 0h19q2 0 2 2v11H0V2q0-2 2-2z', lit ? '#DFE5E2' : '#858B89', 1.1)}
        ${pmF(pmR(3, 3, 11, 4.5), '#C84637')}
        ${pmF(pmC(18.5, 5.2, 1.7), lit ? '#2A9D8F' : '#4E5855')}
        ${pmSh('M17 0h4q2 0 2 2v11h-6z', 0.18)}
        ${pmK(pmR(15, 13, 6, 8), '#A5AEAF', 0.95)}
        ${pmK(pmR(1, 19, 21, 2.5), '#858E90', 0.9)}
        ${pmL('M1 4l-4.5-4.5', PM_INK, 2.4)}
        ${pmF(pmC(-3.5, -0.5, 2.1), '#C84637')}
        ${miniCup(8.5, 20, '#C27D4B', 0.6)}
      </g>
    </g>
  `;

  // Side menu stand on right floor
  const standBoard = `
    <g transform="translate(126 78)">
      ${pmK('M0 18l2-16h12l2 16z', '#7B4A38', 1)}
      ${pmF('M3.2 4.5h9.6l1 10.5H2.2z', '#EFE8D8')}
      ${miniCup(8, 14.5, '#C27D4B', 0.52)}
    </g>
  `;

  const layerMid = barista + counter + standBoard;

  // ===== LAYER 3: FOREGROUND (3 Queued Customers Holding Boba Cups + Storefront Frame) =====
  const frontCustomers = lit
    ? drawCharacter({
        x: 64,
        y: 100,
        scale: 0.33,
        top: '#EFE8D8',
        legs: '#3B4C6E',
        skirt: true,
        hairStyle: 'bob',
        hc: '#3B2820',
        mood: 'happy',
        prop: 'cup'
      }) +
      drawCharacter({
        x: 94,
        y: 101,
        scale: 0.335,
        top: '#3D7E76',
        legs: '#343A46',
        hairStyle: 'side',
        hc: '#2A2220',
        acc: ['tie'],
        skin: 1,
        mood: 'happy',
        prop: 'cup'
      }) +
      drawCharacter({
        x: 122,
        y: 99,
        scale: 0.325,
        flip: true,
        top: '#D98E2B',
        legs: '#464252',
        hairStyle: 'spiky',
        hc: '#33251E',
        acc: ['hood'],
        glasses: true,
        skin: 1,
        mood: 'main',
        prop: 'cup'
      })
    : pmVacantOverlay();

  const bobaBadgeIcon = lit
    ? pmNeon('M-3.5-3h7L2.5 5h-5zM0.8-3l1.6-3.2', '#FFB86C', true)
    : `<path d="M-3.5-3h7L2.5 5h-5z" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const storefrontFrame =
    pmPosts('#5D3D2E') +
    pmAwning(lit ? '#8E4D3B' : '#4E3A34', lit ? '#EFE7D6' : '#969083', lit ? '#D98E2B' : '#786853') +
    pmSign('ชานมไข่มุก', '#2E2725', 86, '#E0A443', lv, lit, bobaBadgeIcon);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ร้านชานมไข่มุก เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontCustomers}${storefrontFrame}</g>
    </svg>
  `;
}

/**
 * Round 1 F1 Front Shop — `art_gallery` (แกลเลอรี / ร้านถ่ายเอกสารบังหน้า)
 * Full 3-layer Paper Mall 148x102 diorama: satirical taped-banana & abstract frames + spotlights > reception desk, photocopier, sculpture & curator > 3 baffled visitors.
 */
export function renderArtGalleryDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#E4DFD4' : '#71706B';
  const wallLower = lit ? '#C4BDB0' : '#575652';
  const floorMain = lit ? '#DFD8C8' : '#66635C';
  const floorSeam = lit ? '#B6AE9E' : '#4B4944';

  // ===== LAYER 1: BACK WALL (Track spotlights + 3 satirical artworks) =====
  const trackRail =
    pmL('M12 31h124', '#3A343C', 1.8) +
    [48, 82, 114]
      .map(
        (sx) =>
          (lit ? pmSpot(sx, '#FFF2C2') : '') +
          pmK(pmR(sx - 3, 29.5, 6, 4), '#3A343C', 0.9) +
          pmF(pmR(sx - 1.8, 33.5, 3.6, 1.3), lit ? '#FFE066' : '#5C5B58')
      )
      .join('');

  // Artwork 1: Taped Banana ("งานศิลป์ 5 ล้าน")
  const bananaFrame = `
    <g transform="translate(36 37)">
      ${pmSh(pmR(1.5, 1.5, 24, 21), 0.2)}
      ${pmK(pmR(0, 0, 24, 21), '#5C4432', 1.1)}
      ${pmF(pmR(2.5, 2.5, 19, 16), '#FAF6EC')}
      <path d="M7 13Q12 15.5 17 8.5" fill="none" stroke="#E0A82E" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="9.5" y1="7.5" x2="14.5" y2="14.5" stroke="#9AA0A3" stroke-width="2.6"/>
    </g>
  `;

  // Artwork 2: Abstract Modern Canvas
  const abstractFrame = `
    <g transform="translate(67 36)">
      ${pmSh(pmR(1.5, 1.5, 28, 23), 0.2)}
      ${pmK(pmR(0, 0, 28, 23), '#3D3240', 1.1)}
      ${pmF(pmR(2.5, 2.5, 23, 18), '#F4EFE4')}
      ${pmF(pmC(10, 10, 4.2), '#C84637')}
      <polygon points="15,17 22,17 18.5,8" fill="#2A9D8F"/>
      ${pmL('M5 16Q11 11 16 15T23 10', PM_INK, 1.1)}
    </g>
  `;

  // Artwork 3: Minimalist Dot Frame
  const dotFrame = `
    <g transform="translate(102 38)">
      ${pmSh(pmR(1.5, 1.5, 21, 18), 0.2)}
      ${pmK(pmR(0, 0, 21, 18), '#8C6B42', 1)}
      ${pmF(pmR(2.2, 2.2, 16.6, 13.6), '#FAF6EC')}
      <circle cx="10.5" cy="9" r="1.8" fill="${PM_INK}"/>
      <line x1="6" y1="13.2" x2="15" y2="13.2" stroke="#A89F92" stroke-width="0.9"/>
    </g>
  `;

  const layerBack =
    pmRoom(wallMain, wallLower, floorMain, floorSeam) +
    pmL('M2 68h144', lit ? '#ACA598' : '#4A4945', 1) +
    trackRail +
    bananaFrame +
    abstractFrame +
    dotFrame;

  // ===== LAYER 2: MIDGROUND (Curator + Reception Desk + Pedestal Sculpture + Office Photocopier) =====
  const curator = lit
    ? drawCharacter({
        x: 20,
        y: 90,
        scale: 0.34,
        top: '#3B3442',
        legs: '#2A2730',
        hairStyle: 'bun',
        hc: '#2E2528',
        acc: ['collar'],
        glasses: true,
        mood: 'main',
        prop: 'clip',
        shadow: false
      })
    : '';

  // Reception desk (left)
  const receptionDesk = `
    <g transform="translate(5 67)">
      ${pmSh(pmR(1.5, 23, 30, 3), 0.22)}
      ${pmK(pmR(0, 3, 30, 22), '#4D4250', 1.1)}
      ${pmSh(pmR(0, 3, 30, 4.5), 0.2)}
      ${pmK(pmR(-1, 0, 32, 4), '#D8C8B0', 1.1)}
      ${pmK(pmR(14, -6, 13, 6), '#F8F3E6', 0.9)}
      <text x="20.5" y="-1.8" text-anchor="middle" fill="${PM_INK}" font-size="3.4" font-weight="800">ถ่ายเอกสาร</text>
    </g>
  `;

  // Pedestal Sculpture + Velvet Rope (center)
  const sculpture = `
    <g transform="translate(68 62)">
      ${pmSh(pmR(2, 28, 22, 3), 0.2)}
      ${pmK(pmR(2, 13, 20, 17), '#E6DFD0', 1.1)}
      ${pmSh(pmR(16, 13, 6, 17), 0.14)}
      <polygon points="12,1 20,13 4,13" fill="#6D597A" stroke="${PM_INK}" stroke-width="1.1" stroke-linejoin="round"/>
      <circle cx="12" cy="1.5" r="3" fill="#E8B84A" stroke="${PM_INK}" stroke-width="0.9"/>
      <!-- Velvet Rope Stanchions -->
      ${pmL('M-6 27v-10M28 27v-10', '#B5893D', 1.6)}
      ${pmL('M-6 20Q11 26 28 20', '#B83A32', 1.5)}
    </g>
  `;

  // Office Photocopier (right — cheeky front-business cover!)
  const photocopier = `
    <g transform="translate(115 62)">
      ${pmSh(pmR(2, 28, 26, 3), 0.22)}
      ${pmK(pmR(1, 5, 25, 25), lit ? '#DDD7CA' : '#85837B', 1.1)}
      ${pmK(pmR(0, 2, 27, 4), lit ? '#B7B3AA' : '#6A6964', 1)}
      ${pmF(pmR(4, 9, 14, 3), '#3A3E40')}
      ${pmF(pmC(21.5, 10.5, 1.5), lit ? '#2A9D8F' : '#525957')}
      ${pmK(pmR(4, 15, 19, 5.5) + pmR(4, 22, 19, 5.5), lit ? '#F2ECE0' : '#96938B', 0.85)}
      <!-- Printed Sheet Tray -->
      ${pmK('M-4 11h5v2.5h-5z', '#FFFDF7', 0.8)}
    </g>
  `;

  const layerMid = curator + receptionDesk + sculpture + photocopier;

  // ===== LAYER 3: FOREGROUND (3 Baffled Art Visitors + Gallery Frame & Signboard) =====
  const frontVisitors = lit
    ? drawCharacter({
        x: 49,
        y: 100,
        scale: 0.335,
        top: '#C8A67A',
        legs: '#46424B',
        hairStyle: 'thin',
        hc: '#6E665E',
        acc: ['cardigan'],
        glasses: true,
        skin: 1,
        mood: 'confused',
        prop: 'bag'
      }) +
      drawCharacter({
        x: 84,
        y: 101,
        scale: 0.33,
        top: '#84587B',
        legs: '#353144',
        skirt: true,
        hairStyle: 'side',
        back: 'long',
        hc: '#4A2C3B',
        mood: 'confused',
        prop: 'phone'
      }) +
      drawCharacter({
        x: 112,
        y: 99,
        scale: 0.325,
        flip: true,
        top: '#4F7E70',
        legs: '#3A434E',
        hairStyle: 'short',
        hc: '#2A2220',
        skin: 2,
        mood: 'confused',
        prop: 'cup'
      }) +
      // Tiny puzzled "?" cues above visitors
      `<text x="59" y="54" fill="#6D597A" stroke="${PM_CREAM}" stroke-width="2" paint-order="stroke" font-size="8" font-weight="800">?</text>
       <text x="94" y="56" fill="#C84637" stroke="${PM_CREAM}" stroke-width="2" paint-order="stroke" font-size="7.5" font-weight="800">?</text>`
    : pmVacantOverlay();

  const galleryBadgeIcon = lit
    ? pmNeon('M-4.5-3.5h9v7h-9z', '#E0A4F0', true) + `<circle cx="0" cy="0" r="1.6" fill="#FFE066"/>`
    : `<rect x="-4.5" y="-3.5" width="9" height="7" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  // Gallery architectural fascia (sleek dark plum beam + gold line + signboard)
  const galleryFascia =
    pmPosts('#3E3342') +
    pmSh(pmR(2, 16, 144, 3.5), 0.2) +
    pmK(pmR(2, 2, 144, 14), lit ? '#3F3344' : '#353238', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.16"') +
    pmL('M2 16h144', lit ? PM_GOLD : '#7A746C', 1.6) +
    pmSign('แกลเลอรี', '#2A252E', 84, '#E0A443', lv, lit, galleryBadgeIcon);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="แกลเลอรีบังหน้า เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontVisitors}${galleryFascia}</g>
    </svg>
  `;
}

/**
 * Round 2 F2-F4 Ops Room — `parcel_call` (ห้องโทรพัสดุตกค้าง)
 * Full 3-layer Paper Mall 148x102 diorama:
 * - Back: Whiteboard with "พัสดุติดศุลกากร" script post-its, wall clock, piled cardboard parcel boxes, dim neon tube
 * - Mid: Row of partitioned call-center desks, glowing computer monitors, landline phones & SIM card tray
 * - Front: 4 headset-wearing call agents (2 seated behind partitions + 2 gesturing upfront) with live call signal waves
 */
export function renderParcelCallDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#DAD0C0' : '#6F6C66';
  const wallLower = lit ? '#AC9E8D' : '#524F4A';
  const floorMain = lit ? '#D4C8B5' : '#615E57';
  const floorSeam = lit ? '#A89B87' : '#4A4742';

  // ===== LAYER 1: BACK WALL (Dim neon, wall clock, whiteboard with post-it scripts, stacked parcel boxes) =====
  const dimNeon =
    (lit ? pmSpot(54, '#FFE7A8') + pmSpot(100, '#FFE7A8') : '') +
    pmL('M40 27v4M86 27v4', PM_INK, 1) +
    pmNeon('M32 31.5h62', '#F2C879', lit);

  // Wall clock (top left)
  const wallClock = `
    <g transform="translate(17 42)">
      <circle r="6.3" fill="${lit ? '#F6F0E2' : '#8A8881'}" stroke="${PM_INK}" stroke-width="1.1"/>
      <line x1="0" y1="0" x2="0" y2="-3.5" stroke="${PM_INK}" stroke-width="1.1" stroke-linecap="round"/>
      <line x1="0" y1="0" x2="2.8" y2="1.6" stroke="#C84637" stroke-width="1" stroke-linecap="round"/>
      <circle r="0.9" fill="${PM_INK}"/>
    </g>
  `;

  // Script Whiteboard ("พัสดุติดศุลกากร") with colorful sticky notes
  const whiteBoard = `
    <g transform="translate(28 35)">
      ${pmSh(pmR(1.6, 1.6, 70, 23), 0.22)}
      ${pmK(pmR(0, 0, 70, 23), lit ? '#F7F3E8' : '#96948D', 1.1)}
      ${pmK(pmR(0, 0, 70, 6.2), lit ? '#3A322C' : '#4B4845', 0.9)}
      <text x="35" y="4.7" text-anchor="middle" fill="${lit ? '#FFE066' : '#A9A295'}" font-size="4.4" font-weight="800">สคริปต์: พัสดุติดศุลกากร</text>
      <!-- Sticky notes pinned to whiteboard -->
      ${pmK(pmR(3.5, 8.2, 14, 11), lit ? '#FCE277' : '#8F8974', 0.75)}
      ${pmL('M5.5 11.5h10M5.5 14h8M5.5 16.5h9', '#7D5A20', 0.8)}
      ${pmK(pmR(20, 8.5, 14.5, 10.5), lit ? '#F6A598' : '#8A7370', 0.75)}
      ${pmL('M22 11.5h10M22 14.2h9M22 16.5h7', '#7A2A22', 0.8)}
      ${pmK(pmR(37, 8.2, 14, 11), lit ? '#9ADCD2' : '#6B7E7B', 0.75)}
      ${pmL('M39 11.5h10M39 14.2h8', '#235952', 0.8)}
      ${pmK(pmR(53.5, 8.8, 13, 10), lit ? '#FCE277' : '#8F8974', 0.75)}
      ${pmL('M55.5 12h9M55.5 15h7', '#7D5A20', 0.8)}
      <!-- Marker tray -->
      ${pmK(pmR(8, 22.5, 54, 2.2), '#8E887E', 0.8)}
      ${pmF(pmR(14, 21.4, 8, 1.3), '#C84637') + pmF(pmR(26, 21.4, 8, 1.3), '#2A9D8F')}
    </g>
  `;

  // Piled cardboard parcel boxes against right wall
  const parcelPile = `
    <g transform="translate(104 42)">
      <!-- Bottom large box -->
      ${pmSh(pmR(2, 42, 36, 3.5), 0.24)}
      ${pmK(pmR(4, 25, 34, 19), lit ? '#C79B63' : '#74624D', 1.1)}
      ${pmF(pmR(4, 33, 34, 3), lit ? '#EFE4C8' : '#8E877B')}
      ${pmF(pmR(8, 28, 10, 4.5), '#FFFDF7')}
      ${pmL('M9.5 30h7M9.5 31.5h5', PM_INK, 0.7)}
      <!-- Middle tilted/offset box -->
      ${pmK(pmR(10, 11, 26, 14.5), lit ? '#D6AC72' : '#7E6D57', 1.05)}
      ${pmF(pmR(21, 11, 4, 14.5), lit ? '#EFE4C8' : '#8E877B')}
      ${pmK(pmR(12.5, 14, 7, 4), '#C84637', 0.7)}
      <!-- Top small parcel -->
      ${pmK(pmR(16, 1, 17, 10), lit ? '#BE8E54' : '#6A5A46', 1)}
      ${pmF(pmR(23, 1, 3, 10), lit ? '#EFE4C8' : '#8E877B')}
      <!-- Side slim box -->
      ${pmK(pmR(0, 30, 11, 14), lit ? '#B7884F' : '#655644', 1)}
    </g>
  `;

  const layerBack = pmRoom(wallMain, wallLower, floorMain, floorSeam) + dimNeon + wallClock + whiteBoard + parcelPile;

  // ===== LAYER 2: MIDGROUND (2 Seated Agents behind partitions + Call-Center Desks, Monitors, Landlines & SIM Pile) =====
  const backAgents = lit
    ? drawCharacter({
        x: 25,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        top: '#4F6E7A',
        legs: '#343A46',
        hairStyle: 'short',
        hc: '#2B2420',
        acc: ['headset', 'tie'],
        mood: 'focused',
        shadow: false
      }) +
      drawCharacter({
        x: 75,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        flip: true,
        top: '#C8785A',
        legs: '#3A3E4A',
        hairStyle: 'bun',
        hc: '#3D2A22',
        acc: ['headset', 'collar'],
        skin: 1,
        mood: 'angry',
        shadow: false
      })
    : '';

  // Partitioned call-center desk row (left & center bays)
  const callDesks = `
    <g>
      <!-- Acoustic Cubicle Partitions -->
      ${pmK(pmR(44, 54, 4.5, 36), lit ? '#687C78' : '#46504E', 1)}
      ${pmK(pmR(94, 54, 4.5, 36), lit ? '#687C78' : '#46504E', 1)}
      <!-- Desk Body & Top -->
      ${pmSh(pmR(6, 89, 104, 3.5), 0.24)}
      ${pmK(pmR(6, 70, 102, 20), lit ? '#7B634E' : '#4E4339', 1.1)}
      ${pmSh(pmR(6, 70, 102, 4), 0.2)}
      ${pmK(pmR(4, 67, 106, 3.8), lit ? '#C69D72' : '#7B6955', 1.1)}
      <!-- Computer Monitors (2 screens) -->
      ${[12, 56]
        .map(
          (mx) => `
          <g transform="translate(${mx} 55)">
            ${pmK(pmR(0, 0, 18, 11.5), '#2C3136', 1)}
            ${pmF(pmR(1.6, 1.6, 14.8, 8.2), lit ? '#3A6B68' : '#3E4345')}
            ${
              lit
                ? pmL('M3.2 4.2h9M3.2 6.6h11M3.2 8.6h6', '#A8F0E2', 0.9)
                : ''
            }
            ${pmK(pmR(7.5, 11.5, 3, 2.5) + pmR(5, 13.5, 8, 1.5), '#3A3F45', 0.8)}
          </g>
        `
        )
        .join('')}
      <!-- Landline Desk Phones -->
      ${[32, 81]
        .map(
          (px) => `
          <g transform="translate(${px} 62)">
            ${pmK(pmR(0, 2, 10, 5.2), '#2C3034', 0.9)}
            ${pmK('M-0.5 2q5-3.2 11 0v2h-11z', '#42484E', 0.85)}
            ${pmF(pmC(7.5, 4.5, 1), lit ? '#E05A47' : '#555')}
          </g>
        `
        )
        .join('')}
      <!-- Stack of Ghost SIM Cards on right end of desk -->
      <g transform="translate(99 61)">
        ${pmK(pmR(0, 2.5, 9, 4.5), lit ? '#F2D07A' : '#85785B', 0.8)}
        ${pmK(pmR(1.5, 0.5, 9, 4.5), lit ? '#6FE3D2' : '#5A7570', 0.8)}
        ${pmF(pmR(4, 1.8, 3.5, 2.2), '#D98E2B')}
      </g>
    </g>
  `;

  const layerMid = backAgents + callDesks;

  // ===== LAYER 3: FOREGROUND (2 Expressive Headset Callers + Call Signal Waves + Office Fascia) =====
  const callWaves = (wx, wy, flipX = false) =>
    `<g transform="translate(${wx} ${wy}) scale(${flipX ? -1 : 1} 1)">
      <path d="M0 0q4.5-3.2 5.5 2.2" fill="none" stroke="${PM_CREAM}" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M0 0q4.5-3.2 5.5 2.2" fill="none" stroke="#C84637" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M2.8-3.6q7-4.8 8.5 3.4" fill="none" stroke="${PM_CREAM}" stroke-width="3" stroke-linecap="round"/>
      <path d="M2.8-3.6q7-4.8 8.5 3.4" fill="none" stroke="#D98E2B" stroke-width="1.5" stroke-linecap="round"/>
    </g>`;

  const frontAgents = lit
    ? drawCharacter({
        x: 45,
        y: 100,
        scale: 0.335,
        top: '#EFE7D6',
        legs: '#353C4A',
        hairStyle: 'spiky',
        hc: '#2A221E',
        acc: ['headset', 'tie', 'vest'],
        skin: 1,
        mood: 'focused',
        prop: 'clip'
      }) +
      drawCharacter({
        x: 102,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#B84B3E',
        legs: '#343A46',
        hairStyle: 'side',
        hc: '#3B2B22',
        acc: ['headset'],
        glasses: true,
        mood: 'angry',
        prop: 'handset'
      }) +
      callWaves(56, 48, false) +
      callWaves(91, 48, true)
    : pmVacantOverlay();

  const parcelBadgeIcon = lit
    ? pmNeon('M-3.5-3.5q-2 4 3 7.5M1.5-3q3 0 3 3', '#FFB454', true)
    : `<circle cx="0" cy="0" r="3.6" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const officeFascia =
    pmPosts('#443B34') +
    pmSh(pmR(2, 16, 144, 3.5), 0.2) +
    pmK(pmR(2, 2, 144, 14), lit ? '#3C3530' : '#312E2C', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.16"') +
    pmL('M2 16h144', lit ? '#D98E2B' : '#7A746C', 1.6) +
    pmSign('ห้องโทรพัสดุ', '#2A2623', 88, '#E0A443', lv, lit, parcelBadgeIcon);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องโทรพัสดุตกค้าง เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontAgents}${officeFascia}</g>
    </svg>
  `;
}

/**
 * Round 2 F2-F4 Ops Room — `romance_chat` (ห้องหลอกรักออนไลน์)
 * Full 3-layer Paper Mall 148x102 diorama:
 * - Back: Fake handsome/pretty profile photo board, dim pink/purple neon tubes, standing ring light
 * - Mid: Long workstation with pink heart-chat monitors + multi-phone stand rack + 2 focused typists behind desk
 * - Front: 2 dead-serious satirical operators (mustachioed uncle & bespectacled guy) furiously texting sweet hearts
 */
export function renderRomanceChatDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#DCCBD6' : '#6A6168';
  const wallLower = lit ? '#A1879A' : '#4E444C';
  const floorMain = lit ? '#D4C6D0' : '#5E565C';
  const floorSeam = lit ? '#A795A2' : '#463F45';

  const tinyHeart = (hx, hy, sc = 1, fill = '#FF6BA8', outline = false) =>
    `<path d="M0 3.2L-3.2 0.2A2 2 0 0 1 0-1.8A2 2 0 0 1 3.2 0.2Z" transform="translate(${hx} ${hy}) scale(${sc})" fill="${fill}"${
      outline ? ` stroke="${PM_CREAM}" stroke-width="1.3" paint-order="stroke"` : ''
    }/>`;

  // ===== LAYER 1: BACK WALL (Dim pink/purple neon, fake profile poster wall, standing ring light) =====
  const dimNeon =
    (lit ? pmSpot(48, '#FFB8D9') + pmSpot(104, '#D9B8FF') : '') +
    pmNeon('M34 31.5h32', '#FF7EB6', lit) +
    pmNeon('M82 31.5h32', '#C78BFF', lit);

  // Standing Ring Light on tripod (far left)
  const ringLight = `
    <g transform="translate(17 38)">
      ${pmL('M0 15v32M0 37l-6 11M0 37l6 11', '#322B33', 1.4)}
      <circle cx="0" cy="8" r="7.5" fill="none" stroke="${PM_INK}" stroke-width="3.4"/>
      <circle cx="0" cy="8" r="7.5" fill="none" stroke="${lit ? '#FFF2F8' : '#7D767B'}" stroke-width="2.1"/>
      ${lit ? '<circle cx="0" cy="8" r="5.5" fill="#FFE0F0" opacity="0.28"/>' : ''}
      <!-- Phone clip in center of ring light -->
      ${pmK(pmR(-1.8, 5.5, 3.6, 5.5), '#2C2830', 0.7)}
    </g>
  `;

  // Fake Profile Photo Board (handsome / pretty catfish portraits pinned across back wall)
  const profileBoard = `
    <g transform="translate(32 35)">
      ${pmSh(pmR(1.6, 1.6, 82, 23), 0.22)}
      ${pmK(pmR(0, 0, 82, 23), lit ? '#46374A' : '#3E3640', 1.1)}
      <!-- 4 Catfish Profile Polaroids -->
      ${[
        [3.5, '#F8D8C0', '#2E2320', '#3C587A', '#FFE3F0'],
        [23, '#F4D0BA', '#6A3B2E', '#D85A8A', '#F3E3FF'],
        [42.5, '#E8C2A2', '#3A2E28', '#2A7A70', '#FFE3F0'],
        [62, '#F7D7C2', '#523442', '#C86D52', '#F3E3FF']
      ]
        .map(
          ([px, skin, hair, outfit, bg], idx) => `
          <g transform="translate(${px} 2.6)">
            ${pmK(pmR(0, 0, 16.5, 17.5), '#FFFDF7', 0.8)}
            ${pmF(pmR(1.4, 1.4, 13.7, 11.5), lit ? bg : '#736D73')}
            <!-- Mini idealized portrait -->
            ${pmF(`M3.5 12.9q4.8-4.5 9.5 0z`, outfit)}
            <circle cx="8.2" cy="6.6" r="3.2" fill="${skin}"/>
            <path d="${
              idx % 2 === 1 ? 'M4.5 7Q4.5 2.5 8.2 2.5T12 7L12.6 11H3.8Z' : 'M5 5.8Q5 2.6 8.2 2.6T11.4 5.8Z'
            }" fill="${hair}"/>
            ${tinyHeart(13.2, 3.3, 0.55, lit ? '#FF5E9E' : '#80757A')}
            ${pmL('M3 15.2h10.5', '#B09AA8', 0.85)}
          </g>
        `
        )
        .join('')}
    </g>
  `;

  // Pink heart neon wall poster (far right)
  const heartPoster = `
    <g transform="translate(119 37)">
      ${pmSh(pmR(1.4, 1.4, 21, 20), 0.2)}
      ${pmK(pmR(0, 0, 21, 20), '#2E2433', 1)}
      ${tinyHeart(10.5, 10, 1.5, lit ? '#FF7EB6' : '#736570')}
      <text x="10.5" y="17.8" text-anchor="middle" fill="${lit ? '#FFE0F0' : '#968B92'}" font-size="3.6" font-weight="800">VIP รักแท้</text>
    </g>
  `;

  const layerBack = pmRoom(wallMain, wallLower, floorMain, floorSeam) + dimNeon + ringLight + profileBoard + heartPoster;

  // ===== LAYER 2: MIDGROUND (2 Focused Operators + Long Chat Workstation with Heart Monitors & Multi-Phone Rack) =====
  const backOperators = lit
    ? drawCharacter({
        x: 34,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        top: '#5A677A',
        legs: '#323640',
        hairStyle: 'thin',
        hc: '#4A433E',
        glasses: true,
        mustache: true,
        skin: 1,
        mood: 'focused',
        shadow: false
      }) +
      drawCharacter({
        x: 80,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        flip: true,
        top: '#4F5A4A',
        legs: '#343840',
        hairStyle: 'short',
        hc: '#2B2420',
        acc: ['vest'],
        glasses: true,
        mood: 'focused',
        shadow: false
      })
    : '';

  // Long desk with 3 pink heart-chat monitors + multi-phone stand rack
  const chatDesk = `
    <g>
      ${pmSh(pmR(14, 89, 124, 3.5), 0.24)}
      ${pmK(pmR(14, 70, 122, 20), lit ? '#5A4A5D' : '#433B45', 1.1)}
      ${pmSh(pmR(14, 70, 122, 4), 0.2)}
      ${pmK(pmR(12, 67, 126, 3.8), lit ? '#B89EB0' : '#6E626B', 1.1)}
      <!-- 3 Chat Monitors displaying Pink Heart Chat UI -->
      ${[19, 53, 84]
        .map(
          (mx) => `
          <g transform="translate(${mx} 54.5)">
            ${pmK(pmR(0, 0, 20, 12), '#28242E', 1)}
            ${pmF(pmR(1.6, 1.6, 16.8, 8.6), lit ? '#4B2A42' : '#3C3840')}
            ${
              lit
                ? tinyHeart(6.2, 5.8, 0.9, '#FF7EB6') +
                  pmL('M10.5 4.3h6M10.5 6.8h5M10.5 8.8h4', '#FFD2E8', 0.9)
                : ''
            }
            ${pmK(pmR(8.5, 12, 3, 2.5) + pmR(6, 14, 8, 1.5), '#3A3542', 0.8)}
          </g>
        `
        )
        .join('')}
      <!-- Multi-Phone Stand Rack (4 phones lined up for mass catfishing) -->
      <g transform="translate(108 55)">
        ${pmK(pmR(0, 10, 26, 3.2), '#3D3542', 0.9)}
        ${[1.5, 7.8, 14.1, 20.4]
          .map(
            (px, i) => `
            ${pmK(pmR(px, 0.5, 5, 10), '#242029', 0.85)}
            ${pmF(pmR(px + 0.9, 1.6, 3.2, 7.6), lit ? (i % 2 === 0 ? '#FF85B8' : '#C996FF') : '#4D4852')}
          `
          )
          .join('')}
      </g>
    </g>
  `;

  const layerMid = backOperators + chatDesk;

  // ===== LAYER 3: FOREGROUND (2 Dead-Serious Operators Texting Sweet Hearts + Floating Hearts + Neon Fascia) =====
  const frontOperators = lit
    ? drawCharacter({
        x: 56,
        y: 100,
        scale: 0.34,
        top: '#EFE8D8',
        legs: '#3A3E4A',
        hairStyle: 'thin',
        hc: '#4A433E',
        acc: ['tie', 'cardigan'],
        glasses: true,
        mustache: true,
        skin: 1,
        mood: 'focused',
        prop: 'phoneHeart'
      }) +
      drawCharacter({
        x: 104,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#635375',
        legs: '#2F3340',
        hairStyle: 'spiky',
        hc: '#262024',
        acc: ['vest', 'tie'],
        glasses: true,
        mood: 'focused',
        prop: 'phoneHeart'
      }) +
      // Floating sweet hearts contrasting with their dead-serious faces
      tinyHeart(69, 54, 1.1, '#FF5E9E', true) +
      tinyHeart(75, 48, 0.8, '#FF94C2', true) +
      tinyHeart(90, 52, 1.0, '#FF5E9E', true)
    : pmVacantOverlay();

  const romanceBadgeIcon = lit
    ? pmNeon('M0 3.4L-3.6 0.2A2.2 2.2 0 0 1 0-2A2.2 2.2 0 0 1 3.6 0.2Z', '#FF7EB6', true)
    : `<path d="M0 3.4L-3.6 0.2A2.2 2.2 0 0 1 0-2A2.2 2.2 0 0 1 3.6 0.2Z" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const romanceFascia =
    pmPosts('#423447') +
    pmSh(pmR(2, 16, 144, 3.5), 0.2) +
    pmK(pmR(2, 2, 144, 14), lit ? '#3B2D40' : '#312A33', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.16"') +
    pmL('M2 16h144', lit ? '#FF7EB6' : '#7A746C', 1.6) +
    pmSign('แชตหลอกรัก', '#2B222E', 88, '#FF7EB6', lv, lit, romanceBadgeIcon);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องหลอกรักออนไลน์ เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontOperators}${romanceFascia}</g>
    </svg>
  `;
}

/**
 * Round 3 F2-F4 Ops Room — `crypto_desk` (ห้องคริปโต / หุ้นทิพย์)
 * Full 3-layer Paper Mall 148x102 diorama:
 * - Back: Giant wall monitor with fake soaring green candlestick chart, dim neon "กำไร 300%" sign, 3 world clocks
 * - Mid: Trader desks lined with multi-monitors & coffee mugs + 2 suited traders behind desks
 * - Front: 2 hyped suited/tied crypto pitchers pointing at charts & pitching on phone with green profit cues
 */
export function renderCryptoDeskDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#CEDAD4' : '#636966';
  const wallLower = lit ? '#8FA39C' : '#4A504E';
  const floorMain = lit ? '#C8D0CC' : '#575C5A';
  const floorSeam = lit ? '#9CA8A3' : '#424745';

  // ===== LAYER 1: BACK WALL (3 World Clocks, Giant Fake-Green Candlestick Monitor, Dim Neon "กำไร 300%") =====
  const dimLights =
    (lit ? pmSpot(64, '#C8FFE0') + pmSpot(112, '#FFEBA8') : '') +
    pmNeon('M48 30.5h56', '#4ADE80', lit);

  // 3 World Clocks (NY / LDN / BKK) on left wall
  const worldClocks = [
    [13, 'NY', -2.5, -1.5],
    [25, 'LN', 2.2, -2],
    [37, 'BK', 0.5, 2.6]
  ]
    .map(
      ([cx, lbl, hx, hy]) => `
      <g transform="translate(${cx} 39)">
        <circle r="4.8" fill="${lit ? '#F5F2E6' : '#858882'}" stroke="${PM_INK}" stroke-width="0.95"/>
        <line x1="0" y1="0" x2="0" y2="-2.6" stroke="${PM_INK}" stroke-width="0.9" stroke-linecap="round"/>
        <line x1="0" y1="0" x2="${hx}" y2="${hy}" stroke="#C84637" stroke-width="0.85" stroke-linecap="round"/>
        <circle r="0.7" fill="${PM_INK}"/>
        <text x="0" y="8.2" text-anchor="middle" fill="${lit ? '#2B3834' : '#A6ABA8'}" font-size="3.2" font-weight="800">${lbl}</text>
      </g>
    `
    )
    .join('');

  // Giant Wall Monitor showing fake soaring green candlestick chart
  const giantMonitor = `
    <g transform="translate(45 34)">
      ${pmSh(pmR(1.6, 1.6, 64, 24), 0.24)}
      ${pmK(pmR(0, 0, 64, 24), '#232A2C', 1.15)}
      ${pmF(pmR(2, 2, 60, 20), lit ? '#162825' : '#353B3A')}
      <!-- Grid lines -->
      ${pmL('M2 8h60M2 14h60M18 2v20M34 2v20M50 2v20', lit ? '#24453E' : '#444A49', 0.7)}
      ${
        lit
          ? `<!-- Fake Soaring Green Candlesticks -->
             ${[
               [6, 16, 4.5],
               [13, 14, 5.5],
               [20, 12.5, 6],
               [27, 10.5, 6.5],
               [34, 8.5, 7],
               [41, 6, 8],
               [48, 4, 8.5],
               [55, 2.8, 7.5]
             ]
               .map(
                 ([bx, by, bh]) =>
                   pmL(`M${bx + 2} ${by - 1.5}v${bh + 3}`, '#86EFAC', 0.85) +
                   pmF(pmR(bx, by, 4, bh), '#22C55E')
               )
               .join('')}
             <!-- Golden Pump Trend Arrow -->
             <path d="M5 19L24 14L40 9L57 4" fill="none" stroke="#FFE066" stroke-width="1.5" stroke-linecap="round"/>
             <polygon points="59,3 54,3.2 57.5,6.8" fill="#FFE066"/>`
          : pmL('M6 16h52', '#5B6260', 1.1)
      }
    </g>
  `;

  // Dim Neon Sign "กำไร 300%" / "TO THE MOON" on right wall
  const neonProfitSign = `
    <g transform="translate(113 35)">
      ${pmSh(pmR(1.4, 1.4, 28, 22), 0.24)}
      ${pmK(pmR(0, 0, 28, 22), '#1F2729', 1.1)}
      ${pmL(pmR(1.8, 1.8, 24.4, 18.4), lit ? '#4ADE80' : '#5C6662', 1.1)}
      <text x="14" y="8.4" text-anchor="middle" fill="${lit ? '#86EFAC' : '#8A928E'}" font-size="3.9" font-weight="800">TO THE MOON</text>
      <line x1="4" y1="10.8" x2="24" y2="10.8" stroke="${lit ? '#FFE066' : '#666B68'}" stroke-width="0.8"/>
      <text x="14" y="16.8" text-anchor="middle" fill="${lit ? '#FFE066' : '#969386'}" font-size="5.2" font-weight="800">กำไร 300%</text>
    </g>
  `;

  const layerBack = pmRoom(wallMain, wallLower, floorMain, floorSeam) + dimLights + worldClocks + giantMonitor + neonProfitSign;

  // ===== LAYER 2: MIDGROUND (2 Seated Suited Traders + Multi-Monitor Trader Desks + Coffee Mugs) =====
  const backTraders = lit
    ? drawCharacter({
        x: 26,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        top: '#EFE8D8',
        legs: '#2E3440',
        hairStyle: 'side',
        hc: '#2A221E',
        acc: ['tie', 'vest'],
        glasses: true,
        mood: 'happy',
        shadow: false
      }) +
      drawCharacter({
        x: 82,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        flip: true,
        top: '#DCE6E2',
        legs: '#2E3440',
        hairStyle: 'spiky',
        hc: '#3B2B22',
        acc: ['tie'],
        skin: 1,
        mood: 'focused',
        shadow: false
      })
    : '';

  // Trader desk row with 4 monitors (2 dual-screen rigs) & coffee mugs
  const traderDesks = `
    <g>
      ${pmSh(pmR(6, 89, 136, 3.5), 0.24)}
      ${pmK(pmR(6, 70, 134, 20), lit ? '#465456' : '#3C4244', 1.1)}
      ${pmSh(pmR(6, 70, 134, 4), 0.2)}
      ${pmK(pmR(4, 67, 138, 3.8), lit ? '#9CAEA8' : '#636B69', 1.1)}
      <!-- Dual-Screen Trader Rigs (4 Monitors) -->
      ${[11, 29, 68, 86, 114]
        .map(
          (mx, idx) => `
          <g transform="translate(${mx} 55.5)">
            ${pmK(pmR(0, 0, 16, 11), '#23282B', 0.95)}
            ${pmF(pmR(1.4, 1.4, 13.2, 7.8), lit ? (idx % 2 === 0 ? '#18332C' : '#242F38') : '#383E3D')}
            ${
              lit
                ? `<polyline points="2.5,7.5 5.5,5.5 8.5,6.2 13,2.8" fill="none" stroke="${idx % 2 === 0 ? '#4ADE80' : '#FFE066'}" stroke-width="1.3" stroke-linecap="round"/>`
                : ''
            }
            ${pmK(pmR(6.8, 11, 2.4, 2.2) + pmR(4.5, 12.8, 7, 1.4), '#384044', 0.75)}
          </g>
        `
        )
        .join('')}
      <!-- Coffee Mugs on Desk -->
      ${[50, 105]
        .map(
          (cx) => `
          <g transform="translate(${cx} 62.5)">
            ${pmK(pmR(0, 0, 5.5, 5.2), '#FFFDF7', 0.85)}
            ${pmL('M5.5 1.2q2.4 0 0 3', '#2A9D8F', 1)}
            ${lit ? pmL('M1.8-1q0.6-1.4 0-2.4M3.8-1q0.6-1.4 0-2.4', '#EFE8D8', 0.7) : ''}
          </g>
        `
        )
        .join('')}
    </g>
  `;

  const layerMid = backTraders + traderDesks;

  // ===== LAYER 3: FOREGROUND (2 Hyped Suited Crypto Pitchers + Floating Profit Cues + Fascia) =====
  const frontTraders = lit
    ? drawCharacter({
        x: 50,
        y: 100,
        scale: 0.34,
        top: '#3B4A59',
        legs: '#2A313D',
        hairStyle: 'side',
        hc: '#26201D',
        acc: ['tie', 'collar'],
        skin: 1,
        mood: 'happy',
        prop: 'clip'
      }) +
      drawCharacter({
        x: 104,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#EFE8D8',
        legs: '#2E3440',
        hairStyle: 'short',
        hc: '#2E2520',
        acc: ['vest', 'tie'],
        glasses: true,
        mood: 'happy',
        prop: 'handset'
      }) +
      // Floating hype profit icons (green up-arrow + gold $)
      `<g transform="translate(64 52)">
        <path d="M0 5L4 0L8 5H5.5V9H2.5V5Z" fill="#22C55E" stroke="${PM_CREAM}" stroke-width="1.4" paint-order="stroke"/>
      </g>
      <text x="90" y="54" fill="#E8B84A" stroke="${PM_CREAM}" stroke-width="2" paint-order="stroke" font-size="8.5" font-weight="800">$</text>`
    : pmVacantOverlay();

  const cryptoBadgeIcon = lit
    ? pmNeon('M-4.5 3.5L-1.5 0.5L1 2L4.5-3.2M2-3.2h2.5v2.5', '#4ADE80', true)
    : `<polyline points="-4.5,3.5 -1.5,0.5 1,2 4.5,-3.2" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const cryptoFascia =
    pmPosts('#344240') +
    pmSh(pmR(2, 16, 144, 3.5), 0.2) +
    pmK(pmR(2, 2, 144, 14), lit ? '#273533' : '#2C3130', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.16"') +
    pmL('M2 16h144', lit ? '#4ADE80' : '#7A746C', 1.6) +
    pmSign('คริปโต/หุ้นทิพย์', '#1E2827', 92, '#4ADE80', lv, lit, cryptoBadgeIcon, 11.2);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องคริปโต/หุ้นทิพย์ เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontTraders}${cryptoFascia}</g>
    </svg>
  `;
}

/**
 * Round 3 F2-F4 Ops Room — `ai_voice` (ห้องบอต AI / ปลอมเสียง)
 * Full 3-layer Paper Mall 148x102 diorama:
 * - Back: Acoustic foam soundproofing panels, blinking blue/purple AI server rack, neon-green waveform monitor
 * - Mid: Audio mixer console, desktop condenser mics with pop filters, bot script monitor + 2 studio operators
 * - Front: 2 headphone-wearing voice-spoofers speaking into mics/adjusting mixer with floating soundwaves & digital mask
 */
export function renderAiVoiceDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#CFCAD9' : '#615E6B';
  const wallLower = lit ? '#8D869E' : '#494654';
  const floorMain = lit ? '#C7C2D0' : '#55525E';
  const floorSeam = lit ? '#9A94A8' : '#403E47';

  // ===== LAYER 1: BACK WALL (Acoustic Foam Panels, Neon-Green Waveform Monitor, Blinking AI Server Rack) =====
  const dimLights =
    (lit ? pmSpot(52, '#BAEFFF') + pmSpot(106, '#DCB8FF') : '') +
    pmNeon('M32 30.5h34', '#5CE1FF', lit) +
    pmNeon('M76 30.5h32', '#C78BFF', lit);

  // Acoustic Foam Soundproofing Wall Tiles (left + mid-back wall)
  const foamPanels = [
    [7, 34],
    [20, 34],
    [7, 46],
    [20, 46]
  ]
    .map(
      ([fx, fy]) => `
      <g transform="translate(${fx} ${fy})">
        ${pmK(pmR(0, 0, 11.5, 10.5), lit ? '#5C566B' : '#43404C', 0.85)}
        ${pmL('M2 2.5h7.5M2 5.2h7.5M2 8h7.5', lit ? '#78718A' : '#53505E', 0.9)}
      </g>
    `
    )
    .join('');

  // Studio Waveform Monitor (neon green audio wave)
  const waveMonitor = `
    <g transform="translate(36 34)">
      ${pmSh(pmR(1.6, 1.6, 72, 23), 0.24)}
      ${pmK(pmR(0, 0, 72, 23), '#24232E', 1.15)}
      ${pmF(pmR(2, 2, 68, 19), lit ? '#172228' : '#33363C')}
      ${pmL('M2 11.5h68', lit ? '#28454D' : '#45484F', 0.8)}
      ${
        lit
          ? `<polyline points="4,11.5 9,11.5 13,6 17,17 22,4.5 27,18 32,7 37,15.5 42,5 47,17.5 52,8 57,14.5 62,11.5 68,11.5" fill="none" stroke="#4ADE80" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>
             <polyline points="8,11.5 15,9 22,14 29,8.5 36,14.5 44,9 51,14 59,11.5" fill="none" stroke="#5CE1FF" stroke-width="1" opacity="0.85"/>
             <text x="65" y="6.8" text-anchor="end" fill="#5CE1FF" font-size="3.6" font-weight="800">AI VOICE</text>`
          : pmL('M6 11.5h60', '#585D66', 1.1)
      }
    </g>
  `;

  // Blinking Blue/Purple AI Server Rack (right wall)
  const serverRack = `
    <g transform="translate(114 34)">
      ${pmSh(pmR(1.8, 2, 26, 54), 0.25)}
      ${pmK(pmR(0, 0, 26, 54), '#292736', 1.15)}
      ${[4, 14, 24, 34, 44]
        .map(
          (ry, idx) => `
          ${pmK(pmR(2.5, ry, 21, 7.5), '#38354A', 0.8)}
          ${pmL(`M5 ${ry + 3.8}h8`, '#595470', 1)}
          <circle cx="16.5" cy="${ry + 3.8}" r="1.4" fill="${lit ? (idx % 2 === 0 ? '#5CE1FF' : '#C78BFF') : '#525060'}"/>
          <circle cx="20.5" cy="${ry + 3.8}" r="1.4" fill="${lit ? (idx % 3 === 0 ? '#4ADE80' : '#5CE1FF') : '#525060'}"/>
        `
        )
        .join('')}
    </g>
  `;

  const layerBack = pmRoom(wallMain, wallLower, floorMain, floorSeam) + dimLights + foamPanels + waveMonitor + serverRack;

  // ===== LAYER 2: MIDGROUND (2 Headphone Studio Staff + Audio Mixer Console + Condenser Mics + Bot Script Screen) =====
  const backOperators = lit
    ? drawCharacter({
        x: 28,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        top: '#4A5268',
        legs: '#2B2F3C',
        hairStyle: 'short',
        hc: '#26222B',
        acc: ['overEar', 'hood'],
        mood: 'focused',
        shadow: false
      }) +
      drawCharacter({
        x: 78,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        flip: true,
        top: '#6E5A85',
        legs: '#2B2F3C',
        hairStyle: 'bob',
        hc: '#342638',
        acc: ['overEar'],
        skin: 1,
        mood: 'happy',
        shadow: false
      })
    : '';

  // Sound Studio Console Desk: Audio Mixer, 2 Condenser Mics & Bot Script Monitor
  const studioDesk = `
    <g>
      ${pmSh(pmR(6, 89, 108, 3.5), 0.24)}
      ${pmK(pmR(6, 70, 106, 20), lit ? '#464154' : '#383542', 1.1)}
      ${pmSh(pmR(6, 70, 106, 4), 0.2)}
      ${pmK(pmR(4, 67, 110, 3.8), lit ? '#8F88A6' : '#5E5A6B', 1.1)}
      <!-- Audio Mixer Board (center-left) -->
      <g transform="translate(12 61)">
        ${pmK('M2 0h32l3 7H-1z', '#2A2836', 0.95)}
        ${[4, 9, 14, 19, 24, 29]
          .map(
            (sx, i) =>
              pmL(`M${sx} 1.5v4.5`, '#69647D', 0.9) +
              pmF(pmR(sx - 1.2, 2 + (i % 3), 2.4, 1.6), lit ? (i % 2 === 0 ? '#5CE1FF' : '#FF7EB6') : '#666370')
          )
          .join('')}
      </g>
      <!-- 2 Desktop Condenser Microphones with Pop Filters -->
      ${[54, 96]
        .map(
          (mx) => `
          <g transform="translate(${mx} 55)">
            ${pmL('M0 12v-6', '#2A2836', 1.6)}
            ${pmK(pmR(-3.5, 11.5, 7, 1.8), '#3A3847', 0.8)}
            ${pmK(pmR(-2.2, 0.5, 4.4, 7), lit ? '#7B8494' : '#555A63', 0.9)}
            ${pmF(pmR(-2, 0.8, 4, 3.2), '#3A404D')}
            <circle cx="-4.2" cy="3.2" r="2.2" fill="#23222B" stroke="#5CE1FF" stroke-width="${lit ? '0.6' : '0'}"/>
          </g>
        `
        )
        .join('')}
      <!-- Bot Script Computer Monitor -->
      <g transform="translate(65 55)">
        ${pmK(pmR(0, 0, 21, 11.5), '#252430', 1)}
        ${pmF(pmR(1.6, 1.6, 17.8, 8.2), lit ? '#1E2C3B' : '#363842')}
        ${
          lit
            ? pmL('M3.4 4h10M3.4 6.4h13M3.4 8.6h8', '#5CE1FF', 0.9) +
              pmF(pmC(16.5, 4, 1.2), '#4ADE80')
            : ''
        }
        ${pmK(pmR(9, 11.5, 3, 2.2) + pmR(6.5, 13.4, 8, 1.3), '#3A3947', 0.75)}
      </g>
    </g>
  `;

  const layerMid = backOperators + studioDesk;

  // ===== LAYER 3: FOREGROUND (2 Headphone Voice-Spoofers + Floating Soundwaves & Digital Mask + Fascia) =====
  const digitalMask = `
    <g transform="translate(68 46)">
      <path d="M0 2Q6-2 12 2V9Q6 13 0 9Z" fill="#2A263D" stroke="${PM_CREAM}" stroke-width="1.6"/>
      <rect x="2.2" y="4.2" width="2.8" height="1.8" fill="#5CE1FF"/>
      <rect x="7" y="4.2" width="2.8" height="1.8" fill="#5CE1FF"/>
      <path d="M3.5 8.5h5" stroke="#4ADE80" stroke-width="1.2" stroke-linecap="round"/>
    </g>
  `;

  const voiceWave = (wx, wy) => `
    <g transform="translate(${wx} ${wy})">
      <path d="M0 3v-3M3 4.5v-6M6 2.5v-2M9 4v-5" fill="none" stroke="${PM_CREAM}" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M0 3v-3M3 4.5v-6M6 2.5v-2M9 4v-5" fill="none" stroke="#5CE1FF" stroke-width="1.3" stroke-linecap="round"/>
    </g>
  `;

  const frontOperators = lit
    ? drawCharacter({
        x: 48,
        y: 100,
        scale: 0.34,
        top: '#3B4252',
        legs: '#262936',
        hairStyle: 'spiky',
        hc: '#2A2333',
        acc: ['overEar', 'hood'],
        glasses: true,
        mood: 'happy',
        prop: 'phone'
      }) +
      drawCharacter({
        x: 100,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#52607A',
        legs: '#2B2F3C',
        hairStyle: 'side',
        hc: '#332938',
        acc: ['overEar', 'collar'],
        skin: 1,
        mood: 'focused',
        prop: 'clip'
      }) +
      digitalMask +
      voiceWave(85, 51)
    : pmVacantOverlay();

  const aiBadgeIcon = lit
    ? pmNeon('M-4 0v0M-2-3v6M0.5-4.5v9M3-2.5v5M5 0v0', '#5CE1FF', true)
    : `<path d="M-2-3v6M1-4v8M4-2v4" fill="none" stroke="#8A8175" stroke-width="1.2" stroke-linecap="round"/>`;

  const aiFascia =
    pmPosts('#383447') +
    pmSh(pmR(2, 16, 144, 3.5), 0.2) +
    pmK(pmR(2, 2, 144, 14), lit ? '#2B273A' : '#2C2A33', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.16"') +
    pmL('M2 16h144', lit ? '#5CE1FF' : '#7A746C', 1.6) +
    pmSign('บอต AI ปลอมเสียง', '#211F2E', 92, '#5CE1FF', lv, lit, aiBadgeIcon, 10.6);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องบอต AI ปลอมเสียง เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontOperators}${aiFascia}</g>
    </svg>
  `;
}

/**
 * Shared Underground B1 Concrete Wall & Ceiling Conduit Pipe Primitive
 */
function pmBasementBackdrop(lit, wallMain, wallLower, floorMain, floorSeam) {
  const seamCol = lit ? '#8B8780' : '#43423F';
  return (
    pmRoom(wallMain, wallLower, floorMain, floorSeam) +
    // Exposed concrete slab joints & subtle water stain lines
    pmL('M2 52h144M38 28v40M98 28v40', seamCol, 0.8) +
    // Overhead steel water / electrical conduit pipe with joints
    pmSh(pmR(6, 31.8, 136, 2.4), 0.2) +
    pmK(pmR(6, 29, 136, 3.2), lit ? '#6E7375' : '#45484A', 0.85) +
    pmL('M26 29v3.2M74 29v3.2M120 29v3.2', PM_INK, 1)
  );
}

/**
 * Round 4 B1 Underground Room — `sim_farm` (ห้องฟาร์มซิมผี)
 * - Back: Concrete wall with conduits, 2 dense SIM Box / Click Farm phone wall panels with tiny blinking LEDs
 * - Mid: Workbench with angled phone banks, dangling charging cables, SIM pack piles + 1 seated operator
 * - Front: 2 busy staff swapping SIMs / checking phone screens + basement steel fascia & SIM icon badge
 */
export function renderSimFarmDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#B8B4AC' : '#5C5B58';
  const wallLower = lit ? '#86827B' : '#454442';
  const floorMain = lit ? '#ABA69E' : '#504F4C';
  const floorSeam = lit ? '#7F7B74' : '#3C3B39';

  // ===== LAYER 1: BACK WALL (Concrete + Conduits + 2 SIM Box / Click Farm Phone Racks) =====
  const dimLights =
    (lit ? pmSpot(42, '#C8FFF0') + pmSpot(106, '#FFE6A8') : '') +
    pmNeon('M52 33h44', '#6FE3D2', lit);

  const phoneRack = (rx) => `
    <g transform="translate(${rx} 35)">
      ${pmSh(pmR(1.6, 1.6, 56, 29), 0.24)}
      ${pmK(pmR(0, 0, 56, 29), '#2E3138', 1.1)}
      ${[0, 1, 2]
        .map((row) =>
          [0, 1, 2, 3, 4]
            .map((col) => {
              const px = 3.5 + col * 10.2;
              const py = 3 + row * 8.4;
              const screenCol = !lit
                ? '#45484F'
                : (row + col) % 3 === 0
                  ? '#5CE1D6'
                  : (row + col) % 3 === 1
                    ? '#F2C166'
                    : '#9AD4FF';
              const ledCol = !lit ? '#52555C' : (row + col) % 2 === 0 ? '#4ADE80' : '#F87171';
              return (
                pmK(pmR(px, py, 7.6, 6.4), '#1F2229', 0.65) +
                pmF(pmR(px + 0.9, py + 0.9, 5.8, 4.4), screenCol) +
                `<circle cx="${px + 6.3}" cy="${py + 1.3}" r="0.7" fill="${ledCol}"/>`
              );
            })
            .join('')
        )
        .join('')}
    </g>
  `;

  const layerBack =
    pmBasementBackdrop(lit, wallMain, wallLower, floorMain, floorSeam) +
    dimLights +
    phoneRack(10) +
    phoneRack(82);

  // ===== LAYER 2: MIDGROUND (1 Seated Tech + Phone Bank Workbench + Dangling Charger Cables + SIM Packs) =====
  const backStaff = lit
    ? drawCharacter({
        x: 74,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        top: '#52626B',
        legs: '#2F343D',
        hairStyle: 'short',
        hc: '#2B2420',
        acc: ['hood'],
        glasses: true,
        mood: 'focused',
        shadow: false
      })
    : '';

  const simWorkbench = `
    <g>
      ${pmSh(pmR(6, 89, 136, 3.5), 0.25)}
      ${pmK(pmR(6, 70, 134, 20), lit ? '#5A554E' : '#3E3C39', 1.1)}
      ${pmSh(pmR(6, 70, 134, 4), 0.2)}
      ${pmK(pmR(4, 67, 138, 3.8), lit ? '#9C9488' : '#5E5B56', 1.1)}
      <!-- Dangling Charging Cables across front of workbench -->
      ${pmL('M18 71q6 10 14 2t16 6M94 71q8 9 18 1t16 7', '#26292E', 1.1)}
      ${pmL('M24 71q8 12 18 3M102 71q7 11 16 4', '#B85443', 0.85)}
      <!-- Table Phone Trays (2 angled multi-phone banks) -->
      ${[10, 96]
        .map(
          (tx) => `
          <g transform="translate(${tx} 58)">
            ${pmK('M0 9l3-8h32l3 8z', '#343840', 0.95)}
            ${[4, 10, 16, 22, 28]
              .map(
                (px, i) =>
                  pmF(pmR(px, 2.2, 4.4, 5.5), lit ? (i % 2 === 0 ? '#6FE3D2' : '#FFE066') : '#4D5057')
              )
              .join('')}
          </g>
        `
        )
        .join('')}
      <!-- Piles of Ghost SIM Card Packs in center -->
      <g transform="translate(54 61)">
        ${pmK(pmR(0, 2.5, 11, 5), lit ? '#F2C864' : '#7D7259', 0.8)}
        ${pmK(pmR(3, 0.5, 11, 5), lit ? '#6FE3D2' : '#59736F', 0.8)}
        ${pmF(pmR(6, 2, 4, 2.2), '#D98E2B')}
        ${pmK(pmR(26, 2, 11, 5), lit ? '#E8927C' : '#78615B', 0.8)}
        ${pmK(pmR(28, 0, 11, 5), lit ? '#F2C864' : '#7D7259', 0.8)}
      </g>
    </g>
  `;

  const layerMid = backStaff + simWorkbench;

  // ===== LAYER 3: FOREGROUND (2 Busy SIM-Swapping Staff + Basement Fascia) =====
  const frontStaff = lit
    ? drawCharacter({
        x: 42,
        y: 100,
        scale: 0.335,
        top: '#4A6E6B',
        legs: '#323640',
        hairStyle: 'spiky',
        hc: '#2A2220',
        acc: ['hood'],
        skin: 1,
        mood: 'focused',
        prop: 'phone'
      }) +
      drawCharacter({
        x: 104,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#C88D48',
        legs: '#343844',
        hairStyle: 'side',
        hc: '#3B2B22',
        glasses: true,
        mood: 'focused',
        prop: 'phone'
      })
    : pmVacantOverlay();

  const simBadgeIcon = lit
    ? pmNeon('M-3.5-4h5l2.5 2.5V4h-7.5z', '#6FE3D2', true) + pmF(pmR(-2, -1, 4, 3.2), '#FFE066')
    : `<path d="M-3.5-4h5l2.5 2.5V4h-7.5z" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const basementFascia =
    pmPosts('#3B3936') +
    pmSh(pmR(2, 16, 144, 3.5), 0.22) +
    pmK(pmR(2, 2, 144, 14), lit ? '#333436' : '#2B2B2D', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.14"') +
    pmL('M2 16h144', lit ? '#6FE3D2' : '#7A746C', 1.6) +
    pmSign('ฟาร์มซิมผี', '#242729', 86, '#6FE3D2', lv, lit, simBadgeIcon);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องฟาร์มซิมผี เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontStaff}${basementFascia}</g>
    </svg>
  `;
}

/**
 * Round 4 B1 Underground Room — `data_scrape` (ห้องดูดข้อมูล / เซิร์ฟเวอร์)
 * - Back: Concrete wall, rows of green/orange server racks, green terminal code screen + "รายชื่อ 999k" counter sign
 * - Mid: Multi-monitor hacker desk with tangled LAN cables & energy drink cans + 1 hooded coder
 * - Front: 2 hooded/bespectacled IT staff furiously scraping data + database/server icon badge
 */
export function renderDataScrapeDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#B0B8B4' : '#585C5A';
  const wallLower = lit ? '#7E8783' : '#424544';
  const floorMain = lit ? '#A4ACA8' : '#4C504E';
  const floorSeam = lit ? '#7A827E' : '#393C3B';

  // ===== LAYER 1: BACK WALL (Server Racks left & right, Green Code Terminal, "รายชื่อ 999k" Sign) =====
  const dimLights =
    (lit ? pmSpot(64, '#C4FFE0') + pmSpot(108, '#D6F5FF') : '') +
    pmNeon('M46 33h50', '#4ADE80', lit);

  const serverTower = (sx) => `
    <g transform="translate(${sx} 34)">
      ${pmSh(pmR(1.6, 1.8, 22, 54), 0.25)}
      ${pmK(pmR(0, 0, 22, 54), '#262D30', 1.1)}
      ${[4, 14, 24, 34, 44]
        .map(
          (ry, idx) => `
          ${pmK(pmR(2, ry, 18, 7.5), '#343E42', 0.8)}
          ${pmL(`M4.2 ${ry + 3.8}h7`, '#526166', 1)}
          <circle cx="14.2" cy="${ry + 3.8}" r="1.3" fill="${lit ? '#4ADE80' : '#4C5250'}"/>
          <circle cx="17.8" cy="${ry + 3.8}" r="1.3" fill="${lit ? (idx % 2 === 0 ? '#F59E0B' : '#4ADE80') : '#4C5250'}"/>
        `
        )
        .join('')}
    </g>
  `;

  // Green Code Terminal Screen (center-left)
  const terminalScreen = `
    <g transform="translate(34 35)">
      ${pmSh(pmR(1.5, 1.5, 52, 23), 0.24)}
      ${pmK(pmR(0, 0, 52, 23), '#222729', 1.1)}
      ${pmF(pmR(2, 2, 48, 19), lit ? '#12211D' : '#323736')}
      ${
        lit
          ? pmL('M4.5 5.5h18M4.5 8.8h32M4.5 12.2h24M4.5 15.6h38M4.5 18.6h16', '#4ADE80', 1.15) +
            pmL('M26 5.5h12M32 12.2h11', '#F59E0B', 1.15)
          : pmL('M6 11.5h36', '#4D5452', 1.1)
      }
    </g>
  `;

  // "รายชื่อ 999k" Neon Counter Board (center-right)
  const leadsSign = `
    <g transform="translate(90 36)">
      ${pmSh(pmR(1.4, 1.4, 24, 21), 0.22)}
      ${pmK(pmR(0, 0, 24, 21), '#1D2526', 1.05)}
      ${pmL(pmR(1.8, 1.8, 20.4, 17.4), lit ? '#4ADE80' : '#59615E', 1)}
      <text x="12" y="8.5" text-anchor="middle" fill="${lit ? '#A8F0E2' : '#858E8B'}" font-size="4.4" font-weight="800">รายชื่อ</text>
      <text x="12" y="16" text-anchor="middle" fill="${lit ? '#4ADE80' : '#7E8783'}" font-size="6.1" font-weight="800">999k</text>
    </g>
  `;

  const layerBack =
    pmBasementBackdrop(lit, wallMain, wallLower, floorMain, floorSeam) +
    dimLights +
    serverTower(7) +
    serverTower(119) +
    terminalScreen +
    leadsSign;

  // ===== LAYER 2: MIDGROUND (1 Hooded Tech + Multi-Monitor Desk + Tangled LAN Cables + Energy Drink Cans) =====
  const backCoder = lit
    ? drawCharacter({
        x: 74,
        y: 89,
        scale: 0.325,
        pose: 'sit',
        top: '#3B424D',
        legs: '#262A32',
        hairStyle: 'spiky',
        hc: '#242022',
        acc: ['hood'],
        glasses: true,
        mood: 'focused',
        shadow: false
      })
    : '';

  const scrapeDesk = `
    <g>
      ${pmSh(pmR(28, 89, 92, 3.5), 0.25)}
      ${pmK(pmR(28, 70, 90, 20), lit ? '#485054' : '#383D3F', 1.1)}
      ${pmSh(pmR(28, 70, 90, 4), 0.2)}
      ${pmK(pmR(26, 67, 94, 3.8), lit ? '#8B969A' : '#585F61', 1.1)}
      <!-- Tangled Blue & Yellow LAN Cables -->
      ${pmL('M34 71q8 11 18 2t18 6M78 71q9 10 18 1t16 6', '#3B82F6', 1.15)}
      ${pmL('M42 71q10 12 22 4M86 71q8 11 18 3', '#EAB308', 0.9)}
      <!-- 3 Coding Monitors -->
      ${[32, 64, 94]
        .map(
          (mx) => `
          <g transform="translate(${mx} 55.5)">
            ${pmK(pmR(0, 0, 18, 11), '#202629', 0.95)}
            ${pmF(pmR(1.5, 1.5, 15, 7.8), lit ? '#132722' : '#343A39')}
            ${lit ? pmL('M3 4h9M3 6.2h12M3 8.2h7', '#4ADE80', 0.9) : ''}
            ${pmK(pmR(7.5, 11, 3, 2.2) + pmR(5, 12.8, 8, 1.3), '#384044', 0.75)}
          </g>
        `
        )
        .join('')}
      <!-- Energy Drink Cans -->
      ${[54, 58.5, 86]
        .map(
          (cx, i) => `
          <g transform="translate(${cx} 62.5)">
            ${pmK(pmR(0, 0, 3.6, 5.2), i === 1 ? '#D98E2B' : '#2563EB', 0.75)}
            ${pmF(pmR(0.7, 1.6, 2.2, 1.8), '#FFE066')}
          </g>
        `
        )
        .join('')}
    </g>
  `;

  const layerMid = backCoder + scrapeDesk;

  // ===== LAYER 3: FOREGROUND (2 Hooded/Bespectacled IT Staff + Basement Fascia) =====
  const frontCoders = lit
    ? drawCharacter({
        x: 46,
        y: 100,
        scale: 0.335,
        top: '#2F3844',
        legs: '#232730',
        hairStyle: 'short',
        hc: '#262220',
        acc: ['hood'],
        glasses: true,
        skin: 1,
        mood: 'focused',
        prop: 'phone'
      }) +
      drawCharacter({
        x: 100,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#3B5E54',
        legs: '#292D36',
        hairStyle: 'fringe',
        hc: '#2D2522',
        acc: ['hood'],
        glasses: true,
        mood: 'focused',
        prop: 'clip'
      })
    : pmVacantOverlay();

  const dbBadgeIcon = lit
    ? pmNeon('M-4-3.5h8v2.2h-8zM-4-0.2h8v2.2h-8zM-4 3.1h8v2.2h-8z', '#4ADE80', true)
    : `<rect x="-4" y="-3.5" width="8" height="7" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const basementFascia =
    pmPosts('#323B38') +
    pmSh(pmR(2, 16, 144, 3.5), 0.22) +
    pmK(pmR(2, 2, 144, 14), lit ? '#27312E' : '#292D2C', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.14"') +
    pmL('M2 16h144', lit ? '#4ADE80' : '#7A746C', 1.6) +
    pmSign('ดูดข้อมูล/เซิร์ฟเวอร์', '#1F2624', 94, '#4ADE80', lv, lit, dbBadgeIcon, 9.8);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องดูดข้อมูลและเซิร์ฟเวอร์ เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontCoders}${basementFascia}</g>
    </svg>
  `;
}

/**
 * Round 4 B1 Underground Room — `shredder` (ห้องทำลายเอกสาร / เผาหลักฐาน)
 * - Back: Concrete wall, packed secret file shelves ("ลับมาก"), exhaust fan & vent duct, dim orange warning beacon
 * - Mid: 2 giant paper shredders overflowing with white paper strips + steel burn barrel with solid flat flames & smoke puffs
 * - Front: 2 frantic staff hauling stacks of secret files into shredders + fire/shredder icon badge
 */
export function renderShredderDioramaSvg({ level = 1, lit = true, burning = false } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#BDB6AC' : '#5E5B56';
  const wallLower = lit ? '#8A8278' : '#464440';
  const floorMain = lit ? '#B0A79B' : '#524F4A';
  const floorSeam = lit ? '#847B70' : '#3E3C38';

  // ===== LAYER 1: BACK WALL (Secret File Shelves "ลับมาก", Exhaust Fan/Duct, Dim Orange Warning Beacon) =====
  const warningBeacon = `
    ${lit ? pmSpot(74, '#FFCC80') : ''}
    <g transform="translate(96 31)">
      ${pmK(pmR(-4, 0, 8, 2.2), '#3A3632', 0.8)}
      <path d="M-3 2.2h6v3.5q0 2-3 2t-3-2z" fill="${lit ? '#F97316' : '#635B54'}" stroke="${PM_INK}" stroke-width="0.9"/>
      ${lit ? '<circle cx="0" cy="4.8" r="1.4" fill="#FFF3C4"/>' : ''}
    </g>
  `;

  // Heavy steel shelf packed with secret files + red "ลับมาก" label
  const fileShelves = `
    <g transform="translate(8 35)">
      ${pmSh(pmR(1.6, 1.6, 80, 26), 0.22)}
      ${pmK(pmR(0, 0, 80, 26), lit ? '#6E665E' : '#494642', 1.05)}
      ${pmF(pmR(2, 2, 76, 10.5), '#4A443E') + pmF(pmR(2, 14, 76, 10.5), '#4A443E')}
      <!-- Packed Binders Row 1 & 2 -->
      ${[4, 11, 18, 25, 32, 39, 46, 53, 60, 67]
        .map(
          (bx, i) =>
            pmK(pmR(bx, 3.2, 5.5, 9), i % 3 === 0 ? '#D8C7A8' : i % 3 === 1 ? '#B88D5E' : '#9E463B', 0.7) +
            pmK(pmR(bx, 15.2, 5.5, 9), i % 2 === 0 ? '#E8DEC8' : '#C2986B', 0.7)
        )
        .join('')}
      <!-- Red "ลับมาก" Stamp Sign (top-left clear of foreground heads) -->
      ${pmK(pmR(6, 3.2, 30, 8.2), '#B8362C', 0.9)}
      <text x="21" y="9.1" text-anchor="middle" fill="#FFFDF7" font-size="5" font-weight="800">ลับมาก</text>
    </g>
  `;

  // Exhaust Fan & Vent Duct (top right)
  const exhaustFan = `
    <g transform="translate(110 34)">
      ${pmSh(pmR(1.6, 1.6, 28, 20), 0.22)}
      ${pmK(pmR(0, 0, 28, 20), lit ? '#787E80' : '#4C5052', 1.05)}
      <circle cx="14" cy="10" r="7.5" fill="#2C3032" stroke="${PM_INK}" stroke-width="1"/>
      <path d="M14 10l-4-4.5M14 10l5.5-2.5M14 10l-1 6M14 10l-5.5 2M14 10l4.5 4.5" stroke="${lit ? '#A8B2B5' : '#5E6466'}" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="14" cy="10" r="2" fill="#D98E2B" stroke="${PM_INK}" stroke-width="0.8"/>
    </g>
  `;

  const layerBack =
    pmBasementBackdrop(lit, wallMain, wallLower, floorMain, floorSeam) +
    warningBeacon +
    fileShelves +
    exhaustFan;

  // ===== LAYER 2: MIDGROUND (1 Staff behind + 2 Giant Paper Shredders + Steel Burn Barrel with Flat Smoke) =====
  const backStaff = lit
    ? drawCharacter({
        x: 68,
        y: 89,
        scale: 0.32,
        pose: 'stand',
        top: '#635C54',
        legs: '#34363C',
        hairStyle: 'short',
        hc: '#2B2420',
        mood: 'focused',
        prop: 'files',
        shadow: false
      })
    : '';

  const shredderMachine = (sx) => `
    <g transform="translate(${sx} 61)">
      ${pmSh(pmR(1.8, 26, 30, 3.5), 0.24)}
      <!-- Papers feeding into top slot -->
      ${pmK('M7 -6h16l-1 7H8z', '#FFFDF7', 0.9)}
      ${pmL('M10-3h10M10-0.5h8', '#9E978B', 0.8)}
      <!-- Shredder Steel Body -->
      ${pmK(pmR(0, 0, 30, 28), lit ? '#686D70' : '#484B4D', 1.1)}
      ${pmK(pmR(0, 0, 30, 6), lit ? '#494E52' : '#383B3D', 1)}
      ${pmF(pmR(4, 2.2, 22, 1.8), '#1F2224')}
      <circle cx="26" cy="9.5" r="1.4" fill="${lit ? '#F97316' : '#555'}"/>
      <!-- Overflowing White Paper Strips Bin -->
      ${pmK(pmR(3, 13, 24, 13), '#323638', 0.9)}
      ${pmF('M4 25l2-9 3 7 2-8 3 8 2-9 3 8 2-7 3 8 2-6v7z', lit ? '#F8F3E6' : '#8C8982')}
      <!-- Scattered shredded strips on floor -->
      ${pmF('M-3 28h7v2h-7zM26 27h6v2h-6z', lit ? '#F8F3E6' : '#85827B')}
    </g>
  `;

  // Steel Burn Barrel with flat solid smoke puffs & flames (zero SVG filter!)
  const burnBarrel = `
    <g transform="translate(108 62)">
      ${
        lit
          ? `<!-- Solid Flat Smoke Puffs Rising to Exhaust Fan -->
             <circle cx="14" cy="-12" r="5.5" fill="#D4CFC7" opacity="0.52"/>
             <circle cx="18" cy="-20" r="6.5" fill="#C4BEB5" opacity="0.42"/>
             <circle cx="11" cy="-5" r="4.5" fill="#DFDAD2" opacity="0.58"/>
             <!-- Solid Paper-Cut Flames -->
             <path d="M5 3q3-12 9-14 4 6 5 14z" fill="#EA580C" stroke="${PM_INK}" stroke-width="0.9"/>
             <path d="M8 3q2-8 6-9 2 4 3 9z" fill="#FACC15"/>
             ${burning ? '<path d="M12 2q4-14 8-12 2 6 1 12z" fill="#EF4444"/>' : ''}`
          : ''
      }
      ${pmSh(pmR(1.8, 25, 26, 3.5), 0.26)}
      ${pmK(pmR(2, 2, 24, 25), '#3E3A38', 1.15)}
      ${pmL('M2 9h24M2 18h24', '#262321', 1.4)}
      ${pmF(pmR(5, 2, 4, 25), '#FFFDF7', 'opacity="0.1"')}
    </g>
  `;

  const layerMid = backStaff + shredderMachine(10) + shredderMachine(48) + burnBarrel;

  // ===== LAYER 3: FOREGROUND (2 Frantic Staff Hauling Secret Files + Basement Fascia) =====
  const frontStaff = lit
    ? drawCharacter({
        x: 42,
        y: 100,
        scale: 0.335,
        top: '#C8664A',
        legs: '#323640',
        hairStyle: 'spiky',
        hc: '#2A221E',
        acc: ['tie'],
        skin: 1,
        mood: 'angry',
        prop: 'files'
      }) +
      drawCharacter({
        x: 94,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#EFE7D6',
        legs: '#343844',
        hairStyle: 'side',
        hc: '#3B2B22',
        acc: ['vest'],
        glasses: true,
        mood: 'focused',
        prop: 'files'
      })
    : pmVacantOverlay();

  const shredBadgeIcon = lit
    ? pmNeon('M0-4.5q4 4 2 8q-2 1.5-4 0q-2-4 2-8z', '#FB923C', true)
    : `<path d="M0-4q3.5 3.5 1.8 7.2h-3.6Q-3.5-0.5 0-4z" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const basementFascia =
    pmPosts('#423934') +
    pmSh(pmR(2, 16, 144, 3.5), 0.22) +
    pmK(pmR(2, 2, 144, 14), lit ? '#362D28' : '#2E2A28', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.14"') +
    pmL('M2 16h144', lit ? '#FB923C' : '#7A746C', 1.6) +
    pmSign('ทำลายหลักฐาน', '#29221F', 92, '#FB923C', lv, lit, shredBadgeIcon, 12);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องทำลายหลักฐาน เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontStaff}${basementFascia}</g>
    </svg>
  `;
}

/**
 * Round 5 B1 Underground Room — `rd_lab` (ห้องวิจัยมุก R&D)
 * - Back: Concrete basement wall, giant conspiracy whiteboard with red strings linking post-its/photos, reference bookshelf
 * - Mid: Meeting table with laptops, coffee cups & new script blueprint + 1 planner pointing at the board
 * - Front: 2 bespectacled R&D strategists debating with clipboards/mugs + lightbulb idea cue + R&D icon badge
 */
export function renderRdLabDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#C2BBB0' : '#5E5B56';
  const wallLower = lit ? '#8F877B' : '#464440';
  const floorMain = lit ? '#B5ADA0' : '#524F4A';
  const floorSeam = lit ? '#8A8275' : '#3E3C38';

  // ===== LAYER 1: BACK WALL (Conspiracy Whiteboard with Red Strings + Bookshelf) =====
  const dimLights =
    (lit ? pmSpot(56, '#FFEBA8') + pmSpot(110, '#D9F0FF') : '') +
    pmNeon('M40 33h52', '#FFE066', lit);

  // Giant Whiteboard with red yarn connecting sticky notes & scheme photos
  const schemeBoard = `
    <g transform="translate(10 35)">
      ${pmSh(pmR(1.6, 1.6, 86, 26), 0.22)}
      ${pmK(pmR(0, 0, 86, 26), lit ? '#F7F3E8' : '#8C8982', 1.1)}
      <!-- Pinned Notes & Photos -->
      ${pmK(pmR(5, 4, 15, 10), lit ? '#FCE277' : '#8A8470', 0.75)}
      ${pmK(pmR(34, 3, 17, 10), lit ? '#F6A598' : '#85706C', 0.75)}
      ${pmK(pmR(65, 4.5, 16, 10), lit ? '#9ADCD2' : '#6A7A78', 0.75)}
      ${pmK(pmR(19, 15, 16, 8.5), lit ? '#EFE8D8' : '#7D7A74', 0.75)}
      ${pmK(pmR(52, 15.5, 16, 8.5), lit ? '#FCE277' : '#8A8470', 0.75)}
      <!-- Red Conspiracy Strings Connecting Everything -->
      <path d="M12.5 9L42.5 8L73 9.5M12.5 9L27 19L42.5 8L60 19.5L73 9.5M27 19L60 19.5" fill="none" stroke="${lit ? '#C84637' : '#6E4642'}" stroke-width="1.25" stroke-linejoin="round"/>
      <!-- Red Pins -->
      ${[
        [12.5, 5.5],
        [42.5, 4.5],
        [73, 6],
        [27, 16.5],
        [60, 17]
      ]
        .map(([px, py]) => `<circle cx="${px}" cy="${py}" r="1.4" fill="${lit ? '#C84637' : '#63423E'}"/>`)
        .join('')}
    </g>
  `;

  // Bookshelf / Reference Docs (right wall)
  const bookShelf = `
    <g transform="translate(102 35)">
      ${pmSh(pmR(1.5, 1.5, 36, 28), 0.22)}
      ${pmK(pmR(0, 0, 36, 28), lit ? '#7A5B43' : '#4A3F36', 1.05)}
      ${pmF(pmR(2, 2, 32, 11), '#4D3B2C') + pmF(pmR(2, 15, 32, 11), '#4D3B2C')}
      ${[4, 9, 14, 19, 24, 29]
        .map(
          (bx, i) =>
            pmK(pmR(bx, 3.5, 4.2, 9.5), ['#C84637', '#2A9D8F', '#D98E2B', '#6D597A', '#EFE8D8', '#4A6FA5'][i], 0.65) +
            pmK(pmR(bx, 16.5, 4.2, 9.5), ['#D98E2B', '#EFE8D8', '#4A6FA5', '#C84637', '#2A9D8F', '#6D597A'][i], 0.65)
        )
        .join('')}
    </g>
  `;

  const layerBack =
    pmBasementBackdrop(lit, wallMain, wallLower, floorMain, floorSeam) +
    dimLights +
    schemeBoard +
    bookShelf;

  // ===== LAYER 2: MIDGROUND (1 Planner pointing at board + Meeting Table with Laptops, Coffee & Script Blueprint) =====
  const backPlanner = lit
    ? drawCharacter({
        x: 74,
        y: 89,
        scale: 0.325,
        pose: 'stand',
        top: '#5C5070',
        legs: '#2E313D',
        hairStyle: 'bun',
        hc: '#2E2328',
        glasses: true,
        skin: 1,
        mood: 'happy',
        shadow: false
      })
    : '';

  const meetingTable = `
    <g>
      ${pmSh(pmR(10, 89, 128, 3.5), 0.24)}
      ${pmK(pmR(10, 70, 126, 20), lit ? '#705A47' : '#473E36', 1.1)}
      ${pmSh(pmR(10, 70, 126, 4), 0.2)}
      ${pmK(pmR(8, 67, 130, 3.8), lit ? '#BA956E' : '#6E5E4E', 1.1)}
      <!-- 2 Laptops -->
      ${[16, 104]
        .map(
          (lx) => `
          <g transform="translate(${lx} 57)">
            ${pmK('M2 0h18l2 9H0z', '#2B3036', 0.9)}
            ${pmF('M3.5 1.5h15l1.2 6.2H2.3z', lit ? '#6FE3D2' : '#404547')}
            ${pmK(pmR(-1, 9, 24, 2.2), '#8E9499', 0.8)}
          </g>
        `
        )
        .join('')}
      <!-- New Script Blueprint Spread in Center -->
      <g transform="translate(52 62)">
        ${pmK('M0 5l5-5h34l5 5z', lit ? '#FFFDF7' : '#85827B', 0.85)}
        ${pmL('M9 2.5h14M27 2.5h9', '#C84637', 0.9)}
      </g>
      <!-- Coffee Mugs -->
      ${[44, 96]
        .map(
          (cx) =>
            pmK(pmR(cx, 62.5, 5, 4.8), '#FFFDF7', 0.8) +
            pmL(`M${cx + 5} 63.6q2 0 0 2.6`, '#D98E2B', 0.9)
        )
        .join('')}
    </g>
  `;

  const layerMid = backPlanner + meetingTable;

  // ===== LAYER 3: FOREGROUND (2 Bespectacled R&D Strategists + Lightbulb Idea Cue + Fascia) =====
  const ideaBulb = `
    <g transform="translate(61 46)">
      <circle cx="0" cy="0" r="5" fill="#FFE066" stroke="${PM_CREAM}" stroke-width="1.8"/>
      <circle cx="0" cy="0" r="4.2" fill="#FFE066" stroke="${PM_INK}" stroke-width="0.9"/>
      <rect x="-2" y="4.2" width="4" height="2.4" fill="#6E7478" stroke="${PM_INK}" stroke-width="0.7"/>
      <path d="M0-7.5v-2M5.5-5.5l1.5-1.5M-5.5-5.5l-1.5-1.5" stroke="#FFE066" stroke-width="1.3" stroke-linecap="round"/>
    </g>
  `;

  const frontPlanners = lit
    ? drawCharacter({
        x: 42,
        y: 100,
        scale: 0.335,
        top: '#EFE8D8',
        legs: '#353C4A',
        hairStyle: 'side',
        hc: '#2B2420',
        acc: ['tie', 'cardigan'],
        glasses: true,
        mood: 'happy',
        prop: 'clip'
      }) +
      drawCharacter({
        x: 104,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#4A6E7A',
        legs: '#2F3440',
        hairStyle: 'thin',
        hc: '#4A433E',
        acc: ['vest'],
        glasses: true,
        skin: 1,
        mood: 'focused',
        prop: 'mug'
      }) +
      ideaBulb
    : pmVacantOverlay();

  const rdBadgeIcon = lit
    ? pmNeon('M0-4.2a3.4 3.4 0 1 1 0 6.8a3.4 3.4 0 1 1 0-6.8M-1.5 4h3', '#FFE066', true)
    : `<circle cx="0" cy="-0.5" r="3.4" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const basementFascia =
    pmPosts('#423B34') +
    pmSh(pmR(2, 16, 144, 3.5), 0.22) +
    pmK(pmR(2, 2, 144, 14), lit ? '#363029' : '#2D2B28', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.14"') +
    pmL('M2 16h144', lit ? '#FFE066' : '#7A746C', 1.6) +
    pmSign('ห้องวิจัยมุก', '#292520', 88, '#FFE066', lv, lit, rdBadgeIcon);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องวิจัยมุก เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontPlanners}${basementFascia}</g>
    </svg>
  `;
}

/**
 * Round 5 B1 Underground Room — `break_room` (ห้องพักพนักงาน / กินมาม่า)
 * - Back: Water cooler, microwave & coffee maker, instant noodle cup shelves, "ห้ามคุยเรื่องงาน" sign
 * - Mid: Comfy old sofa + dining table with steaming instant noodle cups (flat solid steam shapes, zero filter)
 * - Front: 3 relaxed staff eating noodles / sipping coffee / napping on sofa + cozy mug icon badge
 */
export function renderBreakRoomDioramaSvg({ level = 1, lit = true } = {}) {
  const lv = Math.max(1, Math.min(3, Number(level) || 1));

  const wallMain = lit ? '#C7BFB2' : '#5F5C56';
  const wallLower = lit ? '#968D7F' : '#474540';
  const floorMain = lit ? '#BCB3A4' : '#54514B';
  const floorSeam = lit ? '#918879' : '#403E3A';

  // ===== LAYER 1: BACK WALL (Water Cooler, Microwave/Coffee Station, "ห้ามคุยเรื่องงาน" Sign, Cup Noodle Shelves) =====
  const warmLights =
    (lit ? pmSpot(48, '#FFE8B0') + pmSpot(108, '#FFE8B0') : '') +
    pmNeon('M48 33h50', '#F5B869', lit);

  // Water Cooler (far left)
  const waterCooler = `
    <g transform="translate(8 40)">
      ${pmK(pmR(2, 0, 10, 11), lit ? '#8FD4F0' : '#586A73', 0.9)}
      ${pmF(pmR(3.5, 2, 3, 7), '#FFFDF7', 'opacity="0.35"')}
      ${pmK(pmR(0, 11, 14, 24), lit ? '#EFE8D8' : '#7D7A74', 1)}
      ${pmF(pmR(2.5, 15, 9, 6), '#3A3E42')}
      <circle cx="5" cy="17.5" r="1.2" fill="#C84637"/>
      <circle cx="9" cy="17.5" r="1.2" fill="#3B82F6"/>
    </g>
  `;

  // Microwave & Coffee Maker on side shelf (left-center)
  const pantryAppliances = `
    <g transform="translate(26 45)">
      ${pmShelf(0, 15, 30, '#8A6343')}
      <!-- Microwave -->
      ${pmK(pmR(1, 3, 18, 12), lit ? '#E8E2D4' : '#7C7A74', 0.95)}
      ${pmF(pmR(3, 5, 10, 8), lit ? '#3E484D' : '#323638')}
      ${lit ? pmF(pmR(4, 6, 8, 6), '#FFE49E', 'opacity="0.35"') : ''}
      ${pmF(pmR(15, 5.5, 2.5, 7), '#4A4E52')}
      <!-- Coffee Maker -->
      ${pmK(pmR(21, 3, 8, 12), '#34363A', 0.9)}
      ${pmF(pmR(22.5, 9, 5, 5), lit ? '#7A4928' : '#4A3A2E')}
    </g>
  `;

  // "ห้ามคุยเรื่องงาน" Rule Sign (center wall)
  const noWorkSign = `
    <g transform="translate(60 36)">
      ${pmSh(pmR(1.4, 1.4, 34, 15.5), 0.2)}
      ${pmK(pmR(0, 0, 34, 15.5), lit ? '#FFFDF7' : '#85827B', 1)}
      ${pmL(pmR(2, 2, 30, 11.5), '#C84637', 1)}
      <text x="17" y="7.5" text-anchor="middle" fill="#C84637" font-size="4.4" font-weight="800">ห้ามคุย</text>
      <text x="17" y="12.6" text-anchor="middle" fill="${PM_INK}" font-size="4.4" font-weight="800">เรื่องงาน</text>
    </g>
  `;

  // Instant Noodle Cup Shelves (right wall)
  const noodleShelf = `
    <g transform="translate(99 36)">
      ${pmShelf(0, 10, 40, '#8A6343')}
      ${pmShelf(0, 22, 40, '#8A6343')}
      ${[3, 12, 21, 30]
        .map(
          (nx, i) =>
            pmK(`M${nx} 10l-1-7h8l-1 7z`, ['#C84637', '#D98E2B', '#2A9D8F', '#E07A5F'][i], 0.8) +
            pmF(pmR(nx, 4.2, 6, 2), '#FFFDF7') +
            pmK(`M${nx} 22l-1-7h8l-1 7z`, ['#2A9D8F', '#C84637', '#E8B84A', '#6D597A'][i], 0.8) +
            pmF(pmR(nx, 16.2, 6, 2), '#FFFDF7')
        )
        .join('')}
    </g>
  `;

  const layerBack =
    pmBasementBackdrop(lit, wallMain, wallLower, floorMain, floorSeam) +
    warmLights +
    waterCooler +
    pantryAppliances +
    noWorkSign +
    noodleShelf;

  // ===== LAYER 2: MIDGROUND (Napping Staff on Old Sofa + Dining Table with Steaming Noodle Cups) =====
  const oldSofa = `
    <g transform="translate(10 66)">
      ${pmSh(pmR(2, 22, 58, 3.5), 0.24)}
      ${pmK(pmR(4, 0, 52, 16), lit ? '#3B7A72' : '#354F4C', 1.1)}
      ${pmK(pmR(0, 8, 8, 16) + pmR(52, 8, 8, 16), lit ? '#2D635C' : '#2A403D', 1)}
      ${pmK(pmR(6, 13, 48, 11), lit ? '#4B9188' : '#3D5C58', 1.05)}
      ${pmL('M30 13v11', '#2D635C', 1)}
      <!-- Cozy Cushion -->
      ${pmK(pmR(9, 6, 11, 8), lit ? '#D98E2B' : '#785D3B', 0.9)}
    </g>
  `;

  const nappingStaff = lit
    ? drawCharacter({
        x: 42,
        y: 92,
        scale: 0.32,
        pose: 'sit',
        top: '#7B6D8D',
        legs: '#343844',
        hairStyle: 'short',
        hc: '#2E2520',
        mood: 'sleepy',
        shadow: false
      }) +
      `<text x="51" y="54" fill="#5CE1FF" stroke="${PM_CREAM}" stroke-width="1.8" paint-order="stroke" font-size="6.8" font-weight="800">Zzz</text>`
    : '';

  // Dining Table with Steaming Instant Noodle Cups (flat solid steam puffs, zero filter)
  const diningTable = `
    <g transform="translate(76 70)">
      ${pmSh(pmR(2, 19, 60, 3.5), 0.24)}
      ${pmK(pmR(4, 4, 54, 16), lit ? '#8A6343' : '#4E3F33', 1.1)}
      ${pmK(pmR(0, 0, 62, 4.5), lit ? '#C89E6E' : '#73614E', 1.1)}
      <!-- 2 Steaming Noodle Cups -->
      ${[12, 36]
        .map(
          (nx, i) => `
          <g transform="translate(${nx} -7)">
            ${
              lit
                ? `<path d="M2 -2q2-3 0-6M6 -1q2-3 0-6" fill="none" stroke="#FFFDF7" stroke-width="1.3" stroke-linecap="round" opacity="0.82"/>`
                : ''
            }
            ${pmK('M0 0h10l-1.5 7.5h-7z', i === 0 ? '#C84637' : '#D98E2B', 0.9)}
            ${pmF(pmR(1, 1.5, 8, 2.2), '#FFFDF7')}
            ${pmL('M7 0l4-4M8.5 0l4-2.5', '#7A5434', 0.9)}
          </g>
        `
        )
        .join('')}
    </g>
  `;

  const layerMid = oldSofa + nappingStaff + diningTable;

  // ===== LAYER 3: FOREGROUND (2 Relaxed Staff Eating Noodles / Sipping Coffee + Cozy Fascia) =====
  const frontStaff = lit
    ? drawCharacter({
        x: 74,
        y: 100,
        scale: 0.335,
        top: '#D98E2B',
        legs: '#3A4352',
        hairStyle: 'bob',
        hc: '#3B2820',
        skin: 1,
        mood: 'happy',
        prop: 'mug'
      }) +
      drawCharacter({
        x: 114,
        y: 100,
        scale: 0.335,
        flip: true,
        top: '#4F7E70',
        legs: '#323640',
        hairStyle: 'fringe',
        hc: '#2A2220',
        acc: ['hood'],
        mood: 'happy',
        prop: 'cup'
      })
    : pmVacantOverlay();

  const breakBadgeIcon = lit
    ? pmNeon('M-4-2h6.5v5.5h-6.5zM2.5-1q2.5 0 0 3.5', '#F5B869', true)
    : `<rect x="-4" y="-2" width="6.5" height="5.5" fill="none" stroke="#8A8175" stroke-width="1.2"/>`;

  const basementFascia =
    pmPosts('#4A3D32') +
    pmSh(pmR(2, 16, 144, 3.5), 0.22) +
    pmK(pmR(2, 2, 144, 14), lit ? '#3D3228' : '#302B27', 1.1) +
    pmF(pmR(2, 3, 144, 2.5), '#FFFDF7', 'opacity="0.14"') +
    pmL('M2 16h144', lit ? '#F5B869' : '#7A746C', 1.6) +
    pmSign('ห้องพักมาม่า', '#2C241E', 88, '#F5B869', lv, lit, breakBadgeIcon);

  return `
    <svg class="room-art-svg is-diorama" viewBox="0 0 148 102" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="ห้องพักพนักงาน เลเวล ${lv}">
      <g class="layer-back">${layerBack}</g>
      <g class="layer-mid">${layerMid}</g>
      <g class="layer-front">${pmGlass()}${frontStaff}${basementFascia}</g>
    </svg>
  `;
}

/**
 * Distinct paper-cut character silhouette (legacy helper kept for untouched rooms until later rounds)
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
 * Room Interior SVG+ Scene
 * - Pilot room `laundry` uses v1.1 Full-Bleed Diorama (148x118)
 * - Other rooms keep Phase 4 markup unchanged until their overhaul rounds
 */
export function renderRoomSceneSvg(room) {
  const type = room?.type;
  const hasStaff = Boolean(room?.staffId);
  const level = room?.level || 1;
  const lvlStars = level >= 3 ? '★★★' : level === 2 ? '★★' : '★';

  // F1: Full-Bleed Paper Mall Dioramas (laundry, boba, art_gallery)
  const frontLit =
    room?.lightsOn !== undefined
      ? Boolean(room.lightsOn)
      : room?.vacant !== true && room?.active !== false;

  if (type === 'laundry') {
    return renderLaundryDioramaSvg({ level, lit: frontLit });
  }

  if (type === 'boba') {
    return renderBobaDioramaSvg({ level, lit: frontLit });
  }

  if (type === 'art_gallery') {
    return renderArtGalleryDioramaSvg({ level, lit: frontLit });
  }

  // F2-F4: Operations Rooms (Round 2 Full-Bleed Dioramas: parcel_call, romance_chat)
  const opsLit = room?.lightsOn !== undefined ? Boolean(room.lightsOn) : hasStaff;

  if (type === 'parcel_call') {
    return renderParcelCallDioramaSvg({ level, lit: opsLit });
  }

  if (type === 'romance_chat') {
    return renderRomanceChatDioramaSvg({ level, lit: opsLit });
  }

  if (type === 'crypto_desk') {
    return renderCryptoDeskDioramaSvg({ level, lit: opsLit });
  }

  if (type === 'ai_voice') {
    return renderAiVoiceDioramaSvg({ level, lit: opsLit });
  }

  // B1: Underground Support Rooms (Round 4 Full-Bleed Dioramas: sim_farm, data_scrape, shredder)
  const b1Lit =
    room?.lightsOn !== undefined
      ? Boolean(room.lightsOn)
      : room?.vacant !== true && room?.active !== false;

  if (type === 'sim_farm') {
    return renderSimFarmDioramaSvg({ level, lit: b1Lit });
  }

  if (type === 'data_scrape') {
    return renderDataScrapeDioramaSvg({ level, lit: b1Lit });
  }

  if (type === 'shredder') {
    const burning = (room?.burnCooldown || 0) > 0;
    return renderShredderDioramaSvg({ level, lit: b1Lit, burning });
  }

  if (type === 'rd_lab') {
    return renderRdLabDioramaSvg({ level, lit: b1Lit });
  }

  // break_room (default support)
  return renderBreakRoomDioramaSvg({ level, lit: b1Lit });
}

/**
 * Empty Room Slot SVG+ — Paper Mall Full-Bleed Bare Concrete Room Awaiting Renovation
 * Seamless 148x102 diorama bay (no dashed wireframe UI box, zero heavy filters).
 */
export function renderEmptySlotSvg(canPlace = false) {
  const wallTop = canPlace ? '#475E5B' : '#575049';
  const wallLow = canPlace ? '#384C4A' : '#453F39';
  const floorCol = canPlace ? '#647672' : '#6A6157';
  const seamCol = canPlace ? '#3C4E4B' : '#474039';
  const postCol = canPlace ? '#3F6660' : '#6B6056';
  const bulbCol = canPlace ? '#9BF6E4' : '#FFE4A3';
  const coneCol = canPlace ? '#7BE8D4' : '#FFE7A8';
  const badgeBg = canPlace ? '#1E4A45' : '#2C2622';
  const badgeBorder = canPlace ? '#6FE3D2' : '#D9B982';
  const badgeText = canPlace ? '+ วางห้องที่นี่' : '+ สร้างห้อง';

  return `
    <svg class="room-art-svg is-diorama is-empty-diorama" viewBox="0 0 148 102" aria-hidden="true">
      <rect x="0" y="0" width="148" height="102" fill="#2E241E"/>
      ${pmRoom(wallTop, wallLow, floorCol, seamCol)}
      <!-- Subtle concrete plaster seams & wall cracks -->
      ${pmL('M50 8v78M98 8v78M14 48h120', '#2E2824', 0.65)}
      ${pmL('M24 26l6 5-3 7M116 32l-5 6 4 5', '#342E29', 0.85)}
      <!-- Dim hanging ceiling bulb & flat light cone (zero filter) -->
      ${pmF('M71 24h6l28 62H43z', coneCol, canPlace ? 'opacity="0.22"' : 'opacity="0.14"')}
      ${pmL('M74 3v16', PM_INK, 1.3)}
      ${pmK('M69 19h10l-2 3.5h-6z', '#3A342F', 0.9)}
      <circle cx="74" cy="24.5" r="3.4" fill="${bulbCol}" stroke="${PM_INK}" stroke-width="1"/>

      <!-- Left corner: stacked old cardboard renovation boxes -->
      <g>
        ${pmSh(pmR(12, 84, 34, 4), 0.28)}
        ${pmK(pmR(11, 67, 22, 18), '#A88963', 1.1)}
        ${pmL('M11 72h22M22 67v18', '#7B6143', 0.9)}
        ${pmK(pmR(26, 73, 18, 12), '#967752', 1.1)}
        ${pmL('M26 77h18M35 73v12', '#6C5338', 0.85)}
        ${pmK(pmR(14, 56, 16, 11), '#B99A73', 1.05)}
        ${pmL('M14 60h16', '#836747', 0.8)}
      </g>

      <!-- Right corner: old paint bucket & leaning broom -->
      <g>
        ${pmSh(pmR(110, 84, 24, 4), 0.25)}
        <!-- Leaning broom -->
        ${pmL('M133 48L124 81', '#8E6D49', 2)}
        ${pmK('M119 78h10l2 7h-14z', '#C4A876', 1)}
        ${pmL('M121 81v4M124 81v4M127 81v4', '#7A6340', 0.8)}
        <!-- Paint bucket -->
        ${pmK('M108 72h12l-1.2 13h-9.6z', '#C9C2B6', 1)}
        ${pmF(pmR(108.5, 72, 11, 3), '#E5DDD0')}
        ${pmL('M109 73q5-5 10 0', '#544E47', 1)}
      </g>

      <!-- Center Paper-Cut "+ สร้างห้อง" Stamp Pill (~18% larger text for crisp mobile legibility) -->
      <g transform="translate(11, 35)">
        ${pmSh(pmR(2, 2.4, 126, 32), 0.36)}
        <rect x="0" y="0" width="126" height="32" rx="6.5" fill="${badgeBg}" stroke="${badgeBorder}" stroke-width="1.9"/>
        <rect x="3" y="3" width="120" height="26" rx="4" fill="none" stroke="${badgeBorder}" stroke-width="0.85" opacity="0.48"/>
        <text x="63" y="21.4" text-anchor="middle" fill="#FFFDF7" font-size="${canPlace ? '14.6' : '16'}" font-weight="800">${badgeText}</text>
      </g>

      ${pmPosts(postCol)}
    </svg>
  `;
}

/**
 * Street Visual Telemetry SVG+ — Vehicle-Only Street Scene (pointer-events: none ALWAYS enforced, zero heavy filters)
 * No pedestrians on the street so the building stays the visual hero and nothing clips at screen edges:
 * - Heat 0-49%  : Quiet sidewalk, streetlamps, trash bin + casual compact car cruising gently
 * - Heat 50-79% : Large tinted black van parked + camera flash bursting from tinted window ("แชะ!! เพจแฉ")
 * - Heat 80-100%: Large police patrol car with red-blue siren ("POLICE · สายตรวจ") + callout ("ว.2 ตรวจพื้นที่")
 */
export function renderStreetSceneSvg(heat) {
  const h = Number(heat) || 0;

  const streetBase = (walkCol, roadCol, curbCol, dashCol, lampGlow = '#FFE6A0') => `
    <!-- Full-Bleed Sidewalk (y=0..29) -->
    <rect x="0" y="0" width="360" height="29" fill="${walkCol}"/>
    ${pmL('M0 14h360M45 0v29M95 0v29M145 0v29M195 0v29M245 0v29M295 0v29M340 0v29', '#8C8173', 0.8)}

    <!-- Left Tall Streetlamp (~3x taller than postbox/bin, rises naturally above sidewalk via overflow: visible) -->
    <g>
      <polygon points="31,-14 14,29 52,29" fill="${lampGlow}" opacity="0.14"/>
      <ellipse cx="15" cy="28.5" rx="9" ry="2.2" fill="${PM_INK}" opacity="0.24"/>
      <!-- Pedestal base + decorative mid-collar + tall tapered pole -->
      <rect x="12.5" y="-23" width="5" height="50.5" rx="1.2" fill="#46413C" stroke="${PM_INK}" stroke-width="1.2"/>
      <rect x="11" y="2" width="8" height="3.2" rx="1" fill="#59534D" stroke="${PM_INK}" stroke-width="1"/>
      <rect x="9.5" y="21.5" width="11" height="6.5" rx="1.5" fill="#3B3632" stroke="${PM_INK}" stroke-width="1.2"/>
      <!-- Gooseneck arm & hooded lamp head -->
      <path d="M15 -22 q2 -5 10 -4 h11 l-4 6 h-13 z" fill="#59534D" stroke="${PM_INK}" stroke-width="1.2" stroke-linejoin="round"/>
      <ellipse cx="29.5" cy="-19.5" rx="6" ry="2.6" fill="${lampGlow}" stroke="${PM_INK}" stroke-width="0.9"/>
    </g>

    <!-- Right Tall Streetlamp (balanced tall counterpart with clean spacing from bin & postbox) -->
    <g>
      <polygon points="329,-14 308,29 346,29" fill="${lampGlow}" opacity="0.14"/>
      <ellipse cx="345" cy="28.5" rx="9" ry="2.2" fill="${PM_INK}" opacity="0.24"/>
      <rect x="342.5" y="-23" width="5" height="50.5" rx="1.2" fill="#46413C" stroke="${PM_INK}" stroke-width="1.2"/>
      <rect x="341" y="2" width="8" height="3.2" rx="1" fill="#59534D" stroke="${PM_INK}" stroke-width="1"/>
      <rect x="339.5" y="21.5" width="11" height="6.5" rx="1.5" fill="#3B3632" stroke="${PM_INK}" stroke-width="1.2"/>
      <path d="M345 -22 q-2 -5 -10 -4 h-11 l4 6 h13 z" fill="#59534D" stroke="${PM_INK}" stroke-width="1.2" stroke-linejoin="round"/>
      <ellipse cx="330.5" cy="-19.5" rx="6" ry="2.6" fill="${lampGlow}" stroke="${PM_INK}" stroke-width="0.9"/>
    </g>

    <!-- Right Sidewalk Props: Red Postbox & Trash Bin (evenly spaced from each other and right streetlamp) -->
    <g>
      <!-- Classic Red Postbox (ตู้ไปรษณีย์แดง) -->
      <ellipse cx="256" cy="28.5" rx="8.5" ry="2.1" fill="${PM_INK}" opacity="0.24"/>
      <rect x="249" y="10" width="14" height="18" rx="2.5" fill="#C83E32" stroke="${PM_INK}" stroke-width="1.2"/>
      <path d="M248 10.5q8-6 16 0z" fill="#A93026" stroke="${PM_INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="251.5" y="12.8" width="9" height="2.4" rx="0.8" fill="#231A14"/>
      <rect x="250.5" y="17.5" width="11" height="4.5" rx="0.8" fill="#F8F3E6" stroke="${PM_INK}" stroke-width="0.7"/>
      <rect x="247.5" y="25.5" width="17" height="3" rx="0.9" fill="#3B3632" stroke="${PM_INK}" stroke-width="1"/>

      <!-- Detailed Sidewalk Trash Bin (ถังขยะ) -->
      <ellipse cx="295" cy="28.5" rx="10" ry="2.2" fill="${PM_INK}" opacity="0.24"/>
      <rect x="286" y="10" width="18" height="18" rx="2.2" fill="#536966" stroke="${PM_INK}" stroke-width="1.2"/>
      <path d="M284.5 10.5h21l-1.5-4.5h-18z" fill="#3F524F" stroke="${PM_INK}" stroke-width="1.15" stroke-linejoin="round"/>
      <rect x="290.5" y="7.2" width="9" height="2.2" rx="0.8" fill="#231A14"/>
      <line x1="290.5" y1="13.5" x2="290.5" y2="24.5" stroke="#2D3C3A" stroke-width="1.2"/>
      <line x1="295" y1="13.5" x2="295" y2="24.5" stroke="#2D3C3A" stroke-width="1.2"/>
      <line x1="299.5" y1="13.5" x2="299.5" y2="24.5" stroke="#2D3C3A" stroke-width="1.2"/>
    </g>

    <!-- Curb Strip (y=28.5..33.5) -->
    <rect x="0" y="28.5" width="360" height="5" fill="${curbCol}" stroke="${PM_INK}" stroke-width="1.2"/>
    ${[14, 64, 114, 164, 214, 264, 314].map((cx) => `<rect x="${cx}" y="29.2" width="24" height="3.5" fill="#FFFDF7" opacity="0.75"/>`).join('')}

    <!-- Asphalt Road (y=33.5..76) -->
    <rect x="0" y="33.5" width="360" height="42.5" fill="${roadCol}"/>
    <line x1="8" y1="55" x2="352" y2="55" stroke="${dashCol}" stroke-width="2.4" stroke-dasharray="16 12" opacity="0.78"/>
  `;

  if (h >= 80) {
    return {
      cls: 'heat-high',
      caption: 'ความเสี่ยง 80%+ · รถสายตรวจจอดเปิดไฟไซเรนตรวจพื้นที่หน้าตึก',
      svg: `
        <svg class="street-svg" viewBox="0 0 360 76" preserveAspectRatio="xMidYMid slice" width="100%" height="76" pointer-events="none" aria-hidden="true">
          ${streetBase('#9B9082', '#312F2E', '#C84637', '#E8B84A', '#FFD394')}

          <!-- Parked Police Patrol Car (full road-lane scale, Paper-Cut Cream Backing) -->
          <g transform="translate(36, 20) scale(1.08)">
            <ellipse cx="68" cy="41" rx="64" ry="5" fill="${PM_INK}" opacity="0.32"/>
            <path d="M12 18L28 6h68l18 12h16q5 0 5 5v14H3V23q0-5 5-5z" fill="${PM_CREAM}" stroke="${PM_CREAM}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M12 18L28 6h68l18 12h16q5 0 5 5v14H3V23q0-5 5-5z" fill="#F8F3E6" stroke="${PM_INK}" stroke-width="1.8" stroke-linejoin="round"/>
            <rect x="4" y="25" width="130" height="6.5" fill="#B8362C"/>
            <text x="68" y="30.2" text-anchor="middle" fill="#FFFDF7" font-size="6.4" font-weight="800">สายตรวจ</text>
            <polygon points="30,9 58,9 58,18 18,18" fill="#414B5C" stroke="${PM_INK}" stroke-width="1.2"/>
            <polygon points="64,9 93,9 108,18 64,18" fill="#414B5C" stroke="${PM_INK}" stroke-width="1.2"/>
            <path d="M36 9h5l-6 9h-5zM74 9h5l-6 9h-5z" fill="#FFFDF7" opacity="0.25"/>
            <!-- Red-Blue Siren Lightbar (flat glow cones, zero filter) -->
            <polygon class="beacon-red" points="56,4 38,-6 62,-6" fill="#EF4444" opacity="0.4"/>
            <polygon class="beacon-blue" points="70,4 64,-6 88,-6" fill="#3B82F6" opacity="0.4"/>
            <rect class="beacon-red" x="52" y="1" width="11" height="5" rx="1.2" fill="#EF4444" stroke="${PM_INK}" stroke-width="1.1"/>
            <rect class="beacon-blue" x="63" y="1" width="11" height="5" rx="1.2" fill="#3B82F6" stroke="${PM_INK}" stroke-width="1.1"/>
            <rect x="128" y="20" width="6" height="4" rx="1" fill="#FFE066" stroke="${PM_INK}" stroke-width="0.9"/>
            <rect x="3" y="20" width="5" height="4" rx="1" fill="#EF4444" stroke="${PM_INK}" stroke-width="0.9"/>
            <circle cx="32" cy="37" r="8.5" fill="#231A14" stroke="${PM_CREAM}" stroke-width="1.6"/>
            <circle cx="32" cy="37" r="4" fill="#9E978B"/>
            <circle cx="106" cy="37" r="8.5" fill="#231A14" stroke="${PM_CREAM}" stroke-width="1.6"/>
            <circle cx="106" cy="37" r="4" fill="#9E978B"/>
          </g>

          <!-- Radio Signal Arcs + Callout Tag -->
          <g transform="translate(216, 36)">
            ${pmL('M-10 10q-4 4 0 8M-15 7q-6 7 0 14', '#EF4444', 1.6)}
            ${pmSh(pmR(1.5, 1.5, 96, 22), 0.28)}
            ${pmK(pmR(0, 0, 96, 22), '#2B2528', 1.3)}
            ${pmL(pmR(2, 2, 92, 18), '#EF4444', 1)}
            <text x="48" y="14.6" text-anchor="middle" fill="#FFFDF7" font-size="10.2" font-weight="800">ว.2 ตรวจพื้นที่</text>
          </g>
        </svg>
      `
    };
  }

  if (h >= 50) {
    return {
      cls: 'heat-mid',
      caption: 'ความเสี่ยง 50–79% · รถตู้ติดฟิล์มดำจอดนิ่งหน้าตึก + แสงแฟลชเพจแฉ',
      svg: `
        <svg class="street-svg" viewBox="0 0 360 76" preserveAspectRatio="xMidYMid slice" width="100%" height="76" pointer-events="none" aria-hidden="true">
          ${streetBase('#A89D8D', '#3B3835', '#D98E2B', '#EFE8D8', '#FFE49E')}

          <!-- Parked Black Tinted Van (full road-lane scale, Paper-Cut Cream Backing) -->
          <g transform="translate(42, 17) scale(1.08)">
            <ellipse cx="70" cy="45" rx="66" ry="5" fill="${PM_INK}" opacity="0.34"/>
            <path d="M6 10q0-6 7-6h90l22 14q7 2 7 9v14H6z" fill="${PM_CREAM}" stroke="${PM_CREAM}" stroke-width="4" stroke-linejoin="round"/>
            <path d="M6 10q0-6 7-6h90l22 14q7 2 7 9v14H6z" fill="#2A282E" stroke="${PM_INK}" stroke-width="1.8" stroke-linejoin="round"/>
            <!-- Tinted Black Windows -->
            <rect x="15" y="9" width="34" height="13" rx="1.5" fill="#141317" stroke="#5A5560" stroke-width="1.1"/>
            <rect x="54" y="9" width="34" height="13" rx="1.5" fill="#141317" stroke="#5A5560" stroke-width="1.1"/>
            <polygon points="93,9 102,9 118,21 93,21" fill="#141317" stroke="#5A5560" stroke-width="1.1"/>
            <path d="M22 9h6l-7 13h-6zM62 9h6l-7 13h-6z" fill="#FFFDF7" opacity="0.14"/>
            <!-- Hidden Camera Lens + Subtle Blinking Star Flash from Tinted Window -->
            <circle cx="71" cy="15.5" r="3.4" fill="#323842" stroke="#8C96A6" stroke-width="1"/>
            <circle cx="71" cy="15.5" r="1.4" fill="#7DE0FF"/>
            <g class="street-flash" transform="translate(71, 13)">
              <polygon points="0,-13 3,-4 12,-5 5,1 9,9 0,4 -9,9 -5,1 -12,-5 -3,-4" fill="#FFE066" stroke="${PM_CREAM}" stroke-width="0.9"/>
              <circle cx="0" cy="0" r="2.8" fill="#FFFDF7"/>
            </g>
            <!-- Van Trim & Lights -->
            <line x1="8" y1="29" x2="130" y2="29" stroke="#524E57" stroke-width="1.4"/>
            <rect x="125" y="24" width="6" height="5" rx="1" fill="#FFE066" stroke="${PM_INK}" stroke-width="0.9"/>
            <rect x="6" y="25" width="4" height="6" rx="1" fill="#C84637" stroke="${PM_INK}" stroke-width="0.9"/>
            <!-- Wheels -->
            <circle cx="34" cy="41" r="8.5" fill="#1A181B" stroke="${PM_CREAM}" stroke-width="1.6"/>
            <circle cx="34" cy="41" r="3.8" fill="#8C8782"/>
            <circle cx="106" cy="41" r="8.5" fill="#1A181B" stroke="${PM_CREAM}" stroke-width="1.6"/>
            <circle cx="106" cy="41" r="3.8" fill="#8C8782"/>
          </g>

          <!-- Speech Callout Tag -->
          <g transform="translate(216, 36)">
            ${pmL('M-16 14L-3 11', '#FFE066', 1.6)}
            ${pmSh(pmR(1.5, 1.5, 98, 22), 0.28)}
            ${pmK(pmR(0, 0, 98, 22), '#2B2528', 1.3)}
            ${pmL(pmR(2, 2, 94, 18), '#FFE066', 1)}
            <text x="49" y="14.6" text-anchor="middle" fill="#FFE066" font-size="10.2" font-weight="800">แชะ!! เพจแฉ</text>
          </g>
        </svg>
      `
    };
  }

  // Heat 0-49%: Calm empty shophouse street (no vehicles, no pedestrians — event-only street telemetry)
  return {
    cls: '',
    caption: 'ความเสี่ยงปกติ · ถนนหน้าตึกเงียบสงบดี ไม่มีเหตุผิดปกติ',
    svg: `
      <svg class="street-svg" viewBox="0 0 360 76" preserveAspectRatio="xMidYMid slice" width="100%" height="76" pointer-events="none" aria-hidden="true">
        ${streetBase('#B8AD9B', '#46433F', '#7A7268', '#EFE8D8')}
      </svg>
    `
  };
}

/**
 * Thin Underground Soil & Sub-Base Strata Divider SVG+ (sits flush below the street road, above B1)
 * Flat paper-cut layers, zero heavy filters, pointer-events: none.
 */
export function renderUndergroundStrataSvg() {
  return `
    <svg class="underground-strata-svg" viewBox="0 0 360 12" preserveAspectRatio="none" width="100%" height="12" pointer-events="none" aria-hidden="true">
      <rect x="0" y="0" width="360" height="2.5" fill="#1F1B18"/>
      <rect x="0" y="2.5" width="360" height="3.5" fill="#524336"/>
      <rect x="0" y="6" width="360" height="6" fill="#2C241E"/>
      <line x1="0" y1="6" x2="360" y2="6" stroke="#3A3028" stroke-width="1"/>
      <g fill="#6B5949" opacity="0.72">
        <rect x="18" y="3.2" width="10" height="1.8" rx="0.9"/>
        <rect x="64" y="3.5" width="7" height="1.5" rx="0.7"/>
        <rect x="118" y="3.1" width="12" height="1.8" rx="0.9"/>
        <rect x="176" y="3.4" width="8" height="1.6" rx="0.8"/>
        <rect x="234" y="3.2" width="11" height="1.8" rx="0.9"/>
        <rect x="292" y="3.5" width="7" height="1.5" rx="0.7"/>
        <rect x="334" y="3.2" width="10" height="1.8" rx="0.9"/>
      </g>
      <g fill="#42362D" opacity="0.85">
        <rect x="40" y="8" width="9" height="1.8" rx="0.9"/>
        <rect x="148" y="8.2" width="11" height="1.6" rx="0.8"/>
        <rect x="262" y="7.8" width="10" height="1.8" rx="0.9"/>
      </g>
    </svg>
  `;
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
