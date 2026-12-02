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

export interface StoredOrder {
  id: string;
  createdAt: string;
  customer: CheckoutFormData;
  items: { productId: string; name: string; price: number; quantity: number }[];
  totals: OrderTotals;
  /** Sipariş WhatsApp üzerinden iletilir; online ödeme alınmaz */
  status: "whatsapp";
}

export function createOrderId(): string {
  const n = Math.floor(100000 + Math.random() * 900000);
  return `DNZ-${n}`;
}
