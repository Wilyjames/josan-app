// ============================================================
//  n°116 — STORNIERT = STORNIERT PARTOUT.
//  « lorsque un schicht est storniert ou manuellement gelöscht..tout ce
//   qui concerne le schicht doit etre storniert ou geloscht dans toute
//   l application..meme chez les mitarbeiter »
//  « un schicht storniert n'attend pas de Rechnung ou de Leistungsnachweis
//   et ne devrait être nulle part dans l'app »
//  « lorsque un schicht est ausfallschicht, la planification de la sortie
//   du materiel doit etre annulée »
// ============================================================
import { namensSchluessel } from "../lib/format.js"; // n°345
import { describe, it, expect } from "vitest";
import { weekEinsaetze, computeWeek, blockDays } from "../lib/woche.js";
import { postfachBaustellen } from "../modules/dateien/logic.js";
import { baustellenkaesten } from "../modules/kraftstoff/logic.js";
import { baustellenRegister } from "../modules/projekte/logic.js";
import { materialVerlauf, stornoMaterial, keinMaterialAusgang } from "../modules/material/logic.js";
import { baustellenDerWoche } from "../modules/ln/rechnung.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "" };
const leer = { uhrzeit: "", kunde: "", anr: "", status: "", ...tagFelder };

/** Une semaine : lundi NORMAL, mardi STORNIERT — mêmes personnes, même matériel. */
const woche = (statusDi = "Storniert") => ({
  tag: "10.08-16.08.26", monday: MONTAG, blocks: [{
    addr: "Bahnhofplatz 1", rechnr: "", titles: ["Hbf Speyer", "Hbf Speyer", "", "", "", "", ""],
    days: [
      { ...leer, uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "A-1", pnr: "P-1" },
      { ...leer, uhrzeit: "07:00-15:00", kunde: "DB InfraGO", anr: "A-1", pnr: "P-1", status: statusDi },
      leer, leer, leer, leer, leer],
    pers: [{ perDay: [
      { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" },
      { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" },
      ...Array(5).fill({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })] }],
    mat: [{ tag: 0, name: "ATWS", menge: 2, status: "", standort: "" },
      { tag: 1, name: "Funkgerät", menge: 4, status: "", standort: "" }],
  }],
});

/** Une semaine où TOUT est storniert — le Kasten doit disparaître partout. */
const ganzStorniert = () => {
  const w = woche();
  w.blocks[0].days[0] = { ...w.blocks[0].days[0], status: "Storniert" };
  return w;
};

describe("les heures : storniert ET Ausfall unbezahlt ne comptent nulle part", () => {
  it("Wochenbilanz : le jour storniert ne compte ni en Schichten ni en heures", () => {
    const S = computeWeek(woche());
    expect(S.schichten).toBe(1);              // seul le lundi
    expect(S.perMA[namensSchluessel("Anna")].count).toBe(1);
  });
  it("Ausfallschicht UNBEZAHLT : mêmes conséquences que storniert", () => {
    const S = computeWeek(woche("Ausfallschicht unbezahlt"));
    expect(S.schichten).toBe(1);
    expect(S.perMA[namensSchluessel("Anna")].count).toBe(1);
  });
  it("Ausfallschicht BEZAHLT : elle est payée, donc elle compte", () => {
    const S = computeWeek(woche("Ausfallschicht bezahlt"));
    expect(S.schichten).toBe(2);
  });
  it("les listes de la Bilanz voient la MÊME chose que les compteurs", () => {
    const w = woche();
    const listeGefiltert = weekEinsaetze(w).filter((e) => e.wirk.zaehlt);
    expect(listeGefiltert).toHaveLength(computeWeek(w).schichten);
    // et les jours listés (LN/RE) excluent le storno
    expect(blockDays(w).filter((x) => x.status !== "Storniert")).toHaveLength(1);
  });
});

describe("un Schicht storniert n'attend NI Rechnung NI Leistungsnachweis", () => {
  it("les compteurs « ohne LN » / « ohne RE » l'ignorent", () => {
    const S = computeWeek(woche());
    expect(S.oLN).toBe(1);   // seul le lundi manque un LN
    expect(S.oRE).toBe(1);
  });
  it("un Kasten ENTIÈREMENT storniert n'est plus une cible de Rechnung", () => {
    expect(baustellenDerWoche(ganzStorniert())).toHaveLength(0);
    const normal = baustellenDerWoche(woche());
    expect(normal).toHaveLength(1);
    expect(normal[0].tage).toEqual([0]);   // seul le lundi est facturable
  });
  it("mais un AUSFALL doit toujours son LN (règle n°55)", () => {
    const S = computeWeek(woche("Ausfallschicht unbezahlt"));
    expect(S.oLN).toBe(2);   // les DEUX jours réclament leur LN
  });
});

describe("storniert = invisible dans les autres espaces de l'app", () => {
  it("Baustellen-Postfach : le jour storniert sort, le Kasten tout storniert disparaît", () => {
    const k = postfachBaustellen([woche()]);
    expect(k).toHaveLength(1);
    expect(k[0].tage).toEqual([0]);                 // le mardi n'y est plus
    expect(postfachBaustellen([ganzStorniert()])).toHaveLength(0);
  });
  it("Kraftstoff : un Kasten tout storniert n'est plus cible de Zuordnung", () => {
    expect(baustellenkaesten([woche()])).toHaveLength(1);
    expect(baustellenkaesten([ganzStorniert()])).toHaveLength(0);
  });
  it("Registre des projets : les Einsätze stornierts ne sont plus comptés", () => {
    const reg = baustellenRegister({ weeks: [woche()] });
    expect(reg[0].eintraege[0].schichten).toBe(1);  // le mardi ne compte plus
    expect(baustellenRegister({ weeks: [ganzStorniert()] })).toHaveLength(0);
  });
});

describe("le matériel : la sortie est ANNULÉE sur storniert ET Ausfall", () => {
  it("le critère couvre Storniert et TOUS les Ausfall — même bezahlt", () => {
    expect(keinMaterialAusgang("Storniert")).toBe(true);
    expect(keinMaterialAusgang("Ausfallschicht unbezahlt")).toBe(true);
    expect(keinMaterialAusgang("Ausfallschicht bezahlt")).toBe(true);  // payé, mais personne n'y va
    expect(keinMaterialAusgang("Ausfallschicht")).toBe(true);
    expect(keinMaterialAusgang("Erfolgreich")).toBe(false);
    expect(keinMaterialAusgang("")).toBe(false);
  });
  it("le matériel du jour storniert est réclamé (retour au Lager)", () => {
    const v = materialVerlauf([woche()]);
    const storno = stornoMaterial(v);
    expect(storno).toHaveLength(1);
    expect(storno[0].name).toBe("Funkgerät");
    expect(storno[0].dayStatus).toBe("Storniert");
  });
  it("idem pour un Ausfall BEZAHLT — la Schicht est payée, le matériel ne sort pas", () => {
    const storno = stornoMaterial(materialVerlauf([woche("Ausfallschicht bezahlt")]));
    expect(storno).toHaveLength(1);
    expect(storno[0].name).toBe("Funkgerät");
  });
});
