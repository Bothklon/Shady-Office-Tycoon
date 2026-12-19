/**
 * Shady Office Tycoon — localStorage Persistence & Export/Import Transfer Code
 * Safe for UTF-8 Thai text, uses migrateState() to prevent corrupt/NaN saves.
 */

import { migrateState } from './engine.js';

export const SAVE_STORAGE_KEY = 'shady_office_tycoon_save_v1';
const CODE_PREFIX = 'SOT1:';

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToUtf8(b64) {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function exportSaveCode(state) {
  const clean = migrateState(state);
  const json = JSON.stringify(clean);
  return `${CODE_PREFIX}${utf8ToBase64(json)}`;
}

export function importSaveCode(codeStr) {
  if (typeof codeStr !== 'string') {
    return { ok: false, error: 'รหัสเซฟไม่ถูกต้อง' };
  }
  const trimmed = codeStr.trim();
  if (!trimmed.startsWith(CODE_PREFIX)) {
    return { ok: false, error: 'รหัสเซฟต้องขึ้นต้นด้วย SOT1:' };
  }
  try {
    const payload = trimmed.slice(CODE_PREFIX.length);
    const json = base64ToUtf8(payload);
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'ข้อมูลเซฟเสียหาย' };
    }
    return { ok: true, state: migrateState(parsed) };
  } catch {
    return { ok: false, error: 'ถอดรหัสเซฟไม่สำเร็จ กรุณาตรวจสอบรหัสอีกครั้ง' };
  }
}

export function loadLocalSave(storage = globalThis.localStorage) {
  try {
    const raw = storage?.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return migrateState(parsed);
  } catch {
    return null;
  }
}

export function writeLocalSave(state, storage = globalThis.localStorage) {
  try {
    const clean = migrateState(state);
    storage?.setItem(SAVE_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch {
    return false;
  }
}

export function clearLocalSave(storage = globalThis.localStorage) {
  try {
    storage?.removeItem(SAVE_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
