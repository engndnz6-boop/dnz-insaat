import { compressImageFile } from "@/lib/pdf-storage";

const MAX_BYTES = 2.5 * 1024 * 1024;

/** Fotoğrafı tarayıcıda küçültür (≈1600 px JPEG) ve OneDrive'a yükler; kalıcı adresi döner */
export async function uploadImage(file: File, key: string): Promise<string> {
  const looksImage =
    file.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|heic|heif)$/i.test(file.name);
  if (!looksImage) throw new Error(`"${file.name}" görsel değil. JPG veya PNG seçin.`);

  let blob: Blob;
  try {
    blob = await compressImageFile(file);
  } catch {
    throw new Error(`"${file.name}" okunamadı. JPG veya PNG deneyin.`);
  }
  if (blob.size > MAX_BYTES) throw new Error(`"${file.name}" çok büyük (en fazla 2,5 MB, küçültme sonrası).`);

  const body = new FormData();
  body.append("file", new File([blob], `${key}.jpg`, { type: "image/jpeg" }));
  body.append("kind", "image");

  let lastError = "";
  for (let attempt = 1; attempt <= 2; attempt++) {
    let res: Response;
    try {
      res = await fetch("/api/admin/upload", { method: "POST", body });
    } catch {
      throw new Error("Bağlantı hatası. İnternetinizi kontrol edin.");
    }
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (res.ok && data.url) return data.url;
    if (res.status === 503) throw new Error("OneDrive yapılandırılmamış; fotoğraf kalıcı kaydedilemez.");
    if (res.status === 401) throw new Error("Oturum süresi doldu. Sayfayı yenileyip tekrar giriş yapın.");
    lastError = data.error || `Fotoğraf yüklenemedi (HTTP ${res.status}).`;
    if (attempt === 1 && (res.status === 429 || res.status >= 500)) {
      await new Promise((r) => setTimeout(r, 800));
      continue;
    }
    break;
  }
  throw new Error(lastError);
}
