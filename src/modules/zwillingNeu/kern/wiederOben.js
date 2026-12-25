// ============================================================
//  WIEDER OFFEN KOMMT NACH OBEN (ZWILLING-SMART-3, 25.12.2026 ; V10 ; clé zwilling:dossier_1225). Une chose réglée par un bouton, que la source relue montre de nouveau, passe en tête de la liste avec ses boutons.
//  La liste reste la même : aucune ligne de plus, aucun nombre ne change. Rien n'est revenu, ou la clé est éteinte : la même liste, le même objet.
// ============================================================
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { erledigtAbonnieren, wiederId, wiederOffen } from "../../../components/loesen/erledigt.js";
import { geprueftAbonnieren, geprueftListe, wiederPruefen } from "../../../lib/zwilling/loesen/geprueft-speicher.js";
import { loesenVon } from "./loesen1225.js";

const lesen = () => Object.keys(wiederOffen()).sort().join("\n");
/** PUR. `dingeVon(ligne)` → ses choses, avec leur cause (wiederId). */
export function obenAuf(liste, offen, dingeVon) {
  if (!liste || !offen.length) return liste; const da = new Set(offen), karten = liste.karten || liste.eintraege || [], hoch = karten.filter((e) => dingeVon(e).some((id) => da.has(id))); if (!hoch.length) return liste;
  const ids = new Set(hoch.map((e) => e.id)), vor = (l) => [...hoch, ...l.filter((e) => !ids.has(e.id))], vorn = liste.vorn || [];
  return { ...liste, karten: vor(karten), vorn: vor(vorn).slice(0, Math.max(vorn.length, hoch.length)) };
}
const dingeVon = (e) => { try { const x = loesenVon([e]); return x ? x.dinge.map((d) => wiederId(x.ursache, d.id)) : []; } catch { return []; } };
const gemerkt = () => (geprueftListe() || []).map((e) => e.id).join("\n");
/** Was in einer früheren Sitzung geprüft war und wieder in der Liste steht : die Quelle nachlesen, einmal je Sache und Liste. */
function useNachlesen(liste) {
  const k = useSyncExternalStore(geprueftAbonnieren, gemerkt, gemerkt);
  useEffect(() => { if (!k || !liste) return; const da = new Set(k.split("\n")), l = (liste.karten || liste.eintraege || []).flatMap((e) => { try { const x = loesenVon([e]); return x ? x.dinge.filter((d) => da.has(wiederId(x.ursache, d.id))).map((ding) => ({ ursache: x.ursache, ding })) : []; } catch { return []; } }); if (l.length) wiederPruefen(l); }, [liste, k]);
}
export function useWiederOben(liste) { useNachlesen(liste); const k = useSyncExternalStore(erledigtAbonnieren, lesen, lesen); return useMemo(() => (k ? obenAuf(liste, k.split("\n"), dingeVon) : liste), [liste, k]); }
