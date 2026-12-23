"use client";

import { useEffect } from "react";
import { useMaxOne } from "@/lib/store";

export function RegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const finish = () => useMaxOne.setState({ hydrated: true });
    const unsub = useMaxOne.persist.onFinishHydration(finish);
    if (useMaxOne.persist.hasHydrated()) finish();
    const t = window.setTimeout(finish, 1200);
    return () => {
      unsub();
      window.clearTimeout(t);
    };
  }, []);
  return null;
}
