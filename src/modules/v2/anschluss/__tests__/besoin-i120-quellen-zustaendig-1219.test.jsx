// BESOIN I120 (02) — compte 2 pour le compte 1 (zone v2/anschluss) : concept 13.6 « l'écran des sources indique le service
// responsable et la dernière tentative ». La dernière tentative était là (R3) ; le service responsable (zeit/voreinstellung.js,
// Einsatzleitung = un profil, jamais une personne) n'était monté nulle part. Clé fix:v2_quellen_zustaendig_1219 : AUS = bandeau
// identique à l'octet ; AN = une ligne « Zuständig für den Wochenplan: Einsatzleitung ». UTC ET Europe/Berlin.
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
// 22.12 (C2-GARDES-RETRAIT-4, point 2) : empreintes figées (436faa2846) retirées ; ① et ③ comparent au rendu actuel sans la clé.
const BASIS = { "concept:v2_echte_daten_1217": "an", [V2_QUELLEN_ZEIT]: "an" };

describe("BESOIN I120 (02) · QuellenBand : service responsable (13.6)", () => {
  it("① clé AUS (absente, « aus », true) : bandeau identique, aucune ligne Zuständig", () => {
    alsProfil("einsatzleiter");
    const hier = bild(BASIS);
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
    const ohne = bild({ "concept:v2_echte_daten_1217": "an" });
    expect(ohne).not.toContain("data-v2-zustaendig");
    expect(bild({ "concept:v2_echte_daten_1217": "an", [V2_QUELLEN_ZUSTAENDIG]: "an" })).toBe(ohne);
  });
});
