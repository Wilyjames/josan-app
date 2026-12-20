// C2-BESOINS (compte 2) — concept 17.3 : ansicht/schalter.js expose v2SichtbarFuer (pilote par profil) sans rien changer
// aux lecteurs d'écran existants. TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as S from "../schalter.js";
import { v2SichtbarFuer as tor } from "../../pilot/profilTor.js";

afterEach(() => schalterLeserSetzen(null));
const karte = (k) => schalterLeserSetzen(() => k);

describe("concept 17.3 — ansicht/schalter.js · v2SichtbarFuer", () => {
  it("c'est la porte de pilot/profilTor.js, rien d'autre", () => {
    expect(S.v2SichtbarFuer).toBe(tor);
  });
  it("clé maître AUS : identique à la lecture d'écran d'aujourd'hui, pour chaque écran et chaque valeur", () => {
    const ECRANE = [S.V2_ECRAN_LAGE, S.V2_ECRAN_WOCHENPLAN, S.V2_ECRAN_DOSSIER, S.V2_ECRAN_VERGLEICH, S.V2_ECRAN_KRISE, S.V2_ECRAN_SELBST, S.V2_ECRAN_STADT];
    for (const v of [undefined, "an", "aus", "pilot", "AN"]) {
      for (const k of ECRANE) {
        karte(v === undefined ? {} : { [k]: v });
        const heute = { lage: S.v2LageAn(), wp: S.v2WochenplanAn(), d: S.v2DossierAn(), v: S.v2VergleichAn(), kr: S.v2KriseAn(), s: S.v2SelbstAn(), st: S.v2StadtAn() };
        for (const p of ["chefin", "einsatzleiter", "mitarbeiter"]) expect([k, v, p, S.v2SichtbarFuer(k, p)]).toEqual([k, v, p, v === "an"]);
        expect(Object.values(heute).filter(Boolean).length).toBe(v === "an" ? 1 : 0);
      }
    }
  });
  it("les lecteurs d'écran existants sont inchangés (mêmes noms exportés, plus deux : v2SichtbarFuer, v2SichtbarFuerIch)", () => {
    expect(Object.keys(S).sort()).toEqual(["V2_ECRAN_DOSSIER", "V2_ECRAN_KRISE", "V2_ECRAN_LAGE", "V2_ECRAN_SELBST", "V2_ECRAN_STADT", "V2_ECRAN_VERGLEICH", "V2_ECRAN_WOCHENPLAN",
      "v2DossierAn", "v2KriseAn", "v2LageAn", "v2SelbstAn", "v2SichtbarFuer", "v2SichtbarFuerIch", "v2StadtAn", "v2VergleichAn", "v2WochenplanAn"]);
  });
});
