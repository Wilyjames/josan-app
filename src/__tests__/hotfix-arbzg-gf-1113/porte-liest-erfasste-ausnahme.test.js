// ============================================================
//  HOTFIX ArbZG GF (13.11.2026) — LA PORTE DU CLIENT LIT L'EXCEPTION
//  ENREGISTRÉE PAR LA GF (arbzg_ausnahmen_tage), derrière
//  planung:arbzg_ausnahme_gf (AUS par défaut).
//
//  ① GF EIN + exception enregistrée (ref = maId de la cellule, jour daté) :
//    un Dispo SANS le droit écrit la journée de 12 h ; la trace
//    arbzg_ausnahme (quelle « arbzg_ausnahmen ») est écrite.
//  ② GF AUS : la même écriture est refusée (l'app d'aujourd'hui).
//  ③ GF EIN mais autre jour, autre ref, cellule sans maId, lecture en
//    erreur : refusée, rien n'est tracé.
//  ④ un banc qui injecte `schalter` sans `ausnahmenLesen` ne lit jamais
//    le réseau (la clé GF ne compte pas) : refus comme avant.
//  ⑤ arbzgAusnahmeErfasst / arbzgAusnahmenLaden : le jour local (Berlin).
//  Rouge sans le correctif : ① (la porte ignorait la table).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { arbzgSchreibTor, _arbzgAusnahmenLeeren, arbzgAusnahmeVormerken, ARBZG_SCHREIB_TEXT, ARBZG_STRENG } from "../../lib/arbzgSchreiben.js";
import * as T from "../../lib/arbzgSchreiben.js";

const NAME = "P-HFGF-MA Muster";
const REF = "ma-hfgf-1";
const MO = 0;   // lundi 16.11.2026 (KW47)
function woche(uhrzeit, maId = REF) {
  const b = emptyBlock();
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  perDay[MO] = { funktion: "100 SI", gemeldet: NAME, maId, abgerechnet: "", auto: "" };
  b.titles[MO] = "P-HFGF-KORRIDOR"; b.days[MO] = { ...b.days[MO], uhrzeit, status: "Erfolgreich" };
  b.pers = [{ perDay }];
  return { tag: "16.11-22.11.26", monday: new Date(2026, 10, 16).toISOString(), blocks: [b] };
}
const schalter = (gf) => (k) => k === ARBZG_STRENG || (k === T.ARBZG_AUSNAHME_GF && gf);
const tor = ({ gf = true, lesen = async () => [{ ma_ref: REF, datum: "2026-11-16" }], maId = REF, spur = [] } = {}) =>
  arbzgSchreibTor({ tag: "16.11-22.11.26", alt: woche("07:00-15:00", maId), neu: woche("06:00-18:00", maId),
    akteur: { name: "P-HFGF-Dispo", drole: "einsatzleiter" }, schalter: schalter(gf), protokoll: (e) => spur.push(e),
    ausnahmenLesen: lesen, recht: () => false });

beforeEach(() => { _arbzgAusnahmenLeeren(); });

describe("hotfix ArbZG GF — la porte du client", () => {
  it("① GF EIN : l'exception enregistrée couvre l'écriture d'un Dispo sans le droit, tracée", async () => {
    const spur = []; const appels = [];
    expect(await tor({ spur, lesen: async (von, bis) => { appels.push([von, bis]); return [{ ma_ref: REF, datum: "2026-11-16" }]; } })).toBe(null);
    expect(appels).toEqual([["2026-11-16", "2026-11-22"]]);
    expect(spur).toHaveLength(1);
    expect(spur[0]).toMatchObject({ aktion: "arbzg_ausnahme", domaene: "planung", ref: "16.11-22.11.26",
      details: { name: NAME, tag: MO, quelle: "arbzg_ausnahmen" } });
    expect(spur[0].details.regeln).toContain("tag_plafond");
  });
  it("② GF AUS : refus, comme aujourd'hui", async () => {
    const spur = [];
    expect(await tor({ gf: false, spur })).toMatch(new RegExp(`^${ARBZG_SCHREIB_TEXT.verweigert}`));
    expect(spur).toEqual([]);
  });
  it("③ autre jour, autre ref, cellule sans maId, lecture en erreur : refus", async () => {
    expect(await tor({ lesen: async () => [{ ma_ref: REF, datum: "2026-11-17" }] })).toMatch(/Speichern verweigert/);
    expect(await tor({ lesen: async () => [{ ma_ref: "ma-autre", datum: "2026-11-16" }] })).toMatch(/Speichern verweigert/);
    expect(await tor({ maId: "" })).toMatch(/Speichern verweigert/);
    const spur = [];
    expect(await tor({ spur, lesen: async () => { throw new Error("réseau"); } })).toMatch(/Speichern verweigert/);
    expect(spur).toEqual([]);
  });
  it("④ schalter injecté sans ausnahmenLesen : la clé GF ne compte pas (aucun réseau)", async () => {
    expect(await arbzgSchreibTor({ alt: woche("07:00-15:00"), neu: woche("06:00-18:00"), akteur: { name: "x", drole: "einsatzleiter" },
      schalter: () => true, protokoll: () => {}, recht: () => false })).toMatch(/Speichern verweigert/);
  });
  it("⑤ arbzgAusnahmenLaden / arbzgAusnahmeErfasst : clés ref|jour local", async () => {
    const s = await T.arbzgAusnahmenLaden(woche("06:00-18:00"), { lesen: async () => [{ ma_ref: REF, datum: "2026-11-16T00:00:00" }, { ma_ref: "", datum: "2026-11-16" }] });
    expect([...s]).toEqual([`${REF}|2026-11-16`]);
    expect(T.arbzgAusnahmeErfasst({ name: NAME, tag: MO }, woche("06:00-18:00"))).toBe(true);
    expect(T.arbzgAusnahmeErfasst({ name: NAME, tag: 1 }, woche("06:00-18:00"))).toBe(false);
    expect(T.arbzgAusnahmeErfasst({ name: NAME, tag: MO }, woche("06:00-18:00", ""))).toBe(false);
  });
});

describe("hotfix ArbZG GF — l'exception de l'écran est aussi enregistrée", () => {
  const gfTor = ({ gf = true, schreiben, spur }) => {
    arbzgAusnahmeVormerken({ name: NAME, tag: MO, woche: "16.11-22.11.26", grund: "KW47 Main, Anordnung GF", rechtsgrundlage: "§ 14 ArbZG" });
    return arbzgSchreibTor({ tag: "16.11-22.11.26", alt: woche("07:00-15:00"), neu: woche("06:00-18:00"), akteur: { name: "P-HFGF-GF", drole: "chefin" },
      schalter: schalter(gf), protokoll: (e) => spur.push(e), recht: () => true, ausnahmenLesen: async () => [], ausnahmeSchreiben: schreiben });
  };
  it("⑥ GF EIN : la GF pose à l'écran → enregistrée par ref + jour, tracée « gespeichert »", async () => {
    const spur = [], appels = [];
    expect(await gfTor({ spur, schreiben: async (x) => { appels.push(x); } })).toBe(null);
    expect(appels).toEqual([{ ref: REF, datum: "2026-11-16", grund: "KW47 Main, Anordnung GF", rechtsgrundlage: "§ 14 ArbZG" }]);
    expect(spur).toHaveLength(1);
    expect(spur[0].details).toMatchObject({ rechtsgrundlage: "§ 14 ArbZG", gespeichert: true });
    expect(T.arbzgAusnahmeErfasst({ name: NAME, tag: MO }, woche("06:00-18:00"))).toBe(true);
  });
  it("⑥ refus du serveur : le geste de la GF passe (exception de l'écran), « gespeichert: false »", async () => {
    const spur = [];
    expect(await gfTor({ spur, schreiben: async () => { throw new Error("42501"); } })).toBe(null);
    expect(spur[0].details.gespeichert).toBe(false);
  });
  it("⑥ GF AUS : rien n'est enregistré, la trace garde sa forme d'avant", async () => {
    const spur = [], appels = [];
    expect(await gfTor({ gf: false, spur, schreiben: async (x) => { appels.push(x); } })).toBe(null);
    expect(appels).toEqual([]);
    expect(spur[0].details).not.toHaveProperty("gespeichert");
  });
});

describe("hotfix ArbZG GF — l'outil ausnahmen-erfassen (sans réseau)", () => {
  it("arguments, liste sans nom, jugement de la semaine avec les exceptions lues", async () => {
    const O = await import("../../../scripts/hotfix-arbzg-gf/ausnahmen-erfassen.mjs");
    expect(() => O.argumente(["production", "--woche", "x"])).toThrow(/manquant/);
    expect(() => O.argumente(["prod", "--woche", "w", "--liste", "l", "--gf", "pas-uuid", "--grund", "g", "--rechtsgrundlage", "r"])).toThrow(/monde.*gf \(uuid\)/);
    expect(O.argumente(["staging", "--woche", "w", "--liste", "l", "--gf", "00000000-0000-4000-8000-000000000001", "--grund", "g", "--rechtsgrundlage", "r"]).anwenden).toBe(false);
    expect(O.listeLesen(`# KW47\n${REF}\t2026-11-16\n${REF};2026-11-17\n`)).toEqual([{ ref: REF, datum: "2026-11-16" }, { ref: REF, datum: "2026-11-17" }]);
    expect(() => O.listeLesen("Muster 16.11")).toThrow(/ligne 1/);
    const neu = woche("06:00-18:00");
    expect(await O.urteil(neu, [])).toMatchObject({ konstate: 1, gedeckt: 0 });
    expect(await O.urteil(neu, [{ ma_ref: REF, datum: "2026-11-16" }])).toMatchObject({ konstate: 1, gedeckt: 1, offen: [] });
  });
});
