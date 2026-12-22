// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LE RATTACHEMENT (concept Planspiel §5, tableau « Leur place dans la boucle générale »).
//  Chaque Ablauf fait avancer UN maillon ou UNE condition : c'est là, et là seulement, que son retard se compte en heures.
//  Le tableau est PROPOSÉ (concept §5, « à valider par la propriétaire ») : `vorschlag: true`, l'écran le dit.
//  FEUILLE : aucun import. Clés des maillons et conditions = stunde/_vertrag.js (égalité prouvée par le banc).
// ============================================================
export const RATTACHEMENT_VORSCHLAG = true;

/** Les 12 lignes du tableau, dans son ordre. `glieder` : la ligne « 2–3 » du concept porte deux maillons ; chaque Ablauf n'en a qu'un (`glied`). */
export const ZEILEN = Object.freeze([
  { key: "beauftragt", label: "Beauftragt", glieder: [1], ablaeufe: ["neue_baustelle", "ausschreibung_angebot", "nachtrag", "projekt_controlling", "projekt_wochenstatus", "altfall_klaerung"] },
  { key: "geplant_bestaetigt", label: "Geplant und Bestätigt", glieder: [2, 3], ablaeufe: ["wochenplan_bestaetigung", "schicht_tausch", "fahrgemeinschaft_ausfall", "abwesenheit_ersatz", "urlaub_antrag"] },
  { key: "durchgefuehrt", label: "Durchgeführt", glieder: [4], ablaeufe: ["sicherungsplan", "problem_baustelle", "qualitaet_baustelle", "arbeitsunfall", "baustellenende"] },
  { key: "nachgewiesen", label: "Nachgewiesen", glieder: [5], ablaeufe: ["ln_anforderung", "audit_probe"] },
  { key: "freigegeben", label: "Freigegeben", glieder: [6], ablaeufe: ["monatsabschluss_lohn", "vorschuss"] },
  { key: "bilanz", label: "Bilanz", glieder: [7], ablaeufe: ["einsatz_zur_rechnung", "rechnung_verfolgung", "storno_ausgangsrechnung", "eingangsrechnung", "ust_bwa", "steuer_finanzamt", "jahresabschluss"] },
  { key: "person_regel", label: "Person in Regel", bedingung: "person_regel", ablaeufe: ["nachweis_ablauf", "neueinstellung", "austritt", "mitarbeitergespraech", "strafzettel", "auslagen"] },
  { key: "einweisung", label: "Person eingewiesen und Qualität", bedingung: "einweisung", ablaeufe: ["unterweisung_schulung", "nichtkonformitaet", "prozess_verbesserung", "qm_jahresbewertung"] },
  { key: "fahrzeug", label: "Fahrzeug und Fahrer", bedingung: "fahrzeug", ablaeufe: ["fahrzeug", "fahrzeug_nehmen", "fahrzeug_rueckgabe", "fahrzeug_schaden", "fuehrerschein_kontrolle"] },
  { key: "unterkunft", label: "Unterkunft", bedingung: "unterkunft", ablaeufe: ["unterkunft", "unterkunft_einzug", "unterkunft_auszug", "unterkunft_problem"] },
  { key: "material", label: "Material", bedingung: "material", ablaeufe: ["materialbestellung", "mietmaterial", "material_qr", "material_verlust"] },
  { key: "kraftstoff", label: "Kraftstoff", bedingung: "kraftstoff", ablaeufe: ["tankbeleg", "tank_kontrolle", "tank_beleg_fehlt"] },
].map((z) => Object.freeze({ ...z, glieder: Object.freeze(z.glieder || []), bedingung: z.bedingung || null, ablaeufe: Object.freeze(z.ablaeufe) })));

/** La ligne « 2–3 » : seule la confirmation du plan se compte au maillon 3, le reste au maillon 2 (une heure n'est comptée qu'une fois). */
const GLIED_IN_ZEILE = Object.freeze({ wochenplan_bestaetigung: 3 });

/** Alarme directe (concept §4 fin, §5) : toujours en tête, chez la Geschäftsführung. */
export const ALARM = Object.freeze(["arbeitsunfall"]);
/** Paie : visibles, jamais simulés (concept §12). */
export const LOHN_NIE_GESPIELT = Object.freeze(["monatsabschluss_lohn", "urlaub_antrag"]);

const JE = new Map(ZEILEN.flatMap((z) => z.ablaeufe.map((id) => [id, Object.freeze({
  zeile: z.key, zeileLabel: z.label, glied: z.glieder.length ? GLIED_IN_ZEILE[id] || z.glieder[0] : null, bedingung: z.bedingung, quelle: "tabelle",
})])));
export const ABLAUF_IDS = Object.freeze([...JE.keys()]);

/** Un Ablauf hors des 53 : le maillon ou la condition que tient le profil de l'étape (stundenKette.js) — jamais présenté comme le tableau. */
const PROFIL_ORT = Object.freeze({ projektmanager: { glied: 1 }, einsatzleiter: { glied: 2 }, lnb: { glied: 5 }, lohn: { glied: 6 }, verwaltung: { bedingung: "person_regel" }, qm: { bedingung: "einweisung" },
  fuhrpark: { bedingung: "fahrzeug" }, fahrgemeinschaft: { bedingung: "fahrt" }, unterkunft: { bedingung: "unterkunft" }, material: { bedingung: "material" }, kraftstoff: { bedingung: "kraftstoff" }, master: { bedingung: "system" } });
const EIGENE = Object.freeze({ fahrt: "Fahrt", system: "System" });

/** → { zeile, zeileLabel, glied, bedingung, quelle: "tabelle" | "profil" } | null (« ohne Platz », dit tel quel). */
export function rattachement(ablaufId, profil = null) {
  const t = JE.get(ablaufId);
  if (t) return t;
  const o = PROFIL_ORT[profil];
  if (!o) return null;
  const z = ZEILEN.find((x) => (o.glied ? x.glieder.includes(o.glied) : x.bedingung === o.bedingung));
  return { zeile: z ? z.key : o.bedingung, zeileLabel: z ? z.label : EIGENE[o.bedingung], glied: o.glied || null, bedingung: o.bedingung || null, quelle: "profil" };
}
