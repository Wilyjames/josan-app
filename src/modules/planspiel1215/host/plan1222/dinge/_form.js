// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LE VOCABULAIRE DU PLAN C « Die Dinge » (docs/planspiel-1215/konzept/1-KONZEPT.md §2, §4, §5).
//  Clé planspiel:plan_konzept_1222 (AUS : personne ne charge ce dossier). PUR : ni React, ni réseau, ni horloge.
//  Chaque sorte d'objet a SA forme (lisible sans la couleur), les maillons et les conditions qu'elle touche. Chaque état a son
//  mot, son signe et sa couleur. Les maillons, conditions et profils viennent du contrat commun (stunde/_vertrag.js).
// ============================================================
import { GLIEDER, BEDINGUNGEN } from "../stunde/_vertrag.js";

export { GLIEDER, BEDINGUNGEN };
export const NICHT_DEIN = "nicht für dein Profil";
export const NG = "nicht gelesen";
export const txt = (v) => (v == null ? "" : String(v)).trim();
export const liste = (x) => (Array.isArray(x) ? x : []);
export const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
export const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Les minutes entières d'une durée en heures : toutes les additions se font en minutes (aucun arrondi ne s'accumule). */
export const minuten = (std) => Math.round((zahl(std) || 0) * 60);
export const std = (std0) => (zahl(std0) == null ? NG : `${(Math.round(std0 * 10) / 10).toFixed(1).replace(/\.0$/, "").replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".")} Std.`);
export const menge = (x, einheit = "") => { const e = txt(einheit); return zahl(x) == null ? NG : e === "h" ? std(x) : `${(Math.round(x * 100) / 100).toLocaleString("de-DE")}${e ? ` ${e}` : ""}`; };
export const datum = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(txt(iso)) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : NG);
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const wochentag = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(txt(iso)) ? WT[new Date(`${iso.slice(0, 10)}T12:00:00Z`).getUTCDay()] : "");
export const tagText = (iso) => `${wochentag(iso)} ${datum(iso)}`.trim();
export const tagPlus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const anzahl = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;

// ------------------------------------------------------------
//  ① LES ÉTATS. « ohne » = rien n'est demandé (neutre) ; « unbekannt » = la source n'est pas lue : jamais compté comme vert.
// ------------------------------------------------------------
export const ZUSTAND = Object.freeze({
  rot: Object.freeze({ rang: 4, wort: "blockiert", zeichen: "✕" }),
  offen: Object.freeze({ rang: 3, wort: "offen", zeichen: "!" }),
  unbekannt: Object.freeze({ rang: 2, wort: NG, zeichen: "?" }),
  ok: Object.freeze({ rang: 1, wort: "in Ordnung", zeichen: "✓" }),
  ohne: Object.freeze({ rang: 0, wort: "nicht nötig", zeichen: "–" }),
});
/** Le même état dans les mots de la feuille commune (design/jetons.js). */
export const PSD = Object.freeze({ rot: "blockiert", offen: "spaet", unbekannt: "ungelesen", ok: "ok", ohne: "neutral" });
export const zustandGueltig = (z) => (Object.prototype.hasOwnProperty.call(ZUSTAND, z) ? z : "unbekannt");
/** Le plus défavorable ; liste vide → « ohne ». */
export const schlechtester = (l) => liste(l).reduce((s, z) => (ZUSTAND[zustandGueltig(z)].rang > ZUSTAND[s].rang ? zustandGueltig(z) : s), "ohne");

// ------------------------------------------------------------
//  ② LES SORTES D'OBJETS. `pfad` : la silhouette, dans une case 24 × 24 (dessinée par la carte et par la fiche).
//     `glieder` / `bedingungen` : ce que l'objet touche LUI-MÊME (concept §2 : « une Schicht se trouve sur les maillons 2 à 4,
//     son véhicule sur la condition Fahrzeug, son LN sur le maillon 5 »).
// ------------------------------------------------------------
const art = (o) => Object.freeze({ ...o, glieder: Object.freeze(o.glieder || []), bedingungen: Object.freeze(o.bedingungen || []) });
export const ART = Object.freeze({
  projekt: art({ eins: "Projekt", viele: "Projekte", profil: "projektmanager", glieder: [1, 7], pfad: "M4 21V9h7v12M11 21V4h9v17M2 21h20M14 8h3M14 12h3M14 16h3" }),
  lv: art({ eins: "LV-Position", viele: "LV-Positionen", profil: "projektmanager", glieder: [1, 7], pfad: "M4 4h16v16H4zM4 9h16M9 9v11M12 13h5M12 17h5" }),
  baustelle: art({ eins: "Baustelle", viele: "Baustellen", profil: "einsatzleiter", glieder: [2], pfad: "M8 21V4M4 8h16M8 4l8 4M16 8v5M14 13h4v3h-4zM4 21h9" }),
  schicht: art({ eins: "Schicht", viele: "Schichten", profil: "einsatzleiter", glieder: [2, 3, 4], pfad: "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7v5l4 2" }),
  person: art({ eins: "Person", viele: "Personen", profil: "verwaltung", bedingungen: ["person_regel", "einweisung"], pfad: "M12 4a4 4 0 1 0 0 8a4 4 0 1 0 0-8M4 21c0-5 3-7 8-7s8 2 8 7" }),
  fahrzeug: art({ eins: "Fahrzeug", viele: "Fahrzeuge", profil: "fuhrpark", bedingungen: ["fahrzeug", "fahrt", "kraftstoff"], pfad: "M2 7h12v10H2zM14 10h5l3 3v4h-8M6 17a2 2 0 1 0 0 4a2 2 0 1 0 0-4M18 17a2 2 0 1 0 0 4a2 2 0 1 0 0-4" }),
  unterkunft: art({ eins: "Unterkunft", viele: "Unterkünfte", profil: "unterkunft", bedingungen: ["unterkunft"], pfad: "M3 11l9-7l9 7M5 10v11h14V10M8 17h8M8 14v5M16 17v2" }),
  material: art({ eins: "Material", viele: "Materialien", profil: "material", bedingungen: ["material"], pfad: "M3 8l9-5l9 5v9l-9 5l-9-5zM3 8l9 5l9-5M12 13v9" }),
  nachweis: art({ eins: "Nachweis", viele: "Nachweise", profil: "verwaltung", bedingungen: ["person_regel"], pfad: "M5 3h14v12H5zM8 7h8M8 11h5M14 14a3 3 0 1 0 0 6a3 3 0 1 0 0-6M12 19v3l2-1l2 1v-3" }),
  ln: art({ eins: "Leistungsnachweis", viele: "Leistungsnachweise", profil: "lnb", glieder: [5], pfad: "M6 2h9l4 4v16H6zM15 2v4h4M9 11h7M9 14h7M9 19c2-3 3 1 4-1s2 0 3 0" }),
});
export const ARTEN = Object.freeze(Object.keys(ART));
export const artVon = (id) => { const a = txt(id).split(":")[0]; return Object.prototype.hasOwnProperty.call(ART, a) ? a : null; };
export const did = (a, id) => `${a}:${txt(id)}`;
export const rohId = (id) => txt(id).slice(txt(id).indexOf(":") + 1);

// ------------------------------------------------------------
//  ③ LES ABLÄUFE DE CHAQUE MAILLON ET DE CHAQUE CONDITION (tableau du concept §5, repris tel quel).
// ------------------------------------------------------------
export const ABLAEUFE_GLIED = Object.freeze({
  1: ["neue_baustelle", "ausschreibung_angebot", "nachtrag", "projekt_controlling", "projekt_wochenstatus", "altfall_klaerung"],
  2: ["wochenplan_bestaetigung", "schicht_tausch", "fahrgemeinschaft_ausfall", "abwesenheit_ersatz", "urlaub_antrag"],
  3: ["wochenplan_bestaetigung", "schicht_tausch", "fahrgemeinschaft_ausfall", "abwesenheit_ersatz", "urlaub_antrag"],
  4: ["sicherungsplan", "problem_baustelle", "qualitaet_baustelle", "arbeitsunfall", "baustellenende"],
  5: ["ln_anforderung", "audit_probe"],
  6: ["monatsabschluss_lohn", "vorschuss"],
  7: ["einsatz_zur_rechnung", "rechnung_verfolgung", "storno_ausgangsrechnung", "eingangsrechnung", "ust_bwa", "steuer_finanzamt", "jahresabschluss"],
});
export const ABLAEUFE_BEDINGUNG = Object.freeze({
  person_regel: ["nachweis_ablauf", "neueinstellung", "austritt", "mitarbeitergespraech", "strafzettel", "auslagen"],
  einweisung: ["unterweisung_schulung", "nichtkonformitaet", "prozess_verbesserung", "qm_jahresbewertung"],
  fahrzeug: ["fahrzeug", "fahrzeug_nehmen", "fahrzeug_rueckgabe", "fahrzeug_schaden", "fuehrerschein_kontrolle"],
  fahrt: ["fahrgemeinschaft_ausfall"],
  unterkunft: ["unterkunft", "unterkunft_einzug", "unterkunft_auszug", "unterkunft_problem"],
  material: ["materialbestellung", "mietmaterial", "material_qr", "material_verlust"],
  kraftstoff: ["tankbeleg", "tank_kontrolle", "tank_beleg_fehlt"],
  system: [],
});
