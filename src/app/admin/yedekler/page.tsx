"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, RotateCcw } from "lucide-react";

type Backup = { name: string; size: number; modified: string };

const LABELS: Record<string, string> = {
  products: "Ürünler",
  projects: "Projeler",
  catalog: "Kategoriler ve PDF katalog",
  "imalat-sistemleri": "İmalat sistemleri",
  "site-settings": "Site ayarları",
  siparisler: "Siparişler",
  "teklif-talepleri": "Teklif talepleri",
};

function labelOf(name: string) {
  const base = name.replace(/-(pzr|pzt|sal|car|per|cum|cmt)-\d{2}\.json$/, "");
  return LABELS[base] || base;
}

export default function BackupsPage() {
  const [list, setList] = useState<Backup[] | null>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/backups", { cache: "no-store" });
      const d = (await res.json()) as { backups?: Backup[]; warning?: string; error?: string };
      if (!res.ok) throw new Error(d.error || "Okunamadı");
      setList(d.backups || []);
      if (d.warning) setMsg(d.warning);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Yedekler okunamadı.");
      setList([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const restore = async (b: Backup) => {
    const when = new Date(b.modified).toLocaleString("tr-TR");
    if (!confirm(`“${labelOf(b.name)}” ${when} tarihli yedeğe geri döndürülsün mü?\n\nŞu anki hâli “geri-yukleme-oncesi” adıyla ayrıca saklanır.`)) return;
    setBusy(b.name);
    setMsg("");
    try {
      const res = await fetch("/api/admin/backups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: b.name }),
      });
      const d = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(d.error || "Geri yüklenemedi.");
      setMsg("Geri yüklendi. Değişiklikleri görmek için sayfayı yenileyin.");
      load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Geri yüklenemedi.");
    } finally {
      setBusy("");
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl text-brand-bone">Yedekler</h1>
      <p className="mt-2 max-w-2xl text-sm text-brand-mist">
        Her kayıttan önce önceki hâl otomatik yedeklenir (saatlik, bir hafta döngülü). Yanlış bir kayıt ya da silme olursa buradan geri dönebilirsiniz. Fotoğraflar ayrıca OneDrive’daki
        <code className="mx-1">images/</code>klasöründe durur.
      </p>
      {msg && <p className="mt-4 text-sm text-brand-gold">{msg}</p>}

      {list === null ? (
        <p className="mt-8 text-sm text-brand-mist">Yükleniyor…</p>
      ) : list.length === 0 ? (
        <div className="mt-8 border border-dashed border-black/10 p-12 text-center text-sm text-brand-mist">
          Henüz yedek yok. İlk ürün/proje/sipariş kaydından sonra burada görünür.
        </div>
      ) : (
        <ul className="mt-8 divide-y divide-black/5 border border-black/5 bg-brand-anthracite/50 text-sm">
          {list.map((b) => (
            <li key={b.name} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
              <div>
                <p className="font-medium text-brand-bone">{labelOf(b.name)}</p>
                <p className="text-xs text-brand-mist">
                  {new Date(b.modified).toLocaleString("tr-TR")} · {Math.max(1, Math.round(b.size / 1024))} KB
                </p>
              </div>
              <div className="flex gap-2">
                <a className="btn-ghost px-3 py-1.5 text-xs" href={`/api/admin/backups?name=${encodeURIComponent(b.name)}`}>
                  <Download className="h-3.5 w-3.5" />
                  İndir
                </a>
                <button type="button" disabled={busy === b.name} onClick={() => restore(b)} className="btn-secondary px-3 py-1.5 text-xs">
                  <RotateCcw className="h-3.5 w-3.5" />
                  {busy === b.name ? "Yükleniyor…" : "Geri yükle"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
