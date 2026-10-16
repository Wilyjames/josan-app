//  S059-1 / S058-8 (MEDIUM) — un telechargement se disait « In der App
//  versendet ».
//
//  Deux chemins menaient a la meme situation `app_gesendet` :
//    ① la marque de distribution, des que `weg` n'etait pas TEILEN — donc
//       HERUNTERLADEN compris ;
//    ② le journal de circulation, quand le seul fait releve etait un
//       telechargement.
//  Dans les deux cas l'ecran affichait « In der App versendet » d'une piece
//  que l'app n'avait jamais envoyee : elle avait seulement ete descendue sur un
//  appareil. Un fait de plus que ce qui a ete observe, exactement ce que le
//  §3.4 interdit (« Le Cockpit ne deduit ni reception ni lecture »).
//
//  Un telechargement tombe desormais sur `zu_senden` — « Noch nicht
//  versendet », qui est VRAI : rien n'est parti par l'app. Le fait lui-meme
//  reste dans la preuve (`weg`, `am`, `von`).
import { describe, it, expect } from "vitest";
import { dokumentDimensionen, VERTEIL_WEG, UMLAUF_ART } from "../../../lib/dokument/vertrauen.js";

const GABARIT = { id: "g1", version: 1, zonen: [], seiten: 1, unterschriften: [], abschnitte: [] };
const dok = (extra) => ({
  id: "d-1", wurzel: "d-1", version: 1, vorlage: "ln", vorlageVersion: "1",
  zustand: "gesendet", ...extra,
});
const umlaufDim = (extra) => dokumentDimensionen(dok(extra), GABARIT).umlauf;

describe("S059-1 / S058-8 — un telechargement n'est pas un envoi dans l'app", () => {
  it("la marque de distribution par telechargement ne dit pas « versendet »", () => {
    const u = umlaufDim({
      verteilt: { am: "2026-10-07T08:00:00Z", von: "m-chef", weg: VERTEIL_WEG.HERUNTERLADEN, dateiId: "f1" },
    });
    expect(u.lage).not.toBe("app_gesendet");
    expect(u.satz).not.toBe("In der App versendet");
    //  Le fait n'est pas perdu pour autant.
    expect(u.nachweis.weg).toBe(VERTEIL_WEG.HERUNTERLADEN);
    expect(u.nachweis.am).toBe("2026-10-07T08:00:00Z");
  });

  it("un envoi par l'app, lui, dit bien « versendet »", () => {
    const u = umlaufDim({
      verteilt: { am: "2026-10-07T08:00:00Z", von: "m-chef", weg: VERTEIL_WEG.APP, dateiId: "f1" },
    });
    expect(u.lage).toBe("app_gesendet");
    expect(u.satz).toBe("In der App versendet");
  });

  it("un partage demande garde sa propre phrase", () => {
    const u = umlaufDim({
      verteilt: { am: "2026-10-07T08:00:00Z", von: "m-chef", weg: VERTEIL_WEG.TEILEN, dateiId: "f1" },
    });
    expect(u.lage).toBe("teilen_angefragt");
  });

  it("le journal qui ne porte qu'un telechargement ne dit pas « versendet »", () => {
    const u = umlaufDim({
      umlauf: [{ art: UMLAUF_ART.HERUNTERGELADEN, am: "2026-10-07T08:00:00Z", von: "m-chef", version: 1 }],
    });
    expect(u.lage).not.toBe("app_gesendet");
    expect(u.satz).not.toBe("In der App versendet");
    expect(u.nachweis.weg).toBe(VERTEIL_WEG.HERUNTERLADEN);
  });

  it("le journal qui porte un envoi dit « versendet »", () => {
    const u = umlaufDim({
      umlauf: [{ art: UMLAUF_ART.GESENDET, am: "2026-10-07T08:00:00Z", von: "m-chef", version: 1, anzahl: 2 }],
    });
    expect(u.lage).toBe("app_gesendet");
  });
});
