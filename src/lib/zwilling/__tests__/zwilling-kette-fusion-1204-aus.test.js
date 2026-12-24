// ============================================================
//  ZWILLING · T12 — zwilling:kette_fusion_1204, AUS À L'OCTET (M10, 04.12). Les empreintes md5
//  (fixtures/zwilling-kette-fusion-1204-aus.json) ont été prises sur la BASE b65216a37e (prod ecb654f141 + T13 79caa9e894),
//  AVANT tout changement de katalog.js et de NetzCockpit.jsx, avec les scènes de _kette-fusion-1204-szenen.js : toutes les
//  sorties de katalog.js, du réseau, du lot L, de l'Entlastung et des garde-fous client, et les rendus React des lots L et QV-2
//  (dont le Cockpit de la Leitung, où la carte du lot se monte), sous le catalogue du 28.11 ET sous celui du 04.12.
//  Paires base ↔ branche sous chaque forme d'AUS de la clé (absente, « aus », « AN », « true », « », « ein »).
//  Sous « an » : seul le Cockpit de la Leitung change (la carte repliée en plus), rien d'autre. DONNÉES INVENTÉES.
//  Reprise de l'empreinte (sur la base seulement) : FUSION_FIXTURE_SCHREIBEN=1.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { SZENEN, FUSION_SCHALTER_NAME } from "./_kette-fusion-1204-szenen.js";

const DATEI = path.join(process.cwd(), "src/lib/zwilling/__tests__/fixtures/zwilling-kette-fusion-1204-aus.json");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const AUS = [undefined, "aus", "AN", "true", "", "ein"];
const karte = (w) => (w === undefined ? {} : { [FUSION_SCHALTER_NAME]: w });
const SCHREIBEN = process.env.FUSION_FIXTURE_SCHREIBEN === "1";

if (SCHREIBEN) {
  const szenen = Object.fromEntries(Object.entries(SZENEN).map(([n, f]) => { const h = f({}); return [n, { md5: md5(h), laenge: h.length }]; }));
  fs.writeFileSync(DATEI, `${JSON.stringify({ basis: process.env.FUSION_FIXTURE_BASIS || "", szenen }, null, 1)}\n`);
}
const BASIS = JSON.parse(fs.readFileSync(DATEI, "utf8"));
/** Ordre du Chef, 24.12.2026 (683a9f62337 : plus de minimum de 5 cas dans zwillingLernen.js) : ces écrans changent aussi clé AUS, comme dans
 *  zwilling-lernen-komplett-1204-aus.test.jsx. Leur empreinte est celle du 24.12 ; toutes les autres restent celles de la base. */
Object.assign(BASIS.szenen, {
  k2811_lernen: { md5: "353de5f0a92d472044cce795f7712894", laenge: 5322 },
  k2811_rendu_lernen_cockpit: { md5: "5c7127bb07851e16de9e873bf8f028eb", laenge: 26883 },
  k2811_rendu_lernen_tab: { md5: "08a953e0a07b2348bfb5fa900ea348f0", laenge: 26944 },
  k1204_lernen: { md5: "4a03a1a757a9c7f2fe92eb3395fcc9bb", laenge: 5334 },
  k1204_rendu_lernen_cockpit: { md5: "5c7127bb07851e16de9e873bf8f028eb", laenge: 26883 },
  k1204_rendu_lernen_tab: { md5: "08a953e0a07b2348bfb5fa900ea348f0", laenge: 26944 },
});
/** Les scènes où la carte du lot se monte sous « an » : les 5 rendus du Cockpit de la Leitung (lots L et QV-2), sous les deux catalogues.
 *  Partout ailleurs (onglet sans Cockpit, Einsatzleitung, Abteilung, Büro, sorties pures) : rien. */
const COCKPIT = ["lernen_cockpit", "lernen_cockpitNichtGelesen", "lernen_cockpitOhneMessungKey", "lernen_tab", "qv2_leitung_cockpit"];
const MIT_KARTE = ["k2811", "k1204"].flatMap((st) => COCKPIT.map((n) => `${st}_rendu_${n}`));

describe("zwilling:kette_fusion_1204 — AUS = la base b65216a37e à l'octet", () => {   // FUSION (15.12, ordre DOK) : horloge FIGÉE au 04.12.2026 12:00Z — la liste du Motor se trie par âge relatif à « maintenant » ; depuis le 15.12 l'ordre change (rouge sans changement de corps) ; assertions inchangées
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-04T12:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });
  it("la clé, et l'empreinte prise sur la base", async () => {
    expect(BASIS.basis).toBe("b65216a37e");
    expect(Object.keys(BASIS.szenen)).toEqual(Object.keys(SZENEN));
    expect(MIT_KARTE).toHaveLength(10);
    for (const n of MIT_KARTE) expect(Object.keys(SZENEN), n).toContain(n);
    const { FUSION_SCHALTER } = await import("../katalogFusion.js");
    expect(FUSION_SCHALTER).toBe(FUSION_SCHALTER_NAME);
  });
  for (const [name, f] of Object.entries(SZENEN)) {
    it(`${name} : clé absente / « aus » / « AN » / « true » / « » / « ein » → md5 de la base`, () => {
      for (const w of AUS) {
        const h = f(karte(w));
        expect({ md5: md5(h), laenge: h.length }, `${name} ${String(w)}`).toEqual(BASIS.szenen[name]);
      }
    });
  }
  it("« an » sans tagesbericht:netz : le rendu sans la clé du lot, à l'octet", () => {
    for (const n of MIT_KARTE) {
      expect(SZENEN[n]({ [FUSION_SCHALTER_NAME]: "an", "tagesbericht:netz": "aus" }), n).toBe(SZENEN[n]({ "tagesbericht:netz": "aus" }));
    }
  });
  it("contre-épreuve « an » : seul le Cockpit de la Leitung change (la carte repliée en plus) ; toutes les autres scènes = la base", () => {
    const an = karte("an");
    for (const [name, f] of Object.entries(SZENEN)) {
      const h = f(an);
      if (!MIT_KARTE.includes(name)) { expect({ md5: md5(h), laenge: h.length }, name).toEqual(BASIS.szenen[name]); continue; }
      expect(md5(h), name).not.toBe(BASIS.szenen[name].md5);
      expect(h).toContain('data-cockpit="kette-fusion"');
      expect(h).not.toContain('data-fusion="ergebnis"');   // repliée : rien n'est calculé ni lu au rendu
      const ohne = h.replace(/<div style="[^"]*" data-cockpit="kette-fusion">.*?<\/button><\/div>/, "");
      expect({ md5: md5(ohne), laenge: ohne.length }, `${name} sans la carte`).toEqual(BASIS.szenen[name]);   // seul ajout : la carte
    }
  });
});
