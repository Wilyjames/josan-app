// ============================================================
//  M8 · n°753 (22.11.2026) — « Wecker laden » n'annulait plus les UID de position d'avant.
//
//  Mesure E2 (RESULTAT-10, branche a/rev-lib-1111 @1af4f418fd, banc ics-uid-stabil) : depuis
//  2061e16498 (l-woche 2c), `buildICS` porte UN événement par Schicht (n°270 ⑨, n°320 ⑦ le
//  comptent) et les annulations des UID de POSITION des imports d'avant (josan-<name>-<i>) vivent
//  dans `buildICSAltBereinigung` — qu'AUCUN écran n'appelle. Un téléphone qui avait importé
//  l'ancien fichier garde chaque Schicht en double, avec ses trois rappels.
//
//  Correctif, sous la clé NEUVE AUS read_from["ics:alt_uid_bereinigung_1122"] === "an" :
//  l'écran télécharge `buildICSWecker` = buildICS + les annulations, dans le même VCALENDAR.
//  `buildICS` ne change pas (ce que 2061e16498 voulait garder).
//
//  ① AN : le banc ics-uid-stabil de la branche a/rev-lib-1111, rejoué sur le fichier de l'ÉCRAN.
//  ② les deux écrans « Wecker laden » téléchargent buildICSWecker.
//  ③ AUS = octet pour octet (buildICSWecker === buildICS, temps figé).
//  ④ témoin : fichier neuf (téléphone qui n'a jamais importé l'ancien) — RFC 5545, aucun UID en
//     double, une Schicht active = un événement, les annulations sans rappel ni lieu.
//  ⑤ 2061e16498 tient : buildICS ne lit pas la clé, un événement par Schicht même sous AN.
//
//  Avant le correctif `buildICSWecker` n'existe pas : le banc retombe sur `buildICS` (ce que
//  l'écran téléchargeait), et ① rougit pour la vraie raison (aucune annulation).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { demoData } from "../../lib/demoData.js";
import * as W from "../../lib/woche.js";

const CLE = "ics:alt_uid_bereinigung_1122";
const buildICS = W.buildICS;
const wecker = (...a) => (W.buildICSWecker || W.buildICS)(...a);   // ce que l'écran télécharge
const an = () => _readFromFuerBank({ [CLE]: "an" });
const aus = () => _readFromFuerBank(null);

/** UID → { start, status, summary } d'un fichier .ics (repris de ics-uid-stabil). */
function ereignisse(ics) {
  const m = new Map();
  for (const ev of String(ics).split("BEGIN:VEVENT").slice(1)) {
    const f = (k) => ((new RegExp(`\\r?\\n${k}:([^\\r\\n]*)`).exec("\n" + ev) || [])[1] || "");
    m.set(f("UID"), { start: f("DTSTART"), status: f("STATUS"), summary: f("SUMMARY") });
  }
  return m;
}
const vevents = (ics) => String(ics).split("BEGIN:VEVENT\r\n").slice(1).map((v) => v.slice(0, v.indexOf("END:VEVENT\r\n")));
const uids = (ics) => [...String(ics).matchAll(/\r\nUID:([^\r\n]+)/g)].map((m) => m[1]);

beforeEach(aus);
afterAll(aus);

describe("n°753 ① AN — ics-uid-stabil (a/rev-lib-1111) sur le fichier de « Wecker laden »", () => {
  const d1 = demoData();
  const name = d1.stammdaten.mitarbeiter[0].name;
  const d2 = JSON.parse(JSON.stringify(d1));
  d2.weeks[0].blocks[0].days[0].status = "Storniert";
  let vorher, nachher;
  beforeEach(() => { an(); vorher = ereignisse(wecker(name, d1, {})); nachher = ereignisse(wecker(name, d2, {})); });

  it("le monde du banc a bien plusieurs Schichten (garde-fou)", () => {
    expect(vorher.size).toBeGreaterThan(3);
  });

  it("une Schicht qui ne change pas garde son UID", () => {
    const echte = [...vorher.entries()].filter(([u]) => !/-\d+@josan$/.test(u));
    const [uid2, ev2] = echte[1];
    const gleicheStart = [...nachher.entries()].find(([u, e]) => !/-\d+@josan$/.test(u) && e.start === ev2.start && e.summary === ev2.summary);
    expect(gleicheStart, "la Schicht du mardi doit encore être dans le fichier").toBeTruthy();
    expect(gleicheStart[0]).toBe(uid2);
  });

  it("aucun événement déjà importé ne reste orphelin : chaque UID d'avant est réécrit (ou annulé)", () => {
    expect([...vorher.keys()].filter((u) => !nachher.has(u))).toEqual([]);
  });

  it("la Schicht stornierte est annulée sous SON UID (STATUS:CANCELLED), pas réattribuée", () => {
    const [uid1, ev1] = [...vorher.entries()][0];
    const neu = nachher.get(uid1);
    expect(neu).toBeTruthy();
    expect(neu.start).toBe(ev1.start);
    expect(neu.status).toBe("CANCELLED");
  });

  it("la DERNIÈRE Schicht stornierte — son rappel ne survit pas", () => {
    const d3 = JSON.parse(JSON.stringify(d1));
    const liste = [...vorher.entries()].filter(([u]) => !/-\d+@josan$/.test(u));
    const [uidLetzte] = liste[liste.length - 1];
    d3.weeks[2].blocks[0].days[0].status = "Storniert";
    const ersetzt = ereignisse(wecker(name, d3, {})).get(uidLetzte);
    expect(ersetzt, "réécrit").toBeTruthy();
    expect(ersetzt.status).toBe("CANCELLED");
  });

  it("LE DÉFAUT : les UID de position des imports d'avant (josan-<name>-<i>) sont annulés — pas de Schicht en double dans le téléphone", () => {
    const echte = [...vorher.entries()].filter(([u]) => !/-\d+@josan$/.test(u));
    const alte = [...vorher.entries()].filter(([u]) => /-\d+@josan$/.test(u));
    expect(alte.length).toBe(echte.length);
    for (const [, ev] of alte) expect(ev.status).toBe("CANCELLED");
    for (const [u] of echte) expect(u).toMatch(/-s[01]-/);
    // ce sont exactement les annulations du fichier à part de l-woche 2c
    expect(alte.map(([u]) => u)).toEqual([...ereignisse(W.buildICSAltBereinigung(name, d1)).keys()]);
  });
});

describe("n°753 ② les deux écrans « Wecker laden » téléchargent buildICSWecker", () => {
  for (const f of ["src/modules/maDesign2/plan/Plan.jsx", "src/modules/ma/MaPlan.jsx"]) {
    it(f, () => {
      const src = readFileSync(resolve(process.cwd(), f), "utf8");
      // AUDIT A1 (30.11.2026) : les deux écrans passent aussi le maId de la personne (homonymes, `naechsteSchichtenVon`)
      expect(src).toMatch(/downloadText\(`Josan_Schichten_\$\{slug\(name\)\}\.ics`,\s*buildICSWecker\(name,\s*data,\s*hinweise,\s*\{\s*maId:\s*me\s*&&\s*me\.id\s*\}\),\s*"text\/calendar"\)/);
      expect(src, "plus aucun appel direct à buildICS").not.toMatch(/\bbuildICS\(/);
    });
  }
});

describe("n°753 ③ la clé — AUS = octet pour octet", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-22T10:15:30Z")); });
  afterEach(() => vi.useRealTimers());

  it("son nom ; lue « an » seulement, dans un try/catch", () => {
    expect(W.ICS_ALT_UID_BEREINIGUNG_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k); expect(W.icsAltUidBereinigungAn(), JSON.stringify(k)).toBe(false);
    }
    an(); expect(W.icsAltUidBereinigungAn()).toBe(true);
  });

  it("AUS (absente, « aus », « ein », true, « AN ») : le fichier de l'écran = buildICS, octet pour octet, pour chaque MA du monde de démo", () => {
    const d = demoData();
    const h = { [`${d.weeks[0].tag}|0`]: "Hinweis; mit, Sonderzeichen\nzweite Zeile" };
    for (const k of [null, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) {
      _readFromFuerBank(k);
      for (const m of d.stammdaten.mitarbeiter) {
        expect(wecker(m.name, d, h), `${JSON.stringify(k)} ${m.name}`).toBe(buildICS(m.name, d, h));
        expect(wecker(m.name, d, {})).toBe(buildICS(m.name, d, {}));
      }
    }
  });
});

describe("n°753 ④ témoin — un fichier neuf, pour un téléphone qui n'a jamais importé l'ancien", () => {
  const d = demoData();
  const SD = { mitarbeiter: [{ id: "m1", name: "Ali Arbeiter" }] };
  const pers = (funktion) => {
    const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
    perDay[0] = { funktion, gemeldet: "Ali Arbeiter", abgerechnet: "", auto: "" };
    return { perDay };
  };
  const kasten = (sid, zweimal) => {
    const b = W.emptyBlock();
    b.titles[0] = "P-BAU-753";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", sid };
    b.pers = zweimal ? [pers("100 SI"), pers("200 HELFER")] : [pers("100 SI")];
    return { weeks: [{ tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: [b] }], stammdaten: SD };
  };
  const welten = () => [
    ...d.stammdaten.mitarbeiter.map((m) => [m.name, d]),
    ["Ali Arbeiter", kasten("s1-abc123", true)],    // l-woche 6 : deux lignes, même Kasten, même jour (UID « -p »)
    ["Ali Arbeiter", kasten("0", false)],           // sid tout en chiffres : son UID est celui d'une position d'avant
  ];
  beforeEach(an);

  it("RFC 5545 : enveloppe, CRLF, BEGIN/END équilibrés, UID + DTSTAMP (UTC) + DTSTART dans chaque VEVENT, aucun UID en double", () => {
    for (const [name, data] of welten()) {
      const ics = wecker(name, data, {});
      expect(ics.startsWith("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:")).toBe(true);
      expect(ics.endsWith("END:VEVENT\r\nEND:VCALENDAR\r\n") || ics.endsWith("PRODID:-//Josan-Bahnbetrieb//Einsatzplanung//DE\r\nEND:VCALENDAR\r\n")).toBe(true);
      expect(ics.replace(/\r\n/g, ""), "aucun LF ni CR isolé").not.toMatch(/[\r\n]/);
      expect((ics.match(/^BEGIN:VCALENDAR$/gm) || []).length).toBe(1);
      expect((ics.match(/\r\nEND:VCALENDAR\r\n/g) || []).length).toBe(1);
      const lignes = ics.split("\r\n").filter(Boolean);
      let pile = [];
      for (const l of lignes) {
        expect(l, "chaque ligne est NAME:valeur").toMatch(/^[A-Z][A-Z-]*[:;]/);
        if (l.startsWith("BEGIN:")) pile.push(l.slice(6));
        if (l.startsWith("END:")) expect(pile.pop()).toBe(l.slice(4));
      }
      expect(pile).toEqual([]);
      for (const v of vevents(ics)) {
        expect(v).toMatch(/^UID:[^\r\n]+\r\n/);
        expect(v).toMatch(/\r\nDTSTAMP:\d{8}T\d{6}Z\r\n/);
        expect(v).toMatch(/\r\nDTSTART:\d{8}T\d{6}\r\n/);
      }
      const u = uids(ics);
      expect(new Set(u).size, `${name} : un UID = un événement`).toBe(u.length);
    }
  });

  it("une Schicht = UN événement actif : les événements actifs sont ceux de buildICS ; ce qui s'ajoute est annulé, sans rappel ni lieu", () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-22T10:15:30Z"));
    try {
      for (const [name, data] of welten()) {
        const neu = buildICS(name, data, {});
        const ics = wecker(name, data, {});
        expect(ics.startsWith(neu.slice(0, -"END:VCALENDAR\r\n".length)), "buildICS entier, en tête, inchangé").toBe(true);
        const plus = vevents(ics).slice(vevents(neu).length);
        for (const v of plus) {
          expect(v).toContain("\r\nSTATUS:CANCELLED\r\n");
          expect(v).not.toContain("BEGIN:VALARM");
          expect(v).not.toContain("LOCATION:");
        }
        const aktiv = (x) => vevents(x).filter((v) => !v.includes("STATUS:CANCELLED"));
        expect(aktiv(ics)).toEqual(aktiv(neu));
      }
    } finally { vi.useRealTimers(); }
  });

  it("sid tout en chiffres : l'annulation de position qui porterait SON UID n'entre pas — la Schicht reste active", () => {
    const ics = wecker("Ali Arbeiter", kasten("0", false), {});
    const ev = ereignisse(ics).get("josan-ali-arbeiter-0@josan");
    expect(ev.status).toBe("");
    expect(ev.summary).toContain("P-BAU-753");
    expect(uids(ics).filter((u) => u === "josan-ali-arbeiter-0@josan")).toHaveLength(1);
  });
});

describe("n°753 ⑤ ce que 2061e16498 voulait garder : buildICS porte UN événement par Schicht, même sous AN", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-22T10:15:30Z")); });
  afterEach(() => vi.useRealTimers());
  it("buildICS ne lit pas la clé (AN = AUS octet pour octet) et n'a aucun UID de position", () => {
    const d = demoData();
    for (const m of d.stammdaten.mitarbeiter) {
      aus(); const a = buildICS(m.name, d, {});
      an(); const b = buildICS(m.name, d, {});
      expect(b).toBe(a);
      expect(uids(b).filter((u) => /^josan-[^@]*-\d+@josan$/.test(u) && !/-s[01]-/.test(u))).toEqual([]);
    }
  });
});
