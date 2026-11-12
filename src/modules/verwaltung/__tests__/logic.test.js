// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// Tests de la logique pure Verwaltung (P5) — miroir des règles serveur de la
// migration 20260718400000 : statut de document (J-30/J-7), blocage planbar
// (Voraussetzung expirée), « nicht planbar » / « läuft demnächst ab », Urlaub
// (Übertrag verfällt 31.03), Kosten (récap par catégorie) et validations.
import { describe, it, expect } from "vitest";
import {
  tageBis, dokumentStatus, statusInfo, istMedizinisch, kategorieLabel,
  istVoraussetzung, maPlanbar, funktionenVon, nichtPlanbar, laeuftAbListe, dokumenteVon,
  dokumentFehler, dokumentTypFehler, schulungFehler, schulungenKosten,
  urlaubRest, uebertragVerfaelltAm, uebertragGueltig, urlaubFehler,
  kostenFehler, kostenSumme, kostenNachKategorie, kostenLabel, kostenKategorieLabel,
  DOKUMENT_KATEGORIEN, KOSTEN_KATEGORIEN,
  PSA_BESTELL_STATUS, psaStatusInfo, psaArtikelFehler, psaBestellungFehler,
  psaUnterMindest, psaBestellungenSumme,
} from "../logic.js";

const NOW = new Date("2026-07-18T10:00:00");
const inTagen = (t) => {
  const d = new Date(NOW.getTime() + t * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

describe("dokumentStatus — J-30/J-7 (miroir dokument_status_wert)", () => {
  it("sans ablauf → unbefristet", () => {
    expect(dokumentStatus(null, [30, 7], NOW)).toBe("unbefristet");
    expect(dokumentStatus("", [30, 7], NOW)).toBe("unbefristet");
  });
  it("+60 j → gueltig ; +30 j (borne) → laeuft_ab", () => {
    expect(dokumentStatus(inTagen(60), [30, 7], NOW)).toBe("gueltig");
    expect(dokumentStatus(inTagen(31), [30, 7], NOW)).toBe("gueltig");
    expect(dokumentStatus(inTagen(30), [30, 7], NOW)).toBe("laeuft_ab");
    expect(dokumentStatus(inTagen(15), [30, 7], NOW)).toBe("laeuft_ab");
  });
  it("jour J (0) encore laeuft_ab ; passé → abgelaufen", () => {
    expect(dokumentStatus(inTagen(0), [30, 7], NOW)).toBe("laeuft_ab");
    expect(dokumentStatus(inTagen(-1), [30, 7], NOW)).toBe("abgelaufen");
  });
  it("statusInfo mappe couleur + libellé", () => {
    expect(statusInfo("abgelaufen")).toEqual({ farbe: "rot", label: "abgelaufen" });
    expect(statusInfo("laeuft_ab").farbe).toBe("orange");
    expect(statusInfo("gueltig").farbe).toBe("gruen");
    expect(statusInfo("unbefristet").farbe).toBe("blau");
  });
  it("tageBis robuste (null / date invalide)", () => {
    expect(tageBis(null, NOW)).toBe(null);
    expect(tageBis("kaputt", NOW)).toBe(null);
    expect(tageBis(inTagen(5), NOW)).toBe(5);
  });
});

describe("Kategorien", () => {
  it("les 6 catégories + medizinisch reconnu", () => {
    expect(DOKUMENT_KATEGORIEN).toContain("medizinisch");
    expect(istMedizinisch("medizinisch")).toBe(true);
    expect(istMedizinisch("schein")).toBe(false);
    expect(kategorieLabel("psa_quittung")).toMatch(/PSA/);
  });
});

describe("planbar — Voraussetzung expirée bloque (miroir mitarbeiter_planbar_setzen)", () => {
  const typen = [
    { id: "t-sipo", name: "SiPO", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SI"], warnungTage: [30, 7] },
    { id: "t-buep", name: "BÜP", kategorie: "schein", voraussetzungFuerFunktionen: ["325 BÜP"], warnungTage: [30, 7] },
    { id: "t-fs", name: "Führerschein", kategorie: "schein", voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
  ];
  // ============================================================
  //  11.09.2026 — CE BANC FIGEAIT LE BLOCAGE GLOBAL. IL DISAIT LE FAUX.
  //
  //  Il portait le n°75 (04.08) : « les document type ne doivent pas etre je
  //  funktion .. si les voraussetzung ne sont pas respecter c est tout les
  //  fonctions qui sont bloqué », et vérifiait donc que les fonctions passées
  //  à la règle ne décidaient RIEN.
  //
  //  L'ordre du CEO du 11.09.2026 renverse la moitié de cette clause : « le
  //  Prüfungsschein doit bloquer PRO FUNKTION … il peut être OK sur son
  //  Prüfungsschein en tant que Sipo et ne pas être OK sur son Prüfungsschein
  //  en tant que HiBa ; il doit être planifiable sur sa fonction qui est OK ».
  //  L'autre moitié tient : un Pflicht ferme tout, comme avant.
  //
  //  Le banc est donc remis au vrai, il n'est pas supprimé : c'est la MÊME
  //  question (« qui bloque quoi »), avec la réponse du 11.09.
  // ============================================================
  it("11.09.2026 : istVoraussetzung lit les FONCTIONS — Pflicht ferme tout, une liste ferme la sienne", () => {
    expect(istVoraussetzung(typen[0], ["100 SI", "325 BÜP"]),
      "le SiPO est exigé de celui qui exerce 100 SI").toBe(true);
    expect(istVoraussetzung(typen[1], ["100 SI"]),
      "le BÜP ne se demande PAS à un homme planifié comme Sipo").toBe(false);
    expect(istVoraussetzung(typen[1], ["325 BÜP"]),
      "…et se demande à celui qui est planifié comme BÜP").toBe(true);
    expect(istVoraussetzung(typen[2], ["100 SI"]), "sans Pflicht ni fonction : libre").toBe(false);
    expect(istVoraussetzung({ pflicht: true, voraussetzungFuerFunktionen: [] }, ["100 SI"]),
      "le drapeau pflicht ferme toutes les fonctions — n°75 intact").toBe(true);
    expect(istVoraussetzung({ pflicht: true }, []),
      "…même pour un homme sans aucune fonction au registre").toBe(true);
    expect(istVoraussetzung(typen[1], []),
      "un homme sans fonction n'a aucun Schein de fonction à produire").toBe(false);
    expect(istVoraussetzung(typen[1]),
      "SANS second argument, la question est « ce type peut-il bloquer quelqu'un ? » — l'écran la pose")
      .toBe(true);
    expect(istVoraussetzung(typen[1], ["BÜP"]),
      "l'écriture ancienne désigne la même fonction que « 325 BÜP »").toBe(true);
  });
  it("un doc Voraussetzung expiré → planbar false, avec le motif", () => {
    const docs = [{ id: "d1", typId: "t-buep", ablaufAm: inTagen(-1) }];
    const r = maPlanbar(docs, typen, ["325 BÜP"], NOW);
    expect(r.planbar).toBe(false);
    expect(r.gruende).toHaveLength(1);
    expect(r.gruende[0].typName).toBe("BÜP");
  });
  it("un doc Voraussetzung valide → planbar true", () => {
    const docs = [{ id: "d1", typId: "t-buep", ablaufAm: inTagen(15) }];
    expect(maPlanbar(docs, typen, ["325 BÜP"], NOW).planbar).toBe(true);
  });
  // 11.09.2026 — CE BANC AUSSI DISAIT LE FAUX : il exigeait qu'un BÜP expiré
  // ferme la Schicht Sipo du même homme. C'est le défaut que le CEO décrit
  // (« il doit être planifiable sur sa fonction qui est OK »). La mesure reste
  // la même, le SOLL change de côté — et la seconde moitié de la clause n°75
  // (un Pflicht ferme tout) est vérifiée juste en dessous, pour qu'aucune des
  // deux ne parte sans témoin.
  it("11.09.2026 : un Schein de fonction expiré ne ferme QUE sa fonction", () => {
    const docs = [{ id: "d1", typId: "t-buep", ablaufAm: inTagen(-5) }];
    expect(maPlanbar(docs, typen, ["100 SI"], NOW).planbar,
      "le BÜP expiré ne dit rien du Sipo : l'homme monte sur la voie comme Sipo").toBe(true);
    const bloque = maPlanbar(docs, typen, ["325 BÜP"], NOW);
    expect(bloque.planbar, "…et il est refusé comme BÜP, le même jour").toBe(false);
    expect(bloque.gruende[0].funktionen, "le motif NOMME la fonction fermée").toEqual(["325"]);
    expect(bloque.gesperrteFunktionen).toEqual(["325"]);
    expect(bloque.alleFunktionen, "rien n'est fermé au-delà de ce que le motif nomme").toBe(false);
  });
  it("n°75 tient pour un Pflicht : expiré, il ferme TOUTES les fonctions", () => {
    // HOTFIX SPERRE 10.11.2026 — décision du propriétaire (le propriétaire), mot pour mot : « La fonction SAS et
    // Bahnerder et Helfer n'ont pas de Sperre sur le Bahnarzt et le Psycho. Donc, quand on va mettre la Sperre, ça ne
    // doit pas être un facteur bloquant pour ces trois fonctions-là. »
    // Le Pflicht qui ferme tout est donc ici l'Aufenthaltstitel ; le Bahnarzt a son banc juste en dessous.
    const pflichtTyp = [{ id: "t-auf", name: "Aufenthaltstitel und Arbeitserlaubnis", kategorie: "aufenthalt_arbeit",
      pflicht: true, warnungTage: [30, 7] }];
    const docs = [{ id: "d1", typId: "t-auf", ablaufAm: inTagen(-5) }];
    for (const fn of [["100 SI"], ["375 HIB"], ["200 HELFER"], ["250 BAE"], ["300 SAS"], []])
      expect(maPlanbar(docs, pflichtTyp, fn, NOW).planbar,
        `l'Aufenthaltstitel périmé ferme aussi ${JSON.stringify(fn)}`).toBe(false);
    for (const fn of [["100 SI"], ["200 HELFER"]]) {
      const p = maPlanbar(docs, pflichtTyp, fn, NOW);
      expect(p.gruende[0].funktionen, "un Pflicht ne nomme aucune fonction : il les ferme toutes").toEqual([]);
      expect(p.alleFunktionen).toBe(true);
    }
  });
  it("10.11.2026 : le Bahnarzt (et le Psycho) expiré ferme tout SAUF Helfer, Bahnerder et SAS — et nomme ce qu'il ferme", () => {
    for (const name of ["Bahnarzt-Untersuchung", "Psychologische Untersuchung"]) {
      const pflichtTyp = [{ id: "t-bahn", name, kategorie: "medizinisch", pflicht: true, warnungTage: [30, 7] }];
      const docs = [{ id: "d1", typId: "t-bahn", ablaufAm: inTagen(-5) }];
      for (const fn of [["100 SI"], ["375 HIB"], ["100 SI", "200 HELFER"], null, undefined])   // restes 2 A : `[]` (homme sans fonction = Helfer) est passé dans la liste « planbar »
        expect(maPlanbar(docs, pflichtTyp, fn, NOW).planbar, `${name} périmé : fermé pour ${JSON.stringify(fn)}`).toBe(false);
      for (const fn of [["200 HELFER"], ["200 ARB"], ["250 BAE"], ["300 SAS"], ["200 HELFER", "250 BAE", "300 SAS"], [], [""]])
        expect(maPlanbar(docs, pflichtTyp, fn, NOW), `${name} périmé : ${JSON.stringify(fn)} reste planbar`)
          .toEqual({ planbar: true, gruende: [], gesperrteFunktionen: [], alleFunktionen: false });
      const p = maPlanbar(docs, pflichtTyp, ["100 SI", "200 HELFER"], NOW);
      expect(p.gruende[0].funktionen, "le motif NOMME la fonction fermée").toEqual(["100"]);
      expect([p.gesperrteFunktionen, p.alleFunktionen]).toEqual([["100"], false]);
      const ohne = maPlanbar(docs, pflichtTyp, [], NOW);
      expect([ohne.gruende, ohne.alleFunktionen, maPlanbar(docs, pflichtTyp, null, NOW).alleFunktionen], "restes 2 A : un homme sans fonction se lit Helfer — non dû ; sans liste (« pour quelqu'un ») : dû").toEqual([[], false, true]);
    }
  });
  it("un doc sans Voraussetzung (Führerschein) expiré ne bloque jamais", () => {
    const docs = [{ id: "d1", typId: "t-fs", ablaufAm: inTagen(-10) }];
    expect(maPlanbar(docs, typen, ["100 SI"], NOW).planbar).toBe(true);
  });
  it("document supprimé (deletedAt) ignoré", () => {
    const docs = [{ id: "d1", typId: "t-buep", ablaufAm: inTagen(-1), deletedAt: "2026-01-01" }];
    expect(maPlanbar(docs, typen, ["325 BÜP"], NOW).planbar).toBe(true);
  });
});

describe("nichtPlanbar & laeuftAbListe — les deux radars", () => {
  const typen = [
    { id: "t-sipo", name: "SiPO", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SI"], warnungTage: [30, 7] },
    { id: "t-buep", name: "BÜP", kategorie: "schein", voraussetzungFuerFunktionen: ["325 BÜP"], warnungTage: [30, 7] },
    { id: "t-g25", name: "G25", kategorie: "medizinisch", voraussetzungFuerFunktionen: [], warnungTage: [30, 7] },
  ];
  const mitarbeiter = [{ id: "m1", name: "Dorian" }, { id: "m2", name: "Bertil" }];
  const maFunktionen = { m1: ["100 SI"], m2: ["325 BÜP"] };
  const docs = [
    { id: "d1", mitarbeiterId: "m1", typId: "t-sipo", ablaufAm: inTagen(15) },   // läuft ab
    { id: "d2", mitarbeiterId: "m2", typId: "t-buep", ablaufAm: inTagen(-10) },  // abgelaufen → bloque m2
    { id: "d3", mitarbeiterId: "m1", typId: "t-g25", ablaufAm: inTagen(400) },   // gültig
  ];
  it("nichtPlanbar liste seulement les MA bloqués", () => {
    const g = nichtPlanbar(mitarbeiter, docs, typen, maFunktionen, NOW);
    expect(g.map((x) => x.name)).toEqual(["Bertil"]);
    expect(g[0].gruende[0].typName).toBe("BÜP");
  });
  it("laeuftAbListe : läuft_ab + abgelaufen, plus urgent d'abord", () => {
    const l = laeuftAbListe(docs, typen, mitarbeiter, NOW);
    expect(l.map((d) => d.id)).toEqual(["d2", "d1"]); // -10 avant +15
    expect(l[0].status).toBe("abgelaufen");
    expect(l[1].status).toBe("laeuft_ab");
    expect(l[0].maName).toBe("Bertil");
  });
  it("dokumenteVon : docs d'un MA enrichis, abgelaufen/läuft_ab d'abord", () => {
    const l = dokumenteVon(docs, typen, "m1", NOW);
    expect(l.map((d) => d.id)).toEqual(["d1", "d3"]); // läuft_ab avant gueltig
    expect(l[0].istVoraussetzung).toBe(true);
    expect(l[1].kategorie).toBe("medizinisch");
  });
  it("funktionenVon : mapping prioritaire sinon champ MA", () => {
    expect(funktionenVon({ id: "m1" }, maFunktionen)).toEqual(["100 SI"]);
    expect(funktionenVon({ id: "mx", funktionen: ["X"] }, maFunktionen)).toEqual(["X"]);
    expect(funktionenVon({ id: "my" }, maFunktionen)).toEqual([]);
  });
});

describe("Urlaub — Rest & Übertrag : remis à zéro LE 30.03 (Wortlaut, corrigé 04.08)", () => {
  it("Rest = Anspruch + Übertrag − Genommen (lu avant le couperet)", () => {
    expect(urlaubRest({ anspruch: 30, genommen: 12, uebertrag: 3, jahr: 2026 }, new Date("2026-02-01"))).toBe(21);
    // …et APRÈS le 30.03, la remise à zéro est automatique :
    expect(urlaubRest({ anspruch: 30, genommen: 12, uebertrag: 3, jahr: 2026 }, new Date("2026-04-01"))).toBe(18);
    expect(urlaubRest({})).toBe(0);
  });
  it("date de remise à zéro = 30.03 du Jahr", () => {
    expect(uebertragVerfaelltAm(2026)).toBe("2026-04-01");
  });
  it("Übertrag valable avant le 31.03, périmé après", () => {
    expect(uebertragGueltig({ uebertrag: 3, jahr: 2026 }, new Date("2026-02-01"))).toBe(true);
    expect(uebertragGueltig({ uebertrag: 3, jahr: 2026 }, new Date("2026-04-01"))).toBe(false);
    expect(uebertragGueltig({ uebertrag: 0, jahr: 2026 }, new Date("2026-02-01"))).toBe(false);
  });
  it("validation : valeurs négatives refusées", () => {
    expect(urlaubFehler({ anspruch: 30 })).toBe(null);
    expect(urlaubFehler({ genommen: -1 })).toMatch(/negativ/);
  });
});

describe("Kosten — récap & validation (remontent au Statistiker P7)", () => {
  const positionen = [
    { kategorie: "steuern", betrag: 1000 },
    { kategorie: "leasing", betrag: 420 },
    { kategorie: "frei", kategorieFrei: "Büromaterial", betrag: 145 },
    { kategorie: "frei", kategorieFrei: "Büromaterial", betrag: 55 },
  ];
  it("kostenSumme total", () => {
    expect(kostenSumme(positionen)).toBe(1620);
  });
  it("kostenNachKategorie regroupe (frei éclatée par libellé)", () => {
    const m = kostenNachKategorie(positionen);
    expect(m.steuern).toBe(1000);
    expect(m.leasing).toBe(420);
    expect(m["frei:Büromaterial"]).toBe(200);
  });
  it("kostenLabel & kostenKategorieLabel", () => {
    expect(kostenLabel({ kategorie: "frei", kategorieFrei: "Büromaterial" })).toBe("Büromaterial");
    expect(kostenLabel({ kategorie: "leasing" })).toMatch(/Leasing/);
    expect(kostenKategorieLabel("steuern")).toMatch(/Versicherung/);
    // Wortlaut 45 (04.08) : les loyers d'Unterkunft sont une catégorie de
    // coûts à part entière — ils remontent au Statistiker.
    expect(KOSTEN_KATEGORIEN).toEqual(["steuern", "psa_kleidung", "verpflegung", "ausbildung", "leasing", "unterkunft", "frei"]);
    expect(kostenKategorieLabel("unterkunft")).toBe("Unterkunft");
  });
  it("validation : catégorie/betrag obligatoires, frei exige un libellé", () => {
    expect(kostenFehler({ kategorie: "steuern", betrag: 100 })).toBe(null);
    expect(kostenFehler({ kategorie: "xxx", betrag: 100 })).toMatch(/Kategorie/);
    expect(kostenFehler({ kategorie: "frei", betrag: 100 })).toMatch(/Freie Kategorie/);
    expect(kostenFehler({ kategorie: "steuern", betrag: "" })).toMatch(/Betrag/);
    expect(kostenFehler({ kategorie: "steuern", betrag: -5 })).toMatch(/negativ/);
  });
});

describe("Validations Dokument & Schulung", () => {
  it("dokumentFehler : MA + typ obligatoires, ablauf ≥ ausgestellt", () => {
    expect(dokumentFehler({ mitarbeiterId: "m1", typId: "t1" })).toBe(null);
    expect(dokumentFehler({ typId: "t1" })).toMatch(/Mitarbeiter/);
    expect(dokumentFehler({ mitarbeiterId: "m1" })).toMatch(/Dokumenttyp/);
    expect(dokumentFehler({ mitarbeiterId: "m1", typId: "t1", ausgestelltAm: "2026-05-01", ablaufAm: "2026-01-01" })).toMatch(/Ablaufdatum/);
  });
  it("dokumentTypFehler : nom obligatoire + unicité (soi-même exclu)", () => {
    const vorhandene = [{ id: "t1", name: "SiPO" }];
    expect(dokumentTypFehler({ name: "BÜP", kategorie: "schein" })).toBe(null);
    expect(dokumentTypFehler({ name: "" })).toMatch(/Pflicht/);
    expect(dokumentTypFehler({ name: "sipo", kategorie: "schein" }, vorhandene)).toMatch(/bereits vorhanden/);
    expect(dokumentTypFehler({ id: "t1", name: "SiPO", kategorie: "schein" }, vorhandene)).toBe(null);
  });
  it("schulungFehler + schulungenKosten", () => {
    expect(schulungFehler({ thema: "Erste Hilfe", von: "2026-11-03", kosten: 90 })).toBe(null); // 23.10 : une Schulung BIEN FORMEE porte maintenant une date (SIM5 lot A) — sans elle elle ne verrouille aucun jour et ne previent personne.
    expect(schulungFehler({ thema: "" })).toMatch(/Thema/);
    expect(schulungFehler({ thema: "X", von: "2026-11-03", kosten: -1 })).toMatch(/negativ/); // 23.10 : idem — sans date, c'est le refus de date qui sortirait, et ce cas nomme le cout negatif.
    expect(schulungenKosten([{ kosten: 90 }, { kosten: 320 }, {}])).toBe(410);
  });
});

describe("PSA & Kleidung — validations & récap (correction 18.07)", () => {
  it("PSA_BESTELL_STATUS + psaStatusInfo", () => {
    expect(PSA_BESTELL_STATUS).toEqual(["offen", "bestellt", "geliefert"]);
    expect(psaStatusInfo("geliefert").farbe).toBe("gruen");
    expect(psaStatusInfo("bestellt").farbe).toBe("blau");
    expect(psaStatusInfo("offen").farbe).toBe("orange");
  });
  it("psaArtikelFehler : nom obligatoire, valeurs ≥ 0", () => {
    expect(psaArtikelFehler({ name: "Sicherheitsschuhe", bestand: 10, mindest: 5 })).toBe(null);
    expect(psaArtikelFehler({ name: "" })).toMatch(/Bezeichnung/);
    expect(psaArtikelFehler({ name: "X", bestand: -1 })).toMatch(/negativ/);
  });
  it("psaBestellungFehler : article + menge > 0, betrag ≥ 0", () => {
    expect(psaBestellungFehler({ artikelId: "a1", menge: 10, betrag: 450 })).toBe(null);
    expect(psaBestellungFehler({ artikelName: "Freitext", menge: 5 })).toBe(null);
    expect(psaBestellungFehler({ menge: 5 })).toMatch(/Artikel/);
    expect(psaBestellungFehler({ artikelId: "a1", menge: 0 })).toMatch(/Menge/);
    expect(psaBestellungFehler({ artikelId: "a1", menge: 5, betrag: -1 })).toMatch(/Betrag/);
  });
  it("psaUnterMindest : articles sous le seuil", () => {
    const arts = [
      { id: "a1", name: "Schuhe", bestand: 18, mindest: 10 },
      { id: "a2", name: "Handschuhe", bestand: 4, mindest: 10 },
      { id: "a3", name: "Helm", bestand: 12, mindest: null },
    ];
    expect(psaUnterMindest(arts).map((a) => a.id)).toEqual(["a2"]);
  });
  it("psaBestellungenSumme : total, optionnellement d'un seul statut", () => {
    const best = [
      { betrag: 450, status: "geliefert" },
      { betrag: 380, status: "bestellt" },
      { betrag: 120, status: "offen" },
    ];
    expect(psaBestellungenSumme(best)).toBe(950);
    expect(psaBestellungenSumme(best, { nur: "geliefert" })).toBe(450);
  });
});

// ============================================================
//  VT2609 (11.09.2026) — L'écran Statistik nomme AUSSI les catégories
//  propres du Statistiker avec cette fonction. Deux d'entre elles n'avaient
//  pas de cas et sortaient en clé brute, minuscule, dans la liste comme
//  dans le menu déroulant. Les deux tables doivent dire le même mot.
// ============================================================
describe("VT2609 · les catégories du Statistiker ont un nom ici aussi", () => {
  it("fremdleistung et verwaltung ne sortent jamais en clé brute", async () => {
    const { kostenKategorieLabel } = await import("../logic.js");
    expect(kostenKategorieLabel("fremdleistung")).toBe("Fremdleistung");
    expect(kostenKategorieLabel("verwaltung")).toBe("Verwaltung");
  });
  it("et elles disent le même mot que la table du Statistiker", async () => {
    const { kostenKategorieLabel } = await import("../logic.js");
    const { KAT_LABEL } = await import("../../statistik/kostenKategorien.js");
    for (const k of ["fremdleistung", "verwaltung", "material", "verpflegung", "psa_kleidung"]) {
      expect(kostenKategorieLabel(k), `${k} : les deux tables doivent concorder`).toBe(KAT_LABEL[k]);
    }
  });
});
