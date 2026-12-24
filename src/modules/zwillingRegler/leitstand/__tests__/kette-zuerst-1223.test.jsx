// K11 · 23.12.2026 — la Kette der Stunde en haut de la Lage vient dès que SES sources sont lues : mêmes chiffres qu'à la fin, jamais un chiffre provisoire ; les autres lectures suivent, chacune une fois. INVENTÉ.
import { describe, it, expect, vi, beforeAll, afterEach } from "vitest";
vi.mock("../../../../lib/woche.js", async (orig) => ({ ...(await orig()), ...(await import("../../../../__tests__/_erfunden/wocheModellErfunden.js")).WOCHE_ERFUNDEN }));
import { renderToStaticMarkup } from "react-dom/server";

const L = 15, LOG = [], warte = (name, wert, ms = L) => { LOG.push(name); return new Promise((r) => setTimeout(() => r(wert), ms)); };
const W = { daten: null, D: null, gefallen: new Set(), soll: { soll: [], darf_regeln: true } };
vi.mock("../../../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: (k, fb) => warte(`sGet ${k}`, W.gefallen.has(k) ? null : k === "state:ln" ? W.daten.lnState : k === "state:ist" ? W.ist : fb),
  sGetStand: (k, fb) => warte(`sGetStand ${k}`, { wert: k === "state:durchfuehrung" ? W.D : fb, gefallen: null }) }));
vi.mock("../../../../data/repositories/planung.js", async (orig) => { const o = await orig(); return { ...o,
  planungRepository: { ...o.planungRepository, listWeeks: () => warte("plan:index", W.index || W.daten.weeks.map((w) => w.tag)) },
  wochenLesen: (tags) => { for (const t of tags) LOG.push(`woche ${t}`); return warte(`wochenLesen ${tags.length}`, tags.map((t) => W.daten.weeks.find((w) => w.tag === t) || null), tags.length > 14 ? 400 : L); } }; });
vi.mock("../../stundenKetteLaden.js", async (orig) => ({ ...(await orig()), sollLesen: () => warte("soll", W.soll) }));

import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { setDurchfuehrung } from "../../../../lib/woche.js";
import { setDemo } from "../../../../lib/storage.js";
import { welt, KARTE } from "./hotfix-schnell-1214/welt.js";
import { LeitstandPremiumAnsicht } from "../../leitstandPremium/LeitstandPremium.jsx";
import { tagFuerMontag } from "../../stundenKetteLaden.js";
import { leitstandLesen, wochenLesenNahZuerst } from "../laden.js";

const HEUTE = "2026-12-14", JETZT = new Date("2026-12-14T09:00:00Z"), K = { ...KARTE, "hotfix:leitstand_schnell_1214": "an", "zwilling:q1_konzept_1213": "an", "zwilling:q6_konzept_1213": "an", "fix:stundenkette_wahrheit_1213": "an", "hotfix:kette_kopf_1215": "an" };
let W0;
beforeAll(() => { setDemo(true); W0 = welt({ heute: HEUTE }); { let j = JSON.stringify([W0.daten, W0.D]); for (const w of W0.daten.weeks) j = j.replaceAll(`"${w.tag}`, `"${tagFuerMontag(w.monday)}`); [W0.daten, W0.D] = JSON.parse(j); } /* les noms de semaine de l'app */ W.daten = W0.daten; W.D = W0.D; W.ist = W0.daten.istState || {}; setDurchfuehrung(W0.D); });
afterEach(() => { schalterLeserSetzen(null); _readFromFuerBank(null); W.gefallen.clear(); W.soll = { soll: [], darf_regeln: true }; W.index = null; });
const P = () => { const r = (n, v, ms) => () => warte(`porte ${n}`, v, ms); return { historieLesen: r("historie", { zeilen: W.daten.historie.zeilen }), historieSpanne: r("historie", { zeilen: W.daten.historie.zeilen }), fristenWirksam: r("fristen", { fristen: [] }, 300), ersatzOffen: r("ersatz", [], 300), vorausblickFakten: r("vorausblick", { regeln: [] }, 300), vorwarnungMelden: () => {} }; };
const lauf = async (mit, profil = "chefin") => {
  schalterLeserSetzen(() => K); _readFromFuerBank(K); LOG.length = 0; const t0 = Date.now(), frueh = [];
  const r = await leitstandLesen(HEUTE, { porten: P(), profil, messungLeser: () => warte("messung", { ok: 1 }, 200), ...(mit === 'bild' ? { bild: (d) => frueh.push({ d, ms: Date.now() - t0 }) } : mit ? { kette: (d) => frueh.push({ d, ms: Date.now() - t0, log: [...LOG] }) } : {}) });
  return { r, frueh, ms: Date.now() - t0, log: [...LOG] };
};
const html = (d) => renderToStaticMarkup(<LeitstandPremiumAnsicht teil="oben" daten={d} faelle={W0.faelle} heute={HEUTE} jetzt={JETZT} />), still = (r) => JSON.parse(JSON.stringify({ ...r, stand: "Z" }));

describe("die Kette zuerst", () => {
  it("sie kommt einmal, lange vor dem Rest, und zeigt Zeichen für Zeichen dasselbe wie am Ende", async () => {
    await lauf(true); const { r, frueh, ms, log } = await lauf(true);
    expect(frueh).toHaveLength(1); expect(frueh[0].ms).toBeLessThan(ms - 250); expect(frueh[0].log).not.toContain("messung");
    const a = html(frueh[0].d), b = html(r); expect(b).toMatch(/Kette der Stunde/); expect(b).toMatch(/\d/); expect(a).toBe(b);
    const wochen = log.filter((x) => x.startsWith("woche ")); expect(new Set(wochen).size).toBe(wochen.length); expect(log.filter((x) => x === "plan:index")).toHaveLength(1);   // jede Woche, der Index: einmal
  }, 60000);
  it("die ganze Lesung bleibt dieselbe wie ohne „kette“, für jedes Profil ; ohne Leitung kommt nichts früher", async () => {
    for (const p of ["chefin", "master", "einsatzleiter"]) { const ohne = await lauf(false, p), mit = await lauf(true, p); expect(still(mit.r)).toEqual(still(ohne.r)); expect(mit.r.weeks.length).toBeGreaterThan(8); expect(mit.frueh).toHaveLength(p === "einsatzleiter" ? 0 : 1); }
  }, 60000);
  it("fehlt eine ihrer Quellen, zeigt sie nichts Vorläufiges: Leistungsnachweise, Freigaben, Soll", async () => {
    for (const k of ["state:ln", "state:ist"]) { W.gefallen.add(k); expect((await lauf(true)).frueh, k).toHaveLength(0); W.gefallen.clear(); }
    W.soll = { fehler: true, code: "" }; expect((await lauf(true)).frueh).toHaveLength(0);
  }, 60000);
  it("Z1 24.12: das erste Bild der Stadt kommt vor dem Rest, mit denselben Wochen und Leistungsnachweisen ; das Ergebnis am Ende ist dasselbe ; fehlt eine Quelle, kommt nichts Vorläufiges", async () => {
    // die Leitung braucht dazu die Fehler der App (quellen.diagnose) ; in dieser Welt sind sie nicht gelesen: nichts Vorläufiges
    expect((await lauf("bild", "chefin")).frueh.map((x) => x.d)).toEqual([null]);
    for (const p of ["einsatzleiter", "qm"]) {
      const ohne = await lauf(false, p), mit = await lauf("bild", p); expect(mit.frueh).toHaveLength(1); const d = mit.frueh[0].d; expect(mit.frueh[0].ms).toBeLessThan(mit.ms - 100); expect(still(mit.r)).toEqual(still(ohne.r));
      for (const f of ["weeks", "lnState"]) expect(JSON.parse(JSON.stringify(d[f]))).toEqual(JSON.parse(JSON.stringify(mit.r[f]))); expect(d.wahr.durch).toEqual(mit.r.wahr.durch);
    }
    W.gefallen.add("state:ln"); expect((await lauf("bild", "qm")).frueh.map((x) => x.d)).toEqual([null]);
  }, 60000);
  it("eine Woche, die der Index nicht kennt, zählt nicht ; ohne Index gibt es keine Wochen", async () => {
    const erst = [], tag = W.daten.weeks.map((w) => w.tag), sp = { von: "2026-06-15", bis: "2027-02-08", nahVon: "2026-12-07", nahBis: "2027-01-11" }, o = { pause: async () => {} };
    const alle = await wochenLesenNahZuerst(sp, (w) => erst.push(w.map((x) => x.tag)), o); expect(alle.map((w) => w.tag)).toEqual(tag); expect(erst[0].length).toBeGreaterThan(0); expect(erst[0].length).toBeLessThan(tag.length);
    W.index = tag.filter((t) => t !== erst[0][0]); const ohne = await wochenLesenNahZuerst(sp, (w) => erst.push(w.map((x) => x.tag)), o); expect(erst[1]).not.toContain(erst[0][0]); expect(ohne.map((w) => w.tag)).toEqual(W.index);
    W.index = {}; expect(await wochenLesenNahZuerst(sp, () => erst.push("nie"), o)).toBe(null); expect(erst).not.toContain("nie");
  }, 60000);
});
