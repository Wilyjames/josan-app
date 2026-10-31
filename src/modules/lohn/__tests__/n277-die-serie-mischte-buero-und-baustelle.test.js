// ============================================================
//  RETEST P1 · DÉFAUT n°277 — LA SÉRIE PDF DU MITARBEITER-VERLAUF FUSIONNAIT
//  LE DOCUMENT DE BUREAU ET CELUI DU CHANTIER SUR UNE SEULE PAGE.
//
//  MESURÉ EN PRODUCTION LE 19.08.2026 (build index-sGLLex_l.js, profil
//  Administrator) — Lohn ▸ Mitarbeiter-Verlauf ▸ « PDF (Vorlage) », le vrai
//  geste, sur T4-MA-STORNO. Le fichier remis
//  (`Nachweis_T4-MA-STORNO_2026-08_bis_2027-02.pdf`, 185 024 octets) a été
//  relu page par page. SA PAGE 1, « Monat: August 2026 » :
//
//    · damier    100 = 4   ET   Büro = 4        ← les DEUX natures
//    · tableau   Mo 10.08. · Büro · 4 · « Büro »
//                Do 20.08. · 100 SI · 09:00 · 13:00 · 4 · « P-TEST17-STORNO »
//                Gesamt 8
//    · argent    Grundlohn 8 × 15,00 = 120,00 · 100-SI 4 × 7,00 = 28,00
//                Büro 4 × 15,00 = 60,00   →   Lohnkosten-Gesamt 148,00
//    · AZK       Abbau (+) 72   ·   AZK NEU −72
//
//  L'ÉCRAN DU MÊME HOMME, LE MÊME MOIS, DIT AUTRE CHOSE — et il l'affiche
//  en toutes lettres au-dessus de ses deux onglets :
//  « Zwei getrennte Nachweise: Baustelle und Büro werden nie zusammen-
//    gerechnet. » ·  🛠 Nachweis Baustelle : UNE ligne (20.08), Lohnkosten-
//  Gesamt 88,00 €, AZK Soll 80 · Ist 4 · Abbau 76 · NEU −76.
//  🏢 Nachweis Büro : UNE ligne (10.08), Lohnkosten-Gesamt 60,00 €,
//  « Büro-Soll nicht hinterlegt », AZK NEU 0 — « Der Baustellen-Vertrag gilt
//  hier NICHT. » Le panneau « Ventilation » du même module l'écrit une
//  troisième fois : T4-MA-STORNO · BAUSTELLE 4 h / 88,00 € · BÜRO 4 h /
//  60,00 €, côte à côte, jamais additionnés.
//
//  ET L'ÉCART COURT SUR TOUT LE DOCUMENT : la page 2 du PDF (Dezember 2026)
//  ouvre à « AZK Vormonat −72 » et rend « NEU −144,5 », quand l'écran du
//  même mois porte −76 (lu à input.value) → −148,5. Puis −217 contre −221
//  en janvier, −289,5 contre −293,5 en février. Quatre heures de bureau
//  soldent le compte-temps du chantier, sur le document officiel, pour
//  toujours.
//
//  SOLL — LE WORTLAUT TRANCHE LA STRUCTURE, MOT À MOT (n°143, 09.08) :
//  « mais un mitarbeiter qui trabaille au bureau peu aussi aller au
//    baustelle..mais dans ce cas il a DEUX NACHWEIS INDEPENDANT L UN DE
//    L AUTRE »
//  → « Pas un document fusionné, pas un total commun qui les additionne. »
//  Donc : la série émet, pour un mois où l'homme a fait les deux, DEUX
//  pages — une Baustelle, une Büro — chacune avec SES heures, SON argent et
//  SA chaîne AZK. Ni « une page filtrée » (qui ferait disparaître les heures
//  de bureau du document remis au Mitarbeiter), ni la fusion d'aujourd'hui.
//
//  FAMILLE (ii) — une valeur que personne ne lit : la répartition existe
//  depuis le n°143, mais elle vivait EN PRIVÉ dans `NachweisTab` (le
//  prédicat `istBuero`, la coupe `nurBuero`/`bueroTage`). `nachweisReihe`
//  recevait un `kategorienVon` que personne n'avait filtré et les Einsätze
//  entiers. Même motif que le n°276 (la décision ne voyage pas), autre
//  règle : celle du n°143. La coupe sort donc de l'écran et prend un nom —
//  `nachweisAufteilung` — et l'écran comme la série y lisent la même réponse.
//
//  INVARIANTS : TIME (des heures de bureau qui remboursent le compte-temps
//  du chantier) · MONEY (un total commun de 148,00 € sur un document de
//  paie) · SINGLE_SOURCE (une seule autorité pour la répartition n°143).
// ============================================================
import { describe, it, expect } from "vitest";
import { nachweisReihe, nachweisAufteilung, istBueroKategorie,
  kategorienAusDaten } from "../nachweis.js";
import { verlaufSeiten } from "../nachweisPdf.js";

const AOUT = "2026-08";
const DEZ = "2026-12";

// ── La scène EXACTE de la production ────────────────────────────────────
const BEIDES = { id: "n277-beides", name: "P-N277-BEIDES", vertrag: "teilzeit_80" };
// Le contre-témoin du n°276, toujours vivant : celui-là A un Büro-Soll.
const MIT_SOLL = { id: "n277-mit", name: "P-N277-MIT-BUEROSOLL", vertrag: "teilzeit_80" };
// Celui qui ne fait QUE du bureau ce mois-là.
const NUR_BUERO = { id: "n277-nur", name: "P-N277-NUR-BUERO", vertrag: "teilzeit_80" };

const SD = {
  mitarbeiter: [BEIDES, MIT_SOLL, NUR_BUERO],
  loehne: { "n277-beides": { std: 15 }, "n277-mit": { std: 15 }, "n277-nur": { std: 15 } }, azkAuszahlung: { abbauBezahlt: false },   // B-13 (K1E-17) : diese Bank misst nicht das AZK-Geld — der Abbau-Schalter (Standard EIN ab 01.11.2026) ist hier aus, damit ihre Zahl bleibt ; die Wechselwirkung hält b13-azk-auszahlung-einstellungen
  funktionsZusaetze: { 100: 7 },
};

/** L'Einsatz de la production : Do 20.08.26, 09:00–13:00, 4 h nettes. */
const E_AOUT = { id: "n277-e1", name: BEIDES.name, monday: "2026-08-17", tag: 3,
  von: "09:00", bis: "13:00", net: 240, funktion: "100", wirk: { zaehlt: true } };
/** Mi 30.12.26, 07:00–15:00, pause 0,5 → 7,5 h nettes. */
const E_DEZ = { id: "n277-e2", name: BEIDES.name, monday: "2026-12-28", tag: 2,
  von: "07:00", bis: "15:00", net: 450, funktion: "100", wirk: { zaehlt: true } };
const EINSAETZE = [E_AOUT, E_DEZ];

/** Un jour Büro VALIDÉ — Bloc 15 : seul le validé fait foi. */
const bueroTag = (ma, datum, stunden) => ({ maId: ma.id, datum, stunden, geprueft: true });
const BUERO = [
  bueroTag(BEIDES, "2026-08-10", 4),      // production : 4 h le lundi 10.08
  bueroTag(MIT_SOLL, "2026-08-03", 6),    // production T14-MA-B : 6 h
  bueroTag(NUR_BUERO, "2026-08-11", 5),
];

/** LA VRAIE SOURCE — le même pont que l'écran et que la série appellent. */
const katsVon = (ma, opts = {}) => (m) =>
  kategorienAusDaten({ monat: m, ma, buero: BUERO, einsaetze: EINSAETZE, ...opts });

/** Les nombres de la production, nommés une fois. */
const BAUSTELLE_EUR = 88;      // 4 × 15,00 + 4 × 7,00
const BUERO_EUR = 60;          // 4 × 15,00
const FUSION_EUR = 148;        // ce que le PDF imprimait
const SOLL_VERTRAG = 80;
const AZK_BAUSTELLE_AOUT = -76;
const AZK_FUSION_AOUT = -72;   // ce que le PDF imprimait
const AZK_BAUSTELLE_DEZ = -148.5;
const AZK_FUSION_DEZ = -144.5; // ce que le PDF imprimait

const seiteVon = (ns, monat, bereich) =>
  ns.find((n) => n.kopf.monat === monat && n.bereich === bereich);

// ============================================================
//  ÉTAGE UNIT — la règle du module par sa surface exportée
// ============================================================
describe("n277 UNIT — la coupe du n°143 est UNE autorité, et elle est lisible", () => {
  it("le prédicat reconnaît le jour Büro ET la journée de férié que le n°272 lui réserve", () => {
    expect(istBueroKategorie({ kuerzel: "Büro", stunden: 4 })).toBe(true);
    expect(istBueroKategorie({ kuerzel: "Feiertag", stunden: 8, buero: true })).toBe(true);
    expect(istBueroKategorie({ kuerzel: "Feiertag", stunden: 8 })).toBe(false);
    expect(istBueroKategorie({ kuerzel: "Urlaub", stunden: 8 })).toBe(false);
    expect(istBueroKategorie(null)).toBe(false);
  });

  it("un mois où l'homme a fait LES DEUX se coupe en deux jeux disjoints", () => {
    const kats = katsVon(BEIDES)(AOUT);
    const a = nachweisAufteilung({ monat: AOUT, name: BEIDES.name, kategorien: kats, einsaetze: EINSAETZE });
    expect(a.hatBeides).toBe(true);
    expect(a.nurBuero).toBe(false);
    expect(a.baustelleKategorien.some(istBueroKategorie), "aucun jour Büro côté chantier").toBe(false);
    expect(a.bueroKategorien.every(istBueroKategorie), "rien d'autre que du Büro côté bureau").toBe(true);
    expect(a.bueroKategorien).toHaveLength(1);
  });

  it("un mois SANS Einsatz remet les absences au document Büro — un jour ne compte qu'une fois", () => {
    const kats = katsVon(NUR_BUERO)(AOUT);
    const a = nachweisAufteilung({ monat: AOUT, name: NUR_BUERO.name, kategorien: kats, einsaetze: EINSAETZE });
    expect(a.nurBuero).toBe(true);
    expect(a.bueroKategorien).toEqual(kats);   // tout, absences comprises
  });

  it("un mois sans le moindre jour Büro ne fabrique aucun document Büro", () => {
    const kats = katsVon(BEIDES)(DEZ);
    const a = nachweisAufteilung({ monat: DEZ, name: BEIDES.name, kategorien: kats, einsaetze: EINSAETZE });
    expect(a.hatBuero).toBe(false);
    expect(a.bueroKategorien).toHaveLength(0);
  });
});

describe("n277 UNIT — la série rend DEUX documents indépendants, jamais un total commun", () => {
  const ns = nachweisReihe({ name: BEIDES.name, sd: SD, einsaetze: EINSAETZE,
    kategorienVon: katsVon(BEIDES), maId: BEIDES.id, monate: [AOUT, DEZ] });

  it("août produit DEUX pages, marquées, dans l'ordre de l'écran", () => {
    const aout = ns.filter((n) => n.kopf.monat === AOUT);
    expect(aout).toHaveLength(2);
    expect(aout.map((n) => n.bereich)).toEqual(["baustelle", "buero"]);
  });

  it("la page Baustelle porte la seule Schicht — 4 h, 88,00 €, et AUCUNE heure de bureau", () => {
    const p = seiteVon(ns, AOUT, "baustelle");
    expect(p.zeilen).toHaveLength(1);
    expect(p.zeilen[0]).toMatchObject({ von: "09:00", bis: "13:00", std: 4 });
    expect(p.lohnkosten.gesamt).toBe(BAUSTELLE_EUR);
    expect(p.zaehler.kategorien.buero, "le damier du chantier ignore le bureau").toBe(0);
  });

  it("la page Büro porte le seul jour de bureau — 4 h, 60,00 €, et AUCUNE Schicht", () => {
    const p = seiteVon(ns, AOUT, "buero");
    expect(p.zeilen).toHaveLength(1);
    expect(p.zeilen[0]).toMatchObject({ art: "kategorie", als: "Büro", datum: "2026-08-10", std: 4 });
    expect(p.lohnkosten.gesamt).toBe(BUERO_EUR);
    expect(p.zaehler.funktionen["100"], "le damier du bureau ignore le chantier").toBe(0);
  });

  it("AUCUNE page ne porte le total fusionné de 148,00 € — invariant MONEY", () => {
    for (const p of ns) expect(p.lohnkosten.gesamt).not.toBe(FUSION_EUR);
    // …et les deux documents, séparés, disent bien la même somme d'argent.
    expect(seiteVon(ns, AOUT, "baustelle").lohnkosten.gesamt
      + seiteVon(ns, AOUT, "buero").lohnkosten.gesamt).toBe(FUSION_EUR);
  });

  it("le compte-temps du chantier n'est PAS remboursé par des heures de bureau", () => {
    const p = seiteVon(ns, AOUT, "baustelle");
    expect(p.azk).toMatchObject({ soll: SOLL_VERTRAG, ist: 4, abbau: 76, neu: AZK_BAUSTELLE_AOUT });
    expect(p.azk.neu, "c'est ce que le PDF imprimait").not.toBe(AZK_FUSION_AOUT);
  });

  it("sans Büro-Konditionen, le compte du bureau ne se mesure contre RIEN (n°63/n°276)", () => {
    const p = seiteVon(ns, AOUT, "buero");
    expect(p.azk).toMatchObject({ ist: 4, aufbau: 0, abbau: 0, neu: 0 });
    expect(p.azk.ohneBueroSoll).toBe(true);
  });

  it("LA CASCADE : décembre ouvre à −76, pas à −72, et rend −148,5", () => {
    const p = seiteVon(ns, DEZ, "baustelle");
    expect(p.azk).toMatchObject({ vormonat: AZK_BAUSTELLE_AOUT, ist: 7.5, abbau: 72.5, neu: AZK_BAUSTELLE_DEZ });
    expect(p.azk.neu).not.toBe(AZK_FUSION_DEZ);
    expect(seiteVon(ns, DEZ, "buero"), "décembre n'a aucun jour de bureau").toBeUndefined();
  });

  it("LE DIFFÉRENTIEL QUI INTERDIT LE FAUX CORRECTIF : un Büro-Soll posé, le compte calcule", () => {
    // Contre-témoin mesuré en production sur T14-MA-B : Ist 6 h contre
    // Soll 168 h → Abbau 162 → NEU −162. Éteindre le journal du bureau
    // casserait CE cas ; il doit continuer de compter.
    const avec = nachweisReihe({ name: MIT_SOLL.name, sd: SD, einsaetze: [],
      kategorienVon: katsVon(MIT_SOLL), maId: MIT_SOLL.id, monate: [AOUT], bueroSoll: 168 });
    const p = seiteVon(avec, AOUT, "buero");
    expect(p.azk).toMatchObject({ soll: 168, ist: 6, abbau: 162, neu: -162 });
    // …et sans le Soll, le MÊME homme, le MÊME mois, ne bouge pas.
    const sans = nachweisReihe({ name: MIT_SOLL.name, sd: SD, einsaetze: [],
      kategorienVon: katsVon(MIT_SOLL), maId: MIT_SOLL.id, monate: [AOUT] });
    expect(seiteVon(sans, AOUT, "buero").azk).toMatchObject({ ist: 6, abbau: 0, neu: 0 });
  });

  it("un mois de BUREAU SEUL existe dans la série — il ne disparaît pas du document", () => {
    const ns2 = nachweisReihe({ name: NUR_BUERO.name, sd: SD, einsaetze: EINSAETZE,
      kategorienVon: katsVon(NUR_BUERO), maId: NUR_BUERO.id, monate: [AOUT] });
    expect(ns2).toHaveLength(1);
    expect(ns2[0].bereich).toBe("buero");
    expect(ns2[0].zeilen).toHaveLength(1);
    expect(ns2[0].lohnkosten.gesamt).toBe(75);   // 5 h × 15,00
  });
});

// ============================================================
//  ÉTAGE KETTE — les VRAIS modules voisins, dans LES DEUX SENS
//
//  amont : `kategorienAusDaten` (le pont de données réel — jours Büro
//          validés, fériés du n°272) →  `nachweisReihe`
//  aval  : `nachweisReihe` →  `verlaufSeiten` (nachweisPdf.js) →  les pages
//          effectivement imprimées, via `nachweisVorlageDaten`
// ============================================================
describe("n277 KETTE — amont : le pont de données livre deux natures, la série les sépare", () => {
  it("le férié que le n°272 réserve au bureau ne tombe PAS sur la page du chantier", () => {
    // 25.12.2026, un vendredi : le mois a un jour Büro validé, donc le cas ③
    // du n°272 s'applique et la journée part marquée `buero: true`.
    const buero = [...BUERO, bueroTag(BEIDES, "2026-12-01", 3)];
    const katsFeiertag = (m) => kategorienAusDaten({ monat: m, ma: BEIDES, buero,
      einsaetze: EINSAETZE, feiertage: ["2026-12-25"] });
    const kats = katsFeiertag(DEZ);
    const feiertag = kats.find((k) => k.kuerzel === "Feiertag");
    expect(feiertag, "le pont doit bien produire la journée du n°272").toBeTruthy();
    expect(feiertag.buero).toBe(true);

    const ns = nachweisReihe({ name: BEIDES.name, sd: SD, einsaetze: EINSAETZE,
      kategorienVon: katsFeiertag, maId: BEIDES.id, monate: [DEZ] });
    const chantier = seiteVon(ns, DEZ, "baustelle");
    const bureau = seiteVon(ns, DEZ, "buero");
    expect(chantier.zaehler.kategorien.feiertag, "le chantier ne reçoit aucun férié").toBe(0);
    expect(bureau.zaehler.kategorien.feiertag).toBe(8);
    // …et l'argent du férié n'est payé qu'une fois, sur le seul document Büro.
    // 22.10, ordre de Wilfrid (15 h 05) : une journée de 7,5 h après le
    // Stichtag se paie 8 h — le chantier porte 11,00 € d'Aufstockung
    // (0,5 h × 22,00). Le Büro, lui, n'entre pas au plancher.
    expect(chantier.lohnkosten.gesamt).toBe(176);      // 7,5 h × (15,00 + 7,00) + 11,00
    expect(bureau.lohnkosten.gesamt).toBe(165);        // (3 + 8) h × 15,00
  });

  it("la répartition que la SÉRIE applique est celle que l'ÉCRAN calcule — une seule autorité", () => {
    // L'écran (NachweisTab) coupe avec `nachweisAufteilung` ; la série aussi.
    // Ce banc éprouve qu'un même mois donne les mêmes jeux des deux côtés.
    const kats = katsVon(BEIDES)(AOUT);
    const a = nachweisAufteilung({ monat: AOUT, name: BEIDES.name, kategorien: kats, einsaetze: EINSAETZE });
    const ns = nachweisReihe({ name: BEIDES.name, sd: SD, einsaetze: EINSAETZE,
      kategorienVon: katsVon(BEIDES), maId: BEIDES.id, monate: [AOUT] });
    expect(seiteVon(ns, AOUT, "buero").zeilen).toHaveLength(a.bueroKategorien.length);
    expect(seiteVon(ns, AOUT, "baustelle").zaehler.kategorien.buero).toBe(0);
  });
});

describe("n277 KETTE — aval : le générateur de PDF reçoit deux pages et les nomme", () => {
  const ns = nachweisReihe({ name: BEIDES.name, sd: SD, einsaetze: EINSAETZE,
    kategorienVon: katsVon(BEIDES), maId: BEIDES.id, monate: [AOUT, DEZ] });
  const seiten = verlaufSeiten(ns);

  it("chaque page du même mois porte sa marque — sinon rien ne dit laquelle est laquelle", () => {
    const aout = seiten.filter((d) => d.kopf.monat === AOUT);
    expect(aout).toHaveLength(2);
    expect(aout[0].kopf.titel).toMatch(/· Baustelle$/);
    expect(aout[1].kopf.titel).toMatch(/· Büro$/);
    expect(aout[0].kopf.titel).not.toBe(aout[1].kopf.titel);
  });

  it("le damier imprimé ne porte jamais les deux natures sur la même page", () => {
    const case_ = (d, label) => (d.damier.find((c) => c.label === label) || {}).wert;
    for (const d of seiten) {
      const buero = case_(d, "Büro") || 0;
      const chantier = case_(d, "100") || 0;
      expect(buero && chantier, `« ${d.kopf.titel} » porte les deux natures`).toBeFalsy();
    }
  });

  it("le bloc AZK imprimé est celui du document, pas celui du voisin", () => {
    const case_ = (d, label) => (d.damier.find((c) => c.label === label) || {}).wert;
    const aoutB = seiten.find((d) => d.kopf.monat === AOUT && /Baustelle$/.test(d.kopf.titel));
    const aoutBu = seiten.find((d) => d.kopf.monat === AOUT && /Büro$/.test(d.kopf.titel));
    expect(case_(aoutB, "AZK NEU")).toBe(AZK_BAUSTELLE_AOUT);
    expect(case_(aoutBu, "AZK NEU")).toBe(0);
    const dez = seiten.find((d) => d.kopf.monat === DEZ);
    expect(case_(dez, "AZK Vormonat")).toBe(AZK_BAUSTELLE_AOUT);
    expect(case_(dez, "AZK NEU")).toBe(AZK_BAUSTELLE_DEZ);
  });

  it("une série sans marque (appel hérité) garde le titre du gabarit intact", () => {
    const brut = verlaufSeiten([{ ...ns[0], bereich: undefined }]);
    expect(brut[0].kopf.titel).not.toMatch(/·/);
  });
});
