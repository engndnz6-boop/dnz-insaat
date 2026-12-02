/**
 * Basit hız sınırı (bellek içi, sunucu örneği başına). Vercel'de her örnek ayrı
 * sayar; tek tek şifre denemesi ve form spam'ini belirgin biçimde zorlaştırır.
 * Daha sert koruma için ileride Upstash/Redis'e taşınabilir.
 */
const hits = new Map<string, number[]>();

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "bilinmiyor";
}

/** true = izin var, false = sınır aşıldı */
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
  }
  return true;
}
