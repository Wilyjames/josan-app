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
import { schalterAn } from "../../data/backendFlag.js";
import { LV_REICHWEITE_SCHALTER, reichweiteText, reichweiteGemerkt } from "../../lib/lvReichweite1222.js";
import { lvUrsachen, lvAlarmZerlegen, LV_URSACHE_PRAEFIX } from "../../lib/lvUrsache1220.js";
import { mitVerbrauch } from "./lvVerbrauch1213.js";
import { N3_SCHALTER, n3An } from "../../lib/business1213.js";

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
  if (ursacheAn()) return lvUrsacheKonstate((n3An(N3_SCHALTER.lvVerbrauch) ? mitVerbrauch({ meldungen }, d.projekte, { nachtraege: d.nachtraege }) : { meldungen }).meldungen, d.projekte, heute, reichweiteGemerkt());
  return lvWaechterKonstate(meldungen, heute);
}

const ursacheAn = () => { try { return schalterAn(LV_REICHWEITE_SCHALTER) === true; } catch { return false; } };

/**
 * concept:v2_lv_ursache_reichweite_1222 (concept 4.2) — UN constat par CAUSE (lib/lvUrsache1220.js : un Los, ou le total du projet
 * s'il sonne seul), au lieu d'un par étage et un de plus pour le total ; la consommation y entre. `daten` dit combien d'alarmes
 * sont réunies et la portée sur les Schichten prévues. `reich` : la carte de lib/lvReichweite1222.js, ou null (non lue).
 */
export function lvUrsacheKonstate(meldungen, projekte, heute = null, reich = null) {
  if (!conceptLvWaechterAn() || !Array.isArray(meldungen)) return null;
  const je = new Map();
  for (const m of meldungen) {
    const z = lvAlarmZerlegen(m);
    if (!z || !z.projekt) continue;
    const k = `${z.projekt}:${z.los || "gesamt"}`;
    const g = je.get(k) || { kritisch: false, titel: "", stand: "", inhaber: new Set(), alarme: new Set() };
    const kritisch = m.prioritaet === "kritisch";
    if (!g.titel || (kritisch && !g.kritisch)) { g.titel = m.titel; g.stand = z.art === "verbrauch" ? "verbrauch" : z.schluessel.split(":").pop(); }
    if (kritisch) g.kritisch = true;
    const empf = String(m.an).split(":")[1];
    if (ROLLE[empf]) g.inhaber.add(ROLLE[empf]);
    g.alarme.add(z.schluessel);
    je.set(k, g);
  }
  const frist = /^\d{4}-\d{2}-\d{2}$/.test(String(heute || "")) ? berlinTagPlus(heute, FRIST_TAGE) : null;
  return (lvUrsachen(meldungen, projekte) || []).filter((u) => u.id.startsWith(LV_URSACHE_PRAEFIX)).map((u) => {
    const k = u.id.slice(LV_URSACHE_PRAEFIX.length), [pid, los] = k.split(":"), g = je.get(k), total = los === "gesamt" ? null : je.get(`${pid}:gesamt`);
    const n = g.alarme.size + (total ? total.alarme.size : 0), r = reich instanceof Map ? reich.get(k) : null;
    const inhaber = new Set([...g.inhaber, ...(total ? total.inhaber : [])]);
    return {
      id: `los:${kurzHash(k)}:ursache`, regel: "lv_waechter", objekt_art: "projekt", objekt_ref: kurzHash(pid), katalog_id: "639043d34e",
      titel: `LV-Wächter · ${String(g.titel || "Projekt").replace(/\s+/g, " ").trim().slice(0, 240)}`,
      frist, schwere: g.kritisch || (total && total.kritisch) ? "orange" : "info",
      inhaber: inhaber.size ? [...inhaber].sort() : ["chefin", "projektmanager"],
      daten: { text: `LV-Rest an der Alarmschwelle · ${n} ${n === 1 ? "Alarm" : "Alarme"} einer Ursache · ${reichweiteText(reich, k)}`, stand: g.stand, los: los === "gesamt" ? "gesamt" : "los",
        anzahl: n, ...(r && r.minuten > 0 ? { stunden: Math.round(r.minuten / 6) / 10 } : {}) },
    };
  });
}
