// concept 18.6 · concept 14.5 · C2-ECRAN-NUTZEN (lot 27) — écran GF « Nutzen für Josan » + « Stufe 4 je Familie ».
// ① clé AUS ou autre profil : nutzenDazu rend le MÊME objet (hôte identique à l'octet) ; ② chefin/master seulement ;
// ③ 18.6 : dix indicateurs, chacun mesuré ou « nicht gemessen », jamais 0 inventé ; cinq conditions de sortie ;
// ④ 14.5 : neuf familles, bleiben Projekte/eigene/Lohn, activité « nicht gelesen » sans trace ; moteurs AUS → la carte le dit ;
// ⑤ interface : pas de <select>, pas de px sauf 1px, « Std. » jamais « h », aucun montant (€).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest"; import "../../../../../lib/rechte.js"; import "../../../../../lib/fixProfileSicht1216.js";   // A61 : comme l'app, les deux se déposent dans kern/appTor.js (V2Pilot les lit par la porte)
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../../../lib/akteurKarte.js";
import { V2_ECRAN_NUTZEN, darfNutzenSehen, ecranNutzenAn } from "../schalter.js";
import { nutzenDazu, V2Nutzen, NutzenAnsicht } from "../V2Nutzen.jsx";
import { V2_MESSEN } from "../../../messen/schalter.js";
import { NIVEAU4_SCHALTER } from "../../../autonomie/niveau4.js";
import { V2Pilot } from "../../pilot/V2Pilot.jsx";
import { V2_PILOT_SCHALTER } from "../../../pilot/schalter.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const karte = (k) => schalterLeserSetzen(() => k);
const als = (drole) => akteurLeserSetzen(() => (drole ? { drole } : null));
const ALLE = { [V2_ECRAN_NUTZEN]: "an", [V2_MESSEN]: "an", [NIVEAU4_SCHALTER]: "an" };
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

describe("concept 18.6 · concept 14.5 · ① clé AUS = hôte identique", () => {
  it("clé absente, « aus », carte illisible : nutzenDazu rend le même objet, V2Nutzen rien", () => {
    const el = h("div", { id: "hote" });
    als("chefin");
    for (const k of [{}, { [V2_ECRAN_NUTZEN]: "aus" }, { [V2_ECRAN_NUTZEN]: true }, null]) {
      karte(k);
      expect(nutzenDazu(el)).toBe(el);
      expect(nutzenDazu(null)).toBe(null);
      expect(r(h(V2Nutzen))).toBe("");
    }
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(ecranNutzenAn()).toBe(false);
    expect(nutzenDazu(el)).toBe(el);
  });
  it("clé AN, autre profil (ou aucun acteur) : même objet, rien rendu", () => {
    const el = h("div");
    karte(ALLE);
    for (const d of ["disposition", "einsatzleiter", "teamleiter", "mitarbeiter", "verwaltung", "lohn", null]) {
      als(d); expect(nutzenDazu(el)).toBe(el); expect(r(h(V2Nutzen))).toBe("");
    }
    akteurLeserSetzen(() => { throw new Error("x"); });
    expect(darfNutzenSehen()).toBe(false);
    // C2-MUTATION-BANCS (I44) : profil entouré d'espaces = le même profil (le .trim() retiré restait vert)
    expect([darfNutzenSehen({ drole: " chefin " }), darfNutzenSehen({ droles: ["lohn", "master "] }), darfNutzenSehen({ drole: " lohn " })]).toEqual([true, true, false]);
  });
  it("② clé AN + chefin ou master : l'écran s'ajoute SOUS l'hôte, hôte inchangé au début", () => {
    karte(ALLE);
    const hote = r(h("div", { id: "hote" }, "x"));
    for (const d of ["chefin", "master"]) {
      als(d);
      const html = r(h(() => nutzenDazu(h("div", { id: "hote" }, "x"))));
      expect(html.startsWith(hote)).toBe(true);
      expect(html).toMatch(/data-v2-nutzen/);
    }
  });
});

describe("concept 18.6 · concept 14.5 · hôte pilot/V2Pilot.jsx (ligne de signature complétée)", () => {
  const HEUTE = "2026-12-19";
  const P = { [V2_PILOT_SCHALTER]: "an" };
  const pilot = (ich, k = P) => r(h(V2Pilot, { ich, karte: k, heute: HEUTE }));
  it("clé AUS : V2Pilot rend exactement ce qu'il rendait, pour tout profil (chefin, master, union de profils, autres)", () => {
    for (const ich of [{ drole: "chefin" }, { drole: "master" }, { droles: ["disposition", "chefin"] }, { drole: "disposition" }, { drole: "mitarbeiter" }, null]) {
      for (const aus of [{}, { [V2_ECRAN_NUTZEN]: "aus" }, { [V2_ECRAN_NUTZEN]: "AN" }]) {
        karte({ ...P, [V2_MESSEN]: "an", [NIVEAU4_SCHALTER]: "an", ...aus });
        const mit = pilot(ich);
        karte({ ...P });
        expect(mit).toBe(pilot(ich));
        expect(mit).not.toMatch(/data-v2-nutzen/);
      }
    }
  });
  it("clé AN : chefin, master (et un compte qui porte chefin parmi ses profils) voient l'écran SOUS le Pilot ; les autres, rien de plus", () => {
    karte({ ...P });
    const vorher = { chefin: pilot({ drole: "chefin" }), dispo: pilot({ drole: "disposition" }) };
    expect(vorher.dispo).toBe("");
    karte({ ...P, ...ALLE });
    for (const ich of [{ drole: "chefin" }, { drole: "master" }, { droles: ["disposition", "chefin"] }]) {
      const html = pilot(ich);
      expect(vorher.chefin).toMatch(/data-anker="v2.pilot"/);
      expect(html.startsWith(vorher.chefin)).toBe(true);
      expect(html).toMatch(/data-anker="v2.pilot"[^]*data-anker="v2.nutzen"/);
    }
    for (const ich of [{ drole: "disposition" }, { drole: "lohn" }, null]) expect(pilot(ich)).toBe("");
  });
});

describe("concept 18.6 · ③ Nutzen für Josan", () => {
  it("sans fait lu : dix indicateurs, tous « nicht gemessen » avec ce qui manque ; jamais un 0 inventé", () => {
    const html = r(h(NutzenAnsicht, { karte: ALLE }));
    const ind = html.match(/data-indikator="[a-z_]+"/g);
    expect(ind).toHaveLength(10);
    expect((html.match(/data-indikator="[a-z_]+" data-stand="nicht gemessen"/g) || []).length).toBe(10);
    expect(html).toMatch(/Fehlt: /);
    expect(html).toMatch(/0 von 10 Indikatoren mit Messung/);
  });
  it("faits fournis : faux « prêt » mesuré avec signal, heures non assurées en « Std. » séparées", () => {
    const eingaben = {
      zusagen: [{ id: "z1", pruefbar: true, bereitAm: 100, hindernisse: [{ bekanntSeit: 50 }] }, { id: "z2", pruefbar: true, bereitAm: 100, hindernisse: [] }],
      schichten: [{ id: "s1", fest: true, ausfall: "endgueltig", minuten: 480 }, { id: "s2", fest: true, ausfall: "offen", minuten: 90 }],
    };
    const html = r(h(NutzenAnsicht, { karte: ALLE, eingaben }));
    expect(html).toMatch(/data-indikator="falsch_bereit" data-stand="gemessen"/);
    expect(html).toMatch(/1 von 2 prüfbaren/);
    expect(html).toMatch(/data-v2n-signal/);
    expect(html).toMatch(/Endgültig nicht erbracht: 8 Std\. · noch offen: 1,5 Std\./);
    expect(html).toMatch(/2 von 10 Indikatoren mit Messung/);
  });
  it("cinq conditions de sortie, lues sur la recette ; un cas absent = « offen », jamais vert par défaut", () => {
    const html = r(h(NutzenAnsicht, { karte: ALLE, geprueft: {} }));
    expect((html.match(/data-bedingung=/g) || [])).toHaveLength(5);
    expect(html).toMatch(/5 von 5 Ausgangsbedingungen offen/);
    const alle = Object.fromEntries(["R03", "R08", "R16", "R37", "R43", "R30", "R31", "R32", "R33", "R41", "R59", "R17", "R18", "R20", "R22", "R35", "R60"].map((id) => [id, { ergebnis: "vert", rev: "x" }]));
    expect(r(h(NutzenAnsicht, { karte: ALLE, geprueft: alle }))).toMatch(/Alle fünf Ausgangsbedingungen erfüllt/);
  });
  it("moteur messen AUS : la carte dit « nicht gemessen », aucun calcul", () => {
    const html = r(h(NutzenAnsicht, { karte: { [V2_ECRAN_NUTZEN]: "an" } }));
    expect(html).toMatch(/data-v2n-nutzen="" data-motor="aus"/);
    expect(html).not.toMatch(/data-indikator=/);
    expect(html).toMatch(/concept:v2_messen_1219/);
  });
});

describe("concept 14.5 · ④ Stufe 4 je Familie", () => {
  const katalog = [
    { id: "k1", bereich: "planung", stufe: 4 }, { id: "k2", bereich: "planung", stufe: 5 }, { id: "k3", bereich: "terrain", stufe: 4 },
    { id: "k4", bereich: "kommunikation", stufe: 2 }, { id: "p1", bereich: "projekte", stufe: 4 }, { id: "e1", bereich: "zentral", stufe: 4, eigeneRegel: true },
    { id: "lohn:1", bereich: "lohn", stufe: 5 },
  ];
  it("catalogue lu : neuf familles, laut Einstellung par famille, bleiben 1/1/1, Lohn lu > 1 signalé", () => {
    const html = r(h(NutzenAnsicht, { karte: ALLE, katalog }));
    expect((html.match(/data-familie=/g) || [])).toHaveLength(9);
    expect(html).toMatch(/3 Aktionen laut Einstellung automatisch/);
    expect(html).toMatch(/Bleiben bei dir: <b>3<\/b> · Projekte 1 · eigene Regel 1 · Lohn 1/);
    expect(html).toMatch(/data-familie="planung"><span><b>Planung<\/b>.*?laut Einstellung <b>2<\/b> · heute <span class="v2e-ng">nicht gelesen<\/span>/);
    expect(html).toMatch(/Lohn bleibt Stufe 1/);
    expect(html).toMatch(/Projekte: manuell, auf Wunsch des Chefs/);
  });
  it("activité du jour lue seulement si fournie ; sinon « nicht gelesen », jamais 0", () => {
    const heute = { kommunikation: 0, ablaeufe: 0, konformitaet: 0, ressourcen: 0, terrain: 1, zentral: 0, planung: 3, leistung: 0, geld: 0 };
    const html = r(h(NutzenAnsicht, { karte: ALLE, katalog, heute }));
    expect(html).toMatch(/heute 4 ausgeführt/);
    expect(html).not.toMatch(/nicht gelesen<\/span><\/span><\/div>/);
  });
  it("catalogue non lu : « Katalog nicht gelesen », familles « nicht gelesen » ; moteur niveau4 AUS → la carte le dit", () => {
    const html = r(h(NutzenAnsicht, { karte: ALLE }));
    expect(html).toMatch(/Katalog nicht gelesen/);
    expect(html).toMatch(/data-v2n-niveau4="" data-motor="an" data-gelesen="nein"/);
    const aus = r(h(NutzenAnsicht, { karte: { [V2_ECRAN_NUTZEN]: "an" } }));
    expect(aus).toMatch(/data-v2n-niveau4="" data-motor="aus"/);
    expect(aus).not.toMatch(/data-familie=/);
  });
});

describe("concept 18.6 · concept 14.5 · ⑤ interface", () => {
  const quellen = ["src/modules/v2/ansicht/nutzen/V2Nutzen.jsx", "src/modules/v2/ansicht/nutzen/schalter.js"].map(lies).join("\n");
  it("pas de <select>, pas de px sauf 1px, pas de « h » pour des heures, pas de montant", () => {
    expect(quellen).not.toMatch(/<select|"select"/);
    expect((quellen.match(/\d+(\.\d+)?px/g) || []).filter((x) => x !== "1px")).toEqual([]);
    const html = r(h(NutzenAnsicht, { karte: ALLE, eingaben: { schichten: [{ id: "s", fest: true, ausfall: "endgueltig", minuten: 120 }] }, katalog: [] }));
    expect(html).not.toMatch(/<select/);
    expect(html).not.toMatch(/\d\s?h\b/);
    expect(html).not.toMatch(/€|EUR\b/);
    expect(html).toMatch(/2 Std\./);
  });
  it("fiche de la clé : Profil en allemand, Empfehlung: an, Lohn/Projekte manuell", () => {
    const f = lies("docs/schalter/concept-v2-ecran-nutzen-1219.md");
    expect(f).toMatch(/\*\*Profil\*\* :/);
    expect(f).toMatch(/Empfehlung: an/);
    expect(f).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs/);
  });
});
