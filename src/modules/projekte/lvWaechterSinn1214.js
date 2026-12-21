// ============================================================
//  AUTO-GELD (14.12.2026) — LE SENS « LV-WÄCHTER » (concept #133, clé concept:lv_waechter_1214, AUS : null).
//  Relit les alarmes que LvWaechter calcule DÉJÀ (lvAlarme, ou lvAlarmeTracker quand le Tracker est AN) et en fait
//  un constat par Los (ou par projet pour la somme totale) : le titre de la cloche (projet · Los · étape), jamais son
//  texte (il porte les restes en euros). Titulaires : ceux de la cloche (Projektmanager, GF).
// ============================================================
import { kurzHash } from "../zwillingZustand/kurzHash.js";
import { conceptLvWaechterAn } from "../zwillingZustand/conceptLvWaechter1214.js";
import { lvAlarme, LV_ALARM_PRAEFIX } from "./lvLose.js";
import { lvAlarmeTracker } from "./alarmZentrale.js";
import { trackerAn } from "./trackerEinstellungen.js";
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";

export const LV_SINN_NAME = "lv_waechter";
/** Frist d'un constat sans échéance propre (comme les autres sens : SINN_FRIST_TAGE). */
const FRIST_TAGE = 7;
const ROLLE = { projektmanager: "projektmanager", chefin: "chefin" };

/** `meldungen` = les cloches de lvAlarme / lvAlarmeTracker (une par destinataire) ; `heute` = jour ISO. */
export function lvWaechterKonstate(meldungen, heute = null) {
  if (!conceptLvWaechterAn() || !Array.isArray(meldungen)) return null;
  const je = new Map();
  for (const m of meldungen) {
    if (!m || typeof m.id !== "string" || !m.id.startsWith(LV_ALARM_PRAEFIX)) continue;
    const teile = m.id.slice(LV_ALARM_PRAEFIX.length).split(":");
    if (teile.length < 4) continue;
    const empf = teile.pop();
    const [pid, los, ...rest] = teile;
    const stufe = rest.join(":");
    const basis = `${pid}:${los}:${stufe}`;
    const g = je.get(basis) || { pid, los, stufe, titel: m.titel, kritisch: false, inhaber: new Set() };
    if (m.prioritaet === "kritisch") g.kritisch = true;
    if (ROLLE[empf]) g.inhaber.add(ROLLE[empf]);
    je.set(basis, g);
  }
  const frist = /^\d{4}-\d{2}-\d{2}$/.test(String(heute || "")) ? berlinTagPlus(heute, FRIST_TAGE) : null;
  return [...je.values()].map((g) => {
    const ref = kurzHash(`${g.pid}:${g.los}`);
    return {
      id: `los:${ref}:${String(g.stufe).toLowerCase().replace(/[^a-z0-9_]/g, "_")}`, regel: "lv_waechter",
      objekt_art: "projekt", objekt_ref: kurzHash(g.pid), katalog_id: "639043d34e",
      titel: `LV-Wächter · ${String(g.titel || "Projekt").replace(/\s+/g, " ").trim().slice(0, 240)}`,
      frist, schwere: g.kritisch ? "orange" : "info",
      inhaber: g.inhaber.size ? [...g.inhaber].sort() : ["chefin", "projektmanager"],
      daten: { text: "LV-Rest an der Alarmschwelle", stand: String(g.stufe), los: g.los === "gesamt" ? "gesamt" : "los" },
    };
  });
}

/** La source de LvWaechter (q.data) → les constats, avec la même règle que la cloche (Tracker AN ou non). */
export function lvWaechterAusCockpit(d, jetzt = new Date()) {
  if (!conceptLvWaechterAn() || !d || !Array.isArray(d.projekte)) return null;
  const an = trackerAn();
  const heute = berlinTag(jetzt);
  const { meldungen } = (an ? lvAlarmeTracker : lvAlarme)(d.projekte, { reg: d.reg, zuordnung: d.zuordnung, nachtraege: d.nachtraege, trackerAn: an, heute });
  return lvWaechterKonstate(meldungen, heute);
}
