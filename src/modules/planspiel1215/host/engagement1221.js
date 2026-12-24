// ============================================================
//  PLANSPIEL · KONZEPT-ENTSCHEIDUNG P1 (clé planspiel:konzept_engagement_1221, AUS par défaut) — l'hôte.
//  Construit, depuis les lectures DÉJÀ faites par la ville (app._q.leitstand = leitstandLesen, la même que le Leitstand), ce
//  que le lecteur pur lesen/engagement1221.js attend : les Schichten du Wochenplan de la semaine de la chaîne (y compris les
//  postes non pourvus) et la chaîne du Leitstand (ketteAus, même semaine, même source). Aucune lecture neuve, aucune écriture.
//  Donné à la ville par un accesseur NON énumérable `engagement` (comme `fluss`) : clé AUS, rien n'est posé — PL_APP d'hier.
//  Les noms de personnes ne sortent jamais d'ici : seul « besetzt oui/non » est passé.
// ============================================================
import { schichtBestaetigt } from "../../../lib/abwesendGedeckt1224.js"; import { schalterAn } from "../../../lib/schalterKarte.js";
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { offenePosten } from "../../../lib/planung/wochenVorschlag.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { ketteAus } from "./quellenLeser.js";
import { werteEchtAn } from "../lesen/werteEcht1222.js";
import { lesenEngagement1221, ENGAGEMENT_SCHALTER } from "../lesen/engagement1221.js";

export { ENGAGEMENT_SCHALTER };
export const engagementAn = (an = schalterAn) => { try { return an(ENGAGEMENT_SCHALTER) === true; } catch { return false; } };

const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const txt = (v) => (v == null ? "" : String(v).trim());
const montagVon = (w) => { const d = w && w.monday ? dayDate(w.monday, 0) : null; return d ? isoDay(d) : ""; };

/** Les minutes nettes d'un poste ouvert par la règle du Wochenplan lui-même (weekEinsaetze) : le même jour, un seul Kasten, la place tenue par « ? ».
 *  L'hôte n'importe rien de la paie (rechte-matrix-1215 ③) ; aucun nom réel, rien n'est gardé. */
function postenNetto(w, o) {
  const je = (v) => Array.from({ length: 7 }, (_, d) => (d === o.d ? v : null));
  const [e] = weekEinsaetze({ tag: w.tag, monday: w.monday, blocks: [{ titles: je("—"), days: je({ uhrzeit: o.uhrzeit }), pers: [{ perDay: je({ gemeldet: "?" }) }] }] });
  return Number(e && e.net) || 0;
}

/** Les sources du lecteur, depuis le Leitstand déjà lu (pur sauf weekEinsaetze, la fonction du Wochenplan de l'app). */
export function engagementQuellen(daten, heute, { kette = ketteAus, einsaetze = weekEinsaetze, offen = (w) => offenePosten(w, { ohneFunktion: true }), echt = werteEchtAn } = {}) {   // 24.12 : une Schicht sans personne et sans fonction est un poste ouvert (fonction vide, heures de la Schicht)
  if (!obj(daten) || !Array.isArray(daten.weeks)) return null;
  const r = kette(daten, heute);
  if (!r) return null;
  const montag = r.fenster && r.fenster.montag ? r.fenster.montag : null;
  const bis = r.fenster && r.fenster.bis ? r.fenster.bis : null;
  const W = daten.weeks.filter((w) => montagVon(w) === montag);
  const schichten = [];
  let durchGelesen = false;
  for (const w of W) {
    let E; try { E = einsaetze(w) || []; } catch { E = []; }
    for (const e of E) {
      if (!e) continue;
      const d = dayDate(w.monday, e.tag), iso = d ? isoDay(d) : "";
      if (!iso || (bis && iso > bis && !(r.fenster && r.fenster.vorschau))) continue;
      if (!txt(e.name) || istKeinName(e.name) || !geplanteSchicht(e)) continue;   // « Kein Bestellung » ou Schicht retirée : pas un poste de l'engagement
      const leer = false;
      if (e.durchgefuehrt === true || e.konstatOffen === true) durchGelesen = true;
      schichten.push({ id: txt(e.id), iso, baustelle: txt(e.baustelle) || "—", block: e.block == null ? null : e.block, von: txt(e.von), bis: txt(e.bis),
        stunden: (Number(e.net) || 0) / 60, funktion: txt(e.funktion), besetzt: !leer, bestaetigt: schichtBestaetigt(e, !leer),
        durchgefuehrt: e.durchgefuehrt === true ? true : null, ln: e.ln === true, fahrer: e.auto === true });
    }
    // les postes du plan qui ont une fonction mais personne (offenePosten, le même relevé que l'Assistent « Unbesetzte Schichten »)
    let O; try { O = offen(w) || []; } catch { O = []; }
    for (const o of O) {
      const iso = txt(o && o.datum); if (!iso || (bis && iso > bis && !(r.fenster && r.fenster.vorschau))) continue;
      const a = /^(\d{1,2}):(\d{2})/.exec(txt(o.von)), b = /^(\d{1,2}):(\d{2})/.exec(txt(o.bis));
      let min = a && b ? (Number(b[1]) * 60 + Number(b[2])) - (Number(a[1]) * 60 + Number(a[2])) : 0; if (min <= 0 && a && b) min += 1440;
      //  fix:planspiel_werte_echt_1222 AN (recette 60, D14) : la même règle que le poste pourvu à côté (Pause, nuit du changement d'heure)
      if (echt()) min = postenNetto(w, o);
      schichten.push({ id: `offen_${o.bi}_${o.d}_${o.pi == null ? "s" : o.pi}`, iso, baustelle: txt(o.baustelle) || "—", block: o.bi == null ? null : o.bi, von: txt(o.von), bis: txt(o.bis),
        stunden: min / 60, funktion: txt(o.funktion), besetzt: false, bestaetigt: false, durchgefuehrt: null, ln: false, fahrer: false });
    }
  }
  const ketteSchichten = (Array.isArray(r.einsaetze) ? r.einsaetze : []).map((x) => ({ id: txt(x && x.e && x.e.id), iso: txt(x && x.iso), stunden: Number(x && x.stunden) || 0, stufen: obj(x && x.stufen) ? x.stufen : {} }));
  const G = r.kette && Array.isArray(r.kette.glieder) ? r.kette.glieder : [];
  const hat = (n) => G.some((g) => Number(g.nr) === n && g.gemessen === true);
  const gelesen = { plan: true, durch: durchGelesen || hat(4), ln: obj(daten.lnState) || hat(5), ist: obj(daten.istState) || hat(6), lv: hat(7) };
  return { schichten, ketteSchichten, kette: r.kette || null, gelesen, kw: r.kw || null, stand: "real" };
}

/** Pose PL_APP.engagement (non énumérable), recalculé quand la lecture de la ville change. Clé AUS : rien. */
export function engagementAnlegen(app, { an = engagementAn } = {}) {
  if (!app || typeof app !== "object" || Object.getOwnPropertyDescriptor(app, "engagement")) return app;
  if (!an()) return app;
  let zuvor = null, wert = null;
  Object.defineProperty(app, "engagement", { enumerable: false, configurable: true, get() {
    const q = app._q || null;
    if (q !== zuvor || wert === null) {
      zuvor = q;
      try { const quellen = engagementQuellen(q && q.leitstand, app._heute || ""); wert = quellen ? lesenEngagement1221(quellen, { heute: app._heute || "" }) : null; } catch { wert = null; }
    }
    return wert;
  } });
  return app;
}
