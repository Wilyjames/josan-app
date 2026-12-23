// ============================================================
//  Z1 · ligne 150 (13.12.2026) — LA BILANZ EN HEURES MESURÉES (clé zwilling:bilanz_gemessen_1213, sous
//  zwilling:raccord_36_1213 ; AUS : la carte d'hier, à l'octet, rien de plus lu).
//
//  Le concept (ch. 7) : « La Bilanz compte les heures sauvées. » Hier, la carte comptait des CAS, faute d'heures portées
//  par les faits. Ici, un cas « angenommen und erledigt » se relie à SA Schicht (l'identité du fait : `<règle>:<sid>`),
//  et ses heures sont celles que l'app a MESURÉES sur cette Schicht :
//   · seulement les temps réels POINTÉS ET CONFIRMÉS (`state:ist`, marque « ok », début et fin) ;
//   · la durée nette selon la pause LÉGALE minimale (`arbzgArbeitsMinuten`, lib/arbzg.js — la règle de l'ArbZG que
//     le serveur applique aussi), jamais la pause de la paie ;
//   · agrégées par cas (aucun nom de personne).
//  Ce qui ne se mesure pas sans la paie (une durée posée seulement par le décompte du Lohn-Manager), une Ist-Zeit pas
//  encore confirmée, une Schicht à venir, un cas sans Schicht : la ligne le DIT, avec sa raison. Jamais une heure
//  estimée, jamais le plan à la place de l'Ist. Aucun module de paie lu ni importé, aucun montant. Fonctions PURES.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../../lib/weekEinsaetzeCache.js";   // Z4 23.12 : la semaine découpée une fois pour tous (copies)
import { dayDate, isoDay } from "../../../lib/dates.js";
import { arbzgArbeitsMinuten } from "../../../lib/arbzg.js";
import { sidFuer, SID_NEU_PRAEFIX, SID_ABGELEITET_PRAEFIX } from "../../../lib/schichtId.js";

export const BILANZ_GEMESSEN_SCHALTER = "zwilling:bilanz_gemessen_1213";
export function bilanzGemessenAn() {
  try { return schalterAn(BILANZ_GEMESSEN_SCHALTER) === true; } catch { return false; }
}

const txt = (v) => (v == null ? "" : String(v)).trim();
const minuten = (hm) => { const m = /^(\d{1,2}):(\d{2})/.exec(txt(hm)); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };

/** Pourquoi une ligne n'a pas (toutes) ses heures. Allemand, sans texte technique. */
export const GRUND = Object.freeze({
  ohne_schicht: "keiner Schicht zugeordnet — nicht in Stunden messbar",
  schicht_fehlt: "Schicht im gelesenen Plan nicht gefunden",
  zukunft: "Schicht liegt noch vor uns — noch keine Ist-Zeit",
  ohne_ist: "noch keine erfasste Ist-Zeit",
  unbestaetigt: "Ist-Zeit erfasst, aber noch nicht bestätigt",
  nur_lohn: "nur über die Lohnabrechnung messbar — hier nicht gezählt",
  quellen: "Plan oder Ist-Zeiten nicht gelesen",
});

/** L'identité d'un fait : `<règle>:<clé>`. La clé est une sid quand le fait nomme une Schicht. */
export function fallSchluessel(id) {
  const s = txt(id);
  const i = s.indexOf(":");
  return i < 0 ? { regel: s, schluessel: "" } : { regel: s.slice(0, i), schluessel: s.slice(i + 1) };
}

/** Une Ist-Zeit pointée : { minuten } si confirmée (marque « ok ») avec début et fin ; sinon { grund }. */
export function istGemessen(rec) {
  if (!rec || typeof rec !== "object") return { grund: "ohne_ist" };
  const marke = txt(rec.st != null ? rec.st : rec.abgleich);
  const von = minuten(rec.von), bis = minuten(rec.bis);
  if (marke === "ok" && von != null && bis != null && von !== bis) {
    const brutto = ((bis - von) + 1440) % 1440;
    return { minuten: arbzgArbeitsMinuten(brutto) };
  }
  if (rec.abrechnung && typeof rec.abrechnung === "object") return { grund: "nur_lohn" };
  return { grund: von != null && bis != null ? "unbestaetigt" : "ohne_ist" };
}

/** Les Einsätze du plan par sid de la cellule (une Schicht porte tout son trupp). */
export function einsaetzeJeSid(weeks) {
  const m = new Map();
  for (const w of Array.isArray(weeks) ? weeks : []) {
    if (!w || !Array.isArray(w.blocks)) continue;
    let l; try { l = weekEinsaetze(w); } catch { l = []; }
    for (const e of l) {
      const b = w.blocks[e.block];
      const sid = sidFuer(b && b.days && b.days[e.tag] && b.days[e.tag].sid, w.tag, e.block, e.tag);   // la sid posée, ou celle que la maison dérive (s0-)
      if (!sid || !e.name) continue;
      const d = dayDate(w.monday, e.tag);
      const x = { id: e.id, iso: d ? isoDay(d) : "" };
      if (!m.has(sid)) m.set(sid, []);
      m.get(sid).push(x);
    }
  }
  return m;
}

const istSid = (k) => k.startsWith(SID_NEU_PRAEFIX) || k.startsWith(SID_ABGELEITET_PRAEFIX);
const R1 = (h) => Math.round(h * 10) / 10;

/**
 * @param bilanz  `bilanzDerWoche(...)` (sa liste « angenommen » et son `zeitraum`)
 * @param quellen { weeks, ist, heute } — `weeks` : le plan lu (null = non lu) ; `ist` : `state:ist` (null = non lu)
 * @returns { gemessen, quellen, faelle, mitStunden, stunden, zeilen: [{ id, text, stand, stunden, gemessen, gesamt, grund }] }
 *          stand : "gemessen" | "teilweise" | "offen" ; `stunden` null quand rien n'est mesuré.
 */
export function gerettetGemessen(bilanz, { weeks = null, ist = null, heute = "" } = {}) {
  const a = bilanz && bilanz.angenommen;
  if (!a || !a.gelesen || !Array.isArray(a.liste)) return { gemessen: false, quellen: false, faelle: null, mitStunden: 0, stunden: null, zeilen: [] };
  const quellen = Array.isArray(weeks) && !!ist && typeof ist === "object";
  const jeSid = quellen ? einsaetzeJeSid(weeks) : new Map();
  const zeilen = a.liste.map((f) => {
    const id = txt(f && f.id);
    const basis = { id, text: txt(f && f.text), regel: txt(f && f.regel) || fallSchluessel(id).regel };
    if (!quellen) return { ...basis, stand: "offen", stunden: null, gemessen: 0, gesamt: 0, grund: "quellen" };
    const { schluessel } = fallSchluessel(id);
    const eins = schluessel ? jeSid.get(schluessel) : null;
    if (!eins || !eins.length) return { ...basis, stand: "offen", stunden: null, gemessen: 0, gesamt: 0, grund: istSid(schluessel) ? "schicht_fehlt" : "ohne_schicht" };
    let min = 0, n = 0; const gruende = new Map();
    for (const e of eins) {
      if (heute && e.iso && e.iso > heute) { gruende.set("zukunft", (gruende.get("zukunft") || 0) + 1); continue; }
      const r = istGemessen(ist[e.id]);
      if (r.minuten != null) { min += r.minuten; n++; } else gruende.set(r.grund, (gruende.get(r.grund) || 0) + 1);
    }
    const haupt = [...gruende.entries()].sort((x, y) => y[1] - x[1])[0];
    return { ...basis, stand: n === eins.length ? "gemessen" : n ? "teilweise" : "offen", stunden: n ? R1(min / 60) : null,
      gemessen: n, gesamt: eins.length, grund: haupt ? haupt[0] : null };
  });
  const mit = zeilen.filter((z) => z.stunden != null);
  return { gemessen: true, quellen, faelle: zeilen.length, mitStunden: mit.length,
    stunden: mit.length ? R1(mit.reduce((s, z) => s + z.stunden, 0)) : null, zeilen };
}

export const stdText = (h) => `${String(h).replace(".", ",")} Std.`;

/** La ligne dite d'un cas : « 7,5 Std. gemessen » / « 4 von 6 Einsätzen gemessen — … » / la raison. */
export function zeileText(z) {
  if (z.stand === "gemessen") return `${stdText(z.stunden)} gemessen (${z.gesamt} ${z.gesamt === 1 ? "Einsatz" : "Einsätze"})`;
  if (z.stand === "teilweise") return `${stdText(z.stunden)} aus ${z.gemessen} von ${z.gesamt} Einsätzen — übrige: ${GRUND[z.grund] || ""}`;
  return GRUND[z.grund] || "nicht gemessen";
}

/** La phrase d'ensemble. */
export function gemessenText(g) {
  if (!g || !g.gemessen) return "Gerettete Stunden: nicht gemessen";
  if (!g.faelle) return "Gerettete Stunden: in diesem Zeitraum nichts angenommen und erledigt";
  if (!g.quellen) return "Plan oder Ist-Zeiten nicht gelesen — Stunden nicht gemessen";
  if (g.stunden == null) return `Für keinen der ${g.faelle} ${g.faelle === 1 ? "Fall" : "Fälle"} ist eine bestätigte Ist-Zeit vorhanden`;
  return `Gemessen aus bestätigten Ist-Zeiten: ${g.mitStunden} von ${g.faelle} ${g.faelle === 1 ? "Fall" : "Fällen"}`;
}
