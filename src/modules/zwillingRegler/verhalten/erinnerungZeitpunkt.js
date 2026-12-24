// ============================================================
//  Z1 · HF3 annexe 5 (13.12.2026) — WHATSAPP · « Erinnerung zum richtigen Zeitpunkt, nach den Antwortgewohnheiten »
//  (clé zwilling:modul_verhalten_1213). Pur.
//  Pour chaque personne qui a encore une Schicht sans réponse (offen, pendeln, geändert) qui n'a pas commencé :
//   · l'habitude de réponse des 8 dernières semaines (antwortGewohnheit, la même que le risque de la Bestätigung) ;
//   · le moment de la relance :
//       – répond d'habitude tard (≥ 2 réponses mesurées après envoi, dont la moitié après 24 h) : MAINTENANT ;
//       – sinon 48 h avant la première Schicht sans réponse (maintenant si c'est déjà passé) ;
//       – sans habitude connue : la même règle de 48 h, dite « Standard » — aucune habitude n'est inventée.
//  23.12.2026 (C2-UEBUNG, O4) : qui n'a pas encore reçu le plan de la semaine ne se relance pas — il n'a rien à confirmer ; il est nommé
//  à part (ohnePlan), « erst senden ». Le juge est gesendetAm (planZwilling.js), le même que « Ablauf prüfen ».
//  Ordre : la relance la plus urgente d'abord, puis la première Schicht, puis le nom.
// ============================================================
import { namensSchluessel } from "../../../lib/format.js";
import { antwortGewohnheit, schichtBeginn } from "./bestaetigungRisiko.js";
import { gesendetAm } from "./planZwilling.js";

export const VORLAUF_H = 48;
const OFFEN = new Set(["offen", "pendeln", "geaendert"]);

export function langsam(g) {
  return !!g && g.mitVersand >= 2 && g.spaet / g.mitVersand >= 0.5;
}

/** Une entrée par personne qui a une Schicht à venir sans réponse. `gesendet` : false si le plan de cette semaine ne lui est pas parti
 *  (state:wa lu, semaine connue) ; sinon true. */
function offenJePerson({ eins, statusVon, waState, monday, now }) {
  const je = new Map();
  for (const e of Array.isArray(eins) ? eins : []) {
    if (!e || !e.name) continue;
    const st = ((statusVon(e) || {}).st) || "offen";
    if (!OFFEN.has(st)) continue;
    const beginn = schichtBeginn(e, monday);
    if (!Number.isFinite(beginn) || beginn <= now) continue;
    const k = namensSchluessel(e.name);
    const p = je.get(k) || { name: e.name, maId: e.maId || null, offen: 0, ersteMs: Infinity, gesendet: !waState || !e.weekTag };
    p.offen += 1;
    p.ersteMs = Math.min(p.ersteMs, beginn);
    p.gesendet = p.gesendet || !!gesendetAm(waState, e.weekTag, e.name, e.maId);
    je.set(k, p);
  }
  return [...je.values()];
}

/** Les personnes planifiées sans réponse à qui le plan n'est pas encore envoyé : [{ name, maId, offen, ersteMs }], la première Schicht d'abord. */
export function ohnePlan({ eins = [], statusVon = () => null, waState = null, monday, jetzt = new Date() } = {}) {
  return offenJePerson({ eins, statusVon, waState, monday, now: jetzt.getTime() }).filter((p) => !p.gesendet)
    .map(({ name, maId, offen, ersteMs }) => ({ name, maId, offen, ersteMs })).sort((a, b) => (a.ersteMs - b.ersteMs) || a.name.localeCompare(b.name, "de"));
}

/**
 * @param eins  les Einsätze planifiés de la semaine ({ id, name, maId, tag, weekTag, von|uhrzeit, baustelle })
 * @param statusVon  (e) → { st } (useBestaetigung)
 * @returns [{ name, maId, offen, ersteMs, zeitpunktMs, art: "langsam"|"vorlauf"|"standard", jetzt: bool, gewohnheit }]
 */
export function erinnerungsPlan({ eins = [], statusVon = () => null, conf2 = {}, waState = {}, monday, jetzt = new Date() } = {}) {
  const now = jetzt.getTime();
  const out = [];
  for (const { gesendet, ...p } of offenJePerson({ eins, statusVon, waState, monday, now })) {
    if (!gesendet) continue;
    const g = antwortGewohnheit({ conf2: conf2 || {}, waState: waState || {}, name: p.name, maId: p.maId, vorMs: now });
    const art = langsam(g) ? "langsam" : g.wochen ? "vorlauf" : "standard";
    const zeitpunktMs = art === "langsam" ? now : Math.max(now, p.ersteMs - VORLAUF_H * 3600000);
    out.push({ ...p, zeitpunktMs, art, jetzt: zeitpunktMs <= now, gewohnheit: g });
  }
  return out.sort((a, b) => (a.zeitpunktMs - b.zeitpunktMs) || (a.ersteMs - b.ersteMs) || a.name.localeCompare(b.name, "de"));
}
