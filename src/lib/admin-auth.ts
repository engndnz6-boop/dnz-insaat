import { createHmac, randomBytes, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE = "dnz_admin_session";
export const ADMIN_SESSION_SECONDS = 60 * 60 * 12;

export function getAdminPassword(): string | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  return password ? password : null;
}

/** İmza anahtarı: SESSION_SECRET varsa o, yoksa şifreden türetilir (şifre değişince tüm oturumlar düşer) */
function signingKey(): string | null {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret) return secret;
  const password = getAdminPassword();
  return password ? `dnz-session-v2:${password}` : null;
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Rastgele kimlikli, süreli ve imzalı oturum jetonu: "<exp>.<nonce>.<imza>" */
export function createAdminSessionToken(): string | null {
  const key = signingKey();
  if (!key) return null;
  const exp = Math.floor(Date.now() / 1000) + ADMIN_SESSION_SECONDS;
  const payload = `${exp}.${randomBytes(12).toString("base64url")}`;
  return `${payload}.${sign(payload, key)}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  const key = signingKey();
  if (!key || !token) return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;
  const [expRaw, nonce, signature] = parts;
  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  return safeEqual(signature, sign(`${expRaw}.${nonce}`, key));
}
