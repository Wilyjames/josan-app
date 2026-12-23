// ============================================================
//  K2 · 01.10.2026, LA FILE DE DÉCISION LIT LA COUVERTURE.
//  (Concept Datencenter v3 §8 ; mission K2, livrable ④ ; condition de sortie :
//  « le radar et la file de décision lisent la couverture ».)
//
//  LE DÉCLENCHEUR MANQUANT, MESURÉ D'ABORD. La règle `pflicht_vor_einsatz` de
//  la file unique lit la source `pflichtVorEinsatz`, et aucun appelant ne la
//  fournissait : la file écrivait « nicht gemessen » pour toujours. Ce banc
//  joue la chaîne entière : un plan inventé, un dossier personnel inventé, le
//  moteur du Datencenter à la date de chaque vacation, puis la VRAIE file
//  (`entscheidungen`) par la vraie fabrique du monde (`weltFuerKoordination`).
//
//  TROIS ÉTATS : une source manquante rend `null` (et la file « nicht
//  gemessen »), une lecture sans découverte rend `[]`, une découverte rend
//  des faits qui NOMMENT les vacations touchées.
//
//  UN BANC N'EST PAS UN NAVIGATEUR : la ligne d'hôte qui branche cette source
//  dans le cockpit n'est pas posée par ce banc.
//  DONNÉES INVENTÉES : « … Muster », « … Beispiel », « Musterstadt ».
// ============================================================
import { describe, it, expect } from "vitest";
import {
  personenDeckungsLage, pflichtVorEinsatzAusLage, radarAusLage, nachweisErinnerungenAusLage, mitNachweisErinnerungen, einsaetzeImFenster, fensterVon,
} from "../deckungLage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { DECKUNG } from "../../../lib/dokument/deckung.js";
import { entscheidungen, NICHT_GEMESSEN } from "../../../lib/entscheidungen.js";
import { weltFuerKoordination } from "../../koordination/sichten.js";
import { pflichtenFuer, PFLICHT_ART } from "../../../lib/pflichten/index.js";

const MONTAG = "2026-10-12T00:00:00.000Z";
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function kasten(titel, tage, zeilen) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill(titel), days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  for (const z of zeilen) {
    const p = leerPers();
    for (const d of z.tage) p.perDay[d] = { funktion: z.funktion, gemeldet: z.name, abgerechnet: "", auto: "x" };
    b.pers.push(p);
  }
  return b;
}
const WEEKS = [{ tag: "12.10-18.10.26", monday: MONTAG, blocks: [
  kasten("Musterstadt", [0, 1, 2, 3, 4], [
    { name: "E. Muster", funktion: "325 BÜP", tage: [0, 1, 2, 3, 4] },
    { name: "F. Beispiel", funktion: "325 BÜP", tage: [0, 1] },
    { name: "G. Muster", funktion: "325 BÜP", tage: [0, 1, 2, 3] },
    { name: "A. Muster", funktion: "150 SA", tage: [0, 1] },
    { name: "X. Fremd", funktion: "325 BÜP", tage: [2] },
  ]),
] }];
const MITARBEITER = [
  { id: "m-a", name: "A. Muster" }, { id: "m-e", name: "E. Muster" },
  { id: "m-f", name: "F. Beispiel" }, { id: "m-g", name: "G. Muster" },
];
const TYPEN = [{ id: "t-med", name: "Muster-Untersuchung", voraussetzungFuerFunktionen: ["325 BÜP"] }];
const geprueft = { status: "geprueft", von: "Verwaltung Muster", am: "2026-09-02" };
const VERWALTUNG = { dokumentTypen: TYPEN, maDokumente: [
  { id: "d-e", mitarbeiterId: "m-e", typId: "t-med", dateiId: "f-e", fname: "e.pdf", ablaufAm: "2027-06-30", pruefung: geprueft, createdAt: "2026-09-01" },
  { id: "d-g", mitarbeiterId: "m-g", typId: "t-med", dateiId: "f-g", fname: "g.pdf", ablaufAm: "2026-10-11", pruefung: geprueft, createdAt: "2026-09-01" },
] };
const JETZT = new Date("2026-10-10T08:00:00");

const lage = (over = {}) => personenDeckungsLage({ verwaltung: VERWALTUNG, mitarbeiter: MITARBEITER, weeks: WEEKS,
  stammdaten: { mitarbeiter: MITARBEITER }, jetzt: JETZT, ...over });

describe("UNITÉ · la fenêtre et les vacations", () => {
  it("la fenêtre va d'aujourd'hui à l'horizon (trente jours par défaut, décision 54)", () => {
    expect(fensterVon(JETZT)).toEqual({ vonIso: "2026-10-10", bisIso: "2026-11-09", tage: 30 });
    expect(fensterVon(JETZT, 1).bisIso).toBe("2026-10-11");
  });
  it("le plan non lu rend null, pas une liste vide", () => {
    expect(einsaetzeImFenster(null, fensterVon(JETZT))).toBe(null);
    expect(einsaetzeImFenster(WEEKS, fensterVon(JETZT)).length).toBe(5 + 2 + 4 + 2 + 1);
  });
});

describe("CHAÎNE · la lage, jugée par le moteur du Datencenter à la date de chaque vacation", () => {
  it("une pièce échue la veille touche QUATRE vacations, et la première est nommée", () => {
    const l = lage();
    const g = l.faelle.find((f) => f.maId === "m-g");
    expect(g.ergebnis).toBe(DECKUNG.ABGELAUFEN);
    expect(g.blockierend).toBe(true);
    expect(g.ersteSchicht.tag).toBe("2026-10-12");
    expect(g.schichten.map((s) => s.tag)).toEqual(["2026-10-12", "2026-10-13", "2026-10-14", "2026-10-15"]);
    expect(g.frist).toBe("2026-10-11");
  });

  it("une pièce jamais déposée est un manque, NON bloquant sous le régime de production", () => {
    const f = lage().faelle.find((x) => x.maId === "m-f");
    expect(f.ergebnis).toBe(DECKUNG.FEHLT);
    expect(f.blockierend).toBe(false);
  });

  it("une pièce valable et contrôlée n'ouvre rien ; une fonction sans exigence non plus", () => {
    const ids = lage().faelle.map((f) => f.maId);
    expect(ids).not.toContain("m-e");
    expect(ids).not.toContain("m-a");
  });

  it("une personne que l'effectif ne porte pas ne se juge pas, et elle est COMPTÉE", () => {
    expect(lage().stand.ohnePerson).toBe(1);
  });

  it("le même fait porte l'identifiant que le registre des obligations (S1) lui donne", () => {
    const g = lage().faelle.find((f) => f.maId === "m-g");
    const s1 = pflichtenFuer({ objekt: { art: "person", id: "m-g", name: "G. Muster" },
      taetigkeit: { funktion: "325 BÜP" }, zeitraum: { von: "2026-10-12", bis: "2026-10-12" },
      quellen: { dokumentTypen: TYPEN, maDokumente: VERWALTUNG.maDokumente.filter((d) => d.mitarbeiterId === "m-g"), funktionen: [] },
      arten: [PFLICHT_ART.DOKUMENT], jetzt: JETZT });
    expect(g.id).toBe(s1.pflichten[0].id);
  });

  it("la lage garde les règles qu'elle a lues", () => {
    const l = lage();
    expect(l.katalog.katalogVersion).toMatch(/^[0-9a-f]{16}$/);
    expect(l.katalog.regeln.map((r) => r.code)).toContain("t-med");
  });
});

describe("CHAÎNE · la vraie file de décision reçoit la couverture", () => {
  it("SANS la source, la règle dit « nicht gemessen », le défaut d'avant, mesuré", () => {
    const e = entscheidungen(weltFuerKoordination({ jetzt: JETZT })).filter((x) => x.regel === "pflicht_vor_einsatz");
    expect(e.length).toBe(1);
    expect(e[0].nichtGemessen).toBeTruthy();
    expect(String(e[0].text)).toContain(NICHT_GEMESSEN);
  });

  it("23.12. (ohne Sperre kein Blockieren) : le papier échu (Sperre activée) est le cas rouge ; le papier absent est un rappel orange, « kein Sperrgrund »", () => {
    const l = lage(), rot = pflichtVorEinsatzAusLage(l), mehr = nachweisErinnerungenAusLage(l);
    expect(rot.map((x) => x.person)).toEqual(["G. Muster"]); expect(mehr.map((x) => [x.person, x.stand])).toEqual([["F. Beispiel", "fehlt"]]);
    const e = entscheidungen(weltFuerKoordination({ jetzt: JETZT, pflichtVorEinsatz: rot, nachweisLaeuftAb: mehr }));
    expect(e.filter((x) => x.regel === "pflicht_vor_einsatz").map((x) => x.schwere)).toEqual(["rot"]);
    const [r] = e.filter((x) => x.regel === "nachweis_laeuft_ab"); expect(r).toMatchObject({ schwere: "orange", besitzer: "verwaltung" }); expect(r.text).toContain("Erinnerung"); expect(r.ursache).toContain("Kein Sperrgrund");
  });
  it("« sperrt auch wenn fehlt » : l'absent redevient rouge ; interrupteur général éteint : plus aucun rouge, tout reste en rappel", () => {
    _readFromFuerBank({ "plansperre.je_funktion": "ein" });
    try {
      const streng = { ...VERWALTUNG, dokumentTypen: [{ ...TYPEN[0], kategorie: "schein", fehltSperrtFuerFunktionen: ["325 BÜP"] }] };
      expect(pflichtVorEinsatzAusLage(lage({ verwaltung: streng })).map((x) => x.person).sort()).toEqual(["F. Beispiel", "G. Muster"]);
      _readFromFuerBank({ "plansperre.je_funktion": "ein", "plansperre.haupt_1223": "aus" });
      const l = lage({ verwaltung: streng }); expect(pflichtVorEinsatzAusLage(l)).toEqual([]); expect(radarAusLage(l) || []).toEqual([]);
      expect(nachweisErinnerungenAusLage(l).map((x) => x.stand).sort()).toEqual(["abgelaufen", "fehlt"]);
    } finally { _readFromFuerBank({}); }
  });
  it("la source des rappels : non lue, elle le reste ; lue, elle garde ses lignes", () => {
    const q = { verwaltung: VERWALTUNG, mitarbeiter: MITARBEITER, weeks: WEEKS, stammdaten: { mitarbeiter: MITARBEITER }, jetzt: JETZT };
    expect(mitNachweisErinnerungen(undefined, q)).toBe(undefined); expect(mitNachweisErinnerungen([{ id: "alt" }], q).map((x) => x.id)[0]).toBe("alt"); expect(mitNachweisErinnerungen([{ id: "alt" }], q)).toHaveLength(2);
  });

  it("AVEC la source, un fait nommé, et la file ne dit plus « nicht gemessen »", () => {
    const quelle = pflichtVorEinsatzAusLage(lage());
    const e = entscheidungen(weltFuerKoordination({ jetzt: JETZT, pflichtVorEinsatz: quelle }))
      .filter((x) => x.regel === "pflicht_vor_einsatz");
    expect(e.length).toBe(1);   // 23.12. : le papier absent, sans Sperre, n'est plus un cas rouge
    expect(e.every((x) => !x.nichtGemessen)).toBe(true);
    expect(e.map((x) => x.besitzer)).toEqual(["verwaltung"]);
  });

  it("une lage NON mesurée ne devient pas une source vide : elle n'est pas écrite", () => {
    const l = lage({ verwaltung: null });
    expect(l.faelle).toBe(null);
    expect(l.stand.fehlendeQuellen).toEqual(["state:verwaltung"]);
    expect(pflichtVorEinsatzAusLage(l)).toBe(undefined);
    expect(weltFuerKoordination({ pflichtVorEinsatz: pflichtVorEinsatzAusLage(l) })).not.toHaveProperty("pflichtVorEinsatz");
  });

  it("une lage lue SANS découverte est une liste vide, pas un inconnu", () => {
    const l = lage({ weeks: [{ tag: "x", monday: MONTAG, blocks: [] }] });
    expect(l.faelle).toEqual([]);
    expect(pflichtVorEinsatzAusLage(l)).toEqual([]);
  });

  it("le radar du jour compte les hommes BLOQUÉS aujourd'hui, et dit null quand il ne sait pas", () => {
    expect(radarAusLage(lage({ jetzt: new Date("2026-10-12T08:00:00") }))).toBe(1);   // G. Muster ; F. n'est pas bloquant
    expect(radarAusLage(lage({ verwaltung: null }))).toBe(null);
  });
});
