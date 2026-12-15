// ============================================================
//  HOTFIX 15.12 — `hotfix:ruhe_wochengrenze_1215`, suite (registre Z, chiffre Z-DST-01) : le créneau de
//  `zeitfenster` (src/lib/zwilling/paar1215.js) et la règle des 11 h de « Diese Woche prüfen » (`kollidiert`,
//  `konfliktGruppen`, `wocheGemeinsam`) aux changements d'heure.
//  AUS : l'heure murale lue comme UTC — la nuit 22:00-06:00 dure 8 h tous les jours (le défaut, à l'octet).
//  AN  : des instants de Berlin — 9 h la nuit du 24./25.10.2026, 7 h celles du 28./29.03.2026 et du 27./28.03.2027.
//  Valeurs d'or calculées À LA MAIN (UTC = Berlin − 1 h en hiver, − 2 h en été ; bascules le dimanche à 01:00 UTC :
//  29.03.2026 et 28.03.2027 02:00 CET → 03:00 CEST ; 25.10.2026 03:00 CEST → 02:00 CET). Le même résultat en UTC et à
//  Berlin. Monde inventé : « Paul Erfunden », « Baustelle Nord (erfunden) ».
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { zeitfenster, kollidiert, konfliktGruppen, wocheGemeinsam } from "../../lib/zwilling/paar1215.js";

const SCHALTER = "hotfix:ruhe_wochengrenze_1215";
const an = () => schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));
const aus = () => schalterLeserSetzen(() => ({ [SCHALTER]: "aus" }));
afterEach(() => schalterLeserSetzen(null));

/** minutes depuis 1970 d'un instant UTC */
const U = (j, mo, t, h = 0, mi = 0) => Date.UTC(j, mo - 1, t, h, mi) / 60000;
const std = (f) => (f.bis - f.von) / 60;

// ------------------------------------------------------------ les cas (calculés à la main)
const FAELLE = [
  // id, iso, uhrzeit, AUS {von, bis} (mur lu comme UTC), AN {von, bis} (instants réels)
  ["Z-DST-01 Rückstellung", "2026-10-24", "22:00-06:00", [U(2026, 10, 24, 22), U(2026, 10, 25, 6)], [U(2026, 10, 24, 20), U(2026, 10, 25, 5)]],      // 22 CEST → 06 CET : 9 h
  ["Z-DST-01 Umstellung 2027", "2027-03-27", "22:00-06:00", [U(2027, 3, 27, 22), U(2027, 3, 28, 6)], [U(2027, 3, 27, 21), U(2027, 3, 28, 4)]],      // 22 CET → 06 CEST : 7 h
  ["Umstellung 2026", "2026-03-28", "22:00-06:00", [U(2026, 3, 28, 22), U(2026, 3, 29, 6)], [U(2026, 3, 28, 21), U(2026, 3, 29, 4)]],              // 7 h
  ["Winter, ohne Umstellung", "2026-12-27", "22:00-06:00", [U(2026, 12, 27, 22), U(2026, 12, 28, 6)], [U(2026, 12, 27, 21), U(2026, 12, 28, 5)]],   // 8 h
  ["Sommer, ohne Umstellung", "2026-07-11", "22:00-06:00", [U(2026, 7, 11, 22), U(2026, 7, 12, 6)], [U(2026, 7, 11, 20), U(2026, 7, 12, 4)]],       // 8 h
  ["Tag der Rückstellung", "2026-10-25", "06:00-14:00", [U(2026, 10, 25, 6), U(2026, 10, 25, 14)], [U(2026, 10, 25, 5), U(2026, 10, 25, 13)]],      // CET : 8 h
  // heure répétée : début à la première occurrence (CEST), fin à la seconde (CET) — la Schicht la plus large
  ["wiederholte Stunde, Beginn", "2026-10-25", "02:30-05:00", [U(2026, 10, 25, 2, 30), U(2026, 10, 25, 5)], [U(2026, 10, 25, 0, 30), U(2026, 10, 25, 4)]],   // 3 h 30
  ["wiederholte Stunde, Ende", "2026-10-25", "01:00-02:30", [U(2026, 10, 25, 1), U(2026, 10, 25, 2, 30)], [U(2026, 10, 24, 23), U(2026, 10, 25, 1, 30)]],    // 2 h 30
  // heure sautée : 02:30 n'existe pas, il se lit 03:30 d'été (comme berlinInstant et le navigateur)
  ["übersprungene Stunde 2026", "2026-03-29", "02:30-06:00", [U(2026, 3, 29, 2, 30), U(2026, 3, 29, 6)], [U(2026, 3, 29, 1, 30), U(2026, 3, 29, 4)]],        // 2 h 30
  ["übersprungene Stunde 2027", "2027-03-28", "01:00-04:00", [U(2027, 3, 28, 1), U(2027, 3, 28, 4)], [U(2027, 3, 28, 0), U(2027, 3, 28, 2)]],                // 01 CET → 04 CEST : 2 h
  // les autres graphies que ZEIT lit
  ["Punkt und bis", "2026-10-24", "22.00 bis 6", [U(2026, 10, 24, 22), U(2026, 10, 25, 6)], [U(2026, 10, 24, 20), U(2026, 10, 25, 5)]],
  ["Halbgeviertstrich", "2027-03-27", "22–6", [U(2027, 3, 27, 22), U(2027, 3, 28, 6)], [U(2027, 3, 27, 21), U(2027, 3, 28, 4)]],
  ["ISO mit Uhrzeit", "2026-10-24T00:00:00Z", "22:00-06:00", [U(2026, 10, 24, 22), U(2026, 10, 25, 6)], [U(2026, 10, 24, 20), U(2026, 10, 25, 5)]],
  // heure illisible : toute la journée — sous la clé, la journée de Berlin (25 h / 23 h aux bascules)
  ["unlesbar Rückstellung", "2026-10-25", "nach Absprache", [U(2026, 10, 25), U(2026, 10, 26)], [U(2026, 10, 24, 22), U(2026, 10, 25, 23)]],      // 25 h
  ["unlesbar Umstellung 2026", "2026-03-29", "", [U(2026, 3, 29), U(2026, 3, 30)], [U(2026, 3, 28, 23), U(2026, 3, 29, 22)]],                       // 23 h
  ["unlesbar Umstellung 2027", "2027-03-28", null, [U(2027, 3, 28), U(2027, 3, 29)], [U(2027, 3, 27, 23), U(2027, 3, 28, 22)]],                     // 23 h
  ["unlesbar Winter", "2026-12-27", "Frühschicht", [U(2026, 12, 27), U(2026, 12, 28)], [U(2026, 12, 26, 23), U(2026, 12, 27, 23)]],                // 24 h
];

describe("Z-DST-01 — la durée de la nuit au changement d'heure", () => {
  it("AN : 9 Std. (24./25.10.) · 7 Std. (27./28.03.) — le chiffre du registre", () => {
    an();
    expect([zeitfenster("2026-10-24", "22:00-06:00"), zeitfenster("2027-03-27", "22:00-06:00")].map(std)).toEqual([9, 7]);
    expect(std(zeitfenster("2026-03-28", "22:00-06:00"))).toBe(7);
    expect(std(zeitfenster("2026-12-27", "22:00-06:00"))).toBe(8);
  });
  it("AUS : 8 et 8, comme aujourd'hui (l'heure lue sans fuseau)", () => {
    aus();
    expect([zeitfenster("2026-10-24", "22:00-06:00"), zeitfenster("2027-03-27", "22:00-06:00")].map(std)).toEqual([8, 8]);
  });
});

describe("zeitfenster, cas par cas", () => {
  for (const [id, iso, uhr, soll, ist] of FAELLE) {
    const gelesen = !(uhr == null || !/\d/.test(uhr));
    it(`${id} — AUS`, () => {
      aus();
      expect(zeitfenster(iso, uhr)).toEqual({ von: soll[0], bis: soll[1], gelesen });
    });
    it(`${id} — AN`, () => {
      an();
      expect(zeitfenster(iso, uhr)).toEqual({ von: ist[0], bis: ist[1], gelesen });
    });
  }
  it("jour illisible : null, AN comme AUS", () => {
    for (const s of [aus, an]) {
      s();
      for (const iso of ["", null, undefined, "28.03.2026", "morgen"]) expect(zeitfenster(iso, "22:00-06:00")).toBe(null);
    }
  });
  it("AN : jamais d'exception, et un jour impossible retombe sur le calcul d'aujourd'hui", () => {
    an();
    expect(() => zeitfenster("2026-13-45", "22:00-06:00")).not.toThrow();
    expect(() => zeitfenster({}, {})).not.toThrow();
  });
});

describe("la règle des 11 h aux changements d'heure (kollidiert, konfliktGruppen)", () => {
  // [iso A, Schicht A, iso B, Schicht B, repos réel en h (à la main), AUS kollidiert, AN kollidiert]
  const PAARE = [
    // 25.10.2026 : 22:00 CEST (20:00Z) → 08:00 CET (07:00Z) = 11 h réelles ; le mur en voit 10
    ["2026-10-24", "14:00-22:00", "2026-10-25", "08:00-16:00", 11, true, false],
    // 29.03.2026 : 23:00 CET (22:00Z) → 10:00 CEST (08:00Z) = 10 h réelles ; le mur en voit 11
    ["2026-03-28", "16:00-23:00", "2026-03-29", "10:00-18:00", 10, false, true],
    // 28.03.2027 : la même chose un an plus tard
    ["2027-03-27", "16:00-23:00", "2027-03-28", "10:00-18:00", 10, false, true],
    // nuit qui passe minuit, puis le lendemain soir : 06:00 CET (05:00Z) 25.10 → 16:00 CET (15:00Z) = 10 h, le mur aussi
    ["2026-10-24", "22:00-06:00", "2026-10-25", "16:00-23:00", 10, true, true],
    // 29.03.2026 : 06:00 CEST (04:00Z) → 17:00 CEST (15:00Z) = 11 h, le mur aussi
    ["2026-03-28", "22:00-06:00", "2026-03-29", "17:00-23:00", 11, false, false],
    // semaine sans bascule : identique AN et AUS
    ["2026-12-27", "14:00-22:00", "2026-12-28", "08:00-16:00", 10, true, true],
    ["2026-12-27", "14:00-22:00", "2026-12-28", "09:00-17:00", 11, false, false],
  ];
  for (const [ia, sa, ib, sb, h, sollAus, sollAn] of PAARE) {
    it(`${ia} ${sa} → ${ib} ${sb} (${h} h réelles) : AUS ${sollAus}, AN ${sollAn}`, () => {
      aus();
      const a0 = zeitfenster(ia, sa), b0 = zeitfenster(ib, sb);
      expect(kollidiert(a0, b0)).toBe(sollAus);
      expect(konfliktGruppen([a0, b0]).length).toBe(sollAus ? 1 : 2);
      an();
      const a1 = zeitfenster(ia, sa), b1 = zeitfenster(ib, sb);
      expect((b1.von - a1.bis) / 60).toBe(h);
      expect(kollidiert(a1, b1)).toBe(sollAn);
      expect(konfliktGruppen([a1, b1]).length).toBe(sollAn ? 1 : 2);
    });
  }
});

describe("wocheGemeinsam — Paul Erfunden ne tient pas deux postes à moins de 11 h", () => {
  const STAND = { LUECKE: "luecke", GEDECKT: "gedeckt", ZU_BESTAETIGEN: "zu_bestaetigen" };
  const zeile = (iso, uhrzeit, label) => ({
    iso, uhrzeit, label, baustelle: "Baustelle Nord (erfunden)", offen: 1, fehlt: 0, status: STAND.GEDECKT,
    _kandidaten: [{ k: "name:paul erfunden", sicher: true }],
  });
  const lauf = (a, b) => { const z = [zeile(...a, "A"), zeile(...b, "B")]; return { r: wocheGemeinsam(z, STAND), z }; };
  it("29.03.2026 : 10 h réelles — AN, un poste manque ; AUS, aucun", () => {
    aus();
    expect(lauf(["2026-03-28", "16:00-23:00"], ["2026-03-29", "10:00-18:00"]).r.fehlen).toBe(0);
    an();
    const { r, z } = lauf(["2026-03-28", "16:00-23:00"], ["2026-03-29", "10:00-18:00"]);
    expect(r.fehlen).toBe(1);
    expect(z[1].status).toBe(STAND.LUECKE);
    expect(z[0].konflikt.map((k) => k.label)).toEqual(["B"]);
  });
  it("28.03.2027 : 10 h réelles — AN, un poste manque ; AUS, aucun", () => {
    aus();
    expect(lauf(["2027-03-27", "16:00-23:00"], ["2027-03-28", "10:00-18:00"]).r.fehlen).toBe(0);
    an();
    expect(lauf(["2027-03-27", "16:00-23:00"], ["2027-03-28", "10:00-18:00"]).r.fehlen).toBe(1);
  });
  it("25.10.2026 : 11 h réelles — AN, Paul tient les deux ; AUS, un poste manque", () => {
    aus();
    expect(lauf(["2026-10-24", "14:00-22:00"], ["2026-10-25", "08:00-16:00"]).r.fehlen).toBe(1);
    an();
    const { r, z } = lauf(["2026-10-24", "14:00-22:00"], ["2026-10-25", "08:00-16:00"]);
    expect(r.fehlen).toBe(0);
    expect(z.map((x) => x.konflikt)).toEqual([[], []]);
  });
});

describe("AUS — aujourd'hui à l'octet", () => {
  // l'empreinte de toutes les sorties d'AUS (carte absente, « aus », autre valeur) — épinglée sur la base 98e19a50ad,
  // la même en UTC et à Berlin (zeitfenster d'aujourd'hui ne lit pas le fuseau)
  const ISO = ["2026-03-28", "2026-03-29", "2026-10-24", "2026-10-25", "2027-03-27", "2027-03-28", "2026-12-27", "2026-07-11", "", "x"];
  const UHR = ["22:00-06:00", "06:00-14:00", "02:30-05:00", "01:00-02:30", "02:30-06:00", "14:00-22:00", "22.00 bis 6", "22–6", "", null, "Frühschicht", "8-8"];
  const sortie = () => JSON.stringify(ISO.flatMap((i) => UHR.map((u) => zeitfenster(i, u))));
  const md5 = (s) => createHash("md5").update(s).digest("hex");
  it("sans carte, « aus », « AN », carte qui lève : la même empreinte", () => {
    const werte = [];
    schalterLeserSetzen(null); werte.push(md5(sortie()));
    aus(); werte.push(md5(sortie()));
    schalterLeserSetzen(() => ({ [SCHALTER]: "AN" })); werte.push(md5(sortie()));
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); werte.push(md5(sortie()));
    expect(new Set(werte).size).toBe(1);
    expect(werte[0]).toBe("a700caf4c3cb9048cf232c265db4fe62");
  });
});
