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
//  Depuis le 03.09.2026 il en charge DEUX — la fenêtre vive ET les archives :
//  voir « LA MÉMOIRE LONGUE DE LA MARQUE » plus bas.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { verlaufListe, verlaufArchiv, richtigstellungsArchiv, richtigstellungenZu } from "../lib/verlauf.js";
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
let ARCHIV_CACHE = null;
let HORCHT = false;
function logHolen() {
  if (!LOG_CACHE) {
    LOG_CACHE = verlaufListe().catch(() => []);
    // 03.09.2026 : les DEUX caches tombent à la première écriture — une marque
    // qui daterait est exactement le défaut n°160 sous un autre visage.
    if (!HORCHT) { HORCHT = true; try { aufSchreiben(() => { LOG_CACHE = null; }); aufSchreiben(() => { ARCHIV_CACHE = null; }); } catch { /* hors app */ } }
  }
  return LOG_CACHE;
}

// ------------------------------------------------------------
//  03.09.2026 — LA MÉMOIRE LONGUE DE LA MARQUE (banc spur-verlauf-kern).
//
//  MESURÉ : l'entrée d'origine (« Erfolgreich → Ausfallschicht unbezahlt »)
//  sortie des 500 de la fenêtre vive et partie aux ARCHIVES, la rectification
//  encore vive — la marque rendait **0**, et le Wochenplan réaffichait
//  AUSFALL · UNBEZAHLT sans un mot. Le n°160 revenait de lui-même avec l'ÂGE
//  du journal, jamais avec une régression de code.
//
//  `lib/verlauf.js` portait déjà les deux sources depuis le 02.09
//  (`richtigstellungenZu(log, bezug, auchArchiv)`) ; c'est l'écran qui n'en
//  ouvrait qu'une. Même discipline qu'au-dessus : UNE lecture d'archives pour
//  tous les jours affichés. Et l'archive est RÉDUITE une seule fois à ce qui
//  peut porter une marque — une rectification et l'entrée qu'elle vise — pour
//  que quinze panneaux ne rejouent pas la jointure sur des milliers
//  d'écritures mortes (les archives ne sont plus bornées depuis le 02.09 :
//  ARCHIV_MAX est devenu un seuil d'alerte, plus une guillotine). La règle de
//  cette réduction est pure et vit au module — `richtigstellungsArchiv`,
//  éprouvée au banc ; ici, il ne reste que le partage.
// ------------------------------------------------------------
function archivHolen() {
  if (!ARCHIV_CACHE) {
    ARCHIV_CACHE = Promise.all([logHolen(), verlaufArchiv()])
      .then(([log, arch]) => richtigstellungsArchiv(arch, log))
      .catch(() => []);
  }
  return ARCHIV_CACHE;
}

export default function RichtigstellungMarke({ bezug }) {
  const [treffer, setTreffer] = useState([]);
  const schluessel = JSON.stringify(bezug || {});
  useEffect(() => {
    let aktiv = true;
    Promise.all([logHolen(), archivHolen()])
      .then(([log, archiv]) => {
        if (aktiv) setTreffer(richtigstellungenZu(log, JSON.parse(schluessel), archiv));
      })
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
