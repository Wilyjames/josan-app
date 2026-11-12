/* eslint-disable react-refresh/only-export-components -- 03.09.2026, renvoi n°7 : `markenHolen` est la lecture PARTAGÉE de ce composant (une requête pour quinze panneaux de jour, voir l’en-tête) ; le banc doit pouvoir l’appeler sans rendre l’écran, et elle ne peut pas déménager en dehors du fichier qui porte ses caches. */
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
//  voir « LA MÉMOIRE LONGUE DE LA MARQUE » plus bas. Et depuis le renvoi n°7
//  du même jour, la jointure a UN point d'entrée nommé, `markenHolen`, qui
//  retombe sur `richtigstellungenMitArchiv` quand la lecture partagée échoue.
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { verlaufListe, richtigstellungsArchivGezielt, richtigstellungenZu,
  richtigstellungenMitArchiv } from "../lib/verlauf.js";
import { aufSchreiben } from "../lib/storage.js"; import { verlaufFuerMarke, aufTabellenEintrag } from "../lib/verlaufMarke.js";   // r3638 TEMPO : la fenêtre vive sans feuilleter la table (voir verlaufMarke.js)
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
/** Une clé du journal (et seulement elle) — démo globale comprise, où la clé porte son préfixe. */
export const journalSchluessel = (key) => String(key || "").includes("state:eventlog");
let ARCHIV_CACHE = null;
let HORCHT = false;
function logHolen() {
  if (!LOG_CACHE) {
    // 03.09.2026 — LE PROPRIÉTAIRE TRANCHE (renvoi n°7) : plus de `.catch(() => [])`
    // ici. Une lecture ratée rendait un tableau VIDE indistinguable d'un
    // journal sans rectification — la marque disparaissait en silence, et
    // l'écran réaffichait la valeur démentie : le n°160 sous un troisième
    // visage. L'échec remonte maintenant jusqu'à `markenHolen`, qui jette les
    // caches et redemande la paire à la porte du module.
    LOG_CACHE = verlaufFuerMarke(verlaufListe);   // r3638 TEMPO : même résultat, sans les 7–8 pages de verlauf_seite (lib/verlaufMarke.js) ; repli = verlaufListe()
    // 03.09.2026 : les DEUX caches tombent à la première écriture — une marque
    // qui daterait est exactement le défaut n°160 sous un autre visage.
    // 26.10.2026 · PERF WP3 : seule une écriture du JOURNAL (fenêtre vive,
    // tranches, archives — toutes sous `state:eventlog`) les fait tomber. Au
    // repos, la présence du plan, les sentinelles et la cloche écrivent sans
    // cesse : chaque marque remontée relisait alors tout le Verlauf.
    if (!HORCHT) { HORCHT = true; try { aufSchreiben((key) => { if (journalSchluessel(key)) LOG_CACHE = null; }); aufSchreiben((key) => { if (journalSchluessel(key)) ARCHIV_CACHE = null; }); aufTabellenEintrag(() => { LOG_CACHE = null; ARCHIV_CACHE = null; }); } catch { /* hors app */ } }   // r3638 TEMPO Folge : sous verlauf:kv = aus, l'écriture part à la TABLE seule — aucune clé state:eventlog*, le bus aufSchreiben se taisait et la marque gardait l'ancienne liste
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
    ARCHIV_CACHE = richtigstellungsArchivGezielt(logHolen());   // 26.10.2026 · W2 P16 : verlaufArchiv() réduit, lu CIBLÉ (lib/verlauf.js)
    // — seules les tranches qui portent une rectification ou sa cible quittent la base (≈ 33 Mo → quelques tranches).
  }
  return ARCHIV_CACHE;
}

// ------------------------------------------------------------
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE (renvoi n°7) : LA MARQUE PASSE PAR LA PORTE
//  DU MODULE, `richtigstellungenMitArchiv(bezug)`.
//
//  Le renvoi disait : la marque appelle la version SANS archives, donc une
//  rectification meurt avec l'âge du journal. Le fond est acquis — les deux
//  sources sont lues depuis ce matin — mais le chemin restait local, et un
//  chemin local peut re-diverger sans que rien ne rougisse.
//
//  Ce qui est posé ici, et pourquoi ce n'est pas un appel nu par panneau :
//  `richtigstellungenMitArchiv` rouvre SES DEUX lectures à chaque appel
//  (lib/verlauf.js l.241-245). Une semaine affiche dix à quinze panneaux de
//  jour : ce serait vingt à trente requêtes KV pour deux listes identiques —
//  exactement la dépense que l'en-tête de ce fichier interdit. Le chemin
//  partagé reste donc le chemin NORMAL, et il rend le MÊME résultat : les
//  deux passent par `richtigstellungenZu(vive, bezug, archives)`, la
//  réduction `richtigstellungsArchiv` ne retirant que des écritures qu'aucune
//  rectification ne vise. Le banc épingle cette égalité.
//
//  La porte du module devient l'issue de SECOURS, et c'est un gain réel : une
//  lecture ratée rendait `[]` — la marque disparaissait sans un mot. Elle
//  redemande maintenant la paire, seule, aux deux sources.
// ------------------------------------------------------------
export function markenHolen(bezug) {
  const logP = logHolen();
  return Promise.all([logP, archivHolen()])
    .then(([log, archiv]) => richtigstellungenZu(log, bezug, archiv))
    .catch((e) => {
      if (e && e.archivNichtGelesen) { ARCHIV_CACHE = null; return Promise.resolve(logP).then((log) => archivFehlt(richtigstellungenZu(log, bezug, [])), () => archivFehlt([])); }   // r363.8 ARCHIV-LAZY (DELTA R66 B1) : sous verlauf:kv=aus, archive non lue → la fenêtre vive seule, MARQUÉE ; la marque le montre (markeAnzeige)
      LOG_CACHE = null; ARCHIV_CACHE = null;
      return richtigstellungenMitArchiv(bezug).catch(() => []);
    });
}

// ------------------------------------------------------------
//  r363.8 · ARCHIV-LAZY, DELTA R66 B1 — UNE ARCHIVE NON LUE SE VOIT.
//  Sous verlauf:kv=aus, quand la porte ciblée de l'archive tombe, la marque
//  ne relit plus l'archive entière (4,9 Mo, lib/verlauf.js fin de fichier).
//  Rester muette serait le n°160 : l'écran remontrerait la valeur démentie
//  comme si personne ne l'avait contestée. Elle affiche donc « ✎ ? » (ou
//  « ✎ n? » à côté de ce que la fenêtre vive a trouvé) et dit au survol que
//  les corrections plus anciennes n'ont pas pu être vérifiées. L'ouverture
//  suivante redemande (après la pause de la porte). Additif : hors ce cas,
//  la marque est celle d'avant, au caractère près.
// ------------------------------------------------------------
export const ARCHIV_FEHLT_TEXT = "Ältere Korrekturen (Archiv) konnten nicht geprüft werden — diese Angabe kann überholt sein. Beim nächsten Öffnen wird erneut gelesen.";
function archivFehlt(liste) {
  const a = Array.isArray(liste) ? liste : [];
  try { Object.defineProperty(a, "archivFehlt", { value: true, enumerable: false }); } catch { /* figé */ }
  return a;
}
/** Ce que la marque montre pour ces treffer : `null` (rien), ou `{ text, titel, label, archivFehlt }`. */
export function markeAnzeige(treffer) {
  const t = Array.isArray(treffer) ? treffer : [];
  const fehlt = !!t.archivFehlt;
  if (!t.length && !fehlt) return null;
  // Le titre reprend le mot de l'app — « Korrektur einer früheren Eintragung »,
  // déjà traduit dans les six langues : la marque n'invente aucun vocabulaire.
  const zeilen = t.length ? [tt("Korrektur einer früheren Eintragung"),
    ...t.map((r) => `• ${r.grund} — ${r.akteur} · ${berlinZeit(r.ts)}`
      + (r.vorher || r.nachher ? ` (${r.vorher ?? "—"} → ${r.nachher ?? "—"})` : ""))] : [];
  return {
    text: "✎ " + (t.length ? t.length : "") + (fehlt ? "?" : ""),
    titel: [...zeilen, ...(fehlt ? [tt(ARCHIV_FEHLT_TEXT)] : [])].join("\n"),
    label: t.length ? tt("Korrektur einer früheren Eintragung") : tt("Korrekturen nicht vollständig geprüft"),
    archivFehlt: fehlt,
  };
}

export default function RichtigstellungMarke({ bezug }) {
  const [treffer, setTreffer] = useState([]);
  const schluessel = JSON.stringify(bezug || {});
  useEffect(() => {
    let aktiv = true;
    markenHolen(JSON.parse(schluessel))
      .then((r) => { if (aktiv) setTreffer(r); })
      .catch(() => { if (aktiv) setTreffer([]); });
    return () => { aktiv = false; };
  }, [schluessel]);
  if (!treffer.length && !treffer.archivFehlt) return null;   // r363.8 ARCHIV-LAZY (R66 B1) : rien à afficher = rien affiché — SAUF une archive non lue, qui se dit
  const a = markeAnzeige(treffer);   // hors archive non lue, le même texte qu'avant (« ✎ n »)
  return (
    <span className="richtig-marke" title={a.titel} role="img"
      aria-label={a.label} data-archiv-fehlt={a.archivFehlt ? "1" : undefined}>
      {a.text}
    </span>
  );
}
