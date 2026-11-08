// ============================================================
//  06.11.2026 · PAIE-RÉELLE — LES CAS SYNTHÉTIQUES DU RAPPORT ANONYME DE A (bus 20261106T220142Z-A-B_paie-phuq),
//  REJOUÉS PAR LES PORTES DU SCHIRM DANS LE RÉGIME EN VIGUEUR.
//
//  Le rapport a rejoué des fiches de janvier à mars 2026 avec les règles d'AVANT le Stichtag LN (01.09.2026) :
//  NZ 22–06 au prorata, FZ 125 %, base Grundlohn + Zusatz, pas d'ÜZ, VMA 14 € « hinweis ». Depuis le 01.09.2026,
//  l'app applique les règles des Lohnnachweise de la maison (docs/LN-ABGLEICH/KONFORMITAET.md, ordre du propriétaire
//  du 04.11 : « tte les regle c est ab 01.09 »). Ce banc pose chaque cas du rapport à une date de ce régime et attend
//  la valeur « selon les fiches ». Un écart qui demeure est écrit comme tel, avec sa raison.
//
//  MONDE INVENTÉ (celui du rapport) : « Testperson Fiktiv », Grundlohn 20 €/h, Zusatz 1 €/h pour le code 250.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd } from "../../../lib/lohn.js";
import { kategorienAusDaten } from "../nachweis.js";
import { rejoueFall } from "./paie-reelle/fall.js";

const FIKTIV = { name: "Testperson Fiktiv", vertrag: "vollzeit_168", grundlohn: 20, zusaetze: { 250: 1 } };
const fall = (monat, schichten) => rejoueFall({ ...FIKTIV, monat, schichten });

describe("§1 · durée nette et pause", () => {
  it("06:00–15:00 (9 h brut) : 8,50 h — 30 min jusqu'à 9 h compris (pausenregelAb)", () => {
    expect(fall("2026-09", [{ datum: "2026-09-15", von: "06:00", bis: "15:00" }]).grundlohn.stunden).toBe(8.5);
  });
  it("RESTE (saisie, pas règle) : 07:00–15:00 sans pause déclarée → l'app retient 30 min (7,50 h)", () => {
    // Wortlaut (ANFORDERUNGEN-WORTLAUT.md:5216) : le LNW porte la pause déclarée, la PAIE applique la règle ; une pause
    // réellement non prise se corrige par le décompte du Lohn-Manager (`abrechnung.minuten`), jamais par une règle.
    expect(fall("2026-09", [{ datum: "2026-09-15", von: "07:00", bis: "15:00" }]).grundlohn.stunden).toBe(7.5);
  });
});

describe("§2 · NZ 25 % — fenêtre 23–06, pause entière, base Grundlohn", () => {
  it("jeudi 22:00–06:30, pause 30, code 250 : 6,50 h × 25 % × 20 € = 32,50 €", () => {
    const r = fall("2026-09", [{ datum: "2026-09-17", von: "22:00", bis: "06:30", fn: "250 SAS" }]);
    expect(r.nz).toMatchObject({ stunden: 6.5, summe: 32.5, prozent: 25 });
  });
});

describe("§3 · SZ 50 % — dimanche civil, pause après minuit", () => {
  it("samedi 20:00 → dimanche 05:45, pause 45 : SZ 5,00 h = 50,00 € ; NZ 6,00 h", () => {
    const r = fall("2026-09", [{ datum: "2026-09-19", von: "20:00", bis: "05:45" }]);
    expect(r.sz).toMatchObject({ stunden: 5, summe: 50 });
    expect(r.nz.stunden).toBe(6);
  });
  it("dimanche 20:00 → lundi 05:45, pause 45 : SZ 4,00 h = 40,00 €", () => {
    expect(fall("2026-09", [{ datum: "2026-09-20", von: "20:00", bis: "05:45" }]).sz).toMatchObject({ stunden: 4, summe: 40 });
  });
  it("samedi : aucune majoration (règle absente des deux côtés)", () => {
    const r = fall("2026-09", [{ datum: "2026-09-19", von: "08:00", bis: "16:30" }]);
    expect(r.sz.summe + r.nz.summe + r.fz.summe).toBe(0);
  });
});

describe("§4 · jour férié", () => {
  it("4a · férié travaillé 07:00–15:30, pause 30 : 8 h × 100 % × 20 € = 160 €", () => {
    expect(fall("2026-12", [{ datum: "2026-12-25", von: "07:00", bis: "15:30" }]).fz).toMatchObject({ stunden: 8, summe: 160, prozent: 100 });
  });
  it("4b · férié NON travaillé, Vollzeit : 8 h au Grundlohn (feiertagBezahltAb, décision du propriétaire du 04.11)", () => {
    const sd = normSd({ mitarbeiter: [{ id: "f", name: FIKTIV.name, vertrag: "vollzeit_168" }], loehne: { f: { std: 20 } } });
    const k = kategorienAusDaten({ monat: "2026-12", ma: sd.mitarbeiter[0], sd, einsaetze: [] });
    expect(k.filter((x) => x.kuerzel === "Feiertag").map((x) => [x.datum, x.stunden])).toContainEqual(["2026-12-25", 8]);
    const r = rejoueFall({ ...FIKTIV, monat: "2026-12", schichten: [], kategorien: k });
    expect(r.kategorien.feiertag).toMatchObject({ bezahlt: true });
    expect(r.kategorien.feiertag.summe).toBe(k.filter((x) => x.kuerzel === "Feiertag").length * 8 * 20);
  });
});

describe("§5–6 · ÜZ 25 % au-delà de 8 h nettes, base Grundlohn", () => {
  it("07:00–18:00, pause 60 (10 h nettes), code 250 : ÜZ 2 h × 25 % × 20 € = 10,00 €", () => {
    expect(fall("2026-09", [{ datum: "2026-09-15", von: "07:00", bis: "18:00", fn: "250 SAS" }]).uez).toMatchObject({ stunden: 2, summe: 10 });
  });
  it("nuit en code 250 : base Grundlohn (20 €), jamais Grundlohn + Zusatz (21 €)", () => {
    // 23:00–06:30 (7,5 h brut, 30 min de pause) en code 250 : quelle que soit la durée de nuit, son euro se lit au Grundlohn.
    const r = fall("2026-09", [{ datum: "2026-09-17", von: "23:00", bis: "06:30", fn: "250 SAS" }]);
    expect(r.nz.summe).toBe(Math.round(r.nz.stunden * 0.25 * 20 * 100) / 100);   // la base est le Grundlohn, pas 21 €
  });
});

describe("§7–8 · Funktionszusatz et Grundlohn (déjà conformes)", () => {
  it("code 250 : la ligne du code porte Zusatz × heures du code ; le Grundlohn porte 20 €", () => {
    const r = fall("2026-09", [{ datum: "2026-09-15", von: "07:00", bis: "15:30", fn: "250 SAS" }]);
    expect(r.grundlohn.satz).toBe(20);
    expect(Object.values(r.funktionen).reduce((s, x) => s + x.summe, 0)).toBe(8);   // 8 h × 1 €
  });
});

describe("§10 · VMA 8 € par jour de chantier ≥ 8 h nettes, versé", () => {
  it("une journée de 8 h nettes : 8 € ajoutés au total", () => {
    const r = fall("2026-09", [{ datum: "2026-09-15", von: "07:00", bis: "15:30" }]);
    expect(r.vma).toMatchObject({ tage: 1, satz: 8, summe: 8 });
    expect(r.roh.lohnkosten.gesamt).toBe(r.stdUndZulagen + 8);
  });
});
