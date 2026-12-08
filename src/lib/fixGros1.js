// ============================================================
//  08.12.2026 · M3 · correctifs de l'audit gros-1 (StammdatenSchirm, LohnBereich).
//  INTERRUPTEUR read_from["stamm:fix_gros1_1208"] (AUS par défaut), fiche
//  docs/schalter/stamm-fix_gros1_1208.md. Ce module est PUR : aucune lecture de
//  la carte ici, l'écran pose la question à `schalterAn` et passe la réponse.
//  Aucun calcul de paie : rien d'ici n'entre dans lohn.js / lohn/logic.js.
// ============================================================
import { AUSGABE } from "./dateiAusgabe.js";

export const FIX_GROS1 = "stamm:fix_gros1_1208";

/** n°6 · la sortie d'un fichier a-t-elle eu lieu ? `p` est la promesse que rend
 *  `ladeCsv` (statut d'AUSGABE, ou `{ fehler }` quand la porte a rejeté).
 *  Annulée par l'utilisateur : false, sans message (ce n'est pas une panne).
 *  Rejet ou aucune pièce : `onFehler(e)`, false. Sinon true. */
export async function ausgabeGelungen(p, onFehler = null) {
  let st;
  try { st = await p; } catch (e) { st = { fehler: e }; }
  if (st && typeof st === "object" && "fehler" in st) { if (typeof onFehler === "function") onFehler(st.fehler); return false; }
  if (st === AUSGABE.ABGEBROCHEN) return false;
  if (st === AUSGABE.NICHTS) { if (typeof onFehler === "function") onFehler(new Error("Keine Datei erzeugt")); return false; }
  return true;
}

/** n°10 · les voisins d'un mois dans la barre, même quand il n'y figure pas
 *  (`mi === -1`, un lien a ouvert un mois hors de la liste) : le mois offert
 *  le plus proche de chaque côté, ou null. Clés « AAAA-MM », comparées en texte. */
export function monatNachbarn(monate, mk) {
  const L = Array.isArray(monate) ? monate : [];
  const i = L.indexOf(mk);
  if (i >= 0) return { vor: i > 0 ? L[i - 1] : null, nach: i < L.length - 1 ? L[i + 1] : null };
  let vor = null, nach = null;
  for (const m of L) {
    if (m < mk && (vor == null || m > vor)) vor = m;
    if (m > mk && (nach == null || m < nach)) nach = m;
  }
  return { vor, nach };
}

/** n°18 · un geste à la fois. `zustand` est un objet stable (useRef().current).
 *  `einmal(zustand, an, schluessel, lauf)` :
 *   · `an` faux → rend `false` : l'appelant continue comme avant ;
 *   · appel EXTÉRIEUR (aucun geste en cours) → marque « durch », lance `lauf()`
 *     (qui rappelle la fonction), libère à la fin, rend la promesse ;
 *   · appel INTÉRIEUR (marque « durch ») → passe à « läuft », rend `false` ;
 *   · geste en cours → rend une promesse résolue sans rien faire. */
export function einmal(zustand, an, schluessel, lauf) {
  if (!an || !zustand) return false;
  const s = zustand[schluessel];
  if (s === "durch") { zustand[schluessel] = "laeuft"; return false; }
  if (s === "laeuft") return Promise.resolve(undefined);
  zustand[schluessel] = "durch";
  let p;
  try { p = Promise.resolve(lauf()); } catch (e) { p = Promise.reject(e); }
  return p.finally(() => { delete zustand[schluessel]; });
}

/** n°12 · combien de cases du plan portent ce code de fonction. */
export function schichtenMitFunktion(weeks, code, codeVon) {
  const c = String(code == null ? "" : code).trim();
  if (!c || typeof codeVon !== "function") return 0;
  let n = 0;
  for (const w of (Array.isArray(weeks) ? weeks : [])) {
    for (const b of ((w && w.blocks) || [])) {
      for (const p of ((b && b.pers) || [])) {
        for (const d of ((p && p.perDay) || [])) {
          const f = d && d.funktion;
          if (f && codeVon(f) === c) n++;
        }
      }
    }
  }
  return n;
}

/** n°2 · le texte du refus de la cascade, après un retrait déjà annoncé. */
export function kaskadeFehlerText(e) {
  const m = (e && e.message) || String(e || "");
  return `Mitarbeiter entfernt, Dokumente NICHT archiviert: ${m}`;
}

/** n°5 · le filet d'un gestionnaire SYNCHRONE : sous `an`, l'appel extérieur
 *  marque `zustand`, rappelle `lauf()` dans un try/catch (`onFehler`) et rend
 *  true ; l'appel intérieur (marque posée) ou `an` faux rend false — l'appelant
 *  continue son corps tel qu'avant. */
export function imFilet(zustand, an, lauf, onFehler) {
  if (!an || !zustand || zustand.an) return false;
  zustand.an = true;
  try { lauf(); } catch (e) { if (typeof onFehler === "function") onFehler(e); } finally { zustand.an = false; }
  return true;
}
