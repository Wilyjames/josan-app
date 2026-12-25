// MA-1 (24.12.2026) — ein gesprochener Satz in der App des Mitarbeiters, wie `stellen` (AssistentFrage.jsx) ihn liest, ohne Schirm.
import { alsBefehl } from "../../lib/assistent/hoeflich1224.js";
import { schriftlich } from "../../lib/assistent/gesprochen.js";
import { frageStellen, woerterDerWelt } from "../../lib/assistent/faktenraum.js";
import { nurFrage } from "../../lib/assistent/wissen/planbar1224.js";
import { fragenTuerLaden } from "../../lib/assistent/wissen/fragen/tuer.js";
import { bueroBefehl } from "../../modules/assistent/handelnBuero.js";
import { dauerBefehl, wacheBefehl } from "../../modules/assistent/handelnKonto.js";
import { satzDeutsch } from "../../modules/assistent/handelnEmpfaenger.js";
import { unterwegs } from "../../modules/assistent/unterwegs.js";
import { welt as frageWelt, JETZT } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
import { offenMerken } from "../../modules/maHeute/offenMerken1224.js";
export const laden = fragenTuerLaden;
const jetzt = new Date(`${JETZT}+01:00`), MA = { name: "Max Muster", maId: "m1" };
export function welt() { const w = frageWelt(); return { ...w, maWochen: w.data.weeks, ma: { weeks: w.data.weeks, name: MA.name, maId: "m1", nurLesen: false, antraege: [], ist: {}, material: {}, frei: () => true, fehlt: () => false } }; }
const T = (f) => (f && f.saetze ? f.saetze.map((s) => s.text).join(" / ") : "");
export function lauf(satz, w = welt(), tiefe = 0) {
  offenMerken("m1", [], true); const kontext = { drole: null, person: MA }, q = satz.trim(), qs = alsBefehl(q) || q, W = { welt: w, kontext, jetzt }, ordre = (s) => !!bueroBefehl(s, W);
  const uw = tiefe < 3 ? unterwegs(q, { ...W, faden: [], ordre, kennt: (s) => { const y = frageStellen(s, kontext, w); return !!y.erkannt && !y.refus && !y.praezisierung && ((y.frageStand && y.frageStand.id) || true); } }, tiefe > 0) : null; if (uw && uw.satz) return lauf(uw.satz, w, tiefe + 1); if (uw && uw.f) return { ziel: /Leistungsnachweis/u.test(T(uw.f)) ? "ln" : /Vertrag/u.test(T(uw.f)) ? "vertrag" : /Tanken/u.test(T(uw.f)) ? "tanken" : "unterwegs", text: T(uw.f) };
  const b = nurFrage(qs, null) ? null : bueroBefehl(qs, W) || dauerBefehl(qs) || wacheBefehl(qs, { baustellen: woerterDerWelt(w).baustellen, stammdaten: w.data.stammdaten, jetzt }); if (b) return { ziel: b.buero ? `g:${b.buero.id}` : `o:${b.titel}`, text: satzDeutsch(qs, w) };
  const e = frageStellen(q, kontext, w), id = (e.frageStand && e.frageStand.id) || e.frage || "nichts";
  return { ziel: e.praezisierung ? "?" : id, text: e.refus ? `${e.refus.code}: ${e.refus.text}` : e.antwort ? e.antwort.kopf : (e.vorschlaege || []).map((v) => v.text).join(" ; "), schrift: schriftlich(q, woerterDerWelt(w), null) };
}
