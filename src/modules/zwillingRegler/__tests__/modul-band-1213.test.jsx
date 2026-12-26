// ============================================================
//  Z1 · ÉTAPE 5 (13.12.2026) — BANC « LE ZWILLING DANS CHAQUE MODULE » (clé zwilling:modul_band_1213).
//   ① AUS = hier : la bande ne rend RIEN (aucun nœud), sur chaque écran ; App.jsx ne gagne aucune ligne
//   ② la carte des modules : chaque clé est une vue réelle de l'app ; chaque vue de l'app a sa fiche
//   ③ tri par effet : heures connues d'abord, puis le rang de la file ; jamais une heure inventée
//   ④ « Warum? » : constat, cause, déclencheur, ligne du catalogue ; « nicht gemessen » le dit ; rien de technique
//   ⑤ fil de l'objet : Schicht ou Baustelle, jamais une personne ; écran de paie : ni objet, ni nombre, ni personne
//   ⑥ « Was wäre wenn? » : le simulateur existant, seulement s'il est au menu du profil
//   ⑦ le rendu : état, meilleure action, faits, Warum ; calme vrai ; aucun <select> ni champ date
//  Données INVENTÉES, aucune personne réelle.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});

import { MODUL_KARTE, modulFuer } from "../etape5/modulKarte.js";
import { nachEffekt, warumKette, fadenObjekt, simulatorFuer, bandStand, stundenImSpiel } from "../etape5/gesten.js";
import { REGEL_AUSLOESER } from "../etape5/regelAusloeser.js";
import { MODUL_BAND_SCHALTER } from "../etape5/schalter.js";
import ZwillingModulBand from "../etape5/ZwillingModulBand.jsx";
import { DROLE_LABEL, ansichtenVon } from "../../../lib/roles.js";
import { REGEL_ANKER } from "../anker.js";

const JETZT = "2026-12-13T08:00:00.000Z";
const fall = (id, x = {}) => ({ id, regel: "einweisung_fehlt", schwere: "orange", impakt: "sicherheit", text: "Einweisung fehlt",
  ursache: "Für die Schicht ist keine Einweisung eingetragen.", ziel: "plan", anker: "plan.x", anzahl: 1, beleg: {}, nichtGemessen: false, ...x });

beforeEach(() => { KARTE.an = new Set(); });

describe("① AUS = hier", () => {
  it("la bande ne rend rien, sur chaque écran de la carte", () => {
    for (const view of Object.keys(MODUL_KARTE)) expect(r(h(ZwillingModulBand, { view, drole: "chefin", faelle: [fall("a")] }))).toBe("");
  });
  it("App.jsx : deux ajouts sur des lignes existantes, rien d'autre", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app.split("ZwillingModulBand").length - 1).toBe(3);
    expect(app).toContain('<ZentraleBand view={view} nav={NAV} go={go}/><ZwillingModulBand view={view} drole={drole} welt={menueWelt} ansichten={allow} go={go}/>{SCHEINE_WO.includes(view)'); expect(app).toContain('go("dokumente"):null}/></NachDerLage></>}{view==="lage"&&');   // Z3 24.12 : la ligne des Scheine s'est mise entre les deux
  });
});

describe("② la carte des modules", () => {
  const alle = new Set(Object.keys(DROLE_LABEL).flatMap((d) => ansichtenVon(d)));
  const ZWILLING = ["mein_zwilling", "tagesbericht", "tagesberichte_team", "tagesbericht_stand"];
  it("chaque clé est une vue réelle (ou une vue du Zwilling injectée par le module Tagesbericht)", () => {
    for (const v of Object.keys(MODUL_KARTE)) expect(alle.has(v) || ZWILLING.includes(v), v).toBe(true);
  });
  it("chaque vue de l'app a sa fiche", () => {
    for (const v of alle) expect(modulFuer(v), v).toBeTruthy();
  });
  it("chaque fiche à bande a un module et une phrase ; la paie est marquée", () => {
    for (const [v, m] of Object.entries(MODUL_KARTE)) if (!m.ohneBand) { expect(m.modul, v).toBeTruthy(); expect(m.satz.length, v).toBeGreaterThan(10); }
    for (const v of ["lohn", "lohnauto", "lohnmonat", "loehne"]) expect(MODUL_KARTE[v].schutz).toBe("lohn");
  });
  it("le catalogue des déclencheurs couvre les 46 règles, ligne pour ligne", () => {
    expect(Object.keys(REGEL_AUSLOESER).sort()).toEqual(Object.keys(REGEL_ANKER).sort());
    for (const [k, a] of Object.entries(REGEL_AUSLOESER)) expect(a.id).toBe(REGEL_ANKER[k].id);
  });
});

describe("③ tri par effet", () => {
  it("heures connues d'abord, puis le rang ; un fait sans heures n'en reçoit pas", () => {
    const a = fall("a"); const b = fall("b", { stunden: 64 }); const c = fall("c", { schwere: "rot", beginn: "2026-12-13T10:00:00Z" });
    expect(nachEffekt([a, b, c], JETZT).map((e) => e.id)).toEqual(["b", "c", "a"]);
    expect(stundenImSpiel(a)).toBe(null);
    expect(stundenImSpiel({ stunden: -2 })).toBe(null);
  });
});

describe("④ Warum?", () => {
  it("constat, cause, ligne du catalogue ; rien de technique", () => {
    const k = warumKette(fall("a"));
    expect(k.map((x) => x.art)).toEqual(expect.arrayContaining(["fakt", "ursache", "katalog"]));
    for (const x of k) expect(x.text).not.toMatch(/\.js\b|einweisung_fehlt/);
  });
  it("sur les 46 règles, aucun maillon ne montre un nom technique", () => {
    for (const regel of Object.keys(REGEL_AUSLOESER)) for (const x of warumKette({ regel, text: "x" }).slice(1)) {
      expect(x.text, regel).not.toMatch(/\.js\b|\b[a-z]+_[a-z_]+\b|\b[a-z]+[A-Z][A-Za-z0-9]+\b/);
    }
  });
  it("nicht gemessen se dit, sans cause inventée", () => {
    const k = warumKette(fall("a", { nichtGemessen: true }));
    expect(k.map((x) => x.art)).toContain("ungemessen");
    expect(k.map((x) => x.art)).not.toContain("ursache");
  });
  it("écran de paie : jamais l'auteur ni l'heure", () => {
    const e = fall("a", { beleg: { autor: "Dispo (erfunden)", zeit: "2026-12-12T17:00Z" } });
    expect(warumKette(e).some((x) => x.art === "erstes")).toBe(true);
    expect(warumKette(e, { schutz: "lohn" }).some((x) => x.art === "erstes")).toBe(false);
  });
});

describe("⑤ ⑥ fil et simulateur", () => {
  it("Schicht puis Baustelle ; jamais une personne", () => {
    expect(fadenObjekt(fall("a", { sid: "s1", baustelle: "B" }))).toEqual({ art: "schicht", sid: "s1", name: "B" });
    expect(fadenObjekt(fall("a", { baustelle: "B" }), ["baustelle"])).toEqual({ art: "baustelle", name: "B" });
    expect(fadenObjekt(fall("a", { person: "Person (erfunden)" }))).toBe(null);
    expect(fadenObjekt(fall("a", { sid: "s1" }), [])).toBe(null);
  });
  it("le simulateur seulement s'il est au menu, jamais vers l'écran lui-même", () => {
    expect(simulatorFuer("unterkunft", ["plan"])).toMatchObject({ view: "plan" });
    expect(simulatorFuer("unterkunft", [])).toBe(null);
    expect(simulatorFuer("plan", ["plan"])).toBe(null);
  });
});

describe("⑦ le rendu", () => {
  beforeEach(() => { KARTE.an = new Set([MODUL_BAND_SCHALTER]); });
  it("état, meilleure action, faits triés, Warum, Was wäre wenn", () => {
    const html = r(h(ZwillingModulBand, { view: "unterkunft", drole: "unterkunft", ansichten: ["unterkunft", "plan"], jetzt: JETZT,
      faelle: [fall("a", { ziel: "unterkunft", regel: "unterkunft_fehlt", text: "Unterkunft fehlt", baustelle: "Baustelle A", tag: "2026-12-15" }), fall("z", { ziel: "plan" })], listeOffen: true }));
    expect(html).toContain("Di 15.12.");
    expect(html).toContain("1 Punkt wartet hier");
    expect(html).toContain("Zuerst");
    expect(html).toContain("Unterkunft fehlt");
    expect(html).toContain("Warum?");
    expect(html).toContain("Was wäre wenn?");
    expect(html).not.toContain("Einweisung fehlt");   // le fait d'un autre écran n'est pas ici
    expect(html).not.toMatch(/<select|type="date"/);
    const zu = r(h(ZwillingModulBand, { view: "unterkunft", drole: "unterkunft", faelle: [fall("a", { ziel: "unterkunft", text: "Unterkunft fehlt" })] }));
    expect(zu).toContain("Was hier ansteht");
    expect(zu).not.toContain("Warum?");   // repliée par défaut : la bande reste compacte
  });
  it("calme vrai ; non mesuré ne se dit jamais calme", () => {
    expect(r(h(ZwillingModulBand, { view: "material", drole: "material", faelle: [] }))).toContain("Hier ist alles im grünen Bereich");
    const html = r(h(ZwillingModulBand, { view: "material", drole: "material", faelle: [fall("n", { ziel: "material", nichtGemessen: true })] }));
    expect(html).toContain("Noch nicht alles gemessen");
    expect(html).not.toContain("grünen Bereich");
  });
  it("écran de paie : ni nombre, ni Baustelle, ni fil", () => {
    const html = r(h(ZwillingModulBand, { view: "lohnmonat", drole: "lohn", faelle: [fall("l", { ziel: "lohnmonat", regel: "monat_nicht_abschliessbar", text: "Monat nicht abschließbar", anzahl: 7, baustelle: "B", sid: "s1" })], listeOffen: true }));
    expect(html).toContain("Monat nicht abschließbar");
    expect(html).not.toContain(">7<");
    expect(html).not.toContain("Verbunden");
    expect(html).not.toContain(">B<");
  });
  it("les vues du Zwilling n'ont pas de seconde bande", () => {
    for (const v of ["lage", "entscheidungen", "assistent", "mein_zwilling"]) expect(bandStand({ profil: "chefin", view: v, faelle: [] })).toBe(null);
  });
});

// fix 5 (13.12.2026, Audit A point 7) — une phrase du chapitre 6 dont le comportement n'est pas codé n'est pas un fait.
describe("⑧ « geplant » : la bande ne présente plus une promesse comme un fait", () => {
  beforeEach(() => { KARTE.an = new Set([MODUL_BAND_SCHALTER]); });
  it("chaque écran à bande : « geplant » sauf si tous ses comportements sont codés et allumés", async () => {
    const { satzStand, VERHALTEN_JE_VIEW } = await import("../verhalten/register.js");
    for (const [v, m] of Object.entries(MODUL_KARTE)) {
      if (m.ohneBand) continue;
      const ids = VERHALTEN_JE_VIEW[v] || [];
      const st = bandStand({ profil: "chefin", view: v, faelle: [], verhaltenAn: false });
      // clé des comportements éteinte : seule la paie (« nur der Fortschritt », ce que la bande fait) est un fait
      expect(st.geplant, v).toBe(!(ids.length && ids.every((id) => id === "band")));
      expect(satzStand(v, { an: false }) === "geplant", v).toBe(st.geplant);
    }
  });
  it("le rendu porte la pastille « geplant » avec son pourquoi ; la paie non", () => {
    const html = r(h(ZwillingModulBand, { view: "material", drole: "material", faelle: [] }));
    expect(html).toContain('data-satz="geplant"');
    expect(html).toContain("Geplant: der Zwilling tut das auf diesem Schirm noch nicht.");
    expect(html).toContain("Bedarf aus Plan und Projektierung");   // la phrase reste lisible, marquée
    const lohn = r(h(ZwillingModulBand, { view: "lohnmonat", drole: "lohn", faelle: [] }));
    expect(lohn).not.toContain('data-satz="geplant"');
  });
  it("« wa » est l'écran WhatsApp, plus le Zeitbefund ; le Zeitbefund vit dans la Durchführung", () => {
    expect(MODUL_KARTE.wa.modul).not.toBe("Zeitbefund");
    expect(MODUL_KARTE.durchfuehrung.modul).toContain("Zeitbefund");
  });
  it("la liste docs/zwilling/MODULE-ETAPE5-1213.md ne marque « fait » aucune phrase non codée", async () => {
    const { satzStand, VERHALTEN, VERHALTEN_JE_VIEW } = await import("../verhalten/register.js");
    const doc = fs.readFileSync(path.join(process.cwd(), "docs/zwilling/MODULE-ETAPE5-1213.md"), "utf8");
    for (const [v, m] of Object.entries(MODUL_KARTE)) {
      if (m.ohneBand) continue;
      const zeile = doc.split("\n").find((l) => l.startsWith(`| ${v} |`));
      expect(zeile, v).toBeTruthy();
      // Z1 fusion (13.12, décision Z1) : un comportement « mitLeitstand » (HF3 gf_kette) exige aussi la clé du Leitstand — « AN » l'allume et la nomme, comme scripts/zwilling/module-liste.mjs
      const mitLeitstand = (VERHALTEN_JE_VIEW[v] || []).some((i) => VERHALTEN[i] && VERHALTEN[i].mitLeitstand);
      const soll = satzStand(v, { an: true, leitstand: true }) === "fait" ? (satzStand(v, { an: false, leitstand: true }) === "fait" ? "fait (bande)" : `fait sous zwilling:modul_verhalten_1213${mitLeitstand ? " et la clé du Leitstand" : ""}`) : "geplant";
      expect(zeile, v).toContain(`| ${soll} |`);
    }
  });
});
