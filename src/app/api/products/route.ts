import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-guard";
import type { Product } from "@/lib/types";
import { products as seedProducts } from "@/lib/data/products";
import { revalidatePath, revalidateTag } from "next/cache";
import {
  backupThenWriteJson,
  isOneDriveConfigured,
  readJsonFromOneDrive,
} from "@/lib/onedrive";
import { sanitizeProducts } from "@/lib/product-validate";

export const runtime = "nodejs";

const FILE = "products.json";

type ProductsFile = { products: Product[]; updatedAt?: string };

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await isAdminAuthenticated();
  const visible = (list: Product[]) =>
    admin ? list : list.filter((p) => p.published !== false);
  try {
    if (isOneDriveConfigured()) {
      const data = await readJsonFromOneDrive<ProductsFile>(FILE);
      if (data?.products && Array.isArray(data.products) && data.products.length) {
        return NextResponse.json({
          source: "onedrive",
          products: visible(data.products),
          updatedAt: data.updatedAt || null,
        });
      }
    }
    return NextResponse.json({
      source: "seed",
      products: visible(seedProducts),
      updatedAt: null,
    });
  } catch (err) {
    return NextResponse.json(
      {
        source: "seed",
        products: visible(seedProducts),
        updatedAt: null,
        warning: "OneDrive okunamadı",
      },
      { status: 200 }
    );
  }
}

export async function PUT(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Yetkisiz." }, { status: 401 });
  }

  if (!isOneDriveConfigured()) {
    return NextResponse.json(
      { error: "OneDrive yapılandırılmamış." },
      { status: 503 }
    );
  }

  let body: { products?: unknown; baseUpdatedAt?: string | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Geçersiz JSON." }, { status: 400 });
  }

  if (!Array.isArray(body.products) || body.products.length === 0 || body.products.length > 2000) {
    return NextResponse.json(
      { error: "Geçerli bir ürün listesi gerekli." },
      { status: 400 }
    );
  }
  const list = sanitizeProducts(body.products);
  if (list.length === 0) {
    return NextResponse.json({ error: "Geçerli ürün bulunamadı." }, { status: 400 });
  }

  try {
    // Çakışma koruması: sen okuduktan sonra başkası kaydettiyse ezme
    const current = await readJsonFromOneDrive<ProductsFile>(FILE);
    if (
      current?.updatedAt &&
      (body.baseUpdatedAt ?? null) !== current.updatedAt
    ) {
      return NextResponse.json(
        {
          error:
            "Ürünler başka bir yerde değiştirilmiş. Sayfayı yenileyip tekrar deneyin (kaydınız ezilmesin diye durduruldu).",
          conflict: true,
        },
        { status: 409 }
      );
    }
    const updatedAt = new Date().toISOString();
    await backupThenWriteJson(FILE, { products: list, updatedAt } satisfies ProductsFile);
    revalidatePath("/sitemap.xml");
    revalidateTag("products");
    revalidatePath("/urun/[slug]", "page");
    revalidatePath("/katalog");
    return NextResponse.json({ ok: true, updatedAt });
  } catch (err) {
    console.error("products kayıt hatası:", err instanceof Error ? err.message : err);
    return NextResponse.json({ error: "Kayıt yapılamadı." }, { status: 500 });
  }
}
