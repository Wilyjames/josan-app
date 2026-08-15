// ============================================================
//  RichtigstellungMarke — n°160 (15.08).
//
//  « Vérifie ensuite si la rectification atteint l'écran métier qui affiche
//    encore la valeur démentie. » — TEST 6, clause 5. Elle n'y arrivait pas :
//  une Schicht rectifiée en « war NICHT ausgefallen » restait affichée
//  AUSFALL · UNBEZAHLT, sans un mot.
//
//  Cette marque ne CHANGE rien : elle DIT. Le journal reste la source, la
//  donnée métier reste intacte, et la personne qui lit l'écran apprend qu'une
//  écriture la concernant a été contestée — avec son motif et son auteur.
//
//  Le composant charge le journal lui-même (comme VerlaufView) : l'écran du
//  plan n'a pas à porter cette donnée, et le monolithe ne reçoit qu'une ligne.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { verlaufListe, richtigstellungenZu } from "../lib/verlauf.js";
import { aufSchreiben } from "../lib/storage.js";
import { berlinZeit } from "../lib/dates.js";

// ------------------------------------------------------------
//  UNE lecture pour TOUS les jours affichés.
//
//  `sGet` ne garde aucun cache en mode équipe : chaque appel part au KV. Une
//  semaine montre dix à quinze panneaux de jour — dix à quinze requêtes pour
//  la même liste. On partage donc la promesse, et on la jette dès qu'une
//  écriture passe (`aufSchreiben` est le bus prévu pour ça) : une
//  rectification enregistrée est visible au rendu suivant, sans recharger.
// ------------------------------------------------------------
let LOG_CACHE = null;
let HORCHT = false;
function logHolen() {
  if (!LOG_CACHE) {
    LOG_CACHE = verlaufListe().catch(() => []);
    if (!HORCHT) { HORCHT = true; try { aufSchreiben(() => { LOG_CACHE = null; }); } catch { /* hors app */ } }
  }
  return LOG_CACHE;
}

export default function RichtigstellungMarke({ bezug }) {
  const [treffer, setTreffer] = useState([]);
  const schluessel = JSON.stringify(bezug || {});
  useEffect(() => {
    let aktiv = true;
    logHolen()
      .then((log) => { if (aktiv) setTreffer(richtigstellungenZu(log, JSON.parse(schluessel))); })
      .catch(() => { if (aktiv) setTreffer([]); });
    return () => { aktiv = false; };
  }, [schluessel]);
  if (!treffer.length) return null;
  // Le titre reprend le mot de l'app — « Korrektur einer früheren Eintragung »,
  // déjà traduit dans les six langues : la marque n'invente aucun vocabulaire.
  const titel = [tt("Korrektur einer früheren Eintragung"),
    ...treffer.map((r) => `• ${r.grund} — ${r.akteur} · ${berlinZeit(r.ts)}`
      + (r.vorher || r.nachher ? ` (${r.vorher ?? "—"} → ${r.nachher ?? "—"})` : ""))].join("\n");
  return (
    <span className="richtig-marke" title={titel}
      aria-label={tt("Korrektur einer früheren Eintragung")}>
      ✎ {treffer.length}
    </span>
  );
}
