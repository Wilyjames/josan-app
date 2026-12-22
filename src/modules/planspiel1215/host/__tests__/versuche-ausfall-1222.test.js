// ============================================================
//  PLANSPIEL · « Jemand fällt aus » MIT DEINEN PROBEN (C2-PS-KONZEPT-T5, mission 2, 22.12.2026,
//  clé planspiel:konzept_versuche_ausfall_1222).
//   ① la clé : lue « an » (true) seulement ; AUS → ausfallAnlegen ne touche RIEN (wennSim.montieren le même, aucun module chargé) ;
//     T5 ou P1 absents → rien non plus ;
//   ② le calcul = EXACTEMENT celui de P1 (szenarienEcht/modell.js wocheLesen + ausfall), sur la semaine inventée du banc P1 ;
//   ③ AVANT → APRÈS : chaque brouillon qui agit sur la suite de l'Ausfall (Selbstständigkeit globale / Planung, Vertretung de
//     l'Einsatzleitung ou de la Teamleitung, Frist abwesenheit_tag / plan_bestaetigt) porte EXACTEMENT le avant → après du
//     lecteur O4 ; les autres sont dits « wirkt nicht » ; les Schichten et le Ersatz sont dits inchangés (le moteur n'a pas
//     ces réglages en entrée) — le résultat du moteur est le même avec ou sans brouillon ;
//   ④ le bloc se monte SOUS la simulation P1 et suit le choix de P1 (merk) ; refermer l'onglet le retire ;
//   ⑤ la source : aucun <select>, aucun px sauf 1px, aucun supabase, aucune écriture ; dates TT.MM.JJJJ ; fiche Empfehlung: an.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { echtStand } from "../../../v2/anschluss/__tests__/_echtWelt.js";
import * as M from "../../../v2/ansicht/szenarienEcht/modell.js";
import { AUSFALL_SCHALTER, ausfallAn, ausfallAnlegen, ausfallMitProben, ausfallHtml, GLEICH } from "../versucheAusfall1222.js";
import { rechnen } from "../versucheAusfallRechnen1222.js";
import { versucheLesen } from "../versucheWenn1222.js";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const H = "2026-12-15";
const Q = () => ({ regler: { matrix: [{ profil: "einsatzleiter", vertretung: "teamleiter", abwesend: false }, { profil: "lnb", vertretung: "projektmanager", abwesend: false }],
  fristen: [{ art: "objektiv", element: "abwesenheit_tag", portee: "firma", wert: 2, einheit: "werktage", aktiv: true }] } });
const V = [
  { art: "selbst", eingabe: { stufe: 3 }, key: "selbst.global", name: "Wie selbstständig", element: "org.haende" },
  { art: "vertretung", eingabe: { profil: "einsatzleiter", vertretung: "chefin" }, key: "profil.einsatzleiter.vertretung", name: "Vertretung", element: "prof.einsatzleiter" },
  { art: "fristen", eingabe: { art: "objektiv", element: "abwesenheit_tag", portee: "firma", wert: 1, einheit: "werktage" }, key: "frist.objektiv.abwesenheit_tag", name: "Frist", element: "org.uhr" },
  { art: "vertretung", eingabe: { profil: "lnb", vertretung: "keine" }, key: "profil.lnb.vertretung", name: "Vertretung LN", element: "prof.lnb" },
  { art: "selbst", eingabe: { stufe: 2, bereich: "geld" }, key: "selbst.bereich.geld", name: "Wie selbstständig · Geld", element: "org.haende" },
];
const gruppen = () => versucheLesen(V, Q(), { profil: "chefin", heute: H });
const getroffen = () => {   // une personne de la semaine inventée dont l'absence touche au moins une Schicht
  const w = M.wocheLesen(echtStand(), { heute: H, profil: "chefin" });
  for (const p of M.personenDerWoche(w)) { const r = M.ausfall(w, p.schluessel); if (r && !r.fehler && r.zeilen.length) return { p, r }; }
  return null;
};

describe("① la clé", () => {
  it("lue « an » (true) seulement ; toute erreur : AUS", () => {
    expect(AUSFALL_SCHALTER).toBe("planspiel:konzept_versuche_ausfall_1222");
    for (const w of [false, undefined, "an", 1]) expect(ausfallAn((k) => (k === AUSFALL_SCHALTER ? w : false))).toBe(false);
    expect(ausfallAn(() => { throw new Error("x"); })).toBe(false);
    expect(ausfallAn((k) => k === AUSFALL_SCHALTER)).toBe(true);
  });
  it("AUS, ou T5 / P1 absents : rien n'est enveloppé, aucun module chargé", () => {
    let geladen = 0; const laden = () => { geladen += 1; return Promise.resolve({}); };
    const mk = (mitT5, mitP1) => { const app = {}; const ws = { merk: {}, montieren: () => "p1" };
      if (mitP1) Object.defineProperty(app, "wennSim", { enumerable: false, configurable: true, value: ws });
      if (mitT5) Object.defineProperty(app, "versucheWenn", { enumerable: false, configurable: true, value: { gruppen: () => [] } });
      return { app, ws, m: ws.montieren }; };
    for (const [an, t5, p1] of [[false, true, true], [true, false, true], [true, true, false]]) {
      const { app, ws, m } = mk(t5, p1); const vorher = Object.getOwnPropertyDescriptors(app);
      expect(ausfallAnlegen(app, { an: () => an, laden })).toBe(app);
      expect(Object.getOwnPropertyDescriptors(app)).toEqual(vorher); expect(ws.montieren).toBe(m);
    }
    expect(geladen).toBe(0);
  });
});

describe("② ③ le calcul de P1, avec les brouillons", () => {
  it("rechnen() = ausfall() de P1, ligne pour ligne", () => {
    const t = getroffen(); expect(t, "monde de banc : une personne touche une Schicht").not.toBe(null);
    expect(rechnen(t.p.schluessel, { stand: echtStand(), heute: H, profil: "chefin" })).toEqual(t.r);
    expect(rechnen(t.p.schluessel, { stand: null, heute: H })).toBe(null);   // sans semaine lue : rien (P1 dit « nicht gelesen »)
  });
  it("AVANT → APRÈS = celui d'O4 pour chaque brouillon qui agit ; le reste « wirkt nicht » ; Schichten et Ersatz inchangés", () => {
    const { r } = getroffen(); const G = gruppen();
    const m = ausfallMitProben(r, G);
    expect(m.zeilen.map((z) => z.art)).toEqual(["selbst", "vertretung", "fristen"]);
    const o4 = (i) => G[i].eintraege[0].zeilen[0];
    expect(m.zeilen[0]).toMatchObject({ vorher: o4(0).vorher, nachher: o4(0).nachher });
    expect(m.zeilen[1]).toMatchObject({ vorher: o4(1).vorher, nachher: o4(1).nachher });
    expect(m.zeilen[1].titel).toBe("Wer die Meldung bekommt, wenn Einsatzleitung fehlt");
    expect(m.zeilen[2]).toMatchObject({ vorher: String(o4(2).vorher), nachher: String(o4(2).nachher) });
    expect(m.zeilen[2].vorher).not.toBe(m.zeilen[2].nachher);
    expect(m.ohneWirkung).toEqual(["Vertretung LN", "Wie selbstständig · Geld"]);
    expect(m.gleich).toBe(GLEICH);
    const offen = r.zeilen.filter((x) => !x.ersatz).length;
    expect(m.kopf).toContain(`trifft ${r.zeilen.length === 1 ? "1 Schicht" : `${r.zeilen.length} Schichten`}`);
    if (offen) expect(m.kopf).toContain(`davon ${offen} ohne Ersatz`);
    // le moteur n'a pas ces réglages en entrée : son résultat ne dépend pas des brouillons
    const w = M.wocheLesen(echtStand(), { heute: H, profil: "chefin" });
    expect(M.ausfall(w, getroffen().p.schluessel)).toEqual(r);
  });
  it("pas de résultat, erreur, aucun brouillon : rien ; sans lecture O4 : « nicht gelesen », jamais 0", () => {
    const { r } = getroffen();
    expect(ausfallMitProben(null, gruppen())).toBe(null);
    expect(ausfallMitProben({ fehler: "x", zeilen: [] }, gruppen())).toBe(null);
    expect(ausfallMitProben(r, [])).toBe(null);
    const ohne = ausfallMitProben(r, versucheLesen([V[0]], null));
    expect(ohne.zeilen[0]).toMatchObject({ vorher: "nicht gelesen", nachher: "nicht gelesen" });
    expect(ausfallHtml(ohne)).not.toMatch(/>0</);
  });
  it("le HTML : avant barré → après en gras, aucun <select>, aucun id technique", () => {
    const { r } = getroffen(); const h = ausfallHtml(ausfallMitProben(r, gruppen()));
    expect(h).toContain('data-planspiel-ausfall-proben=""'); expect(h).toContain('data-anzahl="3"');
    expect((h.match(/<s>/g) || []).length).toBe(3); expect(h).toContain("Wirkt nicht auf diesen Ausfall: Vertretung LN · Wie selbstständig · Geld.");
    expect(h).not.toMatch(/<select|engagementId|ressourceId|\be0[1-6]\b/);
  });
});

describe("④ le montage sous P1", () => {
  class El {
    constructor(doc) { this.ownerDocument = doc; this.attr = {}; this.kinder = []; this.parentNode = null; this.innerHTML = ""; this.h = []; }
    setAttribute(k, v) { this.attr[k] = String(v); } hasAttribute(k) { return k in this.attr; }
    addEventListener(t, f) { this.h.push(f); } removeEventListener(t, f) { this.h = this.h.filter((x) => x !== f); }
    insertBefore(n, ref) { n.parentNode = this; const i = ref ? this.kinder.indexOf(ref) : -1; this.kinder.splice(i < 0 ? this.kinder.length : i, 0, n); return n; }
    remove() { if (this.parentNode) { this.parentNode.kinder = this.parentNode.kinder.filter((x) => x !== this); this.parentNode = null; } }
    get nextSibling() { const p = this.parentNode; if (!p) return null; return p.kinder[p.kinder.indexOf(this) + 1] || null; }
    get nextElementSibling() { return this.nextSibling; }
    get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === this.ownerDocument.body; }
  }
  const warte = () => new Promise((f) => setTimeout(f, 5));
  beforeEach(() => { globalThis.window = {}; });
  it("le bloc suit le choix de P1 ; refermer le retire ; P1 appelé tel quel", async () => {
    const t = getroffen();
    const doc = {}; doc.createElement = () => new El(doc); doc.body = new El(doc); const blatt = doc.body.insertBefore(new El(doc)); const sim = blatt.insertBefore(new El(doc));
    const p1 = []; const ws = { merk: { art: null, wahl: null }, montieren(el) { p1.push(el); } };
    const app = { _heute: H, _profil: "chefin" };
    Object.defineProperty(app, "wennSim", { enumerable: false, configurable: true, value: ws });
    Object.defineProperty(app, "versucheWenn", { enumerable: false, configurable: true, value: { gruppen } });
    const laden = () => Promise.resolve({ rechnen: (s, o) => rechnen(s, { ...o, stand: echtStand() }), abonnieren: () => () => {} });
    ausfallAnlegen(app, { an: () => true, laden });
    expect(Object.keys(app)).toEqual(["_heute", "_profil"]);
    app.wennSim.montieren(sim); await warte();
    expect(p1).toEqual([sim]);
    const box = sim.nextSibling; expect(box.hasAttribute("data-ausfall-box")).toBe(true);
    expect(box.innerHTML).toBe("");   // rien choisi dans P1 : rien
    ws.merk.art = "person"; ws.merk.wahl = t.p.schluessel; sim.h.forEach((f) => f()); await warte();
    expect(box.innerHTML).toContain('data-anzahl="3"'); expect(box.innerHTML).toContain(GLEICH.replace(/„|“/g, (c) => c));
    ws.merk.art = "fahrzeug"; ws.merk.wahl = "F1"; sim.h.forEach((f) => f()); await warte();
    expect(box.innerHTML).toBe("");   // « Ein Fahrzeug fällt weg » : pas de ce bloc
    app.wennSim.montieren(null); await warte();
    expect(p1.at(-1)).toBe(null); expect(blatt.kinder.some((k) => k.hasAttribute("data-ausfall-box"))).toBe(false);
  });
});

describe("⑤ la source", () => {
  it("aucun <select>, aucun px sauf 1px, aucun supabase, aucune écriture ; spaet.js 7 lignes", () => {
    for (const f of ["src/modules/planspiel1215/host/versucheAusfall1222.js", "src/modules/planspiel1215/host/versucheAusfallRechnen1222.js"]) {
      const s = lies(f);
      expect(s).not.toMatch(/<select/i); expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);
      expect(s).not.toMatch(/supabase|fetch\(|\.rpc\(|localStorage/);
    }
    expect(lies("src/modules/planspiel1215/host/versucheAusfall1222.js")).not.toMatch(/from "\.\.\/\.\.\/v2\//);   // la V2 : seulement par import()
    const sp = lies("src/modules/planspiel1215/host/spaet.js");
    expect(sp.trimEnd().split("\n")).toHaveLength(7);
    expect(sp).toContain("const app = machbarkeitAnlegen(ausfallAnlegen(versucheAnlegen(wennSimAnlegen(app0))));");
  });
  it("la fiche : Empfehlung: an", () => {
    expect(lies("docs/schalter/planspiel-konzept-versuche-ausfall-1222.md")).toMatch(/Empfehlung: an/);
  });
});
