// ============================================================
//  TAGESBERICHT · A+2b — LES ANGABEN DU DATENSCHUTZHINWEIS (Art. 13 DSGVO), PUR (aucun réseau, aucun React).
//  La Geschäftsführung remplit dans l'app les trous du texte (konstanten.js, HINWEIS_TEXT) ; le serveur les garde
//  (20261125330000, tagesbericht_hinweis_angaben_lesen / _schreiben). Ce fichier dit :
//    · ANGABEN_FELDER : les six champs, leurs libellés, leurs longueurs (= les checks du serveur, banc pglite ⑤) ;
//    · angabenPruefen(felder) : les mêmes refus que le serveur, mêmes messages (démo, éditeur) ;
//    · angabenOffen(felder) / angabenVollstaendig(felder) : ce qui manque encore ;
//    · hinweisTextMit(felder) : le texte Art. 13 avec les valeurs ; un champ vide garde son trou visible
//      « [… von der Geschäftsführung einzutragen] ». Tout vide = HINWEIS_TEXT, octet pour octet.
//  Texte NU, jamais de HTML. Aucune donnée réelle ici : la GF saisit dans l'app.
// ============================================================
import { HINWEIS_TEXT } from "./konstanten.js";

/** Les champs, dans l'ordre du texte. `max` = la longueur du serveur ; `art: "datum"` = « YYYY-MM-DD ». */
export const ANGABEN_FELDER = Object.freeze([
  { key: "verantwortlich", label: "Verantwortlicher (Unternehmen, Anschrift)", max: 300, beispiel: "Name des Unternehmens, Straße, PLZ Ort" },
  { key: "kontakt", label: "Kontakt für Datenschutzfragen", max: 200, beispiel: "E-Mail-Adresse oder Telefon" },
  { key: "auftragsverarbeiter", label: "KI-Dienstleister und Vertrag nach Art. 28 DSGVO", max: 500, beispiel: "Anbieter des Sprachmodells; Vertrag nach Art. 28 vom …" },
  { key: "rechtsgrundlagen", label: "Prüfung der Rechtsgrundlagen", max: 300, beispiel: "z. B. „Rechtsgrundlagen geprüft am …“" },
  { key: "freigabe", label: "Unterschrift der Geschäftsführung", max: 200, beispiel: "Name und Funktion" },
  { key: "freigabe_am", label: "Datum der Unterschrift", art: "datum" },
]);
export const ANGABEN_KEYS = Object.freeze(ANGABEN_FELDER.map((f) => f.key));
/** Rien de rempli (aucune ligne au serveur). */
export const ANGABEN_LEER = Object.freeze(Object.fromEntries(ANGABEN_KEYS.map((k) => [k, null])));
/** La première date de signature acceptée (le serveur : 01.01.2026 ; la fin : aujourd'hui, Berlin). */
export const FREIGABE_AB = "2026-01-01";

const labelVon = (k) => (ANGABEN_FELDER.find((f) => f.key === k) || { label: k }).label;
const leer = (v) => v == null || String(v).trim() === "";
/** btrim() du serveur : les ESPACES autour seulement (un saut de ligne reste, et se refuse). */
const trimm = (s) => s.replace(/^ +| +$/g, "");
// eslint-disable-next-line no-control-regex
const STEUERZEICHEN = /[\u0000-\u001f\u007f]/;
const DATUM = /^\d{4}-\d{2}-\d{2}$/;
const echtesDatum = (s) => {
  if (!DATUM.test(s)) return false;
  const d = new Date(`${s}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

/** Les valeurs lues (forme du serveur ou partielle) → un objet complet, null = trou. */
export function angabenAus(felder) {
  const f = felder && typeof felder === "object" ? felder : {};
  return Object.fromEntries(ANGABEN_KEYS.map((k) => [k, leer(f[k]) ? null : String(f[k]).trim()]));
}

/** Les mêmes refus que tagesbericht_hinweis_angaben_schreiben (22023), dans le même ordre.
 *  → { felder } (normalisés : trim, "" = null) | { fehler, code: "22023" }. `heute` = « YYYY-MM-DD » de Berlin. */
export function angabenPruefen(felder, { heute = null } = {}) {
  const refus = (fehler) => ({ fehler, code: "22023" });
  if (!felder || typeof felder !== "object" || Array.isArray(felder)) return refus("Eingabe ungültig — die Angaben als Objekt");
  for (const k of Object.keys(felder)) if (!ANGABEN_KEYS.includes(k)) return refus(`Unbekanntes Feld: ${k}`);
  const out = {};
  for (const f of ANGABEN_FELDER.filter((x) => x.art !== "datum")) {
    if (!Object.hasOwn(felder, f.key)) continue;
    const v = felder[f.key];
    if (v != null && typeof v !== "string") return refus(`${f.label}: Text erwartet`);
    const s = v == null || trimm(v) === "" ? null : trimm(v);
    if (s != null && STEUERZEICHEN.test(s)) return refus(`${f.label}: nur eine Zeile, ohne Zeilenumbruch`);
    if (s != null && [...s].length > f.max) return refus(`${f.label}: höchstens ${f.max} Zeichen`);
    out[f.key] = s;
  }
  if (Object.hasOwn(felder, "freigabe_am")) {
    const v = felder.freigabe_am;
    let d = null;
    if (v == null || (typeof v === "string" && v.trim() === "")) d = null;
    else if (typeof v === "string" && echtesDatum(v.trim())) d = v.trim();   // le serveur : btrim, puis le motif
    else return refus("Datum der Unterschrift ungültig — als JJJJ-MM-TT");
    if (d != null && (d < FREIGABE_AB || (heute && d > heute))) return refus("Datum der Unterschrift: frühestens 01.01.2026, spätestens heute");
    out.freigabe_am = d;
  }
  return { felder: out };
}

/** Les libellés des champs encore vides, dans l'ordre du texte. */
export function angabenOffen(felder) {
  const a = angabenAus(felder);
  return ANGABEN_FELDER.filter((f) => a[f.key] == null).map((f) => f.label);
}
export const angabenVollstaendig = (felder) => angabenOffen(felder).length === 0;

// ---- le texte ----
// Les trous de HINWEIS_TEXT (konstanten.js), tels quels : chacun est remplacé par sa valeur, ou reste.
export const LUECKE = Object.freeze({
  verantwortlichKontakt: "[Unternehmen, Anschrift, Kontakt — von der Geschäftsführung einzutragen]",
  rechtsgrundlagen: "[Rechtsgrundlagen von der Geschäftsführung prüfen lassen]",
  auftragsverarbeiter: "[Anbieter und Vertrag nach Art. 28 DSGVO — von der Geschäftsführung einzutragen]",
  freigabe: "[Unterschrift der Geschäftsführung und Datum — von der Geschäftsführung einzutragen]",
});
// Les trous d'un seul champ quand l'autre de la même ligne est rempli.
const TEIL = Object.freeze({
  verantwortlich: "[Unternehmen, Anschrift — von der Geschäftsführung einzutragen]",
  kontakt: "[Kontakt — von der Geschäftsführung einzutragen]",
  freigabe: "[Unterschrift der Geschäftsführung — von der Geschäftsführung einzutragen]",
  freigabe_am: "[Datum — von der Geschäftsführung einzutragen]",
});
/** Une valeur glissée avant un point du texte : sans son propre point final (« … GmbH.. » jamais). */
const ohnePunkt = (s) => String(s).replace(/[.\s]+$/, "");
/** « YYYY-MM-DD » → « TT.MM.JJJJ ». */
export const datumDeutsch = (iso) => (DATUM.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

/** Le texte Art. 13 avec les valeurs de la GF ; un champ vide garde son trou. Tout vide = HINWEIS_TEXT. */
export function hinweisTextMit(felder) {
  const a = angabenAus(felder);
  let t = HINWEIS_TEXT;
  if (a.verantwortlich != null || a.kontakt != null) {
    t = t.replace(LUECKE.verantwortlichKontakt,
      () => `${a.verantwortlich != null ? ohnePunkt(a.verantwortlich) : TEIL.verantwortlich}; Kontakt: ${a.kontakt != null ? ohnePunkt(a.kontakt) : TEIL.kontakt}`);
  }
  if (a.rechtsgrundlagen != null) t = t.replace(LUECKE.rechtsgrundlagen, () => `(${ohnePunkt(a.rechtsgrundlagen)})`);
  if (a.auftragsverarbeiter != null) t = t.replace(LUECKE.auftragsverarbeiter, () => `(${ohnePunkt(a.auftragsverarbeiter)})`);
  if (a.freigabe != null || a.freigabe_am != null) {
    t = t.replace(LUECKE.freigabe,
      () => `${a.freigabe != null ? a.freigabe : TEIL.freigabe}, ${a.freigabe_am != null ? datumDeutsch(a.freigabe_am) : TEIL.freigabe_am}`);
  }
  return t;
}
