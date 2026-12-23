// ============================================================
//  HOTFIX 15.12 (REPRISE, correction 15 ; repères R04, R05) — clé `hotfix:ruhe_wochengrenze_1215`
//  (src/lib/hotfixRuheWochengrenze1215.js ; fiche docs/schalter/hotfix-ruhe-wochengrenze-1215.md).
//
//  Ce banc appelle la VRAIE porte (`machbarkeit`) et n'importe PAS le module du hotfix : il tourne sur la base telle
//  quelle (clé posée par le lecteur pur de la carte). Sur la base : les pins AUS sont verts, les cas AN rouges.
//   · R04 — une personne des deux côtés de la frontière dimanche–lundi : même règle de repos qu'en milieu de semaine.
//   · R05 — minuit, passage à l'heure d'été (29.03.2026, 28.03.2027) et retour à l'heure d'hiver (25.10.2026, avec
//     l'heure répétée) : le même verdict en TZ=UTC et en TZ=Europe/Berlin.
//  Valeurs d'or calculées à la main (minutes de repos réelles, heure de Berlin) ; elles sont écrites à côté de chaque cas.
//  Données inventées (« Erfunden »).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { machbarkeit, MACHBARKEIT_AUSNAHME, GRENZEN_TEXT } from "../../lib/zwilling/machbarkeit.js";
import { emptyBlock } from "../../lib/woche.js";
import { welt as musterstadt } from "../../lib/zwilling/__tests__/_musterstadt-welt.js";

const SCHLUESSEL = "hotfix:ruhe_wochengrenze_1215";
const NACHBARWOCHE_FEHLT = "Für die Ruhezeit am Wochenwechsel fehlt die Nachbarwoche im Plan; eine Schicht dort wird nicht gesehen.";
const karte = (wert) => schalterLeserSetzen(() => (wert == null ? {} : { [SCHLUESSEL]: wert }));
afterEach(() => schalterLeserSetzen(null));

const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
const PAUL = { id: "ma-paul", name: "Paul Erfunden" };
const RUHE = MACHBARKEIT_AUSNAHME.ARBZG_RUHE;

// ---- le plan : une semaine par lundi (heure locale, la règle du plan), un Kasten par Schicht ----
const lokal = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
const isoVon = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const montagVon = (iso) => { const d = lokal(iso); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return isoVon(d); };
function plan(schichten, montage) {
  const wochen = new Map(montage.map((m) => [m, []]));
  for (const s of schichten) {
    const m = montagVon(s.iso);
    if (!wochen.has(m)) wochen.set(m, []);
    const d = (lokal(s.iso).getDay() + 6) % 7;
    const b = emptyBlock();
    b.titles = Array(7).fill("Beispieldorf (erfunden)");
    b.days[d] = { ...b.days[d], uhrzeit: s.uhrzeit, kunde: "Beispielkunde (erfunden)" };
    b.pers = [{ perDay: Array(7).fill(null).map(() => ({})) }];
    b.pers[0].perDay[d] = { gemeldet: PAUL.name, funktion: "100 SI" };
    wochen.get(m).push(b);
  }
  return [...wochen].sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([m, blocks]) => ({ tag: `Woche ab ${m} (erfunden)`, monday: lokal(m).toISOString(), blocks }));
}
function welt({ schichten = [], montage, nacht, uhrzeit }) {
  return {
    auftrag: { projektId: "p-ruhe-1215", titel: "Auftrag Ruhe (erfunden)", baustelle: "Musterstadt (erfunden)",
      kunde: "Musterkunde (erfunden)", naechte: [nacht], uhrzeit, funktionen: [{ code: "100", anzahl: 1 }] },
    weeks: plan(schichten, montage),
    sd: { mitarbeiter: [{ ...PAUL }] },
    verf: { [PAUL.id]: { [nacht]: "ja" } },
    antraege: [],
    dokumente: { maDokumente: [], dokumentTypen: [], schulungen: [],
      qualis: [{ id: "q-paul", maId: PAUL.id, name: "SiPo-Schein", ablauf: "2028-12-31" }] },
    jetzt: "2026-12-15T09:00:00.000Z",
  };
}
/** Le verdict de Paul la nuit demandée : le motif d'exclusion, ou « frei ». */
const urteil = (r) => {
  const n = r.zeilen.find((z) => z.art === "funktion").naechte[0];
  const aus = n.ausgeschlossen.find((x) => x.name === PAUL.name);
  if (aus) return aus.grund;
  return n.mobilisierbar.includes(PAUL.name) ? "frei" : "?";
};

// ------------------------------------------------------------
//  LES CAS. `an` : le verdict attendu clé AN (le même dans les deux fuseaux) ; `aus` : aujourd'hui, par fuseau
//  (`[UTC, Berlin]`). `minuten` : le repos RÉEL, compté à la main en heure de Berlin.
// ------------------------------------------------------------
const W50 = ["2026-12-07", "2026-12-14"];   // KW 50 / 51 : aucun changement d'heure (CET, UTC+1)
const FRUEHLING_26 = ["2026-03-23", "2026-03-30"];   // dimanche 29.03.2026 : 02:00 CET → 03:00 CEST (01:00 UTC)
const HERBST_26 = ["2026-10-19", "2026-10-26"];      // dimanche 25.10.2026 : 03:00 CEST → 02:00 CET (01:00 UTC)
const FRUEHLING_27 = ["2027-03-22", "2027-03-29"];   // dimanche 28.03.2027 : 02:00 CET → 03:00 CEST (01:00 UTC)
const S = (iso, uhrzeit) => ({ iso, uhrzeit });
const FAELLE = [
  // R04 — frontière dimanche–lundi, et le même intervalle en milieu de semaine (« m »).
  { id: "R04-1 so→mo, Vorwoche", schichten: [S("2026-12-13", "14:00-22:00")], montage: W50, nacht: "2026-12-14", uhrzeit: "06:00-14:00", minuten: 480, an: RUHE, aus: ["frei", "frei"] },
  { id: "R04-1m di→mi", schichten: [S("2026-12-15", "14:00-22:00")], montage: W50, nacht: "2026-12-16", uhrzeit: "06:00-14:00", minuten: 480, an: RUHE, aus: [RUHE, RUHE] },
  { id: "R04-2 so→mo, Folgewoche", schichten: [S("2026-12-14", "06:00-14:00")], montage: W50, nacht: "2026-12-13", uhrzeit: "14:00-22:00", minuten: 480, an: RUHE, aus: ["frei", "frei"] },
  { id: "R04-2m mi→do", schichten: [S("2026-12-17", "06:00-14:00")], montage: W50, nacht: "2026-12-16", uhrzeit: "14:00-22:00", minuten: 480, an: RUHE, aus: [RUHE, RUHE] },
  { id: "R04-3 Nacht so 22–6, dann mo 14", schichten: [S("2026-12-13", "22:00-06:00")], montage: W50, nacht: "2026-12-14", uhrzeit: "14:00-22:00", minuten: 480, an: RUHE, aus: ["frei", "frei"] },
  { id: "R04-3m Nacht di 22–6, dann mi 14", schichten: [S("2026-12-15", "22:00-06:00")], montage: W50, nacht: "2026-12-16", uhrzeit: "14:00-22:00", minuten: 480, an: RUHE, aus: [RUHE, RUHE] },
  { id: "R04-3b Nacht so 22–6, dann mo 18", schichten: [S("2026-12-13", "22:00-06:00")], montage: W50, nacht: "2026-12-14", uhrzeit: "18:00-02:00", minuten: 720, an: "frei", aus: ["frei", "frei"] },
  { id: "R04-4 Auftrag so 22–6, mo 14", schichten: [S("2026-12-14", "14:00-22:00")], montage: W50, nacht: "2026-12-13", uhrzeit: "22:00-06:00", minuten: 480, an: RUHE, aus: ["frei", "frei"] },
  { id: "R04-4m Auftrag di 22–6, mi 14", schichten: [S("2026-12-16", "14:00-22:00")], montage: W50, nacht: "2026-12-15", uhrzeit: "22:00-06:00", minuten: 480, an: RUHE, aus: [RUHE, RUHE] },
  { id: "R04-N2 nur die Vorwoche gelesen", schichten: [S("2026-12-13", "14:00-22:00")], montage: ["2026-12-07"], nacht: "2026-12-14", uhrzeit: "06:00-14:00", minuten: 480, an: RUHE, aus: ["frei", "frei"] },
  // R05 — 29.03.2026 (heure d'été).
  { id: "S1 sa 15–23:30, so 10:30", schichten: [S("2026-03-28", "15:00-23:30")], montage: FRUEHLING_26, nacht: "2026-03-29", uhrzeit: "10:30-18:30", minuten: 600, an: RUHE, aus: ["frei", RUHE] },
  { id: "S2 sa 17–1 über Mitternacht, so 12:30", schichten: [S("2026-03-28", "17:00-01:00")], montage: FRUEHLING_26, nacht: "2026-03-29", uhrzeit: "12:30-20:30", minuten: 630, an: RUHE, aus: ["frei", RUHE] },
  { id: "S3 so 14–22, mo 6", schichten: [S("2026-03-29", "14:00-22:00")], montage: FRUEHLING_26, nacht: "2026-03-30", uhrzeit: "06:00-14:00", minuten: 480, an: RUHE, aus: ["frei", "frei"] },
  { id: "S4 Auftrag sa 22–6 über die Umstellung, so 16:30", schichten: [S("2026-03-29", "16:30-23:00")], montage: FRUEHLING_26, nacht: "2026-03-28", uhrzeit: "22:00-06:00", minuten: 630, an: RUHE, aus: [RUHE, RUHE] },
  { id: "S5 Auftrag sa 22–6 über die Umstellung, so 17", schichten: [S("2026-03-29", "17:00-23:00")], montage: FRUEHLING_26, nacht: "2026-03-28", uhrzeit: "22:00-06:00", minuten: 660, an: "frei", aus: ["frei", "frei"] },
  // R05 — 25.10.2026 (heure d'hiver, heure répétée 02:00-03:00).
  { id: "F1 sa 14–22, so 8:30", schichten: [S("2026-10-24", "14:00-22:00")], montage: HERBST_26, nacht: "2026-10-25", uhrzeit: "08:30-16:30", minuten: 690, an: "frei", aus: [RUHE, "frei"] },
  { id: "F2 Auftrag sa 18–2:30 (Ende in der doppelten Stunde), so 13", schichten: [S("2026-10-25", "13:00-21:00")], montage: HERBST_26, nacht: "2026-10-24", uhrzeit: "18:00-02:30", minuten: 630, an: RUHE, aus: [RUHE, "frei"] },
  { id: "F3 Auftrag so 2:30 (Beginn in der doppelten Stunde), sa bis 16", schichten: [S("2026-10-24", "14:00-16:00")], montage: HERBST_26, nacht: "2026-10-25", uhrzeit: "02:30-10:30", minuten: 630, an: RUHE, aus: [RUHE, RUHE] },
  { id: "F4 Auftrag so 22–6, mo 14", schichten: [S("2026-10-26", "14:00-22:00")], montage: HERBST_26, nacht: "2026-10-25", uhrzeit: "22:00-06:00", minuten: 480, an: RUHE, aus: ["frei", "frei"] },
  { id: "F5 so 20–4 über Mitternacht, mo 14", schichten: [S("2026-10-25", "20:00-04:00")], montage: HERBST_26, nacht: "2026-10-26", uhrzeit: "14:00-22:00", minuten: 600, an: RUHE, aus: ["frei", "frei"] },
  // R05 — 28.03.2027 (heure d'été).
  { id: "T1 sa 15–23:30, so 10:30", schichten: [S("2027-03-27", "15:00-23:30")], montage: FRUEHLING_27, nacht: "2027-03-28", uhrzeit: "10:30-18:30", minuten: 600, an: RUHE, aus: ["frei", RUHE] },
  { id: "T2 so 22–6 über Mitternacht, mo 15", schichten: [S("2027-03-28", "22:00-06:00")], montage: FRUEHLING_27, nacht: "2027-03-29", uhrzeit: "15:00-23:00", minuten: 540, an: RUHE, aus: ["frei", "frei"] },
  { id: "T3 Auftrag so 14–22, mo 9 (genau 11 Std.)", schichten: [S("2027-03-29", "09:00-17:00")], montage: FRUEHLING_27, nacht: "2027-03-28", uhrzeit: "14:00-22:00", minuten: 660, an: "frei", aus: ["frei", "frei"] },
  { id: "T3b Auftrag so 14–22, mo 8:59", schichten: [S("2027-03-29", "08:59-16:59")], montage: FRUEHLING_27, nacht: "2027-03-28", uhrzeit: "14:00-22:00", minuten: 659, an: RUHE, aus: ["frei", "frei"] },
];
// R04, la frontière et le milieu de semaine sur la même échelle : 600, 659, 660, 661 minutes de repos.
for (const [minuten, beginn] of [[600, "08:00"], [659, "08:59"], [660, "09:00"], [661, "09:01"]]) {
  const ende = `${String(Number(beginn.slice(0, 2)) + 8).padStart(2, "0")}${beginn.slice(2)}`;
  const an = minuten < 660 ? RUHE : "frei";
  FAELLE.push({ id: `R04-Skala ${minuten} so→mo`, schichten: [S("2026-12-13", "14:00-22:00")], montage: W50, nacht: "2026-12-14", uhrzeit: `${beginn}-${ende}`, minuten, an, aus: ["frei", "frei"] });
  FAELLE.push({ id: `R04-Skala ${minuten} di→mi`, schichten: [S("2026-12-15", "14:00-22:00")], montage: W50, nacht: "2026-12-16", uhrzeit: `${beginn}-${ende}`, minuten, an, aus: [an, an] });
}
const tzIndex = TZ === "UTC" ? 0 : TZ === "Europe/Berlin" ? 1 : -1;

describe("le fuseau du banc", () => {
  it("UTC ou Europe/Berlin (les deux se lancent)", () => { expect(["UTC", "Europe/Berlin"]).toContain(TZ); });
});

// ------------------------------------------------------------
//  AUS — l'app d'aujourd'hui, À L'OCTET : l'empreinte de TOUTES les sorties, prise sur la base 2cfbe7e8a3.
// ------------------------------------------------------------
const AUS_MD5 = { UTC: "cf8f766e9be474c766b7564aa9fc1cf3", "Europe/Berlin": "eed032236330fd1d7bb70d6bf1790027" };   // pris sur la base 2cfbe7e8a3, avant toute ligne du hotfix
const alleSorties = () => JSON.stringify([...FAELLE.map((f) => machbarkeit(welt(f))), machbarkeit(musterstadt())]);
const md5 = (s) => createHash("md5").update(s).digest("hex");

// 23.12.2026 (ohne Sperre kein Blockieren) : Gustav est fermé par la porte (« nachweis »), plus par son seul titre. Rien d'autre ne bouge.
const wieVorDerSperre = (s) => s.replaceAll('"grund":"nachweis"', '"grund":"schein_abgelaufen"');

describe("AUS — aujourd'hui à l'octet", () => {
  for (const wert of [null, "aus", "ein", "AN", "true"]) {
    it(`clé ${wert === null ? "absente" : `« ${wert} »`} : toutes les sorties ont l'empreinte de la base (${TZ})`, () => {
      karte(wert);
      expect(md5(wieVorDerSperre(alleSorties()))).toBe(AUS_MD5[TZ]);
    });
  }
  it("aujourd'hui : la semaine voisine n'est pas vue, et la limite le dit", () => {
    karte(null);
    const r = machbarkeit(welt(FAELLE[0]));
    expect(urteil(r)).toBe("frei");
    expect(r.stand.grenzen).toContain(GRENZEN_TEXT.ARBZG_WOCHE);
  });
  for (const f of FAELLE) {
    it(`${f.id} : aujourd'hui « ${f.aus[tzIndex]} » (${TZ})`, () => {
      karte(null);
      expect(urteil(machbarkeit(welt(f)))).toBe(f.aus[tzIndex]);
    });
  }
});

// ------------------------------------------------------------
//  AN — R04 et R05 : le même verdict dans les deux fuseaux.
// ------------------------------------------------------------
describe("AN — le repos à travers la semaine et l'heure de Berlin", () => {
  for (const f of FAELLE) {
    it(`${f.id} : ${f.minuten} min de repos → « ${f.an} »`, () => {
      karte("an");
      expect(urteil(machbarkeit(welt(f)))).toBe(f.an);
    });
  }
  it("R04 : à la frontière et en milieu de semaine, la même échelle donne le même verdict", () => {
    karte("an");
    for (const m of [600, 659, 660, 661]) {
      const [rand, mitte] = ["so→mo", "di→mi"].map((x) => urteil(machbarkeit(welt(FAELLE.find((f) => f.id === `R04-Skala ${m} ${x}`)))));
      expect(rand, `${m} min`).toBe(mitte);
    }
  });
  it("la limite « innerhalb der Kalenderwoche » disparaît ; une semaine voisine absente se dit", () => {
    karte("an");
    const beide = machbarkeit(welt({ montage: W50, nacht: "2026-12-14", uhrzeit: "06:00-14:00" }));
    expect(beide.stand.grenzen).toEqual([GRENZEN_TEXT.MATERIAL_DRAUSSEN]);
    expect(urteil(beide)).toBe("frei");
    // lundi : la veille est dans la semaine du 07.12, absente du plan ; dimanche : le lendemain dans celle du 14.12.
    for (const [montage, nacht] of [[["2026-12-14"], "2026-12-14"], [["2026-12-07"], "2026-12-13"]]) {
      const r = machbarkeit(welt({ montage, nacht, uhrzeit: "06:00-14:00" }));
      expect(r.stand.grenzen).toEqual([NACHBARWOCHE_FEHLT, GRENZEN_TEXT.MATERIAL_DRAUSSEN]);
      expect(urteil(r), "ce qui n'est pas lu n'exclut personne").toBe("frei");
    }
    // milieu de semaine : la semaine voisine ne compte pas.
    const mitte = machbarkeit(welt({ montage: ["2026-12-14"], nacht: "2026-12-16", uhrzeit: "06:00-14:00" }));
    expect(mitte.stand.grenzen).toEqual([GRENZEN_TEXT.MATERIAL_DRAUSSEN]);
  });
  const ohneGrenzen = (r) => ({ ...r, stand: { ...r.stand, grenzen: null } });
  it("sans Uhrzeit lisible : le repos n'est pas jugé, comme aujourd'hui ; seule reste la limite « ohne lesbare Uhrzeit »", () => {
    const f = { ...FAELLE[0], uhrzeit: "nachts" };
    karte(null); const aus = machbarkeit(welt(f));
    karte("an"); const an = machbarkeit(welt(f));
    expect(ohneGrenzen(an)).toEqual(ohneGrenzen(aus));
    expect(urteil(an)).toBe("frei");
    expect(an.stand.grenzen).toEqual([GRENZEN_TEXT.MATERIAL_DRAUSSEN, GRENZEN_TEXT.KEINE_UHRZEIT]);
  });
  it("Musterstadt (milieu de semaine, sans changement d'heure) : mêmes lignes, mêmes options, même Wirtschaft qu'AUS", () => {
    karte(null); const aus = machbarkeit(musterstadt());
    karte("an"); const an = machbarkeit(musterstadt());
    expect(ohneGrenzen(an)).toEqual(ohneGrenzen(aus));
    expect(aus.stand.grenzen).toEqual([GRENZEN_TEXT.ARBZG_WOCHE, GRENZEN_TEXT.MATERIAL_DRAUSSEN]);
    // nuits du lundi 12.10 au vendredi 16.10, plan de la seule semaine du 12.10 : le dimanche 11.10 n'est pas lu.
    expect(an.stand.grenzen).toEqual([NACHBARWOCHE_FEHLT, GRENZEN_TEXT.MATERIAL_DRAUSSEN]);
  });
  it("le plan n'est pas modifié (weeks identique avant et après, clé AN)", () => {
    karte("an");
    for (const f of FAELLE) {
      const w = welt(f); const avant = JSON.stringify(w.weeks);
      machbarkeit(w);
      expect(JSON.stringify(w.weeks)).toBe(avant);
    }
  });
});
