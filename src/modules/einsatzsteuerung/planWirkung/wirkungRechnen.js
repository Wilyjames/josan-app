// ============================================================
//  Z1 · ligne 202 ⑤ (13.12.2026) — L'EFFET D'UN GESTE DU WOCHENPLAN, calculé avec les calculs qui existent déjà côté
//  client (clé zwilling:plan_wirkung_1213). Logique PURE, aucune écriture, aucun montant.
//   · Stunden    : weekAuslastung (lib/woche.js, la charge planifiée par personne) et auslastungStufe (Ø 48 h) ;
//   · ArbZG      : arbzgMap (lib/planungsAssistent.js, la carte « nom|jour » de l'écran de saisie), avant / après ;
//   · Abdeckung  : la règle qui colore la Schicht (lib/schichtVollstaendig.js, code « soll ») sur les Kästen et jours touchés ;
//   · LV         : les règles des Projekte (gehoertZuProjekt, fnCode ; sollStunden du projet) — la fonction
//                  planifiée est-elle au LV, et combien d'heures planifiées de plus ou de moins sur cette position.
// ============================================================
import { weekEinsaetze, weekAuslastung, auslastungStufe, geplanteSchicht } from "../../../lib/woche.js";
import { arbzgMap } from "../../../lib/planungsAssistent.js";
import { schichtLuecken } from "../../../lib/schichtVollstaendig.js";
import { namensSchluessel } from "../../../lib/format.js";
import { gehoertZuProjekt, fnCode } from "../../projekte/logic.js";

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const sicher = (f, ersatz) => { try { return f(); } catch { return ersatz; } };

/** Les Kästen et jours touchés : Map(bi → Set(jour)). Un Kasten remplacé en entier compte ses sept jours. */
export function betroffeneZellen(aenderungen = []) {
  const out = new Map();
  const dazu = (bi, d) => { if (!out.has(bi)) out.set(bi, new Set()); if (d == null) for (let t = 0; t < 7; t++) out.get(bi).add(t); else out.get(bi).add(d); };
  for (const a of aenderungen) {
    const p = a.pfad || [];
    if (p[0] !== "blocks") continue;
    if (p.length < 2) { const n = Math.max((a.alt || []).length || 0, (a.neu || []).length || 0); for (let bi = 0; bi < n; bi++) dazu(bi, null); continue; }
    const bi = Number(p[1]);
    if (!Number.isInteger(bi)) continue;
    let d = null;
    if (p[2] === "pers" && p[4] === "perDay" && p[5] != null) d = Number(p[5]);
    else if ((p[2] === "days" || p[2] === "titles") && p[3] != null) d = Number(p[3]);
    dazu(bi, Number.isInteger(d) && d >= 0 && d < 7 ? d : null);
  }
  return out;
}

function namenVon(...wochen) {
  const m = new Map();
  for (const w of wochen) for (const e of sicher(() => weekEinsaetze(w), [])) if (e && e.name) m.set(namensSchluessel(e.name), e.name);
  return m;
}

/** Stunden : les personnes dont la charge planifiée de la semaine change. */
export function stundenWirkung(alt, neu) {
  const a = sicher(() => weekAuslastung(alt), {}), b = sicher(() => weekAuslastung(neu), {});
  const namen = namenVon(alt, neu);
  const out = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const vor = Math.round(a[k] || 0), nach = Math.round(b[k] || 0);
    if (vor === nach) continue;
    out.push({ schluessel: k, name: namen.get(k) || k, vorMin: vor, nachMin: nach, deltaMin: nach - vor,
      stufeVor: auslastungStufe(vor), stufeNach: auslastungStufe(nach) });
  }
  return out.sort((x, y) => Math.abs(y.deltaMin) - Math.abs(x.deltaMin) || String(x.name).localeCompare(String(y.name), "de"));
}

/** ArbZG : ce qui s'ouvre et ce qui se ferme sur la carte de l'écran. */
export function arbzgWirkung(alt, neu) {
  const a = sicher(() => arbzgMap(alt), {}), b = sicher(() => arbzgMap(neu), {});
  const namen = namenVon(alt, neu);
  const liste = (von, gegen) => {
    const out = [];
    for (const [k, l] of Object.entries(von)) for (const art of l || []) {
      if ((gegen[k] || []).includes(art)) continue;
      const [nk, tag] = k.split("|");
      out.push({ schluessel: k, name: namen.get(nk) || nk, tag: Number(tag), tagKurz: TAGE[Number(tag)] || "", art });
    }
    return out.sort((x, y) => x.tag - y.tag || String(x.name).localeCompare(String(y.name), "de"));
  };
  return { neu: liste(b, a), behoben: liste(a, b) };
}

/** Ce qui manque à la Sollbesetzung d'UNE Schicht. Un jour sans Schicht, ou annulé, n'en a pas (A1 23.12 : « 3 × fehlt » le samedi et le dimanche). */
const sollFehlt = (b, d) => sicher(() => schichtLuecken(b, d).filter((x) => x.code === "soll"), []);

/** Abdeckung : ce qui manque à la Sollbesetzung des Kästen touchés, avant / après. */
export function abdeckungWirkung(alt, neu, zellen) {
  const out = [];
  for (const [bi, tage] of zellen) {
    const ba = alt && alt.blocks ? alt.blocks[bi] : null, bn = neu && neu.blocks ? neu.blocks[bi] : null;
    for (const d of [...tage].sort((x, y) => x - y)) {
      const fa = sollFehlt(ba, d), fn = sollFehlt(bn, d);
      const mitSoll = !!((ba && ba.soll) || (bn && bn.soll));
      if (!mitSoll) continue;
      const fehltVor = fa.reduce((s, x) => s + x.fehlt, 0), fehltNach = fn.reduce((s, x) => s + x.fehlt, 0);
      if (fehltVor === fehltNach && JSON.stringify(fa) === JSON.stringify(fn)) continue;
      const titel = (bn && bn.titles && (bn.titles[d] || bn.titles.find(Boolean))) || (ba && ba.titles && (ba.titles[d] || ba.titles.find(Boolean))) || "";
      out.push({ block: bi, tag: d, tagKurz: TAGE[d] || "", titel: String(titel || "").trim(), fehltVor, fehltNach,
        fehlt: fn.map((x) => ({ funktion: x.funktion, fehlt: x.fehlt })) });
    }
  }
  return out;
}

/** LV : sur les projets dont le LV fixe des heures par fonction, les heures planifiées de la semaine qui bougent. */
export function lvWirkung(alt, neu, zellen, projekte) {
  const mitLv = (Array.isArray(projekte) ? projekte : []).filter((p) => p && p.sollStunden && Object.keys(p.sollStunden).length);
  if (!mitLv.length) return { gelesen: Array.isArray(projekte), zeilen: [] };
  const summe = (w) => {
    const m = new Map();
    for (const e of sicher(() => weekEinsaetze(w), [])) {
      if (!e || !zellen.has(e.block) || !zellen.get(e.block).has(e.tag) || !geplanteSchicht(e)) continue;
      const c = fnCode(e.funktion);
      if (!c) continue;
      for (const p of mitLv) {
        if (!gehoertZuProjekt(p, e)) continue;
        const k = `${p.id || p.pnr || p.name}|${c}`;
        const x = m.get(k) || { projekt: p, code: c, min: 0 };
        x.min += e.net || 0; m.set(k, x);
      }
    }
    return m;
  };
  const a = summe(alt), b = summe(neu);
  const zeilen = [];
  for (const k of new Set([...a.keys(), ...b.keys()])) {
    const x = b.get(k) || a.get(k);
    const vor = (a.get(k) || {}).min || 0, nach = (b.get(k) || {}).min || 0;
    if (vor === nach) continue;
    const lv = x.projekt.sollStunden || {};
    const soll = Object.prototype.hasOwnProperty.call(lv, x.code) ? Number(lv[x.code]) : null;
    zeilen.push({ projekt: String(x.projekt.name || x.projekt.pnr || "").trim(), code: x.code, imLv: soll != null,
      sollH: Number.isFinite(soll) ? soll : null, deltaMin: nach - vor });
  }
  return { gelesen: true, zeilen };
}

/** L'effet complet d'un stand de planWirkung.js. `projekte` : null = pas (encore) lu. */
export function wirkungRechnen({ alt, neu, aenderungen = [], projekte = null } = {}) {
  const zellen = betroffeneZellen(aenderungen);
  return {
    stunden: stundenWirkung(alt, neu),
    arbzg: arbzgWirkung(alt, neu),
    abdeckung: abdeckungWirkung(alt, neu, zellen),
    lv: projekte == null ? { gelesen: false, zeilen: [] } : lvWirkung(alt, neu, zellen, projekte),
    zellen,
  };
}

/** « 7,5 h » ; « +1,5 h » avec `vorzeichen`. */
export function stundenText(min, vorzeichen = false) {
  const h = Math.round((Number(min) || 0) / 6) / 10;
  const t = Math.abs(h).toLocaleString("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${vorzeichen ? (h > 0 ? "+" : h < 0 ? "−" : "±") : h < 0 ? "−" : ""}${t} h`;
}
