// ============================================================
//  07.11.2026 · lot ln-grund-angleich (B.dispo) — m-L2 et m-L3 (C.rel-dt u468).
//  m-L3 : « nicht möglich » ne liste plus TOUTE Schicht future chargée, seulement
//  les LN_ZUKUNFT_TAGE prochains jours. m-L2 : `jetzt` n'est plus figé dans le memo
//  de useSakraLn — la liste se recalcule à la fin de la Schicht (`ab`,
//  lnNaechsterWechsel). Rouge sur la prod 52b8e99e5 (ni horizon, ni `ab`, ni
//  lnNaechsterWechsel, memo sans `jetzt`). Données ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as L from "../logic.js";

const tag = (x = {}) => ({ uhrzeit: "07:00-15:30", kunde: "Muster Bahn", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", ...x });
const woche = (montag, days) => ({
  tag: `${montag.getDate()}.${montag.getMonth() + 1}`, monday: montag.toISOString(),
  blocks: [{ titles: days.map((d) => (d ? "Musterstrecke" : "")), days: days.map((d) => d || {}),
    pers: [{ perDay: days.map((d) => (d ? { gemeldet: "Berta Muster", funktion: "150 SA" } : {})) }] }],
});
const NAME = "Berta Muster";
const JETZT = new Date(2026, 10, 4, 12, 0);   // mercredi 04.11.2026, midi
// trois semaines pleines (lun–ven) : 02.11, 09.11, 16.11
const DATA = { weeks: [new Date(2026, 10, 2), new Date(2026, 10, 9), new Date(2026, 10, 16)].map((m) => woche(m, [tag(), tag(), tag(), tag(), tag(), null, null])) };

describe("m-L3 · « nicht möglich » borné aux prochains jours", () => {
  it("① les Schichten futures au-delà de LN_ZUKUNFT_TAGE (7) ne sont pas listées ; les autres raisons restent", () => {
    expect(L.LN_ZUKUNFT_TAGE).toBe(7);
    const nm = L.lnNichtMoeglich(DATA, NAME, {}, { heute: JETZT });
    const zukunft = nm.filter((n) => n.grund === "zukunft").map((n) => n.datum);
    expect(zukunft).toEqual(["2026-11-05", "2026-11-06", "2026-11-09", "2026-11-10"]);   // < 11.11 00:00
    expect(nm.find((n) => n.datum === "2026-11-04").grund).toBe("vor_schichtende");
    expect(nm.some((n) => n.datum >= "2026-11-11")).toBe(false);
    // l'horizon se règle (0 = aucune future)
    expect(L.lnNichtMoeglich(DATA, NAME, {}, { heute: JETZT, zukunftTage: 0 }).filter((n) => n.grund === "zukunft")).toEqual([]);
  });
  it("② une Schicht passée non confirmée reste listée quelle que soit sa date (seul le futur est borné)", () => {
    const d = { weeks: [woche(new Date(2026, 10, 2), [tag({ status: "Ausfallschicht bezahlt" }), null, null, null, null, null, null])] };
    expect(L.lnNichtMoeglich(d, NAME, {}, { heute: new Date(2026, 11, 20, 12) }).map((n) => n.grund)).toEqual(["ausfall"]);
  });
});

describe("m-L2 · la liste avance d'elle-même", () => {
  it("③ `ab` = la fin de la Schicht pour zukunft / vor_schichtende ; null pour une autre raison", () => {
    const nm = L.lnNichtMoeglich(DATA, NAME, {}, { heute: JETZT });
    expect(new Date(nm.find((n) => n.datum === "2026-11-04").ab).getTime()).toBe(new Date(2026, 10, 4, 15, 30).getTime());
    expect(new Date(nm.find((n) => n.datum === "2026-11-05").ab).getTime()).toBe(new Date(2026, 10, 5, 15, 30).getTime());
    const aus = L.lnNichtMoeglich({ weeks: [woche(new Date(2026, 10, 2), [tag({ status: "Ausfallschicht bezahlt" }), null, null, null, null, null, null])] }, NAME, {}, { heute: JETZT });
    expect(aus[0].ab).toBe(null);
  });
  it("④ lnNaechsterWechsel : la fin de Schicht la plus proche, sinon minuit ; et à cet instant la Schicht devient due", () => {
    const nm = L.lnNichtMoeglich(DATA, NAME, {}, { heute: JETZT });
    const w = L.lnNaechsterWechsel(nm, JETZT);
    expect(w.getTime()).toBe(new Date(2026, 10, 4, 15, 30).getTime());
    expect(L.lnNaechsterWechsel([], JETZT).getTime()).toBe(new Date(2026, 10, 5).getTime());
    const danach = new Date(w.getTime() + 1000);
    expect(L.lnNichtMoeglich(DATA, NAME, {}, { heute: danach }).some((n) => n.datum === "2026-11-04")).toBe(false);
    expect(L.lnEintraege(DATA, NAME, {}, { heute: danach }).some((e) => e.dd && e.dd.getDate() === 4 && e.dd.getMonth() === 10)).toBe(true);
  });
  it("⑤ useSakraLn : `jetzt` est un état passé aux deux calculs et dans leurs dépendances, avec une minuterie vers lnNaechsterWechsel", () => {
    const src = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
    expect(src).toMatch(/const \[jetzt, setJetzt\] = useState\(/);
    expect(src).toMatch(/lnEintraege\(data, name, lnState, \{ antraege, heute: jetzt \}\)/);
    expect(src).toMatch(/lnNichtMoeglich\(data, name, lnState, \{ heute: jetzt \}\)/);
    expect(src).toMatch(/\[data, name, q\.data, antraege, jetzt\]/);
    expect(src).toMatch(/\[data, name, q\.data, jetzt\]/);
    expect(src).toMatch(/setTimeout\(\(\) => setJetzt\(new Date\(\)\), warte\)/);
    expect(src).toMatch(/lnNaechsterWechsel\(nichtMoeglich, jetzt\)/);
  });
});
