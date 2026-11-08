// 04.11.2026 · AUD-D01-G1-012 — la règle de components/SichtAnker.jsx, sans React (banc).
/** La règle, sans React (banc) : `onSicht()` une fois à l'entrée en vue ; rend le nettoyage. */
export function sichtBeobachten(el, onSicht, { marge = "300px", IO = typeof IntersectionObserver === "function" ? IntersectionObserver : null } = {}) {
  let fertig = false;
  const los = () => { if (fertig) return; fertig = true; try { if (onSicht) onSicht(); } catch (e) { console.warn("[SichtAnker]", e); } };
  if (!el || !IO) { los(); return () => {}; }
  const io = new IO((eintraege) => {
    if (eintraege.some((e) => e.isIntersecting)) { los(); io.disconnect(); }
  }, { rootMargin: marge });
  io.observe(el);
  return () => io.disconnect();
}

