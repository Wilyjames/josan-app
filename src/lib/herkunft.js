// ============================================================
//  Herkunft d'une Zuordnung — « qui a attribué, et quand » (Wortlaut 24.07 :
//  « dans tout les zuordnung il doit avoir le nom et la date.. » / « tout les
//  autres zuordnung »).
//
//  Chaque domaine a historiquement nommé ces deux informations à sa façon
//  (akteur / von / wer / pruefer / zugeordnetVon ; ts / zugeordnetAm /
//  umgehaengtAm / createdAt). Plutôt que de renommer des clés déjà écrites
//  dans le KV — ce qui perdrait l'historique existant — on lit TOUS les alias
//  ici, en un seul endroit, et l'app affiche partout la même chose.
//
//  PIÈGE : `von` porte DEUX sens selon le domaine — l'auteur (Tankbeleg,
//  Rechnung) ou le DÉBUT de période (box LN : von→bis). On ne le prend donc
//  comme nom que s'il ne ressemble pas à une date.
// ============================================================
import { dateLabel } from "./dates.js";

const NAMENS_FELDER = ["zugeordnetVon", "akteur", "wer", "pruefer", "von"];
const ZEIT_FELDER = ["zugeordnetAm", "ts", "umgehaengtAm", "createdAt", "am"];

const leer = (v) => v == null || String(v).trim() === "";
/** Une date ISO / `TT.MM.JJJJ` n'est pas un nom de personne. */
const siehtNachDatumAus = (v) =>
  /^\d{4}-\d{2}-\d{2}/.test(String(v)) || /^\d{1,2}\.\d{1,2}\.\d{2,4}$/.test(String(v).trim());

/** { name, ts } d'une Zuordnung — champs vides si l'enregistrement est muet
 *  (recs écrits avant cette règle : on n'invente rien). */
export function herkunft(rec) {
  if (!rec || typeof rec !== "object") return { name: "", ts: "" };
  let name = "";
  for (const f of NAMENS_FELDER) {
    const v = rec[f];
    if (leer(v)) continue;
    if (f === "von" && siehtNachDatumAus(v)) continue; // c'est un début de période
    name = String(v).trim();
    break;
  }
  let ts = "";
  for (const f of ZEIT_FELDER) {
    if (!leer(rec[f])) { ts = String(rec[f]); break; }
  }
  return { name, ts };
}

/** Date lisible d'une Zuordnung — « 24.07.2026 » (jamais « Invalid Date »). */
export function herkunftDatum(ts) {
  if (leer(ts)) return "";
  const d = new Date(ts);
  return isNaN(d) ? "" : dateLabel(d);
}

/** Ligne prête à afficher : « Anna Muster · 24.07.2026 ».
 *  Chaîne vide si on ne connaît NI le nom NI la date — l'UI n'affiche alors
 *  rien plutôt qu'un « — · — » qui ferait croire à une donnée manquante. */
export function herkunftText(rec) {
  const { name, ts } = herkunft(rec);
  const datum = herkunftDatum(ts);
  if (!name && !datum) return "";
  if (!datum) return name;
  if (!name) return datum;
  return `${name} · ${datum}`;
}

/** Idem, préfixé du verbe métier — « Zugeordnet von Anna Muster · 24.07.2026 ». */
// `herkunftLabel` a été RETIRÉ le 08.08 (inventaire des fonctions jamais
// appelées). Elle préfixait `herkunftText` d'un verbe métier — « Zugeordnet
// von Anna · 24.07.26 ». Aucun écran ne l'a jamais demandé : les dix endroits
// qui affichent une provenance utilisent `herkunftText` et écrivent leur
// propre verbe autour. Une seule mise en forme, celle qui sert.

/** Champs à ÉCRIRE dans un nouveau rec de Zuordnung — un seul appel pour que
 *  tous les domaines stockent la même paire, quel que soit leur historique. */
export function herkunftFelder(akteur, jetzt) {
  return {
    zugeordnetVon: (akteur && String(akteur).trim()) || "",
    zugeordnetAm: jetzt || new Date().toISOString(),
  };
}
