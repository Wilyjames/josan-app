// ============================================================
//  K3 · 01.10.2026 : LA VEILLE, L'IMPACT AVANT L'ÉCHÉANCE, LA MESURE D'UTILITÉ.
//  (Concept Datencenter v3 §10 et §12 ; mission K3, livrables ③, ④ et ⑥.)
//
//  CE QUE CE BANC TIENT :
//   · la veille trouve les sept sortes d'anomalies sur des FAITS (empreinte des
//     octets, identité économique, Zeiger lus, index des cibles, versions,
//     retours), et ne juge pas ce qu'elle n'a pas lu (Zeiger `null`, index de
//     cible absent) ;
//   · CHAÎNE avec la VRAIE file : la règle `dokument_auffaelligkeit` reçoit les
//     anomalies ; une tâche acceptée ne ferme rien, seule la veille recalculée
//     qui ne trouve plus le fait ET qui a répondu la ferme (`entscheidungAbgleich`) ;
//     une veille muette laisse l'entrée ouverte ;
//   · l'impact : trois horizons, la priorité EXPLIQUÉE, qui peut résoudre, et
//     le renouvellement sans vacation touchée dit à part ;
//   · la mesure d'utilité rend un nombre quand le fait est gardé, et `null`
//     avec sa cause sinon ; le besoin d'octets se compte sans rien décider.
//
//  UN BANC N'EST PAS UN NAVIGATEUR. DONNÉES INVENTÉES : « … Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { veille, auffaelligkeitenQuelle, AUFFAELLIGKEIT, KONTROLLE_SATZ } from "../../../lib/dokument/veille.js";
import { impaktHorizonte, horizontVon, PRIORITAET } from "../../../lib/dokument/impakt.js";
import { nutzenMessung, byteBedarf, PREPFILE_GRENZE } from "../../../lib/dokument/messung.js";
import { entscheidungen, entscheidungAbgleich, regelVon } from "../../../lib/entscheidungen.js";
import { ABSCHLUSS_BEDINGUNG } from "../../../lib/kompass.js";
import { weltFuerKoordination } from "../../koordination/sichten.js";
import { personenDeckungsLage } from "../deckungLage.js";
import { auffaelligkeitenAusQuellen } from "../veilleQuelle.js";
import { weeks, quellen } from "../../../lib/dokument/__tests__/_k0-welt.js";

const zg = (art, id, extra = {}) => ({ ziel: { art, id }, rolle: "betrifft", bestaetigt: true, geschlossenAm: null, version: "aktuell", ...extra });
const E = [
  { wurzel: "a", name: "scan.pdf", dateien: [{ dateiId: "f1", hash: "h-gleich" }], zeiger: [zg("kasten", "K1")], anzeige: {} },
  { wurzel: "b", name: "scan-kopie.pdf", dateien: [{ dateiId: "f2", hash: "h-gleich" }], zeiger: [zg("kasten", "K1")], anzeige: {} },
  { wurzel: "c", name: "t1.jpg", dateien: [{ dateiId: "f3" }], zeiger: [zg("beleg", "1")], anzeige: { lieferant: "Tankstelle Muster", betragCt: 6120, datum: "2026-10-01" } },
  { wurzel: "d", name: "t2.jpg", dateien: [{ dateiId: "f4" }], zeiger: [zg("beleg", "2")], anzeige: { lieferant: "Tankstelle Muster", betragCt: 6120, datum: "2026-10-01T09:00:00Z" } },
  { wurzel: "e", name: "lose.pdf", dateien: [{ dateiId: "f5" }], zeiger: [], anzeige: {} },
  { wurzel: "f", name: "x.pdf", dateien: [{ dateiId: "f6" }], zeiger: [zg("person", "geist")], anzeige: {} },
  { wurzel: "g", name: "nie-gelesen.pdf", dateien: [{ dateiId: "f7" }], zeiger: null, anzeige: {} },
  { wurzel: "h", versionId: "h#1", aktuelleVersionId: "h#2", name: "LNW v1", dateien: [{ dateiId: "f8" }], zeiger: [zg("kasten", "K1", { rolle: "decktSchichten" })], anzeige: {} },
];
const AUSGANG = [
  { id: "d1", wurzel: "w1", version: 2, zustand: "zurück erhalten", rueckgabe: { dateiId: "r1", version: 1 } },
  { id: "d2", wurzel: "w2", version: 1, zustand: "gesendet", ausgabe: { am: "2026-09-25T08:00:00Z" }, rueckgabe: null },
];
const OBJEKTE = { person: new Set(["m-a"]), kasten: new Set(["K1"]) };

describe("UNITÉ · la veille trouve sur des faits, et ne juge pas ce qu'elle n'a pas lu", () => {
  const r = veille(E, { objekte: OBJEKTE, ausgangsdokumente: AUSGANG });
  const arten = (art) => r.anomalien.filter((a) => a.art === art);

  it("doublon EXACT par l'empreinte des octets ; probable par fournisseur, montant et jour", () => {
    expect(arten(AUFFAELLIGKEIT.DUBLETTE_EXAKT).map((a) => a.wurzeln)).toEqual([["a", "b"]]);
    expect(arten(AUFFAELLIGKEIT.DUBLETTE_WAHRSCHEINLICH).map((a) => a.wurzeln)).toEqual([["c", "d"]]);
  });
  it("sans Zeiger : la pièce lue ; des Zeiger non lus ne se jugent pas, et se comptent", () => {
    expect(arten(AUFFAELLIGKEIT.OHNE_ZEIGER).map((a) => a.wurzeln)).toEqual([["e"]]);
    expect(r.stand.zeigerNichtGelesen).toBe(1);
  });
  it("Zeiger vers rien : seulement là où l'index de la cible est lu", () => {
    expect(arten(AUFFAELLIGKEIT.ZEIGER_OHNE_ZIEL).map((a) => a.werte.ziel)).toEqual([{ art: "person", id: "geist" }]);
    const ohneIndex = veille(E, { objekte: null, ausgangsdokumente: AUSGANG });
    expect(ohneIndex.anomalien.filter((a) => a.art === AUFFAELLIGKEIT.ZEIGER_OHNE_ZIEL), "un index absent a été lu comme vide").toEqual([]);
    expect(ohneIndex.stand.zielIndex).toEqual([]);
  });
  it("version remplacée encore visée comme « aktuell » ; retour à la mauvaise version ; retour en attente", () => {
    expect(arten(AUFFAELLIGKEIT.ERSETZTE_FASSUNG).map((a) => a.werte)).toEqual([{ version: "h#1", aktuell: "h#2" }]);
    expect(arten(AUFFAELLIGKEIT.RUECKGABE_FALSCHE_FASSUNG).map((a) => a.werte)).toEqual([{ dokumentVersion: 2, rueckgabeVersion: 1 }]);
    expect(arten(AUFFAELLIGKEIT.RUECKGABE_OFFEN).map((a) => a.wurzeln)).toEqual([["w2"]]);
  });
  it("chaque anomalie a son parcours : identifiant stable, responsable, résolution PROPOSÉE, contrôle", () => {
    for (const a of r.anomalien) {
      expect(a.id).toMatch(new RegExp("^" + a.art + ":"));
      expect(a.verantwortlich).toBeTruthy();
      expect(a.vorschlag.text).toBeTruthy();
      expect(a.kontrolle).toBe(KONTROLLE_SATZ);
    }
    expect(veille(E, { objekte: OBJEKTE, ausgangsdokumente: AUSGANG }).anomalien.map((a) => a.id)).toEqual(r.anomalien.map((a) => a.id));
  });
  it("des entrées jamais lues : `null`, pas une liste vide", () => {
    expect(veille(null).anomalien).toBe(null);
    expect(auffaelligkeitenQuelle(veille(null))).toBe(undefined);
  });
});

describe("CHAÎNE · la vraie file : une tâche acceptée ne vaut pas résolution", () => {
  const JETZT = "2026-10-01T08:00:00.000Z";
  const quelle = (eintraege) => auffaelligkeitenQuelle(veille(eintraege, { objekte: OBJEKTE, ausgangsdokumente: [] }));

  it("la règle existe, avec son propriétaire, sa vue et sa condition de clôture mesurable", () => {
    const r = regelVon("dokument_auffaelligkeit");
    expect(r).toMatchObject({ besitzer: "teamleiter", ziel: "datencenter", schwere: "info", quellen: ["dokumentAuffaelligkeiten"] });
    expect(ABSCHLUSS_BEDINGUNG.dokument_auffaelligkeit).toBe(KONTROLLE_SATZ);
  });

  it("l'anomalie entre dans la file ; elle n'en sort que quand la veille RECALCULÉE ne la trouve plus", () => {
    const vorher = entscheidungen(weltFuerKoordination({ jetzt: JETZT, dokumentAuffaelligkeiten: quelle([E[4]]) }))
      .filter((e) => e.regel === "dokument_auffaelligkeit");
    expect(vorher.length).toBe(1);
    const ids = vorher.map((e) => e.id);
    // Un Zeiger a été posé : la veille recalculée ne trouve plus rien, et elle a répondu.
    const geloest = { ...E[4], zeiger: [zg("kasten", "K1")] };
    const nachher = entscheidungAbgleich(ids, weltFuerKoordination({ jetzt: JETZT, dokumentAuffaelligkeiten: quelle([geloest]) }));
    expect(nachher[ids[0]]).toBe("erledigt");
    // La même tâche « acceptée » mais la veille muette : rien n'est clos.
    const stumm = entscheidungAbgleich(ids, weltFuerKoordination({ jetzt: JETZT }));
    expect(stumm[ids[0]], "un silence a clos une anomalie").toBe("unklar");
    // Toujours là : elle reste ouverte.
    const offen = entscheidungAbgleich(ids, weltFuerKoordination({ jetzt: JETZT, dokumentAuffaelligkeiten: quelle([E[4]]) }));
    expect(offen[ids[0]]).toBe("offen");
  });
});

describe("CHAÎNE · la source du cockpit, sur le vrai lecteur", () => {
  it("non lue : undefined ; une source illisible : undefined ; lue : une liste", () => {
    expect(auffaelligkeitenAusQuellen({ quellen: null, register: [], zeiger: [] })).toBe(undefined);
    const welt = { ...quellen, _stand: { gelesenAm: "2026-10-01T05:00:00Z", fehlendeQuellen: ["state:qualis"] } };
    expect(auffaelligkeitenAusQuellen({ quellen: welt, register: [], zeiger: [], weeks }), "une lecture partielle a été jugée").toBe(undefined);
    const ganz = auffaelligkeitenAusQuellen({ quellen: { ...quellen, _stand: { gelesenAm: "2026-10-01T05:00:00Z", fehlendeQuellen: [] } }, register: [], zeiger: [], weeks });
    expect(Array.isArray(ganz)).toBe(true);
    // Le monde de K0 porte un papier sur deux Kästen (C1) : la veille le voit
    // comme un doublon probable du même nom le même jour, ou rien, mais elle a regardé.
    expect(ganz.every((a) => typeof a.id === "string" && a.titel)).toBe(true);
  });
});

describe("UNITÉ · l'impact avant l'échéance : trois horizons, une priorité expliquée", () => {
  it("l'horizon d'une date : 30, 60, 90, ou rien au delà", () => {
    expect(horizontVon("2026-10-01", "2026-10-20")).toBe(30);
    expect(horizontVon("2026-10-01", "2026-11-20")).toBe(60);
    expect(horizontVon("2026-10-01", "2026-12-25")).toBe(90);
    expect(horizontVon("2026-10-01", "2027-02-01")).toBe(null);
  });

  const leer = () => ({ uhrzeit: "", kunde: "", anr: "" });
  const woche = (monday, tag, zeilen) => ({ tag, monday, blocks: [{ titles: Array(7).fill("Musterstadt"),
    days: Array(7).fill(null).map(() => ({ ...leer(), uhrzeit: "22:00 - 06:00", kunde: "K" })),
    pers: zeilen.map((z) => ({ perDay: Array(7).fill(null).map((_, d) => (z.tage.includes(d) ? { funktion: "325 BÜP", gemeldet: z.name, abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) })), mat: [] }] });
  const WEEKS = [woche("2026-10-12T00:00:00.000Z", "12.10-18.10.26", [{ name: "G. Muster", tage: [0, 1] }, { name: "I. Muster", tage: [2] }]),
    woche("2026-11-23T00:00:00.000Z", "23.11-29.11.26", [{ name: "F. Beispiel", tage: [0] }])];
  const TYPEN = [{ id: "t-med", name: "Muster-Untersuchung", voraussetzungFuerFunktionen: ["325 BÜP"] }];
  const g = { status: "geprueft" };
  const DOKS = [
    { id: "d-g", mitarbeiterId: "m-g", typId: "t-med", dateiId: "f", fname: "g.pdf", ablaufAm: "2026-10-11", pruefung: g, createdAt: "2026-09-01" },
    { id: "d-f", mitarbeiterId: "m-f", typId: "t-med", dateiId: "f2", fname: "f.pdf", ablaufAm: "2026-11-20", pruefung: g, createdAt: "2026-09-01" },
    { id: "d-i", mitarbeiterId: "m-i", typId: "t-med", dateiId: "f4", fname: "i.pdf", ablaufAm: "2026-10-11", pruefung: g, createdAt: "2026-09-01" },
    { id: "d-h", mitarbeiterId: "m-h", typId: "t-med", dateiId: "f3", fname: "h.pdf", ablaufAm: "2026-12-01", pruefung: g, createdAt: "2026-09-01" },
  ];
  const MA = [{ id: "m-g", name: "G. Muster" }, { id: "m-f", name: "F. Beispiel" }, { id: "m-h", name: "H. Muster" }, { id: "m-i", name: "I. Muster" }];
  const lage = personenDeckungsLage({ verwaltung: { maDokumente: DOKS, dokumentTypen: TYPEN }, mitarbeiter: MA, weeks: WEEKS,
    stammdaten: {}, jetzt: new Date("2026-10-01T08:00:00"), horizontTage: 90 });

  it("deux vacations proches : priorité HAUTE, expliquée par le nombre et les vacations", () => {
    const r = impaktHorizonte(lage, { maDokumente: DOKS, typen: TYPEN });
    const gf = r.faelle.find((f) => f.maId === "m-g");
    expect(gf.horizont).toBe(30);
    expect(gf.prioritaet.stufe).toBe(PRIORITAET.HOCH);
    expect(gf.prioritaet.teile[0]).toEqual({ zahl: 2, text: "Schichten in den nächsten 30 Tagen hängen an diesem Nachweis" });
    expect(gf.loesbarDurch).toBe("verwaltung");
  });
  it("UNE seule vacation proche : priorité normale, « plusieurs » veut dire au moins deux", () => {
    const fi = impaktHorizonte(lage, { maDokumente: DOKS, typen: TYPEN }).faelle.find((f) => f.maId === "m-i");
    expect(fi.horizont).toBe(30);
    expect(fi.prioritaet.stufe).toBe(PRIORITAET.NORMAL);
  });
  it("une vacation lointaine : priorité normale, à son horizon", () => {
    const ff = impaktHorizonte(lage, { maDokumente: DOKS, typen: TYPEN }).faelle.find((f) => f.maId === "m-f");
    expect(ff.horizont).toBe(60);
    expect(ff.prioritaet.stufe).toBe(PRIORITAET.NORMAL);
  });
  it("une pièce qui expire sans vacation touchée est un renouvellement, pas une alarme", () => {
    const r = impaktHorizonte(lage, { maDokumente: DOKS, typen: TYPEN });
    expect(r.erneuerungen.map((e) => [e.maId, e.horizont])).toEqual([["m-h", 90]]);
    expect(r.faelle.some((f) => f.maId === "m-h")).toBe(false);
  });
  it("une lage non mesurée : rien n'est affirmé", () => {
    expect(impaktHorizonte(null)).toEqual({ gemessen: false, faelle: null, erneuerungen: null });
  });
});

describe("UNITÉ · la mesure d'utilité, et le besoin d'octets", () => {
  it("un nombre quand le fait est gardé, `null` et sa cause sinon", () => {
    const m = nutzenMessung({ register: [{ wurzel: "a" }, { wurzel: "b" }], eintraege: E,
      zeiger: [{ wurzel: "a", herkunft: "quelle", bestaetigt: true, geschlossenAm: null },
        { wurzel: "b", herkunft: "vorschlag", bestaetigt: false, geschlossenAm: "2026-10-01", grund: "falsch" },
        { wurzel: "b", herkunft: "hand", bestaetigt: true, geschlossenAm: null }] });
    expect(m.registerOhneZeiger).toEqual({ wert: 0, von: 2 });
    expect(m.vorschlaege).toEqual({ gesamt: 1, bestaetigt: 0, verworfen: 1, offen: 0, korrigiert: 1 });
    expect(m.lesungOhneZeiger).toEqual({ wert: 1, von: 8, unbekannt: 1 });
    expect(m.bisZurPruefung).toEqual({ wert: null, grund: "pruefzeitpunkt_nicht_gespeichert" });
    expect(nutzenMessung().registerOhneZeiger.wert).toBe(null);
  });
  it("le besoin d'octets se compte, il ne décide rien", () => {
    const b = byteBedarf([{ groesse: 100 }, { groesse: PREPFILE_GRENZE + 1 }, { data: "abc" }, {}]);
    expect(b).toMatchObject({ gemessen: true, anzahl: 3, unbekannt: 1, summeBytes: 100 + PREPFILE_GRENZE + 1 + 3, ueberGrenze: 1 });
    expect(byteBedarf(null).gemessen).toBe(false);
  });
});
