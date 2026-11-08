// ============================================================
//  30.09.2026 · PHASE E, MISSION E2 — LE TAUX HORAIRE A UNE DATE D'EFFET.
//
//  CE QUE CE BANC PROUVE, et rien d'autre (Wortlaut 219, update 10 du
//  concept ; clause 232 pour les deux portes) :
//
//   UNIT ① une maison SANS version datée paie exactement ce qu'elle payait
//         hier — `loehneAm` rend `sd.loehne` LUI-MÊME, la même référence.
//         C'est la garantie que ce module n'a aucun effet tant que personne
//         n'a posé une version (même promesse que `zuschlagAusserKraftAm`
//         le 05.09 : « à cet instant, pas un seul centime »).
//   UNIT ② une version datée vaut À PARTIR de son jour, jamais avant : le
//         mois d'avant garde son taux, le mois d'après prend le neuf.
//   UNIT ③ deux versions du même nombre ne s'ajoutent pas : la plus récente
//         EN VIGUEUR gagne (la leçon de la décision 3 sur les Zuschläge).
//   UNIT ④ un refus dit POURQUOI, et une version illisible n'entre pas dans
//         le barème (`normKondition` rend `null`, jamais un objet à moitié).
//   UNIT ⑤ `null ≠ []` : « unbekannt » (rien n'a été lu) et « leer » (lu,
//         aucune version) sont deux états, et `satzAm` nomme « kein_satz »
//         au lieu de rendre un zéro muet.
//
//   KETTE ⑥ la porte `konditionenSetzen` : sans droit elle refuse en disant
//         pourquoi ; avec droit elle pose la version, écrit sa ligne de
//         Verlauf et sonne la cloche.
//   KETTE ⑦ UN MOIS CLOS REFUSE. Une date d'effet posée dans un mois déjà
//         photographié est rejetée, en nommant la sortie.
//   KETTE ⑧ le chemin de retour : `konditionenZuruecknehmen` exige un motif,
//         et la version reprise cesse de payer sans disparaître du magasin.
//   KETTE ⑨ le bout du fil : `berechneLohnMonat` rendu au barème de SA date
//         paie septembre au taux de septembre et octobre au taux d'octobre,
//         dans le même tirage.
//
//  MONDE INVENTÉ, aucune donnée personnelle : un seul homme, « P-E2-MA »,
//  un seul code de fonction, deux mois.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// On ne simule QUE l'E/S : le magasin. La règle du taux daté, la clôture du
// mois, le journal et la cloche restent vrais.
const MEM = new Map();
vi.mock("../../../lib/storage.js", () => ({
  DEMO: false,
  istTeamModus: () => false,   // 26.10.2026 W2 P15 : le Verlauf (verlaufTabelle) demande au magasin s'il est en équipe
  sGet: async (k, d) => (MEM.has(k) ? MEM.get(k) : d),
  sSet: async (k, v) => { MEM.set(k, v); return v; },
  seriellesRepository: (_key, roh) => roh,
  sSeriell: async (_k, fn) => fn(),
  dualSchreiben: () => false,
  // 31.10.2026 (FEHLER 130) : lib/verlauf.js meldet beim Import die eventlog-Tür am KERN an
  // (U1 c52, zeilenTuerSetzen). Ohne sie im Mock fällt die Datei beim Import (« no tests »).
  zeilenTuerSetzen: () => {},
}));

// « Un timeout du premier essai, c'est l'atelier » : la clôture charge le
// livre du mois de chaque Abteilung. On paie ce chargement AVANT la montre.
await import("../../dokumentation/repository.js");

const {
  KONDITION_ARTEN, konditionFehler, normKondition, konditionSchluessel,
  konditionAm, konditionHistorie, konditionenBefund, konditionenNorm,
  loehneAm, sdAm, satzAm, konditionMonat, tagDavor,
} = await import("../konditionen.js");
const { lohnRepository, LOHN_KONDITIONEN_KEY } = await import("../repository.js");
const { abschlussRepository } = await import("../../abschluss/repository.js");
const { berechneLohnMonat } = await import("../logic.js");
const { rateFor } = await import("../../../lib/lohn.js");
const { verlaufListe } = await import("../../../lib/verlauf.js");

const MA = { id: "e2-ma", name: "P-E2-MA", vertrag: "vollzeit_168" };
const SD = Object.freeze({
  mitarbeiter: [MA],
  loehne: { "e2-ma": { std: 15, zusaetze: {} } },
  funktionsZusaetze: {},
});
const FN = "100 SI";

/** Une Schicht de huit heures nettes, datée. Rien d'autre : c'est tout ce
 *  qu'il faut pour que l'euro du mois soit heures × taux, vérifiable de tête. */
const schicht = (datum, n = 1) => ({
  id: `e2-${datum}-${n}`, name: MA.name, funktion: FN, date: datum,
  von: "08:00", bis: "16:30", net: 480, status: "Erfolgreich",
});

const version = (extra) => ({
  mitarbeiterId: MA.id, art: "grundlohn", schluessel: "", wert: 15,
  gueltigAb: "2026-01-01", ...extra,
});

beforeEach(() => { MEM.clear(); });

// ============================================================
//  UNIT — la règle pure, sans magasin, sans écran, sans porte.
// ============================================================
describe("E2 UNIT ① — sans version datée, pas un centime ne bouge", () => {
  it("`loehneAm` rend le barème LUI-MÊME quand aucune version n'existe", () => {
    expect(loehneAm(SD, [], "2026-09-15")).toBe(SD.loehne);
    // `null` (rien n'a été lu) mène au même barème, par le même chemin.
    expect(loehneAm(SD, null, "2026-09-15")).toBe(SD.loehne);
    expect(sdAm(SD, [], "2026-09-15")).toBe(SD);
  });

  it("et le taux reste celui que `rateFor` rendait déjà", () => {
    const sdTag = sdAm(SD, [], "2026-09-15");
    expect(rateFor(sdTag, MA.id, FN)).toBe(15);
  });
});

describe("E2 UNIT ② — une version vaut À PARTIR de son jour, jamais avant", () => {
  const liste = [version({ id: "v1", wert: 15, gueltigAb: "2026-01-01" }),
    version({ id: "v2", wert: 16.5, gueltigAb: "2026-10-01" })];

  it("le 30.09 le taux est encore 15,00 €", () => {
    expect(loehneAm(SD, liste, "2026-09-30")[MA.id].std).toBe(15);
    expect(rateFor(sdAm(SD, liste, "2026-09-30"), MA.id, FN)).toBe(15);
  });

  it("le 01.10 il vaut 16,50 €", () => {
    expect(loehneAm(SD, liste, "2026-10-01")[MA.id].std).toBe(16.5);
    expect(rateFor(sdAm(SD, liste, "2026-10-01"), MA.id, FN)).toBe(16.5);
  });

  it("un MOIS est jugé à son PREMIER jour, comme partout dans la maison", () => {
    expect(loehneAm(SD, liste, "2026-09")[MA.id].std).toBe(15);
    expect(loehneAm(SD, liste, "2026-10")[MA.id].std).toBe(16.5);
  });

  it("le barème de base n'est jamais modifié : la couche est une COPIE", () => {
    loehneAm(SD, liste, "2026-10-01");
    expect(SD.loehne[MA.id].std, "l'original reste à 15,00 €").toBe(15);
  });
});

describe("E2 UNIT ③ — deux versions du même nombre ne s'ajoutent pas", () => {
  const liste = [version({ id: "a", wert: 15, gueltigAb: "2026-01-01" }),
    version({ id: "b", wert: 16, gueltigAb: "2026-06-01" }),
    version({ id: "c", wert: 17, gueltigAb: "2026-10-01" })];
  const schl = konditionSchluessel(liste[0]);

  it("la plus récente EN VIGUEUR gagne, les autres se taisent", () => {
    expect(konditionAm(liste, schl, "2026-05-31").wert).toBe(15);
    expect(konditionAm(liste, schl, "2026-06-01").wert).toBe(16);
    expect(konditionAm(liste, schl, "2026-12-31").wert).toBe(17);
    // Avant la première version : aucune ne vaut, et c'est `null`.
    expect(konditionAm(liste, schl, "2025-12-31")).toBeNull();
  });

  it("l'histoire dit jusqu'à quand chaque version a valu", () => {
    const h = konditionHistorie(liste, schl, "2026-09-15");
    expect(h.map((v) => v.wert)).toEqual([15, 16, 17]);
    expect(h[0].bis, "la veille de la suivante").toBe("2026-05-31");
    expect(h[1].bis).toBe("2026-09-30");
    expect(h[2].bis, "la dernière n'a pas de fin").toBeNull();
    expect(h.map((v) => v.stand)).toEqual(["abgeloest", "inKraft", "kuenftig"]);
  });

  it("`tagDavor` construit la veille en heure LOCALE, pas par une lecture ISO nue", () => {
    expect(tagDavor("2026-10-01")).toBe("2026-09-30");
    expect(tagDavor("2026-01-01")).toBe("2025-12-31");
    expect(tagDavor("pas une date")).toBeNull();
  });

  it("les trois arts vivent chacun dans sa série, sans se confondre", () => {
    const melange = [
      version({ id: "g", art: "grundlohn", wert: 15, gueltigAb: "2026-01-01" }),
      version({ id: "f", art: "fest", schluessel: FN, wert: 22, gueltigAb: "2026-01-01" }),
      version({ id: "z", art: "zusatz", schluessel: FN, wert: 3, gueltigAb: "2026-01-01" }),
    ];
    const L = loehneAm(SD, melange, "2026-06-01");
    expect(L[MA.id].std).toBe(15);
    // Un taux EXPLICITE par fonction DIT le total : `rateFor` lui donne la
    // priorité, et le Zusatz ne s'y ajoute pas.
    expect(rateFor({ ...SD, loehne: L }, MA.id, FN)).toBe(22);
    expect(L[MA.id].zusaetze["100"], "le Zusatz est clé par le CODE").toBe(3);
    // 01.10.2026 · DÉCISION 46 : le supplément GLOBAL d'un code est daté comme
    // le taux horaire. L'ensemble attendu s'écrit en entier — jamais « il n'y
    // en a que trois » —, et le quatrième nombre a son propre banc
    // (d-lohn-entscheidungen-43-46.test.js).
    expect(KONDITION_ARTEN).toEqual(["grundlohn", "fest", "zusatz", "zusatz_global"]);
  });
});

describe("E2 UNIT ④ — un refus dit pourquoi, et l'illisible n'entre pas", () => {
  const cas = [
    [{}, "Mitarbeiter ist Pflicht"],
    [{ mitarbeiterId: MA.id, art: "" }, "Art der Kondition ist Pflicht"],
    [{ mitarbeiterId: MA.id, art: "phantasie" }, "Diese Art von Kondition gibt es nicht"],
    [{ mitarbeiterId: MA.id, art: "fest", schluessel: "" }, "Funktion ist Pflicht"],
    [{ mitarbeiterId: MA.id, art: "grundlohn", wert: "" }, "Betrag ist Pflicht"],
    [{ mitarbeiterId: MA.id, art: "grundlohn", wert: "viel" }, "Betrag ist keine Zahl"],
    [{ mitarbeiterId: MA.id, art: "grundlohn", wert: -1 }, "Ein Stundensatz ist nie negativ"],
    [{ mitarbeiterId: MA.id, art: "grundlohn", wert: 15 }, "Gültig ab ist Pflicht"],
    [{ mitarbeiterId: MA.id, art: "grundlohn", wert: 15, gueltigAb: "2026-10" },
      "Gültig ab muss ein Tag sein (JJJJ-MM-TT)"],
  ];
  it.each(cas)("%o est refusée : %s", (roh, motif) => {
    expect(konditionFehler(roh)).toBe(motif);
    expect(normKondition(roh), "et rien de bancal n'entre dans le barème").toBeNull();
  });

  it("une version illisible ne paie personne, et le befund le compte", () => {
    const b = konditionenBefund([version({ id: "ok" }), { art: "grundlohn" }]);
    expect(b.n).toBe(1);
    expect(b.verworfen).toBe(1);
    expect(b.stand).toBe("gemessen");
  });

  it("une version acceptée est refusée une seconde fois si la date est illisible", () => {
    // `2026-13-45` n'est pas un jour : `gueltigAbVon` ne le lit pas.
    expect(konditionFehler(version({ gueltigAb: "2026-13-45" })))
      .toBe("Gültig ab muss ein Tag sein (JJJJ-MM-TT)");
  });
});

describe("E2 UNIT ⑤ — `null ≠ []`, et « kein Satz » est un état", () => {
  it("rien lu = « unbekannt », lu et vide = « leer »", () => {
    expect(konditionenBefund(null).stand).toBe("unbekannt");
    expect(konditionenBefund(null).liste).toBeNull();
    expect(konditionenBefund([]).stand).toBe("leer");
    expect(konditionenBefund([]).liste).toEqual([]);
    // Le lecteur qui PARCOURT reçoit un tableau dans les deux cas, et c'est
    // la seule porte du fichier qui les confond.
    expect(konditionenNorm(null)).toEqual([]);
  });

  it("un homme sans barème rend `satz: null`, jamais 0,00 €", () => {
    const s = satzAm({ mitarbeiter: [MA], loehne: {} }, [], MA.id, FN, "2026-09-15");
    expect(s.art).toBe("kein_satz");
    expect(s.satz).toBeNull();
    expect(s.quelle).toBe("kein_satz");
  });

  it("le taux dit D'OÙ il vient : des Stammdaten, ou d'une version datée", () => {
    const sans = satzAm(SD, [], MA.id, FN, "2026-09-15");
    expect(sans.quelle).toBe("stammdaten");
    expect(sans.satz).toBe(15);
    expect(sans.gueltigAb).toBe("");

    const avec = satzAm(SD, [version({ id: "v", wert: 16.5, gueltigAb: "2026-09-01" })],
      MA.id, FN, "2026-09-15");
    expect(avec.quelle).toBe("kondition");
    expect(avec.satz).toBe(16.5);
    expect(avec.gueltigAb).toBe("2026-09-01");
  });

  it("`konditionMonat` rend le mois que la porte compare au Monatsabschluss", () => {
    expect(konditionMonat("2026-10-01")).toBe("2026-10");
    expect(konditionMonat("n'importe quoi")).toBe("");
  });
});

// ============================================================
//  KETTE — la porte, le magasin, la clôture, le journal et la cloche.
// ============================================================
describe("E2 KETTE ⑥ — la porte pose la version, ou dit pourquoi elle refuse", () => {
  it("sans le droit des Lohnsätze, elle refuse EN NOMMANT la cause", async () => {
    await expect(lohnRepository.konditionenSetzen({
      kondition: version({ wert: 16.5, gueltigAb: "2026-10-01" }), drole: "mitarbeiter",
    })).rejects.toThrow(/Berechtigung/);
    expect(MEM.has(LOHN_KONDITIONEN_KEY), "et rien n'est écrit").toBe(false);
  });

  it("un brouillon incomplet est refusé par la MÊME phrase que l'écran", async () => {
    await expect(lohnRepository.konditionenSetzen({
      kondition: { mitarbeiterId: MA.id, art: "grundlohn", wert: 16.5 }, drole: "lohn",
    })).rejects.toThrow(/Gültig ab/);
  });

  it("avec le droit, elle écrit la version, la trace et la cloche", async () => {
    const rec = await lohnRepository.konditionenSetzen({
      kondition: version({ wert: 16.5, gueltigAb: "2026-10-01" }),
      akteur: "P-E2-LOHN", drole: "lohn",
    });
    expect(rec.wert).toBe(16.5);
    expect(rec.gueltigAb).toBe("2026-10-01");
    expect(rec.gesetztVon).toBe("P-E2-LOHN");

    const dans = await lohnRepository.konditionen();
    expect(dans).toHaveLength(1);

    const journal = await verlaufListe("lohn");
    const ligne = journal.find((z) => z.aktion === "lohn_kondition_gesetzt");
    expect(ligne, "la trace du n°158 existe").toBeTruthy();
    expect(ligne.nachher).toMatch(/16,50/);
    expect(ligne.details.gueltigAb).toBe("2026-10-01");
  });

  it("reposer la MÊME version au MÊME jour ne fabrique pas un second fait", async () => {
    const k = version({ wert: 16.5, gueltigAb: "2026-10-01" });
    await lohnRepository.konditionenSetzen({ kondition: k, drole: "lohn" });
    await lohnRepository.konditionenSetzen({ kondition: k, drole: "lohn" });
    expect(await lohnRepository.konditionen()).toHaveLength(1);
  });
});

describe("E2 KETTE ⑦ — un mois clos refuse la date d'effet", () => {
  it("poser un taux DANS un mois photographié est rejeté, la sortie nommée", async () => {
    await abschlussRepository.schliessen({
      monat: "2026-09", akteur: "P-E2-CHEF", rolle: "chefin",
      schnappschuss: { summe: { brutto: 2400 } },
    });
    await expect(lohnRepository.konditionenSetzen({
      kondition: version({ wert: 16.5, gueltigAb: "2026-09-15" }), drole: "lohn",
    })).rejects.toThrow(/2026-09/);
    expect(MEM.has(LOHN_KONDITIONEN_KEY), "rien n'est entré").toBe(false);
  });

  it("mais le mois SUIVANT reste ouvert au même geste", async () => {
    await abschlussRepository.schliessen({
      monat: "2026-09", akteur: "P-E2-CHEF", rolle: "chefin",
      schnappschuss: { summe: { brutto: 2400 } },
    });
    const rec = await lohnRepository.konditionenSetzen({
      kondition: version({ wert: 16.5, gueltigAb: "2026-10-01" }), drole: "lohn",
    });
    expect(rec.gueltigAb).toBe("2026-10-01");
  });
});

describe("E2 KETTE ⑧ — le chemin de retour, jamais sans motif", () => {
  const poser = () => lohnRepository.konditionenSetzen({
    kondition: version({ wert: 16.5, gueltigAb: "2026-10-01" }), drole: "lohn" });

  it("sans motif, la reprise est refusée", async () => {
    const rec = await poser();
    await expect(lohnRepository.konditionenZuruecknehmen({
      id: rec.id, grund: "   ", drole: "lohn" })).rejects.toThrow(/Grund/);
  });

  it("avec motif, la version cesse de payer SANS disparaître", async () => {
    const rec = await poser();
    const zurueck = await lohnRepository.konditionenZuruecknehmen({
      id: rec.id, grund: "Zahlendreher beim Eintippen", akteur: "P-E2-LOHN", drole: "lohn" });
    expect(zurueck.zurueckgenommen.grund).toBe("Zahlendreher beim Eintippen");

    const alle = await lohnRepository.konditionen();
    expect(alle, "le magasin garde la ligne, un journal ne s'efface pas").toHaveLength(1);
    // Et elle ne paie plus : le barème d'octobre revient à celui des Stammdaten.
    expect(loehneAm(SD, alle, "2026-10-15")).toBe(SD.loehne);

    const journal = await verlaufListe("lohn");
    const ligne = journal.find((z) => z.aktion === "lohn_kondition_zurueckgenommen");
    expect(ligne.grund).toBe("Zahlendreher beim Eintippen");
  });

  it("reprendre deux fois la même version est refusé, en le disant", async () => {
    const rec = await poser();
    await lohnRepository.konditionenZuruecknehmen({ id: rec.id, grund: "Tippfehler", drole: "lohn" });
    await expect(lohnRepository.konditionenZuruecknehmen({
      id: rec.id, grund: "Tippfehler", drole: "lohn" })).rejects.toThrow(/bereits/);
  });

  it("reprendre une version qui n'existe pas est refusé, en le disant", async () => {
    await expect(lohnRepository.konditionenZuruecknehmen({
      id: "fantôme", grund: "au hasard", drole: "lohn" })).rejects.toThrow(/gibt es nicht/);
  });
});

describe("E2 KETTE ⑨ — le bout du fil : chaque mois paie à SON taux", () => {
  it("septembre à 15,00 €, octobre à 16,50 €, dans le même tirage", async () => {
    await lohnRepository.konditionenSetzen({
      kondition: version({ wert: 16.5, gueltigAb: "2026-10-01" }), drole: "lohn" });
    const liste = await lohnRepository.konditionen();

    const sept = berechneLohnMonat({
      einsaetze: [schicht("2026-09-10")], sd: sdAm(SD, liste, "2026-09"),
      konfig: {}, monat: "2026-09" });
    const okt = berechneLohnMonat({
      einsaetze: [schicht("2026-10-08")], sd: sdAm(SD, liste, "2026-10"),
      konfig: {}, monat: "2026-10" });

    // 480 minutes = 8 h nettes. L'euro se vérifie de tête.
    expect(sept.rows[0].netMin).toBe(480);
    expect(sept.rows[0].grund).toBe(120);      // 8 × 15,00
    expect(okt.rows[0].netMin).toBe(480);
    expect(okt.rows[0].grund).toBe(132);       // 8 × 16,50
  });

  it("et le mois clos ne se recalcule plus : son barème est celui de sa date", async () => {
    await lohnRepository.konditionenSetzen({
      kondition: version({ wert: 16.5, gueltigAb: "2026-10-01" }), drole: "lohn" });
    const liste = await lohnRepository.konditionen();
    // La photographie de septembre a été prise à 120,00 € ; la relire au
    // barème de SA date rend 120,00 €, quel que soit le jour où on la relit.
    const relu = berechneLohnMonat({
      einsaetze: [schicht("2026-09-10")], sd: sdAm(SD, liste, "2026-09"),
      konfig: {}, monat: "2026-09" });
    expect(relu.summe.brutto).toBe(120);
  });
});
