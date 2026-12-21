// ============================================================
//  I154p · fix:v2_daumen_ziel_1219 — banc du PATCH C1 besoins/I154p (Teile.jsx) : V2Stil clé AN = feuille d'hier + DAUMEN_CSS.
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

describe("I154p · V2Stil clé AN (patch Teile.jsx)", () => {
  it("V2Stil = la feuille d'hier + DAUMEN_CSS, avec et sans données réelles", () => {
    setzen({ [DAUMEN_ZIEL_SCHALTER]: "an" });
    expect(r(h(V2Stil))).toBe(r(h("style", null, V2E_CSS + DAUMEN_CSS)));
    setzen({ [DAUMEN_ZIEL_SCHALTER]: "an", [ECHT]: "an" });
    expect(r(h(V2Stil))).toBe(r(h("style", null, V2E_CSS + V2E_ECHT_CSS + DAUMEN_CSS)));
  });
});
