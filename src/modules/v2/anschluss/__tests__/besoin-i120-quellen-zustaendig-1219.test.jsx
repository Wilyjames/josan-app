// BESOIN I120 (02) — compte 2 pour le compte 1 (zone v2/anschluss) : concept 13.6 « l'écran des sources indique le service
// responsable et la dernière tentative ». La dernière tentative était là (R3) ; le service responsable (zeit/voreinstellung.js,
// Einsatzleitung = un profil, jamais une personne) n'était monté nulle part. Clé fix:v2_quellen_zustaendig_1219 : AUS = bandeau
// identique à l'octet ; AN = une ligne « Zuständig für den Wochenplan: Einsatzleitung ». UTC ET Europe/Berlin.
import { createHash } from "node:crypto";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { _zusatzLeeren } from "../zusatz.js";
import { V2_QUELLEN_ZEIT } from "../quellenZeit.js";
import { QuellenBand, V2_QUELLEN_ZUSTAENDIG } from "../QuellenBand.jsx";
import { VOREINSTELLUNG } from "../../zeit/voreinstellung.js";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";

const AN = () => true;
const T0 = Math.floor(Date.UTC(2026, 11, 15, 7, 30) / 60000);
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _zusatzLeeren(); });
const bild = (k) => { schalterLeserSetzen(() => k); appStandMelden(echtStand(), { an: AN, jetzt: () => T0 }); const x = r(h(QuellenBand)); _appStandLeeren(); return x; };
const sha = (x) => createHash("sha256").update(x).digest("hex");
// Empreintes du bandeau sur la tête 436faa2846 (avant le patch) : R3 AN, puis R3 AUS — 33fba912a9…, 9417fb5215….
// K-CORR-PREEX-C (20.12) : V2 R2 R-2 (c88bbb7330, puis 1a81538f91 dans echt.js) écrit « Fahrzeug: nicht geprüft (Fahrzeuge nicht
// gelesen) » au lieu de « Fahrzeug: 0 von 5 Schichten geprüft (…) ». Recalcul : l'ancien rendu (echt.js de c88bbb7330^, mêmes
// empreintes qu'avant) avec cette seule substitution donne À L'OCTET le rendu de la tête ; rien d'autre ne change.
const HIER = ["dbf014977d5f858de06e357932297f519e37c09250b29badec7d89fb895aa816", "fe3cb539bc21675cf809e52c51a2da6cdf2c28919ca52c1122419fd8a71f8da2"];
const BASIS = { "concept:v2_echte_daten_1217": "an", [V2_QUELLEN_ZEIT]: "an" };

describe("BESOIN I120 (02) · QuellenBand : service responsable (13.6)", () => {
  it("① clé AUS (absente, « aus », true) : bandeau identique, aucune ligne Zuständig", () => {
    alsProfil("einsatzleiter");
    const hier = bild(BASIS);
    expect(sha(hier)).toBe(HIER[0]);
    expect(hier).not.toContain("data-v2-zustaendig");
    for (const w of ["aus", true]) expect(bild({ ...BASIS, [V2_QUELLEN_ZUSTAENDIG]: w })).toBe(hier);
  });
  it("② clé AN : « Zuständig für den Wochenplan: Einsatzleitung » à côté de la dernière tentative ; aucun nom de personne", () => {
    alsProfil("einsatzleiter");
    const x = bild({ ...BASIS, [V2_QUELLEN_ZUSTAENDIG]: "an" });
    expect(x).toContain(`data-v2-zustaendig="">Zuständig für den Wochenplan: ${VOREINSTELLUNG.zustaendig.text}</p>`);
    expect(x).not.toMatch(/MA-0\d|e0\d/);
    expect(x).not.toContain("<select");
  });
  it("③ sans R3 (concept:v2_quellen_zeit_1218 AUS) : rien, même clé AN", () => {
    alsProfil("einsatzleiter");
    expect(sha(bild({ "concept:v2_echte_daten_1217": "an", [V2_QUELLEN_ZUSTAENDIG]: "an" }))).toBe(HIER[1]);
  });
});
