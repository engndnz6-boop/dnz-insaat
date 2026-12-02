import { strict as assert } from "node:assert";
import { test } from "node:test";
import { sanitizeProducts } from "../src/lib/product-validate";
import { buildImalatCsv } from "../src/lib/imalat/export";

test("bozuk ürünler elenir, slug tekrarı çözülür, sayılar sınırlanır", () => {
  const out = sanitizeProducts([
    { id: "a", name: "A", slug: "x", price: -5, stock: -1, minOrder: 0, vatRate: 500 },
    { id: "b", name: "B", slug: "x", price: "12", variants: [{ id: "v", label: "L", price: -1 }, { label: "" }] },
    { id: "a", name: "kopya" },
    { name: "idsiz" },
    null,
  ]);
  assert.equal(out.length, 2);
  assert.equal(out[0].price, 0);
  assert.equal(out[0].stock, undefined);
  assert.equal(out[0].minOrder, undefined);
  assert.equal(out[0].vatRate, undefined);
  assert.equal(out[1].slug, "x-2");
  assert.equal(out[1].price, 12);
  assert.equal(out[1].variants?.length, 1);
  assert.equal(out[1].variants?.[0].price, undefined);
});

test("taslak yalnızca açıkça false ise işaretlenir", () => {
  const [p] = sanitizeProducts([{ id: "a", name: "A", published: false }]);
  assert.equal(p.published, false);
  const [q] = sanitizeProducts([{ id: "b", name: "B", published: "yok" }]);
  assert.equal(q.published, undefined);
});

test("CSV: BOM, noktalı virgül, ondalık virgül, toplamlar", () => {
  const csv = buildImalatCsv(
    [{ name: 'Profil "C"; 3m', qty: 10, unit: "adet", unitPrice: 12.5, why: "" } as never],
    { systemTitle: "Tavan", measure: 20, measureUnit: "m²", vatRate: 0.2 }
  );
  assert.ok(csv.startsWith("﻿"));
  assert.ok(csv.includes('"Profil ""C""; 3m";10;adet;12,5;125'));
  assert.ok(csv.includes("Genel toplam;150"));
});
