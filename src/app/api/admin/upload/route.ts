import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-guard";
import { isOneDriveConfigured, uploadToOneDrive } from "@/lib/onedrive";

export const runtime = "nodejs";

const MAX_BYTES = 4 * 1024 * 1024;

type DetectedType = "jpg" | "png" | "webp" | "gif" | "heic" | "pdf";
const CONTENT_TYPES: Record<DetectedType, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  pdf: "application/pdf",
};

/** Dosya türünü istemcinin söylediğine göre değil, gerçek içerik imzasına göre belirler */
function detectFileType(b: Buffer): DetectedType | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (b.toString("ascii", 0, 4) === "GIF8") return "gif";
  if (b.toString("ascii", 0, 5) === "%PDF-") return "pdf";
  if (b.toString("ascii", 4, 8) === "ftyp" && /^(heic|heix|hevc|mif1|msf1)/.test(b.toString("ascii", 8, 12))) return "heic";
  return null;
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Geçersiz form." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Dosya gerekli." }, { status: 400 });
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Dosya en fazla 4 MB olabilir." },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const detected = detectFileType(bytes);
  if (!detected) {
    return NextResponse.json(
      { error: "Sadece JPG, PNG, WebP, GIF, HEIC görsel veya PDF yüklenebilir." },
      { status: 400 }
    );
  }
  const isPdf = detected === "pdf";

  if (!isOneDriveConfigured()) {
    return NextResponse.json(
      {
        error:
          "OneDrive yapılandırılmamış. Vercel env: MICROSOFT_CLIENT_ID, MICROSOFT_CLIENT_SECRET, MICROSOFT_REFRESH_TOKEN",
      },
      { status: 503 }
    );
  }

  try {
    const { url, itemId } = await uploadToOneDrive({
      fileName: file.name || (isPdf ? "dosya.pdf" : "gorsel.jpg"),
      contentType: CONTENT_TYPES[detected],
      bytes,
      subfolder: isPdf ? "pdfs" : "images",
    });
    return NextResponse.json({ url, itemId });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Yükleme hatası",
      },
      { status: 500 }
    );
  }
}
