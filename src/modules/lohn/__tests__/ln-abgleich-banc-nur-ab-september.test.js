// globals node : déclarés par eslint.config.js (train 31)
// ============================================================
//  04.11.2026 · LN-ABGLEICH — DER BANC : NUR SEPTEMBER, OKTOBER UND DIE MONATE DANACH BEWEGEN SICH.
//
//  Inhaber (Koordination 18:15) : « On corrige partout staging et prod » — die Regeln der Lohnnachweise
//  gelten ab dem 01.09.2026 ; August und davor bleiben auf den Cent, was sie waren.
//  Eine erfundene Sicherung (Form von lib/backup.js : `keys`), Juni bis November 2026, durch die
//  Vorher/Nachher-Tafel (`lnAbgleichVergleich`, dieselben Türen wie der Lohn-Schirm) :
//   · Juni, Juli, August : jede Zeile, jedes Feld, alt = neu ;
//   · September, Oktober, November : jede Person bewegt sich, und die Bewegung ist die der Regeln
//     (Pause 30 min bei 9 h brutto, NZ 23–06 mit der ganzen Pause, VMA 8 € ausgezahlt, AZK einbehalten).
//
//  MONDE INVENTÉ : « LN-Vera » (Vollzeit, Tagschicht), « LN-Nino » (Minijob, Nacht und Sonntag),
//  « LN-Bea » (Büro). Sätze erfunden.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { lnAbgleichVergleich, lnAbgleichVergleichCsv, sdOhneAbgleich } from "../lnAbgleichVergleich.js";

const VERA = { id: "ln-vera", name: "LN-Vera", vertrag: "vollzeit_168" };
const NINO = { id: "ln-nino", name: "LN-Nino", vertrag: "geringfuegig_40" };
const BEA = { id: "ln-bea", name: "LN-Bea", vertrag: "vollzeit_168", einsatzbereich: "buero" };
const zelle = (ma) => ({ funktion: "100 SI", gemeldet: ma.name, abgerechnet: "", auto: "", maId: ma.id });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function block(ma, uhrzeiten) {   // uhrzeiten : 7 Einträge, "" = frei
  const b = { ...emptyBlock(), titles: Array(7).fill("LN Musterbahnhof") };
  uhrzeiten.forEach((u, d) => { if (u) { b.days[d].uhrzeit = u; b.days[d].status = "Erfolgreich"; } });
  b.pers = [{ perDay: uhrzeiten.map((u) => (u ? zelle(ma) : leer())) }];
  return b;
}
const KEYS = { "plan:index": [] };
for (let t = Date.UTC(2026, 5, 1); t <= Date.UTC(2026, 10, 30); t += 7 * 86400000) {   // jeder Montag 01.06.–30.11.2026
  const mo = new Date(t); const tag = "LN-" + mo.toISOString().slice(0, 10);
  const okt = mo.getUTCMonth() === 9;
  const vera = okt ? ["07:00-16:00", "07:00-16:00", "07:00-16:00", "", "", "", ""] : ["07:00-16:00", "07:00-16:00", "07:00-16:00", "07:00-16:00", "07:00-16:00", "", ""];
  KEYS["plan:index"].push(tag);
  KEYS["plan:week:" + tag] = { tag, monday: mo.toISOString(), blocks: [block(VERA, vera), block(NINO, ["", "22:00-06:00", "", "", "", "", "06:00-16:00"])] };
}
KEYS["app:stammdaten"] = { mitarbeiter: [VERA, NINO, BEA], loehne: { [VERA.id]: { std: 16 }, [NINO.id]: { std: 14 }, [BEA.id]: { std: 18 } } };
KEYS["state:lohnkonfig"] = { nurBestaetigt: false };
KEYS["state:buero"] = [];
for (let t = Date.UTC(2026, 5, 1); t <= Date.UTC(2026, 10, 30); t += 86400000) {
  const d = new Date(t); const wd = d.getUTCDay(); if (wd === 0 || wd === 6) continue;
  KEYS["state:buero"].push({ id: "b-" + t, maId: BEA.id, datum: d.toISOString().slice(0, 10), von: "08:00", bis: "16:30", stunden: 8, geprueft: true });
}
const MONATE = ["2026-06", "2026-07", "2026-08", "2026-09", "2026-10", "2026-11"];
const ERG = lnAbgleichVergleich({ keys: KEYS, monate: MONATE, bezahltAlt: [] });   // ohne « bezahlt alt »
const KEYS_ALT = { ...KEYS, "app:stammdaten": { ...KEYS["app:stammdaten"], bereitsAusgezahltAlt: ["2026-09", "2026-10"] } };   // 05.11.2026 : der Standard ist leer — die Liste steht ausdrücklich in den Stammdaten
const zeile = (monat, name) => ERG.zeilen.find((z) => z.monat === monat && z.name === name);
const FELDER = ["stunden", "grundlohn", "zuschlaege", "abwesenheiten", "aufstockung", "azk", "brutto", "vma"];

describe("LN-ABGLEICH · Banc — August und davor : auf den Cent unverändert", () => {
  for (const monat of ["2026-06", "2026-07", "2026-08"]) {
    it(`${monat} : jede Zeile, jedes Feld, alt = neu`, () => {
      const zs = ERG.zeilen.filter((z) => z.monat === monat);
      expect(zs.length).toBe(3);
      for (const z of zs) for (const f of FELDER) expect(z[f + "Neu"], `${z.name} ${f}`).toBe(z[f + "Alt"]);
      expect(ERG.summe[monat].differenzBrutto).toBe(0);
    });
  }
});

describe("LN-ABGLEICH · Banc — September, Oktober, November : nach den Regeln der Nachweise", () => {
  it("LN-Vera (07:00–16:00) : 8,5 h statt 8,25 h je Tag (Pause 30 min bis 9 h brutto)", () => {
    const z = zeile("2026-09", "LN-Vera");
    expect(z.stundenAlt).toBe(22 * 8.25); expect(z.stundenNeu).toBe(22 * 8.5);
  });
  it("LN-Vera, September : 187 h gegen 168 h → 19 h Aufbau einbehalten (−19 × 16 € = −304 €), Oktober ausgezahlt", () => {
    expect(zeile("2026-09", "LN-Vera").azkNeu).toBe(-304);
    expect(zeile("2026-09", "LN-Vera").azkAlt).toBe(0);
    // Oktober : Do/Fr 01.–02.10. (Woche ab 28.09.) + 4 Wochen × 3 Tage = 14 Tage × 8,5 h = 119 h < 168 :
    // Abbau aus dem Saldo, gekappt auf 19 h (der September-Aufbau, einbehalten → jetzt bezahlt) ; NEU 0.
    expect(zeile("2026-10", "LN-Vera").azkNeu).toBe(19 * 16);
  });
  it("LN-Nino : NZ 23–06 mit der ganzen Pause, VMA ausgezahlt 8 € statt Hinweis 14 €", () => {
    const z = zeile("2026-09", "LN-Nino");
    expect(z.zuschlaegeNeu).not.toBe(z.zuschlaegeAlt);
    expect(z.vmaAlt).toBe(0);
    expect(z.vmaNeu).toBeGreaterThan(0);
    expect(z.vmaNeu % 8).toBe(0);
  });
  it("jeder der drei Monate bewegt sich", () => {
    for (const m of ["2026-09", "2026-10", "2026-11"]) expect(ERG.summe[m].differenzBrutto !== 0 || ERG.summe[m].vmaNeu !== ERG.summe[m].vmaAlt, m).toBe(true);
  });
  it("die CSV trägt jede Zeile, deutsches Komma", () => {
    const csv = lnAbgleichVergleichCsv(ERG);
    expect(csv.split("\n").length).toBe(ERG.zeilen.length + 2);
    expect(csv).toContain('"2026-09";"baustelle";"LN-Vera";181,5;187');
  });
  it("die Rechnung « alt » schaltet jeden Stichtag aus und lässt eingespielte Versionen weg", () => {
    const alt = sdOhneAbgleich({ zuschlaege: { regeln: [{ id: "ln-z-uez", herkunft: "ln-abgleich" }, { id: "z-nacht" }] } });
    expect(alt.lnAbgleichAb).toBe("aus"); expect(alt.azkFolgemonatAb).toBe("aus");
    expect(alt.zuschlaege.regeln.map((r) => r.id)).toEqual(["z-nacht"]);
  });
});

describe("LN-ABGLEICH · Banc — Sep. + Okt. alt ausgezahlt (Liste in den Stammdaten, ohne Photo) : bereits ausgezahlt = Brutto alt, JEDE Zeile", () => {
  const S = lnAbgleichVergleich({ keys: KEYS_ALT, monate: MONATE });   // ohne Angabe : die Liste der Stammdaten
  it("Standard (ohne Liste) : kein Monat « alt ausgezahlt »", () => { expect(lnAbgleichVergleich({ keys: KEYS, monate: MONATE }).bezahltAlt).toEqual([]); });
  const ct = (x) => Math.round((+x || 0) * 100);
  const zs = (monat, name) => S.zeilen.find((z) => z.monat === monat && z.name === name);
  it("die Liste ist die der App ; « aus » und [] schalten sie ab", () => {
    expect(S.bezahltAlt).toEqual(["2026-09", "2026-10"]);
    expect(lnAbgleichVergleich({ keys: KEYS_ALT, monate: MONATE, bezahltAlt: "aus" }).bezahltAlt).toEqual([]);
  });
  it("Befund prod (Okt. Brutto alt ≠ bereits ausgezahlt) : jede Zeile — Baustelle UND Büro, mit und ohne Bewegung — trägt bereits ausgezahlt = Brutto alt ; die Summen sind gleich", () => {
    for (const m of ["2026-09", "2026-10"]) {
      const zeilen = S.zeilen.filter((z) => z.monat === m);
      expect(zeilen.some((z) => z.bereich === "buero")).toBe(true);
      for (const z of zeilen) expect(z.bereitsAusgezahlt, `${m} ${z.name}`).toBe(z.bruttoAlt);
      expect(S.summe[m].bereitsAusgezahlt, m).toBe(S.summe[m].bruttoAlt);
    }
    for (const m of ["2026-06", "2026-07", "2026-08", "2026-11"]) for (const z of S.zeilen.filter((x) => x.monat === m)) expect(z.bereitsAusgezahlt, `${m} ${z.name}`).toBe("");
  });
  it("die Kette : ausgezahlt Sep. alt + Okt. alt + Nov. = Sep. + Okt. + Nov. neu (jeder für sich) + Ausgleich offen, je Person", () => {
    for (const name of ["LN-Vera", "LN-Nino"]) {
      const gezahlt = ct(zs("2026-09", name).bruttoAlt) + ct(zs("2026-10", name).bruttoAlt) + ct(zs("2026-11", name).bruttoNeu);
      const geschuldet = ct(zeile("2026-09", name).bruttoNeu) + ct(zeile("2026-10", name).bruttoNeu) + ct(zeile("2026-11", name).bruttoNeu);
      expect(gezahlt, name).toBe(geschuldet + ct(zs("2026-11", name).ausgleichOffen));
      expect(zs("2026-10", name).ausgleichAusVormonat, name).toBe(zs("2026-09", name).ausgleichFolgemonat);   // der September kommt im (gerechneten) Oktober an …
      expect(zs("2026-11", name).ausgleichAusVormonat + zs("2026-11", name).ausgleichOffen, name).toBeCloseTo(zs("2026-10", name).ausgleichFolgemonat, 2);   // … und mit ihm im November
    }
    expect(S.summe["2026-11"].ausgleichOffen).toBe(S.zeilen.filter((z) => z.monat === "2026-11").reduce((s, z) => s + z.ausgleichOffen, 0));
  });
  it("Brutto neu nie < 0", () => {
    for (const z of S.zeilen) expect(z.bruttoNeu, `${z.monat} ${z.name}`).toBeGreaterThanOrEqual(0);
  });
});

describe("LN-ABGLEICH · Banc — die Sicherung des Bancs (für scripts/ln-abgleich-vergleich.mjs)", () => {
  it("hat die Form einer Sicherung (keys) ; mit LN_BANC_KEYS wird sie geschrieben", async () => {
    expect(Object.keys(KEYS)).toEqual(expect.arrayContaining(["plan:index", "app:stammdaten", "state:buero"]));
    if (process.env.LN_BANC_KEYS) (await import("node:fs")).writeFileSync(process.env.LN_BANC_KEYS, JSON.stringify({ typ: "backup", keys: KEYS }));
  });
});

describe("LN-ABGLEICH · Banc — Oktober alt ausgezahlt (« B ») : bereits ausgezahlt, Ausgleich November, Brutto nie < 0", () => {
  const B = lnAbgleichVergleich({ keys: KEYS, monate: MONATE, bezahltAlt: ["2026-10"] });
  const zb = (monat, name) => B.zeilen.find((z) => z.monat === monat && z.name === name);
  const ct = (x) => Math.round((+x || 0) * 100);
  it("Oktober : bereits ausgezahlt = alt, Ausgleich im Folgemonat = neu − alt ; der November trägt ihn im Brutto neu", () => {
    for (const name of ["LN-Vera", "LN-Nino"]) {
      const o = zb("2026-10", name), n = zb("2026-11", name);
      expect(o.bereitsAusgezahlt, name).toBe(o.bruttoAlt);
      expect(ct(o.ausgleichFolgemonat), name).toBe(ct(o.bruttoNeu) - ct(o.bruttoAlt));
      expect(n.ausgleichAusVormonat, name).toBe(o.ausgleichFolgemonat);
      // ausgezahlt Oktober (alt) + November (neu, mit Ausgleich) = Oktober neu + November neu, auf den Cent
      expect(ct(o.bruttoAlt) + ct(n.bruttoNeu), name).toBe(ct(zeile("2026-10", name).bruttoNeu) + ct(zeile("2026-11", name).bruttoNeu));
    }
  });
  it("Juni bis September : ohne Ausgleich, wie ohne « bezahlt alt »", () => {
    for (const m of ["2026-06", "2026-07", "2026-08", "2026-09"]) for (const z of B.zeilen.filter((x) => x.monat === m)) {
      expect(z.bruttoNeu).toBe(zeile(m, z.name).bruttoNeu); expect(z.ausgleichAusVormonat).toBe(0); expect(z.bereitsAusgezahlt).toBe("");
    }
  });
  it("Brutto neu nie < 0, in keinem Monat", () => {
    for (const z of B.zeilen) expect(z.bruttoNeu, `${z.monat} ${z.name}`).toBeGreaterThanOrEqual(0);
  });
  it("die CSV trägt die neuen Spalten am Ende (Semikolon, Komma)", () => {
    const csv = lnAbgleichVergleichCsv(B);
    expect(csv.split("\n")[0]).toMatch(/;differenzAuszahlungMitVma;bereitsAusgezahlt;ausgleichFolgemonat;azkBereitsAusgezahltStunden;ausgleichAusVormonat;ausgleichOffen$/);
    const o = zb("2026-10", "LN-Vera");
    expect(csv).toContain(`;${String(o.bereitsAusgezahlt).replace(".", ",")};${String(o.ausgleichFolgemonat).replace(".", ",")};`);
  });
});
