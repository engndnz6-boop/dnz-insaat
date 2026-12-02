export type MaterialType =
  | "alcipan"
  | "tasyunu"
  | "karolam"
  | "clipin"
  | "bolme-duvar"
  | "aksesuar"
  | "su-tesisati"
  | "elektrik";

export type ColorOption =
  | "beyaz"
  | "gri"
  | "antrazit"
  | "siyah"
  | "bej"
  | "ral";

export type UsageArea =
  | "konut"
  | "ofis"
  | "magaza"
  | "otel"
  | "hastane"
  | "ticari";

export interface TechnicalSpecs {
  dimensions: string;
  material: string;
  weight: string;
  warranty: string;
  thickness?: string;
  finish?: string;
  fireResistance?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
  /** Ana kategori id — yoksa ana kategori, varsa alt kategori */
  parentId?: string | null;
}

export interface PdfCatalog {
  id: string;
  title: string;
  description?: string;
  /** Bağlı kategori (opsiyonel) */
  categoryId?: string;
  /** Dosya adı */
  fileName: string;
  /** IndexedDB anahtarı veya harici URL */
  storageKey?: string;
  url?: string;
  createdAt: string;
}

export type ProductKind = "sale" | "project";

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  currency: "TRY";
  images: string[];
  /** YouTube / Vimeo / MP4 video linki */
  videoUrl?: string;
  /**
   * sale = malzeme satışı (katalog, fiyat, adet)
   * project = imalat / yapılan iş (projeler bölümü, uygulama fotoğrafı)
   */
  kind?: ProductKind;
  /** İmalat kayıtları için konum (örn. Gölbaşı / Ankara) */
  projectLocation?: string;
  /** İmalat kayıtları için iş türü etiketi */
  projectCategory?: string;
  /** Proje: uygulanan işler */
  projectWorks?: string;
  /** Proje: kullanılan malzemeler */
  projectMaterials?: string;
  /** Proje: tamamlanma durumu (örn. Tamamlandı, Devam ediyor) */
  projectStatus?: string;
  /** Ana kategori */
  categoryId: string;
  /** Alt kategori (opsiyonel) */
  subcategoryId?: string;
  /** Ürün kodu */
  code?: string;
  /** Fiyat gösterilmez, “Fiyat teklifi al” çıkar (miktara göre fiyatlanan ürünler) */
  quoteOnly?: boolean;
  /** Satış birimi: adet, m², paket, boy… */
  unit?: string;
  /** Fiyata KDV dahil mi (varsayılan: hariç) */
  vatIncluded?: boolean;
  /** Ebat: en, boy, kalınlık (birimiyle serbest yazı, örn. "120 cm", "12,5 mm") */
  en?: string;
  boy?: string;
  kalinlik?: string;
  /** Kullanım alanı (serbest yazı, örn. "Tavan, kuru hacim") */
  usage?: string;
  /** Renk / desen (serbest yazı, örn. "Beyaz", "Meşe desen") */
  pattern?: string;
  /** Marka — örn. Viko */
  brand?: string;
  /** Model — örn. Novella */
  model?: string;
  material: MaterialType;
  color: ColorOption;
  size: string;
  usageAreas: UsageArea[];
  specs: TechnicalSpecs;
  pdfUrl: string;
  /** Ürün teknik PDF IndexedDB anahtarı */
  pdfStorageKey?: string;
  featured?: boolean;
  inStock: boolean;
  /** Örnek/demo kayıt: gerçek DNZ ürünü ya da işi değildir */
  demo?: boolean;
}

export interface Project {
  id: string;
  title: string;
  location: string;
  category: string;
  beforeImage: string;
  afterImage: string;
  description: string;
  /** YouTube / Vimeo / MP4 */
  videoUrl?: string;
  works?: string;
  materials?: string;
  status?: string;
  /** Örnek/demo kayıt: gerçek DNZ işi değildir */
  demo?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  rating: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface QuoteFormData {
  name: string;
  email: string;
  phone: string;
  company?: string;
  projectType: string;
  message: string;
}
