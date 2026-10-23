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
//  Un telechargement tombe desormais sur sa situation PROPRE,
//  `heruntergeladen` — « Heruntergeladen — eine Zustellung ist damit nicht
//  belegt » : elle dit le fait observe (la piece est sortie) sans promettre la
//  remise que personne n'a vue. « zu_senden » disait vrai sur l'app et faux
//  sur le fait ; cette phrase-la dit vrai sur les deux. Les cinq traductions
//  sont posees par la coordination (664fe5fd1), donc la cle est vive.
//  Le fait lui-meme reste dans la preuve (`weg`, `am`, `von`).
import { describe, it, expect } from "vitest";
import { dokumentDimensionen, VERTEIL_WEG, UMLAUF_ART, DIMENSION_LAGEN, DIMENSION_SATZ } from "../../../lib/dokument/vertrauen.js";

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
    //  Et elle dit SA situation, pas celle du voisin : ni l'envoi qui n'a pas
    //  eu lieu, ni « rien n'est parti » alors que la piece est sortie.
    expect(u.lage).toBe("heruntergeladen");
    expect(u.satz).toBe("Heruntergeladen — eine Zustellung ist damit nicht belegt");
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
    expect(u.lage).toBe("heruntergeladen");
    expect(u.satz).toBe("Heruntergeladen — eine Zustellung ist damit nicht belegt");
    expect(u.nachweis.weg).toBe(VERTEIL_WEG.HERUNTERLADEN);
  });

  it("le journal qui porte un envoi dit « versendet »", () => {
    const u = umlaufDim({
      umlauf: [{ art: UMLAUF_ART.GESENDET, am: "2026-10-07T08:00:00Z", von: "m-chef", version: 1, anzahl: 2 }],
    });
    expect(u.lage).toBe("app_gesendet");
  });

  //  Le vocabulaire des situations est FERME : une situation qui n'est pas
  //  declaree rougit au banc `wortlaut-263`, et une situation sans phrase
  //  s'afficherait vide. Les deux listes doivent donc porter la nouvelle.
  it("la nouvelle situation est declaree et porte sa phrase", () => {
    expect(DIMENSION_LAGEN.umlauf).toContain("heruntergeladen");
    expect(DIMENSION_SATZ["umlauf.heruntergeladen"]).toBeTruthy();
    //  Elle ne reprend la phrase d'aucune autre situation : chacune dit son
    //  propre fait.
    const andere = Object.entries(DIMENSION_SATZ)
      .filter(([k]) => k !== "umlauf.heruntergeladen").map(([, v]) => v);
    expect(andere).not.toContain(DIMENSION_SATZ["umlauf.heruntergeladen"]);
  });
});
