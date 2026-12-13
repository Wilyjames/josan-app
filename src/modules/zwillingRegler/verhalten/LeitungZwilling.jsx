// ============================================================
//  Z1 · F5b (13.12.2026) — BERICHTE et GF-COCKPIT à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu,
//  rien calculé). Règles : leitungZwilling.js. Aucune lecture : rapports, tâches, semaine, lnState et monde de la file
//  arrivent du cockpit.
// ============================================================
import { useMemo, useState } from "react";
import { heuteIso } from "../../../lib/dates.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { modulVerhaltenAn } from "./schalter.js";
import { berichteBefund, kettenBefund } from "./leitungZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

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
  const daten = useMemo(() => {
    if (!ein) return null;
    let faelle;
    try { faelle = welt ? entscheidungenFuer(akteur, welt) : []; } catch { faelle = []; }
    const zu = typeof oeffne === "function" && istErreichbar("entscheidungen") === true ? () => oeffne("entscheidungen") : null;
    return { week, lnState: lnState && typeof lnState === "object" ? lnState : null, faelle, heute: heute || heuteIso(), stand: offen.toISOString(), zuEntscheidungen: zu };
  }, [ein, week, lnState, welt, akteur, oeffne, istErreichbar, heute, offen]);
  if (!daten) return null;
  return <ZwillingBefund an rechne={kettenBefund} daten={daten} ueber="Zwilling · Kette der Stunde" anker="zwilling.kette" />;
}
