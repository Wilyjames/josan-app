// ============================================================
//  Z1 · HF1 · ligne 26 (13.12.2026) — MAILLON 1 DE LA « KETTE DER STUNDE » : LE SOLL DU CONTRAT, PAR PROJET ET PAR FONCTION.
//  Clé `fix:stundenkette_wahrheit_1213` (AUS : rien n'est lu ici, le maillon 1 reste le plan, à l'octet).
//
//  Le concept (§ 3, maillon 1, Projektmanager) : « les heures du Soll LV, par projet et par fonction ». Avant : la Kette
//  der Stunde prenait le maillon 1 sur le plan seul, et le Leitstand additionnait le Soll de toutes les fonctions en un nombre.
//  Ici, pour chaque projet actif qui a un Soll ET un Zeitraum :
//   · le Soll se découpe en POSTES — un pool du LV (ses fonctions partagent la même enveloppe, comptée UNE fois), une
//     fonction au Soll propre (saisi), ou, sans LV, chaque fonction de la grille du projet ;
//   · chaque poste est pris au prorata des jours ouvrés du Zeitraum du projet qui tombent dans la période mesurée
//     (une estimation : `geschaetzt`) ;
//   · en face, les heures du plan de la période, de la même fonction (`fnCode`).
//  Un projet sans Soll, sans Zeitraum, ou dont le Zeitraum ne touche pas la période : son plan reste le maillon 1.
//  Fichier PUR : ni React, ni réseau. Paie : rien n'est lu de la paie.
// ============================================================
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, isoDay } from "../../../lib/dates.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { sollLvGruppen, fnLabel } from "../../projekte/sollLvGruppen1212.js";
import { trackerParameter } from "../../projekte/trackerEinstellungen.js";
import { fnCode } from "../../projekte/logic.js"; import { projektFuer } from "../../projekte/identitaet1222.js";

const R1 = (x) => Math.round(x * 10) / 10;
const txt = (v) => (v == null ? "" : String(v)).trim();
const num = (v) => { if (v == null || (typeof v === "string" && !v.trim())) return null; const n = typeof v === "number" ? v : Number(String(v).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const isoOk = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const werktag = (iso) => { const w = new Date(`${iso}T12:00:00Z`).getUTCDay(); return w >= 1 && w <= 5; };
function werktage(von, bis) {
  let n = 0;
  for (let d = von, i = 0; d <= bis && i < 3700; d = plusTage(d, 1), i += 1) if (werktag(d)) n += 1;
  return n;
}

/**
 * Les postes du Soll d'un projet : [{ key, label, codes: [code…], soll }] — leur somme est le Soll du projet
 * (un pool du LV compté une fois). [] : le projet n'a pas de Soll.
 */
export function sollPosten(projekt) {
  if (!projekt) return [];
  let lv;
  try { lv = sollLvGruppen(projekt); } catch { lv = null; }
  if (lv && Number(lv.sollGesamt) > 0) {
    const out = [];
    for (const g of lv.gruppen || []) {
      if (g.art === "pool" && g.poolCodes.length && Number(g.menge) > 0) {
        out.push({ key: `pool:${g.gruppe}`, label: `Pool ${g.gruppe}${g.titel ? ` ${g.titel}` : ""} (${g.poolCodes.map(fnLabel).join(", ")})`, codes: [...g.poolCodes], soll: Number(g.menge) });
      }
      for (const c of g.eigene || []) {
        const f = lv.funktionen[c];
        if (f && f.art === "eigen" && Number(f.soll) > 0) out.push({ key: `fn:${c}`, label: fnLabel(c), codes: [c], soll: Number(f.soll) });
      }
    }
    return out;
  }
  const s = projekt.sollStunden && typeof projekt.sollStunden === "object" ? projekt.sollStunden : {};
  return Object.entries(s).map(([c, v]) => [String(c), num(v)]).filter(([, v]) => v != null && v > 0)
    .map(([c, v]) => ({ key: `fn:${c}`, label: fnLabel(c), codes: [c], soll: v }));
}

/** La part de la période [von, bis] dans le Zeitraum du projet, en jours ouvrés. null : Zeitraum inconnu ou hors période. */
export function fensterAnteil(projekt, von, bis) {
  let par;
  try { par = trackerParameter(projekt) || {}; } catch { par = {}; }
  const pv = txt(par.beginn).slice(0, 10), pb = txt(par.ende).slice(0, 10);
  if (!isoOk(pv) || !isoOk(pb) || pb < pv || !isoOk(von) || !isoOk(bis) || bis < von) return null;
  const alle = werktage(pv, pb);
  if (!alle) return null;
  const a = von > pv ? von : pv, b = bis < pb ? bis : pb;
  const drin = b >= a ? werktage(a, b) : 0;
  return drin ? drin / alle : null;
}

/**
 * Le Soll du contrat dans la période, par projet et par poste, en face du plan.
 * @param weeks    les semaines du plan (celles de la mesure)
 * @param projekte les projets (Leitstand / LV-Cockpit) — non tableau : null (« nicht gelesen »)
 * @returns null | { projekte: [{ projekt, id, baustelle, anteil, soll, plan, posten: [{ key, label, codes, soll, plan }], ohneSoll }] }
 *   `baustelle` : la Baustelle du plan qui porte le plus d'heures du projet (où l'écart s'affiche « je Baustelle »).
 */
export function vertragFenster(weeks = [], projekte = null, { von = null, bis = null } = {}) {
  if (!Array.isArray(projekte) || !isoOk(von) || !isoOk(bis)) return null;
  const kandidaten = [];
  for (const p of projekte) {
    if (!p || p.geloescht || p.archiviert) continue;
    const posten = sollPosten(p);
    if (!posten.length) continue;
    const anteil = fensterAnteil(p, von, bis);
    if (anteil == null) continue;
    kandidaten.push({ p, anteil, posten: posten.map((x) => ({ ...x, sollGesamt: x.soll, soll: x.soll * anteil, plan: 0 })), plan: 0, ohneSoll: 0, jeBst: {} });
  }
  if (!kandidaten.length) return { projekte: [] };
  const mitSoll = kandidaten.map((x) => x.p), aktiv = projekte.filter((p) => p && !p.geloescht && !p.archiviert);
  for (const week of weeks || []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    for (const e of weekEinsaetze(week)) {
      const d = dayDate(week.monday, e.tag);
      const iso = d ? isoDay(d) : null;
      if (!iso || iso < von || iso > bis) continue;
      const stunden = (Number(e.net) || 0) / 60;
      if (stunden <= 0 || istKeinName(e.name)) continue;   // les mêmes Schichten que le maillon 1 mesuré (ketteWahrMessen)
      const p = projektFuer(mitSoll, e, aktiv); const k = p && kandidaten.find((x) => x.p === p);
      if (!k) continue;
      const bst = txt(e.baustelle) || "—";
      k.plan += stunden;
      k.jeBst[bst] = (k.jeBst[bst] || 0) + stunden;
      const code = fnCode(e.funktion);
      const po = k.posten.find((x) => x.codes.includes(code));
      if (po) po.plan += stunden; else k.ohneSoll += stunden;
    }
  }
  return {
    projekte: kandidaten.map((k) => {
      const bst = Object.entries(k.jeBst).sort((a, b) => b[1] - a[1])[0];
      return {
        projekt: txt(k.p.titel) || txt(k.p.name) || String(k.p.id ?? "—"), id: k.p.id ?? null,
        baustelle: bst ? bst[0] : (txt(k.p.titel) || "—"), anteil: k.anteil,
        soll: k.posten.reduce((s, x) => s + x.soll, 0), plan: k.plan, ohneSoll: k.ohneSoll,
        posten: k.posten.map((x) => ({ key: x.key, label: x.label, codes: x.codes, sollGesamt: x.sollGesamt, soll: R1(x.soll), plan: R1(x.plan) })),
      };
    }),
  };
}
