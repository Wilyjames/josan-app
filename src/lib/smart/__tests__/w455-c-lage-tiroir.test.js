// ============================================================
//  Wortlaut 455, lot C — LA LAGE MESURE SES SEPT COMPTES, ET LE TIROIR DE
//  JOSAN COMPTE CE QUI CONCERNE CET ÉCRAN.
//
//  CE BANC TIENT :
//   ① chaînes et variantes : ouvertes seulement, trois états gardés ;
//   ② la Lage reçoit les deux sources et cesse d'écrire « nicht gemessen »
//     pour Kette et Zwilling ; sans source, elle le dit encore ;
//   ③ la pastille du bouton compte CET écran ; l'écran du Kompass garde le
//     compte entier ; sans file, pas de pastille ;
//   ④ le contexte du tiroir n'écrit pas une ligne vide.
// ============================================================
import { describe, it, expect } from "vitest";
import { lageFuer, lageQuellenAus } from "../lage.js";
import { josanZahlHier, tiroirKontext } from "../tiroir.js";
import { josanZahl, beifahrerFuer } from "../beifahrer.js";
import { DIMENSION } from "../dimensionen.js";
import { ansichtenVon } from "../../roles.js";

const JETZT = "2026-10-07T08:00:00.000Z";
const welt = { jetzt: JETZT, problemSchichten: [{ sid: "s1", name: "Musterstadt", baustelle: "Musterstadt" }] };

describe("① les sources rangées", () => {
  it("ne garde que l'ouvert, et ne change pas un inconnu en vide", () => {
    const q = lageQuellenAus({
      ketten: [{ id: "k1", stand: "teilweise" }, { id: "k2", stand: "erledigt" }, { id: "k3", stand: "abgebrochen" }, { id: "k4", stand: "vorbereitet" }],
      projekte: [{ id: "p1", varianten: [{ id: "v1", status: "erfasst" }, { id: "v2", status: "verworfen" }] }, { id: "p2" }],
    });
    expect(q.ketten.map((k) => k.id)).toEqual(["k1", "k4"]);
    expect(q.varianten.map((v) => [v.id, v.projektId])).toEqual([["v1", "p1"]]);
    expect(lageQuellenAus({ ketten: null, projekte: undefined })).toEqual({ ketten: null, varianten: undefined });
  });
});

describe("② la Lage mesure Kette et Zwilling", () => {
  const zahl = (lage, id) => lage.dimensionen.find((d) => d.id === id);
  it("avec les sources : des comptes ; sans elles : « nicht gemessen »", () => {
    const q = lageQuellenAus({ ketten: [{ id: "k1", stand: "teilweise" }], projekte: [{ id: "p", varianten: [{ id: "v", status: "erfasst" }] }] });
    const mit = lageFuer("chefin", welt, { jetzt: JETZT, aufschuebe: [], erlaubt: ansichtenVon("chefin"), quellen: { ...q, auftraege: [], lektionen: [] } });
    expect(zahl(mit, DIMENSION.KETTE).zahl).toBe(1);
    expect(zahl(mit, DIMENSION.ZWILLING).zahl).toBe(1);
    const ohne = lageFuer("chefin", welt, { jetzt: JETZT, aufschuebe: [], erlaubt: ansichtenVon("chefin"), quellen: { auftraege: [], lektionen: [] } });
    expect(zahl(ohne, DIMENSION.ZWILLING).zahl).toBeNull();
    const stumm = lageFuer("chefin", welt, { jetzt: JETZT, aufschuebe: [], erlaubt: ansichtenVon("chefin"), quellen: { ...lageQuellenAus({ ketten: null, projekte: null }) } });
    expect(zahl(stumm, DIMENSION.KETTE).zahl).toBeNull();
    expect(zahl(stumm, DIMENSION.ZWILLING).zahl).toBeNull();
  });
});

describe("③ la pastille de CET écran", () => {
  const opt = { jetzt: JETZT, aufschuebe: [], erlaubt: ansichtenVon("einsatzleiter") };
  it("compte les phrases de la bande de cet écran", () => {
    const b = beifahrerFuer("einsatzleiter", "plan", welt, opt);
    const z = josanZahlHier("einsatzleiter", "plan", welt, opt);
    expect(z.gelesen).toBe(true);
    expect(z.zahl).toBe(b.saetze.length + b.weitere);
    expect(z.anderswo).toBe(b.anderswo);
  });
  it("un écran sans rapport compte zéro ici, et dit ce qui attend ailleurs", () => {
    const z = josanZahlHier("einsatzleiter", "konto", welt, opt);
    const alle = josanZahl("einsatzleiter", welt, opt);
    expect(z.zahl + z.anderswo).toBe(alle.zahl);
  });
  it("sans file lue : pas de pastille", () => {
    const z = josanZahlHier("einsatzleiter", "plan", null, opt);
    expect(z.gelesen).toBe(false);
    expect(z.zahl).toBeNull();
  });
});

describe("④ le contexte du tiroir", () => {
  it("une valeur vide ne fait pas de ligne", () => {
    expect(tiroirKontext({ schirm: "Wochenplan", woche: "KW 41", person: "" }).map((k) => k.id)).toEqual(["schirm", "woche"]);
    expect(tiroirKontext()).toEqual([]);
  });
});

import { katalogFuer } from "../katalog.js";
import { BILANZ_PROFILE } from "../../../modules/smart/bilanzRepository.js";

describe("⑤ la phrase du catalogue mène à l'écran du bilan", () => {
  it("ouverte aux quatre profils qui le lisent, grisée pour les autres avec ses porteurs", () => {
    const e = katalogFuer("chefin").erlaubt.find((x) => x.id === "wi-f7");
    expect(e.ansicht).toBe("lage");
    expect(e.zeigt.anker).toBe("bilanz.tor");
    const g = katalogFuer("einsatzleiter").gesperrt.find((x) => x.id === "wi-f7");
    expect(g.profile).toEqual([...BILANZ_PROFILE].sort());
    for (const p of BILANZ_PROFILE) expect(katalogFuer(p).erlaubt.some((x) => x.id === "wi-f7"), p).toBe(true);
  });
});
