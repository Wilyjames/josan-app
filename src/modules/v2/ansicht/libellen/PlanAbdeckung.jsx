// ============================================================
//  V2 · LIBELLÉS §10.2 · PlanAbdeckung.jsx (plan 1217, V2-TERRAIN LOT 3b-2) — la ligne « Deckung » au-dessus du Wochenplan.
//  La prévision (abdeckung4Wochen ∘ bedarfsprognose) est calculée UNE fois, ici, après le premier dessin, avec les MÊMES
//  entrées que PlanInnen (AppZwilling.jsx, à l'octet) ; elle est passée au Zwilling par sa prop existante `abdeckung`,
//  qui ne recalcule donc pas. Une prop `abdeckung` déjà donnée (bancs, scènes) passe telle quelle.
//  Clé concept:v2_libellen_1218 : planHost ne monte ce composant que si elle est AN. Aucun envoi.
// ============================================================
import { useMemo, useSyncExternalStore } from "react";
import { PlanZwilling as PlanZwillingHeute } from "../../../zwillingRegler/verhalten/AppZwilling.jsx";
import { bedarfsprognose } from "../../../../lib/bedarfsprognose.js";
import { abdeckung4Wochen, kwVon } from "../../../zwillingRegler/etape6/vorausblick.js"; import { isoJahrVon } from "../../../zwillingRegler/q2rest/prognoseIst.js";
import { hfAbdeckungAn } from "../../../../lib/hotfixAbdeckung1214.js";
import { medizinAbonnieren, medizinStand } from "../../../verwaltung/medizinUrteil.js";
import { useNachDemZeichnen } from "../../../../lib/nachDemZeichnen.js";
import { dayDate, isoDay } from "../../../../lib/dates.js";
import { werDaAbo, werDaNr } from "../../../../lib/verfuegbarkeit/wirksam1226.js";
import { deckungAusAbdeckung } from "./modell.js";
import { libellDazu } from "./LibellZeile.jsx";

const keinAbo = () => () => {}; const nullTakt = () => 0;
const montagVon = (w) => { const d = w ? dayDate(w.monday, 0) : null; return d ? isoDay(d) : ""; };

/** La semaine du plan qui porte la KW (même règle que `oeffnen` du Zwilling) ; -1 si absente. */
export function wocheIndex(weeks, kw, isoJahr = null) {
  return (Array.isArray(weeks) ? weeks : []).findIndex((x) => { const m = montagVon(x); return m && kwVon(m) === kw && (!isoJahr || isoJahrVon(m) === Number(isoJahr)); });   // KW 1 existe chaque année
}

export function PlanMitAbdeckung(p) {
  const { weeks, sd, verf, antraege, qualis, vw, waehlen } = p;
  const vorgegeben = p.abdeckung !== undefined;
  const hfAb = hfAbdeckungAn();
  const medTakt = useSyncExternalStore(hfAb ? medizinAbonnieren : keinAbo, hfAb ? medizinStand : nullTakt, hfAb ? medizinStand : nullTakt);
  const vwOk = !hfAb || !(vw && (vw.laedt || vw.lesefehler));
  const daTakt = useSyncExternalStore(werDaAbo, werDaNr, werDaNr);   // « Wer ist da? » : une ligne change, la carte recompte
  const quelle = useMemo(() => (void medTakt, void daTakt, vorgegeben ? null : () => abdeckung4Wochen(bedarfsprognose({
    weeks: Array.isArray(weeks) ? weeks : null, sd: sd || null, verf: verf || null, antraege: Array.isArray(antraege) ? antraege : null,
    schulungen: vwOk && vw && Array.isArray(vw.schulungen) ? vw.schulungen : null, maDokumente: vwOk && vw && Array.isArray(vw.maDokumente) ? vw.maDokumente : null,
    dokumentTypen: vwOk && vw && Array.isArray(vw.dokumentTypen) ? vw.dokumentTypen : null, qualis: Array.isArray(qualis) ? qualis : null, projekte: null, jetzt: new Date(), maFunktionen: (vw && vw.maFunktionen) || null,
  }))), [vorgegeben, weeks, sd, verf, antraege, qualis, vw, medTakt, daTakt, vwOk]);
  const spaeter = useNachDemZeichnen(quelle);
  const abdeckung = vorgegeben ? p.abdeckung : spaeter;
  const d = deckungAusAbdeckung(abdeckung);
  const i = d && d.woche ? wocheIndex(weeks, Number(d.woche.kw), d.woche.isoJahr) : -1;
  const onAktion = typeof waehlen === "function" && i >= 0 ? () => waehlen(i) : null;
  return libellDazu(<PlanZwillingHeute {...p} abdeckung={abdeckung} />, d ? d.libell : null, { onAktion, ort: "wochenplan" });
}
