// ============================================================
//  23.12.2026 · A1 — « MEINE BEHALTEN / DIE ANDERE BEHALTEN » RESTE OUVERT JUSQU'AU CHOIX.
//
//  Le panneau ne se ferme pas sans réponse (« Schließen » est gesperrt tant qu'il reste un cas). Mais l'enregistrement
//  suivant, sans conflit, le refermait : une saisie dans une autre case, et la valeur de la personne n'était plus nulle part.
//  Un rechargement aussi. Le conflit se tient donc jusqu'au choix (planAntwortUebernehmen.js) ; ce fichier dit ce qu'il
//  devient quand la semaine change entre-temps. Un chemin porte des numéros (Kasten, ligne) : il se retrouve par ce qui est
//  stable, jamais par le numéro seul, sinon « Meine behalten » écrirait dans le Kasten d'à côté.
// ============================================================
import { istAbgeleiteteSid } from "./schichtId.js";
import { gleichwertig, kastenSchluessel, materialAnker, zeilenAnker } from "./planMerge.js";

/** Le motif au bandeau d'un conflit resté sans choix, et la page qui le tient encore dans son panneau (elle ne le dit pas deux fois). */
export const KONFLIKT_OHNE_WAHL = "funkloch_konflikt", KONFLIKT_SEITE = Math.random().toString(36).slice(2);

const LISTE = { pers: zeilenAnker, mat: materialAnker };
const wertAn = (woche, teile) => teile.reduce((x, t) => (x == null ? x : x[t]), woche);
const name = (block) => ((block && block.titles) || []).find((x) => x) || "";
const leer = (v) => (v === undefined || v === "" ? null : v);
const gleich = (a, b) => gleichwertig(leer(a), leer(b));

/** Retient ce qui nomme la place sans numéro. Seulement si la semaine montre bien, à ce chemin, la valeur enregistrée. */
export function konfliktVerankern(k, woche) {
  if (!k || k.anker || !woche || !woche.blocks) return;
  const t = String(k.pfad || "").split(".");
  if (t[0] !== "blocks" || !/^\d+$/.test(t[1] || "") || !gleich(wertAn(woche, t), k.server)) return;
  const block = woche.blocks[t[1]], kasten = kastenSchluessel(block); if (!kasten) return;
  const f = LISTE[t[2]], zeile = f ? f((block[t[2]] || [])[t[3]]) : null; if (f && !zeile) return;
  k.anker = { kasten, zeile, name: name(block) };
}

/** La place dans `woche` aujourd'hui, ou null si elle n'existe plus ou n'est plus seule de son nom. */
function pfadHeute(k, woche) {
  if (!k.anker) return null;
  const t = String(k.pfad).split("."), einzig = (liste, f, was) => { const i = liste.map(f).reduce((a, x, n) => (x === was ? [...a, n] : a), []); return i.length === 1 ? i[0] : -1; };
  const bi = einzig((woche && woche.blocks) || [], kastenSchluessel, k.anker.kasten); if (bi < 0) return null;
  if (istAbgeleiteteSid(k.anker.kasten) && name(woche.blocks[bi]) !== k.anker.name) return null;   // identité de passage : c'est encore un numéro déguisé
  t[1] = String(bi);
  if (LISTE[t[2]]) { const z = einzig(woche.blocks[bi][t[2]] || [], LISTE[t[2]], k.anker.zeile); if (z < 0) return null; t[3] = String(z); }
  return t.join(".");
}

/** Une écriture a réussi, `woche` est l'état du serveur, `eigene` les chemins que cette écriture a changés.
 *  « offen » (chemin et valeur enregistrée remis à jour), « entschieden » (ma valeur y est, ou je l'ai ressaisie) ou « verloren » (la place n'existe plus). */
export function konfliktNachziehen(k, woche, eigene = []) {
  const pfad = pfadHeute(k, woche); if (!pfad) return "verloren";
  const jetzt = wertAn(woche, pfad.split("."));
  if (eigene.includes(pfad) || gleich(jetzt, k.meins)) return "entschieden";
  k.pfad = pfad; k.server = jetzt === undefined ? null : jetzt;
  return "offen";
}

/** Une case, une phrase : après une coupure, le bandeau a déjà nommé certaines cases avec leurs deux valeurs. Rend ce qui reste à dire, "" si tout l'est. */
export function konfliktNochNichtGesagt(text, gesagt) {
  const m = /^(.*? blieb offen\. )(.*)(\. Bitte im Wochenplan prüfen\.)$/s.exec(text); if (!m) return gesagt.includes(text) ? "" : text;
  const rest = m[2].split(" · ").filter((x) => !gesagt.includes(x)); return rest.length ? m[1] + rest.join(" · ") + m[3] : "";
}
