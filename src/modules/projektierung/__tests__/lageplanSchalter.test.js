// La clé projektierung:lageplan_haus_1117 : UNE clé pour tout le Lageplan du 17.11.2026, éteinte par défaut.
// Éteinte : l'écran et le PDF du Lageplan passent par le code d'avant, gardé mot pour mot (lageplanVorher/).
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { SCHALTER_LAGEPLAN_HAUS, lageplanHausAn } from "../schalter.js";
import { lageplanPdfWahl } from "../lageplanWahl.js";
import * as pdfHeute from "../lageplanPdf.js";
import * as pdfVorher from "../lageplanVorher/lageplanPdf.js";
import * as vorher from "../lageplanVorher/lageplan.js";
import * as heute from "../lageplan.js";
import { automatischEinzeichnen as autoVorher } from "../lageplanVorher/lageplanAuto.js";
import { automatischEinzeichnen as autoHeute } from "../lageplanAuto.js";
import ZeichnungVorher from "../lageplanVorher/LageplanZeichnung.jsx";
import ZeichnungHeute from "../components/LageplanZeichnung.jsx";
import { handschalterPlan } from "../handschalter.js";
import { planen } from "../logic.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";

afterEach(() => _readFromFuerBank(null));
const hier = (rel) => fileURLToPath(new URL(rel, import.meta.url));
const BILD = { breite: 1000, hoehe: 600 };

describe("① la clé", () => {
  it("éteinte par défaut ; elle ne vaut que module allumé", () => {
    expect(SCHALTER_LAGEPLAN_HAUS).toBe("projektierung:lageplan_haus_1117");
    expect(lageplanHausAn()).toBe(false);
    _readFromFuerBank({ [SCHALTER_LAGEPLAN_HAUS]: "an" });
    expect(lageplanHausAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_LAGEPLAN_HAUS]: "an" });
    expect(lageplanHausAn()).toBe(true);
  });
  it("le PDF du dossier : éteinte, les fonctions d'avant ; allumée, celles du jour", () => {
    expect(lageplanPdfWahl().lageplanSeiten).toBe(pdfVorher.lageplanSeiten);
    expect(lageplanPdfWahl().lageplanEintraege).toBe(pdfVorher.lageplanEintraege);
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_LAGEPLAN_HAUS]: "an" });
    expect(lageplanPdfWahl().lageplanSeiten).toBe(pdfHeute.lageplanSeiten);
    expect(lageplanPdfWahl().lageplanEintraege).toBe(pdfHeute.lageplanEintraege);
  });
  it("il n'y a que deux entrées au Lageplan, et les deux lisent la clé", () => {
    const bereich = readFileSync(hier("../components/ProjektierungBereich.jsx"), "utf8");
    expect(bereich).toContain("lageplanHausAn() ? <LageplanAbschnittHeute {...props} /> : <LageplanAbschnittVorher {...props} />");
    expect(bereich.match(/<LageplanAbschnittHeute/g)).toHaveLength(1);
    const pdf = readFileSync(hier("../dossierPdf.js"), "utf8");
    expect(pdf).not.toMatch(/from "\.\/lageplanPdf\.js"/);
    expect(pdf.match(/lageplanPdfWahl\(\)\./g)).toHaveLength(3);
  });
});

describe("② le code d'avant est gelé", () => {
  // L'empreinte de chaque copie : la changer, c'est changer ce que la clé éteinte montre et écrit.
  const EMPREINTE = {
    "hinweisTextVorher.js": "85a457fc9e8612d2f61ecb9759e2c75b59036d21d16b28e13ec0e319c1bf3179",
    "lageplan.js": "458960d659657211a721ff06d7ff65cda2cf0d751a91577bb2b3837433bebc85",
    "lageplanAuto.js": "b667ebf66586085fc8c1c1dc54138ef1cc95b25c925f3c17b2be545a42e2733f",
    "lageplanPdf.js": "c5f1afd24e426cc92c93d9ebefbe66df70ce64bc876abf298a20a9235a9febbe",
    "LageplanAbschnitt.jsx": "59fd57e076cc80995d0b0cc4edbb7bd468c28dad0ed0acf0a8ab7c6837641fbf",
    "LageplanZeichnung.jsx": "6b344c7fed0616e2da6e7389036449d27092ebdcdca99b4785770a831e6fe84e",
  };
  it("aucune copie n'a bougé", () => {
    for (const [datei, soll] of Object.entries(EMPREINTE)) {
      expect([datei, createHash("sha256").update(readFileSync(hier(`../lageplanVorher/${datei}`))).digest("hex")]).toEqual([datei, soll]);
    }
  });
  it("aucune copie ne touche au code du jour du Lageplan", () => {
    for (const datei of Object.keys(EMPREINTE)) {
      const text = readFileSync(hier(`../lageplanVorher/${datei}`), "utf8");
      expect(text).not.toMatch(/from "\.\.\/(lageplan|lageplanAuto|lageplanPdf|lageplanEtiketten|lageplanAnsicht)\.js"/);
      expect(text).not.toMatch(/from "[^"]*components\/Lageplan/);
    }
  });
});

describe("③ éteinte = les règles d'avant ; allumée = celles du jour", () => {
  const blatt = () => planen(siplaModell(schulfall())).blaetter[0];
  it("le même km deux fois : refusé avant, admis aujourd'hui (changement de rangée)", () => {
    const a = { x: 100, y: 300, km: 10 };
    expect(vorher.referenzSetzen(vorher.referenzSetzen(vorher.leereZeichnung(1), a), { x: 800, y: 500, km: 10 })).toEqual({ fehler: "km_doppelt", km: 10 });
    expect(heute.referenzSetzen(heute.referenzSetzen(heute.leereZeichnung(1), a), { x: 800, y: 500, km: 10 }).referenzen).toHaveLength(2);
  });
  it("sans calage : la pose automatique d'avant pose son schéma, celle du jour ne pose rien", () => {
    const m = siplaModell(schulfall()); const plan = planen(m);
    const hs = handschalterPlan(m, plan, undefined);
    const leer = { referenzen: [], versatz: {}, seite: 1 };
    const alt = autoVorher(leer, hs, BILD, {});
    const neu = autoHeute(leer, hs, BILD, {});
    expect(neu.gesetzt).toBe(0);
    expect(neu.hinweise.map((h) => h.code)).toContain("auto_eichung_fehlt");
    if (alt.gesetzt > 0) expect(alt.schematisch).toBe(true);
  });
  it("l'écran d'avant : ni images de la maison, ni gestes de taille ; l'écran du jour les porte", () => {
    const refs = [{ x: 200, y: 300, km: (blatt().kmKlein ?? 10) - 0.3 }, { x: 800, y: 300, km: (blatt().kmGross ?? 11) + 0.3 }];
    const props = { bild: "data:image/png;base64,AAAA", ...BILD, blatt: blatt(), onZeichnung: () => {}, zeichnung: { referenzen: refs, versatz: {}, seite: 1 } };
    const alt = renderToStaticMarkup(createElement(ZeichnungVorher, props));
    const neu = renderToStaticMarkup(createElement(ZeichnungHeute, props));
    expect(alt).toContain('data-anker="projektierung-lageplan-zeichnung"');
    expect(alt).not.toContain("projektierung-lageplan-groesse");
    expect(alt).not.toContain("projektierung-lageplan-fenster");
    expect(alt).not.toContain("Zeilen gezeichnet");
    expect(neu).toContain("projektierung-lageplan-groesse");
    expect(neu).toContain("projektierung-lageplan-fenster");
  });
});
