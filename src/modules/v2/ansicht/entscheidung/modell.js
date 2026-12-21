// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN (correction A2, 19.12.2026) · modell.js — PUR : du formulaire au dossier de décision (concept 14.1).
//  · dossierBauen : le dossier pur (dossier/entscheidung.js dossierOeffnen + varianteHinzufuegen), son état de départ lu par
//    la lecture réelle partagée (anschluss/neuberechnen.js ausgangAus), et la carte variante → geste de la Vernetzung.
//  · gestenWahl : les gestes enregistrés de la Vernetzung, sans aucun geste de paie (même règle que speicher.js istLohn).
//  · versionenAus : la relecture des sources pour la pré-vérification G7 ({ quelle: version | null }, null = « nicht gelesen »).
//  Aucun nom, aucun montant, aucun motif d'absence : l'objet et les options sont du texte saisi par le bureau, le responsable
//  est le PROFIL (jamais une personne).
// ============================================================
import { dossierOeffnen, varianteHinzufuegen } from "../../dossier/entscheidung.js";
import { istLohn } from "../../dossier/speicher.js";
import { ausgangAus } from "../../anschluss/neuberechnen.js"; import { wirkungErgebnis } from "./wirkungFelder1220.js";   // C3 20.12 : concept:v2_dossier_wirkung_felder_1220 (AUS : l'appel d'avant)

const txt = (v) => (v == null ? "" : String(v)).trim();
export const MAX_OPTIONEN = 6;

/** Les gestes que l'on peut attacher à une option : ceux de la Vernetzung, jamais la paie. → [{ id, text }] */
export function gestenWahl(alle = []) {
  return (Array.isArray(alle) ? alle : [])
    .filter((g) => g && txt(g.id) && !istLohn({ geste: g.id, ablauf: g.ablauf, modul: g.modul }))
    .map((g) => ({ id: txt(g.id), text: txt(g.text) || txt(g.id) }));
}

/** La relecture des sources : { quelle: version } pour une source lue, null sinon. */
export function versionenAus(anschluss) {
  const l = anschluss && Array.isArray(anschluss.stand) ? anschluss.stand : [];
  return Object.fromEntries(l.filter((s) => s && txt(s.quelle)).map((s) => [s.quelle, s.stand === "gelesen" && s.version != null ? String(s.version) : null]));
}

/**
 * Le dossier à stocker depuis le formulaire.
 * @param f { objekt, optionen: [{ name, geste }] }
 * @param o { stichtag (minute entière), verantwortlich (profil), anschluss (lecture réelle ou null), erlaubt (ids de gestes) }
 * @returns { ok, dossier?, gesten?, fehler? }
 */
export function dossierBauen(f = {}, { stichtag, verantwortlich, anschluss = null, erlaubt = [], wirkung = false } = {}) {
  const objekt = txt(f.objekt);
  if (!objekt) return { ok: false, fehler: "Objekt fehlt" };
  if (objekt.length > 300) return { ok: false, fehler: "Objekt zu lang" };
  const opt = (Array.isArray(f.optionen) ? f.optionen : []).map((x) => ({ name: txt(x && x.name), geste: txt(x && x.geste) || null, ...(wirkung ? { ergebnis: wirkungErgebnis(x) } : {}) })).filter((x) => x.name);
  if (!opt.length) return { ok: false, fehler: "Keine Option" };
  if (opt.length > MAX_OPTIONEN) return { ok: false, fehler: "Höchstens 6 Optionen" };
  if (new Set(opt.map((x) => x.name.toLowerCase())).size !== opt.length) return { ok: false, fehler: "Zwei Optionen mit demselben Namen" };
  if (opt.some((x) => x.geste && (!erlaubt.includes(x.geste) || istLohn({ geste: x.geste })))) return { ok: false, fehler: "Unbekannte Geste" };
  if (!Number.isInteger(stichtag) || !txt(verantwortlich)) return { ok: false, fehler: "Profil fehlt" };
  let d = dossierOeffnen({ mandat: { objekt, verantwortlich: txt(verantwortlich) }, ausgang: ausgangAus(anschluss, stichtag) });
  const gesten = {};
  for (const x of opt) {
    d = varianteHinzufuegen(d, wirkung ? { name: x.name, ergebnis: x.ergebnis } : { name: x.name });
    const v = d.varianten[d.varianten.length - 1];
    if (x.geste) gesten[v.id] = { geste: x.geste };
  }
  return { ok: true, dossier: d, gesten };
}

/** Ce que dit une décision réussie (allemand). */
export const WIRKUNG_TEXT = Object.freeze({
  nichts: "Entschieden. Die Stufe dieser Geste ist aus: nichts ausgelöst.",
  signal: "Entschieden. Als Signal gemeldet.",
  vorschlag: "Entschieden. Als Vorschlag angelegt.",
  wartet_ja: "Entschieden. Der Auftrag wartet auf Ja.",
  einspruch_frist: "Entschieden. Die Einspruchsfrist läuft.",
});
/** Ce que dit un refus (allemand) — jamais un code brut. */
export function grundText(r) {
  const g = r && r.grund;
  if (g === "inzwischen_geaendert") return r.text || "Inzwischen geändert — bitte neu laden.";
  if (g === "lohn") return "Lohn ist tabu: diese Option wird nicht ausgeführt.";
  if (g === "ohne_geste") return "Diese Option hat keine Geste: nur zum Lesen.";
  if (g === "ungueltig") return r.fehler || "Dossier ungültig.";
  if (g === "vernetzung") return "Nicht ausgeführt — der Ausführer der Vernetzung hat nicht angenommen.";
  if (g === "aus") return "Das Entscheidungsdossier ist aus.";
  if (g === "kein_recht") return "Nur für das Büro.";
  if (r && r.code === "42501") return "Nur für das Büro.";
  if (r && r.code === "55000") return "Das Entscheidungsdossier ist aus.";
  return "Nicht gespeichert — bitte erneut versuchen.";
}
