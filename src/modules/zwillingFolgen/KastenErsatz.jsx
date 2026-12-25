// 25.12.2026 · ZWILLING-SMART-2 — « + Mitarbeiter » im Kasten : hat die Stelle ihre Funktion, nennt der Zwilling die beste Person ; ein Druck setzt sie ein, mit « Rückgängig ». Von Hand wählen geht daneben wie immer.
// Gerechnet wird erst, wenn der Kasten im Bild ist (HierWennNah), und nach einer Änderung erst, wenn der Plan gespeichert ist. Schalter : wie ZwillingHier.jsx ; aus : nichts.
import { useEffect, useState } from "react";
import HierWennNah from "../../components/loesen/HierWennNah.jsx";

/** So lange speichert der Wochenplan eine Änderung : vorher würde der Knopf auf den alten Plan schreiben. */
const RUHE_MS = 2500, KEINE = [];
export default function KastenErsatz({ offen, ruhe = RUHE_MS }) {
  const [fest, setFest] = useState(offen), marke = (o) => (o ? `${o.ding.id}|${o.satz}|${o.ding.name}` : ""), neu = marke(offen), gleich = marke(fest) === neu;
  useEffect(() => { if (gleich) return undefined; const u = setTimeout(() => setFest(offen), offen ? ruhe : 0); return () => clearTimeout(u); }, [neu, gleich, ruhe]);   // eslint-disable-line react-hooks/exhaustive-deps -- `neu` trägt den Inhalt von `offen`
  return <HierWennNah ursache="person" dinge={gleich && offen ? [offen.ding] : KEINE} satz={offen ? offen.satz : ""} titel="Schicht nicht besetzt" ort={offen ? offen.ding.name : ""} />;
}
