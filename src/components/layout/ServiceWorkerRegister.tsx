"use client";

import { useEffect } from "react";

/** Üretimde servis çalışanını kaydeder (telefona eklenebilirlik + çevrimdışı sayfa) */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
