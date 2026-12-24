// ============================================================
//  ZWILLING · T13 — zwilling:katalog_1204, AUS À L'OCTET (M10, 04.12). Les empreintes md5 (fixtures/zwilling-katalog-1204-aus.json)
//  ont été prises sur la BASE 05c911c11 (m3/train13-1204, AVANT tout changement de katalog.js) avec les scènes de
//  _katalog-1204-szenen.js : les sorties de katalog.js (catalogue, étapes, niveaux, chaînes, liens, contrôle), du réseau
//  (ausfuehrendeKette), du lot L (lernSicht, schrittSchutz : garde-fous client), de l'Entlastung (lue, non lue), et les rendus
//  React des lots L et QV-2 (clés de ces lots « an »). Paires base ↔ branche sous chaque forme d'AUS de la clé (absente,
//  « aus », « AN », « true », « », « ein ») ; le catalogue 1204 n'est jamais construit sous AUS. Sous « an », les sorties
//  qui lisent le catalogue CHANGENT (contre-épreuve). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { SZENEN, RENDER, KATALOG_1204_SCHALTER_NAME } from "./_katalog-1204-szenen.js";
import { KATALOG_1204_SCHALTER, katalog1204Gebaut, katalogQuelle } from "../katalog.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/zwilling-katalog-1204-aus.json"), "utf8"));
/** Ordre du Chef, 24.12.2026 (683a9f62337 : plus de minimum de 5 cas dans zwillingLernen.js) : ces écrans changent aussi clé AUS, comme dans
 *  zwilling-lernen-komplett-1204-aus.test.jsx. Leur empreinte est celle du 24.12 ; toutes les autres restent celles de la base. */
Object.assign(BASIS.szenen, {
  lernen: { md5: "353de5f0a92d472044cce795f7712894", laenge: 5322 },
});
Object.assign(BASIS.render, {
  lernen_cockpit: { md5: "5c7127bb07851e16de9e873bf8f028eb", laenge: 26883 },
  lernen_tab: { md5: "08a953e0a07b2348bfb5fa900ea348f0", laenge: 26944 },
});
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const AUS = [undefined, "aus", "AN", "true", "", "ein"];
const karte = (w) => (w === undefined ? {} : { [KATALOG_1204_SCHALTER]: w });

describe("zwilling:katalog_1204 — AUS = la base 05c911c11 à l'octet", () => {   // Z (15.12, comme FUSION 7773d79c84) : horloge FIGÉE au 04.12.2026 12:00Z — le rendu qv2_leitung_tab trie par âge relatif à « maintenant » ; depuis le 15.12 l'ordre change (rouge sans changement de corps) ; assertions et fixtures inchangées
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-04T12:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });
  it("la clé, et l'empreinte prise sur la base", () => {
    expect(KATALOG_1204_SCHALTER).toBe("zwilling:katalog_1204");
    expect(KATALOG_1204_SCHALTER_NAME).toBe(KATALOG_1204_SCHALTER);
    expect(BASIS.basis).toBe("05c911c11");
    expect(Object.keys(BASIS.szenen)).toEqual(Object.keys(SZENEN));
    expect(Object.keys(BASIS.render)).toEqual(Object.keys(RENDER));
  });
  for (const [name, f] of Object.entries(SZENEN)) {
    it(`${name} : clé absente / « aus » / « AN » / « true » / « » / « ein » → md5 de la base`, () => {
      for (const w of AUS) {
        const h = f(karte(w));
        expect({ md5: md5(h), laenge: h.length }, `${name} ${String(w)}`).toEqual(BASIS.szenen[name]);
      }
    });
  }
  for (const [name, f] of Object.entries(RENDER)) {
    it(`rendu ${name} : sous toute forme d'AUS → md5 de la base`, () => {
      for (const w of AUS) {
        const h = f(karte(w));
        expect({ md5: md5(h), laenge: h.length }, `${name} ${String(w)}`).toEqual(BASIS.render[name]);
      }
    });
  }
  it("sous AUS, le catalogue 1204 n'a jamais été construit (aucun double chargement) ; la source lue est le 28.11", () => {
    expect(katalog1204Gebaut()).toBe(false);
    for (const w of AUS) expect(SZENEN.katalog(karte(w)).length).toBe(BASIS.szenen.katalog.laenge);
    expect(katalogQuelle()).toBe("2811");
    expect(katalog1204Gebaut()).toBe(false);
  });
  it("contre-épreuve « an » : catalogue, réseau, L et garde-fous changent ; l'Entlastung (aucune étape Q-E de l'Einsatzleitung) non", () => {
    const an = karte("an");
    for (const n of ["katalog", "netz", "lernen", "schutz"]) expect(md5(SZENEN[n](an)), n).not.toBe(BASIS.szenen[n].md5);
    expect(md5(SZENEN.lernenNichtGelesen(an))).toBe(BASIS.szenen.lernenNichtGelesen.md5);
    expect(md5(SZENEN.entlastung(an))).toBe(BASIS.szenen.entlastung.md5);
    expect(md5(SZENEN.entlastungNichtGelesen(an))).toBe(BASIS.szenen.entlastungNichtGelesen.md5);
    expect(katalog1204Gebaut()).toBe(true);
  });
});
