// V2-MZ LOT 2 (18.12) — fix:zeit_berlin_ma_1218 : istFaellig (durchfuehrung) et MaHeute (uhr, kurzTag, « Ab morgen »)
// comptés en Europe/Berlin. Ce banc tourne en TZ=UTC ET en TZ=Europe/Berlin avec les MÊMES valeurs attendues (absolues) :
// un poste en UTC et un poste à Berlin rendent le même résultat. Clé AUS : la fonction d'hier.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { ZEIT_BERLIN_MA, zeitBerlinMaAn, istFaelligBerlin, schichtEndeBerlin, montagBerlin, uhrBerlin, kurzTagBerlin, sonntagBerlin, morgenBerlin } from "../../lib/zeitBerlinMa1218.js";
import { istFaellig } from "../../modules/durchfuehrung/logic.js";
import { dayDate } from "../../lib/dates.js";
import { wocheMoSo } from "../../modules/maHeute/logic.js";
import { berlinLokalMittag, schichtTagBerlin } from "../../lib/zeitBerlinMa1218.js";

const WURZEL = path.resolve(__dirname, "../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const an = () => schalterLeserSetzen(() => ({ [ZEIT_BERLIN_MA]: "an" }));
afterEach(() => schalterLeserSetzen(null));
const T = (iso) => new Date(iso);

// la règle d'hier, recopiée telle quelle (setHours du poste) : clé AUS = elle
function altFaellig(einsatz, monday, jetzt) {
  const d = dayDate(monday, einsatz.tag); if (!d) return false;
  const ende = new Date(d); const m = String(einsatz.bis || "").trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (m) { ende.setHours(+m[1], +m[2], 0, 0); const v = String(einsatz.von || "").trim().match(/^(\d{1,2})[:.](\d{2})$/);
    if (v && +m[1] * 60 + +m[2] <= +v[1] * 60 + +v[2]) ende.setDate(ende.getDate() + 1); } else ende.setHours(23, 59, 59, 999);
  return jetzt.getTime() >= ende.getTime();
}

const FAELLE = [
  // [titre, einsatz, monday, fin attendue (UTC)]
  ["jour d'hiver (CET)", { tag: 0, von: "06:00", bis: "14:00" }, "2026-12-14", "2026-12-14T13:00:00.000Z"],
  ["lundi stocké en instant (minuit Berlin)", { tag: 0, von: "06:00", bis: "14:00" }, "2026-12-13T23:00:00.000Z", "2026-12-14T13:00:00.000Z"],
  ["nuit du dimanche : fin le lundi", { tag: 6, von: "22:00", bis: "06:00" }, "2026-12-14", "2026-12-21T05:00:00.000Z"],
  ["sans heure de fin : 23:59:59.999 de Berlin", { tag: 1, von: "", bis: "" }, "2026-12-14", "2026-12-15T22:59:59.999Z"],
  ["bascule d'été (dimanche 29.03, CEST)", { tag: 6, von: "07:00", bis: "12:00" }, "2026-03-23", "2026-03-29T10:00:00.000Z"],
  ["heure écrite avec un point", { tag: 2, von: "7.30", bis: "16.15" }, "2026-12-14", "2026-12-16T15:15:00.000Z"],
];

describe("① istFaellig à Berlin : mêmes instants en UTC et à Berlin", () => {
  for (const [titel, e, mo, ende] of FAELLE) {
    it(titel, () => {
      expect(schichtEndeBerlin(e, mo).toISOString()).toBe(ende);
      const fin = T(ende).getTime();
      expect(istFaelligBerlin(e, mo, new Date(fin - 1))).toBe(false);
      expect(istFaelligBerlin(e, mo, new Date(fin))).toBe(true);
      an();
      expect(istFaellig(e, mo, new Date(fin - 1))).toBe(false);
      expect(istFaellig(e, mo, new Date(fin))).toBe(true);
    });
  }
  it("illisible → false, jamais une fin inventée", () => {
    expect(montagBerlin("kein Datum")).toBe("");
    expect(schichtEndeBerlin({ tag: "x", bis: "14:00" }, "2026-12-14")).toBe(null);
    expect(istFaelligBerlin({ tag: 0, bis: "14:00" }, null, T("2030-01-01T00:00:00Z"))).toBe(false);
  });
});

describe("② clé AUS (absente, « aus », « AN », « true », vide) : istFaellig = la règle d'hier", () => {
  for (const w of [undefined, "aus", "AN", "true", ""]) {
    it(String(w), () => {
      schalterLeserSetzen(() => (w === undefined ? {} : { [ZEIT_BERLIN_MA]: w }));
      expect(zeitBerlinMaAn()).toBe(false);
      for (const [, e, mo, ende] of FAELLE) for (const dt of [-7200000, -3600000, -1, 0, 3600000, 7200000]) {
        const j = new Date(T(ende).getTime() + dt);
        expect(istFaellig(e, mo, j)).toBe(altFaellig(e, mo, j));
      }
    });
  }
});

describe("③ MaHeute : l'heure, le jour, « Ab morgen » à Berlin", () => {
  it("uhr : l'heure de Berlin (hiver et été), illisible → vide", () => {
    expect(uhrBerlin("2026-12-14T13:05:00Z")).toBe("14:05");
    expect(uhrBerlin("2026-07-01T05:42:00Z")).toBe("07:42");
    expect(uhrBerlin("")).toBe("");
    expect(uhrBerlin("nichts")).toBe("");
  });
  it("kurzTag : le jour de Berlin (23:30 UTC le dimanche = déjà lundi à Berlin)", () => {
    const k = kurzTagBerlin(T("2026-12-13T23:30:00Z"));
    expect(k).toContain("14.12");
    expect(k).toMatch(/^Mo/);
  });
  it("dimanche et demain à Berlin, pas au poste", () => {
    expect(sonntagBerlin(T("2026-12-20T22:30:00Z"))).toBe(true);    // 23:30 dimanche à Berlin
    expect(sonntagBerlin(T("2026-12-20T23:30:00Z"))).toBe(false);   // 00:30 lundi à Berlin
    expect(sonntagBerlin(T("2026-12-19T23:30:00Z"))).toBe(true);    // 00:30 dimanche à Berlin (samedi en UTC)
    const m = morgenBerlin(T("2026-12-20T22:30:00Z"));
    expect([m.getFullYear(), m.getMonth() + 1, m.getDate(), m.getHours()]).toEqual([2026, 12, 21, 12]);
    const m2 = morgenBerlin(T("2026-12-19T23:30:00Z"));
    expect([m2.getMonth() + 1, m2.getDate()]).toEqual([12, 21]);
  });
  it("MaHeute complète ses lignes existantes, sous la clé ; clé AUS = l'expression d'hier", () => {
    const s = lies("src/modules/ma-design/MaHeute.jsx");
    expect(s).toContain('const uhr = (iso) => { if (zeitBerlinMaAn()) return uhrBerlin(iso); const d = iso ? new Date(iso) : null;');
    expect(s).toContain('const kurzTag = (d) => zeitBerlinMaAn() ? kurzTagBerlin(d) : d.toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit" });');
    expect(s).toContain("(zeitBerlinMaAn() ? sonntagBerlin(zeit) : zeit.getDay() === 0)");
    expect(s).toContain("(zeitBerlinMaAn() && morgenBerlin(zeit)) || (() => { const m = new Date(zeit); m.setDate(m.getDate() + 1); return m; })()");
    expect(s.split("\n").length).toBe(543);   // 542 lignes + la fin de fichier : aucune ligne ajoutée
  });
});

describe("⑤ « Diese Woche » (wocheMoSo) : la semaine lundi–dimanche de Berlin, même résultat sur 4 fuseaux", () => {
  const zelle = (name) => ({ perDay: [{ gemeldet: name, funktion: "150" }, {}, {}, {}, {}, {}, {}] });
  const block = (bs) => ({ titles: [bs, "", "", "", "", "", ""], days: [{ uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}, {}], pers: [zelle("Erika Muster")] });
  const daten = (mo51) => ({ stammdaten: { mitarbeiter: [] }, weeks: [
    { tag: "KW51", monday: mo51, blocks: [block("BS-014")] }, { tag: "KW52", monday: "2026-12-21", blocks: [block("BS-021")] }] });
  const kurz = (w) => w.map((t) => [t.tag, t.heute, t.weekTag, t.schichten.map((x) => x.baustelle).join("+")]);
  for (const mo51 of ["2026-12-14", "2026-12-13T23:00:00.000Z"]) {
    it(`dimanche 23:30 à Berlin : KW51, aujourd'hui = dimanche (lundi ${mo51})`, () => {
      an();
      const w = kurz(wocheMoSo(daten(mo51), "Erika Muster", T("2026-12-20T22:30:00Z")));
      expect(w[0]).toEqual(["2026-12-14", false, "KW51", "BS-014"]);
      expect(w[6]).toEqual(["2026-12-20", true, "KW51", ""]);
      expect(w.filter((x) => x[1]).length).toBe(1);
    });
  }
  it("lundi 00:30 à Berlin (dimanche en UTC, à l'ouest) : déjà KW52, aujourd'hui = lundi", () => {
    an();
    const w = kurz(wocheMoSo(daten("2026-12-14"), "Erika Muster", T("2026-12-20T23:30:00Z")));
    expect(w[0]).toEqual(["2026-12-21", true, "KW52", "BS-021"]);
    expect(w[6][0]).toBe("2026-12-27");
  });
  it("lundi 07:00 à Berlin (dimanche 22:00 à Los Angeles, lundi 15:00 à Tokyo) : même semaine partout", () => {
    an();
    expect(kurz(wocheMoSo(daten("2026-12-14"), "Erika Muster", T("2026-12-14T06:00:00Z")))[0]).toEqual(["2026-12-14", true, "KW51", "BS-014"]);
  });
  it("aides : le midi local du jour de Berlin, le jour de Berlin d'une Schicht", () => {
    const m = berlinLokalMittag(T("2026-12-20T23:30:00Z"));
    expect([m.getFullYear(), m.getMonth() + 1, m.getDate(), m.getHours()]).toEqual([2026, 12, 21, 12]);
    expect(schichtTagBerlin("2026-12-13T23:00:00.000Z", 6)).toBe("2026-12-20");
    expect(schichtTagBerlin("2026-12-14", "x")).toBe("");
    expect(berlinLokalMittag("nichts")).toBe(null);
  });
  it("maHeute/logic.js complète ses lignes existantes (nombre de lignes de la base) ; clé AUS = les expressions d'hier", () => {
    const s = lies("src/modules/maHeute/logic.js");
    expect(s).toContain("const berlin = zeitBerlinMaAn(); if (berlin) jetzt = berlinLokalMittag(jetzt) || jetzt; const week = aktuelleWoche(data, jetzt);");
    expect(s).toContain("if (berlin) return schichtTagBerlin(week.monday, e.tag) === iso; const x = dayDate(week.monday, e.tag); return x && isoDay(x) === iso;");
  });
});

describe("④ pureté : aucune paie, aucune écriture", () => {
  it("le module n'importe que schalterKarte et dates", () => {
    const s = lies("src/lib/zeitBerlinMa1218.js");
    const imp = [...s.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]).sort();
    expect(imp).toEqual(["./dates.js", "./schalterKarte.js"]);
    expect(s).not.toMatch(/lohn|AbwesenheitenView|woche\.js|vertretungQuelle|supabase|localStorage|fetch\(/);
  });
});
