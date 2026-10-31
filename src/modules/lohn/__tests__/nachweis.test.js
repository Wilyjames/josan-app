// ============================================================
//  LE NACHWEIS MENSUEL — cahier §6 (Bloc 2.4), Wortlaut 38
//
//  Le générateur doit remplir le template officiel avec les valeurs PROPRES
//  de chaque Mitarbeiter — et se soumettre aux contrôles de cohérence de
//  docs/VORLAGE-NACHWEIS.md : lignes = damier = panneau ; AZK en chaîne ;
//  jamais de Zusatz sur une catégorie.
//
//  Le cas d'essai reprend « Lili » : Grundlohn 15 €/h (l'exemplaire rempli
//  remis le 25.07), contrat Teilzeit 80 h, Zusätze +1 € Bahnerder / +2 € ATWS.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd } from "../../../lib/lohn.js";
import { nachweisMonat, kategorienAusDaten, azkVormonatAuto, azkJournalFuer, NACHWEIS_SAETZE_STANDARD, vmaRegel } from "../nachweis.js";
import { statusWirkung } from "../../../lib/lohn.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // lundi 10.08.2026

const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "teilzeit_80" }],
  loehne: { m1: { std: 15 } },
  funktionsZusaetze: { "250": 1, "400": 2 },
});

/** Un Einsatz flatten é minimal — la porte/statuts sont déjà dans wirk. */
const einsatz = (over = {}) => ({
  name: "Lili Muster", monday: MONTAG, tag: 0, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf", anr: "A-1",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00", ...over,
});

describe("le générateur remplit le template", () => {
  it("l'en-tête porte le nom, le mois et le contrat (Stand-Arbeitsvertrag)", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd, einsaetze: [einsatz()] });
    expect(n.kopf.mitarbeiter).toBe("Lili Muster");
    expect(n.kopf.monat).toBe("2026-08");
    expect(n.kopf.standArbeitsvertrag).toContain("Teilzeit 80");
  });

  it("une journée 07:00–15:00 : 7,5 h nettes, 0,5 h de pause, ligne datée", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd, einsaetze: [einsatz()] });
    expect(n.zeilen).toHaveLength(1);
    const z = n.zeilen[0];
    expect(z.datum).toBe("2026-08-10");
    expect(z.als, "la fonction s'écrit par CODE").toBe("100 SI");
    expect(z.std).toBe(7.5);
    expect(z.pause, "8 h brutes − 7,5 h nettes").toBe(0.5);
    expect(z.baustelle).toBe("Speyer Bf");
  });

  it("hors mois, autre Mitarbeiter, storniert, non confirmé : DEHORS", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd, einsaetze: [
      einsatz(),
      einsatz({ monday: new Date("2026-07-06T00:00:00.000Z").toISOString() }), // juillet
      einsatz({ name: "Autre" }),
      einsatz({ tag: 1, wirk: statusWirkung("Storniert") }),
      einsatz({ tag: 2, wirk: { zaehlt: false, lohn: false, zuschl: false, fuel: false, label: "Nicht bestätigt" } }),
    ] });
    expect(n.zeilen, "seule la journée valable reste").toHaveLength(1);
  });

  it("le damier compte par CODE, les catégories à part — et lignes = damier (contrôle n° 1)", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: [einsatz(), einsatz({ tag: 1, funktion: "250 BE" })],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }],
    });
    expect(n.zaehler.funktionen["100"]).toBe(7.5);
    expect(n.zaehler.funktionen["250"]).toBe(7.5);
    expect(n.zaehler.kategorien.krank).toBe(8);
    expect(n.kontrollen.zeilenGleichZaehler, "somme des lignes = damier").toBe(true);
  });
});

describe("le panneau Lohnkosten — Grundlohn nu + lignes de Zusatz", () => {
  // n°64 : le Krank n'est payé qu'en VOLLZEIT — ce panneau modélise donc
  // un temps plein (la variante Teilzeit est testée au describe n°64).
  const sdVoll = normSd({
    mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "vollzeit_168" }],
    loehne: { m1: { std: 15 } },
    funktionsZusaetze: { "250": 1, "400": 2 },
  });
  const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdVoll,
    einsaetze: [
      einsatz(),                                  // 7,5 h en 100 SI (sans Zusatz)
      einsatz({ tag: 1, funktion: "250 BE" }),    // 7,5 h Bahnerder (+1 €)
    ],
    kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }],
  });

  it("Grundlohn : TOUTES les heures payées au taux nu (15 €)", () => {
    // 7,5 + 7,5 (Einsätze) + 8 (Krank, payée en Vollzeit) = 23 h × 15 € = 345 €
    expect(n.lohnkosten.grundlohn.stunden).toBe(23);
    expect(n.lohnkosten.grundlohn.summe).toBe(345);
  });

  it("la ligne du code ne porte QUE le supplément — jamais le Grundlohn en double", () => {
    expect(n.lohnkosten.funktionen["250"].summe, "7,5 h × 1 €").toBe(7.5);
    // Le template liste chaque code : la ligne 100 SI garde ses HEURES
    // (colonne Total), mais sans Zusatz réglé elle ne porte AUCUN argent.
    expect(n.lohnkosten.funktionen["100"].stunden).toBe(7.5);
    expect(n.lohnkosten.funktionen["100"].summe, "zéro euro — le Grundlohn est déjà compté").toBe(0);
  });

  it("Krank : mémo au Grundlohn nu, JAMAIS de Zusatz (contrôle n° 4)", () => {
    expect(n.lohnkosten.kategorien.krank.summe).toBe(120); // 8 × 15
    expect(n.kontrollen.keinZusatzAufKategorien).toBe(true);
  });

  it("total : Grundlohn + Zulagen (+ VMA) — 345 + 7,5 + VMA", () => {
    const vmaErwartet = 2 * vmaRegel(sd).satz; // deux journées ≥ 8 h ? 7,5 h < 8 → 0
    expect(n.lohnkosten.vma, "7,5 h nettes < 8 h : pas de VMA").toBe(vmaErwartet - vmaErwartet);
    expect(n.lohnkosten.stdUndZulagen).toBe(352.5);
    expect(n.lohnkosten.gesamt).toBe(352.5);
  });
});

describe("Zuschläge — les taux imprimés du template", () => {
  it("ÜZ 25 · NZ 25 · SZ 50 · FZ 100 — et réglables, rien en dur", () => {
    expect(NACHWEIS_SAETZE_STANDARD).toEqual({ uez: 25, nz: 25, sz: 50, fz: 100 });
  });

  it("un DIMANCHE travaillé : les heures tombent dans SZ, payées à 50 %", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: [einsatz({ tag: 6 })] }); // dimanche 16.08
    const z = n.zeilen[0];
    expect(z.sz, "7,5 h de dimanche").toBe(7.5);
    expect(n.lohnkosten.zuschlaege.sz.summe, "7,5 h × 15 € × 50 %").toBe(56.25);
  });

  it("ÜZ au régime par défaut (azk) : la ligne reste à zéro — l'excédent va au compte (Wortlaut 46)", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd, einsaetze: [einsatz()] });
    expect(n.lohnkosten.zuschlaege.uez.stunden).toBe(0);
    expect(n.lohnkosten.zuschlaege.uez.summe).toBe(0);
  });

  it("contrat « ohne Zuschläge » : les heures du dimanche se VOIENT, l'argent ne suit pas", () => {
    const sdOz = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "teilzeit_80_oz" }],
      loehne: { m1: { std: 15 } } });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdOz,
      einsaetze: [einsatz({ tag: 6, wirk: statusWirkung("") })] });
    expect(n.lohnkosten.zuschlaege.sz.summe).toBe(0);
  });
});

describe("la chaîne AZK sur le Nachweis", () => {
  it("Teilzeit 80 h : le Krank n'est pas PAYÉ (n°64) mais reste dans l'AZK-Ist (n°104)", () => {
    // CORRIGÉ le 06.08 (JOSAN-P1-014). Ce test attendait ist=15 : les 8 h de
    // Krank sortaient de l'AZK-Ist parce qu'elles ne sont pas payées.
    // Le n°104 dit le contraire, et il nomme l'AZK-Ist :
    //   « Une catégorie non payée reste DOCUMENTÉE (lignes, damier, AZK-Ist)
    //     — seul l'argent ne suit pas. »
    // Sans cela un salarié malade est puni DEUX FOIS : ni payé, ni crédité de
    // ses heures — son compte temps s'enfonce parce qu'il a été malade.
    // 15 h d'Einsätze + 8 h de Krank documentées = 23 h face au Soll 80.
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: [einsatz(), einsatz({ tag: 1, funktion: "250 BE" })],
      kategorien: [{ datum: "2026-08-13", kuerzel: "Krank", stunden: 8 }],
      azkVormonat: 10 });
    expect(n.azk.soll).toBe(80);
    expect(n.azk.ist, "les heures documentées, payées ou non").toBe(23);
    expect(n.azk.abbau).toBe(57);
    expect(n.azk.neu).toBe(-47);
    expect(n.azk.unterdeckung).toBe(true);
    expect(n.kontrollen.azkKette, "NEU = Vormonat + Aufbau − Abbau").toBe(true);
  });

  it("sans contrat réglé : pas d'AZK inventé", () => {
    // 30.10.2026 · K1-LOHN-AZK-CSS — Inhaber (21:30 Paris) : ce silence ne vaut plus que SANS Grundlohn. Avec un
    // Grundlohn, le compte calcule contre la Standard-Referenz (8 h × 5 jours) et le dit (k1-inhaber-azk-grundlohn ③).
    const sdOhne = normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster" }], loehne: {} });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdOhne, einsaetze: [einsatz()], azkVormonat: 4 });
    expect(n.azk.ohneVertrag).toBe(true);
    expect(n.azk.neu, "le solde traverse, immobile").toBe(4);
    const mit = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: normSd({ mitarbeiter: [{ id: "m1", name: "Lili Muster" }], loehne: { m1: { std: 15 } } }), einsaetze: [einsatz()], azkVormonat: 4 });
    expect(mit.azk.ohneVertrag, "mit Grundlohn : Standard-Referenz").toBeFalsy();
    expect(mit.azk).toMatchObject({ soll: 173.33, sollQuelle: "standard-referenz" });
  });
});

describe("le VMA — dû à partir de 8 h nettes, au taux réglé", () => {
  it("une garde de 12 h brutes (11 h nettes) ouvre le VMA du jour", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: [einsatz({ von: "06:00", bis: "18:00", net: 660, uhrzeit: "06:00-18:00" })] });
    expect(n.zeilen[0].vma).toBe(14);
    expect(n.lohnkosten.vma).toBe(14);
    // 05.09.2026 · BEFUND LNS-005 — LE TOTAL NE COMPTE PLUS CE QUE LA PAIE NE
    // VERSE PAS. Le régime par défaut de la maison est « hinweis » : la ligne
    // VMA s'imprime (14,00 €, un jour) et « Lohnkosten-Gesamt » s'arrête aux
    // heures et aux majorations. Le jour où la maison choisit « auszahlung »
    // (onglet Konditionen), le VMA devient une Lohnart de paie ET entre dans
    // ce total — les deux régimes sont mesurés dans
    // `agenten-lns-005-vma-modus-*.test.js`.
    expect(n.lohnkosten.vmaHinweis, "défaut de la maison : imprimé, pas versé").toBe(true);
    expect(n.lohnkosten.vmaAusgezahlt).toBe(0);
    expect(n.lohnkosten.gesamt).toBe(n.lohnkosten.stdUndZulagen);
  });

  it("une catégorie (Urlaub) n'ouvre jamais un VMA", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd,
      kategorien: [{ datum: "2026-08-12", kuerzel: "Urlaub", stunden: 8 }] });
    expect(n.zeilen[0].vma).toBe(0);
    expect(n.lohnkosten.vma).toBe(0);
  });
});

describe("le pont de données — d'où viennent UP, Krank, Urlaub", () => {
  const ma = { id: "m1", name: "Lili Muster" };

  it("un Urlaub genehmigt Me→Ve donne trois jours Urlaub — Werktage seulement", () => {
    // 12.08.2026 = mercredi ; 16.08 = dimanche. Sa/Di ne comptent pas.
    const k = kategorienAusDaten({ monat: "2026-08", ma,
      antraege: [{ name: "Lili Muster", typ: "urlaub", status: "genehmigt", von: "2026-08-12", bis: "2026-08-16" }] });
    expect(k.map((x) => x.datum)).toEqual(["2026-08-12", "2026-08-13", "2026-08-14"]);
    expect(k.every((x) => x.kuerzel === "Urlaub" && x.stunden === 8)).toBe(true);
  });

  it("un Antrag NON genehmigt ou d'un AUTRE Mitarbeiter ne produit rien", () => {
    expect(kategorienAusDaten({ monat: "2026-08", ma, antraege: [
      { name: "Lili Muster", typ: "urlaub", status: "eingereicht", von: "2026-08-12" },
      { name: "Autre", typ: "krank", status: "genehmigt", von: "2026-08-12" },
    ] })).toEqual([]);
  });

  it("une Schulung donne des jours UP — « UP est mis pour unproduktiv »", () => {
    const k = kategorienAusDaten({ monat: "2026-08", ma,
      schulungen: [{ mitarbeiterId: "m1", von: "2026-08-17", bis: "2026-08-18" }] });
    expect(k.map((x) => [x.datum, x.kuerzel])).toEqual([
      ["2026-08-17", "UP"], ["2026-08-18", "UP"]]);
  });

  it("hors mois : rien — chaque jour tombe dans SON mois", () => {
    const k = kategorienAusDaten({ monat: "2026-08", ma,
      antraege: [{ name: "Lili Muster", typ: "krank", status: "genehmigt", von: "2026-07-30", bis: "2026-08-03" }] });
    // 30-31.07 hors mois ; 01-02.08 = week-end ; reste le lundi 03.08.
    expect(k.map((x) => x.datum)).toEqual(["2026-08-03"]);
    expect(k[0].kuerzel).toBe("Krank");
  });
});

// n°282 — BANC RETOURNÉ. Il encodait les DEUX régimes du Wortlaut 46 ;
// Wilfrid les a ramenés à UN le 19.08 (Wortlaut 154) : « les heures
// supplementaire vont au compteur » · « et sont considerer le moi d apres ».
// Le régime « zuschlag » n'existe plus, et un vieux `ueberzeit: "zuschlag"`
// resté dans une fiche ne doit plus rien pouvoir déclencher.
describe("l'Überzeit sur le Nachweis — UN seul régime, le compte (Wortlaut 154)", () => {
  // 12 jours de 7,5 h = 90 h sur un contrat de 80 h → 10 h d'excédent.
  const wochen = ["2026-08-03T00:00:00.000Z", "2026-08-10T00:00:00.000Z", "2026-08-17T00:00:00.000Z"];
  const einsaetze = wochen.flatMap((monday) =>
    [0, 1, 2, 3].map((tag) => ({
      name: "Lili Muster", monday, tag, funktion: "100 SI",
      von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf",
      wirk: statusWirkung(""), uhrzeit: "07:00-15:00",
    })));

  it("l'excédent part au compte, la ligne ÜZ reste à zéro", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd, einsaetze, azkVormonat: 0 });
    expect(n.lohnkosten.grundlohn.stunden).toBe(90);
    expect(n.azk.aufbau, "① 10 h versées au compte").toBe(10);
    expect(n.lohnkosten.zuschlaege.uez.stunden, "② ÜZ muet").toBe(0);
    expect(n.lohnkosten.zuschlaege.uez.summe).toBe(0);
  });

  it("un vieux réglage « zuschlag » ne paie plus rien et ne prive plus le compte", () => {
    const sdUz = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "teilzeit_80", ueberzeit: "zuschlag" }],
      loehne: { m1: { std: 15 } },
    });
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdUz, einsaetze, azkVormonat: 5 });
    expect(n.lohnkosten.zuschlaege.uez.stunden, "① plus une heure majorée").toBe(0);
    expect(n.lohnkosten.zuschlaege.uez.summe, "② plus un euro d'ÜZ").toBe(0);
    expect(n.azk.aufbau, "③ les 10 h vont au compte — TOUJOURS").toBe(10);
    expect(n.azk.neu, "④ 5 + 10 : c'est ce report qui les fera compter le mois suivant").toBe(15);
    expect(n.lohnkosten.stdUndZulagen, "⑤ 90 × 15 €, rien de plus").toBe(1350);
    expect(n.kontrollen.azkKette, "⑥ la chaîne tient").toBe(true);
  });

  it("sous le contrat, l'Abbau reste l'Abbau", () => {
    const sdUz = normSd({
      mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "teilzeit_80", ueberzeit: "zuschlag" }],
      loehne: { m1: { std: 15 } },
    });
    const wenig = einsaetze.slice(0, 4); // 30 h
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sdUz, einsaetze: wenig, azkVormonat: 60 });
    expect(n.lohnkosten.zuschlaege.uez.stunden).toBe(0);
    expect(n.azk.abbau, "50 h reprises du compte, comme toujours").toBe(50);
  });
});

describe("la chaîne AZK AUTOMATIQUE — le NEU d'hier nourrit le Vormonat d'aujourd'hui (47.5)", () => {
  // Juillet : 12 jours de 7,5 h = 90 h sur 80 h → NEU +10.
  const juli = ["2026-06-29T00:00:00.000Z", "2026-07-06T00:00:00.000Z", "2026-07-13T00:00:00.000Z"]
    .flatMap((monday) => [0, 1, 2, 3].map((tag) => ({
      name: "Lili Muster", monday, tag, funktion: "100 SI",
      von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf",
      wirk: statusWirkung(""), uhrzeit: "07:00-15:00",
    }))).filter((e) => {
      const d = new Date(e.monday); d.setDate(d.getDate() + e.tag);
      return d.toISOString().slice(0, 7) === "2026-07";
    });

  it("août lit tout seul le NEU de juillet ; une saisie manuelle a priorité", () => {
    const auto = azkVormonatAuto({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: juli, merk: {}, maId: "m1" });
    // juillet : heures faites − 80 de Soll → NEU = ist − 80 (chaîne depuis 0)
    const juliN = nachweisMonat({ monat: "2026-07", name: "Lili Muster", sd, einsaetze: juli, azkVormonat: 0 });
    expect(auto, "① le NEU de juillet, sans recopie humaine").toBe(juliN.azk.neu);
    const hand = azkVormonatAuto({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: juli, merk: { "m1|2026-08": { azkVormonat: 42 } }, maId: "m1" });
    expect(hand, "② la main garde le dernier mot").toBe(42);
  });

  it("un mois VIDE laisse passer le solde — le compte ne fond pas tout seul", () => {
    // Rien en juillet ; juin mémorisé à 7 → août doit lire 7, pas 7 − 80.
    const auto = azkVormonatAuto({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: [], merk: { "m1|2026-07": { azkVormonat: 7 } }, maId: "m1" });
    const juliLeer = nachweisMonat({ monat: "2026-07", name: "Lili Muster", sd, einsaetze: [], azkVormonat: 7 });
    expect(juliLeer.zeilen).toHaveLength(0);
    expect(auto, "le solde traverse le mois non tenu").toBe(7);
  });

  it("la remontée est bornée — pas de récursion sans fond", () => {
    expect(azkVormonatAuto({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: [], merk: {}, maId: "m1", tiefe: 3 })).toBe(0);
  });
});

// ============================================================
//  n°64 (04.08, TRÈS IMPORTANT) — « le krank est berücksichtigt (payé)
//  que lorsque il sagit uniquement du vertragart Vollzeit … pour tout les
//  autre vertragsart le krankheit n est pas berucksichtigt »
//  + « le teilzeit a droit a 12 jour de urlaub et le vollzeit a 24 »
// ============================================================
import { istVollzeit, istTeilzeit, krankBezahlt, urlaubsAnspruchStandard } from "../../../lib/vertrag.js";

describe("n°64 — Krank payé seulement en Vollzeit ; droits 12/24", () => {
  const basis = (vertrag) => ({
    monat: "2026-08", name: "Max",
    sd: normSd({ mitarbeiter: [{ id: "m1", name: "Max", vertrag }],
      loehne: { m1: { std: 20 } }, funktionsZusaetze: {} }),
    einsaetze: [],
    kategorien: [
      { datum: "2026-08-05", kuerzel: "Krank", stunden: 8 },
      { datum: "2026-08-06", kuerzel: "Urlaub", stunden: 8 },
    ],
  });

  it("VOLLZEIT : le Krank est payé (8 h × 20 €) — et l'Urlaub aussi", () => {
    const n = nachweisMonat(basis("vollzeit_168"));
    expect(n.lohnkosten.kategorien.krank.summe).toBe(160);
    expect(n.lohnkosten.kategorien.urlaub.summe).toBe(160);
    expect(n.lohnkosten.grundlohn.stunden, "16 h payées").toBe(16);
  });

  it("TEILZEIT (et tout autre contrat) : le Krank est DOCUMENTÉ mais JAMAIS payé", () => {
    for (const v of ["teilzeit_80", "geringfuegig_36", "werkstudent_80", undefined]) {
      const n = nachweisMonat(basis(v));
      expect(n.lohnkosten.kategorien.krank.stunden, "les heures restent visibles").toBe(8);
      expect(n.lohnkosten.kategorien.krank.summe, `${v || "sans contrat"} → 0 €`).toBe(0);
      expect(n.lohnkosten.kategorien.krank.bezahlt).toBe(false);
      expect(n.lohnkosten.kategorien.urlaub.summe, "l'Urlaub, lui, reste payé").toBe(160);
      expect(n.lohnkosten.grundlohn.stunden, "seul l'Urlaub entre au Grundlohn").toBe(8);
    }
  });

  it("droits aux congés : Vollzeit 24 · Teilzeit 12 · autres = réglage manuel", () => {
    expect(urlaubsAnspruchStandard({ vertrag: "vollzeit_168" })).toBe(24);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_80" })).toBe(12);
    expect(urlaubsAnspruchStandard({ vertrag: "teilzeit_100_oz" })).toBe(12);
    expect(urlaubsAnspruchStandard({ vertrag: "geringfuegig_36" })).toBe(null);
    expect(urlaubsAnspruchStandard({})).toBe(null);
    expect(istVollzeit({ vertrag: "vollzeit_168" })).toBe(true);
    expect(istTeilzeit({ vertrag: "teilzeit_80_oz" })).toBe(true);
    expect(krankBezahlt({ vertrag: "teilzeit_100" })).toBe(false);
  });
});

// ============================================================
//  Bloc 14 — VORLAGE-NACHWEIS : « Le document doit contenir notamment »
//  les 32 contenus de la mission — verrouillés UN PAR UN sur un mois
//  d'essai. Si un champ disparaît du générateur, ce test le dit.
// ============================================================
describe("Bloc 14 — le Nachweis contient chacun des contenus exigés", () => {
  const n = nachweisMonat({
    monat: "2026-08", name: "Lili Muster", sd,
    einsaetze: [
      einsatz(),                                                            // Mo 10.08 · 100 SI · 7,5 h
      einsatz({ tag: 1, funktion: "250 BE", net: 480 }),                    // Di 11.08 · 250 BE · 8 h → VMA
    ],
    kategorien: [
      { datum: "2026-08-12", kuerzel: "UP", stunden: 8 },
      { datum: "2026-08-13", kuerzel: "Krank", stunden: 8 },
      { datum: "2026-08-14", kuerzel: "Urlaub", stunden: 8 },
      { datum: "2026-08-17", kuerzel: "Feiertag", stunden: 8 },
    ],
    azkVormonat: 10,
  });
  const z1 = n.zeilen.find((z) => z.datum === "2026-08-10");
  const z2 = n.zeilen.find((z) => z.datum === "2026-08-11");

  it("① l'en-tête : Mitarbeiter, Monat, Jahr, Vertragsart, Gesamtlohn (Std.)", () => {
    expect(n.kopf.mitarbeiter).toBe("Lili Muster");
    expect(n.kopf.monat).toBe("2026-08");
    expect(n.kopf.jahr).toBe("2026");
    expect(n.kopf.standArbeitsvertrag).toContain("Teilzeit 80");
    // Grundlohn (Stunden) : Einsätze 15,5 + UP/Urlaub/Feiertag 24 — le Krank ne
    // compte PAS (Teilzeit, n°64), il reste documenté.
    expect(n.kopf.grundlohnStunden).toBe(31.5);   // QCM B3/W1I.5 (30.10.2026) : UP en Teilzeit ni payé ni crédité (8 h de moins)
    // 05.09.2026 · BEFUND LNS-N01 — « Ges. Lohn (Stunden) » recopiait le
    // premier compteur ; il porte désormais le total que le décodage du gabarit
    // lui donne, mot pour mot (docs/VORLAGE-NACHWEIS.md §5) : Grundlohn-Stunden
    // + Zus.-Stunden — ici les 8 h du code 250, qui portent un Funktionszusatz.
    // 28.10.2026 · Inhaber : « Zulage-Stunden zählen nicht in Ges. Lohn Stunden »
    // — Ges. Lohn = heures payées (39,5), les 8 h à Zulage gardent leur case.
    expect(n.kopf.zusLohnkStunden).toBe(8);
    expect(n.kopf.gesLohnStunden).toBe(31.5);   // QCM B3 : UP Teilzeit nicht bezahlt
  });

  it("② la ligne journalière : Tag, Datum, Funktion, von, bis, Pause, Stunden, ÜZ/NZ/SZ/FZ, Baustelle, VMA", () => {
    expect(z1.tagKurz).toBe("Mo");
    expect(z1.datum).toBe("2026-08-10");
    expect(z1.als).toBe("100 SI");
    expect(z1.von).toBe("07:00");
    expect(z1.bis).toBe("15:00");
    expect(z1.pause).toBe(0.5);
    expect(z1.std).toBe(7.5);
    for (const k of ["uez", "nz", "sz", "fz"]) expect(z1[k], k).toBe(0); // jour ouvrable de jour
    expect(z1.baustelle).toBe("Speyer Bf");
    expect(z1.vma, "7,5 h < 8 h : pas de VMA").toBe(0);
    expect(z2.vma, "8 h : le VMA tombe").toBe(14);
  });

  it("③ Grundlohn, Funktionszusatz, UP/Krank/Urlaub/Feiertag — au taux nu, jamais de Zusatz", () => {
    expect(n.lohnkosten.grundlohn.satz).toBe(15);
    expect(n.lohnkosten.grundlohn.stunden).toBe(31.5);   // QCM B3/W1I.5 (30.10.2026) : UP en Teilzeit ni payé ni crédité (8 h de moins)
    expect(n.lohnkosten.funktionen["250"].zusatz, "Funktionszusatz BE +1 €").toBe(1);
    expect(n.zaehler.kategorien.up).toBe(8);
    expect(n.zaehler.kategorien.krank).toBe(8);
    expect(n.zaehler.kategorien.urlaub).toBe(8);
    expect(n.zaehler.kategorien.feiertag).toBe(8);
    expect(n.lohnkosten.kategorien.krank.bezahlt, "n°64 : Krank non payé en Teilzeit").toBe(false);
    expect(n.lohnkosten.kategorien.urlaub.bezahlt).toBe(true);
    expect(n.kontrollen.keinZusatzAufKategorien).toBe(true);
  });

  it("④ les taux suivent LES RÈGLES DE LA PAIE — décision Wilfrid 07.08", () => {
    // « je dois pouvoir einstellen cela dans l'app » : une seule source.
    // NZ/SZ/FZ dérivent des règles de Zuschlag actives (z-nacht 25, z-so 50,
    // z-fei 125) — celles que la paie applique et que le panneau édite.
    // Le FZ à 100 du gabarit n'était qu'un second défaut qui contredisait la
    // paie de 36 €/jour ; il ne reste que comme filet si la règle disparaît.
    expect(n.lohnkosten.zuschlaege.uez.prozent).toBe(25);
    expect(n.lohnkosten.zuschlaege.nz.prozent).toBe(25);
    expect(n.lohnkosten.zuschlaege.sz.prozent).toBe(50);
    expect(n.lohnkosten.zuschlaege.fz.prozent, "le taux que la paie VERSE").toBe(125);
  });

  it("⑤ la chaîne AZK : Vormonat, Aufbau, Abbau, NEU", () => {
    expect(n.azk.vormonat).toBe(10);
    expect(n.azk.aufbau).toBe(0);
    // CORRIGÉ le 06.08 (JOSAN-P1-014). Attendait 40,5 — l'Ist ne comptait que
    // les heures PAYÉES (39,5 : le Krank en Teilzeit en était exclu).
    // n°104 : « Une catégorie non payée reste DOCUMENTÉE (lignes, damier,
    // AZK-Ist) — seul l'argent ne suit pas. »
    // Ist = 15,5 d'Einsätze + 4 catégories de 8 h = 47,5 face au Soll 80.
    expect(n.azk.ist, "les heures documentées, payées ou non").toBe(39.5);   // QCM B3/W1I.5 (30.10.2026) : UP en Teilzeit ni payé ni crédité (8 h de moins)
    expect(n.azk.abbau, "39,5 h documentées sous le Soll 80").toBe(40.5);
    expect(n.azk.neu).toBe(-30.5);
    expect(n.kontrollen.azkKette).toBe(true);
  });

  it("⑥ les Lohnkosten : Stunden und Zulagen, VMA, Gesamt", () => {
    expect(n.lohnkosten.stdUndZulagen, "31,5 × 15 + 8 × 1").toBe(480.5);   // QCM B3/W1I.5 (30.10.2026) : UP en Teilzeit ni payé ni crédité (8 h de moins)
    expect(n.lohnkosten.vma, "la ligne s'imprime : un jour × 14,00 €").toBe(14);
    // BEFUND LNS-005 : régime par défaut « hinweis » — le Gesamt s'arrête aux
    // heures et aux majorations, parce que ces 14,00 € ne sortent par aucune
    // porte de la paie. C'était 614,50 € annoncés pour 600,50 € versés.
    expect(n.lohnkosten.gesamt).toBe(480.5);   // QCM B3 : UP Teilzeit nicht bezahlt
  });
});

// ============================================================
//  n°71 — « tout doit remonter dans le Nachweis » : les jours Büro
//  VALIDÉS deviennent des lignes du Nachweis, au Grundlohn nu.
// ============================================================
describe("n°71 — les heures Büro validées remontent dans le Nachweis", () => {
  const ma = { id: "m1", name: "Lili Muster" };
  it("geprüft → ligne datée avec von/bis, compté au Grundlohn ; non validé → RIEN", () => {
    const kategorien = kategorienAusDaten({
      monat: "2026-08", ma, antraege: [], schulungen: [],
      buero: [
        { maId: "m1", datum: "2026-08-03", stunden: 6, von: "08:00", bis: "14:30",
          geprueft: { von: "Lohnbüro", ts: "2026-08-04T10:00:00Z" } },
        { maId: "m1", datum: "2026-08-04", stunden: 4 },              // NON validé
        { maId: "m2", datum: "2026-08-03", stunden: 8,                // autre MA
          geprueft: { von: "Lohnbüro", ts: "2026-08-04T10:00:00Z" } },
      ],
    });
    expect(kategorien).toHaveLength(1);
    expect(kategorien[0]).toMatchObject({ datum: "2026-08-03", kuerzel: "Büro", stunden: 6, von: "08:00", bis: "14:30" });

    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd, einsaetze: [einsatz()], kategorien });
    const zb = n.zeilen.find((z) => z.als === "Büro");
    expect(zb, "① la ligne Büro du 03.08, jour après jour").toBeTruthy();
    expect(zb.von).toBe("08:00");
    expect(n.zaehler.kategorien.buero, "② le damier compte le Büro").toBe(6);
    expect(n.lohnkosten.kategorien.buero.bezahlt, "③ payé…").toBe(true);
    expect(n.lohnkosten.kategorien.buero.summe, "…au Grundlohn NU : 6 × 15").toBe(90);
    expect(n.kopf.gesLohnStunden, "④ 7,5 Einsatz + 6 Büro").toBe(13.5);
    expect(n.kontrollen.keinZusatzAufKategorien).toBe(true);
  });
});

// ============================================================
//  Bloc 12 — le JOURNAL AZK : « Chaque mouvement doit enregistrer :
//  date ; Aufbau ou Abbau ; nombre d'heures ; motif ; Schicht éventuelle ;
//  auteur ; solde avant ; solde après. » Et les volumes restent CONFIGURABLES.
// ============================================================
describe("Bloc 12 — le journal AZK et le volume réglable", () => {
  // Soll réduit à 7 h/mois via sd.vertragStunden — c'est justement la preuve
  // que le volume n'est PAS figé au code (une journée suffit alors à l'essai).
  const sd12 = normSd({
    mitarbeiter: [{ id: "m1", name: "Lili Muster", vertrag: "teilzeit_80" }],
    loehne: { m1: { std: 15 } },
    vertragStunden: { teilzeit_80: 7 },
  });
  const juli = einsatz({ monday: new Date("2026-07-06T00:00:00.000Z").toISOString() }); // 7,5 h
  const august = einsatz({ von: "07:00", bis: "13:00", net: 330, uhrzeit: "07:00-13:00" }); // 5,5 h

  it("le Soll du Nachweis suit le volume RÉGLÉ, pas le catalogue", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: sd12, einsaetze: [august] });
    expect(n.azk.soll, "7 h réglées — pas les 80 du catalogue").toBe(7);
  });

  it("Aufbau puis Abbau : date, heures, motif, auteur, solde avant → après", () => {
    const j = azkJournalFuer({ name: "Lili Muster", sd: sd12,
      einsaetze: [juli, august], maId: "m1", bisMonat: "2026-08" });
    expect(j).toHaveLength(2);
    const [a, b] = j;
    expect(a.monat).toBe("2026-07");
    expect(a.art, "① juillet : 7,5 h > Soll 7 → Aufbau").toBe("aufbau");
    expect(a.stunden).toBe(0.5);
    expect(a.grund, "② le motif dit Ist et Soll").toContain("über Soll 7");
    expect(a.autor).toBe("System (berechnet)");
    expect([a.davor, a.danach], "③ solde 0 → 0,5").toEqual([0, 0.5]);
    expect(b.art, "④ août : 5,5 h < Soll 7 → Abbau").toBe("abbau");
    expect(b.stunden).toBe(1.5);
    expect([b.davor, b.danach], "⑤ la chaîne : 0,5 → −1").toEqual([0.5, -1]);
    expect(b.schicht, "⑥ pas de Schicht unique — le mouvement agrège le mois").toBeNull();
  });

  it("la correction MANUELLE s'intercale comme mouvement — auteur, date, motif, delta", () => {
    const j = azkJournalFuer({ name: "Lili Muster", sd: sd12,
      einsaetze: [juli, august], maId: "m1", bisMonat: "2026-08",
      merk: { "m1|2026-08": { azkVormonat: 10, autor: "Wilfrid",
        datum: "2026-08-04", grund: "Übertrag Altsystem" } } });
    expect(j).toHaveLength(3);
    const k = j[1];
    expect(k.art).toBe("korrektur");
    expect(k.autor, "① l'auteur de la main").toBe("Wilfrid");
    expect(k.datum).toBe("2026-08-04");
    expect(k.grund).toBe("Übertrag Altsystem");
    expect([k.davor, k.danach], "② 0,5 → 10 : la main a priorité").toEqual([0.5, 10]);
    expect(k.stunden).toBe(9.5);
    expect(k.richtung).toBe("+");
    expect([j[2].davor, j[2].danach], "③ l'Abbau d'août part du solde corrigé").toEqual([10, 8.5]);
  });
});
