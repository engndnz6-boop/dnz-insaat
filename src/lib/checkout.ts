import { checkoutConfig } from "@/lib/brand";

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  vat: number;
  total: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export interface PricedLine {
  price: number;
  quantity: number;
  vatIncluded?: boolean;
  /** % cinsinden; boşsa site varsayılanı */
  vatRate?: number;
}

/**
 * Sepet/sipariş toplamı: "KDV dahil" ürünlerde KDV fiyatın içinden ayrılır (toplama eklenmez),
 * "KDV hariç" ürünlerde üstüne eklenir. Sunucu (/api/orders) ile aynı mantık.
 */
export function calcOrderTotals(lines: PricedLine[]): OrderTotals {
  // Kargo ücreti alıcıya ait (karşı ödemeli); sipariş tutarına eklenmez
  let net = 0;
  let vat = 0;
  for (const l of lines) {
    const rate = (l.vatRate ?? checkoutConfig.vatRate * 100) / 100;
    const gross = l.price * l.quantity;
    const n = l.vatIncluded ? gross / (1 + rate) : gross;
    net += n;
    vat += l.vatIncluded ? gross - n : n * rate;
  }
  const subtotal = round2(net);
  const v = round2(vat);
  return { subtotal, shipping: 0, vat: v, total: round2(subtotal + v) };
}

export interface CheckoutFormData {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  note: string;
}

export const ORDER_STATUSES = ["yeni", "arandi", "onaylandi", "teslim", "iptal"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  yeni: "Yeni",
  arandi: "Arandı",
  onaylandi: "Onaylandı",
  teslim: "Teslim edildi",
  iptal: "İptal",
};

export interface StoredOrder {
  id: string;
  createdAt: string;
  customer: CheckoutFormData;
  items: {
    productId: string;
    name: string;
    code?: string;
    unit?: string;
    price: number;
    quantity: number;
  }[];
  totals: OrderTotals;
  /** Sipariş WhatsApp üzerinden iletilir; online ödeme alınmaz */
  status: OrderStatus;
  adminNote?: string;
}

export interface OrdersFile {
  orders: StoredOrder[];
  updatedAt?: string;
}

export const ORDERS_FILE = "siparisler.json";
