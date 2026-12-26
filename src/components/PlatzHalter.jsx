// 26.12.2026 (A5) — EIN PLATZ, DER SCHON DA IST. Eine Karte, die nach den Zahlen der Lage kommt (NachDerLage), schob die Seite beim Erscheinen nach unten. Hier steht an ihrer Stelle von Anfang an
// eine leere Karte gleicher Höhe (« wird geladen … »). Die Höhe ist die vom letzten Mal auf diesem Gerät ; gab es da keine Karte, wird nichts frei gehalten.
import { useLayoutEffect, useMemo, useSyncExternalStore } from "react";
import { tt } from "../i18n.js";
import { grussInhalt, grussInhaltSetzen, grussOrt, grussOrtHoeren } from "../lib/smart/grussOrt1224.js";
import { platzHoeren, platzHoehe, platzStand } from "../lib/platzHalten1226.js";

const karte = (h) => ({ boxSizing: "border-box", minHeight: h, padding: "1rem 1.125rem", background: "var(--flaeche)", border: "1px solid var(--linie-weich)", borderRadius: ".75rem", color: "var(--tx-muted)", fontSize: "var(--fs-md)" });
function UnterGruss({ inhalt }) {
  useLayoutEffect(() => { grussInhaltSetzen(inhalt); return () => { if (grussInhalt() === inhalt) grussInhaltSetzen(null); }; }, [inhalt]);   // die echte Karte ist vielleicht schon da : sie bleibt
  return null;
}
export default function PlatzHalter({ name }) {
  const stand = useSyncExternalStore(platzHoeren, () => platzStand(name), () => ""), ort = useSyncExternalStore(grussOrtHoeren, grussOrt, grussOrt), h = useMemo(() => platzHoehe(name), [name]);
  const leer = useMemo(() => <div data-anker={`platz.${name}`} role="status" style={{ ...karte(h), ...(ort ? null : { marginBottom: "var(--sp-5)" }) }}>{tt("wird geladen …")}</div>, [name, h, ort]);
  if (stand || !h) return null;
  return ort ? <UnterGruss inhalt={leer} /> : leer;
}
