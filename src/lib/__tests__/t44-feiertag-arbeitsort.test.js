// ============================================================
//  T44 · FÉRIÉ DU LIEU DE TRAVAIL — interrupteur `lohn:feiertag_arbeitsort` (AUS).
//
//  Fiche : docs/schalter/lohn-feiertag-arbeitsort.md. Option A (M6, 16.11 16:28Z) :
//  le FZ (8102) suit le Land du CHANTIER quand il est saisi et différent du Land
//  de l'entreprise. Le jour férié payé non travaillé ne bouge pas (lot B).
//
//    env -u CHROME_PATH TZ=Europe/Berlin npx vitest run src/lib/__tests__/t44-feiertag-arbeitsort.test.js
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { zuschlaegeFuer, netMinutes, ZUSCHLAG_DEF } from "../lohn.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { mitBaustellenAdresse, baustellenAdresseFelder } from "../baustellen-adresse.js";
import {
  bundeslandAbStandard, FEIERTAG_ARBEITSORT_SCHALTER, feiertagArbeitsortAn, feiertagArbeitsortSetzen, feiertageLand, LAENDER,
  baustellenBundesland, mitBaustellenBundesland, feiertageArbeitsort,
} from "../feiertageLand.js";

afterEach(() => { feiertagArbeitsortSetzen(null); schalterLeserSetzen(null); });

const SD0 = { zuschlaege: { regeln: ZUSCHLAG_DEF.regeln.map((r) => ({ ...r })), feiertage: [] } };   // liste vide → le calendrier fédéral de la maison
const B = "Baustelle Süd";
const sdMit = (land, ab = "2026-01-01") => (land ? mitBaustellenBundesland(SD0, B, land, ab) : SD0);
const schicht = (von, bis, baustelle = B) => ({ von, bis, net: netMinutes(von, bis), baustelle });
const FZ_ID = ZUSCHLAG_DEF.regeln.find((r) => r.typ === "feiertag");
const fz = (res) => res.list.filter((x) => JSON.stringify(x).includes(FZ_ID.name || FZ_ID.id));
const rechne = (an, sd, e, d) => { feiertagArbeitsortSetzen(an); return zuschlaegeFuer(sd, e, d, 20); };

describe("T44 ① le calendrier légal d'un Land", () => {
  it("2026 : les 9 fédéraux partout, puis les fériés propres au Land", () => {
    for (const L of LAENDER) {
      const f = feiertageLand(2026, L);
      for (const d of ["2026-01-01", "2026-04-03", "2026-04-06", "2026-05-01", "2026-05-14", "2026-05-25", "2026-10-03", "2026-12-25", "2026-12-26"]) expect(f, L + " " + d).toContain(d);
    }
    expect(feiertageLand(2026, "HE")).toContain("2026-06-04");                       // Fronleichnam
    expect(feiertageLand(2026, "HE")).toHaveLength(10);
    expect(feiertageLand(2026, "BW")).toEqual(expect.arrayContaining(["2026-01-06", "2026-06-04", "2026-11-01"]));
    expect(feiertageLand(2026, "BW")).toHaveLength(12);
    expect(feiertageLand(2026, "SN")).toEqual(expect.arrayContaining(["2026-10-31", "2026-11-18"]));   // Buß- und Bettag = mercredi 18.11.2026
    expect(feiertageLand(2027, "SN")).toContain("2027-11-17");
    expect(feiertageLand(2026, "BB")).toEqual(expect.arrayContaining(["2026-04-05", "2026-05-24", "2026-10-31"]));
    expect(feiertageLand(2026, "BE")).toContain("2026-03-08");
    expect(feiertageLand(2026, "TH")).toContain("2026-09-20");
    expect(feiertageLand(2026, "SL")).toContain("2026-08-15");
    expect(feiertageLand(2016, "HH")).not.toContain("2016-10-31");
    expect(feiertageLand(2026, "HH")).toContain("2026-10-31");
    expect(feiertageLand(2026, "XX")).toEqual([]);
  });
});

describe("T44 ② le Land du chantier se range à côté de son adresse", () => {
  it("écrire, lire, effacer ; un sigle inconnu ne s'écrit pas ; le texte de l'adresse ne bouge pas", () => {
    const a = mitBaustellenAdresse(SD0, B, { strasse: "Weg 1", plz: "74072", ort: "Heilbronn" });
    const b = mitBaustellenBundesland(a, B, "bw", "2026-01-01");
    expect(baustellenBundesland(b, B)).toBe("BW");
    expect(b.baustellenAdr).toEqual(a.baustellenAdr);
    expect(baustellenAdresseFelder(b, B)).toEqual(baustellenAdresseFelder(a, B));   // la lecture de l'adresse ne voit pas le Land
    expect(mitBaustellenBundesland(b, B, "XX", "2026-02-01")).toEqual(mitBaustellenBundesland(b, B, "", "2026-02-01"));
    expect(baustellenBundesland(mitBaustellenBundesland(b, B, "", "2026-02-01"), B)).toBe("");
    expect(mitBaustellenBundesland(a, B, "")).toBe(a);
  });
  it("réécrire l'adresse garde le Land ; une adresse sans Land s'écrit comme avant", () => {
    const a = mitBaustellenAdresse(SD0, B, { strasse: "Weg 1", plz: "74072", ort: "Heilbronn" });
    expect(a.baustellenAdrFelder[B]).not.toHaveProperty("bundesland");
    const b = mitBaustellenBundesland(a, B, "BW", "2026-01-01");
    expect(baustellenBundesland(mitBaustellenAdresse(b, B, { strasse: "Weg 2", plz: "74072", ort: "Heilbronn" }), B)).toBe("BW");
    expect(baustellenBundesland(mitBaustellenAdresse(b, B, ""), B)).toBe("BW");
    expect(baustellenBundesland(mitBaustellenBundesland(SD0, B, "BY", "2026-01-01"), B)).toBe("BY");   // un Land sans adresse
  });
});

describe("T44 ③ le FZ (8102) suit le Land du chantier — AN seulement", () => {
  const dreiKoenige = new Date(2027, 0, 6);   // mercredi, férié en BW, pas en HE
  const fronleichnam = new Date(2027, 4, 27); // jeudi, férié en HE, pas à HH
  const himmelfahrt = new Date(2027, 4, 6);   // jeudi, férié partout
  it("AUS : la liste de la maison, quel que soit le Land saisi", () => {
    expect(fz(rechne(false, sdMit("BW"), schicht("08:00", "16:30"), dreiKoenige))).toHaveLength(0);
    expect(rechne(false, sdMit("BW"), schicht("08:00", "16:30"), dreiKoenige)).toEqual(rechne(false, SD0, schicht("08:00", "16:30"), dreiKoenige));
  });
  it("AN + BW : le 06.01 paie le FZ ; AN + HH : Fronleichnam ne le paie plus ; un férié fédéral reste payé", () => {
    expect(fz(rechne(true, sdMit("BW"), schicht("08:00", "16:30"), dreiKoenige))).toHaveLength(1);
    expect(fz(rechne(false, sdMit("HH"), schicht("08:00", "16:30"), fronleichnam))).toHaveLength(1);
    expect(fz(rechne(true, sdMit("HH"), schicht("08:00", "16:30"), fronleichnam))).toHaveLength(0);
    expect(rechne(true, sdMit("BW"), schicht("08:00", "16:30"), himmelfahrt)).toEqual(rechne(false, SD0, schicht("08:00", "16:30"), himmelfahrt));
  });
  it("AN + nuit 06.01 22:00 → 07.01 06:00 en BW : FZ (règle ⑤ en vigueur depuis le 01.12.2026 : le jour de DÉBUT décide), comme une nuit fériée en Hesse", () => {
    expect(fz(rechne(false, sdMit("BW"), schicht("22:00", "06:00"), dreiKoenige))).toHaveLength(0);
    expect(fz(rechne(true, sdMit("BW"), schicht("22:00", "06:00"), dreiKoenige))).toHaveLength(1);
    expect(fz(rechne(true, sdMit("BW"), schicht("22:00", "06:00"), dreiKoenige))).toEqual(fz(rechne(false, SD0, schicht("22:00", "06:00"), himmelfahrt)));
  });
  it("AN sans Land, Land = HE, autre chantier, pas de chantier : identique à AUS", () => {
    for (const [sd, e] of [[SD0, schicht("08:00", "16:30")], [sdMit("HE"), schicht("08:00", "16:30")], [sdMit("BW"), schicht("08:00", "16:30", "Anderswo")], [sdMit("BW"), { ...schicht("08:00", "16:30"), baustelle: "" }]])
      for (const d of [dreiKoenige, fronleichnam, himmelfahrt]) expect(rechne(true, sd, e, d)).toEqual(rechne(false, sd, e, d));
    feiertagArbeitsortSetzen(true);
    expect(feiertageArbeitsort(sdMit("HE"), schicht("08:00", "16:30"), dreiKoenige)).toBeNull();
  });
});

describe("T44 ④ témoin : carnet sans Land → 0 écart sur deux années de Schichten", () => {
  it("AN = AUS jour par jour, jour et nuit, 2026-2027", () => {
    let n = 0;
    for (let t = new Date(2026, 0, 1); t < new Date(2028, 0, 1); t = new Date(t.getFullYear(), t.getMonth(), t.getDate() + 1)) {
      for (const [von, bis] of [["06:00", "14:30"], ["22:00", "06:00"]]) {
        const e = schicht(von, bis);
        expect(rechne(true, SD0, e, t)).toEqual(rechne(false, SD0, e, t));
        n++;
      }
    }
    expect(n).toBe(1460);
  });
});

describe("T44 ⑤ l'interrupteur se lit dans la carte app_config", () => {
  it("absent, « ein », illisible : AUS ; « an » : AN", () => {
    expect(feiertagArbeitsortAn()).toBe(false);
    schalterLeserSetzen(() => ({ [FEIERTAG_ARBEITSORT_SCHALTER]: "ein" }));
    expect(feiertagArbeitsortAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("x"); });
    expect(feiertagArbeitsortAn()).toBe(false);
    schalterLeserSetzen(() => ({ [FEIERTAG_ARBEITSORT_SCHALTER]: "an" }));
    expect(feiertagArbeitsortAn()).toBe(true);
    expect(fz(zuschlaegeFuer(sdMit("BW"), schicht("08:00", "16:30"), new Date(2027, 0, 6), 20))).toHaveLength(1);
  });
});

describe("T44 ⑥ mois clos : le Land est DATÉ — saisir un Land ne change aucun mois passé (s80h, réserve 1)", () => {
  it("par défaut, la saisie vaut à partir du 1er du mois en cours", () => {
    expect(bundeslandAbStandard(new Date(2026, 10, 16))).toBe("2026-11-01");
    const sd = mitBaustellenBundesland(SD0, B, "BW", bundeslandAbStandard(new Date(2026, 10, 16)));
    expect(sd.baustellenAdrFelder[B].bundeslandVerlauf).toEqual([{ ab: "2026-11-01", land: "BW" }]);
  });
  it("BW saisi ab 2027-01-01 : le 06.01.2026 (mois clos) reste comme AUS ; le 06.01.2027 paie le FZ", () => {
    const sd = sdMit("BW", "2027-01-01");
    expect(rechne(true, sd, schicht("08:00", "16:30"), new Date(2026, 0, 6))).toEqual(rechne(false, sd, schicht("08:00", "16:30"), new Date(2026, 0, 6)));
    expect(fz(rechne(true, sd, schicht("08:00", "16:30"), new Date(2027, 0, 6)))).toHaveLength(1);
  });
  it("Verlauf : BW dès 2027-01, effacé dès 2027-03 → Fronleichnam 2027 comme AUS ; un changement BW → HH garde BW avant", () => {
    const sd = mitBaustellenBundesland(sdMit("BW", "2027-01-01"), B, "", "2027-03-01");
    expect(baustellenBundesland(sd, B, "2027-02-15")).toBe("BW");
    expect(baustellenBundesland(sd, B, "2027-05-27")).toBe("");
    expect(rechne(true, sd, schicht("08:00", "16:30"), new Date(2027, 4, 27))).toEqual(rechne(false, sd, schicht("08:00", "16:30"), new Date(2027, 4, 27)));
    const hh = mitBaustellenBundesland(sdMit("BW", "2027-01-01"), B, "HH", "2027-04-01");
    expect(baustellenBundesland(hh, B, "2027-01-06")).toBe("BW");
    expect(baustellenBundesland(hh, B, "2027-05-27")).toBe("HH");
    expect(fz(rechne(true, hh, schicht("08:00", "16:30"), new Date(2027, 0, 6)))).toHaveLength(1);
    expect(fz(rechne(true, hh, schicht("08:00", "16:30"), new Date(2027, 4, 27)))).toHaveLength(0);
  });
  it("réécrire l'adresse garde le Verlauf", () => {
    const sd = mitBaustellenAdresse(sdMit("BW", "2027-01-01"), B, { strasse: "Weg 3", plz: "74072", ort: "Heilbronn" });
    expect(baustellenBundesland(sd, B, "2027-01-06")).toBe("BW");
    expect(baustellenBundesland(sd, B, "2026-12-31")).toBe("");
  });
});

describe("T44 ⑦ la liste de la maison : ses AJOUTS valent partout, ses RETRAITS ne retirent rien à la loi d'un autre Land (s80h, réserve 3)", () => {
  const liste2027 = feiertageLand(2027, "HE").filter((d) => d !== "2027-05-27").concat(["2027-12-24"]);   // la maison retire Fronleichnam et offre le 24.12
  const SDH = { ...SD0, zuschlaege: { ...SD0.zuschlaege, feiertage: liste2027 } };
  const sd = mitBaustellenBundesland(SDH, B, "BW", "2026-01-01");
  it("24.12.2027 offert par la maison : FZ en BW aussi", () => {
    expect(fz(rechne(false, SDH, schicht("08:00", "16:30"), new Date(2027, 11, 24)))).toHaveLength(1);
    expect(fz(rechne(true, sd, schicht("08:00", "16:30"), new Date(2027, 11, 24)))).toHaveLength(1);
  });
  it("Fronleichnam 2027 retiré par la maison : FZ quand même en BW (férié légal), pas en HE", () => {
    expect(fz(rechne(true, SDH, schicht("08:00", "16:30"), new Date(2027, 4, 27)))).toHaveLength(0);
    expect(fz(rechne(true, sd, schicht("08:00", "16:30"), new Date(2027, 4, 27)))).toHaveLength(1);
  });
});

describe("T44 ⑧ fériés uniques (s80h, réserve 4)", () => {
  it("31.10.2017 partout ; 08.05.2020 et 08.05.2025 à Berlin seulement", () => {
    for (const L of LAENDER) expect(feiertageLand(2017, L), L).toContain("2017-10-31");
    expect(feiertageLand(2020, "BE")).toContain("2020-05-08");
    expect(feiertageLand(2025, "BE")).toContain("2025-05-08");
    expect(feiertageLand(2025, "BB")).not.toContain("2025-05-08");
    expect(feiertageLand(2026, "BE")).not.toContain("2026-05-08");
  });
});
