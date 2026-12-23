// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — fahrgemeinschaft, ablauf_ausfall, neue_baustelle « übernehmen » (serveur
//  20261213730400). Le serveur enregistre la décision ; l'app passe par le chemin du MODULE, jamais en direct :
//   · neue_baustelle : le formulaire « Neues Projekt » existant s'ouvre, von/bis préremplis, une note en lecture au-dessus ;
//     la personne enregistre (rien n'est écrit à la place de Projekte) ;
//   · ablauf_ausfall : l'onglet « Vertretung » du Netz (Tagesberichte Team) s'ouvre ; la personne décide ;
//   · fahrgemeinschaft : les Vorschläge du module, puis son « Bestätigen ».
//  L'intention voyage par sessionStorage, lue UNE fois, comme simAbsicht (l.87). Clé zwilling:q6_konzept_1213 : AUS, rien
//  n'est noté ni lu (les écrans d'hier, à l'octet). Aucun nom de personne.
// ============================================================
import { q6An } from "./schalter.js";

export const MODUL_ARTEN = Object.freeze(["fahrgemeinschaft", "ablauf_ausfall", "neue_baustelle"]);
/** Les sortes qui passent par « übernehmen » (640700, 730400), jamais par l'annehmen d'hier (qui les refuse) ; AUS : aucune. */
export const q6UebernehmenArt = (art) => q6An() && ["ausfall_personal", "plan_baustelle", ...MODUL_ARTEN].includes(art);
const PROJEKT_KEY = "zwilling:projekt_vorlage";
const NETZ_KEY = "zwilling:netz_reiter";
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const iso = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;

/** Le lundi d'une semaine du plan d'après son étiquette (« 14.12-20.12.26 », lib/dates.js#weekTagFor) ; null sinon. */
export function montagAusTag(tag) {
  const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2}|\d{4})$/.exec(String(tag || "").trim());
  if (!m) return null;
  const [, d1, m1, , m2, jr] = m.map(Number);
  const j2 = jr < 100 ? 2000 + jr : jr;
  const jahr = m1 > m2 ? j2 - 1 : j2;   // une semaine à cheval sur deux années
  const t = new Date(Date.UTC(jahr, m1 - 1, d1));
  return t.getUTCMonth() === m1 - 1 && t.getUTCDay() === 1 ? iso(t) : null;
}

/** Le Zeitraum d'une Baustelle neue : du lundi au `tage`-ième jour ouvré de la semaine. */
export function zeitraumNeu(tag, tage) {
  const von = montagAusTag(tag);
  if (!von) return { von: "", bis: "" };
  const n = Math.max(1, Math.min(5, Math.trunc(Number(tage) || 1)));
  const b = new Date(`${von}T00:00:00Z`); b.setUTCDate(b.getUTCDate() + n - 1);
  return { von, bis: iso(b) };
}

const setzen = (k, v) => { try { sessionStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
const nehmen = (k) => {
  try { const r = sessionStorage.getItem(k); if (r != null) sessionStorage.removeItem(k); return r ? JSON.parse(r) : null; } catch { return null; }
};

/** ③ : ce que le formulaire « Neues Projekt » reçoit (dates + le besoin simulé, sans nom). */
export function projektVorlageSetzen(r) {
  if (!q6An() || !r) return false;
  const z = zeitraumNeu(r.woche, r.tage);
  return setzen(PROJEKT_KEY, { ...z, personen: Number(r.personen) || 0, tage: Number(r.tage) || 0, stundenJeTag: Number(r.stunden_je_tag) || 0,
    schichten: Number(r.schichten) || 0, funktion: r.funktion ? String(r.funktion).slice(0, 40) : "" });
}
/** La même Vorlage depuis une probe du Planspiel (planspiel:wenn_neues_projekt_1222) : la vraie date, ou aucune si elle se négocie.
 *  `null` retire une Vorlage notée. → notée ? */
export function projektVorlageAusProbe(p) {
  if (!q6An()) return false;
  if (!p) { nehmen(PROJEKT_KEY); return false; }
  const ganz = (v, max) => Math.max(0, Math.min(max, Math.trunc(Number(v) || 0)));
  const tage = ganz(p.tage, 366), personen = ganz(p.personen, 999), von = ISO.test(p.von) && !Number.isNaN(Date.parse(`${p.von}T00:00:00Z`)) ? p.von : "";
  if (!tage || !personen) return false;
  let bis = "";
  if (von) { const b = new Date(`${von}T00:00:00Z`); b.setUTCDate(b.getUTCDate() + tage - 1); bis = iso(b); }
  return setzen(PROJEKT_KEY, { von, bis, personen, tage, stundenJeTag: Number(p.stundenJeTag) || 0, schichten: personen * tage, funktion: "",
    ...(p.titel ? { titel: String(p.titel).slice(0, 60) } : {}), ...(p.bedarf ? { bedarf: String(p.bedarf).slice(0, 300) } : {}) });   // L6 (planspiel:fassung_projekt_1223) : le lieu et l'équipe dits par « Was wäre wenn? » ; sans eux, la Vorlage d'hier
}
/** Lue une fois, à l'ouverture de Projekte ; AUS ou illisible : null. */
export function projektVorlageNehmen() {
  if (!q6An()) return null;
  const v = nehmen(PROJEKT_KEY);
  if (!v || typeof v !== "object") return null;
  return { von: ISO.test(v.von) ? v.von : "", bis: ISO.test(v.bis) ? v.bis : "", personen: Number(v.personen) || 0, tage: Number(v.tage) || 0,
    stundenJeTag: Number(v.stundenJeTag) || 0, schichten: Number(v.schichten) || 0, funktion: typeof v.funktion === "string" ? v.funktion.slice(0, 40) : "",
    ...(typeof v.titel === "string" && v.titel ? { titel: v.titel.slice(0, 60) } : {}), ...(typeof v.bedarf === "string" && v.bedarf ? { bedarf: v.bedarf.slice(0, 300) } : {}) };
}

/** ② : l'onglet « Vertretung » du Netz, ouvert une fois. */
export function netzReiterSetzen() { return q6An() ? setzen(NETZ_KEY, "vertretung") : false; }
/** À l'ouverture de Tagesberichte Team : l'onglet noté (une fois), sinon `start` tel quel. */
export function netzReiterNehmen(start) {
  if (!q6An()) return start;
  return nehmen(NETZ_KEY) === "vertretung" ? "vertretung" : start;
}
