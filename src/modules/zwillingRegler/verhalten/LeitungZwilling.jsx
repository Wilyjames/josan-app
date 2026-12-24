// ============================================================
//  Z1 · F5b (13.12.2026) — BERICHTE et GF-COCKPIT à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu,
//  rien calculé). Règles : leitungZwilling.js. Aucune lecture : rapports, tâches, semaine, lnState et monde de la file
//  arrivent du cockpit.
// ============================================================
import { useMemo, useState, useSyncExternalStore } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { modulVerhaltenAn } from "./schalter.js"; import { zustandAbonnieren, zustandVersionMenue } from "../../zwillingZustand/zustand.js";
import { berichteBefund, kettenBefund } from "./leitungZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";
import { einFensterAn, startZeitraum } from "../../../lib/einFenster1222.js";
import { wocheQuelle } from "../quelle/zahlenQuelle1216.js";
import { leitstandAn } from "../leitstand/schalter.js";
import { useLeitstandDaten } from "../leitstand/laden.js";

export function BerichteZwillingPanel({ berichte, todos, oeffnen = null, an = undefined, jetzt = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const [offen] = useState(() => new Date());   // l'instant de l'ouverture : le rendu reste pur
  const daten = useMemo(() => (ein && Array.isArray(berichte) ? { berichte, todos: Array.isArray(todos) ? todos : [], oeffnen, jetzt: jetzt || offen } : null), [ein, berichte, todos, oeffnen, jetzt, offen]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={berichteBefund} daten={daten} ueber="Zwilling · Kritische Berichte" anker="zwilling.berichte" />;
}

export function KettenZwillingPanel({ week, lnState, welt = null, akteur = "chefin", oeffne = null, istErreichbar = () => true, an = undefined, heute = undefined }) {
  const ein = an === undefined ? modulVerhaltenAn() : !!an;
  const [offen] = useState(() => new Date());   // l'instant de l'ouverture : le rendu reste pur
  const stand = useSyncExternalStore(zustandAbonnieren, zustandVersionMenue, zustandVersionMenue);   // 24.12. : la file vient de l'état commun ; sans lui, le panneau gardait la mesure du moment de l'ouverture
  const daten = useMemo(() => {
    void stand; if (!ein) return null;
    let faelle;
    try { faelle = welt ? entscheidungenFuer(akteur, welt) : []; } catch { faelle = []; }
    const zu = typeof oeffne === "function" && istErreichbar("entscheidungen") === true ? () => oeffne("entscheidungen") : null;
    return { week, lnState: lnState && typeof lnState === "object" ? lnState : null, faelle, heute: heute || heuteIso(), stand: offen.toISOString(), zuEntscheidungen: zu };
  }, [ein, week, lnState, welt, akteur, oeffne, istErreichbar, heute, offen, stand]);
  if (!daten) return null;
  if (einFensterAn() && leitstandAn()) return <KettenGemeinsam daten={daten} akteur={akteur} />;   // PLAN 1222 ; AUS : la ligne d'hier
  return <ZwillingBefund an rechne={kettenBefund} daten={daten} ueber="Zwilling · Kette der Stunde" anker="zwilling.kette" />;
}
/** PLAN 1222 (fix:ein_fenster_1222) : la lecture partagée du Leitstand (la même que la Lage, une seule fois) et son calcul. */
function KettenGemeinsam({ daten, akteur }) {
  const { daten: ls } = useLeitstandDaten(daten.heute, { profil: akteur });
  const mit = useMemo(() => {
    // false : « nicht gelesen » (jamais un faux 0) ; un calcul en échec tombe dans la ligne sobre de ZwillingBefund
    let quelle = false;
    if (ls) { try { quelle = wocheQuelle(ls, daten.faelle, daten.heute, startZeitraum(daten.heute)) || false; } catch { quelle = false; } }
    return { ...daten, week: null, quelle };
  }, [ls, daten]);
  return <ZwillingBefund an bereit={!!ls} rechne={kettenBefund} daten={mit} ueber="Zwilling · Kette der Stunde" anker="zwilling.kette" />;
}
