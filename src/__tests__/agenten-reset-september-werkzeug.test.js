// ============================================================
//  LE BANC DE L'OUTIL DU RESET DE SEPTEMBRE (04.09.2026).
//
//  `scripts/v10/balayage/reset-september.mjs` est le SECOND TEMPS du reset :
//  le Werksreset (premier temps, cliqué par le propriétaire) efface les saisies et
//  GARDE les références ; l'outil retire ensuite, des références survivantes,
//  les témoins de campagne — par LISTE NOMMÉE, jamais par ressemblance.
//
//  CE QUE CE BANC ÉPROUVE, et pourquoi chaque cas existe :
//
//   ① LA MARQUE EST UN PRÉFIXE, PAS UNE RESSEMBLANCE. « Contest GmbH » porte
//      « test » au milieu de son nom. Un `indexOf("TEST") >= 0` — le réflexe —
//      aurait emporté un client réel. C'est le seul cas de ce banc qui protège
//      quelqu'un plutôt qu'il ne nettoie, et c'est le plus important.
//
//   ② ON RETIRE PAR LISTE NOMMÉE. La leçon payée le 03.09
//      (RESET-SEPTEMBER-INVENTAR.md §4.3) : un filtre qui ne connaissait que
//      `P-*` laissait derrière lui la cohorte `T14-*`/`T4-*` de juillet. La
//      liste est donc écrite, et un nom marqué QUI N'Y EST PAS reste en place,
//      sous les yeux de l'opérateur.
//
//   ③ LE TAUX DU TÉMOIN PART AVEC LUI. `state:lohnsaetze.loehne` est indexée
//      par identifiant de Mitarbeiter (src/lib/lohnsaetze.js) : un taux dont le
//      salarié n'existe plus est de l'argent orphelin. Les barèmes de la maison
//      (`zuschlaege`, `funktionsZusaetze`) ne bougent JAMAIS — c'est l'argent
//      des 67.
//
//   ④ LES COMPTES DE LE PROPRIÉTAIRE SONT UNE CONDITION. 67/8/44/24/6/0. Un seul
//      écart et le geste est refusé, sans rien toucher.
//
//   ⑤ `--pruefen` N'ÉCRIT RIEN. Éprouvé deux fois : la serrure `schreibSperre`
//      jette quand on l'appelle, et la SOURCE ne porte aucun verbe d'écriture
//      hors des deux portes qui interrogent cette serrure en première ligne.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import {
  istZeuge, istZugangZeuge, markeVon, bereinige, familieTrennen, namenVon,
  anzeigeName, backupName, verlaufEintrag, eventlogAnhaengen, drapeauLesen,
  zustandBauen, sqlText, schreibSperrePruefen, schreibenSteht,
  keyVerdikt, leerWert, allesPlan, GARDEN, LEEREN, HAUS, OFFEN,
  ZEUGEN, MESSZEUGEN, ERWARTET, FAMILIEN, BACKUP_PRAEFIX,
  tiefeScheibe, fusion, messzeugenMarker,
  STAMMDATEN_KEY, LOHNSAETZE_KEY, FUHRPARK_KEY, MATERIAL_KEY,
  UNTERKUNFT_KEY, VERWALTUNG_KEY, PERSONALAKTE_KEY, QUALIS_KEY, DISPOPROFILES_KEY,
} from "../../scripts/v10/balayage/reset-september.mjs";

const QUELLE = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "..", "..", "scripts", "v10", "balayage", "reset-september.mjs"),
  "utf8");

// ------------------------------------------------------------
//  LE MONDE DU BANC — une maison miniature qui porte, côte à côte, du réel
//  et du témoin, exactement comme la production (INVENTAR §4.3 : « les six
//  endroits où le test et le réel dorment dans la même clef »).
// ------------------------------------------------------------
const MA_ECHT = "ma-echt-1", MA_ZEUGE = "ma-zeuge-1";
const FZ_ECHT = "fz-echt-1", FZ_ZEUGE = "fz-zeuge-1";
const ART_ECHT = "art-echt-1", ART_ZEUGE = "art-zeuge-1";
const UK_ZEUGE = "uk-zeuge-1";
const DOK_ECHT = "dok-echt-1", DOK_ZEUGE = "dok-zeuge-1";

const welt = () => ({
  stammdaten: {
    // `funktionen`, `pausenregel`, `zielStunden` : la maison. Le banc les pose
    // pour prouver qu'ils ressortent INTACTS de l'autre côté.
    funktionen: ["150 SA", "Bahnerder"], pausenregel: { ab6h: 30 }, zielStunden: 40,
    mitarbeiter: [
      { id: MA_ECHT, name: "Alain Pierre Nguemnang" },
      // 05.09 : « P-R01-VOLLZEIT » est devenu un TÉMOIN DE MESURE (MESSZEUGEN,
      // gardé par l'outil réel). Le banc le garde comme témoin de campagne de
      // SON monde miniature : il passe sa propre liste nommée (ZEUGEN_BANC),
      // et c'est exactement la règle éprouvée — la liste décide, pas le nom.
      { id: MA_ZEUGE, name: "P-R01-VOLLZEIT" },
    ],
    kunden: ["InfraGo", "Contest GmbH"],
    // Un carnet `Baustelle → adresse` : une vraie, un témoin.
    baustellenAdr: { "Ludwigshafen Hbf": "Bahnhofstr. 1", "T12-C": "irgendwo 1" },
  },
  // L'index des accès Disposition : un compte RÉEL, un accès de campagne.
  dispoprofiles: {
    "wilfried_r@yahoo.fr": { drole: "master" },
    "p-rolle-lohn@josan-test.invalid": { drole: "lohn" },
  },
  lohnsaetze: {
    loehne: { [MA_ECHT]: { std: "21,50" }, [MA_ZEUGE]: { std: "1", "150 SA": "1" } },
    zuschlaege: { nacht: "25" },
    funktionsZusaetze: { "150 SA": "2,00" },
  },
  fuhrpark: {
    fahrzeuge: [
      { id: FZ_ECHT, name: "Sprinter Nord", kennzeichen: "LU-JO-101" },
      { id: FZ_ZEUGE, name: "P-R12-FLOTTE", kennzeichen: "P-R12-01" },
    ],
    versicherungen: [{ id: "v1", fahrzeugId: FZ_ZEUGE }, { id: "v2", fahrzeugId: FZ_ECHT }],
    zuordnungen: [{ id: "z1", fahrzeugId: FZ_ECHT, mitarbeiterId: MA_ZEUGE }],
    einstellungen: { verbrauch: 9 },
  },
  material: {
    inventar: [{ id: ART_ECHT, name: "Warnweste" }, { id: ART_ZEUGE, name: "P-TEST40-Kegel" }],
    bewegungen: [{ id: "b1", artikelId: ART_ZEUGE }, { id: "b2", artikelId: ART_ECHT }],
    qrEinzelKategorien: { PSA: true },
  },
  unterkunft: { unterkuenfte: [{ id: UK_ZEUGE, name: "P-TEST51-TEILBELEGT" }] },
  verwaltung: {
    dokumentTypen: [{ id: "t-echt", name: "Bahnarzt-Untersuchung" }, { id: "t-zeuge", name: "P-R07-A10-CASCADE-TYP" }],
    maDokumente: [{ id: DOK_ECHT, maId: MA_ECHT, typId: "t-echt" }, { id: DOK_ZEUGE, maId: MA_ZEUGE, typId: "t-echt" }],
    maFunktionen: { [MA_ECHT]: ["150 SA"], [MA_ZEUGE]: ["150 SA"] },
    urlaubKonto: { [MA_ECHT]: { anspruch: 25 }, [MA_ZEUGE]: { anspruch: 25 } },
    psaArtikel: [{ id: "psa1", name: "Helm" }],
  },
  personalakte: {
    dokumente: { [DOK_ECHT]: { fname: "echt.pdf" }, [DOK_ZEUGE]: { fname: "zeuge.pdf" } },
    medizinischZugriffe: [{ maId: MA_ZEUGE, ts: "2026-08-01" }, { maId: MA_ECHT, ts: "2026-08-02" }],
  },
  qualis: [{ id: "q1", maId: MA_ZEUGE }, { id: "q2", maId: MA_ECHT }],
});

/** Les comptes que CE monde-ci doit atteindre (un réel par famille, zéro
 *  Unterkunft) — sinon `bereinige` refuserait, et le banc ne mesurerait rien
 *  d'autre que son propre refus. */
const ERW_BANC = { mitarbeiter: 1, kunden: 2, fahrzeuge: 1, material: 1, dokumenttypen: 1,
  unterkuenfte: 0, baustellenAdr: 1, dispoprofiles: 1 };
const ZEUGEN_BANC = { ...ZEUGEN, mitarbeiter: ["P-R01-VOLLZEIT"] };
const plane = (w = welt(), opt = {}) => bereinige(w, { zeugen: ZEUGEN_BANC, erwartet: ERW_BANC, ...opt });

// ============================================================
describe("① la marque est un PRÉFIXE — « Contest GmbH » n'est le témoin de personne", () => {
  it("reconnaît les trois marques de la maison, et elles seules", () => {
    for (const n of ["P-R01-VOLLZEIT", "P-TEST40-Kegel", "T14-MA-B", "T4-MA-STORNO",
      "TEST-IRGENDWAS", "p-r12-flotte"])
      expect(istZeuge(n), n).toBe(true);
    for (const n of ["Contest GmbH", "Protest AG", "Attestation Nord", "Alain Pierre Nguemnang",
      "InfraGo", "Spitzke", "Bahnarzt-Untersuchung", "TP-Bau", "", null, undefined])
      expect(istZeuge(n), String(n)).toBe(false);
  });

  it("un client réel qui porte « test » AU MILIEU de son nom reste", () => {
    const p = plane();
    expect(p.familien.kunden.entfernt).toEqual([]);
    expect(p.familien.kunden.behalten).toEqual(["InfraGo", "Contest GmbH"]);
    // …et il ne remonte même pas comme « marqué hors liste » : la marque est
    // un préfixe, il n'y a rien à signaler à l'opérateur.
    expect(p.familien.kunden.markiertOhneListe).toEqual([]);
  });
});

// ============================================================
describe("② on retire par LISTE NOMMÉE, jamais par ressemblance", () => {
  it("le Mitarbeiter nommé part, la personne réelle reste", () => {
    const p = plane();
    expect(p.familien.mitarbeiter.entfernt.map((m) => m.name)).toEqual(["P-R01-VOLLZEIT"]);
    expect(p.familien.mitarbeiter.behalten.map((m) => m.name)).toEqual(["Alain Pierre Nguemnang"]);
  });

  it("le véhicule, l'article et l'Unterkunft nommés partent", () => {
    const p = plane();
    expect(p.familien.fahrzeuge.entfernt.map((f) => f.name)).toEqual(["P-R12-FLOTTE"]);
    expect(p.familien.fahrzeuge.behalten.map((f) => f.name)).toEqual(["Sprinter Nord"]);
    expect(p.familien.material.entfernt.map((a) => a.name)).toEqual(["P-TEST40-Kegel"]);
    expect(p.familien.unterkuenfte.entfernt.map((u) => u.name)).toEqual(["P-TEST51-TEILBELEGT"]);
    expect(p.familien.unterkuenfte.behalten).toEqual([]);
    expect(p.familien.dokumenttypen.entfernt.map((t) => t.name)).toEqual(["P-R07-A10-CASCADE-TYP"]);
  });

  it("un véhicule se reconnaît AUSSI par son Kennzeichen — le champ que la mesure n'a pas dit", () => {
    // En production, `P-N344-FZ` est le KENNZEICHEN ; le `name` est
    // « P-N344 TUEV 5 Tage ». Chercher le seul `name` l'aurait manqué, et le
    // compte des 44 aurait été refusé pour rien.
    const w = welt();
    w.fuhrpark.fahrzeuge = [{ id: "x", name: "P-N344 TUEV 5 Tage", kennzeichen: "P-N344-FZ" }];
    const t = familieTrennen("fahrzeuge", w.fuhrpark.fahrzeuge, ["P-N344-FZ"]);
    expect(t.entfernt).toHaveLength(1);
    expect(namenVon("fahrzeuge", w.fuhrpark.fahrzeuge[0])).toEqual(["P-N344 TUEV 5 Tage", "P-N344-FZ"]);
    expect(anzeigeName("fahrzeuge", w.fuhrpark.fahrzeuge[0])).toBe("P-N344 TUEV 5 Tage");
  });

  it("un nom MARQUÉ mais absent de la liste reste en place — et il est SIGNALÉ", () => {
    // La leçon du 03.09 dans l'autre sens : l'outil ne devine pas. Une cohorte
    // inconnue est montrée à l'opérateur, pas emportée en silence.
    const w = welt();
    w.stammdaten.mitarbeiter.push({ id: "ma-x", name: "T99-COHORTE-INCONNUE" });
    const p = bereinige(w, { zeugen: ZEUGEN_BANC, erwartet: { ...ERW_BANC, mitarbeiter: 2 } });
    expect(p.familien.mitarbeiter.entfernt.map((m) => m.name)).toEqual(["P-R01-VOLLZEIT"]);
    expect(p.familien.mitarbeiter.markiertOhneListe).toEqual(["T99-COHORTE-INCONNUE"]);
    expect(p.abweichungen).toEqual([]);
  });

  it("un nom de la liste qui NE PORTE PAS la marque n'est jamais retiré, et le geste s'arrête", () => {
    const w = welt();
    const p = bereinige(w, { zeugen: { ...ZEUGEN, mitarbeiter: ["Alain Pierre Nguemnang"] },
      erwartet: ERW_BANC });
    expect(p.familien.mitarbeiter.entfernt).toEqual([]);
    expect(p.familien.mitarbeiter.verweigert.map((v) => v.name)).toEqual(["Alain Pierre Nguemnang"]);
    expect(p.abweichungen.join(" ")).toMatch(/ne porte PAS la marque/);
  });

  it("un nom de la liste ABSENT de la base est dit « non trouvé », pas inventé", () => {
    const w = welt();
    w.stammdaten.mitarbeiter = [{ id: MA_ECHT, name: "Alain Pierre Nguemnang" }];
    const p = bereinige(w, { zeugen: ZEUGEN_BANC, erwartet: ERW_BANC });
    expect(p.familien.mitarbeiter.entfernt).toEqual([]);
    expect(p.familien.mitarbeiter.fehlend).toContain("P-R01-VOLLZEIT");
  });

  it("la casse et les blancs de bord ne font pas manquer un témoin", () => {
    // `P-R11-A10-LOESCHEN-mtdwt609` porte des minuscules : un manque ici
    // ferait rater le compte attendu, donc refuser le geste pour rien.
    const t = familieTrennen("material", [{ id: "a", name: "  p-test40-KEGEL " }], ["P-TEST40-Kegel"]);
    expect(t.entfernt).toHaveLength(1);
  });
});

// ============================================================
//  04.09.2026, 23 h 05 — LE PROPRIÉTAIRE TRANCHE LES DEUX SIGNALEMENTS DU PREMIER RUN :
//  « oui, les deux doivent partir ». Deux familles NOUVELLES, et toutes deux
//  sont des CARNETS : ce n'est pas l'objet qui porte le nom, c'est la CLEF.
// ============================================================
describe("②bis les deux carnets — l'adresse de chantier et l'accès Disposition", () => {
  it("`T12-C` quitte le carnet d'adresses, la vraie Baustelle reste", () => {
    const p = plane();
    expect(p.familien.baustellenAdr.entfernt).toEqual(["T12-C"]);
    expect(p.familien.baustellenAdr.behalten).toEqual(["Ludwigshafen Hbf"]);
    // …et dans la MÊME réécriture de app:stammdaten, jamais une clef à part.
    expect(p.neu[STAMMDATEN_KEY].baustellenAdr).toEqual({ "Ludwigshafen Hbf": "Bahnhofstr. 1" });
    expect(Object.keys(p.neu)).not.toContain("app:stammdaten.baustellenAdr");
  });

  it("l'accès de campagne part, le compte RÉEL de le propriétaire reste", () => {
    const p = plane();
    expect(p.familien.dispoprofiles.entfernt).toEqual(["p-rolle-lohn@josan-test.invalid"]);
    expect(p.familien.dispoprofiles.behalten).toEqual(["wilfried_r@yahoo.fr"]);
    expect(p.neu[DISPOPROFILES_KEY]).toEqual({ "wilfried_r@yahoo.fr": { drole: "master" } });
  });

  it("la marque d'un ACCÈS est le domaine `.invalid`, pas un préfixe de nom", () => {
    for (const m of ["p-rolle-master@josan-test.invalid", "P-ROLLE-LOHN@JOSAN-TEST.INVALID"])
      expect(istZugangZeuge(m), m).toBe(true);
    // Une personne réelle dont l'adresse commence par « p- » ne part JAMAIS :
    // `istZeuge` dirait oui, `istZugangZeuge` dit non — et c'est lui qui juge
    // cette famille-là.
    expect(istZeuge("p-dupont@josan-gmbh.de")).toBe(true);
    expect(istZugangZeuge("p-dupont@josan-gmbh.de")).toBe(false);
    expect(istZugangZeuge("wilfried_r@yahoo.fr")).toBe(false);
    // …et une adresse qui NOMME josan-test sans être du domaine reste aussi.
    expect(istZugangZeuge("kontakt@josan-test.invalid.de")).toBe(false);
    expect(markeVon("dispoprofiles")).toBe(istZugangZeuge);
    expect(markeVon("mitarbeiter")).toBe(istZeuge);
  });

  it("un e-mail RÉEL nommé par erreur dans la liste est REFUSÉ, et le geste s'arrête", () => {
    const w = welt();
    const p = bereinige(w, { zeugen: { ...ZEUGEN, dispoprofiles: ["wilfried_r@yahoo.fr"] },
      erwartet: ERW_BANC });
    expect(p.familien.dispoprofiles.entfernt).toEqual([]);
    expect(p.familien.dispoprofiles.verweigert.map((v) => v.name)).toEqual(["wilfried_r@yahoo.fr"]);
    expect(p.abweichungen.join(" ")).toMatch(/ne porte PAS la marque/);
    expect(p.neu[DISPOPROFILES_KEY]).toBeUndefined();
  });

  it("un accès de campagne HORS liste nommée reste, et il est signalé", () => {
    const w = welt();
    w.dispoprofiles["p-rolle-inconnu@josan-test.invalid"] = { drole: "x" };
    const p = bereinige(w, { zeugen: ZEUGEN_BANC, erwartet: { ...ERW_BANC, dispoprofiles: 2 } });
    expect(p.familien.dispoprofiles.entfernt).toEqual(["p-rolle-lohn@josan-test.invalid"]);
    expect(p.familien.dispoprofiles.markiertOhneListe).toEqual(["p-rolle-inconnu@josan-test.invalid"]);
    expect(p.abweichungen).toEqual([]);
  });

  it("les sept accès de la liste sont ceux LUS en production, et tous du domaine de campagne", () => {
    expect(ZEUGEN.dispoprofiles).toHaveLength(7);
    for (const m of ZEUGEN.dispoprofiles) expect(istZugangZeuge(m), m).toBe(true);
    expect(ZEUGEN.baustellenAdr).toEqual(["T12-C"]);
    expect(ERWARTET.baustellenAdr).toBe(0);
    expect(ERWARTET.dispoprofiles).toBe(8);
  });
});

// ============================================================
describe("③ ce qui pointe vers un témoin part avec lui — et rien d'autre", () => {
  it("le TAUX du témoin part, les barèmes de la maison et le taux du réel restent", () => {
    const p = plane();
    const ls = p.neu[LOHNSAETZE_KEY];
    expect(Object.keys(ls.loehne)).toEqual([MA_ECHT]);
    expect(ls.loehne[MA_ECHT]).toEqual({ std: "21,50" });
    expect(ls.zuschlaege).toEqual({ nacht: "25" });          // l'argent des 67
    expect(ls.funktionsZusaetze).toEqual({ "150 SA": "2,00" });
    expect(p.waisen[LOHNSAETZE_KEY]).toEqual({ loehne: 1 });
  });

  it("les pièces du témoin partent de state:verwaltung ET de state:personalakte", () => {
    const p = plane();
    const vw = p.neu[VERWALTUNG_KEY];
    expect(vw.maDokumente.map((d) => d.id)).toEqual([DOK_ECHT]);
    expect(Object.keys(vw.maFunktionen)).toEqual([MA_ECHT]);
    expect(Object.keys(vw.urlaubKonto)).toEqual([MA_ECHT]);
    expect(vw.psaArtikel).toHaveLength(1);                   // le catalogue reste
    const pa = p.neu[PERSONALAKTE_KEY];
    expect(Object.keys(pa.dokumente)).toEqual([DOK_ECHT]);   // la part sensible suit sa pièce
    expect(pa.medizinischZugriffe.map((z) => z.maId)).toEqual([MA_ECHT]);
  });

  it("les Nachweise du témoin partent de state:qualis", () => {
    const p = plane();
    expect(p.neu[QUALIS_KEY].map((q) => q.id)).toEqual(["q2"]);
  });

  it("les références mortes du Fuhrpark et du Lager partent", () => {
    const p = plane();
    const fp = p.neu[FUHRPARK_KEY];
    expect(fp.versicherungen.map((v) => v.id)).toEqual(["v2"]);   // celle du témoin part
    expect(fp.zuordnungen).toEqual([]);                           // pointait le MA témoin
    expect(fp.einstellungen).toEqual({ verbrauch: 9 });            // le réglage reste
    const mat = p.neu[MATERIAL_KEY];
    expect(mat.bewegungen.map((b) => b.id)).toEqual(["b2"]);
    expect(mat.qrEinzelKategorien).toEqual({ PSA: true });
  });

  it("aucune clef n'est vidée : tous les autres champs ressortent intacts", () => {
    const p = plane();
    const sd = p.neu[STAMMDATEN_KEY];
    expect(sd.funktionen).toEqual(["150 SA", "Bahnerder"]);
    expect(sd.pausenregel).toEqual({ ab6h: 30 });
    expect(sd.zielStunden).toBe(40);
    expect(p.neu[UNTERKUNFT_KEY].unterkuenfte).toEqual([]);
    // Et l'objet lu n'est pas muté : `bereinige` est pure.
    const w = welt();
    const avant = JSON.stringify(w);
    bereinige(w, { zeugen: ZEUGEN_BANC, erwartet: ERW_BANC });
    expect(JSON.stringify(w)).toBe(avant);
  });

  it("sans aucun témoin, RIEN n'est réécrit", () => {
    const w = welt();
    w.stammdaten.mitarbeiter = [{ id: MA_ECHT, name: "Alain Pierre Nguemnang" }];
    w.fuhrpark.fahrzeuge = [{ id: FZ_ECHT, name: "Sprinter Nord", kennzeichen: "LU-JO-101" }];
    w.fuhrpark.versicherungen = [{ id: "v2", fahrzeugId: FZ_ECHT }];
    w.fuhrpark.zuordnungen = [];
    w.material.inventar = [{ id: ART_ECHT, name: "Warnweste" }];
    w.material.bewegungen = [{ id: "b2", artikelId: ART_ECHT }];
    w.unterkunft.unterkuenfte = [];
    w.verwaltung.dokumentTypen = [{ id: "t-echt", name: "Bahnarzt-Untersuchung" }];
    w.verwaltung.maDokumente = [{ id: DOK_ECHT, maId: MA_ECHT, typId: "t-echt" }];
    w.verwaltung.maFunktionen = { [MA_ECHT]: ["150 SA"] };
    w.verwaltung.urlaubKonto = { [MA_ECHT]: { anspruch: 25 } };
    w.lohnsaetze.loehne = { [MA_ECHT]: { std: "21,50" } };
    w.personalakte.dokumente = { [DOK_ECHT]: { fname: "echt.pdf" } };
    w.personalakte.medizinischZugriffe = [{ maId: MA_ECHT }];
    w.qualis = [{ id: "q2", maId: MA_ECHT }];
    w.stammdaten.baustellenAdr = { "Ludwigshafen Hbf": "Bahnhofstr. 1" };
    w.dispoprofiles = { "wilfried_r@yahoo.fr": { drole: "master" } };
    const p = bereinige(w, { zeugen: ZEUGEN_BANC, erwartet: ERW_BANC });
    expect(p.neu).toEqual({});
    expect(p.waisen).toEqual({});
    expect(p.abweichungen).toEqual([]);
  });

  it("un état VIDE ou illisible ne casse rien et ne retire rien", () => {
    for (const z of [{}, { stammdaten: null, fuhrpark: "kaputt", qualis: 7 }]) {
      const p = bereinige(z, { erwartet: {} });
      expect(p.neu).toEqual({});
      expect(p.familien.mitarbeiter.entfernt).toEqual([]);
    }
  });
});

// ============================================================
describe("④ les comptes de le propriétaire sont une CONDITION d'écriture", () => {
  it("la liste nommée et les nombres attendus sont ceux du 04.09.2026", () => {
    // 04.09 23 h : 67 → 66 (deux fiches « Neuer Mitarbeiter » vides supprimees a la main par le propriétaire, 77 → 75, moins 9 temoins)
    // 04.09 23 h 05 : les deux carnets entrent dans la liste nommée (« oui, les deux doivent partir »).
    // 05.09 : les 9 témoins de mesure RESTENT (décision de le propriétaire) — 66 + 9 = 75,
    // ZEUGEN.mitarbeiter est vide, MESSZEUGEN les nomme, et chacun porte la marque.
    expect(ERWARTET).toEqual({ mitarbeiter: 75, kunden: 8, fahrzeuge: 44, material: 24,
      dokumenttypen: 6, unterkuenfte: 0, baustellenAdr: 0, dispoprofiles: 8 });
    expect(ZEUGEN.mitarbeiter).toEqual([]);
    expect(MESSZEUGEN).toHaveLength(9);
    for (const n of MESSZEUGEN) expect(istZeuge(n), n).toBe(true);
    expect(MESSZEUGEN).toContain("P-R01-VOLLZEIT");
    expect(MESSZEUGEN).toContain("T4-MA-STORNO");
    expect(ZEUGEN.fahrzeuge).toHaveLength(4);
    expect(ZEUGEN.material).toHaveLength(3);
    expect(ZEUGEN.unterkuenfte).toHaveLength(5);
    expect(ZEUGEN.dokumenttypen).toHaveLength(1);
    expect(ZEUGEN.kunden).toEqual([]);
    // Tout nom de la liste porte la marque DE SA FAMILLE — sinon l'outil se
    // refuserait à lui-même, et le geste serait mort-né.
    for (const [familie, liste] of Object.entries(ZEUGEN))
      for (const n of liste) expect(markeVon(familie)(n), `${familie} · ${n}`).toBe(true);
    expect(FAMILIEN.map(([f]) => f).sort()).toEqual(Object.keys(ERWARTET).sort());
  });

  it("un seul écart (66 au lieu de 67) suffit à nommer la divergence", () => {
    const w = welt();
    const p = bereinige(w, { zeugen: ZEUGEN_BANC, erwartet: { ...ERW_BANC, mitarbeiter: 2 } });
    expect(p.abweichungen).toHaveLength(1);
    expect(p.abweichungen[0]).toMatch(/mitarbeiter : 1 apres le geste, 2 attendu \(ecart -1\)/);
  });

  it("le geste vise bien les huit familles, dans l'ordre du bilan", () => {
    expect(FAMILIEN.map(([f]) => f)).toEqual(
      ["mitarbeiter", "kunden", "fahrzeuge", "material", "dokumenttypen", "unterkuenfte",
        "baustellenAdr", "dispoprofiles"]);
  });
});

// ============================================================
//  ⑥ LE BALAYAGE COMPLET (`--alles`), 04.09.2026 23 h 25.
//  Le renversement : on ne cherche plus ce qui porte la marque d'un test, on
//  demande à CHAQUE clef « as-tu le droit de rester ? ». Ce qui n'a pas de
//  réponse écrite ARRÊTE le geste — c'est la seule garde qui compte ici,
//  puisque le mode touche la base entière.
// ============================================================
describe("⑥ --alles : la maison reste, tout le reste est vidé, l'inconnu bloque", () => {
  const zeile = (key, wert) => ({ key, wert, laenge: JSON.stringify(wert || null).length });

  it("le verdict d'une clef : réglage GARDÉ, saisie VIDÉE, inconnue À TRANCHER", () => {
    for (const k of ["app:ui", "state:conf", "state:lohnkonfig", "state:bareme",
      "state:unterkunft_regeln", "backup:werksreset:latest", "geo:mainz",
      "route:49.1,8.1_49.2,8.2"])
      expect(keyVerdikt(k).verdikt, k).toBe(GARDEN);
    for (const k of ["state:msgs", "state:eventlog", "state:personalakte", "state:qualis",
      "state:unterkunft", "state:datencenter", "state:fileindex", "plan:index",
      "plan:week:29.06-05.07.26", "file:abc", "chat:konv:x", "demo:state:msgs",
      "state:ft_s144_sonde"])
      expect(keyVerdikt(k).verdikt, k).toBe(LEEREN);
    for (const k of [STAMMDATEN_KEY, FUHRPARK_KEY, VERWALTUNG_KEY, DISPOPROFILES_KEY])
      expect(keyVerdikt(k).verdikt, k).toBe(HAUS);
    expect(keyVerdikt("state:etwas-das-niemand-kennt").verdikt).toBe(OFFEN);
  });

  it("la vignette d'un des 66 reste ; celle d'un partant est vidée", () => {
    const fotoIds = new Set([MA_ECHT]);
    expect(keyVerdikt("foto:" + MA_ECHT, { fotoIds }).verdikt).toBe(GARDEN);
    expect(keyVerdikt("foto:" + MA_ZEUGE, { fotoIds }).verdikt).toBe(LEEREN);
    // L'accès de campagne retiré laisse sa vignette `foto:d:<e-mail>` : elle
    // n'a plus de porteur, elle est vidée comme les autres.
    expect(keyVerdikt("foto:d:p-rolle-lohn@josan-test.invalid", { fotoIds }).verdikt).toBe(LEEREN);
  });

  it("la forme vide suit la maison quand elle en a écrit une, la forme LUE sinon", () => {
    expect(leerWert("state:anschlaege", { items: [{ a: 1 }] })).toEqual({ items: [] });
    expect(leerWert("state:koordination", {})).toEqual({ todos: [], ziele: [], berichte: [] });
    expect(leerWert("state:msgs", [1, 2, 3])).toEqual([]);
    expect(leerWert("state:hinweise", { a: 1 })).toEqual({});
    // Un blob : `null`, le geste même de werksReset §2bis.
    expect(leerWert("file:abc", "data:...")).toBeNull();
  });

  it("les 66 / 44 / 24 et les réglages ressortent INTACTS, tout le reste est vide", () => {
    const w = welt();
    const p = plane(w);
    const sweep = allesPlan({ plan: p, zustand: w, schluessel: [
      zeile(STAMMDATEN_KEY, w.stammdaten), zeile(LOHNSAETZE_KEY, w.lohnsaetze),
      zeile(FUHRPARK_KEY, w.fuhrpark), zeile(MATERIAL_KEY, w.material),
      zeile(VERWALTUNG_KEY, w.verwaltung), zeile(DISPOPROFILES_KEY, w.dispoprofiles),
      zeile(UNTERKUNFT_KEY, w.unterkunft), zeile(PERSONALAKTE_KEY, w.personalakte),
      zeile(QUALIS_KEY, w.qualis), zeile("state:msgs", [{ a: 1 }]),
      zeile("app:ui", { theme: "dunkel" }), zeile("state:lohnkonfig", { x: 1 }),
    ] });
    expect(sweep.offen).toEqual([]);

    // LA MAISON — chaque chiffre de le propriétaire, à sa place.
    const sd = sweep.neu[STAMMDATEN_KEY];
    expect(sd.mitarbeiter.map((m) => m.name)).toEqual(["Alain Pierre Nguemnang"]);
    expect(sd.funktionen).toEqual(["150 SA", "Bahnerder"]);
    expect(sd.pausenregel).toEqual({ ab6h: 30 });
    expect(sd.zielStunden).toBe(40);
    expect(sd.kunden).toEqual([]);            // vidés sur ordre du 23 h 25
    expect(sd.baustellenAdr).toEqual({});
    expect(sweep.neu[FUHRPARK_KEY].fahrzeuge.map((f) => f.name)).toEqual(["Sprinter Nord"]);
    expect(sweep.neu[FUHRPARK_KEY].einstellungen).toEqual({ verbrauch: 9 });
    expect(sweep.neu[FUHRPARK_KEY].versicherungen).toEqual([]);
    expect(sweep.neu[FUHRPARK_KEY].zuordnungen).toEqual([]);
    expect(sweep.neu[MATERIAL_KEY].inventar.map((a) => a.name)).toEqual(["Warnweste"]);
    expect(sweep.neu[MATERIAL_KEY].qrEinzelKategorien).toEqual({ PSA: true });
    expect(sweep.neu[MATERIAL_KEY].bewegungen).toEqual([]);
    const vw = sweep.neu[VERWALTUNG_KEY];
    expect(vw.dokumentTypen.map((t) => t.name)).toEqual(["Bahnarzt-Untersuchung"]);
    expect(vw.maFunktionen).toEqual({ [MA_ECHT]: ["150 SA"] });   // propriété des 66
    expect(vw.psaArtikel).toHaveLength(1);                        // le catalogue
    expect(vw.maDokumente).toEqual([]);
    expect(vw.urlaubKonto).toEqual({});                           // écart assumé (Q46)
    const ls = sweep.neu[LOHNSAETZE_KEY];
    expect(Object.keys(ls.loehne)).toEqual([MA_ECHT]);
    expect(ls.zuschlaege).toEqual({ nacht: "25" });

    // LE RESTE — vidé, jamais supprimé.
    expect(sweep.neu[PERSONALAKTE_KEY]).toEqual({ dokumente: {}, medizinischZugriffe: [] });
    expect(sweep.neu[QUALIS_KEY]).toEqual([]);
    expect(sweep.neu[UNTERKUNFT_KEY]).toEqual({ unterkuenfte: [] });
    expect(sweep.neu["state:msgs"]).toEqual([]);
    // LES RÉGLAGES — pas même réécrits : on ne touche pas ce qu'on garde.
    expect(sweep.neu["app:ui"]).toBeUndefined();
    expect(sweep.neu["state:lohnkonfig"]).toBeUndefined();
  });

  // 05.09 — LES TÉMOINS DE MESURE RESTENT, JUSQUE DANS LES CLEFS VIDÉES.
  it("la tranche d'un témoin de mesure survit au balayage ; le reste est vidé", () => {
    const w = welt();
    const MZ = "ma-mess-1";
    w.stammdaten.mitarbeiter.push({ id: MZ, name: "P-R01-GERING36" });   // un MESSZEUGE, hors ZEUGEN_BANC
    w.lohnsaetze.loehne[MZ] = { std: "16,50" };
    const p = plane(w, { erwartet: { ...ERW_BANC, mitarbeiter: 2 } });
    expect(p.familien.mitarbeiter.behalten.map((m) => m.name)).toEqual(["Alain Pierre Nguemnang", "P-R01-GERING36"]);
    const sweep = allesPlan({ plan: p, zustand: w, schluessel: [
      zeile(STAMMDATEN_KEY, w.stammdaten), zeile(LOHNSAETZE_KEY, w.lohnsaetze),
      zeile("state:msgs", [{ id: "m1", an: MZ, text: "témoin" }, { id: "m2", an: MA_ECHT, text: "réel" }]),
      zeile("state:ist", { "2026-08-03": { [MZ]: 8, [MA_ECHT]: 8 }, "2026-08-04": { [MA_ECHT]: 8 } }),
      zeile("plan:week:03.08-09.08.26", { kaesten: [{ id: "k1", einsaetze: [{ ma: MZ }, { ma: MA_ECHT }] }, { id: "k2", einsaetze: [{ ma: MA_ECHT }] }] }),
      zeile("state:hinweise", { a: 1 }),
      zeile("file:blob-1", "data:..."),
    ] });
    expect(sweep.offen).toEqual([]);
    // Le mois de paie, les Ist-Zeiten, le plan : SEULE la part du témoin reste.
    expect(sweep.neu["state:msgs"]).toEqual([{ id: "m1", an: MZ, text: "témoin" }]);
    expect(sweep.neu["state:ist"]).toEqual({ "2026-08-03": { [MZ]: 8 } });
    expect(sweep.neu["plan:week:03.08-09.08.26"]).toEqual({ kaesten: [{ id: "k1", einsaetze: [{ ma: MZ }] }] });
    // Ce qui ne le nomme pas est vidé comme avant ; un blob n'est jamais découpé.
    expect(sweep.neu["state:hinweise"]).toEqual({});
    expect(sweep.neu["file:blob-1"]).toBeNull();
    // Son taux reste dans la clef mixte, avec celui du réel.
    expect(Object.keys(sweep.neu[LOHNSAETZE_KEY] ? sweep.neu[LOHNSAETZE_KEY].loehne : w.lohnsaetze.loehne).sort()).toEqual([MA_ECHT, MZ].sort());
    // Sans témoin de mesure dans la maison, le marqueur est nul et rien ne change.
    expect(messzeugenMarker([{ id: "x", name: "Quelqu'un" }])).toBeNull();
  });

  it("tiefeScheibe et fusion : la coupe garde ce qui nomme, la fusion n'écrase rien", () => {
    const marker = messzeugenMarker([{ id: "abc1234", name: "P-R01-GERING36" }]);
    expect(tiefeScheibe([{ id: 1, wer: "abc1234" }, { id: 2, wer: "zzz" }, "P-R01-GERING36", "autre"], marker))
      .toEqual([{ id: 1, wer: "abc1234" }, "P-R01-GERING36"]);
    expect(tiefeScheibe({ a: { wer: "zzz" }, b: { wer: "abc1234", n: 3 }, c: 5 }, marker)).toEqual({ b: { wer: "abc1234", n: 3 }, c: 5 });
    expect(tiefeScheibe({ a: { wer: "zzz" } }, marker)).toBeUndefined();
    expect(fusion([{ id: 1, v: "alt" }], [{ id: 1, v: "neu" }, { id: 2 }])).toEqual([{ id: 1, v: "alt" }, { id: 2 }]);
    expect(fusion({ x: 1, l: [1], o: { a: 1 } }, { x: 2, y: 3, l: [2], o: { b: 2 } })).toEqual({ x: 1, y: 3, l: [1, 2], o: { a: 1, b: 2 } });
    expect(fusion([], undefined)).toEqual([]);
  });

  it("une clef que la table ne connaît pas ARRÊTE le geste", () => {
    const w = welt();
    const sweep = allesPlan({ plan: plane(w), zustand: w,
      schluessel: [zeile("state:une-clef-jamais-vue", { a: 1 })] });
    expect(sweep.offen).toEqual(["state:une-clef-jamais-vue"]);
    expect(sweep.abweichungen).toHaveLength(1);
    expect(sweep.abweichungen[0]).toMatch(/refuse d'ecrire/);
  });

  it("un CHAMP inconnu d'une clef mixte arrête le geste aussi", () => {
    const w = welt();
    w.stammdaten.einNeuesFeld = [{ x: 1 }];
    const sweep = allesPlan({ plan: plane(w), zustand: w,
      schluessel: [zeile(STAMMDATEN_KEY, w.stammdaten)] });
    expect(sweep.offen).toEqual([`${STAMMDATEN_KEY}.einNeuesFeld`]);
  });

  it("`--alles` est un drapeau de LECTURE, comme le reste", () => {
    expect(drapeauLesen(["node", "x.mjs", "--alles"])).toEqual({ anwenden: false, alles: true });
    expect(drapeauLesen(["node", "x.mjs"])).toEqual({ anwenden: false, alles: false });
    expect(drapeauLesen(["node", "x.mjs", "--alles", "--anwenden"])).toEqual({ anwenden: true, alles: true });
    // `allesPlan` est PURE comme `bereinige` : aucune I/O n'y entre.
    const i = QUELLE.indexOf("export function allesPlan(");
    const corps = QUELLE.slice(i, QUELLE.indexOf("\n}", i));
    for (const interdit of ["fetch(", "sql(", "execFileSync", "readFileSync", "console."])
      expect(corps.includes(interdit), interdit).toBe(false);
  });
});

// ============================================================
describe("⑤ --pruefen n'écrit RIEN — la serrure, puis la source", () => {
  it("le défaut est la lecture seule, et la serrure jette si on la force", () => {
    expect(drapeauLesen(["node", "x.mjs"])).toEqual({ anwenden: false, alles: false });
    expect(drapeauLesen(["node", "x.mjs", "--pruefen"])).toEqual({ anwenden: false, alles: false });
    expect(drapeauLesen(["node", "x.mjs", "--anwenden"])).toEqual({ anwenden: true, alles: false });
    expect(() => drapeauLesen(["node", "x.mjs", "--force"])).toThrow(/drapeau inconnu/);
    // À l'import — donc pour tout ce banc — la serrure est FERMÉE.
    expect(schreibenSteht()).toBe(false);
    expect(() => schreibSperrePruefen()).toThrow(/lecture seule/);
  });

  it("la source n'ouvre la serrure QUE sur --anwenden, et une seule fois", () => {
    expect(QUELLE).toMatch(/^let schreibenErlaubt = false;$/m);
    const ouvertures = QUELLE.match(/schreibenErlaubt\s*=\s*true/g) || [];
    expect(ouvertures).toHaveLength(1);
    expect(QUELLE).toMatch(/if \(anwenden\) schreibenErlaubt = true;/);
  });

  it("aucun verbe d'écriture SQL ne vit hors des deux portes verrouillées", () => {
    // Les deux portes, et elles seules, portent un verbe d'écriture ; chacune
    // interroge la serrure en PREMIÈRE instruction.
    for (const porte of ["schluesselSchreiben", "schluesselAnlegen"]) {
      const m = new RegExp(`async function ${porte}\\([^)]*\\) \\{\\s*schreibSperrePruefen\\(\\);`).exec(QUELLE);
      expect(m, porte).not.toBeNull();
    }
    // Le corps de chaque porte : du `{` de la fonction au premier `\n}` seul.
    const koerper = (nom) => {
      const i = QUELLE.indexOf(`async function ${nom}(`);
      const j = QUELLE.indexOf("\n}", i);
      return QUELLE.slice(i, j);
    };
    const portenText = koerper("schluesselSchreiben") + koerper("schluesselAnlegen");
    // On ne lit QUE le code : les commentaires (`//` et `/* */`) racontent
    // l'histoire du fichier et parlent forcément d'écriture.
    const code = QUELLE.replace(/\/\*[\s\S]*?\*\//g, "").split("\n")
      .filter((l) => !/^\s*(\/\/|\*)/.test(l)).join("\n");
    for (const verbe of [/update\s+\$\{APP_STATE\}/i, /insert\s+into\s+\$\{APP_STATE\}/i, /delete\s+from/i]) {
      const dehors = code.split("\n").filter((l) => verbe.test(l) && !portenText.includes(l.trim()));
      expect(dehors, String(verbe)).toEqual([]);
    }
    // …et jamais un `drop`/`truncate` : cet outil ne supprime aucune clef.
    expect(code).not.toMatch(/\b(drop\s+table|truncate|delete\s+from\s+\$\{APP_STATE\})/i);
  });

  it("`bereinige` est PURE : aucune I/O n'y entre", () => {
    // Le corps de la fonction, du `export function bereinige` au `\n}` seul.
    const i = QUELLE.indexOf("export function bereinige(");
    const corps = QUELLE.slice(i, QUELLE.indexOf("\n}", i));
    for (const interdit of ["fetch(", "sql(", "execFileSync", "readFileSync", "console."])
      expect(corps.includes(interdit), interdit).toBe(false);
  });
});

// ============================================================
describe("les petites règles du geste", () => {
  it("la sauvegarde porte le préfixe de la maison, la clef et l'horodatage", () => {
    const t = new Date("2026-09-05T01:02:03.456Z");
    expect(backupName(STAMMDATEN_KEY, t)).toBe(`${BACKUP_PRAEFIX}:app:stammdaten:2026-09-05T01-02-03-456Z`);
    expect(BACKUP_PRAEFIX.startsWith("backup:")).toBe(true);  // même canal que WERKSRESET_BACKUP_KEY
  });

  it("la trace a la forme exacte de logEreignis", () => {
    const e = verlaufEintrag({ aktion: "reset_september_angewandt", ref: STAMMDATEN_KEY,
      details: { a: 1 }, vorher: "77", nachher: "67", jetzt: new Date("2026-09-05T00:00:00Z") });
    expect(e).toMatchObject({ domaene: "system", aktion: "reset_september_angewandt",
      akteur: "System", rolle: "V10 · reset-september", vorher: "77", nachher: "67",
      ref: STAMMDATEN_KEY, demo: false, ts: "2026-09-05T00:00:00.000Z" });
    expect(typeof e.id).toBe("string");
  });

  it("le journal garde sa fenêtre vive de 500 et ne jette rien en douce", () => {
    const log = Array.from({ length: 500 }, (_, i) => ({ id: i }));
    const { neu, ueberlauf } = eventlogAnhaengen(log, { id: "neuf" });
    expect(neu).toHaveLength(500);
    expect(neu[499]).toEqual({ id: "neuf" });
    expect(ueberlauf).toEqual([{ id: 0 }]);
  });

  it("une apostrophe ne casse jamais une requête", () => {
    expect(sqlText("l'Unterkunft")).toBe("'l''Unterkunft'");
    expect(sqlText(null)).toBe("''");
  });

  it("zustandBauen lit chaque clef par son nom, et rend null pour l'absente", () => {
    const z = zustandBauen({ [STAMMDATEN_KEY]: { value: '{"mitarbeiter":[]}', version: 3 } });
    expect(z.stammdaten).toEqual({ mitarbeiter: [] });
    expect(z.fuhrpark).toBeNull();
    expect(z.qualis).toBeNull();
  });
});
