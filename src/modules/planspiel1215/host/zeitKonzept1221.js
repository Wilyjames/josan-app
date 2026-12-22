// ============================================================
//  PLANSPIEL · KONZEPT P4 (clé planspiel:konzept_zeit_1221, AUS par défaut) — l'hôte (concept V2 ch. 13).
//  Sur les lectures DÉJÀ faites par la ville (app._q.leitstand : weeks, historie, lnState, istState ; baustellenNamenAm = la minute
//  de la lecture) et sur la position du Zeitregler de la ville (app.zeit), donne :
//   · PL_APP.zeitKonzept — le modèle du lecteur pur lesen/zeit1221.js ; les règles de la V2 (v2/zeit/zeitachse.js :
//     quelleBewerten, fehlerMasse, naechsteWoche ; v2/zeit/anzeigeDatum.js) sont injectées, rien n'est recodé ;
//   · les Einsatzzusagen de P1 (PL_APP.engagement) suivent la semaine du Zeitregler : hors « Jetzt », l'accesseur de P1 est
//     recouvert par le même lecteur sur la chaîne de la semaine choisie (ketteAus(…, app.zeit.wert), la fonction du Leitstand).
//  Aucune lecture neuve, aucune écriture. Clé AUS : rien n'est posé ni recouvert — PL_APP d'hier.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { quelleBewerten, fehlerMasse, naechsteWoche } from "../../v2/zeit/zeitachse.js"; import { lesungenMitAlter, alterTakt } from "./plan1222/alter/alter.js";   // R23 1222 (fix:planspiel_quellen_alter_1222, AUS : la même liste)
import { anzeigeDatum } from "../../v2/zeit/anzeigeDatum.js";
import { ketteAus } from "./quellenLeser.js";
import { engagementQuellen } from "./engagement1221.js";
import { lesenEngagement1221 } from "../lesen/engagement1221.js";
import { lesenZeit1221, ZEIT_KONZEPT_SCHALTER, ZEIT_ORT } from "../lesen/zeit1221.js";

export { ZEIT_KONZEPT_SCHALTER, ZEIT_ORT };
export const zeitKonzeptAn = (an = schalterAn) => { try { return (an || schalterAn)(ZEIT_KONZEPT_SCHALTER) === true; } catch { return false; } };

const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const arr = (x) => (Array.isArray(x) ? x : null);
const montagVon = (w) => { const d = w && w.monday ? dayDate(w.monday, 0) : null; return d ? isoDay(d) : ""; };
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagDes = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };

/** Les sources que la ville a lues, dans la forme de quelleBewerten (aucune lecture neuve). */
export function lesungenAus(q, heute) {
  const L = q && obj(q.leitstand) ? q.leitstand : null;
  const weeks = L ? arr(L.weeks) : null;
  let g = null; try { const e = L ? engagementQuellen(L, heute) : null; g = e ? e.gelesen : null; } catch { g = null; }
  const zeilen = L && L.historie ? arr(L.historie.zeilen) : null;
  return lesungenMitAlter([
    { name: "wochenplan", titel: "Wochenplan", gelesen: !!weeks, vollstaendig: true, zeilen: weeks ? weeks.length : 0, kritisch: true, umfang: weeks ? `${weeks.length} Wochen (12 zurück, 4 voraus)` : null },
    { name: "durchfuehrung", titel: "Durchführung", gelesen: !!(g && g.durch), kritisch: true },
    { name: "ln", titel: "Leistungsnachweise", gelesen: !!(g && g.ln), kritisch: false },
    { name: "freigabe", titel: "Freigabe (nur Status)", gelesen: !!(g && g.ist), kritisch: false },
    { name: "bilanz", titel: "Bilanz", gelesen: !!(g && g.lv), kritisch: false },
    { name: "verlauf", titel: "Verlauf der Kette", gelesen: !!zeilen, vollstaendig: true, zeilen: zeilen ? zeilen.length : 0, kritisch: false },
  ], q);
}

/** L'historique en heures : { montag: { glied: Std.|null } } ; absent → null. */
export function stundenAus(q) {
  const z = q && q.leitstand && q.leitstand.historie ? arr(q.leitstand.historie.zeilen) : null;
  if (!z || !z.length) return null;
  const out = {};
  for (const r of z) {
    const m = String((r && r.montag) || "").slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(m)) continue;
    const v = r.stunden == null ? null : Number(r.stunden);
    (out[m] ||= {})[Number(r.glied)] = Number.isFinite(v) ? v : null;
  }
  return Object.keys(out).length ? out : null;
}

/** La semaine qui suit la semaine de référence : lue (avec Schichten), lue sans ligne, ou pas déposée. */
export function naechsteStand(q, montag) {
  const weeks = q && q.leitstand ? arr(q.leitstand.weeks) : null;
  if (!weeks || !montag) return { stand: null, montag: null };
  const n = plusTag(montag, 7), w = weeks.find((x) => montagVon(x) === n);
  if (!w) return { stand: "nicht_veroeffentlicht", montag: n };
  let E = []; try { E = weekEinsaetze(w) || []; } catch { E = []; }
  return { stand: E.length ? "gelesen" : "leer", montag: n };
}

export function zeitKonzeptAnlegen(app, { an = zeitKonzeptAn } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "zeitKonzept")) return app;
  if (!an()) return app;
  // les Einsatzzusagen de P1 suivent le Zeitregler (hors « Jetzt ») ; « Jetzt » : l'accesseur de P1 tel quel
  const p1 = Object.getOwnPropertyDescriptor(app, "engagement");
  if (p1 && typeof p1.get === "function") {
    let zq = null, zw = null, zv = null;
    Object.defineProperty(app, "engagement", { enumerable: false, configurable: true, get() {
      const z = app.zeit;
      if (!z || z.jetzt !== false || !z.wert) return p1.get.call(app);
      const q = app._q || null;
      if (q !== zq || z.wert !== zw) {
        zq = q; zw = z.wert;
        try { const quellen = engagementQuellen(q && q.leitstand, app._heute || "", { kette: (d, h) => ketteAus(d, h, z.wert) }); zv = quellen ? lesenEngagement1221(quellen, { heute: app._heute || "" }) : null; } catch { zv = null; }
      }
      return zv;
    } });
  }
  let zuvor = null, zuvorE = null, zuvorZ = null, wert = null, takt = 0;
  Object.defineProperty(app, "zeitKonzept", { enumerable: false, configurable: true, get() {
    const q = app._q || null; let e = null; try { e = app.engagement; } catch { e = null; }
    const z = app.zeit || null;
    if (q !== zuvor || e !== zuvorE || z !== zuvorZ || wert === null || takt !== alterTakt()) {
      takt = alterTakt(); zuvor = q; zuvorE = e; zuvorZ = z;
      try {
        const heute = app._heute || "";
        const bezugMontag = z && z.montag ? z.montag : /^\d{4}-\d{2}-\d{2}$/.test(heute) ? montagDes(heute) : null;
        const n = naechsteStand(q, bezugMontag);
        const am = q && q.baustellenNamenAm ? anzeigeDatum(q.baustellenNamenAm) : null;
        const st = stundenAus(q);
        wert = lesenZeit1221({ zeit: z, engagement: e, lesungen: lesungenAus(q, heute), stunden: st, naechsteStand: n.stand, naechsteMontag: n.montag,
          gelesenAm: am && am !== "nicht gelesen" ? am : null, historie: st ? { wochen: Object.keys(st).length } : null,
          bewerten: quelleBewerten, fehler: fehlerMasse, naechste: naechsteWoche }, { heute });
      } catch { wert = null; }
    }
    return wert;
  } });
  return app;
}
