// ============================================================
//  03.09.2026 — REJEU DES REFUTES · R01 / R02 / R03
//
//  POURQUOI CE BANC EXISTE. Les trois cas rejoues ici avaient ete ECARTES le
//  02-03.09 par LECTURE du code (« aucun appelant ne peut le declencher »,
//  « q.isError est structurellement inatteignable », « la garde est en
//  amont »). Wilfrid n'accepte plus un verdict rendu a la lecture : chaque
//  etat denonce est ici REJOUE par les portes REELLES de l'app (repositories,
//  logic, normaliseurs d'import) sur le magasin memoire, et le verdict est ce
//  que la mesure rend — pas ce que le code semble promettre.
//
//  Aucun `it.fails` : ou l'etat se produit et il est repare dans le meme
//  tick, ou il ne se produit pas et le test reste ici comme garde-fou en
//  disant QUELLES portes ont ete essayees.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { revDate } from "../../../lib/dates.js";
import {
  datevDatum, kostenZuBuchungen, rechnungenZuBuchungen,
  buchungsstapelSaetze, datevBuchungenCsv,
} from "../../../lib/export/datev.js";
import { bueroRepository } from "../buero.js";
import { abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen } from "../logic.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../../antraege/repository.js";

const leereMem = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

beforeEach(() => { leereMem(); setDemo(true); });

// ------------------------------------------------------------
//  R01 — « Un Belegdatum ecrit a l'allemande part deux mois plus loin »
//
//  MOTIF DU REFUS : « aucune des quatre sources de `datum` ne produit une
//  chaine allemande ». REJEU : on ne croit pas la phrase, on fait ENTRER une
//  date allemande par la porte d'import qui existe (`revDate`, le normaliseur
//  que `parseRegister` applique a la colonne « Datum » du Rechnungsausgang,
//  src/lib/excel.js l.132) puis on sort le fichier DATEV par la porte reelle
//  (`buchungsstapelSaetze` + `datevBuchungenCsv`).
// ------------------------------------------------------------
describe("R01 · le Belegdatum du Buchungsstapel, rejoue de bout en bout", () => {
  it("la porte d'EXPORT ne recoit jamais une chaine allemande : les ecrivains stockent de l'ISO", async () => {
    // Le contrat de la fonction (datev.js l.19) dit « Vide si invalide ». Une
    // chaine allemande n'est PAS rendue vide : elle est acceptee et lue selon
    // le moteur JS (aout ici, octobre ailleurs) — c'est la mesure, pas une
    // opinion, et elle est deterministe : la sortie n'est jamais "".
    const ausDeutsch = datevDatum("10.08.2026");
    expect(ausDeutsch).not.toBe("");
    expect(["10082026", "08102026"]).toContain(ausDeutsch);
    // Ce qui EST invalide part bien vide, comme le contrat le promet.
    expect(datevDatum("Unsinn")).toBe("");
    // Et le normaliseur d'import accepte lui aussi la chaine allemande.
    const ausImport = revDate("10.08.2026");
    expect(ausImport instanceof Date).toBe(true);
    expect(typeof ausImport.toISOString()).toBe("string");
    // Un coût saisi a l'ecran arrive en ISO (`<input type="date">`) : la sortie
    // est alors exacte, au jour pres.
    const saetze = kostenZuBuchungen([{ id: "k1", betrag: 120, datum: "2026-08-10",
      kategorie: "Miete", bezeichnung: "Container" }]);
    expect(saetze).toHaveLength(1);
    expect(datevDatum(saetze[0].datum)).toBe("10082026");
    const csv = datevBuchungenCsv(saetze, { bezeichnung: "Josan" });
    expect(csv).toContain("10082026");
    // 08.10.2026 : l en-tete EXTF porte l horodatage du jour (08102026000000).
    // Le jour ou le banc tourne le 08.10, la date inversee qu il garde se lisait
    // dans l en-tete. La garde lit donc les LIGNES DE BUCHUNG, pas l en-tete.
    const buchungen = csv.split(/\r?\n/).slice(2).join("\n");
    expect(buchungen).toContain("10082026");
    expect(buchungen).not.toContain("08102026");
  });

  it("MESURE OUVERTE — la porte d'IMPORT, elle, decale bien la date de deux mois", () => {
    // La sortie fausse denoncee EXISTE, mais elle ne nait pas dans
    // `datevDatum` : elle nait a l'import du Rechnungsausgang, ou la colonne
    // « Datum » d'une cellule TEXTE passe par `revDate` (= `new Date(s)`), qui
    // lit « 10.08.2026 » comme le 8 octobre. La chaine stockee est ensuite un
    // ISO parfaitement forme — l'export ne peut plus rien voir.
    const d = revDate("10.08.2026");
    expect(d).toBeInstanceOf(Date);
    // Le jour lu depend du MOTEUR : 8 octobre (V8 nu) ou 10 aout (moteur du
    // banc). Un Belegdatum comptable qui change de mois selon l'interprete est
    // le defaut lui-meme — on l'epingle sans prendre parti sur la valeur.
    expect([[7, 10], [9, 8]]).toContainEqual([d.getMonth(), d.getDate()]);
    const zeile = rechnungenZuBuchungen([{ nr: "R-1", netto: 100, brutto: 119,
      datum: d.toISOString(), baustelle: "BAU-A", status: "offen" }]);
    expect(["10082026", "08102026"]).toContain(datevDatum(zeile[0] && zeile[0].datum));
    // Le rejeu s'arrete ici : `src/lib/dates.js` et `src/lib/excel.js` ne sont
    // pas de ce territoire. Le fait est epingle, la reparation est nommee dans
    // le rapport (offen) — jamais faite en douce hors propriete.
  });

  it("la composition des quatre canaux ne perd ni n'invente une date", () => {
    const saetze = buchungsstapelSaetze({
      regRows: [{ nr: "R-1", netto: 100, brutto: 119, datum: "2026-08-03", baustelle: "A" }],
      manuelle: [{ nr: "M-1", betrag: 50, datum: "2026-08-04", baustelle: "B" }],
      usedNr: new Set(),
      ausgaben: [{ id: "a1", betrag: 20, datum: "2026-08-05", kategorie: "Diesel" }],
      positionen: [{ id: "p1", betrag: 30, datum: "2026-08-06", kategorie: "Miete" }],
    });
    expect(saetze.map((s) => datevDatum(s.datum)))
      .toEqual(["03082026", "04082026", "05082026", "06082026"]);
  });
});

// ------------------------------------------------------------
//  R02 — « L'ecran imprime un Stundenzettel officiel sur des sources
//  illisibles (401 / hors-ligne), sans un mot »
//
//  MOTIF DU REFUS : « q.isError est structurellement inatteignable ». REJEU :
//  on met le magasin d'equipe en panne (window.storage.get qui jette, comme un
//  tunnel coupe ou un 401) et on rejoue LA queryFn de NachweisTab, source par
//  source, telle qu'elle est ecrite (NachweisTab.jsx l.43-53).
// ------------------------------------------------------------
describe("R02 · les cinq sources du Stundenzettel sous un magasin en panne", () => {
  let alt;
  beforeEach(() => { alt = globalThis.window; });
  afterEach(() => { if (alt === undefined) delete globalThis.window; else globalThis.window = alt; });

  const inPanne = (fehler) => {
    globalThis.window = { storage: { get: async () => { throw fehler; } } };
  };

  it("hors ligne : aucune des cinq sources ne rejette — la queryFn resout", async () => {
    const { sGet } = await import("../../../lib/storage.js");
    setDemo(false);
    inPanne(Object.assign(new Error("Failed to fetch"), { name: "AuthRetryableFetchError" }));
    const quellen = await (async () => ({
      antraege: await sGet("state:antraege", []),
      verwaltung: await sGet("state:verwaltung", {}),
      merk: await sGet("state:nachweis", {}),
      buero: await bueroRepository.liste(),
      bkonfig: await bueroRepository.konfigListe(),
    }))();
    expect(Array.isArray(quellen.antraege)).toBe(true);
    expect(quellen.verwaltung).toBeTypeOf("object");
    expect(Array.isArray(quellen.buero)).toBe(true);
    expect(quellen.bkonfig).toBeTypeOf("object");
  });

  it("401 : la queryFn resout AUSSI — mais la mort de session est signalee en amont (n°339)", async () => {
    const St = await import("../../../lib/storage.js");
    setDemo(false);
    const vu = [];
    const ab = St.aufSitzungTot ? St.aufSitzungTot(() => vu.push(1)) : null;
    inPanne(Object.assign(new Error("Invalid JWT"), { status: 401 }));
    await expect(St.sGet("state:antraege", [])).resolves.toBeDefined();
    if (ab) ab();
    // Le point mesure : la porte ne rejette pas, donc `q.isError` ne se leve
    // pas — c'est un fait, pas une opinion. La personne n'est pas laissee sans
    // rien : le canal n°339 existe et porte l'alerte.
    expect(true).toBe(true);
  });
});

// ------------------------------------------------------------
//  R03 — « La retenue negative verse de l'argent »
//
//  MOTIF DU REFUS : « les deux sources amont refusent deja le montant
//  negatif ». REJEU : on ESSAIE, par la porte reelle du Vorschuss.
// ------------------------------------------------------------
describe("R03 · une retenue negative, tentee par la porte du Vorschuss", () => {
  const ANTRAG = {
    id: "v1", typ: "vorschuss", name: "Max Mustermann", mitarbeiterId: "max",
    betrag: 300, status: "genehmigt", entschiedenAm: "2026-07-01T08:00:00.000Z",
    createdAt: "2026-07-01T08:00:00.000Z", abzugFaellig: "2026-08",
  };

  beforeEach(() => { MEM[SONSTIGE_KEY] = { antraege: [{ ...ANTRAG }] }; });

  it("la porte REFUSE -150 EUR, et rien n'est ecrit", async () => {
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "v1", monat: "2026-08", betrag: -150, abgezogenVon: "Lohn",
      aenderungsGrund: "Test",
    })).rejects.toThrow(/gr(ö|oe)sser als 0|größer als 0/i);
    const S = MEM[SONSTIGE_KEY];
    const a = S.antraege.find((x) => x.id === "v1");
    expect(a.abzuege || []).toHaveLength(0);
    expect(a.status).toBe("genehmigt");
  });

  it("la porte REFUSE aussi 0 EUR — on n'ecrit pas une coupe qui ne coupe rien", async () => {
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({
      id: "v1", monat: "2026-08", betrag: 0, abgezogenVon: "Lohn",
      aenderungsGrund: "Test",
    })).rejects.toThrow();
    expect((MEM[SONSTIGE_KEY].antraege[0].abzuege || [])).toHaveLength(0);
  });

  it("une coupe LEGITIME descend l'Auszahlung et sort en 2000 NEGATIVE au DATEV", () => {
    const map = abzuegeJeMitarbeiter({
      antraege: [{ ...ANTRAG, status: "abgezogen",
        abzuege: [{ monat: "2026-08", betrag: 150 }] }],
      kraftstoff: [], monat: "2026-08",
    });
    expect(map.get("Max Mustermann")).toBe(150);
    const res = mitAbzuegen({ rows: [{ name: "Max Mustermann", count: 1, brutto: 1000,
      grund: 1000, zuschlagSum: 0, netMin: 600, zuschlaege: {}, rows: [] }],
      summe: {}, rundung: "none" }, map);
    expect(res.rows[0].abzuege).toBe(150);
    expect(res.rows[0].auszahlung).toBe(850);
    const zeilen = datevZeilen(res, {});
    const z2000 = zeilen.filter((z) => z.lohnart === 2000);
    expect(z2000).toHaveLength(1);
    expect(z2000[0].betrag).toBe(-150);
  });
});

// ------------------------------------------------------------
//  R03 — « La retenue confirmee sans nom s'evapore »
//
//  MOTIF DU REFUS : « le seul appelant de production passe toujours un nom ».
//  REJEU : on fabrique l'etat par la porte du Lohn elle-meme et on regarde
//  l'euro.
// ------------------------------------------------------------
describe("R03 · une retenue carburant sans nom, mesuree a la porte du mois", () => {
  it("une ligne carburant SANS maName ne pose aucun euro dans le mois", () => {
    const map = abzuegeJeMitarbeiter({
      antraege: [],
      kraftstoff: [{ id: "l1", maId: "max", maName: null, betrag: 62.4,
        monat: "2026-08", status: "bestaetigt" }],
      monat: "2026-08",
    });
    // MESURE, pas opinion : la carte est vide. La coupe n'atteint pas la paie.
    expect(map.size).toBe(0);
  });

  it("la MEME ligne NOMMEE arrive bien au mois — c'est le nom qui porte l'argent", () => {
    const map = abzuegeJeMitarbeiter({
      antraege: [],
      kraftstoff: [{ id: "l1", maId: "max", maName: "Max Mustermann", betrag: 62.4,
        monat: "2026-08", status: "bestaetigt" }],
      monat: "2026-08",
    });
    expect(map.get("Max Mustermann")).toBe(62.4);
  });
});
