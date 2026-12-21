// ============================================================
//  V2 · GEDÄCHTNIS · rahmenZeilen.js (compte 2, C2-AUDIT-14-15, 19.12.2026) — LE CADRE D'UNE RÉPONSE, LISIBLE
//  (concept 15.3 : « Pour chaque réponse, afficher la date, le périmètre, la source, le calcul utilisé, les données
//  manquantes et l'action proposée. »).
//  Écart trouvé à l'audit (AUDIT-14-15.md, E-15.3a) : assistent.js `antwortRahmen` calcule ce cadre et
//  anschluss/assistent.js le joint à chaque réponse (`rahmen`), mais l'Assistent n'affiche que kopf / zeilen / grenze :
//  le cadre n'est jamais montré.
//  Ici : AJOUT SEULEMENT. `rahmenZeilen` traduit le cadre en lignes au contrat des réponses de l'Assistent
//  ({ text }) ; `mitRahmen` les ajoute à une réponse. Le raccord (une ligne dans anschluss/assistent.js, zone V2-RACCORD)
//  est demandé au compte 1. Date en Europe/Berlin, explicitement. Rien d'inventé : un champ absent reste « nicht gelesen ».
//  Clé concept:v2_audit_14_15_1219 (AUS) → `mitRahmen` rend la réponse inchangée (même objet).
//  PUR : importe seulement ../dossier/variantenVerlauf.js (la clé).
// ============================================================
import { audit1415An } from "../dossier/variantenVerlauf.js"; import { anzeigeDatum } from "../zeit/anzeigeDatum.js"; import { schalterAn } from "../../../lib/schalterKarte.js";   // I163e : fix:datum_anzeige_1219

const NICHT = "nicht gelesen";
const txt = (v) => (v == null ? "" : String(v)).trim();

/** Minute epoch → « Fr 18.12. 16:40 » en Europe/Berlin ; sinon « nicht gelesen ». */
export function berlinMinute(min) {
  if (!Number.isInteger(min)) return NICHT;
  const d = new Date(min * 60000);
  const tag = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", weekday: "short" }).format(d).replace(".", "");
  const rest = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d).replace(",", "");
  if (schalterAn("fix:datum_anzeige_1219") === true) return `${tag} ${anzeigeDatum(d.toISOString()).replace(",", "")}`;   // I163e : AN → « Fr 18.12.2026 21:05 »
  return `${tag} ${rest}`;
}

/**
 * rahmen : rendu de antwortRahmen → [{ text, rahmen: true }] (six lignes, toujours dans le même ordre).
 */
export function rahmenZeilen(rahmen) {
  const r = rahmen && typeof rahmen === "object" ? rahmen : {};
  const fehlt = Array.isArray(r.fehlendeDaten) ? r.fehlendeDaten.map(txt).filter(Boolean) : [];
  const feld = (v) => (txt(v) || NICHT);
  return [
    { text: `Stand: ${Number.isInteger(r.datum) ? berlinMinute(r.datum) : NICHT}`, rahmen: true },
    { text: `Umfang: ${feld(r.umfang)}`, rahmen: true },
    { text: `Quelle: ${feld(r.quelle)}`, rahmen: true },
    { text: `Rechnung: ${feld(r.rechnung)}`, rahmen: true },
    { text: `Fehlende Daten: ${fehlt.length ? fehlt.join(" · ") : "keine"}`, rahmen: true },
    { text: `Vorgeschlagene Aktion: ${r.aktion && txt(r.aktion.text) ? txt(r.aktion.text) : "keine"}`, rahmen: true },
  ];
}

/** Ajoute le cadre à une réponse de l'Assistent ({ kopf, zeilen, rahmen, … }). Clé AUS → la même réponse, intacte. */
export function mitRahmen(antwort, karte = null) {
  if (!audit1415An(karte) || !antwort || typeof antwort !== "object" || !antwort.rahmen) return antwort;
  return { ...antwort, zeilen: [...(Array.isArray(antwort.zeilen) ? antwort.zeilen : []), ...rahmenZeilen(antwort.rahmen)] };
}
