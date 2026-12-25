// 25.12.2026 (JUMEAU-2 ; CONCEPTS-100, Konzept 1 Nr. 1) · ZwillingHier für lange Listen : geladen und gerechnet wird erst, wenn die Zeile fast im Bild ist.
// So liest ein Register mit fünfzig Einträgen nicht fünfzigmal auf einmal. Ohne IntersectionObserver (alte Geräte, Bänke) : sofort.
import { useEffect, useRef, useState } from "react";
import ZwillingHier from "./ZwillingHier.jsx";

const KANN = typeof IntersectionObserver === "function";
export default function HierWennNah(p) {
  const [nah, setNah] = useState(!KANN), ref = useRef(null);
  useEffect(() => {
    if (nah || !ref.current) return undefined;
    const o = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { setNah(true); o.disconnect(); } }, { rootMargin: "300px" });
    o.observe(ref.current); return () => o.disconnect();
  }, [nah]);
  return nah ? <ZwillingHier {...p} /> : <span ref={ref} aria-hidden="true" />;
}
