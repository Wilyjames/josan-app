// ============================================================
//  Z1 · Q3 (13.12.2026) — lignes 147/169 (Kinaxis) : le plan changé fait aussi relire le FUHRPARK (clé
//  zwilling:q3_konzept_1213). G5 disait « Fuhrpark : nicht gemessen » ; le lien existe pourtant : la case « Auto » du
//  Wochenplan est un besoin de véhicule (fuhrpark/planBedarf.js, `autoZeilen`), couvert quand le Mitarbeiter a, ce
//  jour-là, un véhicule affecté (période historisée) qui roule, a son TÜV et assez de places.
//   · à l'envoi : les besoins « Auto » de la semaine envoyée (Mitarbeiter-ID, jour, chantier, places) — aucun nom ;
//   · dans « Mit dem Plan mitgezogen » : les affectations du Fuhrpark relues (même lecture et même clé de cache que le
//     module, invalidée par l'envoi — A8), et le compte, par chantier envoyé, des besoins couverts / ouverts.
//  Les règles de couverture sont celles de `fahrzeugBedarf` (planBedarf.js), sans le permis (non lu ici, dit).
//  Fuhrpark illisible (droit ou panne) : « nicht gemessen », jamais 0.
// ============================================================
import { autoZeilen, fahrzeugDesMa } from "../../fuhrpark/planBedarf.js";
import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import { sitzplaetze } from "../../fahrgemeinschaft/logic.js";
import { dayDate, isoDay } from "../../../lib/dates.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (v) => txt(v).toLowerCase();
const gesperrt = (f) => f && (f.status === "werkstatt" || f.status === "stillgelegt");   // la règle de planBedarf.js

/** Les besoins « Auto » d'une semaine envoyée : [{ maId, datum, baustelle, plaetzeNoetig }] — sans nom. */
export function autoBedarfDerWoche(week) {
  if (!week || !Array.isArray(week.blocks)) return [];
  let montag = "";
  try { const d = dayDate(week.monday, 0); montag = d ? isoDay(d) : ""; } catch { montag = ""; }
  return autoZeilen({ weeks: [week] }, montag ? [montag] : []).map((z) => ({ maId: z.maId || "", datum: z.datum, baustelle: z.baustelle, plaetzeNoetig: z.plaetzeNoetig }));
}

/** Un besoin est-il couvert ? (la règle de fahrzeugBedarf, jour par jour, sans le permis) */
export function bedarfGedeckt(b, { fahrzeuge = [], zuordnungen = [] } = {}) {
  if (!b || !b.maId) return false;   // Mitarbeiter non identifié : comme « unbekannt » dans planBedarf
  const f = fahrzeugDesMa({ zuordnungen, fahrzeuge, maId: b.maId, datum: b.datum });
  const voll = f && (fahrzeuge || []).find((x) => x.id === f.id);
  if (!voll || gesperrt(voll)) return false;
  if (fahrzeugNutzungssperre(voll, new Date(`${b.datum}T12:00:00`))) return false;
  return sitzplaetze(voll) >= (b.plaetzeNoetig || 1);
}

/**
 * La ligne Fuhrpark de « Mitgezogen ». `bedarf` : autoBedarfDerWoche ; `baustellen` : les chantiers envoyés ;
 * `fp` : { fahrzeuge, zuordnungen } lus, ou null (non lu). → { stand: offen|frei|ungemessen, zahl, text }
 */
export function fuhrparkZeile(bedarf, baustellen, fp) {
  const orte = new Set((Array.isArray(baustellen) ? baustellen : []).map(norm));
  const hier = (Array.isArray(bedarf) ? bedarf : []).filter((b) => b && orte.has(norm(b.baustelle)));
  if (!Array.isArray(bedarf)) return { stand: "ungemessen", zahl: null, text: "Fahrzeugbedarf nicht gelesen — nicht gemessen" };
  if (!hier.length) return { stand: "frei", zahl: 0, text: "Kein Auto im gesendeten Plan" };
  if (!fp || !Array.isArray(fp.fahrzeuge) || !Array.isArray(fp.zuordnungen)) return { stand: "ungemessen", zahl: null, text: `${hier.length} Auto-Tage — Fuhrpark nicht gelesen` };
  const offen = hier.filter((b) => !bedarfGedeckt(b, fp)).length;
  return offen
    ? { stand: "offen", zahl: offen, text: `${offen} von ${hier.length} Auto-Tagen ohne fahrbereites Fahrzeug` }
    : { stand: "frei", zahl: 0, text: `${hier.length} Auto-Tage mit Fahrzeug (Führerschein hier nicht geprüft)` };
}

// ---- la lecture (même requête et même clé de cache que le module Fuhrpark) ----------------------------------------
export const FUHRPARK_QK = Object.freeze(["fuhrpark", "uebersicht"]);
async function echtLesen() {
  const [{ queryClient }, { fuhrparkRepository }] = await Promise.all([import("../../../data/queryClient.js"), import("../../fuhrpark/repository.js")]);
  return queryClient.fetchQuery({ queryKey: [...FUHRPARK_QK], queryFn: () => fuhrparkRepository.uebersicht() });
}
let LESER = echtLesen;
/** Bancs et scènes : un lecteur sans réseau. */
export function fuhrparkLeserSetzen(fn) { LESER = typeof fn === "function" ? fn : echtLesen; }
export async function fuhrparkLesen() {
  try { const d = await LESER(); return d && Array.isArray(d.fahrzeuge) ? { fahrzeuge: d.fahrzeuge, zuordnungen: Array.isArray(d.zuordnungen) ? d.zuordnungen : [] } : null; }
  catch { return null; }
}
