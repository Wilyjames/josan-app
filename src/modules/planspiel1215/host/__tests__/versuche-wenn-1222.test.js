// ============================================================
//  PLANSPIEL · T5 « Deine Proben aus Einstellen » (C2-PS-KONZEPT-T5, 22.12.2026, clé planspiel:konzept_versuche_wenn_1222).
//   ① la clé : lue « an » (true) seulement ; AUS → versucheAnlegen ne pose RIEN, personne n'écoute la Probe : probeMachen rend
//     EXACTEMENT ce qu'il rendait (même objet, même phrase) ;
//   ② AN : accesseur NON énumérable, une fois ; la Probe réussie du tiroir « Einstellen » (vraie probeMachen, vrai geste
//     vertretung) devient un brouillon ; Lohn, Probe refusée, geste inconnu du lecteur O4 : jamais gardés ;
//   ③ le brouillon passe au lecteur O4 (lesenWasWaere, quellen.versuche) : l'effet est CELUI du lecteur (vorher → nachher) ;
//     sans lecture : « nicht gelesen », jamais 0 ;
//   ④ l'onglet « Wenn? » : le bloc se monte AU-DESSUS du conteneur de la simulation P1 (wennSim enveloppé, P1 appelé tel quel) ;
//     « verwerfen » ; la ville : PL.karte.probeZeilen, des mots sans chiffre ; refermer l'onglet efface les marques ;
//   ⑤ sans P1 (clé wenn_simulation AUS) : un wennSim non énumérable qui ne monte que ce bloc ;
//   ⑥ la source : aucun <select>, aucun px sauf 1px, aucun supabase, aucune écriture ; spaet.js : 7 lignes, l'ordre d'hier gardé ;
//     dates TT.MM.JJJJ.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { VERSUCHE_SCHALTER, versucheAn, versucheAnlegen, versuchAus, merken, versucheLesen, stadtZeilen, blockHtml, zeitText, HOECHSTENS, GEMERKT } from "../versucheWenn1222.js";
import { versuchHoeren, versuchMelden } from "../einstellen/versuchMelden1222.js";
import { probeMachen } from "../einstellen/steuerung.js";
import { lesenWasWaere } from "../../lesen/wasWaere.js";
import { quellenFuer } from "../quellenLeser.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const HEUTE = "2026-12-15";
const MATRIX = [{ profil: "lnb", vertretung: "projektmanager", abwesend: false }];
const Q = () => ({ regler: { matrix: MATRIX.map((z) => ({ ...z })), fristen: [] } });
const ZEILE = { key: "profil.lnb.vertretung", name: "Vertretung", stand: "geste", gesteId: "vertretung", darf: true, probeDarf: true };
const PORTEN = { quellen: { vertretung: { matrix: MATRIX } } };
const an = (w) => (k) => (k === VERSUCHE_SCHALTER ? w : false);
// un DOM minimal (le dépôt n'a pas jsdom) : ce dont versucheAnlegen se sert, rien de plus
class El {
  constructor(doc, tag) { this.ownerDocument = doc; this.tag = tag; this.attr = {}; this.kinder = []; this.parentNode = null; this.innerHTML = ""; this.hoerer = []; }
  setAttribute(k, v) { this.attr[k] = String(v); } getAttribute(k) { return k in this.attr ? this.attr[k] : null; } hasAttribute(k) { return k in this.attr; }
  addEventListener(t, f) { if (t === "click") this.hoerer.push(f); }
  insertBefore(n, ref) { n.parentNode = this; const i = this.kinder.indexOf(ref); this.kinder.splice(i < 0 ? this.kinder.length : i, 0, n); return n; }
  appendChild(n) { return this.insertBefore(n, null); }
  remove() { if (this.parentNode) { this.parentNode.kinder = this.parentNode.kinder.filter((x) => x !== this); this.parentNode = null; } }
  get previousElementSibling() { const p = this.parentNode; if (!p) return null; const i = p.kinder.indexOf(this); return i > 0 ? p.kinder[i - 1] : null; }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === this.ownerDocument.body; }
  klick(weg) { this.hoerer.forEach((f) => f({ target: { closest: () => ({ getAttribute: () => weg }) } })); }
}
const dom = () => { const doc = {}; doc.createElement = (t) => new El(doc, t); doc.body = new El(doc, "body"); const blatt = doc.body.appendChild(new El(doc, "div")); const sim = blatt.appendChild(new El(doc, "div")); sim.setAttribute("data-wenn-sim", "1"); return { doc, blatt, sim }; };
const zahlVon = (h) => (/data-anzahl="(\d+)"/.exec(h) || [])[1];

beforeEach(() => { versuchHoeren(null); globalThis.window = {}; });

describe("① la clé, AUS à l'octet", () => {
  it("lue « an » (true) seulement ; toute erreur : AUS", () => {
    expect(VERSUCHE_SCHALTER).toBe("planspiel:konzept_versuche_wenn_1222");
    for (const w of [false, undefined, "an", 1]) expect(versucheAn(an(w))).toBe(false);
    expect(versucheAn(() => { throw new Error("x"); })).toBe(false);
    expect(versucheAn(an(true))).toBe(true);
  });
  it("AUS : même objet, mêmes descripteurs, wennSim non touché ; personne n'écoute", async () => {
    const ws = { merk: {}, montieren: () => "p1" };
    const app = { lesen: {}, _q: Q() }; Object.defineProperty(app, "wennSim", { enumerable: false, configurable: true, value: ws });
    const vorher = Object.getOwnPropertyDescriptors(app);
    expect(versucheAnlegen(app, { an: () => false })).toBe(app);
    expect(Object.getOwnPropertyDescriptors(app)).toEqual(vorher);
    expect(ws.montieren()).toBe("p1"); expect("versucheWenn" in app).toBe(false);
    const r = await probeMachen(ZEILE, "keine", { porten: PORTEN });
    expect(r.ok).toBe(true); expect(r.satz).not.toContain(GEMERKT);
    const o = { ok: true, satz: "x" }; expect(versuchMelden(ZEILE, o, { id: "vertretung", eingabe: {} })).toBe(undefined); expect(o.satz).toBe("x");
  });
});

describe("② la Probe du tiroir devient un brouillon", () => {
  it("AN : accesseur non énumérable posé une fois ; la vraie Probe (geste vertretung) est gardée, la phrase dit où", async () => {
    window.PL = { blatt: { id: () => "prof.lnb" }, info: () => ({ name: "LN-Management" }) };
    const app = { lesen: {}, _q: Q(), _profil: "chefin", _heute: HEUTE };
    versucheAnlegen(app, { an: () => true, jetzt: () => Date.UTC(2026, 11, 22, 9, 5) });
    expect(Object.getOwnPropertyDescriptor(app, "versucheWenn").enumerable).toBe(false);
    expect(Object.keys(app)).toEqual(["lesen", "_q", "_profil", "_heute"]);
    const erst = app.versucheWenn; versucheAnlegen(app, { an: () => true }); expect(app.versucheWenn).toBe(erst);
    const r = await probeMachen(ZEILE, "keine", { porten: PORTEN });
    expect(r.ok).toBe(true); expect(r.satz.endsWith(GEMERKT)).toBe(true);
    const [v] = app.versucheWenn.liste();
    expect(v).toMatchObject({ art: "vertretung", eingabe: { profil: "lnb", vertretung: "keine" }, key: "profil.lnb.vertretung", element: "prof.lnb", elementName: "LN-Management" });
    expect(zeitText(v.am)).toBe("22.12.2026, 10:05");   // Berlin, TT.MM.JJJJ
  });
  it("jamais gardés : Probe refusée, écrite, Lohn, geste inconnu du lecteur (autonomie)", () => {
    expect(versuchAus(ZEILE, { ok: false, id: "vertretung", eingabe: {} })).toBe(null);
    expect(versuchAus(ZEILE, { ok: true, geschrieben: true, id: "vertretung", eingabe: {} })).toBe(null);
    expect(versuchAus({ key: "frist.objektiv.lohn_x" }, { ok: true, id: "fristen", eingabe: {} })).toBe(null);
    expect(versuchAus({ key: "autonomie.x" }, { ok: true, id: "autonomie", eingabe: { id: "x", stufe: 2 } })).toBe(null);
  });
  it("même ligne : remplacée ; au plus HOECHSTENS, le plus récent d'abord", () => {
    let a = [];
    for (let i = 0; i < 12; i++) a = merken(a, { key: `k${i % 10}`, element: "e", am: i });
    expect(a).toHaveLength(HOECHSTENS); expect(a[0]).toMatchObject({ key: "k1", am: 11 });
    expect(a.filter((x) => x.key === "k1")).toHaveLength(1);
  });
});

describe("③ le lecteur O4 calcule l'effet", () => {
  it("l'effet d'un brouillon = celui de lesenWasWaere(quellen.versuche) — vorher → nachher", () => {
    const V = [{ art: "vertretung", eingabe: { profil: "lnb", vertretung: "keine" }, key: "profil.lnb.vertretung", name: "Vertretung", element: "prof.lnb" }];
    const G = versucheLesen(V, Q(), { profil: "chefin", heute: HEUTE });
    const direkt = lesenWasWaere(quellenFuer(Q(), { heute: HEUTE, versuche: [{ art: V[0].art, eingabe: V[0].eingabe }], profil: "chefin" }).wasWaere, { profil: "chefin", heute: HEUTE });
    expect(G[0].eintraege).toEqual(direkt.eintraege.filter((e) => e.id === "vertretung:0"));
    expect(G[0].eintraege[0].zeilen[0]).toEqual({ text: "LN-Management", vorher: "Projektmanager", nachher: "keine" });
  });
  it("sans lecture : « nicht gelesen », jamais 0", () => {
    const G = versucheLesen([{ art: "selbst", eingabe: { stufe: 3 } }], null);
    expect(G[0].nichtGemessen[0].grund).toBe("nicht gelesen");
    const h = blockHtml(G); expect(h).not.toMatch(/>0</); expect(h).toContain("nicht gelesen");
  });
});

describe("④ ⑤ l'onglet « Wenn? » et la ville", () => {
  const stadt = () => { const zeilen = []; window.PL = { blatt: { id: () => "prof.lnb" }, info: () => ({ name: "LN-Management" }), karte: { probeZeilen: (k) => zeilen.push(k) } }; return zeilen; };
  it("le bloc se monte au-dessus de P1 ; P1 appelé tel quel ; la ville marque en mots ; verwerfen ; refermer efface", async () => {
    const zeilen = stadt();
    const p1 = []; const ws = { merk: {}, montieren(el) { p1.push(el); } };
    const app = { lesen: {}, _q: Q(), _profil: "chefin", _heute: HEUTE }; Object.defineProperty(app, "wennSim", { enumerable: false, configurable: true, value: ws });
    versucheAnlegen(app, { an: () => true });
    await probeMachen(ZEILE, "keine", { porten: PORTEN });
    const { blatt, sim: el } = dom();
    app.wennSim.montieren(el);
    expect(p1).toEqual([el]);
    const box = el.previousElementSibling;
    expect(box.getAttribute("data-versuche-box")).toBe("1");
    expect(zahlVon(box.innerHTML)).toBe("1");
    expect(box.innerHTML).toContain("Deine Proben aus „Einstellen“");
    expect(box.innerHTML).toContain('aria-label="vorher Projektmanager, nachher keine"');
    expect(box.innerHTML).toContain("LN-Management"); expect(box.innerHTML).not.toMatch(/<select/);
    expect(zeilen.at(-1)).toEqual({ "prof.lnb": "Probe: durchgespielt · Vertretung" });
    for (const t of Object.values(zeilen.at(-1))) expect(t).not.toMatch(/\d/);
    app.wennSim.montieren(el); expect(blatt.kinder.filter((k) => k.hasAttribute("data-versuche-box"))).toHaveLength(1);   // pas de doublon
    box.klick("0");
    expect(app.versucheWenn.liste()).toEqual([]); expect(box.innerHTML).toContain("Noch keine Probe");
    expect(zeilen.at(-1)).toBe(null);
    await probeMachen(ZEILE, "keine", { porten: PORTEN });
    app.wennSim.montieren(null);
    expect(p1.at(-1)).toBe(null); expect(blatt.kinder.some((k) => k.hasAttribute("data-versuche-box"))).toBe(false); expect(zeilen.at(-1)).toBe(null);
  });
  it("sans P1 : un wennSim non énumérable qui ne monte que ce bloc", () => {
    stadt();
    const app = { lesen: {}, _q: Q() };
    versucheAnlegen(app, { an: () => true });
    const d = Object.getOwnPropertyDescriptor(app, "wennSim"); expect(d.enumerable).toBe(false);
    const { sim } = dom();
    app.wennSim.montieren(sim);
    expect(zahlVon(sim.previousElementSibling.innerHTML)).toBe("0");
  });
  it("stadtZeilen : Lohn jamais, un nom chiffré n'est pas écrit", () => {
    expect(stadtZeilen([{ versuch: { element: "prof.lohn", name: "x" }, eintraege: [{}] }, { versuch: { element: "bf.3", name: "Ziel Bahnhof 3" }, eintraege: [{ zeilen: [] }], nichtGemessen: [] }]))
      .toEqual({ "bf.3": "Probe: durchgespielt" });
    expect(stadtZeilen([{ versuch: { element: "prof.lnb", name: "Vertretung · LN-Management", elementName: "LN-Management" }, eintraege: [{ zeilen: [] }], nichtGemessen: [] }]))
      .toEqual({ "prof.lnb": "Probe: durchgespielt · Vertretung" });
  });
});

describe("⑥ la source", () => {
  it("aucun <select>, aucun px sauf 1px, aucun supabase, aucune écriture ; spaet.js : 7 lignes, ordre gardé", () => {
    for (const f of ["src/modules/planspiel1215/host/versucheWenn1222.js", "src/modules/planspiel1215/host/einstellen/versuchMelden1222.js"]) {
      const s = lies(f);
      expect(s).not.toMatch(/<select/i); expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);
      expect(s).not.toMatch(/supabase|fetch\(|\.rpc\(|localStorage|\.ja\(/);
    }
    const sp = lies("src/modules/planspiel1215/host/spaet.js");
    expect(sp.trimEnd().split("\n")).toHaveLength(7);
    expect(sp).toMatch(/const app = machbarkeitAnlegen\((?:ausfallAnlegen\()?versucheAnlegen\(wennSimAnlegen\(app0\)\)\)?\);/);   // AUSFALL-PROBEN 22.12 peut envelopper
    const st = lies("src/modules/planspiel1215/host/einstellen/steuerung.js");
    expect(st.match(/versuchMelden\(/g)).toHaveLength(1); expect(st).toContain("} versuchMelden(zeile, r, e);\n  return { ...r, geschrieben: false");
  });
  it("la fiche : Empfehlung: an", () => {
    expect(lies("docs/schalter/planspiel-konzept-versuche-wenn-1222.md")).toMatch(/Empfehlung: an/);
  });
});
