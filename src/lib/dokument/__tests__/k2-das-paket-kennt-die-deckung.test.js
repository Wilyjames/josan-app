// ============================================================
//  K2 · 01.10.2026 — LE PAQUET DE PREUVES CONNAÎT ENFIN LA COUVERTURE.
//  (Concept Datencenter v3 §8 et §11 ; mission K2, livrable ⑤ ; R16 du
//  concept DB.)
//
//  CE QUI CHANGE, ET CE QUI NE CHANGE PAS. En K0 et en K1, le manifeste
//  déclarait TOUJOURS `deckung_nicht_bewertet`, parce que le moteur du §8
//  n'existait pas : sans lui, aucun paquet ne pouvait affirmer que ce qui
//  était exigé est là. Le moteur existe (`deckung.js`) ; quand l'appelant lui
//  passe son résultat, la lacune tombe. Quand il ne le passe pas, RIEN ne
//  change : le paquet dit exactement ce qu'il disait hier.
//
//  ET LA COMPLÉTUDE A ENFIN UNE DÉFINITION HONNÊTE : un paquet est complet
//  quand il n'a plus RIEN à déclarer. Chaque manque connu est une lacune, donc
//  « aucune lacune » est la seule définition qui ne mente pas. Une empreinte
//  seulement recalculée suffit à dire non, et c'est voulu : elle ne prouve pas
//  l'état de la pièce au moment de son dépôt.
//
//  LE FAUX VERT QUE CE BANC REFUSE : un paquet qui se dirait complet parce que
//  l'export a réussi, ou parce que la couverture est verte alors qu'une source
//  n'a pas répondu.
//
//  DONNÉES INVENTÉES : le monde de K0.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachweisPaketManifest, nachweisPaketErstellen, PAKET_LUECKEN } from "../nachweisPaket.js";
import { DECKUNG } from "../deckung.js";
import { leseDatencenter } from "../leser.js";
import { weeks, quellen, K0 } from "./_k0-welt.js";

const { eintraege } = leseDatencenter({ quellen, weeks });
const ZIEL = { art: "kasten", id: K0 };
const KW40 = { von: "2026-09-28", bis: "2026-10-04" };
const JETZT = "2026-10-01T05:00:00.000Z";
const STAND = { quelle: "sammleDokumente", leserVersion: 1, gelesenAm: JETZT, fehlendeQuellen: [] };
/** Un monde où tout a été pesé au dépôt : c'est le seul où la question de la
 *  complétude se pose vraiment. */
const alles = async () => ({ sha256: "a".repeat(64), stand: "geprueft" });
const codes = (m) => m.luecken.map((l) => l.code);

const deckung = (ergebnis, ergebnisse = []) => ({
  ziel: ZIEL, stichtag: "2026-10-01", ergebnis,
  anteil: { gedeckt: ergebnisse.filter((r) => r.ergebnis === DECKUNG.GEDECKT).length, anwendbar: ergebnisse.length, gesamt: ergebnisse.length },
  blockierend: ergebnisse.filter((r) => r.blockierend).map((r) => r.anforderung.code),
  nichtBewertet: ergebnisse.filter((r) => r.ergebnis === DECKUNG.NICHT_BEWERTET).length,
  ergebnisse,
});
const r = (code, ergebnis, extra = {}) => ({ anforderung: { code }, ergebnis, ...extra });

/** UNE PIÈCE SANS AUCUNE LACUNE, fabriquée pour prouver que la complétude est
 *  ATTEIGNABLE. Le monde de K0, lui, en porte deux vraies — un papier dont
 *  deux Kästen disent deux états (défaut C1), une pièce sans période connue —
 *  et aucun paquet pris sur lui ne peut donc être complet. C'est juste, et
 *  c'est mesuré plus bas : sans ce témoin, l'invariant « aucune lacune »
 *  pourrait être inatteignable sans que personne ne le voie. */
const SAUBER = [{
  wurzel: "dr:datei:f-sauber", wurzelArt: "persistent", versionId: "dr:datei:f-sauber#v1", version: 1,
  aktuelleVersionId: "dr:datei:f-sauber#v1", kategorie: "ln", typ: "ln", richtung: "eingang",
  name: "LN KW40 Musterstadt.pdf",
  dateien: [{ dateiId: "f-sauber", rolle: "original", format: null, groesse: null, hash: null }],
  zeiger: [{ id: "z1", wurzel: "dr:datei:f-sauber", ziel: { art: "kasten", id: K0 }, rolle: "decktSchichten",
    version: "aktuell", zeitraum: { von: "2026-09-28", bis: "2026-09-30" }, sids: ["s1-a0"],
    gesetztVon: "Sakra Muster", gesetztAm: JETZT, bestaetigt: true, herkunft: "quelle", stand: "akzeptiert",
    geschlossenAm: null, geschlossenVon: null, grund: null }],
  leistung: { von: "2026-09-28", bis: "2026-09-30", sids: ["s1-a0"], tage: ["2026-09-28", "2026-09-29", "2026-09-30"] },
  eingangAm: JETZT, ausgestellt: { am: null, quelleFeld: null },
  gueltig: { von: null, bis: null, quelleFeld: null },
  zustand: { bearbeitung: "bearbeitet", notiz: null, objekt: null },
  herkunft: { modul: "ln", quelleId: "ln:x", quelleIds: ["ln:x"], view: null },
  deckung: null, geloescht: false,
}];

// ============================================================
describe("K2 · sans résultat de couverture, le paquet dit ce qu'il disait hier", () => {
  it("la lacune reste la PREMIÈRE, et le paquet n'est pas complet", () => {
    const m = nachweisPaketManifest({ eintraege, ziel: ZIEL, zeitraum: KW40, stand: STAND, erstelltAm: JETZT, befunde: [] });
    expect(codes(m)[0]).toBe("deckung_nicht_bewertet");
    expect(m.bewertung).toBe("nicht_bewertet");
    expect(m.vollstaendig).toBe(false);
    expect(m.deckung).toBe(null);
  });

  it("un appelant qui oublie d'évaluer n'obtient pas un paquet plus propre", () => {
    const sans = nachweisPaketManifest({ eintraege, ziel: ZIEL, zeitraum: KW40, stand: STAND, erstelltAm: JETZT, befunde: [] });
    const vide = nachweisPaketManifest({ eintraege, ziel: ZIEL, zeitraum: KW40, stand: STAND, erstelltAm: JETZT, befunde: [], deckung: null });
    expect(codes(vide)).toEqual(codes(sans));
  });
});

describe("K2 · avec une couverture mesurée, la lacune tombe — et elle seule", () => {
  it("couverture GEDECKT : plus de `deckung_nicht_bewertet`, et le verdict est porté", () => {
    const d = deckung(DECKUNG.GEDECKT, [r("g25", DECKUNG.GEDECKT), r("unterweisung", DECKUNG.GEDECKT)]);
    const m = nachweisPaketManifest({ eintraege, ziel: ZIEL, zeitraum: KW40, stand: STAND, erstelltAm: JETZT, befunde: [], deckung: d });
    expect(codes(m)).not.toContain("deckung_nicht_bewertet");
    expect(m.bewertung).toBe("gedeckt");
    // Le périmètre voyage avec le verdict.
    expect(m.deckung.anteil).toEqual({ gedeckt: 2, anwendbar: 2, gesamt: 2 });
  });

  it("une couverture NON ÉVALUÉE ne fait rien tomber : la lacune reste", () => {
    const d = deckung(DECKUNG.NICHT_BEWERTET, [r("g25", DECKUNG.NICHT_BEWERTET)]);
    const m = nachweisPaketManifest({ eintraege, ziel: ZIEL, zeitraum: KW40, stand: STAND, erstelltAm: JETZT, befunde: [], deckung: d });
    expect(codes(m)).toContain("deckung_nicht_bewertet");
    expect(m.bewertung).toBe("nicht_bewertet");
    expect(codes(m)).toContain("anforderung_nicht_bewertet");
  });

  it("chaque exigence non couverte entre comme lacune, avec son code et son résultat", () => {
    const d = deckung(DECKUNG.FEHLT, [
      r("g25", DECKUNG.FEHLT, { blockierend: true }),
      r("unterweisung", DECKUNG.ABGELAUFEN),
      r("bue", DECKUNG.GEDECKT),
      r("fsg", DECKUNG.GEDECKT, { nichtAnwendbar: true }),
    ]);
    const m = nachweisPaketManifest({ eintraege, ziel: ZIEL, zeitraum: KW40, stand: STAND, erstelltAm: JETZT, befunde: [], deckung: d });
    const offen = m.luecken.filter((l) => l.code === "anforderung_offen");
    expect(offen.map((l) => l.anforderung).sort()).toEqual(["g25", "unterweisung"]);
    expect(offen.find((l) => l.anforderung === "g25").blockierend).toBe(true);
    expect(offen.find((l) => l.anforderung === "unterweisung").ergebnis).toBe("abgelaufen");
    // Une exigence COUVERTE ne laisse pas de lacune, et une exigence qui ne
    // s'applique pas n'en laisse pas non plus : elle n'est pas un manque.
    expect(offen.map((l) => l.anforderung)).not.toContain("bue");
    expect(offen.map((l) => l.anforderung)).not.toContain("fsg");
    expect(m.bewertung).toBe("fehlt");
  });

  it("les deux lacunes neuves ont leur texte", () => {
    expect(PAKET_LUECKEN.anforderung_offen).toBeTruthy();
    expect(PAKET_LUECKEN.anforderung_nicht_bewertet).toBeTruthy();
  });
});

describe("K2 · « complet » veut dire « plus rien à déclarer »", () => {
  it("tout pesé, toutes les sources lues, les points relevés et la couverture verte : le paquet est ENFIN complet", async () => {
    const d = deckung(DECKUNG.GEDECKT, [r("g25", DECKUNG.GEDECKT)]);
    const m = await nachweisPaketErstellen({ eintraege: SAUBER, ziel: ZIEL, zeitraum: KW40, stand: STAND,
      empreinteLesen: alles, jetzt: JETZT, befunde: [], deckung: d });
    expect(codes(m), "il reste une lacune : le paquet ne peut pas être complet").toEqual([]);
    expect(m.vollstaendig).toBe(true);
    expect(m.bewertung).toBe("gedeckt");
  });

  it("une seule empreinte seulement RECALCULÉE suffit à dire non, même couverture verte", async () => {
    const d = deckung(DECKUNG.GEDECKT, [r("g25", DECKUNG.GEDECKT)]);
    const presque = async () => ({ sha256: "b".repeat(64), stand: "nachgerechnet" });
    const m = await nachweisPaketErstellen({ eintraege: SAUBER, ziel: ZIEL, zeitraum: KW40, stand: STAND,
      empreinteLesen: presque, jetzt: JETZT, befunde: [], deckung: d });
    expect(codes(m)).toContain("empreinte_nachgerechnet");
    expect(m.vollstaendig, "une empreinte recalculée a été prise pour une preuve de dépôt").toBe(false);
    // La couverture, elle, reste ce qu'elle a été mesurée : les deux faits ne
    // se mélangent pas.
    expect(m.bewertung).toBe("gedeckt");
  });

  it("une source illisible interdit la complétude, couverture verte ou non", async () => {
    const d = deckung(DECKUNG.GEDECKT, [r("g25", DECKUNG.GEDECKT)]);
    const m = await nachweisPaketErstellen({ eintraege: SAUBER, ziel: ZIEL, zeitraum: KW40,
      stand: { ...STAND, fehlendeQuellen: ["state:qualis"] },
      empreinteLesen: alles, jetzt: JETZT, befunde: [], deckung: d });
    expect(codes(m)).toContain("quelle_nicht_lesbar");
    expect(m.vollstaendig).toBe(false);
  });

  it("des points examinés NON relevés interdisent la complétude", async () => {
    const d = deckung(DECKUNG.GEDECKT, [r("g25", DECKUNG.GEDECKT)]);
    const m = await nachweisPaketErstellen({ eintraege: SAUBER, ziel: ZIEL, zeitraum: KW40, stand: STAND,
      empreinteLesen: alles, jetzt: JETZT, deckung: d });
    expect(codes(m)).toContain("befunde_unbekannt");
    expect(m.vollstaendig).toBe(false);
  });

  it("ET LE MONDE RÉEL, LUI, N'EST PAS COMPLET, et le paquet le dit", async () => {
    const d = deckung(DECKUNG.GEDECKT, [r("g25", DECKUNG.GEDECKT)]);
    const m = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand: STAND,
      empreinteLesen: alles, jetzt: JETZT, befunde: [], deckung: d });
    // Deux lacunes VRAIES du monde de K0 : un papier dont deux Kästen disent
    // deux états (défaut C1), et une pièce sans période connue. Une couverture
    // verte ne les efface pas.
    expect(codes(m)).toContain("zustand_uneinheitlich");
    expect(codes(m)).toContain("zeitraum_unbekannt");
    expect(m.vollstaendig).toBe(false);
    expect(m.bewertung).toBe("gedeckt");
  });
});
