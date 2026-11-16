// ============================================================
//  AUDIT MODUL papierkorb · 11.11.2026 — « LA RESTAURATION DOIT RENDRE
//  L'OBJET ENTIER » (règle du propriétaire).
//
//  CE QUI MANQUAIT. Supprimer un Projekt dépose le Projekt ET chacun de ses
//  Nachträge au Papierkorb (AUD-D14-006, 20261104070000 ; n°126 : « ils
//  partent avec le projet ») — deux écritures, donc des lignes séparées. La
//  porte `papierkorb_wiederherstellen` rend UNE ligne : « Wiederherstellen »
//  sur le Projekt rendait un Projekt SANS ses Nachträge (montants accordés
//  compris), et rien à l'écran ne le disait.
//
//  CE QUE CE FICHIER FAIT, sans rien inventer au serveur : après le Projekt,
//  le poste demande à la MÊME porte, ligne par ligne, les Nachträge de ce
//  Projekt partis AVEC lui (même projektId, ±2 minutes — la fenêtre que la
//  porte applique elle-même au LN de son Kasten, 20261030340000). Chaque
//  ligne est jugée par le serveur comme un clic ; un Nachtrag supprimé seul,
//  plus tôt, ne revient pas. Ce qui n'a pas pu revenir est DIT.
//
//  Et pour tout le reste (les Kästen d'une Baustelle supprimée, plusieurs
//  lignes d'une même écriture) : les lignes déposées dans la MÊME transaction
//  portent le même `entfernt_am` (now()) — l'écran dit combien attendent
//  encore, il ne les restaure pas à la place de la personne.
// ============================================================
import { papierkorbZeile } from "./logic.js";

export const MIT_FENSTER_MS = 2 * 60 * 1000;

const zeit = (iso) => { const t = Date.parse(iso || ""); return Number.isFinite(t) ? t : null; };

/** Ce qui est parti AVEC `roh` et attend encore : { kinder, weitere }. */
export function papierkorbMitgeloescht(rohZeilen, roh) {
  const alle = Array.isArray(rohZeilen) ? rohZeilen : [];
  if (!roh) return { kinder: [], weitere: 0 };
  const offen = alle.filter((x) => x && x.id !== roh.id && !x.wiederhergestellt_am);
  const t0 = zeit(roh.entfernt_am);
  const kinder = roh.domaene === "projekte" && roh.eintrag_id && t0 !== null
    ? offen.filter((x) => x.domaene === "nachtraege" && x.projektId === roh.eintrag_id
        && zeit(x.entfernt_am) !== null && Math.abs(zeit(x.entfernt_am) - t0) <= MIT_FENSTER_MS)
    : [];
  const dabei = new Set(kinder.map((k) => k.id));
  const weitere = roh.entfernt_am
    ? offen.filter((x) => !dabei.has(x.id) && x.entfernt_am === roh.entfernt_am).length
    : 0;
  return { kinder, weitere };
}

const nachtrag = (n) => (n === 1 ? "Nachtrag" : "Nachträge");

/** Après une restauration réussie de `roh` : ses Nachträge reviennent par la
 *  même porte ; rend { geholt, offen, weitere, satz, art } — `satz` vide s'il
 *  n'y a rien à dire. Ne lève jamais (le Projekt, lui, est déjà revenu). */
export async function papierkorbGanzZurueck({ roh, zeilen, wiederherstellen, nachziehen }) {
  const { kinder, weitere } = papierkorbMitgeloescht(zeilen, roh);
  let geholt = 0, offen = 0;
  for (const k of kinder) {
    let r;
    try { r = await wiederherstellen(k.id); } catch { r = null; }
    if (r && r.ok) {
      geholt++;
      try { if (nachziehen) await nachziehen(k, papierkorbZeile(k).was); } catch { /* journal */ }
    } else if (!(r && r.grund === "schon_wiederhergestellt")) offen++;
  }
  const saetze = [];
  if (geholt) saetze.push(`Mit dem Projekt wiederhergestellt: ${geholt} ${nachtrag(geholt)}.`);
  if (offen) saetze.push(`${offen} ${nachtrag(offen)} dieses Projekts ${offen === 1 ? "liegt" : "liegen"} noch im Papierkorb — bitte einzeln wiederherstellen.`);
  if (weitere) saetze.push(weitere === 1
    ? "Ein weiterer Eintrag wurde im selben Vorgang gelöscht und liegt noch im Papierkorb."
    : `${weitere} weitere Einträge wurden im selben Vorgang gelöscht und liegen noch im Papierkorb.`);
  return { geholt, offen, weitere, satz: saetze.join(" "), art: offen ? "err" : undefined };
}
