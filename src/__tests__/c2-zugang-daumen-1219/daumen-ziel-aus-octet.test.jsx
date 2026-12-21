// ============================================================
//  I154p · fix:v2_daumen_ziel_1219 — preuve « AUS = octet », AN, fiche.
//   ① clé AUS (absente, « aus », « AUS », « », « true », « ein ») : daumenCss() = "" ; la feuille de V2Stil = celle d'hier, à
//      l'octet : V2E_CSS (sha256 de la prod 0cfa530676) seule, ou V2E_CSS + V2E_ECHT_CSS si echte_daten est AN ;
//   ② clé AN : daumenCss() = DAUMEN_CSS ; ≥ 2.75rem, aucun px, « :root .v2e » devant (V2Stil AN : banc du patch C1) ;
//   ③ la fiche docs/schalter/fix-v2-daumen-ziel-1219.md : Profil (allemand), Empfehlung: an, Rückweg, Lohn/Projekte, Standardwerte.
//  Ce banc ne lit QUE la fiche (pas de parcours de src/). Rejoué en UTC et Europe/Berlin, sous paie-garde.wache.mjs
//  (voie a C1 08:00Z : le chargement transitif est toléré ; aucune lecture directe de paie).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect, afterEach, vi } from "vitest";
// Sous paie-garde.wache.mjs : data/backendFlag.js (→ lib/roles.js) importe trois modules de paie ; doubles vides (fabrique vi.mock,
// fichiers jamais ouverts). Aucun calcul de paie n'est en jeu dans ce banc.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [] }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheideQuelle: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { V2E_CSS, V2E_ECHT_CSS } from "../../modules/v2/ansicht/stil.js";
import { V2Stil } from "../../modules/v2/ansicht/Teile.jsx";
import { DAUMEN_CSS, daumenCss } from "../../modules/v2/ansicht/daumen/stil.js";
import { DAUMEN_ZIEL_SCHALTER, daumenZielAn } from "../../modules/v2/ansicht/daumen/schalter.js";

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
const PROD_V2E = "90785aab3bb257339a8da69b54607212cd421c8eda78fa1ad61e5c29c5a60253";   // git show 0cfa530676:src/modules/v2/ansicht/stil.js → V2E_CSS
const ECHT = "concept:v2_echte_daten_1217";
const setzen = (k) => { _readFromFuerBank(k); schalterLeserSetzen(() => k); };
afterEach(() => { _readFromFuerBank({}); schalterLeserSetzen(null); });

describe("I154p · fix:v2_daumen_ziel_1219", () => {
  it("① clé AUS : V2Stil rend la feuille d'hier, à l'octet", () => {
    expect(sha(V2E_CSS)).toBe(PROD_V2E);
    for (const w of [undefined, "aus", "AUS", "", "true", "ein"]) {
      for (const echt of [false, true]) {
        const k = { ...(w === undefined ? {} : { [DAUMEN_ZIEL_SCHALTER]: w }), ...(echt ? { [ECHT]: "an" } : {}) };
        setzen(k);
        expect(daumenZielAn(), String(w)).toBe(false);
        expect(daumenCss()).toBe("");
        expect(r(h(V2Stil)), `${w} · echt ${echt}`).toBe(r(h("style", null, echt ? V2E_CSS + V2E_ECHT_CSS : V2E_CSS)));
      }
    }
  });
  it("② clé AN : daumenCss() = DAUMEN_CSS ; 2.75rem, aucun px, :root .v2e (V2Stil AN : banc du patch C1 daumen-v2stil-an)", () => {
    setzen({ [DAUMEN_ZIEL_SCHALTER]: "an" });
    expect(daumenZielAn()).toBe(true);
    expect(daumenCss()).toBe(DAUMEN_CSS);
    expect(DAUMEN_CSS).toContain(":root .v2e :is(button,summary,[role=button]){min-height:2.75rem;min-width:2.75rem}");
    expect(DAUMEN_CSS).not.toMatch(/\dpx/);
  });
  it("③ la fiche", () => {
    const f = fs.readFileSync(path.join(process.cwd(), "docs/schalter/fix-v2-daumen-ziel-1219.md"), "utf8");
    expect(f).toContain(DAUMEN_ZIEL_SCHALTER);
    expect(f).toMatch(/\*\*Profil\*\* :/);
    expect(f).toMatch(/Empfehlung: an/);
    expect(f).toMatch(/\*\*Rückweg\*\*/);
    expect(f).toContain("Lohn/Projekte : manuell, auf Wunsch des Chefs");
    expect(f).toMatch(/Standardwerte/);
  });
});
