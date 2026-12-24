// ============================================================
//  LOT 7 · concept:v2_selbst_faelle_liste_1220 (§14.7) — la liste des cas par domaine, avec identifiant.
//  ① modèle : un cas = un objet, chaque dossier de plus = une tentative ; erreurs, reprises, corrections, délai médian (Std.) ;
//     période en jours de Berlin (bord minuit) ; Lohn écarté ; Ablauf inconnu → « nicht zugeordnet » ; aucun objet ni nom ;
//  ② vue (rendu serveur) : identifiants « Fall XXXXXX », dates TT.MM.JJJJ HH:MM, « nicht gelesen » jamais 0 ;
//  ③ AUS octet (Chromium) : HTML identique sans clé et clé « aus » / « AN » / « true » / « » / « ein », porte jamais appelée ;
//  ④ AN (Chromium) : la liste montée sous « Fälle je Bereich », lue une fois ;
//  ⑤ le code : 1 ligne dans plan.js, pas de select, pas de px, aucune classe nouvelle. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach, beforeAll, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { V2_SELBST_FAELLE_LISTE, faelleListeAn, faelleListe, zeitraum, bereichVon, fallKennung, zaehlerText, OHNE_NAME, MAX_FAELLE } from "../faelleListe1220.js";
import { FaelleListeAnsicht } from "../FaelleListe1220.jsx";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));

const PLAN = "D1.abwesenheit.auMahnung", KOMM = "D1.dispoteam.alleMitarbeiter", NETZ = "D2.tagesbericht.ablaufEinrichten", LOHN = "D1.bestaetigung.istzeitNachholen";
let n = 0;
const dos = (objekt, ablauf, status, am, extra = {}) => ({
  id: `ent-${(++n).toString(16).padStart(16, "0")}`, objekt, phase: "entschieden", entschieden_am: am, erstellt_am: am,
  optionen: [{ id: "a", geste: "x" }], auftrag: { geste: "x", ablauf, status, entschieden_am: am, ausgefuehrt_am: extra.aus ?? null, rueckgaengig_am: extra.rueck ?? null },
});
const WELT = () => [
  dos("schicht:2026-W51|3|2", PLAN, "fehler", "2026-12-20T07:00:00Z"),
  dos("schicht:2026-W51|3|2", PLAN, "ausgefuehrt", "2026-12-20T08:00:00Z", { aus: "2026-12-20T10:00:00Z" }),   // reprise
  dos("schicht:2026-W51|3|2", PLAN, "ausgefuehrt", "2026-12-20T09:00:00Z", { aus: "2026-12-20T10:00:00Z" }),   // relance : tentative de plus, pas de cas
  dos("Max Mustermann Baustelle Nord", KOMM, "rueckgaengig", "2026-12-20T09:30:00Z", { aus: "2026-12-20T10:30:00Z", rueck: "2026-12-20T11:00:00Z" }),
  dos("fahrzeug-id:7", NETZ, "wartet_ja", "2026-12-20T06:00:00Z"),
  dos("fahrzeug-id:8", "unbekannt.ablauf", "einspruch", "2026-12-20T06:30:00Z"),
  dos("lohn-objekt", LOHN, "ausgefuehrt", "2026-12-20T06:00:00Z"),
  { id: "ent-00000000000000ff", objekt: "ohne-auftrag", phase: "gespeichert", erstellt_am: "2026-12-20T06:00:00Z", auftrag: null },
  dos("gestern", PLAN, "ausgefuehrt", "2026-12-19T12:00:00Z"),
];
const HEUTE = { von: "2026-12-20", bis: "2026-12-20" };

describe("① le modèle", () => {
  it("clé : AUS pour absent et toute valeur ≠ « an »", () => {
    for (const v of [undefined, "aus", "AN", "true", "", "ein"]) {
      schalterLeserSetzen(() => (v === undefined ? {} : { [V2_SELBST_FAELLE_LISTE]: v }));
      expect(faelleListeAn()).toBe(false);
    }
    schalterLeserSetzen(() => ({ [V2_SELBST_FAELLE_LISTE]: "an" }));
    expect(faelleListeAn()).toBe(true);
  });
  it("un cas = un objet ; tentatives, erreurs, reprise, délai (Std.)", () => {
    const m = faelleListe({ lief: true, dossiers: WELT() }, HEUTE);
    expect(m.gelesen).toBe(true);
    expect(m.bereiche.map((b) => b.bereich)).toEqual(["planung", "kommunikation", "ablaeufe", "ohne"]);
    const p = m.bereiche[0];
    expect(p.zaehler).toEqual({ faelle: 1, versuche: 3, fehler: 1, wiederaufnahmen: 1, korrekturen: 0 });
    expect(p.dauer).toBe("1,5 Std.");   // médiane de 2 et 1 Std.
    expect(p.faelle).toEqual([{ kennung: fallKennung("schicht:2026-W51|3|2"), stand: "Ausgeführt", versuche: 3, fehler: 1, korrekturen: 0, wiederaufnahme: true, zuletzt: "20.12.2026 11:00" }]);
    expect(zaehlerText(p.zaehler)).toBe("1 Fall · 3 Versuche · 1 Fehler · 1 Wiederaufnahme · 0 Korrekturen");
  });
  it("corrections de la main ; Ablauf inconnu → « nicht zugeordnet » ; Lohn et sans ordre écartés", () => {
    const m = faelleListe(WELT(), HEUTE);
    const k = m.bereiche.find((b) => b.bereich === "kommunikation");
    expect(k.zaehler.korrekturen).toBe(1);
    expect(k.faelle[0].stand).toBe("Rückgängig gemacht");
    const o = m.bereiche.find((b) => b.bereich === "ohne");
    expect(o.name).toBe(OHNE_NAME);
    expect(o.zaehler.korrekturen).toBe(1);
    expect(o.dauer).toBeNull();
    expect(bereichVon({ auftrag: { ablauf: LOHN } })).toBeNull();
    const alles = JSON.stringify(m);
    expect(alles).not.toMatch(/lohn|ohne-auftrag|Mustermann|Baustelle Nord|schicht:|fahrzeug-id|ent-0/);
  });
  it("période : jours de Berlin (bord minuit : 23:30Z le 19 = le 20 à Berlin)", () => {
    const d = [dos("a", PLAN, "ausgefuehrt", "2026-12-19T23:30:00Z"), dos("b", PLAN, "ausgefuehrt", "2026-12-19T22:30:00Z")];
    expect(faelleListe(d, HEUTE).bereiche[0].zaehler.faelle).toBe(1);
    expect(zeitraum({ tage: 7, jetzt: Date.parse("2026-12-19T23:30:00Z") })).toEqual({ von: "2026-12-14", bis: "2026-12-20" });
    expect(zeitraum({ tage: 1, jetzt: Date.parse("2026-12-19T22:30:00Z") })).toEqual({ von: "2026-12-19", bis: "2026-12-19" });
    expect(zeitraum({ von: "2026-12-01", bis: "2026-12-07", tage: 7 })).toEqual({ von: "2026-12-01", bis: "2026-12-07" });
  });
  it("non lu → gelesen false (jamais un 0) ; au plus 10 cas, « + N weitere »", () => {
    expect(faelleListe({ lief: false, grund: "aus" })).toEqual({ gelesen: false, grund: "aus" });
    expect(faelleListe(null).gelesen).toBe(false);
    const viele = Array.from({ length: 13 }, (_, i) => dos(`o${i}`, PLAN, "ausgefuehrt", `2026-12-20T0${(i % 9) + 1}:00:00Z`));
    const b = faelleListe(viele, HEUTE).bereiche[0];
    expect(b.faelle.length).toBe(MAX_FAELLE); expect(b.mehr).toBe(3); expect(b.zaehler.faelle).toBe(13);
  });
});

describe("② la vue (rendu serveur)", () => {
  it("identifiants, état, dates, aucune donnée interdite", () => {
    const html = r(h(FaelleListeAnsicht, { modell: faelleListe(WELT(), HEUTE) }));
    expect(html).toContain(fallKennung("schicht:2026-W51|3|2"));
    expect(html).toContain("1 Fall · 3 Versuche · 1 Fehler · 1 Wiederaufnahme · 0 Korrekturen");
    expect(html).toContain("Dauer bis zur Ausführung (Median): 1,5 Std.");
    expect(html).toContain("20.12.2026 11:00");
    expect(html).toContain("wieder aufgenommen");
    expect(html).toContain("1 Korrektur von Hand");
    expect(html).not.toMatch(/Mustermann|schicht:|fahrzeug|€|<select/);
  });
  it("non lu : la phrase, jamais 0 ; rien avant lecture", () => {
    expect(r(h(FaelleListeAnsicht, { modell: null }))).toBe("");
    const html = r(h(FaelleListeAnsicht, { modell: faelleListe({ lief: false, grund: "aus" }) }));
    expect(html).toContain("Entscheidungsdossiers sind aus — nicht gelesen.");
    expect(html).not.toMatch(/>0</);
  });
});

describe("⑤ le code", () => {
  it("1 ligne dans plan.js, pas de select ni px, aucune classe nouvelle, montage sous la clé seulement", () => {
    expect(lies("src/modules/v2/pilot/plan.js").split("\n").filter((l) => l.includes(`"${V2_SELBST_FAELLE_LISTE}"`)).length).toBe(1);
    const code = ["faelleListe1220.js", "FaelleListe1220.jsx"].map((f) => lies(`src/modules/v2/ansicht/selbst/${f}`)).join("\n");
    expect(code).not.toMatch(/<select/i);
    expect(code.replace(/\b1px\b/g, "")).not.toMatch(/\d+(\.\d+)?px\b/);
    expect(code).not.toMatch(/\(\?<[=!]/);
    expect(code).not.toMatch(/className="(?!v2e-)/);
    const host = lies("src/modules/v2/ansicht/selbst/SelbstFaelle.jsx");
    expect(host).toContain("{faelleListeAn() ? <FaelleListe1220 porten={P} rpc={echtesRpc} fenster={{ von: faelle.von, bis: faelle.bis, tage }} /> : null}");
  });
});

// ---------------------------------------------------------------- Chromium : AUS octet, AN monté
async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".v2-selbst-liste-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.(?:css|webp|svg)$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Selbst } from "src/modules/v2/ansicht/V2Selbst.jsx";
const SEITE = { global: 3, darf: true, bereiche: [["planung", null], ["terrain", 4], ["kommunikation", 1], ["ablaeufe", null]].map(([bereich, stufe]) => ({ bereich, stufe, wirksam: stufe == null ? 3 : stufe })) };
const FAELLE = (tage) => ({ tage, von: "2026-12-20", bis: "2026-12-20", bereiche: { ablaeufe: { losgeschickt: 2, versuche: 3, beantwortet: 1, geschlossen: 1 } } });
const DOS = [
  { id: "ent-0000000000000001", objekt: "o1", phase: "entschieden", entschieden_am: "2026-12-20T07:00:00Z", optionen: [], auftrag: { ablauf: "D1.abwesenheit.auMahnung", status: "fehler", entschieden_am: "2026-12-20T07:00:00Z" } },
  { id: "ent-0000000000000002", objekt: "o1", phase: "entschieden", entschieden_am: "2026-12-20T08:00:00Z", optionen: [], auftrag: { ablauf: "D1.abwesenheit.auMahnung", status: "ausgefuehrt", entschieden_am: "2026-12-20T08:00:00Z", ausgefuehrt_am: "2026-12-20T09:00:00Z" } },
];
window.__zeigen = (wert) => {
  window.__dossiersGelesen = 0;
  const karte = { "concept:v2_ecran_selbst_1217": "an", "concept:v2_selbst_faelle_1217": "an", ...(wert === undefined ? {} : { "${V2_SELBST_FAELLE_LISTE}": wert }) };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const porten = { lesen: async () => JSON.parse(JSON.stringify(SEITE)), faelle: async (t) => FAELLE(t), setzen: async () => ({}),
    dossiers: async () => { window.__dossiersGelesen += 1; return { lief: true, dossiers: DOS }; } };
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(h(V2Selbst, { porten }));
};
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });
async function seite() {
  const ctx = await c.browser.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 1 });
  await ctx.route(/^https?:\/\//, (x) => x.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler;
  return page;
}
const html = async (page, wert) => {
  await page.evaluate((w) => window.__zeigen(w), wert);
  await page.locator('[data-anker="v2.selbst.faelle"] [data-v2s-zeile][data-bereich="ablaeufe"] [data-spalte="geschlossen"] b').waitFor();
  await page.waitForTimeout(150);
  return page.evaluate(() => document.getElementById("wurzel").innerHTML);
};

describe("③④ Chromium", () => {
  it("③ AUS : HTML identique pour absent, « aus », « AN », « true », « », « ein » ; la porte des dossiers jamais appelée", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite();
    const basis = await html(page, undefined);
    expect(basis).not.toContain("data-v2s-fallliste");
    for (const w of ["aus", "AN", "true", "", "ein"]) {
      expect(await html(page, w), `clé « ${w} »`).toBe(basis);
      expect(await page.evaluate(() => window.__dossiersGelesen)).toBe(0);
    }
    expect(page.fehler).toEqual([]);
  });
  it("④ AN : la liste montée, lue une fois, identifiant et reprise visibles", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite();
    await html(page, "an");
    await page.locator("[data-v2s-fallliste] details").first().waitFor();
    const t = await page.locator("[data-v2s-fallliste]").innerText();
    expect(t).toContain("Planung");
    expect(await page.evaluate(() => window.__dossiersGelesen)).toBe(1);
    await page.locator("[data-v2s-fallliste] summary").first().click();
    const t2 = await page.locator("[data-v2s-fallliste]").innerText();
    expect(t2).toContain(fallKennung("o1"));
    expect(t2).toContain("1 Fall · 2 Versuche · 1 Fehler · 1 Wiederaufnahme · 0 Korrekturen");
    expect(t2).toContain("Dauer bis zur Ausführung (Median): 1 Std.");
    expect(page.fehler).toEqual([]);
  });
});
