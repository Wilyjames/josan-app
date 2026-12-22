// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/ — les constantes du plan B (concept §2 plan B, §9, §10). Clé planspiel:plan_konzept_1222.
//  PUR : aucun import. Les noms de profils sont ceux de DROLE_LABEL (lib/roles.js), le banc les compare.
// ============================================================
export const NICHT_GELESEN = "nicht gelesen";

const f = Object.freeze;
export const PROFILE = f(["chefin", "teamleiter", "master", "einsatzleiter", "lohn", "verwaltung", "lnb", "projektmanager", "kraftstoff",
  "fuhrpark", "material", "unterkunft", "fahrgemeinschaft", "qm", "statistiker"]);
export const PROFIL_NAME = f({ chefin: "Geschäftsführung", teamleiter: "Teamleiter", master: "Administrator", einsatzleiter: "Einsatzleitung",
  lohn: "Lohnbuchhaltung", verwaltung: "Verwaltung", lnb: "LN-Management", projektmanager: "Projektmanager", kraftstoff: "Kraftstoff",
  fuhrpark: "Fuhrpark", material: "Materialwirtschaft", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft",
  qm: "Qualitätsmanagement", statistiker: "Statistiker", mitarbeiter: "Mitarbeiter", sakra: "Sakra vor Ort" });
export const TERRAIN = f(["mitarbeiter", "sakra"]);
/** « cockpit » dans le catalogue : la ligne va aux quinze profils (76 lignes, concept ch. 10). */
export const COCKPIT = "cockpit";
export const nameVon = (p) => PROFIL_NAME[p] || NICHT_GELESEN;

/** Les 7 maillons et les 8 conditions : clé, mot, profils qui les tiennent (concept §2 plan A). */
export const GLIEDER = f([
  { key: "beauftragt", nr: 1, label: "Beauftragt", profile: ["projektmanager"] },
  { key: "geplant", nr: 2, label: "Geplant", profile: ["einsatzleiter"] },
  { key: "bestaetigt", nr: 3, label: "Bestätigt", profile: ["einsatzleiter"] },
  { key: "durchgefuehrt", nr: 4, label: "Durchgeführt", profile: ["einsatzleiter", "sakra"] },
  { key: "nachgewiesen", nr: 5, label: "Nachgewiesen", profile: ["lnb"] },
  { key: "freigegeben", nr: 6, label: "Freigegeben", profile: ["lohn"] },
  { key: "bilanz", nr: 7, label: "Bilanz", profile: ["projektmanager", "statistiker"] },
].map(f));
export const BEDINGUNGEN = f([
  { key: "person_regel", label: "Person in Regel", profile: ["verwaltung"] },
  { key: "einweisung", label: "Eingewiesen", profile: ["qm"] },
  { key: "fahrzeug", label: "Fahrzeug & Fahrer", profile: ["fuhrpark"] },
  { key: "fahrt", label: "Fahrt", profile: ["fahrgemeinschaft"] },
  { key: "unterkunft", label: "Unterkunft", profile: ["unterkunft"] },
  { key: "material", label: "Material", profile: ["material"] },
  { key: "kraftstoff", label: "Kraftstoff", profile: ["kraftstoff"] },
  { key: "system", label: "System", profile: ["master"] },
].map(f));

/** Ce qu'un profil tient dans la boucle générale : [{ art: "glied"|"bedingung", key, label, nr? }]. */
export function haeltVon(profil) {
  return [
    ...GLIEDER.filter((g) => g.profile.includes(profil)).map((g) => ({ art: "glied", key: g.key, label: g.label, nr: g.nr })),
    ...BEDINGUNGEN.filter((b) => b.profile.includes(profil)).map((b) => ({ art: "bedingung", key: b.key, label: b.label })),
  ];
}
/** Les profils sans maillon ni condition : leur place dans la boucle générale, en mots. */
export const OHNE_GLIED = f({ chefin: "Regelt das Gesamtziel", teamleiter: "Hält die Organisation" });

const ZF = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
export const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
export const zahlText = (x) => (istZahl(x) ? ZF.format(x) : NICHT_GELESEN);
export const stdText = (x) => (istZahl(x) ? `${ZF.format(x)} Std.` : NICHT_GELESEN);
/** « 2026-12-22 » → « 22.12.2026 » ; autre chose → null. */
export function datumText(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : null;
}
export const R1 = (x) => Math.round(x * 10) / 10;
export const liste = (x) => (Array.isArray(x) ? x.filter((y) => y && typeof y === "object") : []);
export const txt = (v) => (v == null ? "" : String(v).trim());
