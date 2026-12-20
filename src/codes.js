/**
 * Shady Office Tycoon — Phase 5 Promo Code System (FNV-1a Hash + Soft Domain Lock)
 * Pure ES Module (zero DOM dependencies) — plaintext codes are NEVER stored here.
 */

export const FANPAGE_URL = 'https://www.facebook.com/bothklon';
export const FANPAGE_SIGN_TEXT = '★ BOTHKLON FANCLUB ★';

const ALLOWED_HOSTS = new Set([
  '',
  'localhost',
  '127.0.0.1',
  'bothklon.github.io'
]);

/** Normalize user-entered code */
export function normalizeCode(raw) {
  return String(raw ?? '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

/** 32-bit FNV-1a hash (lowercase 8-char hex) */
export function fnv1a32(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/** Soft Domain Lock matching Paper Mall (blocks unauthorized mirror domains from redeeming) */
export function isAllowedDomain(hostname = '') {
  const host = String(hostname || '').toLowerCase().trim();
  if (ALLOWED_HOSTS.has(host)) return true;
  if (host.endsWith('.bothklon.github.io')) return true;
  return false;
}

/** Hashed launch rewards (no plaintext code strings stored) */
export const PROMO_REWARDS = [
  {
    id: 'launch_cash',
    hash: '229fcab6',
    title: 'ทุนตั้งตัวเปิดตัว',
    desc: 'รับเงินเทาตั้งต้น +20,000 บาท',
    apply(next) {
      next.dirtyCash += 20_000;
    }
  },
  {
    id: 'launch_supply',
    hash: '120bf532',
    title: 'ลังซิมและรายชื่อสำรอง',
    desc: 'รับซิมผี +50, รายชื่อเหยื่อ +50, บัญชีม้า +1',
    apply(next) {
      next.resources.sims += 50;
      next.resources.leads += 50;
      next.resources.mules += 1;
    }
  },
  {
    id: 'fanpage_sign',
    hash: '773ff0a3',
    title: 'ป้ายไฟแฟนเพจ Bothklon ตัวจริง',
    desc: 'ปลดล็อกป้ายไฟแฟนเพจบนยอดตึก + ขวัญทีม +10',
    apply(next) {
      next.fanpageSign = FANPAGE_SIGN_TEXT;
      next.morale = Math.min(100, (Number(next.morale) || 0) + 10);
    }
  }
];

/** Pure function: validate & redeem a promo code once per save */
export function redeemPromoCode(state, rawCode, { hostname = '' } = {}) {
  if (!isAllowedDomain(hostname)) {
    return {
      ok: false,
      error: 'DOMAIN_LOCKED',
      message: 'กรุณาเล่นและรับโค้ดผ่านเว็บหลัก bothklon.github.io เท่านั้น',
      state
    };
  }

  const normalized = normalizeCode(rawCode);
  if (!normalized) {
    return {
      ok: false,
      error: 'EMPTY_CODE',
      message: 'กรุณากรอกโค้ดก่อนกดยืนยัน',
      state
    };
  }

  const digest = fnv1a32(normalized);
  const reward = PROMO_REWARDS.find((r) => r.hash === digest);
  if (!reward) {
    return {
      ok: false,
      error: 'INVALID_CODE',
      message: 'โค้ดไม่ถูกต้อง ลองเช็กตัวสะกดจากเพจ facebook.com/bothklon อีกครั้ง',
      state
    };
  }

  const redeemed = Array.isArray(state.redeemedCodes) ? state.redeemedCodes : [];
  if (redeemed.includes(reward.id)) {
    return {
      ok: false,
      error: 'ALREADY_REDEEMED',
      message: `คุณใช้โค้ด "${reward.title}" ไปแล้วในเซฟนี้`,
      state
    };
  }

  const next = JSON.parse(JSON.stringify(state));
  next.redeemedCodes = [...redeemed, reward.id];
  reward.apply(next);

  return {
    ok: true,
    rewardId: reward.id,
    title: reward.title,
    message: `รับรางวัลสำเร็จ: ${reward.title} (${reward.desc})`,
    state: next
  };
}

/** Detect Facebook / LINE / Instagram / TikTok / WebView in-app browsers so we can show Safari/Chrome guide */
export function detectInAppBrowser(userAgent = '', search = '') {
  if (String(search || '').includes('inapp=1')) {
    return { isInApp: true, appName: 'Facebook / LINE' };
  }
  const ua = String(userAgent || '');
  if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return { isInApp: true, appName: 'Facebook' };
  if (/Line\//i.test(ua)) return { isInApp: true, appName: 'LINE' };
  if (/Instagram/i.test(ua)) return { isInApp: true, appName: 'Instagram' };
  if (/TikTok|musical_ly/i.test(ua)) return { isInApp: true, appName: 'TikTok' };
  if (/MicroMessenger/i.test(ua)) return { isInApp: true, appName: 'WeChat' };
  if (/;\s*wv\)/i.test(ua)) return { isInApp: true, appName: 'เบราว์เซอร์ในแอป' };
  return { isInApp: false, appName: '' };
}
