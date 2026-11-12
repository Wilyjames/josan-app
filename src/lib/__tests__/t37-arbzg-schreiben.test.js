// ============================================================
//  T37 (12.11.2026) — LA PORTE ArbZG À L'ÉCRITURE DU PLAN (client).
//
//  ① 12 h refusé : AN, une Schicht 06:00-18:00 ne s'écrit pas
//    (planungRepository.writeWeek lève, le magasin ne change pas).
//  ② exception GF acceptée et tracée : vormerkt par la GF, l'écriture passe
//    et le journal porte « arbzg_ausnahme » ; la même exception posée par un
//    autre profil est refusée.
//  ③ AUS identique : sans la clé (ou autre valeur que « an »), les mêmes
//    12 h s'écrivent comme hier.
//  ④ ce que le geste ne touche pas ne bloque pas un autre Kasten.
//  Rouges sans le correctif : sans la ligne 847 de planung.js (wocheAblage.ablegen), ① et ② ne
//  refusent ni ne tracent rien ; sans arbzgSchreiben.js, l'import tombe.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../storage.js";
import { setVerlaufAkteur, verlaufListeKv } from "../verlauf.js";
import { setSchreibRechteAktuell } from "../roles.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { planungRepository } from "../../data/repositories/planung.js";
import { emptyBlock } from "../woche.js";
import { arbzgSchreibTor, arbzgSchreibPruefung, arbzgAusnahmeVormerken, _arbzgAusnahmenLeeren,
  ARBZG_STRENG, ARBZG_SCHREIB_TEXT } from "../arbzgSchreiben.js";

const TAG = "17.08-23.08.26";
const MONTAG = new Date(2026, 7, 17);
const NAME = "P-T37-MA Muster";
const ANDERE = "P-T37-MA Beispiel";
const DO = 3;

const mkPers = (name, tage) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  tage.forEach((d) => { perDay[d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};
function block(name, stunden) {
  const b = emptyBlock();
  const tage = Object.keys(stunden).map(Number);
  for (const d of tage) { b.titles[d] = "P-T37-MUSTERSTADT"; b.days[d] = { ...b.days[d], uhrzeit: stunden[d], status: "Erfolgreich" }; }
  b.pers = [mkPers(name, tage)];
  return b;
}
const woche = (...blocks) => ({ tag: TAG, monday: MONTAG.toISOString(), blocks });
const ZWOELF = () => woche(block(NAME, { [DO]: "06:00-18:00" }));
const ACHT = () => woche(block(NAME, { [DO]: "07:00-15:00" }));
const an = (wert = "an") => _readFromFuerBank({ [ARBZG_STRENG]: wert });

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _arbzgAusnahmenLeeren();
  _readFromFuerBank(null);
  setVerlaufAkteur({ name: "P-T37-Dispo", drole: "chefin" });
  await planungRepository.writeWeek(TAG, ACHT());
});
afterEach(() => { _readFromFuerBank(null); setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); _arbzgAusnahmenLeeren(); });

const gelesenUhrzeit = async () => (await planungRepository.readWeek(TAG)).blocks[0].days[DO].uhrzeit;

describe("T37 ① 12 h refusé", () => {
  it("AN : la semaine à 12 h ne s'écrit pas, le magasin garde 8 h", async () => {
    an();
    setVerlaufAkteur({ name: "P-T37-Dispo", drole: "einsatzleiter" });
    await expect(planungRepository.writeWeek(TAG, ZWOELF())).rejects.toThrow(ARBZG_SCHREIB_TEXT.verweigert);
    expect(await gelesenUhrzeit()).toBe("07:00-15:00");
  });
  it("la porte pure : 12 h → tag_plafond, 10 h pile → frei", () => {
    const v = arbzgSchreibPruefung({ alt: ACHT(), neu: ZWOELF() }).verstoesse;
    expect(v.map((x) => [x.name, x.tag, x.regeln])).toEqual([[NAME, DO, ["tag_plafond"]]]);
    expect(arbzgSchreibPruefung({ alt: ACHT(), neu: woche(block(NAME, { [DO]: "06:00-16:00" })) }).verstoesse).toEqual([]);
  });
  it("moins de 11 h de repos : refusé", () => {
    const w = woche(block(NAME, { 2: "14:00-22:00", [DO]: "06:00-14:00" }));
    const v = arbzgSchreibPruefung({ alt: woche(block(NAME, { 2: "14:00-22:00" })), neu: w }).verstoesse;
    expect(v.some((x) => x.regeln.includes("ruhe"))).toBe(true);
  });
});

describe("T37 ② exception GF acceptée et tracée", () => {
  it("la GF vormerkt : l'écriture passe et le journal la porte", async () => {
    an();
    arbzgAusnahmeVormerken({ name: NAME, tag: DO, grund: "Störung am Bahnübergang", rechtsgrundlage: "§ 14 ArbZG" });
    await planungRepository.writeWeek(TAG, ZWOELF());
    expect(await gelesenUhrzeit()).toBe("06:00-18:00");
    const log = (await verlaufListeKv()).filter((e) => e.aktion === "arbzg_ausnahme");
    expect(log).toHaveLength(1);
    expect(log[0]).toMatchObject({ akteur: "P-T37-Dispo", rolle: "chefin", domaene: "planung", ref: TAG, grund: "Störung am Bahnübergang" });
    expect(log[0].details).toMatchObject({ name: NAME, tag: DO, regeln: ["tag_plafond"], rechtsgrundlage: "§ 14 ArbZG" });
  });
  it("posée par un autre profil : refusée, rien n'est tracé", async () => {
    const spur = [];
    arbzgAusnahmeVormerken({ name: NAME, tag: DO, grund: "x", rechtsgrundlage: "y" });
    const r = await arbzgSchreibTor({ tag: TAG, alt: ACHT(), neu: ZWOELF(), akteur: { name: "P-T37-EL", drole: "einsatzleiter" },
      schalter: () => true, protokoll: (e) => spur.push(e) });
    expect(r).toBe(ARBZG_SCHREIB_TEXT.nur_gf);
    expect(spur).toEqual([]);
  });
  it("sans base légale : refusée (arbzgAusnahme)", async () => {
    arbzgAusnahmeVormerken({ name: NAME, tag: DO, grund: "x", rechtsgrundlage: "" });
    const r = await arbzgSchreibTor({ alt: ACHT(), neu: ZWOELF(), akteur: { name: "P-T37-GF", drole: "chefin" },
      schalter: () => true, protokoll: () => {} });
    expect(r).toMatch(ARBZG_SCHREIB_TEXT.verweigert);
  });
});

describe("T37 ③ AUS identique", () => {
  for (const wert of [undefined, "aus", "ein", true]) {
    it(`clé ${String(wert)} : les 12 h s'écrivent comme hier, rien n'est tracé`, async () => {
      if (wert !== undefined) an(wert);
      await planungRepository.writeWeek(TAG, ZWOELF());
      expect(await gelesenUhrzeit()).toBe("06:00-18:00");
      expect((await verlaufListeKv()).filter((e) => e.aktion === "arbzg_ausnahme")).toEqual([]);
    });
  }
  it("la porte pure rend null sans juger quand le schalter est éteint", async () => {
    let gefragt = 0;
    expect(await arbzgSchreibTor({ alt: ACHT(), neu: ZWOELF(), schalter: () => false, protokoll: () => { gefragt++; } })).toBe(null);
    expect(gefragt).toBe(0);
  });
});

describe("T37 ④ ce que le geste ne touche pas ne bloque pas", () => {
  it("une infraction déjà présente chez une autre personne n'empêche pas d'écrire ce Kasten", () => {
    const alt = woche(block(ANDERE, { [DO]: "06:00-18:00" }), block(NAME, { 1: "07:00-15:00" }));
    const neu = woche(block(ANDERE, { [DO]: "06:00-18:00" }), block(NAME, { 1: "07:00-16:00" }));
    expect(arbzgSchreibPruefung({ alt, neu }).verstoesse).toEqual([]);
  });
  it("planung.js appelle la porte sur la ligne de wocheAblage.ablegen, par remplacement", () => {
    const src = readFileSync(new URL("../../data/repositories/planung.js", import.meta.url), "utf8").split("\n");
    expect(src[846]).toMatch(/^ {4}const vorher = planBasis\(tag\); const arbzgFehler = await .*arbzgSchreibTor\(/);
  });
});
