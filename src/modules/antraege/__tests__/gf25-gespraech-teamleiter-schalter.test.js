// GF-25 (train 42) · « LE TEAMLEITER NE DÉCIDE AUCUN ANTRAG » — derrière l'interrupteur AUS
// `read_from["antraege:gespraech_teamleiter"] = "an"`.
//
// Source de la décision : maquette kommunikation/p/team-app.html:1864 (« Urlaub, Mitarbeitergespräch
// et Sonstiges → Geschäftsführung ou Administrator ; le Teamleiter ne décide AUCUN Antrag »),
// confirmée par CHEFS-1111/DECISIONS-1111.md:13 (« l'ordre du 24.10, le plus récent, prime »).
// S30.fix.json:62 disait l'inverse (Teamleiter décideur) : il est plus ancien.
//
// Ce banc tient les trois promesses de l'interrupteur :
//   ① AUS = la prod d'aujourd'hui, octet pour octet (c'est l'état par défaut : carte vide = AUS) ;
//   ② EIN = Gespräch et Sonstiges ne vont plus au Teamleiter, et RIEN D'AUTRE ne bouge ;
//   ③ le DROIT NOMMÉ l'emporte toujours — un Teamleiter à qui la Matrix donne
//      `sonder.antrag_sonstige` garde la main sous EIN (aucun droit retiré sans interrupteur AUS).
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { kannBearbeiten, entscheidRecht, GESPRAECH_TEAMLEITER_SCHALTER } from "../logic.js";

const ein = () => schalterLeserSetzen(() => ({ [GESPRAECH_TEAMLEITER_SCHALTER]: "an" }));
const TYPEN = ["urlaub", "krank", "sonstige", "gespraech", "vorschuss", "tausch"];

afterEach(() => { schalterLeserSetzen(null); setRechteZeilen([]); });

describe("GF-25 · l'interrupteur antraege:gespraech_teamleiter", () => {
  it("le nom de la clé est celui de la fiche", () => {
    expect(GESPRAECH_TEAMLEITER_SCHALTER).toBe("antraege:gespraech_teamleiter");
  });

  it("① AUS (carte vide) : la table est celle de la prod, type par type", () => {
    expect(entscheidRecht("urlaub")).toEqual(["sonder.antrag_urlaub", ["chefin", "teamleiter", "master", "lohn", "verwaltung"]]);
    expect(entscheidRecht("krank")).toEqual(["sonder.antrag_krank", ["einsatzleiter", "chefin", "teamleiter", "master"]]);
    expect(entscheidRecht("sonstige")).toEqual(["sonder.antrag_sonstige", ["chefin", "teamleiter", "master"]]);
    expect(entscheidRecht("gespraech")).toEqual(["sonder.antrag_sonstige", ["chefin", "teamleiter", "master"]]);
    expect(entscheidRecht("vorschuss")).toEqual(["antraege.vorschuss_entscheiden", ["master", "chefin", "lohn"]]);
    expect(entscheidRecht("tausch")).toEqual(["sonder.antrag_tausch", ["einsatzleiter", "teamleiter", "chefin", "master"]]);
    expect(entscheidRecht("unbekannt")).toBeUndefined();
    expect(kannBearbeiten("teamleiter", "gespraech")).toBe(true);
    expect(kannBearbeiten("teamleiter", "sonstige")).toBe(true);
  });

  it("② EIN : Gespräch et Sonstiges perdent le Teamleiter — et eux seuls", () => {
    ein();
    expect(kannBearbeiten("teamleiter", "gespraech")).toBe(false);
    expect(kannBearbeiten("teamleiter", "sonstige")).toBe(false);
    // les autres types ne bougent pas
    expect(kannBearbeiten("teamleiter", "urlaub")).toBe(true);
    expect(kannBearbeiten("teamleiter", "krank")).toBe(true);
    expect(kannBearbeiten("teamleiter", "tausch")).toBe(true);
    expect(kannBearbeiten("teamleiter", "vorschuss")).toBe(false);
    // ceux qui décident encore Gespräch et Sonstiges
    for (const d of ["chefin", "master"]) for (const t of ["gespraech", "sonstige"]) expect(kannBearbeiten(d, t)).toBe(true);
    // le DROIT NOMMÉ est le même sous EIN : seul le Standard change
    expect(TYPEN.map((t) => entscheidRecht(t)[0])).toEqual(["sonder.antrag_urlaub", "sonder.antrag_krank", "sonder.antrag_sonstige", "sonder.antrag_sonstige", "antraege.vorschuss_entscheiden", "sonder.antrag_tausch"]);
    expect(entscheidRecht("sonstige")[1]).toEqual(["chefin", "master"]);
    expect(entscheidRecht("gespraech")[1]).toEqual(["chefin", "master"]);
  });

  it("③ EIN + la Matrix donne sonder.antrag_sonstige au Teamleiter : il garde la main", () => {
    ein();
    setRechteZeilen([
      { rolle: "teamleiter", permission: "sonder.antrag_sonstige" },
      { rolle: "geschaeftsfuehrung", permission: "sonder.antrag_sonstige" },
    ]);
    expect(kannBearbeiten("teamleiter", "gespraech")).toBe(true);
    expect(kannBearbeiten("teamleiter", "sonstige")).toBe(true);
    // et la Matrix retire aussi : sans ligne pour lui, il ne décide pas
    setRechteZeilen([{ rolle: "geschaeftsfuehrung", permission: "sonder.antrag_sonstige" }]);
    expect(kannBearbeiten("teamleiter", "sonstige")).toBe(false);
    expect(kannBearbeiten("chefin", "sonstige")).toBe(true);
  });

  it("④ la table n'est pas copiée ailleurs : einreichenZiel ne dit QUE le fil d'arrivée", async () => {
    const { EINREICHEN_ZIEL } = await import("../../chat/einreichenZiel.js");
    expect(EINREICHEN_ZIEL.gespraech).toBe("verwaltung");   // recevoir n'est pas décider (décision du 09.11)
  });
});
