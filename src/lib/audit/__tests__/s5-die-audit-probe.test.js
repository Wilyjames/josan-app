// ============================================================
//  S5 · 01.10.2026 — L'AUDIT-PROBE, SES SIX LIGNES ET SES TROIS ÉTATS.
//  (Concept concret FR v1 §7 ; concept « entreprise vivante » v1 §12 ;
//  concept DB R13 et R16, déclaration due le 13.10.2026. Wortlaut 274 :
//  versions 1 seules.)
//
//  CE QUE CE BANC TIENT, et qui ne doit jamais céder : une source NON LUE
//  rend « non évalué », jamais un faux « conforme ». C'est le défaut que le
//  concept nomme et que la maison paie le plus cher ailleurs (un inconnu
//  montré comme un fait, une valeur inconnue devenue zéro). Le banc l'attaque
//  donc des deux côtés : il vérifie que la probe DIT ce qu'elle sait, et il
//  vérifie qu'elle REFUSE de conclure quand elle ne sait pas.
//
//  DEUX ÉTAGES.
//    UNITÉ  — chaque ligne séparément : ses trois états, ses nombres, ses
//             sources, son geste, et le nom de la source qui a manqué.
//    CHAÎNE — l'exemple complet du §7, repris chiffre pour chiffre (cinq
//             Schichten, quatre couvertes, une ouverte, une pièce reçue tard,
//             une preuve non rattachée, un Mangel corrigé mais non vérifié),
//             puis le passage de la probe au Nachweis-Paket : le paquet
//             déclare exactement les mêmes manques, et il ne se déclare
//             jamais complet.
//
//  UN BANC N'EST PAS UN NAVIGATEUR : les deux boutons, leurs libellés et
//  leurs six langues se mesurent à l'écran de l'AKTE, pas ici.
//
//  DONNÉES INVENTÉES : chantier « A-MUSTER-42 », « Musterstadt », personnes
//  « … Muster ». Aucune donnée réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { auditProbe, probeMaengel, PROBE_PUNKTE, PROBE_UNBEWERTET } from "../probe.js";
import { nachweisPaketManifest } from "../../dokument/nachweisPaket.js";

const JETZT = "2026-10-01T06:00:00.000Z";
const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const ZEITRAUM = { von: "2026-09-21", bis: "2026-09-25" };

/** Les cinq Schichten du chantier inventé, toutes constatées. */
const SCHICHTEN = [
  { sid: "A-MUSTER-42|2026-09-21", tag: "2026-09-21", festgestellt: true },
  { sid: "A-MUSTER-42|2026-09-22", tag: "2026-09-22", festgestellt: true },
  { sid: "A-MUSTER-42|2026-09-23", tag: "2026-09-23", festgestellt: true },
  { sid: "A-MUSTER-42|2026-09-24", tag: "2026-09-24", festgestellt: true },
  { sid: "A-MUSTER-42|2026-09-25", tag: "2026-09-25", festgestellt: true },
];

/** Quatre couvertes par des versions acceptées, une reste ouverte. */
const LN_DECKUNG = SCHICHTEN.map((s, i) => ({
  sid: s.sid, lnId: "LN-" + (i + 1), status: i === 4 ? "offen" : "akzeptiert",
}));

/** Une pièce reçue tard : situation au moment de l'affectation à examiner. */
const QUALIFIKATIONEN = [
  { personId: "P-MUSTER-1", dokumentId: "DOK-Q1", gueltigAmTag: true, spaetEingegangen: false },
  { personId: "P-MUSTER-2", dokumentId: "DOK-Q2", gueltigAmTag: true, spaetEingegangen: true },
];

/** Une preuve d'Einweisung non rattachée. */
const EINWEISUNGEN = [
  { sid: SCHICHTEN[0].sid, nachweisId: "DOK-E1" },
  { sid: SCHICHTEN[1].sid, nachweisId: null },
];

/** Un Mangel : correction déclarée, efficacité non encore vérifiée. */
const NK = [
  { id: "NK-1", korrekturGemeldet: true, wirksamkeitGeprueft: false },
];

const VOLLE_QUELLEN = {
  schichten: SCHICHTEN, lnDeckung: LN_DECKUNG, qualifikationen: QUALIFIKATIONEN,
  einweisungen: EINWEISUNGEN, kontrollen: [{ id: "KON-1" }], nichtkonformitaeten: NK,
  verlauf: [{ id: "V1" }, { id: "V2" }],
};

const probe = (quellen) => auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen, jetzt: JETZT });
const zeileVon = (p, punkt) => p.zeilen.find((z) => z.punkt === punkt);

// ============================================================
describe("UNITÉ · les six points sont ceux du tableau, dans son ordre", () => {
  it("six lignes, six clés stables", () => {
    expect(PROBE_PUNKTE.map((p) => p.punkt))
      .toEqual(["leistungen", "ln_deckung", "qualifikationen", "einweisung", "kontrolle", "verlauf"]);
    expect(probe(VOLLE_QUELLEN).zeilen.map((z) => z.punkt)).toEqual(PROBE_PUNKTE.map((p) => p.punkt));
  });

  it("un examen sans objet nommé est refusé : une probe sans périmètre ne veut rien dire", () => {
    expect(() => auditProbe({ ziel: null, quellen: VOLLE_QUELLEN })).toThrow("Ziel fehlt");
    expect(() => auditProbe({ ziel: { art: "akte" }, quellen: VOLLE_QUELLEN })).toThrow("Ziel fehlt");
  });

  it("chaque résultat se compose de MORCEAUX : le nombre d'un côté, la clé traduisible de l'autre", () => {
    // Une phrase écrite d'un bloc (« 4 Schicht(en) durch akzeptierte Versionen
    // gedeckt ») ne se traduit jamais : `tt()` cherche une clé exacte, et une
    // phrase qui porte un nombre n'en est pas une. L'app parle six langues.
    const z = zeileVon(probe(VOLLE_QUELLEN), "ln_deckung");
    expect(z.teile).toEqual([
      { zahl: 4, text: "Schicht(en) durch akzeptierte Versionen gedeckt" },
      { zahl: 1, text: "offen" },
    ]);
    for (const t of z.teile) expect(t.text, "aucun chiffre dans la clé").not.toMatch(/[0-9]/);
    // `ergebnis` reste la phrase allemande figée : elle part dans le manifeste
    // du Nachweis-Paket, qui est une archive et non un écran.
    expect(z.ergebnis).toBe("4 Schicht(en) durch akzeptierte Versionen gedeckt · 1 offen");
  });

  it("toutes les clés de tous les morceaux sont sans chiffre, sur les six lignes et dans les deux sens", () => {
    for (const quellen of [VOLLE_QUELLEN, {}, { ...VOLLE_QUELLEN, schichten: [], lnDeckung: [], einweisungen: [], qualifikationen: [], nichtkonformitaeten: [], kontrollen: [], verlauf: [] }]) {
      for (const z of auditProbe({ ziel: ZIEL, quellen, jetzt: JETZT }).zeilen) {
        expect(z.teile.length, z.punkt).toBeGreaterThan(0);
        for (const t of z.teile) expect(t.text, `${z.punkt} : ${t.text}`).not.toMatch(/[0-9]/);
      }
    }
  });

  it("l'horodatage vient de l'appelant : un banc ne lit jamais l'horloge", () => {
    expect(probe(VOLLE_QUELLEN).erstelltAm).toBe(JETZT);
  });
});

// ============================================================
describe("UNITÉ · une source non lue rend « non évalué », jamais « conforme »", () => {
  it("aucune source du tout : les six lignes sont non évaluées, et chacune nomme ce qui manque", () => {
    const p = auditProbe({ ziel: ZIEL, jetzt: JETZT });
    expect(p.bilanz).toEqual({ gedeckt: 0, offen: 0, nichtBewertet: 6, gesamt: 6 });
    for (const z of p.zeilen) {
      expect(z.gedeckt, z.punkt).toBeNull();
      expect(z.fehlendeQuelle, z.punkt).toBeTruthy();
      expect(z.ergebnis, z.punkt).toBe(PROBE_UNBEWERTET[z.fehlendeQuelle]);
    }
  });

  it("`null` n'est pas `[]` : une liste vide est une LECTURE, elle se juge", () => {
    const nichtGelesen = zeileVon(probe({ ...VOLLE_QUELLEN, verlauf: null }), "verlauf");
    const gelesenUndLeer = zeileVon(probe({ ...VOLLE_QUELLEN, verlauf: [] }), "verlauf");
    expect(nichtGelesen.gedeckt, "pas lu").toBeNull();
    expect(nichtGelesen.fehlendeQuelle).toBe("verlauf");
    expect(gelesenUndLeer.gedeckt, "lu, et vide : ce n'est pas couvert").toBe(false);
    expect(gelesenUndLeer.fehlendeQuelle).toBeNull();
    expect(gelesenUndLeer.ergebnis).toMatch(/nicht nachlesbar/);
  });

  it("une Schicht sans ligne de couverture laisse la ligne NON ÉVALUÉE, elle ne la déclare pas ouverte", () => {
    // Quatre lignes de couverture pour cinq Schichten : la cinquième est
    // INCONNUE, et inconnu n'est ni couvert ni ouvert.
    const z = zeileVon(probe({ ...VOLLE_QUELLEN, lnDeckung: LN_DECKUNG.slice(0, 4) }), "ln_deckung");
    expect(z.gedeckt).toBeNull();
    expect(z.zahlen).toMatchObject({ gesamt: 5, akzeptiert: 4, offen: 0, ohneDeckung: 1 });
    expect(z.fehlendeQuelle).toBe("lnDeckung");
  });

  it("une Schicht sans constat connu rend la ligne NON ÉVALUÉE, pas « ouverte »", () => {
    // Le constat vient du Zeitbefund, une autre source : ne pas l'avoir lu
    // n'est pas l'avoir lu et n'avoir rien trouvé. Quatre constats sur cinq
    // laissent donc la ligne entière non évaluée, avec son compte.
    const z = zeileVon(probe({ ...VOLLE_QUELLEN, schichten: [
      ...SCHICHTEN.slice(0, 4), { sid: SCHICHTEN[4].sid, tag: "2026-09-25" },
    ] }), "leistungen");
    expect(z.gedeckt).toBeNull();
    expect(z.zahlen).toMatchObject({ gesamt: 5, festgestellt: 4, ohneFeststellung: 1 });
    expect(z.fehlendeQuelle, "le plan est lu ; c'est le Zeitbefund qui manque").toBe("feststellungen");
    expect(z.ergebnis).toMatch(/Zeitbefund/);
    expect(z.gesten[0]).toMatchObject({ art: "schicht", id: SCHICHTEN[4].sid });
  });

  it("une qualification dont la validité est inconnue ne devient pas valable", () => {
    const z = zeileVon(probe({ ...VOLLE_QUELLEN, qualifikationen: [{ personId: "P-MUSTER-3", dokumentId: "DOK-Q3" }] }), "qualifikationen");
    expect(z.gedeckt).toBeNull();
    expect(z.zahlen.ohneGueltigkeit).toBe(1);
  });

  it("une pièce dont on ignore QUAND elle est arrivée ne fait pas passer la ligne au vert", () => {
    // C'est précisément ce que la lettre de la DB reproche : une affectation
    // faite alors que le titre n'était pas encore là. Si la maison n'enregistre
    // pas la date de dépôt, on ne peut pas dire qu'il y était — et un silence
    // ne vaut pas une preuve.
    const z = zeileVon(probe({ ...VOLLE_QUELLEN, qualifikationen: [
      { personId: "P-MUSTER-1", dokumentId: "DOK-Q1", gueltigAmTag: true },
    ] }), "qualifikationen");
    expect(z.gedeckt).toBeNull();
    expect(z.zahlen).toMatchObject({ gesamt: 1, nichtGueltig: 0, spaet: 0, ohneGueltigkeit: 0, ohneEingangsdatum: 1 });
    expect(z.fehlendeQuelle).toBe("eingangsdatum");
    expect(z.ergebnis).toMatch(/Eingangsdatum/);
  });

  it("la même pièce avec sa date d'entrée connue et à l'heure : la ligne se couvre", () => {
    const z = zeileVon(probe({ ...VOLLE_QUELLEN, qualifikationen: [
      { personId: "P-MUSTER-1", dokumentId: "DOK-Q1", gueltigAmTag: true, spaetEingegangen: false },
    ] }), "qualifikationen");
    expect(z.gedeckt).toBe(true);
    expect(z.zahlen.ohneEingangsdatum).toBe(0);
  });

  it("une Einweisung sans stand hinterlegt n'est pas une Einweisung manquante", () => {
    const ohneStand = zeileVon(probe({ ...VOLLE_QUELLEN, einweisungen: [{ sid: SCHICHTEN[0].sid }] }), "einweisung");
    const ohneNachweis = zeileVon(probe({ ...VOLLE_QUELLEN, einweisungen: [{ sid: SCHICHTEN[0].sid, nachweisId: null }] }), "einweisung");
    expect(ohneStand.gedeckt, "inconnu").toBeNull();
    expect(ohneStand.zahlen).toMatchObject({ ohneStand: 1, ohneNachweis: 0 });
    expect(ohneNachweis.gedeckt, "absent, et on le sait").toBe(false);
    expect(ohneNachweis.zahlen).toMatchObject({ ohneStand: 0, ohneNachweis: 1 });
  });

  it("aucune Kontrolle lue : le registre vide ne vaut pas « tout va bien »", () => {
    const z = zeileVon(probe({ ...VOLLE_QUELLEN, nichtkonformitaeten: [], kontrollen: [] }), "kontrolle");
    expect(z.gedeckt).toBe(false);
    expect(z.ergebnis).toMatch(/kein Mangel bedeutet hier nicht/);
  });
});

// ============================================================
describe("UNITÉ · correction déclarée n'est pas efficacité vérifiée (R13)", () => {
  it("un Mangel corrigé reste OUVERT tant que personne n'a vérifié l'effet", () => {
    const z = zeileVon(probe(VOLLE_QUELLEN), "kontrolle");
    expect(z.gedeckt).toBe(false);
    expect(z.zahlen).toMatchObject({ gesamt: 1, offen: 0, korrekturGemeldet: 1, wirksamkeitGeprueft: 0 });
    expect(z.ergebnis).toMatch(/Wirksamkeit noch nicht geprüft/);
    expect(z.gesten[0]).toMatchObject({ art: "nichtkonformitaet", id: "NK-1" });
  });

  it("la même non-conformité, efficacité vérifiée : la ligne se couvre", () => {
    const z = zeileVon(probe({ ...VOLLE_QUELLEN, nichtkonformitaeten: [{ ...NK[0], wirksamkeitGeprueft: true }] }), "kontrolle");
    expect(z.gedeckt).toBe(true);
    expect(z.zahlen).toMatchObject({ korrekturGemeldet: 0, wirksamkeitGeprueft: 1 });
  });

  it("un Mangel sans mesure et un Mangel corrigé ne se comptent pas ensemble", () => {
    const z = zeileVon(probe({ ...VOLLE_QUELLEN, nichtkonformitaeten: [
      { id: "NK-1", korrekturGemeldet: true, wirksamkeitGeprueft: false },
      { id: "NK-2", korrekturGemeldet: false, wirksamkeitGeprueft: false },
    ] }), "kontrolle");
    expect(z.zahlen).toMatchObject({ gesamt: 2, offen: 1, korrekturGemeldet: 1 });
    expect(z.ergebnis).toMatch(/1 Mangel offen/);
    expect(z.ergebnis).toMatch(/1 Korrektur gemeldet/);
  });
});

// ============================================================
describe("CHAÎNE · l'exemple du §7, chiffre pour chiffre", () => {
  const p = probe(VOLLE_QUELLEN);

  it("cinq Schichten constatées", () => {
    const z = zeileVon(p, "leistungen");
    expect(z.gedeckt).toBe(true);
    expect(z.zahlen).toMatchObject({ gesamt: 5, festgestellt: 5, ohneFeststellung: 0 });
    expect(z.quellen).toHaveLength(5);
  });

  it("quatre Schichten couvertes par des versions acceptées, une reste ouverte, et le geste mène au LN", () => {
    const z = zeileVon(p, "ln_deckung");
    expect(z.gedeckt).toBe(false);
    expect(z.zahlen).toMatchObject({ gesamt: 5, akzeptiert: 4, offen: 1, ohneDeckung: 0 });
    expect(z.gesten).toHaveLength(1);
    expect(z.gesten[0]).toMatchObject({ art: "ln", id: "LN-5" });
    expect(z.gesten[0].text).toBe("Eine Schicht bleibt offen");
  });

  it("une pièce reçue tard : la ligne dit « à examiner », jamais « non conforme »", () => {
    const z = zeileVon(p, "qualifikationen");
    expect(z.gedeckt).toBe(false);
    expect(z.zahlen).toMatchObject({ gesamt: 2, nichtGueltig: 0, spaet: 1, ohneGueltigkeit: 0 });
    expect(z.ergebnis).toMatch(/Lage zum Zeitpunkt der Einteilung zu prüfen/);
    expect(z.ergebnis).not.toMatch(/nicht konform/);
    expect(z.gesten[0]).toMatchObject({ art: "person", id: "P-MUSTER-2" });
  });

  it("une preuve d'Einweisung non rattachée", () => {
    const z = zeileVon(p, "einweisung");
    expect(z.gedeckt).toBe(false);
    expect(z.zahlen).toMatchObject({ gesamt: 2, zugeordnet: 1, ohneNachweis: 1, ohneStand: 0 });
    expect(z.gesten[0]).toMatchObject({ art: "schicht", id: SCHICHTEN[1].sid });
  });

  it("décisions et versions disponibles pour les objets lus", () => {
    const z = zeileVon(p, "verlauf");
    expect(z.gedeckt).toBe(true);
    expect(z.zahlen).toMatchObject({ gesamt: 2 });
  });

  it("la balance : deux points couverts, quatre ouverts, aucun non évalué", () => {
    expect(p.bilanz).toEqual({ gedeckt: 2, offen: 4, nichtBewertet: 0, gesamt: 6 });
  });

  it("le bordereau des manques nomme exactement les quatre lignes non couvertes", () => {
    const m = probeMaengel(p);
    expect(m.map((x) => x.punkt)).toEqual(["ln_deckung", "qualifikationen", "einweisung", "kontrolle"]);
    expect(m.every((x) => x.art === "offen")).toBe(true);
    expect(m.every((x) => x.ergebnis)).toBe(true);
  });

  it("le bordereau distingue un manque OUVERT d'un point NON ÉVALUÉ", () => {
    const m = probeMaengel(probe({ ...VOLLE_QUELLEN, verlauf: null }));
    const v = m.find((x) => x.punkt === "verlauf");
    expect(v.art).toBe("nicht_bewertet");
    expect(v.fehlendeQuelle).toBe("verlauf");
    expect(m.find((x) => x.punkt === "ln_deckung").art).toBe("offen");
  });
});

// ============================================================
describe("CHAÎNE · de la probe au Nachweis-Paket, sans réinterprétation", () => {
  it("les befunde de la probe entrent tels quels : le paquet déclare les mêmes manques", () => {
    const p = probe(VOLLE_QUELLEN);
    const manifest = nachweisPaketManifest({
      eintraege: [], ziel: ZIEL, ziele: [ZIEL, { art: "kasten", id: "A-MUSTER-42|2026-39" }],
      zeitraum: ZEITRAUM, erstelltAm: JETZT, befunde: p.befunde,
      stand: { quelle: "datencenter", leserVersion: 1, gelesenAm: JETZT, fehlendeQuellen: [] },
    });
    const offen = manifest.luecken.filter((l) => l.code === "befund_offen").map((l) => l.punkt).sort();
    expect(offen).toEqual(["einweisung", "kontrolle", "ln_deckung", "qualifikationen"]);
    expect(manifest.luecken.some((l) => l.code === "befunde_unbekannt"), "les points ONT été relevés").toBe(false);
    expect(manifest.luecken.some((l) => l.code === "akte_ohne_kaesten"), "l'AKTE et son Kasten sont passés").toBe(false);
  });

  it("un point NON ÉVALUÉ entre comme non évalué, pas comme ouvert", () => {
    const p = probe({ ...VOLLE_QUELLEN, verlauf: null });
    const manifest = nachweisPaketManifest({ eintraege: [], ziel: ZIEL, zeitraum: ZEITRAUM, erstelltAm: JETZT, befunde: p.befunde });
    expect(manifest.luecken.filter((l) => l.code === "befund_nicht_bewertet").map((l) => l.punkt)).toEqual(["verlauf"]);
  });

  it("MÊME TOUT COUVERT, le paquet ne se déclare pas complet : la couverture des exigences est de K2", () => {
    const p = probe({
      ...VOLLE_QUELLEN,
      lnDeckung: LN_DECKUNG.map((d) => ({ ...d, status: "akzeptiert" })),
      qualifikationen: QUALIFIKATIONEN.map((q) => ({ ...q, spaetEingegangen: false })),
      einweisungen: EINWEISUNGEN.map((e) => ({ ...e, nachweisId: e.nachweisId || "DOK-E2" })),
      nichtkonformitaeten: [{ id: "NK-1", korrekturGemeldet: true, wirksamkeitGeprueft: true }],
    });
    expect(p.bilanz).toEqual({ gedeckt: 6, offen: 0, nichtBewertet: 0, gesamt: 6 });
    expect(probeMaengel(p)).toEqual([]);
    const manifest = nachweisPaketManifest({ eintraege: [], ziel: ZIEL, zeitraum: ZEITRAUM, erstelltAm: JETZT, befunde: p.befunde });
    expect(manifest.vollstaendig, "aucun export réussi ne vaut un dossier complet").toBe(false);
    expect(manifest.bewertung).toBe("nicht_bewertet");
    expect(manifest.luecken.some((l) => l.code === "deckung_nicht_bewertet")).toBe(true);
  });

  it("TÉMOIN — sans les befunde, le paquet déclare qu'il ne sait rien de la couverture", () => {
    const manifest = nachweisPaketManifest({ eintraege: [], ziel: ZIEL, zeitraum: ZEITRAUM, erstelltAm: JETZT, befunde: null });
    expect(manifest.luecken.some((l) => l.code === "befunde_unbekannt")).toBe(true);
    expect(manifest.befunde).toBeNull();
  });
});
