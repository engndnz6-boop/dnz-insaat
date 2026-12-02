import type { ImalatLine } from "@/lib/imalat/engine";

type Meta = {
  systemTitle: string;
  measure: number;
  measureUnit: string;
  project?: string;
  vatRate: number;
};

const esc = (v: string | number) => {
  const s = String(v);
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
// Türkçe Excel ondalık virgül bekler
const num = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");

/** Excel'in doğrudan açtığı CSV (noktalı virgül + UTF-8 BOM) */
export function buildImalatCsv(lines: ImalatLine[], meta: Meta): string {
  const subtotal = lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
  const vat = subtotal * meta.vatRate;
  const rows: (string | number)[][] = [
    ["DNZ İnşaat — Malzeme analizi"],
    ["Sistem", meta.systemTitle],
    ["Ölçü", `${num(meta.measure)} ${meta.measureUnit}`],
    ...(meta.project ? [["Proje", meta.project]] : []),
    [],
    ["#", "Malzeme", "Miktar", "Birim", "Birim fiyat (TL)", "Tutar (TL)"],
    ...lines.map((l, i) => [i + 1, l.name, num(l.qty), l.unit, num(l.unitPrice), num(l.qty * l.unitPrice)]),
    [],
    ["", "", "", "", "Ara toplam", num(subtotal)],
    ["", "", "", "", `KDV %${Math.round(meta.vatRate * 100)}`, num(vat)],
    ["", "", "", "", "Genel toplam", num(subtotal + vat)],
    [],
    ["Tahmini listedir; işçilik ve nakliye dahil değildir."],
  ];
  return "﻿" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
}

export function downloadCsv(filename: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
