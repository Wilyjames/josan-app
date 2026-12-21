// ============================================================
//  HF 20.11 · ⑥ AUS = LA PROD (clé planung:vertrag_kontingent_durchgehend_1120 absente ou ≠ « an »).
//   · la porte d'écriture rend null SANS rien lire (Stammdaten piégées, lecture piégée) ;
//   · le hörer de la Freigabe ne part pas ; la relecture des semaines ne part pas ;
//   · jugement, texte, pastille, cellule : octet pour octet ceux d'hier (tolérance 15 en dur,
//     même si une tolérance est écrite dans la carte ; pas de « Freigabe im Bereich … ») ;
//   · KontingentMarke avec `kontext` = sans `kontext` (même HTML) ;
//   · App.jsx : la section « Planung nach Vertrag » n'est montée que sous la clé ; la section
//     « Wochenkontingent ohne Vertrag » d'hier reste montée sous AUS ; la porte du dépôt ne
//     charge le module que sous la clé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { kontingentZelle, kontingentUrteil, kontingentText, kontingentFuerName, kontingentToleranz, kontingentFreigabeVormerken,
  _kontingentFreigabenLeeren, _kontingentRegelungLokalLeeren, kontingentRegelungGesetzt, kontingentSperreAn } from "../../lib/planung/vertragsKontingent.js";
import { kontingentSchreibTor, kontingentDurchgehendMerken, _durchgehendFuerBank, _durchgehendLetzteSpeicherung } from "../../lib/planung/kontingentDurchgehend.js";
import KontingentMarke from "../../modules/einsatzsteuerung/components/KontingentMarke.jsx";
import { NAME, MI, woche, mitMittwoch, SD, karte } from "./_welt.js";

const falle = new Proxy({}, { get() { throw new Error("Stammdaten gelesen unter AUS"); } });
let gelesen = 0, geschrieben = 0;
beforeEach(() => { _kontingentFreigabenLeeren(); _kontingentRegelungLokalLeeren(); gelesen = 0; geschrieben = 0;
  _durchgehendFuerBank({ lesen: async () => { gelesen += 1; return []; }, setzen: async () => { geschrieben += 1; return {}; }, sd: falle }); });
afterEach(() => { schalterLeserSetzen(null); _durchgehendFuerBank({ sd: null }); });

describe("⑥ AUS = la prod", () => {
  for (const [nom, k] of [["clé absente", karte({ durchgehend: false, toleranz: "5" })], ["clé « ein »", { ...karte({ durchgehend: false, toleranz: "5" }), "planung:vertrag_kontingent_durchgehend_1120": "ein" }]]) {
    it(`${nom} : porte null sans rien lire ; hörer et relecture muets`, async () => {
      schalterLeserSetzen(() => k);
      expect(await kontingentSchreibTor({ alt: woche("07:00-11:00"), neu: mitMittwoch(woche("07:00-11:00")), sd: falle })).toBe(null);
      expect(kontingentDurchgehendMerken({ sd: falle, weeks: [woche()] })).toBe(null);
      kontingentFreigabeVormerken({ maRef: "ma-v-1", woche: "x", name: NAME, von: "EL" });
      await _durchgehendLetzteSpeicherung();
      expect([gelesen, geschrieben]).toEqual([0, 0]);
      expect(kontingentToleranz()).toBe(null);
    });
    it(`${nom} : jugement, texte, cellule et pastille d'hier (15 % en dur)`, () => {
      schalterLeserSetzen(() => k);
      const u = kontingentUrteil(SD(), SD().mitarbeiter[0], 708, null);
      expect(Object.keys(u)).toEqual(["stufe", "sollMin", "istMin", "prozent", "quelle"]);
      expect(kontingentText(u)).toBe("11,8 h / 10,0 h Vertrag (+18 %) — über dem Toleranzbereich 15 %");
      const z = kontingentZelle({ week: woche("07:00-10:48"), bi: 1, pi: 0, d: MI, feld: "gemeldet", wert: NAME, sd: SD(), drole: "teamleiter", recht: () => false });
      expect(z.text).toBe("11,8 h / 10,0 h Vertrag (+18 %) — über dem Toleranzbereich 15 % — Einplanung gesperrt — Freigabe durch die Einsatzleitung nötig");
      const p = kontingentFuerName({ week: mitMittwoch(woche("07:00-10:12")), sd: SD(), name: NAME });
      expect(p).toEqual({ stufe: "toleranz", sollMin: 600, istMin: 672, prozent: expect.any(Number), quelle: "eigen" });
      const kontext = { name: NAME, week: woche(), sd: SD(), drole: "einsatzleiter", oeffnen: () => {} };
      expect(renderToStaticMarkup(h(KontingentMarke, { urteil: p, kontext }))).toBe(renderToStaticMarkup(h(KontingentMarke, { urteil: p })));
      expect(renderToStaticMarkup(h(KontingentMarke, { urteil: p }))).toMatch(/^<span class="wchip amber kontingent-marke"/);
    });
  }
  it("un réglage enregistré dans cet onglet ne vaut pas sous AUS", () => {
    schalterLeserSetzen(() => karte({ durchgehend: false, sperre: false }));
    kontingentRegelungGesetzt({ sperre: true, toleranz: 3 });
    expect(kontingentSperreAn()).toBe(false);
    expect(kontingentToleranz()).toBe(null);
  });
  it("App.jsx et la porte du dépôt : tout est derrière la clé", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(app).toContain('{view==="stamm"&&kontingentAn()&&kontingentDurchgehendAn()&&<Sec anker="stammdaten.planung_nach_vertrag"');
    expect(app).toContain('{!kontingentDurchgehendAn()&&<>{view==="stamm"&&kontingentAn()&&<Sec anker="stammdaten.wochenkontingent"');
    expect(app).toContain("kontext={kontingentDurchgehendAn()?{");
    expect(app).toContain("if(fg&&!kontingentDurchgehendAn())logEreignis(kontingentFreigabeEreignis(fg,kz.urteil))");
    const repo = fs.readFileSync(path.join(process.cwd(), "src/data/repositories/planung.js"), "utf8");
    expect(repo).toContain('(_t37Karte() || {})["planung:vertrag_kontingent_durchgehend_1120"] === "an" ? await (await import("../../lib/planung/kontingentDurchgehend.js")).kontingentSchreibTor(');
  });
});
