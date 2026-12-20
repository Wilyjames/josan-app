// ============================================================
//  URLAUB-LAND (28.11.2026) — « Le congé sur un chantier en RP : quel Land
//  compte ? » Réponse de la propriétaire : « ce qui est dans le contrat ».
//
//  CONSTAT (code + schéma) : le contrat d'un Mitarbeiter ne porte AUCUN Land.
//    · `mitarbeiter.vertrag` = un id du catalogue VERTRAGSARTEN (heures,
//      Zuschläge) — pas de Land, pas de lieu de travail ;
//    · aucune colonne Land / Arbeitsort / Einsatzgebiet dans `mitarbeiter` ;
//    · Lohn › Konditionen : UNE liste de fériés pour la maison
//      (`sd.zuschlaege.feiertage` / table `lohn_feiertage`, clé = la date) ;
//      réglage A12 `feiertage.bundesland` = UN Land pour toute la firme
//      (Entscheidung 5 du 14.11, standard Hessen) ;
//    · le seul Land « de lieu » est celui du CHANTIER
//      (`sd.baustellenAdrFelder[..].bundesland`, T44), lu par la seule prime
//      de jour férié (FZ 8102, `lohn:feiertag_arbeitsort`).
//  Le Land du contrat est donc, de fait, celui de la maison : Hessen.
//
//  CE BANC FIGE LA RÈGLE ACTUELLE (rien n'est codé) sur l'exemple inventé :
//  ma-1, chantier en RP, congé lun 01.11.2027 → ven 05.11.2027.
//    · prime : le 01.11 (Allerheiligen, RP) paie le FZ quand T44 est AN ;
//    · solde : les fériés de la maison (Hessen) — le 01.11 n'en est pas un :
//      5 jours décomptés, quel que soit l'interrupteur T44.
//  Si la propriétaire décide d'ajouter un Land au contrat, ce banc sera la
//  référence « AUS à l'octet » du lot qui le codera.
//
//    env -u CHROME_PATH TZ=Europe/Berlin npx vitest run src/__tests__/urlaub-land-vertrag-1128/regle-actuelle-hessen.test.js
// ============================================================
import { describe, it, expect, beforeEach, afterEach, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../lib/roles.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { urlaubGenehmigtWirkung, feiertageZeitraum } from "../../modules/abwesenheit/wirkung.js";
import { VERTRAGSARTEN } from "../../lib/vertrag.js";
import { zuschlaegeFuer, netMinutes, ZUSCHLAG_DEF } from "../../lib/lohn.js";
import { feiertagArbeitsortSetzen, mitBaustellenBundesland, baustellenBundesland, feiertageLand, feiertageArbeitsort } from "../../lib/feiertageLand.js";

beforeAll(() => { vi.useFakeTimers({ now: new Date("2027-10-15T10:00:00.000Z"), toFake: ["Date"] }); });
afterAll(() => { vi.useRealTimers(); });

const B = "Baustelle RP-1";                                    // chantier inventé
const MA = { id: "ma-1", name: "Ma Eins", sprache: "de", vertrag: "vollzeit_168" };
const SD0 = { mitarbeiter: [MA], zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })), feiertage: [] } };   // liste vide → le calendrier de la maison
const SD = mitBaustellenBundesland(SD0, B, "RP", "2027-01-01");
const data = { stammdaten: SD, weeks: [] };
const FZ = ZUSCHLAG_DEF.regeln.find((r) => r.typ === "feiertag");
const fz = (res) => res.list.filter((x) => JSON.stringify(x).includes(FZ.name || FZ.id));
const schicht = { von: "07:00", bis: "15:30", net: netMinutes("07:00", "15:30"), baustelle: B };
const ALLERHEILIGEN = new Date(2027, 10, 1);                  // lundi 01.11.2027

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});
afterEach(() => { feiertagArbeitsortSetzen(null); });

const konto = async () => ((await verwaltungRepository.uebersicht()).urlaubKonto || {})[MA.id] || {};
const urlaub = (von, bis, id = "U-RP-1") => ({ id, typ: "urlaub", name: MA.name, maId: MA.id, status: "genehmigt", von, bis });

describe("① le contrat ne porte aucun Land", () => {
  it("le catalogue VERTRAGSARTEN : heures et Zuschläge, aucun champ Land / Ort", () => {
    expect(VERTRAGSARTEN.length).toBeGreaterThan(0);
    for (const v of VERTRAGSARTEN) for (const k of Object.keys(v)) expect(k).not.toMatch(/land|ort|region|gebiet|sitz/i);
  });
  it("le Land de l'exemple est celui du CHANTIER, pas celui du Mitarbeiter", () => {
    expect(baustellenBundesland(SD, B, "2027-11-01")).toBe("RP");
    expect(feiertageLand(2027, "RP")).toContain("2027-11-01");
    expect(feiertageLand(2027, "HE")).not.toContain("2027-11-01");
  });
});

describe("② la prime de jour férié suit le chantier (T44 AN) — règle inchangée", () => {
  it("AN : le 01.11 en RP paie le FZ ; AUS : non", () => {
    feiertagArbeitsortSetzen(true);
    expect(feiertageArbeitsort(SD, schicht, ALLERHEILIGEN, new Set()).has("2027-11-01")).toBe(true);
    expect(fz(zuschlaegeFuer(SD, schicht, ALLERHEILIGEN, 20))).toHaveLength(1);
    feiertagArbeitsortSetzen(false);
    expect(fz(zuschlaegeFuer(SD, schicht, ALLERHEILIGEN, 20))).toHaveLength(0);
  });
});

describe("③ le solde de congés compte les fériés de la MAISON (Hessen) — règle actuelle figée", () => {
  it("les fériés retenus pour le congé 01.11–05.11.2027 : aucun (Allerheiligen n'est pas hessois)", () => {
    expect(feiertageZeitraum(SD, "2027-11-01", "2027-11-05")).toEqual([]);
  });
  for (const an of [false, true]) {
    it(`congé lun 01.11 → ven 05.11.2027 sur le chantier RP : 5 jours décomptés (T44 ${an ? "AN" : "AUS"})`, async () => {
      feiertagArbeitsortSetzen(an);
      const r = await urlaubGenehmigtWirkung(urlaub("2027-11-01", "2027-11-05"), { data, akteur: "Büro" });
      expect(r.ok).not.toBe(false);
      const k = await konto();
      expect(k.genommen).toBe(5);
      expect(k.gebuchteAntraege["U-RP-1"].tageListe).toEqual(["2027-11-01", "2027-11-02", "2027-11-03", "2027-11-04", "2027-11-05"]);
    });
  }
  it("témoin : un férié de la maison (Ostermontag 29.03.2027) n'est PAS décompté — 4 jours", async () => {
    expect(feiertageZeitraum(SD, "2027-03-29", "2027-04-02")).toEqual(["2027-03-29"]);
    await urlaubGenehmigtWirkung(urlaub("2027-03-29", "2027-04-02", "U-HE-1"), { data, akteur: "Büro" });
    expect((await konto()).genommen).toBe(4);
  });
  it("le Land du chantier ne change rien au solde : même décompte avec ou sans chantier RP saisi", async () => {
    expect(feiertageZeitraum(SD, "2027-01-01", "2027-12-31")).toEqual(feiertageZeitraum(SD0, "2027-01-01", "2027-12-31"));
  });
});
