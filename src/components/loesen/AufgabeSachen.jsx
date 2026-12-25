// 25.12.2026 · DAS DOSSIER BEIM DIENST (V7, FONCTIONS-1 ; Schalter zwilling:loest_alles_1224 und zwilling:dossier_1225, AUS : nichts) — die Aufgabe aus dem Zwilling trägt die Knöpfe ihrer Sache : wer sie bekommt, löst sie hier, dann geht sie mit zu (lib/zwilling/loesen/relais.js).
//  Mehrere Sachen, die sich nur einzeln lösen lassen (« Nachbestellen: 3 Einträge », « TÜV: 2 Fahrzeuge ») : jede steht darunter mit ihrem Stand von jetzt und ihren eigenen Knöpfen ; ist die letzte gelöst, geht die Aufgabe zu (u-relais-tueren.js).
import { useEffect, useState } from "react";
import { tt } from "../../i18n.js";
import { queryClient } from "../../data/queryClient.js";
import { werJetzt } from "../../lib/zwilling/loesen/ausfuehren.js";
import { dossierAn } from "../../lib/zwilling/loesen/beweis-lauf.js";
import { einzelneVon } from "../../lib/zwilling/loesen/einzelne.js";
import { OFFEN, sachenVon } from "../../lib/zwilling/loesen/relais.js";
import Loesungen from "./Loesungen.jsx";
import { loestAn } from "./schalter.js";

const neu = () => { queryClient.invalidateQueries({ queryKey: ["koordination"] }).catch(() => {}); };
/** Der Stand von jetzt, mit demselben Leser wie der Beweis. → Map(id → LAGE) ; was er nicht liest, fehlt. */
async function lagen(l) {
  const { leserFuer, lageLesen } = await import("../../lib/zwilling/loesen/beweis-leser.js"), aus = new Map();
  for (const u of new Set(l.map((x) => x.u))) { const d = l.filter((x) => x.u === u); if (leserFuer(u, d)) for (const [id, x] of await lageLesen(u, d)) aus.set(id, x); } return aus;
}
function Einzeln({ sachen, fuer }) {   // `fuer` : wer die Aufgabe hat, bekommt sie nicht noch einmal angeboten
  const [lage, setLage] = useState(null); useEffect(() => { let da = true; lagen(sachen).then((m) => da && setLage(m), (e) => { console.warn("[loesen] Aufgabe", e && e.message); if (da) setLage(new Map()); }); return () => { da = false; }; }, [sachen]);
  if (!lage) return null; const wort = (x) => { const g = (lage.get(x.id) || {}).grund || x.grund, n = x.name; return n && g && !g.startsWith(n) ? `${n}: ${g}` : g || n; }, l = sachen.filter((x) => (lage.get(x.id) || {}).offen !== false && wort(x)); if (!l.length) return null;
  return <ul className="loes-sachen" aria-label={tt("Jede Sache einzeln")}>{l.map((x) => <li key={`${x.u}|${x.id}`}><p>{wort(x)}</p><Loesungen einzeln ursache={x.u} dinge={[{ id: x.id, name: x.name, grund: (lage.get(x.id) || {}).grund || x.grund, fuer }]} onErledigt={neu} /></li>)}</ul>;
}
export default function AufgabeSachen({ t }) {
  const [da] = useState(() => { const l = loestAn() && dossierAn() && OFFEN.includes(t.status || "offen") ? sachenVon(t) : []; return l.length ? { ursache: l[0].u, dinge: [{ id: `aufgabe:${t.id}`, name: t.titel }], einzelne: einzelneVon(l, werJetzt()) } : null; });   // einmal gelesen : nach dem Druck bleiben Ergebnis und « Rückgängig » stehen
  return da ? <>{da.einzelne.length ? <Einzeln sachen={da.einzelne} fuer={t.besitzerRolle} /> : null}{da.einzelne.length && !OFFEN.includes(t.status || "offen") ? null : <Loesungen ursache={da.ursache} dinge={da.dinge} onErledigt={neu} />}</> : null;
}
