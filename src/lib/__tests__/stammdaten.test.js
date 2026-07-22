import { describe, expect, it } from "vitest";
import { KUNDEN_STANDARD, MITARBEITER_STANDARD, mitStandardStammdaten } from "../stammdaten.js";

describe("Josan Stammdaten", () => {
  it("charge les Kunden standards tout en gardant les ajouts manuels", () => {
    const sd=mitStandardStammdaten({kunden:["Eigenkunde"]});
    expect(sd.kunden).toEqual(expect.arrayContaining([...KUNDEN_STANDARD,"Eigenkunde"]));
  });
  it("fusionne la liste complete sans perdre les reglages personnels existants", () => {
    const sd=mitStandardStammdaten({mitarbeiter:[{id:"daniel-custom",name:"Daniel Hebinger",sprache:"fr",pin:"9999",start:"ancienne",tel:"1"}]});
    expect(sd.mitarbeiter.length).toBeGreaterThanOrEqual(MITARBEITER_STANDARD.length);
    expect(sd.mitarbeiter.find((m)=>m.name==="Daniel Hebinger")).toMatchObject({id:"daniel-custom",sprache:"fr",pin:"9999",start:"Alzeyer Straße 113, 67592 Flörsheim-Dalsheim",tel:"00491603341804"});
    expect(sd.mitarbeiter.some((m)=>m.name==="Yusuf Maslah")).toBe(true);
  });
});
