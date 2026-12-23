// KOMM-11 (08.11) — une rangée qui défile en largeur dit qu'elle continue, comme la palette (.teamapp .xs.ovf) :
// data-ueberlauf = start | mitte | ende sur l'élément, rien quand tout tient ; la feuille met le fondu du côté qui continue.
// `ueberlauf` est un ref à nettoyage (React 19) ; `ueberlaufRef(objetRef)` en fait un ref STABLE qui remplit aussi l'objet ref
// (une fonction neuve à chaque rendu détacherait et rattacherait l'observateur à chaque frappe).
export function ueberlauf(n) {
  if (!n) return undefined;
  const setzen = () => {
    const mehr = n.scrollWidth - n.clientWidth;
    const z = mehr <= 1 ? "" : n.scrollLeft <= 1 ? "start" : n.scrollLeft >= mehr - 1 ? "ende" : "mitte";
    if ((n.dataset.ueberlauf || "") !== z) { if (z) n.dataset.ueberlauf = z; else delete n.dataset.ueberlauf; }
  };
  n.addEventListener("scroll", setzen, { passive: true });
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(setzen) : null; if (!ro) setzen();   // C2-TEMPO 1223 : l'observateur appelle `setzen` avant la première image ; mesurer ici forçait une mise en page entière
  if (ro) { ro.observe(n); for (const k of n.children) ro.observe(k); }
  return () => { n.removeEventListener("scroll", setzen); if (ro) ro.disconnect(); };
}

const STABIL = new WeakMap();
export function ueberlaufRef(objRef) {
  let f = STABIL.get(objRef);
  if (!f) {
    f = (n) => { objRef.current = n; const weg = ueberlauf(n); return () => { if (weg) weg(); objRef.current = null; }; };
    STABIL.set(objRef, f);
  }
  return f;
}
