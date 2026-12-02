import { checkoutConfig } from "@/lib/brand";

export interface OrderTotals {
  subtotal: number;
  shipping: number;
  vat: number;
  total: number;
}

export function calcOrderTotals(subtotal: number): OrderTotals {
  // Kargo ücreti alıcıya ait (karşı ödemeli); sipariş tutarına eklenmez
  const shipping = 0;
  const vat = Math.round(subtotal * checkoutConfig.vatRate);
  const total = subtotal + shipping + vat;
  return { subtotal, shipping, vat, total };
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
