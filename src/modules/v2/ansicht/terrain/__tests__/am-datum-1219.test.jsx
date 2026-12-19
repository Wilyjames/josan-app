// ============================================================
//  V2-TERRAIN · constat 19.12 (2) — « Bitte bestätige deine Schicht am — vor Beginn » (date vide) sur Heute du Mitarbeiter.
//  Racine : la porte RÉELLE `alleSchichtenVon` (bestaetigung/logic.js) rend { schichtKey, snap } et non l'Einsatz ; maEcht
//  lisait e.tag / e.uhrzeit / e.id → jour vide (« — »), heure vide, et statusVon(e) sans id → TOUTES « offen ».
//  Le banc d'hier injectait une porte factice qui rendait déjà l'Einsatz : il ne pouvait pas le voir. Ici : la chaîne réelle.
//   ① porte réelle : jour, heure, Baustelle lus du snapshot ; id = celui de l'Einsatz (statusVon le retrouve : « bestaetigt »)
//   ② la phrase porte le jour (« am Di 22.12., 07:00 »), jamais « — »
//   ③ jour illisible : « (Datum nicht gelesen) », jamais « am — » (les quatre phrases)
//   ④ une porte qui rend déjà l'Einsatz passe telle quelle (hier inchangé)
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze } from "../../../../../lib/woche.js";
import { alleSchichtenVon, selbstAntwortErlaubt } from "../../../../bestaetigung/logic.js";
import { schichtenAusWoche, einsatzAusPorte } from "../maEcht.js";
import { maSicht, meldungFuer, nurEigenes } from "../maModell.js";

const MA = "Person Erfunden";
const MONTAG = new Date(2026, 11, 21);   // lundi 21.12.2026 (heure locale, comme les semaines de l'app)
const WOCHE = { tag: "21.12-27.12.26", monday: MONTAG.toISOString() };
const JETZT = new Date(2026, 11, 19, 9, 0);

function woche() {
  const b = emptyBlock();
  b.titles[1] = "Baustelle Erfunden";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "Kunde Erfunden" };
  const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  row.perDay[1] = { funktion: "100 SI", gemeldet: MA, abgerechnet: "", auto: "" };
  b.pers.push(row);
  return { ...WOCHE, blocks: [b] };
}
const PORTE = Object.freeze({ alleSchichtenVon, selbstAntwortErlaubt });

describe("① la porte réelle", () => {
  it("rend { schichtKey, snap } — c'est ce que maEcht reçoit en vrai", () => {
    const roh = alleSchichtenVon(woche(), MA);
    expect(roh).toHaveLength(1);
    expect(roh[0].id).toBeUndefined();
    expect(roh[0].schichtKey).toMatch(/^b\d+:t\d+:p\d+$/);
  });
  it("jour, heure, Baustelle lus ; id = l'Einsatz → statusVon le retrouve", () => {
    const w = woche();
    const e = weekEinsaetze(w)[0];
    const map = new Map([[e.id, { st: "bestaetigt" }]]);
    const l = schichtenAusWoche(w, MA, (x) => map.get(x.id) || { st: "offen" }, { porte: PORTE, jetzt: JETZT });
    expect(l).toHaveLength(1);
    expect(l[0]).toMatchObject({ id: String(e.id), datum: "2026-12-22", uhrzeit: "07:00-15:00", status: "bestaetigt", ziel: { weekTag: WOCHE.tag, block: 0, tag: 1 } });
    expect(Number.isFinite(l[0].beginnMs)).toBe(true);
    expect(l[0].darfAntworten).toBe(true);
  });
});

describe("② la phrase porte le jour", () => {
  it("offen → « am Di 22.12., 07:00 », jamais « — »", () => {
    const l = schichtenAusWoche(woche(), MA, () => ({ st: "offen" }), { porte: PORTE, jetzt: JETZT });
    const v = maSicht({ schichten: l, jetztMs: JETZT.getTime() });
    expect(v.meldungen).toHaveLength(1);
    expect(v.meldungen[0].satz).toMatch(/^Bitte bestätige deine Schicht am Di 22\.12\., 07:00/);
    expect(v.meldungen[0].satz).not.toMatch(/—/);
  });
});

describe("③ jour illisible", () => {
  const s = (st, x = {}) => nurEigenes({ id: "x", datum: "", uhrzeit: "07:00", status: st, ...x });
  it.each([
    ["offen", {}],
    ["offen", { neueVersion: true }],
    ["geaendert", { aenderungen: [{ feld: "Uhrzeit", alt: "07:00", neu: "09:00" }] }],
    ["bestaetigt", { uhrzeitAlt: "07:00", uhrzeitNeu: "09:00" }],
  ])("%s %j → « (Datum nicht gelesen) »", (st, x) => {
    const m = meldungFuer(s(st, x));
    expect(m.satz).toMatch(/\(Datum nicht gelesen\)/);
    expect(m.satz).not.toMatch(/—|am \(/);
  });
  it("snapshot sans jour ni clé lisible : rien d'inventé", () => {
    expect(einsatzAusPorte({ schichtKey: "kaputt", snap: {} }, WOCHE)).toBeNull();
    expect(einsatzAusPorte(null, WOCHE)).toBeNull();
  });
});

describe("④ hier inchangé", () => {
  it("une porte qui rend l'Einsatz passe telle quelle", () => {
    const e = { id: 7, tag: 2, block: 1, uhrzeit: "07:00-15:00", baustelle: "Baustelle A" };
    expect(einsatzAusPorte(e, WOCHE)).toBe(e);
  });
});
