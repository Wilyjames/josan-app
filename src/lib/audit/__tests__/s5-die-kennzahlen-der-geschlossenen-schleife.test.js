// ============================================================
//  S5 · 01.10.2026 — LES INDICATEURS DE LA BOUCLE FERMÉE.
//  (Concept « entreprise vivante » v1 §12 ; concept concret FR v1 §7.)
//
//  CE QUE CE BANC TIENT : « Une proposition acceptée suivie d'un bon résultat
//  ne démontre pas à elle seule qu'elle a évité le problème. Toute estimation
//  causale exige une méthode distincte et annoncée. » Il vérifie donc que les
//  chiffres ne se croisent JAMAIS, que chaque mesure porte son point de
//  départ, sa population et sa période, et surtout qu'aucun inconnu ne devient
//  un zéro : c'est par là que tous les tableaux de bord mentent.
//
//  DEUX ÉTAGES.
//    UNITÉ  — les jours entre deux instants, la moyenne d'une population vide,
//             la mesure qu'on n'a pas pu prendre.
//    CHAÎNE — les sept indicateurs sur un chantier inventé, et le registre des
//             non-conformités relu jusqu'au délai d'efficacité.
//
//  DONNÉES INVENTÉES : « A-MUSTER-42 », « Musterstadt ».
// ============================================================
import { describe, it, expect } from "vitest";
import { auditKennzahlen, tageZwischen } from "../kennzahlen.js";

const JETZT = "2026-10-01T06:00:00.000Z";
const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const ZEITRAUM = { von: "2026-09-01", bis: "2026-09-30" };

const kz = (quellen) => auditKennzahlen({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen, jetzt: JETZT });
const mass = (k, s) => k.messungen.find((m) => m.schluessel === s);

// ============================================================
describe("UNITÉ · compter sans mentir", () => {
  it("les jours se comptent en jours, et une date illisible rend null, jamais zéro", () => {
    expect(tageZwischen("2026-09-21", "2026-09-25")).toBe(4);
    expect(tageZwischen("2026-09-21T23:59:59.999Z", "2026-09-22T00:00:00.000Z"), "moins d'un jour").toBe(0);
    expect(tageZwischen(null, "2026-09-25")).toBeNull();
    expect(tageZwischen("2026-09-25", null)).toBeNull();
    expect(tageZwischen("hier", "demain")).toBeNull();
    expect(tageZwischen("2026-09-25", "2026-09-21"), "un retard se dit en négatif").toBe(-4);
  });

  it("une moyenne de zéro cas est `null`, pas zéro", () => {
    const m = mass(kz({ lnDeckung: [] }), "ln_annahme");
    expect(m.mittel).toBeNull();
    expect(m.median).toBeNull();
    expect(m.population).toEqual({ gemessen: 0, gesamt: 0, ohneDatum: 0 });
  });

  it("une source non lue garde sa place dans la liste : une mesure absente ne disparaît pas", () => {
    const k = auditKennzahlen({ ziel: ZIEL, jetzt: JETZT });
    expect(k.messungen).toHaveLength(7);
    for (const m of k.messungen) {
      expect(m.nichtGemessen, m.schluessel).toBe(true);
      expect(m.fehlendeQuelle, m.schluessel).toBeTruthy();
      expect(m.population.gemessen, m.schluessel).toBeNull();
    }
  });

  it("chaque mesure porte son point de départ, sa population et sa période", () => {
    const k = kz({ lnDeckung: [{ sid: "s1", festgestelltAm: "2026-09-21", akzeptiertAm: "2026-09-23" }] });
    const m = mass(k, "ln_annahme");
    expect(m.startpunkt).toMatch(/Startpunkt/);
    expect(m.population).toEqual({ gemessen: 1, gesamt: 1, ohneDatum: 0 });
    expect(m.zeitraum).toEqual(ZEITRAUM);
    expect(m.einheit).toBe("tage");
  });

  it("AUCUNE CAUSALITÉ n'est affirmée, et le champ est là pour qu'on ne l'oublie pas", () => {
    const k = kz({
      vorschlaege: [{ id: "V1", stand: "angenommen" }],
      ergebnisse: [{ id: "E1", vorschlagId: "V1", ergebnis: "besser" }],
    });
    for (const m of k.messungen) expect(m.kausalitaet, m.schluessel).toBe("nicht_bewertet");
    // Les deux listes vivent CÔTE À CÔTE : aucun champ ne les croise.
    const v = mass(k, "vorschlaege");
    const e = mass(k, "ergebnisse");
    expect(v.aufteilung.angenommen).toBe(1);
    expect(e.aufteilung.besser).toBe(1);
    expect(JSON.stringify(k)).not.toMatch(/erfolgsquote|wirkungsgrad|dankVorschlag/i);
    expect(k.aussage.nichtBelegt.join(" ")).toMatch(/verhindert|zurückgeht/);
  });
});

// ============================================================
describe("UNITÉ · un inconnu ne devient jamais un zéro", () => {
  it("un LN pas encore accepté n'est pas un délai de zéro : il n'entre pas dans la mesure", () => {
    const m = mass(kz({ lnDeckung: [
      { sid: "s1", festgestelltAm: "2026-09-21", akzeptiertAm: "2026-09-23" },
      { sid: "s2", festgestelltAm: "2026-09-22", akzeptiertAm: null },
    ] }), "ln_annahme");
    expect(m.population).toEqual({ gemessen: 1, gesamt: 2, ohneDatum: 0 });
    expect(m.mittel).toBe(2);
  });

  it("un LN accepté dont la constatation n'a pas de date entre dans « ohneDatum », pas dans la moyenne", () => {
    const m = mass(kz({ lnDeckung: [
      { sid: "s1", festgestelltAm: "2026-09-21", akzeptiertAm: "2026-09-23" },
      { sid: "s2", festgestelltAm: null, akzeptiertAm: "2026-09-24" },
    ] }), "ln_annahme");
    expect(m.population).toEqual({ gemessen: 1, gesamt: 2, ohneDatum: 1 });
    expect(m.mittel, "la moyenne ne se laisse pas tirer vers le bas par un inconnu").toBe(2);
  });

  it("sans date d'échéance, rien ne compte comme retard", () => {
    const m = mass(kz({ rueckstaende: [
      { art: "kontrolle", faellig: "2026-09-10", erledigtAm: null },
      { art: "pflicht", faellig: null, erledigtAm: null },
      { art: "rueckgabe", faellig: "2026-09-10", erledigtAm: "2026-09-11" },
    ] }), "rueckstaende");
    expect(m.anzahl).toBe(1);
    expect(m.aufteilung).toEqual({ kontrolle: 1 });
    expect(m.population.gesamt).toBe(3);
    expect(m.startpunkt).toMatch(/2026-10-01/);
  });

  it("un état de proposition inconnu se compte comme inconnu, pas comme un refus", () => {
    const m = mass(kz({ vorschlaege: [
      { id: "V1", stand: "angenommen" }, { id: "V2", stand: "abgelehnt", grund: "Zu teuer" },
      { id: "V3", stand: "" }, { id: "V4", stand: "schwebend" },
    ] }), "vorschlaege");
    expect(m.aufteilung).toEqual({ angenommen: 1, geaendert: 0, vertagt: 0, abgelehnt: 1, unbekannt: 2 });
    expect(m.gruende, "le motif voyage avec, il ne se résume pas en chiffre")
      .toEqual([{ id: "V2", stand: "abgelehnt", grund: "Zu teuer" }]);
  });
});

// ============================================================
describe("CHAÎNE · les sept indicateurs sur le chantier inventé", () => {
  const k = kz({
    lnDeckung: [
      { sid: "s1", festgestelltAm: "2026-09-21", akzeptiertAm: "2026-09-23" },
      { sid: "s2", festgestelltAm: "2026-09-22", akzeptiertAm: "2026-09-28" },
      { sid: "s3", festgestelltAm: "2026-09-23", akzeptiertAm: null },
    ],
    rueckstaende: [{ art: "kontrolle", faellig: "2026-09-10", erledigtAm: null }],
    risiken: [
      { id: "R1", erkanntAm: "2026-09-01", faellig: "2026-09-20" },
      { id: "R2", erkanntAm: "2026-09-25", faellig: "2026-09-20" },
    ],
    paketLaeufe: [{ id: "P1", begonnenAm: "2026-09-29", fertigAm: "2026-09-29" }],
    vorschlaege: [{ id: "V1", stand: "angenommen" }, { id: "V2", stand: "vertagt", grund: "Erst nach dem Audit" }],
    ergebnisse: [{ id: "E1", vorschlagId: "V1", beobachtetAm: "2026-09-30", ergebnis: "besser" }],
    nichtkonformitaeten: [
      { id: "NK-1", erfasstAm: "2026-09-05", wirksamkeitGeprueftAm: "2026-09-19", wirksam: true },
      { id: "NK-2", erfasstAm: "2026-09-06", wirksamkeitGeprueftAm: "2026-09-27", wirksam: false },
      { id: "NK-3", erfasstAm: "2026-09-07", wirksamkeitGeprueftAm: null, wirksam: null },
    ],
  });

  it("sept mesures, toutes prises", () => {
    expect(k.messungen.map((m) => m.schluessel))
      .toEqual(["ln_annahme", "rueckstaende", "vorlauf", "paket_dauer", "vorschlaege", "ergebnisse", "wirksamkeit"]);
    expect(k.messungen.every((m) => !m.nichtGemessen)).toBe(true);
  });

  it("le délai du LN : deux cas mesurés sur trois, le troisième n'est pas accepté", () => {
    const m = mass(k, "ln_annahme");
    expect(m.mittel).toBe(4);
    // S039-4 (BUGS-947) — CE BANC MESURAIT LE DEFAUT. Les deux cas valent 2 et
    //  6 jours : la mediane est 4, pas 2. L ancien calcul rendait la valeur du
    //  BAS du milieu (`sortiert[Math.floor((n - 1) / 2)]`), donc le plus petit
    //  des deux pour tout nombre PAIR de cas — un delai median minore de
    //  moitie, et c est precisement le chiffre qu un auditeur vient verifier.
    expect(m.median, "la mediane de [2, 6] est 4").toBe(4);
    expect(m.schlechtester).toBe(6);
    expect(m.population).toEqual({ gemessen: 2, gesamt: 3, ohneDatum: 0 });
  });

  it("un risque détecté APRÈS son échéance se dit en jours négatifs, il ne se cache pas", () => {
    const m = mass(k, "vorlauf");
    expect(m.schlechtester).toBe(-5);   // JA7 12.11 : le pire vorlauf est le plus PETIT (vu 5 jours trop tard) ; 19 figeait la faute que ce titre interdit
    expect(m.mittel).toBe(7);          // (19 + (-5)) / 2
    expect(m.startpunkt).toMatch(/zu spät erkannt/);
  });

  it("le délai d'efficacité se compte sur les vérifications FAITES, et les échecs se comptent à part", () => {
    const m = mass(k, "wirksamkeit");
    expect(m.population).toEqual({ gemessen: 2, gesamt: 3, ohneDatum: 0 });
    expect(m.mittel).toBe(17.5);       // 14 et 21 jours : la moyenne garde sa demi-journée
    expect(m.nichtWirksam, "le chiffre qu'un tableau de bord oublie").toBe(1);
  });

  it("un paquet préparé le jour même rend zéro jour, et zéro est ici une vraie mesure", () => {
    const m = mass(k, "paket_dauer");
    expect(m.mittel).toBe(0);
    expect(m.population.gemessen).toBe(1);
  });

  it("ce que ces chiffres ne disent pas voyage AVEC eux", () => {
    expect(k.aussage.nichtBelegt).toHaveLength(3);
    expect(k.erstelltAm).toBe(JETZT);
    expect(k.ziel).toEqual(ZIEL);
  });
});
