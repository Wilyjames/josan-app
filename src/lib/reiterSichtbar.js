// A6 · 23.12.2026 — EINE REITERLEISTE, DIE ROLLT, ZEIGT DEN OFFENEN REITER.
// Am Telefon stand man in « Verträge », und der offene Reiter lag rechts ausserhalb des Bildes. Nur die Leiste rollt,
// nie die Seite (scrollLeft, nicht scrollIntoView) — dieselbe Regel wie in den Leistungsnachweisen.
import { useEffect, useRef } from "react";

/** Um wie viel die Leiste rollt, damit der Reiter in der Mitte steht ; 0, wenn er schon ganz zu sehen ist. */
export function rollenUm(leiste, reiter) {
  if (reiter.left >= leiste.left && reiter.right <= leiste.right) return 0;
  return (reiter.left - leiste.left) - (leiste.width - reiter.width) / 2;
}

export function useReiterSichtbar(offen) {
  const ref = useRef(null);
  useEffect(() => {
    const l = ref.current, b = l && l.querySelector(".on,[aria-pressed=true],[aria-current],[aria-selected=true]");
    if (b && l.scrollWidth > l.clientWidth) l.scrollLeft += rollenUm(l.getBoundingClientRect(), b.getBoundingClientRect());
  }, [offen]);
  return ref;
}
