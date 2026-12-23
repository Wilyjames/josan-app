// Z5 · 23.12.2026 — QUI PART LIBÈRE SES SCHICHTEN, MÊME RETIRÉ PAR LA VERWALTUNG.
// Mesuré dans l'app montée : la Verwaltung a le droit de retirer une personne, pas celui d'écrire le plan. Le plan refusait, les
// 12 Schichten restaient à son nom « bestätigt », le Verlauf disait douze fois « entfernt », et l'Einsatzleitung n'apprenait rien.
// Sous `stammdaten:austritt_schichten_1223` = "an" (AUS sinon) : une cloche à l'Einsatzleitung, et au Wochenplan une bande qui les libère d'un clic.
import { schalterAn } from "../../lib/schalterKarte.js";
import { clean } from "../../lib/format.js";
import { AUSTRITT_PLAN_GRUND, austrittSchichten, austrittZelleLeeren } from "../einsatzsteuerung/logic.js";

export const AUSTRITT_PLAN_SCHALTER = "stammdaten:austritt_schichten_1223";
export const AUSTRITT_PLAN_TYP = "austritt_schichten_offen";
export const austrittPlanAn = () => { try { return schalterAn(AUSTRITT_PLAN_SCHALTER) === true; } catch { return false; } };

const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
export const tagKurz = (iso) => { const [j, m, t] = String(iso || "").slice(0, 10).split("-").map(Number); return j ? `${TAGE[new Date(Date.UTC(j, m - 1, t)).getUTCDay()]} ${String(t).padStart(2, "0")}.${String(m).padStart(2, "0")}.` : ""; };
export const schichtenWort = (n) => (n === 1 ? "1 Schicht" : `${n} Schichten`);
const nachTag = (l) => [...(l || [])].sort((a, b) => String(a.datum).localeCompare(String(b.datum)));
/** Déjà remplacée (« abgerechnet als » une autre personne) : la Schicht est tenue. */
const offen = (s) => !s.abgerechnet || (s.spalten || []).includes("abgerechnet");
/** « Do 24.12. Musterstadt Gbf, Fr 25.12. … +10 » : les plus proches d'abord. */
export function schichtenSatz(liste, max = 3) {
  const l = nachTag(liste);
  return l.slice(0, max).map((s) => `${tagKurz(s.datum)} ${s.baustelle}`).join(", ") + (l.length > max ? ` +${l.length - max}` : "");
}

export const glockeId = (maId) => `austritt-plan:${clean(maId)}`;
/** La cloche, pure. Une par personne : une seconde ne s'ajoute pas. */
export function austrittPlanGlocke({ maId, name, datum, schichten } = {}) {
  const l = nachTag((schichten || []).filter(offen));
  if (!clean(maId) || !l.length) return null;
  const tage = (Date.parse(l[0].datum) - Date.parse(String(datum).slice(0, 10))) / 864e5;
  return { id: glockeId(maId), an: "dispo:einsatzleiter", typ: AUSTRITT_PLAN_TYP, prioritaet: tage <= 3 ? "kritisch" : "wichtig",
    titel: l.length === 1 ? "1 Schicht neu besetzen" : `${l.length} Schichten neu besetzen`,
    text: `${clean(name) || "Eine Person"} ist seit ${tagKurz(datum)} ausgeschieden und steht noch im Plan: ${schichtenSatz(l)}.`,
    ziel: { view: "plan", ...(l[0].weekTag ? { weekTag: l[0].weekTag, bi: l[0].block } : {}) }, daten: { maId: clean(maId), anzahl: l.length, erste: l[0].datum } };
}
export async function austrittPlanMelden(daten, senden = null) {
  if (!austrittPlanAn()) return null;
  const n = austrittPlanGlocke(daten);
  if (!n) return null;
  await (senden || (async (x) => (await import("../notifications/repository.js")).notificationsRepository.sende(x)))(n);
  return n;
}

/** Ce que la boîte et le toast disent à qui n'a pas le droit d'écrire le plan ; "" pour les autres. */
export const planBleibtSatz = (planDarf, an = austrittPlanAn()) => (planDarf ? "" : an ? "Die Schichten bleiben im Plan, bis die Einsatzleitung sie freigibt; sie wird benachrichtigt." : "Die Schichten bleiben im Plan: Dir fehlt das Schreibrecht. Bitte der Einsatzleitung Bescheid geben.");

const zeitVon = (weeks, s) => { const w = weeks.find((x) => x && x.tag === s.weekTag), d = w && w.blocks[s.block] && (w.blocks[s.block].days || [])[s.tag]; return clean(d && d.uhrzeit); };
/** Les personnes parties qui tiennent encore des Schichten à venir : [{ maId, name, datum, schichten }]. Une fiche revenue ne compte pas. */
export function ausgeschiedeneImPlan(sd, weeks, heute) {
  const lebt = new Set(((sd && sd.mitarbeiter) || []).map((m) => m && m.id));
  return Object.entries((sd && sd.austritte) || {}).filter(([id, e]) => e && !lebt.has(id)).map(([maId, e]) => ({ maId, name: clean(e.name), datum: String(e.datum || "").slice(0, 10),
    schichten: nachTag(austrittSchichten(weeks, { maId, name: e.name, stichtag: e.datum }).entfernen.filter((s) => s.datum >= heute && offen(s))).map((s) => ({ ...s, zeit: zeitVon(weeks, s) })) })).filter((p) => p.schichten.length);
}
/** Le geste : chaque case perd le nom, garde le poste ; une ligne de Verlauf par Schicht. */
export function schichtenFreigeben(person, { updateWeek, spur }) {
  for (const s of person.schichten) {
    updateWeek(s.weekTag, (w) => { austrittZelleLeeren(w, s); });
    Promise.resolve(spur({ domaene: "plan", aktion: "aus_schicht_entfernt", ref: s.weekTag, vorher: s.name, nachher: null, grund: AUSTRITT_PLAN_GRUND,
      details: { woche: s.weekTag, block: s.block, tag: s.tag, datum: s.datum, baustelle: s.baustelle, funktion: s.funktion, maId: person.maId } })).catch(() => {});
  }
  return person.schichten.length;
}
