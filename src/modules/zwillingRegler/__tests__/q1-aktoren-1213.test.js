// ============================================================
//  HF2 · Q1 chantier ③ (13.12.2026) — LES ACTIONNEURS, SOUS zwilling:q1_konzept_1213.
//   ① #17 · chaque option du régulateur nomme sa ligne du catalogue (action / décision), « Jetzt lösen » celle de la
//      règle ; un geste sans ligne propre reste null. Les leviers « meldung » pointent vers un geste du même profil.
//      Clé AUS : les options et les leviers d'hier, à l'octet.
//   ② #22 · pas d'objectif sans levier : chaque objectif a SES leviers (lignes réelles) ; un objectif sans levier est dit,
//      et le Regler refuse d'y poser un Soll (les deux onglets Fristen). Clé AUS : rien de neuf.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const Q1 = "zwilling:q1_konzept_1213";
vi.setConfig({ testTimeout: 180000 });
const KATALOG = JSON.parse(fs.readFileSync("docs/ZWILLING-1213/KATALOG-1213.json", "utf8"));
const BY = new Map(KATALOG.map((z) => [z.id, z]));

async function lade(karte = {}) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

const fall = (regel, view) => ({ id: `f-${regel}`, regel, text: regel, aktion: { view } });

describe("① #17 · les actionneurs portent leur ligne du catalogue", () => {
  it("clé AUS (absente, « aus », « AN ») : options et leviers d'hier, sans champ neuf", async () => {
    for (const wert of [undefined, "aus", "AN"]) {
      await lade(wert === undefined ? {} : { [Q1]: wert });
      const { ausnahmen, OPTIONEN } = await import("../leitstand/ausnahmen.js");
      const { profilZieleVoll, HEBEL } = await import("../leitstand/ziele.js");
      const aus = ausnahmen(Object.keys(OPTIONEN).map((r) => fall(r, "plan")), { max: 99 });
      for (const a of aus) for (const o of a.optionen) expect("katalog" in o, `${a.regel} · ${o.text}`).toBe(false);
      for (const p of ["lohn", "kraftstoff", "material", "qm"]) expect(profilZieleVoll(p, { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13" }).hebel).toBe(HEBEL[p]);
    }
  });

  it("clé AN : chaque option nommée par la table est une action ou une décision réelle ; « Jetzt lösen » = la ligne de la règle", async () => {
    await lade({ [Q1]: "an" });
    const { ausnahmen, OPTIONEN } = await import("../leitstand/ausnahmen.js");
    const { OPTION_ZEILE } = await import("../q1Konzept/aktoren.js");
    const { REGEL_ANKER } = await import("../anker.js");
    // la table couvre chaque option d'hier, texte pour texte
    for (const [regel, liste] of Object.entries(OPTIONEN)) for (const [text] of liste) expect(text in (OPTION_ZEILE[regel] || {}), `${regel} · ${text}`).toBe(true);
    for (const t of Object.values(OPTION_ZEILE)) for (const id of Object.values(t)) if (id) expect(["aktion", "entscheidung"]).toContain(BY.get(id).art);
    const aus = ausnahmen([...Object.keys(OPTIONEN), "konto_fehlt"].map((r) => fall(r, "todosall")), { max: 99 });
    let mit = 0, ohne = 0;
    for (const a of aus) for (const o of a.optionen) {
      expect("katalog" in o).toBe(true);
      if (o.text === "Jetzt lösen") expect(o.katalog).toBe(REGEL_ANKER[a.regel] ? REGEL_ANKER[a.regel].id : null);
      if (o.katalog) { mit += 1; expect(BY.has(o.katalog), o.katalog).toBe(true); } else ohne += 1;
    }
    // « Projekt informieren », « Rückfrage stellen » et « In die Aufgabenliste » n'ont pas de ligne propre : dit, pas inventé
    expect(mit).toBeGreaterThan(30);
    expect(ohne).toBeGreaterThanOrEqual(1);
    const ln = aus.find((a) => a.regel === "ln_abgelehnt");
    expect(ln.optionen.find((o) => o.text === "Korrektur anfordern").katalog).toBe("08099938b4");
    expect(ln.optionen.find((o) => o.text === "Projekt informieren").katalog).toBe(null);
  });

  it("clé AN : les quatre leviers « meldung » pointent vers un geste du même profil ; plus aucun levier ne pointe une « meldung »", async () => {
    await lade({ [Q1]: "an" });
    const { profilZieleVoll, HEBEL } = await import("../leitstand/ziele.js");
    const vorher = Object.values(HEBEL).flat().filter((x) => x.katalog && BY.get(x.katalog).art === "meldung");
    expect(vorher).toHaveLength(4);   // hier (la table HEBEL elle-même ne bouge pas)
    for (const p of Object.keys(HEBEL)) {
      const hebel = profilZieleVoll(p, { gelesen: true, aufgaben: [], stumm: [] }, { heute: "2026-12-13" }).hebel;
      expect(hebel.map((x) => x.text)).toEqual(HEBEL[p].map((x) => x.text));
      for (const x of hebel.filter((y) => y.katalog)) {
        expect(BY.get(x.katalog).art, `${p} · ${x.text}`).not.toBe("meldung");
        expect(BY.get(x.katalog).v, `${p} · ${x.text}`).toContain(p);
      }
    }
  });
});

const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const kompass = { gelesen: true, aufgaben: [], stumm: [] };
const tab = (T, start) => r(h(T, { daten: { darf_regeln: true, fristen: [] }, P: {}, melden: () => {}, neu: async () => {}, start }));

describe("② #22 · pas d'objectif sans levier", () => {
  it("clé AUS : aucun objectif ne porte de levier, aucun refus neuf (les deux onglets)", async () => {
    await lade({});
    const { profilZieleVoll, zielOhneHebelGrund } = await import("../leitstand/ziele.js");
    for (const z of profilZieleVoll("master", kompass, { heute: "2026-12-13" }).ziele) expect("hebel" in z).toBe(false);
    expect(zielOhneHebelGrund("objektiv", "schalter_fiche")).toBeNull();
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    expect(text(tab(FristenTab, { art: "objektiv", element: "schalter_fiche", einheit: "tage" }))).not.toContain("Hebel");
  });

  it("clé AN : chaque objectif des 15 profils a ses leviers (lignes réelles, jamais un avis) — sauf la fiche des Schalter, dite « ohne Hebel »", async () => {
    await lade({ [Q1]: "an" });
    const { profilZieleVoll } = await import("../leitstand/ziele.js");
    const { PROFIL_REGELKREISE } = await import("../etape4/profilRegelkreis.js");
    const ohne = [];
    let n = 0;
    for (const p of Object.keys(PROFIL_REGELKREISE)) for (const z of profilZieleVoll(p, kompass, { heute: "2026-12-13" }).ziele) {
      n += 1;
      expect(Array.isArray(z.hebel), `${p}:${z.id}`).toBe(true);
      expect(z.ohneHebel).toBe(z.hebel.length === 0);
      if (!z.hebel.length) ohne.push(`${p}:${z.id}`);
      for (const x of z.hebel) { expect(BY.has(x.katalog), x.katalog).toBe(true); expect(BY.get(x.katalog).art, `${p}:${z.id} · ${x.text}`).not.toBe("meldung"); }
    }
    expect(n).toBeGreaterThanOrEqual(45);
    expect(ohne).toEqual(["master:schalter_fiche"]);
    // le lien est par objectif : deux objectifs du même profil n'ont pas les mêmes leviers
    const lohn = profilZieleVoll("lohn", kompass, { heute: "2026-12-13" }).ziele;
    expect(lohn.find((z) => z.id === "au_3t").hebel.map((x) => x.katalog)).toEqual(["9225f958e5"]);
    expect(lohn.find((z) => z.id === "vorschuss_2t").hebel.map((x) => x.katalog)).not.toContain("9225f958e5");
  });

  it("clé AN : le Regler refuse un Soll sur un objectif sans levier ou inconnu ; les objectifs avec levier passent", async () => {
    await lade({ [Q1]: "an" });
    const { zielOhneHebelGrund } = await import("../leitstand/ziele.js");
    expect(zielOhneHebelGrund("objektiv", "schalter_fiche")).toMatch(/keinen Hebel/);
    expect(zielOhneHebelGrund("objektiv", "erfunden_9")).toMatch(/kennt der Zwilling nicht/);
    expect(zielOhneHebelGrund("relance", "schalter_fiche")).toBeNull();   // une autre sorte n'est pas un objectif
    const { fristenKatalog } = await import("../leitstand/fristenWirken.js");
    for (const f of fristenKatalog().filter((x) => x.art === "objektiv")) expect(zielOhneHebelGrund("objektiv", f.element), f.element).toBeNull();
    const { FristenTab } = await import("../leitstand/ReglerVoll.jsx");
    const html = tab(FristenTab, { art: "objektiv", element: "schalter_fiche", einheit: "tage" });
    expect(text(html)).toContain("Für dieses Ziel gibt es keinen Hebel im Katalog: ohne Hebel wird kein Ziel gesetzt.");
    expect(html).toMatch(/data-geste="frist-speichern" disabled=""/);
    expect(text(tab(FristenTab, { art: "objektiv", element: "plan_bestaetigt", einheit: "tage" }))).not.toContain("keinen Hebel");
    const P = (await import("../reglerPremium/FristenPremium.jsx"));
    const T = P.FristenPremium || P.default;
    expect(text(r(h(T, { daten: { darf_regeln: true, fristen: [] }, P: {}, melden: () => {}, neu: async () => {}, start: { art: "objektiv", element: "schalter_fiche", einheit: "tage" } })))).toContain("keinen Hebel");
  });

  it("clé AN : la vue des objectifs nomme les leviers de chaque objectif", async () => {
    await lade({ [Q1]: "an", "zwilling:leitstand_voll_1213": "an" });
    const { ProfilZieleVollAnsicht } = await import("../leitstand/ProfilZieleVoll.jsx");
    const { profilZieleVoll } = await import("../leitstand/ziele.js");
    const html = r(h(ProfilZieleVollAnsicht, { drole: "lohn", r: profilZieleVoll("lohn", kompass, { heute: "2026-12-13" }) }));
    expect(text(html)).toContain("Hebel: AU-Bescheinigung für den Mitarbeiter hochladen");
    const m = r(h(ProfilZieleVollAnsicht, { drole: "master", r: profilZieleVoll("master", kompass, { heute: "2026-12-13" }) }));
    expect(text(m)).toContain("Kein Hebel im Katalog — dieses Ziel wird nicht geregelt.");
    await lade({ "zwilling:leitstand_voll_1213": "an" });
    const A = (await import("../leitstand/ProfilZieleVoll.jsx")).ProfilZieleVollAnsicht;
    const Z = await import("../leitstand/ziele.js");
    expect(text(r(h(A, { drole: "lohn", r: Z.profilZieleVoll("lohn", kompass, { heute: "2026-12-13" }) })))).not.toContain("Hebel:");
  });
});
