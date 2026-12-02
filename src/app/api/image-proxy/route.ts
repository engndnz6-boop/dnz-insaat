import { NextResponse } from "next/server";
import {
  downloadOneDriveShareContentUrl,
  isOneDriveConfigured,
  isOneDriveShareContentUrl,
} from "@/lib/onedrive";
import { extractOgImage, isImgbbPageUrl } from "@/lib/image-url";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 12 * 1024 * 1024;

/** Yalnızca bilinen görsel kaynakları (iç ağ / rastgele site erişimi yok) */
const ALLOWED_HOSTS = [
  "i.ibb.co",
  "ibb.co",
  "images.unsplash.com",
  "api.onedrive.com",
  "1drv.ms",
];
const ALLOWED_SUFFIXES = [".onedrive.live.com", ".sharepoint.com", ".ibb.co"];

function isAllowedImageHost(u: URL): boolean {
  if (u.protocol !== "https:") return false;
  if (u.port && u.port !== "443") return false;
  const host = u.hostname.toLowerCase();
  return ALLOWED_HOSTS.includes(host) || ALLOWED_SUFFIXES.some((x) => host.endsWith(x));
}

async function fetchImageBytes(url: string): Promise<{
  bytes: ArrayBuffer;
  contentType: string;
}> {
  if (!isAllowedImageHost(new URL(url))) throw new Error("İzin verilmeyen görsel adresi.");
  const res = await fetch(url, {
    method: "GET",
    cache: "no-store",
    redirect: "follow",
    headers: {
      // Bazı CDN’ler bot isteğini reddeder
      "User-Agent":
        "Mozilla/5.0 (compatible; DNZSiteImageProxy/1.0)",
      Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
    },
  });
  if (!res.ok) {
    throw new Error(`Görsel alınamadı (${res.status})`);
  }
  const declared = Number(res.headers.get("content-length") || 0);
  if (declared > MAX_IMAGE_BYTES) throw new Error("Görsel çok büyük.");
  const bytes = await res.arrayBuffer();
  if (bytes.byteLength > MAX_IMAGE_BYTES) throw new Error("Görsel çok büyük.");
  let contentType = res.headers.get("content-type") || "";
  if (!contentType.startsWith("image/")) {
    contentType = "image/jpeg";
  }
  return { bytes, contentType };
}

export async function GET(request: Request) {
  const urlObj = new URL(request.url);
  const url = urlObj.searchParams.get("url");

  if (!url) {
    return NextResponse.json(
      { error: "url parametresi gerekli." },
      { status: 400 }
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ error: "Geçersiz url." }, { status: 400 });
  }


  if (!isAllowedImageHost(parsed)) {
    return NextResponse.json({ error: "Bu adresten görsel alınamaz." }, { status: 400 });
  }

  // Eski OneDrive share linkleri tarayıcıda 401 verir → Graph ile çek
  if (isOneDriveShareContentUrl(url)) {
    if (!isOneDriveConfigured()) {
      return NextResponse.json(
        { error: "OneDrive yapılandırılmamış." },
        { status: 503 }
      );
    }
    try {
      const file = await downloadOneDriveShareContentUrl(url);
      return new Response(file.bytes, {
        status: 200,
        headers: {
          "Content-Type": file.contentType,
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
        },
      });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error ? err.message : "OneDrive görseli okunamadı",
        },
        { status: 502 }
      );
    }
  }

  // imgbb sayfa linki (ibb.co/xxx) → og:image ile gerçek fotoğrafa çöz
  if (isImgbbPageUrl(url)) {
    try {
      const pageRes = await fetch(url, {
        method: "GET",
        cache: "no-store",
        redirect: "follow",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          Accept: "text/html,application/xhtml+xml",
        },
      });
      if (!pageRes.ok) {
        return NextResponse.json(
          { error: "ImgBB sayfası okunamadı." },
          { status: 502 }
        );
      }
      const html = await pageRes.text();
      const og = extractOgImage(html);
      if (!og) {
        return NextResponse.json(
          {
            error:
              "ImgBB’de Direct link bulunamadı. i.ibb.co/... adresini kullanın.",
          },
          { status: 422 }
        );
      }
      const file = await fetchImageBytes(og);
      return new Response(file.bytes, {
        status: 200,
        headers: {
          "Content-Type": file.contentType,
          "Cache-Control": "public, max-age=3600, s-maxage=3600",
        },
      });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error ? err.message : "ImgBB görseli çözülemedi",
        },
        { status: 502 }
      );
    }
  }

  try {
    const file = await fetchImageBytes(parsed.toString());
    return new Response(file.bytes, {
      status: 200,
      headers: {
        "Content-Type": file.contentType,
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Görsel proxy edilemedi.",
      },
      { status: 502 }
    );
  }
}
