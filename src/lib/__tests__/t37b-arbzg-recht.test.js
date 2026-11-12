// ============================================================
//  T37b (12.11.2026) — L'EXCEPTION ArbZG, CÔTÉ CLIENT, SE JUGE SUR LE DROIT
//  sonder.arbzg_ausnahme (Rechte-Editor), comme arbzg_ausnahme_setzen
//  (20261112402180) — plus sur le drole « chefin » écrit en dur.
//
//  ① table vivante : un Teamleiter qui porte le droit pose l'exception ;
//    une GF à qui la table ne le donne pas est refusée.
//  ② sans table lue : le standard du code (["chefin"]) — la GF passe, l'EL non.
//  ③ le catalogue : le droit est un Sonderrecht, standard ["chefin"], prüft der Server.
//  Rouges sans le correctif : ① (drole en dur) et ③ (droit absent).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { setRechteZeilen } from "../rechteSpeicher.js";
import { rechteKatalog, SERVER_GEPRUEFT, SONDERRECHTE } from "../rechteKatalog.js";
import { emptyBlock } from "../woche.js";
import { arbzgSchreibTor, arbzgAusnahmeVormerken, _arbzgAusnahmenLeeren, ARBZG_SCHREIB_TEXT } from "../arbzgSchreiben.js";

const NAME = "P-T37B-MA Muster";
const DO = 3;
function woche(uhrzeit) {
  const b = emptyBlock();
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[DO] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.titles[DO] = "P-T37B-MUSTERSTADT"; b.days[DO] = { ...b.days[DO], uhrzeit, status: "Erfolgreich" };
  b.pers = [{ perDay }];
  return { tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] };
}
const tor = (drole, spur) => {
  arbzgAusnahmeVormerken({ name: NAME, tag: DO, grund: "Störung am Bahnübergang", rechtsgrundlage: "§ 14 ArbZG" });
  return arbzgSchreibTor({ alt: woche("07:00-15:00"), neu: woche("06:00-18:00"), akteur: { name: "P-T37B-Dispo", drole },
    schalter: () => true, protokoll: (e) => spur.push(e) });
};

beforeEach(() => { _arbzgAusnahmenLeeren(); setRechteZeilen([]); });
afterEach(() => { _arbzgAusnahmenLeeren(); setRechteZeilen([]); });

describe("T37b ① le droit de la table vivante", () => {
  it("un Teamleiter qui porte sonder.arbzg_ausnahme pose l'exception, tracée", async () => {
    setRechteZeilen([{ rolle: "teamleiter", permission: "sonder.arbzg_ausnahme" }]);
    const spur = [];
    expect(await tor("teamleiter", spur)).toBe(null);
    expect(spur).toHaveLength(1);
    expect(spur[0]).toMatchObject({ aktion: "arbzg_ausnahme", rolle: "teamleiter" });
  });
  it("une GF à qui la table ne donne pas le droit est refusée, rien n'est tracé", async () => {
    setRechteZeilen([{ rolle: "teamleiter", permission: "sonder.arbzg_ausnahme" }]);
    const spur = [];
    expect(await tor("chefin", spur)).toBe(ARBZG_SCHREIB_TEXT.nur_gf);
    expect(spur).toEqual([]);
  });
});

describe("T37b ② sans table : le standard du code", () => {
  it("la GF passe, l'Einsatzleiter non", async () => {
    const a = [], b = [];
    expect(await tor("chefin", a)).toBe(null);
    _arbzgAusnahmenLeeren();
    expect(await tor("einsatzleiter", b)).toBe(ARBZG_SCHREIB_TEXT.nur_gf);
    expect([a.length, b.length]).toEqual([1, 0]);
  });
});

describe("T37b ③ le catalogue", () => {
  it("sonder.arbzg_ausnahme : Sonderrecht, standard chefin, prüft der Server", () => {
    const e = rechteKatalog().find((x) => x.recht === "sonder.arbzg_ausnahme");
    expect(e).toMatchObject({ art: "sonder", gruppe: "Planung", standard: ["chefin"], unentziehbar: ["master"] });
    expect(SONDERRECHTE.some((s) => s.recht === "sonder.arbzg_ausnahme")).toBe(true);
    expect(SERVER_GEPRUEFT).toContain("sonder.arbzg_ausnahme");
  });
});
