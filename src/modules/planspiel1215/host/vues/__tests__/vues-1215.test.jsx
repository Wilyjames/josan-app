// ============================================================
//  PLANSPIEL 1215 · O6 VUES — les deux vues, clé AN (données INVENTÉES, lecteurs factices du contrat).
//   ① filtres purs : Ausnahmen (rouge d'abord, par heures ; sans geste = compté, pas montré), Stellschrauben (droits, Lohn)
//   ② lecteurs : interface { stand, eintraege, nichtGemessen } ; un vrai lecteur remplace son factice ; un lecteur qui jette
//   ③ rendu : Leitstand « Planspiel · Ausnahmen », Regler onglet « Planspiel » ; sans droit : bouton gris + raison
//   ④ règles de la maison : pas de <select>, pas de champ date, pas de px sauf 1px, pas de #000, « Std. » jamais « h »
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
// 15.12 (H1) : PlanspielVues.jsx est une porte paresseuse (React.lazy → host/spaet.js) ; un rendu statique n'en montrerait que
//  le fallback. Ici, les écrans Leitstand / Regler reçoivent l'implémentation directement ; la porte a son propre banc (fin du fichier).
vi.mock("../PlanspielVues.jsx", async () => await import("../VuesInnen.jsx"));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync } from "node:fs";
import { ausnahmenFiltern, stellschraubenFiltern, regelnDarf, wertText } from "../filter.js";
import { vuesLesen, leserWaehlen, hostWaehlen, LESER_FAKTISCH, lesenRegelkreisFaktisch } from "../leser.js";
import { buehneWaehlen } from "../stadt.js";
import { vuesAn, VUES_SCHALTER } from "../schalter.js";

const KEY = "concept:planspiel_1215";
const PROD = JSON.parse(readFileSync(new URL("../../../../../__tests__/chiffres-ressourcen-1215/fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const REGLER = (darf) => ({ ziele: [], matrix: [], szenarien: [], verlauf: [], darf_regeln: darf, darf_autonomie: darf, tag: "2026-12-15",
  fristen: [{ art: "schritt", element: "m1#1", titel: "Prüfen (erfunden)", wert: 2, portee: "firma", aktiv: true }, { art: "schritt", element: "m1#2", wert: 5, portee: "profil", aktiv: true }, { art: "schritt", element: "m1#3", wert: 1, aktiv: false }] });
const LESEN = {
  ablaeufe: { stand: "test", eintraege: [
    { id: "a1", titel: "Ablauf Eins", zustand: "verspaetet", grund: "in Verzug", stunden: 3, geste: "abl" },
    { id: "a2", titel: "Ablauf Zwei", zustand: "blockiert", grund: "kein Träger", stunden: 1, geste: "abl" },
    { id: "a3", titel: "Ablauf Drei", zustand: "gruen", geste: "abl" },
    { id: "a4", titel: "Ablauf Vier", zustand: "orange", stunden: 8 },
  ], nichtGemessen: [] },
  signale: { stand: "test", eintraege: [{ id: "s1", titel: "Signal Eins", offen: true, stunden: 5, geste: "sig" }], nichtGemessen: ["ereignisse"] },
};

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../../data/backendFlag.js"); F._readFromFuerBank(karte);
  const S = await import("../../../../../lib/schalterKarte.js"); S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const regeln = (html) => {
  expect(html).not.toMatch(/<select|type="date"|type="time"/);
  expect(html.replace(/\b1px\b/g, "")).not.toMatch(/\d(\.\d+)?px/);
  expect(html).not.toMatch(/#000\b|#000000/);
  expect(html).not.toMatch(/\d h\b/);
};

describe("① filtres purs", () => {
  it("Ausnahmen : rouge d'abord, puis par heures ; le vert dehors ; sans geste compté, pas montré", () => {
    const a = ausnahmenFiltern(LESEN);
    expect(a.zeigen.map((x) => x.id)).toEqual(["a2", "s1", "a1"]);
    expect(a.zeigen[0].ton).toBe("rot");
    expect(a.ohneGeste).toBe(1);
    expect(a.nichtGemessen).toEqual([{ quelle: "Signale", was: "ereignisse" }]);
  });
  it("Ausnahmen : rien lu = pas « gelesen », jamais une liste inventée", () => {
    const a = ausnahmenFiltern(vuesLesen({}, { profil: "chefin", heute: "2026-12-15" }, LESER_FAKTISCH));
    expect(a.zeigen).toEqual([]); expect(a.gelesen).toBe(false); expect(a.nichtGemessen.length).toBeGreaterThan(0);
  });
  it("droits : Leitung ET serveur ; le serveur gagne", () => {
    expect(regelnDarf("chefin", true).darf).toBe(true);
    expect(regelnDarf("master", true).darf).toBe(true);
    expect(regelnDarf("chefin", false).darf).toBe(false);
    expect(regelnDarf("lohn", true)).toEqual({ darf: false, grund: expect.stringContaining("Nur Geschäftsführung und Administrator") });
  });
  it("Stellschrauben : la Frist du Betrieb seulement ; Lohn jamais réglable ; sans geste : gris", () => {
    const l = vuesLesen({ regler: REGLER(true) }, { profil: "chefin", heute: "2026-12-15" }, LESER_FAKTISCH);
    const s = stellschraubenFiltern(l, { profil: "chefin", serverDarf: true });
    expect(s.schrauben.map((x) => x.id)).toEqual(["frist.schritt.m1#1"]);
    expect(s.schrauben[0]).toMatchObject({ wert: 2, einheit: "Werktage", geste: "fristen", darf: true });
    const lohn = stellschraubenFiltern({ o: { eintraege: [{ art: "soll", id: "soll.glied.6", geste: "ziele" }, { art: "soll", id: "soll.x", titel: "X" }] } }, { profil: "chefin", serverDarf: true });
    expect(lohn.schrauben[0]).toMatchObject({ darf: false, grund: "Lohn: sichtbar, nie einstellbar." });
    expect(lohn.schrauben[1]).toMatchObject({ darf: false, wert: null });
  });
  it("valeurs : « nicht gemessen » jamais 0 ; « Std. » jamais « h »", () => {
    expect(wertText(null, "Std.")).toBe("nicht gemessen");
    expect(wertText(0, "Std.")).toBe("0 Std.");
    expect(wertText(2.25, "h")).toBe("2,3 Std.");
  });
});

describe("② lecteurs", () => {
  it("chaque factice respecte l'interface", () => {
    for (const f of Object.values(LESER_FAKTISCH)) {
      const x = f({}, { profil: "chefin", heute: "2026-12-15" });
      expect(Array.isArray(x.eintraege)).toBe(true); expect(Array.isArray(x.nichtGemessen)).toBe(true); expect(typeof x.stand).toBe("string");
    }
    expect(lesenRegelkreisFaktisch({ regler: { fehler: "x" } }).nichtGemessen).toContain("fristen");
  });
  it("un vrai lecteur remplace son factice ; un lecteur qui jette = « nicht gemessen »", () => {
    const echt = () => ({ stand: "echt", eintraege: [], nichtGemessen: [] });
    const L = leserWaehlen({ "../../lesen/signale.js": { lesenSignale: echt } });
    expect(L.signale).toBe(echt); expect(L.ablaeufe).toBe(LESER_FAKTISCH.ablaeufe);
    const aus = vuesLesen({}, {}, { ablaeufe: () => { throw new Error("x"); } });
    expect(aus.ablaeufe).toEqual({ stand: "fehler", eintraege: [], nichtGemessen: ["ablaeufe"] });
  });
  it("la ville de H1 est prise si elle existe, sinon rien", () => {
    const B = () => null;
    expect(buehneWaehlen({ "../PlanspielTor.jsx": { PlanspielBuehne: B } })).toBe(B);
    expect(buehneWaehlen({})).toBe(null);
  });
  it("avec l'hôte H1 : alleLesen donne à chaque lecteur sa forme ; sans : les factices", () => {
    const host = vi.fn(() => ({ regelkreis: { stand: "h", eintraege: [], nichtGemessen: [] } }));
    expect(vuesLesen({ regler: {} }, { profil: "chefin", heute: "2026-12-15" }, undefined, host).regelkreis.stand).toBe("h");
    expect(host).toHaveBeenCalledWith({ regler: {} }, { profil: "chefin", heute: "2026-12-15" });
    const ohne = vuesLesen({}, {}, undefined, null);   // sans hôte : les lecteurs (vrais si fusionnés, sinon factices), chacun au contrat
    expect(Object.keys(ohne).sort()).toEqual(["ablaeufe", "regelkreis", "signale", "wasWaere"]);
    for (const x of Object.values(ohne)) { expect(Array.isArray(x.eintraege)).toBe(true); expect(Array.isArray(x.nichtGemessen)).toBe(true); }
    expect(hostWaehlen({ "../leser.js": { alleLesen: host } })).toBe(host);
  });
  it("forme réelle O3/O1 : Stellschrauben par Bereich, valeurs en mots, Lohn gesperrt ; dran überfällig = rot", () => {
    const L = { regelkreis: { stand: "o3", nichtGemessen: [{ id: "rk.sigma", text: "Lücke der Kette: nicht gemessen", grund: "x" }], eintraege: [
      { id: "rk.soll.gesamt", bereich: "regelkreis", titel: "Ziel gesamt", wert: "90 %", darfEinstellen: true },
      { id: "rk.sigma", bereich: "regelkreis", titel: "Σ", wert: "nicht gemessen", gemessen: false },
      { id: "frist.schritt.m1#1", bereich: "fristen", titel: "Prüfen", wert: "2 Werktage", darfEinstellen: true },
      { id: "selbst.lohn", bereich: "selbst", titel: "Selbstständigkeit · Lohn", wert: "Stufe 1", darfEinstellen: false, gesperrt: true },
      { id: "esk.standard", bereich: "eskalation", titel: "Eskalation", wert: "3 Werktage", darfEinstellen: false },
    ] } };
    const s = stellschraubenFiltern(L, { profil: "chefin", serverDarf: true });
    expect(s.schrauben.map((x) => [x.id, x.geste, x.darf])).toEqual([["rk.soll.gesamt", "ziele", true], ["frist.schritt.m1#1", "fristen", true], ["selbst.lohn", "autonomie", false], ["esk.standard", "einstellen", false]]);
    expect(s.schrauben[2].grund).toBe("Lohn: sichtbar, nie einstellbar.");
    expect(s.schrauben[0].wert).toBe("90 %");
    expect(s.nichtGemessen).toEqual([{ quelle: "Regelkreis", was: "Lücke der Kette: nicht gemessen" }]);
    const a = ausnahmenFiltern({ ablaeufe: { stand: "o1", nichtGemessen: [], eintraege: [
      { art: "dran", ketteId: "k1", name: "Tankbeleg", nr: 2, schritt: "Prüfen", fristLage: "ueberfaellig" },
      { art: "dran", ketteId: "k2", name: "Urlaub", nr: 1, schritt: "Ansehen", fristLage: "heute" },
      { art: "dran", ketteId: "k3", name: "Neu", nr: 1, fristLage: "spaeter" } ] } });
    expect(a.zeigen.map((x) => [x.id, x.ton])).toEqual([["k1", "rot"], ["k2", "orange"]]);
    expect(a.zeigen[0].titel).toBe("Tankbeleg · Schritt 2: Prüfen");
  });
});

describe("③ rendu, clé AN", () => {
  it("la clé : AN seulement si « an »", () => {
    expect(VUES_SCHALTER).toBe(KEY);
    expect(vuesAn((k) => k === KEY)).toBe(true);
    expect(vuesAn(() => false)).toBe(false);
    expect(vuesAn(() => { throw new Error("x"); })).toBe(false);
  });
  it("Leitstand : « Planspiel · Ausnahmen » ; rien lu = nicht gemessen", async () => {
    await lade({ ...PROD, [KEY]: "an" });
    const { default: Leitstand } = await import("../../../../zwillingRegler/leitstand/Leitstand.jsx");
    const html = r(h(Leitstand, { faelle: [], heute: "2026-12-15", darf: true, drole: "chefin", lesen: async () => null }));
    expect(html).toContain("Digitaler Zwilling · Ausnahmen");
    expect(html).toContain("Noch nichts gelesen");
    regeln(html.slice(html.indexOf('data-anker="planspiel-1215.vues.ausnahmen"'), html.indexOf("</details>", html.indexOf('data-anker="planspiel-1215.vues.ausnahmen"'))));   // l'écran hôte garde son CSS d'hier
  });
  it("Vue Ausnahmen avec lecteurs : rangée, bouton Öffnen", async () => {
    const { PlanspielAusnahmen } = await import("../VuesInnen.jsx");
    const leser = { ablaeufe: () => LESEN.ablaeufe, signale: () => LESEN.signale };
    const html = r(h(PlanspielAusnahmen, { daten: {}, drole: "lohn", heute: "2026-12-15", onGehZu: () => {}, leser }));
    expect(html.indexOf("Ablauf Zwei")).toBeLessThan(html.indexOf("Signal Eins"));
    expect(html.indexOf("Signal Eins")).toBeLessThan(html.indexOf("Ablauf Eins"));
    expect(html).not.toContain("Ablauf Drei"); expect(html).not.toContain("Ablauf Vier");
    expect(html).toContain("5 Std."); expect(html).toContain("1 weitere Abweichung ohne Geste");
    regeln(html);
  });
  it("Regler : onglet « Planspiel » ; chefin + droit serveur : Einstellen actif ; lohn : gris + raison", async () => {
    await lade({ ...PROD, [KEY]: "an" });
    const { ReglerPanel } = await import("../../../../zwillingRegler/etape7/ReglerSeite.jsx");
    const panel = r(h(ReglerPanel, { porten: {}, start: REGLER(true), tabStart: "planspiel", seite: true }));
    expect(panel).toContain('data-tab="planspiel"');
    expect(panel).toContain("Digitaler Zwilling · Einstellen");
    regeln(panel.slice(panel.indexOf('data-anker="planspiel-1215.vues.einstellen"'), panel.indexOf("</section>", panel.indexOf('data-anker="planspiel-1215.vues.einstellen"'))));   // l'écran hôte garde son CSS d'hier
    const { PlanspielEinstellen } = await import("../VuesInnen.jsx");
    const gf = r(h(PlanspielEinstellen, { daten: REGLER(true), profil: "chefin", zuTab: () => {}, leser: LESER_FAKTISCH }));
    expect(gf).toContain("Prüfen (erfunden)"); expect(gf).toContain("2 Werktage");
    expect(gf).not.toMatch(/disabled=""[^>]*data-geste="planspiel-einstellen"/);
    const lohn = r(h(PlanspielEinstellen, { daten: REGLER(true), profil: "lohn", zuTab: () => {}, leser: LESER_FAKTISCH }));
    expect(lohn).toMatch(/disabled=""[^>]*data-geste="planspiel-einstellen"/);
    expect(lohn).toContain("Nur Geschäftsführung und Administrator stellen ein.");
    const ohneServer = r(h(PlanspielEinstellen, { daten: REGLER(false), profil: "chefin", zuTab: () => {}, leser: LESER_FAKTISCH }));
    expect(ohneServer).toContain("Der Server gibt dir dieses Recht gerade nicht.");
    regeln(gf + lohn + ohneServer);
  });
  it("Regler clé AUS : aucun onglet « Planspiel »", async () => {
    await lade(PROD);
    const { ReglerPanel } = await import("../../../../zwillingRegler/etape7/ReglerSeite.jsx");
    expect(r(h(ReglerPanel, { porten: {}, start: REGLER(true), seite: true }))).not.toContain('data-tab="planspiel"');
  });
});

// 15.12 (H1, intégration) : la porte importée par Leitstand.jsx / ReglerSeite.jsx ne tire que React ; le reste arrive par import().
describe("O6 · la porte des vues est légère", () => {
  // ROUGES 1218 : audit2 F2 (aucun React.lazy nu) → la porte passe par faul() ; FaulerBildschirm.jsx est déjà dans le morceau
  // d'entrée (App.jsx), il n'alourdit rien — la seule importation statique admise en plus de rien.
  it("PlanspielVues.jsx n'importe statiquement que faul() (FaulerBildschirm.jsx, déjà dans l'entrée)", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync(new URL("../PlanspielVues.jsx", import.meta.url), "utf8");
    expect([...src.matchAll(/^import .* from "([^"]+)";/gm)].map((m) => m[1])).toEqual(["../../../../lib/nachDerLage.js"]);
    expect(src).toContain('import { faul } from "../../../../components/FaulerBildschirm.jsx";');   // A5 26.12 : nachDerLage.js liegt auch im Einstieg (App.jsx) und importiert nur react
    expect(src).toContain('import("../spaet.js")');
  });
});
