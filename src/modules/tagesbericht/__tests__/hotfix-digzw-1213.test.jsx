// ============================================================
//  Z1 · HOTFIX 4 (13.12.2026) — « Digitaler Zwilling » ULTRA PREMIUM (clé zwilling:digzw_premium_1213, AUS par défaut).
//   ① AUS (absente, autre valeur, carte illisible) : aucun nœud premium, la barre de période à sa place d'hier, sur les
//      10 onglets ; le rendu ne dépend pas de la clé tant qu'elle n'est pas « an » ;
//   ② AN : chaque onglet porte le panneau premium ; la Lage de l'Übersicht, du Kalender, des Berichte, des Einstellungen
//      est rendue dès le premier rendu ; la barre de période passe SOUS la Lage ;
//   ③ « nicht gemessen » n'est jamais 0 : une tuile sans valeur dit « — · nicht gemessen » ;
//   ④ les Lagen (fonctions pures) sur des chiffres réalistes : titres, statuts par forme, action principale ;
//   ⑤ chaque action principale appelle le bon geste ; « aller à » ne vise jamais la Lage elle-même.
//  Le dépôt n'a pas de rendu à réconciliation (ni jsdom) : SSR + fonctions pures ici ; le navigateur (effets, clics,
//  390/1440, clair/sombre) dans hotfix-digzw-1213-browser.test.js. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const Z = vi.hoisted(() => ({ karte: {}, kaputt: false }));
vi.mock("../../../lib/schalterKarte.js", async (original) => ({ ...(await original()),
  schalterAn: (k) => { if (Z.kaputt && k === "zwilling:digzw_premium_1213") throw new Error("carte illisible"); return Z.karte[k] === "an"; } }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ enteteVueAn: () => false, useModulBandMelden: () => {} }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));

import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import { ZwLage, ZwZahl, ZwStatus } from "../../zwillingRegler/premium/Lage.jsx";
import { STAND, tonVon, ZAHLEN_MAX } from "../../zwillingRegler/premium/ton.js";
import { DIGZW_PREMIUM_SCHALTER, digzwPremiumAn } from "../../zwillingRegler/premium/schalter.js";
import { uebersichtLage, kalenderLage, berichteLage, standLage, auftraegeLage, vertretungLage, zieleLage, lernenLage, stammLage, ablaufLage, zuAnker } from "../digzwLage.js";

const HEUTE = "2026-12-10";
const ZWILLING = { "tagesbericht:modul": "an", "tagesbericht:design": "an", "tagesbericht:erinnerung": "an", "tagesbericht:auftrag": "an",
  "tagesbericht:lernen": "an", "tagesbericht:vertretung": "an", "tagesbericht:dialog": "an", "tagesbericht:ziele": "an",
  "tagesbericht:zielgespraech": "an", "tagesbericht:ablauf": "an", "tagesbericht:fristen": "an", "tagesbericht:signale": "an",
  "tagesbericht:ungedeckt": "an", "tagesbericht:uebergabe": "an", "ui:ressort_zwilling_1205": "an" };
const REITER = ["cockpit", "kalender", "lesen", "stand", "ablauf", "auftraege", "vertretung", "ziele", "vorschlaege", "stamm"];
const rendern = (start) => renderToStaticMarkup(createElement(TagesberichteTeam, { heute: HEUTE, start }));

beforeEach(() => { Z.karte = { ...ZWILLING }; Z.kaputt = false; });

describe("HF4 digzw · ① clé AUS = l'écran d'hier", () => {
  it("la clé : nom, AUS par défaut, carte illisible → AUS", () => {
    expect(DIGZW_PREMIUM_SCHALTER).toBe("zwilling:digzw_premium_1213");
    expect(digzwPremiumAn()).toBe(false);
    Z.karte[DIGZW_PREMIUM_SCHALTER] = "ja";
    expect(digzwPremiumAn()).toBe(false);
    Z.kaputt = true;
    expect(digzwPremiumAn()).toBe(false);
  });
  it.each(REITER)("onglet %s : aucun nœud premium, même rendu absente / « ja » / illisible", (r) => {
    const aus = rendern(r);
    expect(aus).not.toContain("data-zw-lage");
    expect(aus).not.toContain('data-digzw="premium"');
    expect(aus).toContain(`data-panel="${r}"`);
    Z.karte[DIGZW_PREMIUM_SCHALTER] = "ja";
    expect(rendern(r)).toBe(aus);
    Z.kaputt = true; Z.karte[DIGZW_PREMIUM_SCHALTER] = "an";
    expect(rendern(r)).toBe(aus);
  });
  it("la barre de période reste AVANT le panneau (Cockpit, Kalender, Lesen)", () => {
    for (const r of ["cockpit", "kalender", "lesen"]) {
      const t = rendern(r);
      expect(t.indexOf('aria-label="Zeitraum"')).toBeGreaterThan(-1);
      expect(t.indexOf('aria-label="Zeitraum"')).toBeLessThan(t.indexOf('role="tabpanel"'));
    }
  });
});

describe("HF4 digzw · ② clé AN", () => {
  beforeEach(() => { Z.karte[DIGZW_PREMIUM_SCHALTER] = "an"; });
  it.each(REITER)("onglet %s : le panneau premium, un seul tabpanel", (r) => {
    const t = rendern(r);
    expect(t).toContain(`data-panel="${r}" data-digzw="premium"`);
    expect(t.match(/role="tabpanel"/g)).toHaveLength(1);
  });
  it("Übersicht, Kalender, Berichte, Einstellungen : la Lage dès le premier rendu, la période SOUS la Lage", () => {
    for (const [r, anker] of [["cockpit", "digzw.lage.uebersicht"], ["kalender", "digzw.lage.kalender"], ["lesen", "digzw.lage.berichte"]]) {
      const t = rendern(r);
      expect(t).toContain(`data-anker="${anker}"`);
      expect(t.indexOf("data-zw-lage")).toBeLessThan(t.indexOf('aria-label="Zeitraum"'));
    }
    // Einstellungen : le Stamm n'est pas encore lu → rien (jamais une Lage à zéro)
    expect(rendern("stamm")).not.toContain("digzw.lage.stamm");
  });
  it("Übersicht sans lecture : les chiffres non lus disent « nicht gemessen », aucun « 0 » inventé", () => {
    const t = rendern("cockpit");
    const lage = t.slice(t.indexOf("data-zw-lage"), t.indexOf("</section>", t.indexOf("data-zw-lage")));
    expect(lage).toContain("nicht gemessen");
    expect(lage).not.toMatch(/<b>0<\/b>/);
    expect(lage).toContain('data-stand="ungemessen"');
  });
});

describe("HF4 digzw · ③ le langage commun", () => {
  const html = (el) => renderToStaticMarkup(el);
  it("ZwZahl : null / undefined / gemessen:false → « — · nicht gemessen » ; 0 mesuré reste 0", () => {
    for (const p of [{ wert: null }, { wert: undefined }, { wert: 5, gemessen: false }]) {
      const t = html(createElement("ul", null, createElement(ZwZahl, { label: "offene Tage", ...p })));
      expect(t).toContain("<b>nicht gemessen</b>");
      expect(t).toContain('data-ton="ungemessen"');
    }
    const null0 = html(createElement("ul", null, createElement(ZwZahl, { label: "offene Tage", wert: "0", ton: "ok" })));
    expect(null0).toContain("<b>0</b>");
    expect(null0).toContain('data-ton="ok"');
  });
  it("ZwStatus : la forme dit le ton sans la couleur", () => {
    // le kit commun de D1 (ZpStatus) : une forme SVG par état — carré (gefahr), triangle (warn), disque (ok), pointillés
    expect(html(createElement(ZwStatus, { ton: "rot", text: "Handeln" }))).toContain('data-stand="gefahr"');
    expect(html(createElement(ZwStatus, { ton: "rot", text: "Handeln" }))).toContain("<rect");
    expect(html(createElement(ZwStatus, { ton: "orange", text: "x" }))).toContain('data-stand="warn"');
    expect(html(createElement(ZwStatus, { ton: "ok", text: "x" }))).toContain('data-stand="ok"');
    expect(html(createElement(ZwStatus, { ton: "inconnu", text: "x" }))).toContain('data-stand="ungemessen"');
    expect(Object.keys(STAND)).toEqual(["ok", "orange", "rot", "info", "grau"]);
  });
  it("ZwLage : le cadre commun <Zp> de D1, 4 chiffres au plus, une action principale", () => {
    const zahlen = Array.from({ length: 6 }, (_, i) => ({ key: "k" + i, label: "L" + i, wert: String(i + 1) }));
    const t = html(createElement(ZwLage, { titel: "T", zahlen, haupt: { label: "Los", onClick: () => {} } }));
    expect(t).toContain('class="zp"');
    expect(t).toContain('data-zw-lage=""');
    expect(t.match(/class="zp-zahl"/g)).toHaveLength(ZAHLEN_MAX);
    expect(t.match(/data-art="prim"/g)).toHaveLength(1);
  });
  it("tonVon", () => {
    expect(tonVon(null)).toBe(null);
    expect(tonVon(0)).toBe("ok");
    expect(tonVon(2)).toBe("orange");
    expect(tonVon(2, { schwer: true })).toBe("rot");
  });
  it("aucune <select>, aucun type=date dans les fichiers neufs", async () => {
    const fs = await import("node:fs");
    for (const f of ["src/modules/zwillingRegler/premium/Lage.jsx", "src/modules/tagesbericht/components/DigZwLage.jsx", "src/modules/tagesbericht/digzwLage.js"]) {
      const s = fs.readFileSync(f, "utf8");
      expect(s).not.toMatch(/<select|type="date"/);
    }
  });
});

describe("HF4 digzw · ④ les Lagen sur des chiffres réalistes (démo du 10.12.2026)", () => {
  const heute4 = [
    { profil_id: "a", name: "Anna Arndt", abgegeben: true }, { profil_id: "b", name: "Ben Bauer", abgegeben: true },
    { profil_id: "c", name: "Carla Conrad", abgegeben: true }, { profil_id: "d", name: "David Dietz", abgegeben: false }];
  const gesamt = { erfasst: 26, soll: 32, offen: 6, quote: 26 / 32, stunden: 142.5, ohneZeit: 4 };
  it("Übersicht : 3 von 4, Quote 81 %, 6 offene Tage, action « Nächsten Bericht lesen »", () => {
    const l = uebersichtLage({ heute: heute4, gesehen: new Set(["a"]), gesamt, periode: "Dez 2026", ungedeckt: { heute: 0, woche: 0 }, fristen: 2 }, { lesen: vi.fn(), stand: vi.fn() });
    expect(l.titel).toBe("3 von 4 Berichten von heute sind da");
    expect(l.status.ton).toBe("orange");
    expect(l.zahlen.map((z) => z.wert)).toEqual(["3 / 4", "81 %", "6", "0"]);
    expect(l.haupt.label).toBe("Nächsten Bericht lesen · Ben Bauer");
    expect(l.satz).toContain("2 Fristen diese Woche.");
  });
  it("Übersicht : une Funktion ungedeckt → ■ rouge, « Vertretung regeln » avant tout", () => {
    const g = { vertretung: vi.fn(), lesen: vi.fn() };
    const l = uebersichtLage({ heute: heute4, gesehen: new Set(), gesamt, ungedeckt: { heute: 1, woche: 2 } }, g);
    expect(l.status.ton).toBe("rot");
    expect(l.titel).toBe("1 Funktion ist heute ungedeckt");
    l.haupt.onClick();
    expect(g.vertretung).toHaveBeenCalledTimes(1);
  });
  it("Übersicht : rien de lu → ○ et « nicht gemessen » (jamais 0)", () => {
    const l = uebersichtLage({ heute: [], gesehen: new Set(), gesamt: null, ungedeckt: null, fristen: null }, {});
    expect(l.status.ton).toBe("grau");
    expect(l.zahlen.every((z) => z.wert === null)).toBe(true);
  });
  it("Kalender", () => {
    const g = { stand: vi.fn() };
    const l = kalenderLage({ gesamt, personen: 4, periode: "Dez 2026" }, g);
    expect(l.titel).toBe("81 % der Soll-Tage erfasst");
    expect(l.satz).toBe("26 von 32 Soll-Tagen bis heute · 4 Personen");
    l.haupt.onClick(); expect(g.stand).toHaveBeenCalled();
    expect(kalenderLage({ gesamt: null, personen: 0, periode: "x" }).zahlen.every((z) => z.wert === null)).toBe(true);
  });
  it("Berichte : l'ordre de lecture, « Lesen · <Name> » ouvre le premier non lu", () => {
    const g = { lesen: vi.fn() };
    const l = berichteLage({ heute: heute4, gesehen: new Set(["a"]), personen: 4 }, g);
    expect(l.titel).toBe("2 Berichte warten auf dich");
    l.haupt.onClick(); expect(g.lesen).toHaveBeenCalledWith("b");
  });
  it("Offene Berichte : la liste de l'écran", () => {
    const l = standLage({ verzug: [{ name: "David Dietz", offen: ["2026-12-08", "2026-12-09"] }, { name: "Anna Arndt", offen: ["2026-12-07"], heute_erinnert: true }],
      aktuell: [{}, {}], zeitraum: "Diese Woche" });
    expect(l.titel).toBe("2 Personen sind nicht auf dem Laufenden");
    expect(l.zahlen.map((z) => z.wert)).toEqual(["2", "3", "2", "1"]);
    expect(l.haupt.label).toBe("David Dietz erinnern");
    expect(standLage(null)).toBe(null);
    expect(standLage({ fehler: "Nicht geladen" })).toEqual({ fehler: "Nicht geladen" });
    expect(standLage({ verzug: [], aktuell: [{}], zeitraum: "x" }).status.ton).toBe("ok");
  });
  it("Aufträge, Vertretung, Ziele, Lernen, Einstellungen, Abläufe", () => {
    const a = auftraegeLage({ liste: [{ zustand: "ueberfaellig" }, { zustand: "offen" }, { zustand: "uebernommen" }] });
    expect(a.titel).toBe("1 Auftrag ist überfällig"); expect(a.status.ton).toBe("rot");
    expect(auftraegeLage({ liste: [] }).titel).toBe("Noch kein Auftrag an eine Funktion");
    const v = vertretungLage({ heute: HEUTE, zeitraum: "Mo 07.12. – Fr 18.12.", daten: { hinweise: [{ art: "ohne_ende" }], tage: [HEUTE, "2026-12-11"],
      funktionen: [{ zellen: { "2026-12-11": { art: "vertreten" } } }, { zellen: {} }, { zellen: {} }] } });
    expect(v.titel).toBe("Jede Funktion ist gedeckt"); expect(v.status.ton).toBe("orange");
    expect(v.zahlen.map((z) => z.wert)).toEqual(["0", "1", "1"]);
    const z = zieleLage({ quartal: "Q4 2026", funktionsziele: [{ funktion_id: "f1" }], funktionen: [{ id: "f1" }, { id: "f2" }], entwicklung: [{}] });
    expect(z.titel).toBe("1 Funktion hat noch kein Ziel");
    expect(lernenLage({ vorschlaege: [], darf: true }).titel).toBe("Nichts wiederholt sich gerade");
    expect(lernenLage({ vorschlaege: [{}, {}], darf: true }).titel).toBe("2 Vorschläge warten auf deine Entscheidung");
    const s = stammLage({ funktionen: [{ id: "f1" }, { id: "f2" }], themen: [{}, {}, {}], zuordnungen: [{ funktion_id: "f1", profil_id: "a" }] }, HEUTE);
    expect(s.titel).toBe("1 Funktion hat heute keinen Inhaber"); expect(s.zahlen.map((x) => x.wert)).toEqual(["2", "3", "1", "1"]);
    expect(ablaufLage({ modelle: [{ id: "m" }], laufend: [{}, {}] }).titel).toBe("2 Abläufe laufen");
    expect(ablaufLage({ demo: true }).status.ton).toBe("grau");
    expect(ablaufLage({ modelle: null, laufend: [] }).zahlen).toEqual([]);
  });
});

describe("HF4 digzw · ⑤ « aller à » ne vise jamais la Lage", () => {
  it("le premier élément hors Lage, non désactivé, reçoit le focus", () => {
    const fokus = [];
    const el = (name, inLage, disabled = false) => ({ name, disabled, closest: (s) => (s === "[data-zw-lage]" && inLage ? {} : null),
      scrollIntoView: () => {}, focus: () => fokus.push(name) });
    const alt = globalThis.document;
    globalThis.document = { querySelectorAll: () => [el("haupt", true), el("aus", false, true), el("ziel", false)] };
    try { expect(zuAnker("button")).toBe(true); } finally { globalThis.document = alt; }
    expect(fokus).toEqual(["ziel"]);
    globalThis.document = { querySelectorAll: () => [] };
    try { expect(zuAnker("button")).toBe(false); } finally { globalThis.document = alt; }
  });
});
