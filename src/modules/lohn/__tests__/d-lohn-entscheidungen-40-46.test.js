// ============================================================
//  01.10.2026 · AGENT D-LOHN — LES DÉCISIONS 40, 41, 42, 43 ET 46
//  (docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md), POSÉES TELLES QU'ÉCRITES.
//
//  DEUX ÉTAGES (docs/TEST-ULTIME, bancs à deux étages) :
//   · UNIT — les règles pures : la marque du Nachtrag, la pièce par
//     référence, le troisième fichier, la phrase de la décision 43, le
//     supplément de tous daté ;
//   · KETTE — la porte du Nachtrag jouée contre un vrai magasin (MEM) : ce
//     qui est écrit au sidecar, au Verlauf, dans la cloche, et ce que la paie
//     et l'export en font. Le mois reste clos.
//
//  CE BANC N'EST PAS UN NAVIGATEUR. Les deux tests qui lisent la source des
//  écrans (ancres, boutons) le disent dans leur titre : un banc de source
//  ne prouve pas qu'un écran se montre ([[banc-nest-pas-navigateur]]).
//
//  DONNÉES INVENTÉES : « P-DL-MA », chantier « DL-PRÜFSTAND », Musterstadt.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { _resetDemo as meldungenZuruecksetzen, notificationsRepository }
  from "../../notifications/repository.js";
import { emptyBlock } from "../../../lib/woche.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { lohnDateiname, LOHN_PORTEN } from "../../../lib/export/brand.js";
import { zeitbefundId } from "../../zeitbefund/logic.js";
import {
  NACHTRAG_ROLLEN, nachtragRolleFehler, NACHTRAG_FALSCHE_ROLLE, NACHTRAG_OHNE_GRUND,
  NACHTRAG_MONAT_OFFEN, istNachtrag, abrechnungVon, istMitAbrechnung,
  belegNorm, belegOptionen, BELEG_NUR_AUS_ABLAGE,
} from "../../zeitbefund/abrechnung.js";
import { zeitbefundRepository, ABRECHNUNG_NACH_ABSCHLUSS } from "../../zeitbefund/repository.js";
import {
  berechneLohnMonat, csvMonat, csvDatev, csvLohnGesamt, abgerechnetWort,
  NACHTRAG_SPALTE, ABGERECHNET_SPALTE,
} from "../logic.js";
import {
  KONDITION_ARTEN, KONDITION_ALLE, KONDITION_ALLE_OHNE_MA, KONDITION_WIRKUNG,
  KONDITION_NOCH_OHNE_WIRKUNG, konditionWirkungHinweis, konditionFehler,
  konditionSchluessel, normKondition, funktionsZusaetzeAm, sdAm, satzAm,
  konditionOhneMitarbeiter,
} from "../konditionen.js";

const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

// ------------------------------------------------------------
//  Le monde inventé d'une journée de septembre.
// ------------------------------------------------------------
const MA = { id: "dl-ma", name: "P-DL-MA", vertrag: "vollzeit_168", steuerklasse: "1" };
const SD = Object.freeze({
  mitarbeiter: [MA],
  loehne: { "dl-ma": { std: 15 } },
  funktionsZusaetze: { "100": 2 },
  zuschlaege: { feiertage: [], regeln: [] },
  vertragStunden: {},
});
const STATUS = "Erfolgreich";
const SCHICHT = Object.freeze({
  id: "dl-1", name: MA.name, funktion: "100 SI",
  monday: "2026-09-07", tag: 3, date: "2026-09-10",
  von: "08:00", bis: "16:30", net: 480, status: STATUS, wirk: statusWirkung(STATUS),
});
/** Une carte des Befunds réduite à la seule question que la paie pose. */
const karteMit = (abrechnung) => ({ istFuer: () => istMitAbrechnung(null, abrechnung) });
const NACHTRAG_ABR = { minuten: 540, nachtrag: { grund: "Stundenzettel kam am 3.", von: "GF Muster", ts: "2026-10-03T08:00:00.000Z", monat: "2026-09" } };

// ============================================================
//  DÉCISION 43 — L'ÉCRAN DIT QU'UNE DATE D'EFFET NE S'APPLIQUE PAS ENCORE.
// ============================================================
// 01.10.2026 · MISSION E2b LIVRÉE. Ce bloc a rougi À DESSEIN quand
// `KONDITION_WIRKUNG` est passé à « verdrahtet » : il gardait la phrase « Noch
// ohne Wirkung », la seconde probe « Heute gerechnet » et le toast « sie wirkt
// noch nicht auf den Lohn ». La décision 43 le disait : « la phrase tombe le
// jour où la mission est livrée ». Il garde désormais l'inverse : l'état est
// « verdrahtet », la phrase n'est plus rendue, et l'écran ne porte plus rien de
// ce qui la montrait. La preuve que le câblage est réel n'est pas ici : ce sont
// les bancs e2b-1 à e2b-9, la chaîne e2b-kette et les octets e2b-octets.
describe("D43 UNIT — la phrase d'état a une seule autorité", () => {
  it("la mission E2b est livrée : l'état dit « verdrahtet » et la phrase n'est plus rendue", () => {
    expect(KONDITION_WIRKUNG).toBe("verdrahtet");
    expect(konditionWirkungHinweis()).toBe("");
    // La phrase reste écrite à sa source, pour que ce banc puisse dire qu'elle
    // ne se montre plus nulle part.
    expect(KONDITION_NOCH_OHNE_WIRKUNG).toMatch(/ändert heute keinen Betrag/);
  });

  it("BANC DE SOURCE (pas un navigateur) : l'écran ne porte plus la phrase, ni la seconde probe, ni le toast", () => {
    const s = quelle("../components/KonditionenGueltigAb.jsx");
    expect(s).not.toContain('data-anker="kondition.noch-ohne-wirkung"');
    expect(s).not.toContain("{tt(hinweis)}");
    expect(s).not.toContain('data-anker="kondition.probe-heute"');
    expect(s).not.toContain("sie wirkt noch nicht auf den Lohn");
    expect(s).not.toContain("konditionWirkungHinweis");
    // La probe du jour choisi reste : elle dit maintenant ce que la paie calcule.
    expect(s).toContain('data-anker="kondition.probe"');
    // Et l'ancienne promesse, qui disait l'effet comme acquis, ne revient pas.
    expect(s).not.toContain('"Ein Satz gilt ab einem Tag. Ein geschlossener Monat wird nicht neu gerechnet."');
  });

  it("la mission E2b est ÉCRITE, et elle nomme ce qui tombe le jour de sa livraison", () => {
    const m = quelle("../../../../docs/AUTOPILOT/REPRISE-2026-10-01/missions/mission-e2b-datierte-konditionen.md");
    expect(m).toContain("décision 43");
    expect(m).toContain("KONDITION_WIRKUNG");
    expect(m).toMatch(/un seul geste/i);
  });
});

// ============================================================
//  DÉCISION 46 — LE SUPPLÉMENT GLOBAL D'UN CODE EST DATÉ.
// ============================================================
describe("D46 UNIT — « Daté, comme le taux horaire »", () => {
  it("l'ensemble attendu des arts, écrit en entier", () => {
    expect(KONDITION_ARTEN).toEqual(["grundlohn", "fest", "zusatz", "zusatz_global"]);
    expect(konditionOhneMitarbeiter("zusatz_global")).toBe(true);
    expect(konditionOhneMitarbeiter("zusatz")).toBe(false);
  });

  it("la série de tous n'appartient à personne : clé `*`, homme vide", () => {
    const k = { art: "zusatz_global", schluessel: "100 SI", wert: 3, gueltigAb: "2026-10-01" };
    expect(konditionFehler(k)).toBe("");
    expect(konditionSchluessel(k)).toBe(`${KONDITION_ALLE}|zusatz_global|100`);
    expect(normKondition(k).mitarbeiterId).toBe("");
  });

  it("un homme posé sur le supplément de tous est REFUSÉ en le nommant", () => {
    expect(konditionFehler({ art: "zusatz_global", mitarbeiterId: MA.id, schluessel: "100",
      wert: 3, gueltigAb: "2026-10-01" })).toBe(KONDITION_ALLE_OHNE_MA);
  });

  it("sans version, la table d'hier est rendue ELLE-MÊME (pas un centime ne bouge)", () => {
    expect(funktionsZusaetzeAm(SD, [], "2026-10-15")).toBe(SD.funktionsZusaetze);
    expect(sdAm(SD, [], "2026-10-15")).toBe(SD);
  });

  it("une version vaut à partir de son jour, jamais avant", () => {
    const liste = [{ id: "g1", art: "zusatz_global", schluessel: "100", wert: 3, gueltigAb: "2026-10-01" }];
    expect(funktionsZusaetzeAm(SD, liste, "2026-09-30")).toBe(SD.funktionsZusaetze);
    expect(funktionsZusaetzeAm(SD, liste, "2026-10-01")["100"]).toBe(3);
    expect(sdAm(SD, liste, "2026-10-01").funktionsZusaetze["100"]).toBe(3);
    expect(sdAm(SD, liste, "2026-10-01").loehne, "le barème des hommes ne bouge pas").toBe(SD.loehne);
  });

  it("satzAm : le taux du jour compose Grundlohn + supplément global DATÉ, et nomme la version", () => {
    const liste = [{ id: "g1", art: "zusatz_global", schluessel: "100", wert: 3, gueltigAb: "2026-10-01" }];
    const sept = satzAm(SD, liste, MA.id, "100 SI", "2026-09-15");
    const okt = satzAm(SD, liste, MA.id, "100 SI", "2026-10-15");
    expect(sept.satz).toBe(17);
    expect(sept.quelle).toBe("stammdaten");
    expect(okt.satz).toBe(18);
    expect(okt.quelle).toBe("kondition");
    expect(okt.gueltigAb).toBe("2026-10-01");
  });
});

// ============================================================
//  DÉCISION 41 — LA PIÈCE PAR LE DÉPÔT EXISTANT, FACULTATIVE.
// ============================================================
describe("D41 UNIT — une référence au dépôt, jamais un second magasin", () => {
  it("absente : `null`, sans refus (facultative)", () => {
    expect(belegNorm(null)).toBe(null);
    expect(belegNorm(undefined)).toBe(null);
    expect(belegNorm("")).toBe(null);
  });

  it("une fiche du dépôt : `{ id, name, quelle }`", () => {
    expect(belegNorm({ id: "dok-1", name: "LN KW37" }))
      .toEqual({ id: "dok-1", name: "LN KW37", quelle: "dokumente" });
  });

  it("des octets, ou une pièce sans identifiant : refus nommé", () => {
    expect(() => belegNorm({ id: "x", dataUrl: "data:application/pdf;base64,AA" })).toThrow(BELEG_NUR_AUS_ABLAGE);
    expect(() => belegNorm({ name: "scan.pdf" })).toThrow(BELEG_NUR_AUS_ABLAGE);
    expect(() => belegNorm("scan.pdf")).toThrow(BELEG_NUR_AUS_ABLAGE);
  });

  it("le sélecteur : `null` n'est pas `[]`, une fiche par chaîne, le chantier du jour d'abord", () => {
    expect(belegOptionen(null)).toBe(null);
    expect(belegOptionen([])).toEqual([]);
    const doks = [
      { id: "a1", wurzel: "a1", version: 1, vorlage: "LN", akte: "A-1", baustelle: "W|1" },
      { id: "a2", wurzel: "a1", version: 2, vorlage: "LN", akte: "A-1", baustelle: "W|1" },
      { id: "b1", wurzel: "b1", version: 1, ausgabe: { name: "Checkliste Musterstadt.pdf" }, baustelle: "W|0" },
    ];
    const o = belegOptionen(doks, { baustelle: "W|0" });
    expect(o.map((x) => x.id)).toEqual(["b1", "a2"]);
    expect(o[0]).toEqual({ id: "b1", name: "Checkliste Musterstadt.pdf", eigeneBaustelle: true });
    expect(o[1].name).toBe("LN · A-1 · v2");
  });

  it("BANC DE SOURCE (pas un navigateur) : l'écran choisit dans le dépôt, sans champ de fichier", () => {
    const s = quelle("../../zeitbefund/components/Zeiterfassung.jsx");
    expect(s).toContain('data-anker="ze-abr-eingabe-beleg"');
    expect(s).toContain("useQuery({ ...dokumenteListeAbfrage(), enabled: !!offen })");   // K4-GPT-PERF-D2 : le dépôt par listenLeser.js (kv : la ligne, tables : les têtes), toujours à l'ouverture
    const zelle = s.slice(s.indexOf("function AbrechnungZelle"));
    expect(zelle).not.toMatch(/type="file"/);
  });
});

// ============================================================
//  DÉCISION 40 — UNIT : la marque, le profil, et ce que la paie en fait.
// ============================================================
describe("D40 UNIT — le Nachtrag a son nom, son profil et sa marque", () => {
  it("la Geschäftsführung, et elle seule (la « ligne de matrice » du retour)", () => {
    expect(NACHTRAG_ROLLEN).toEqual(["chefin"]);
    expect(nachtragRolleFehler("chefin")).toBe("");
    for (const r of ["lohn", "master", "teamleiter", "einsatzleiter", "lnb", ""])
      expect(nachtragRolleFehler(r), r).toBe(NACHTRAG_FALSCHE_ROLLE);
  });

  it("la marque voyage du sidecar jusqu'au décompte en vigueur", () => {
    const e = { id: "k1", art: "abrechnung", minuten: 540, kategorie: "sonstiges", text: "x",
      nachtrag: { grund: "spät gemeldet", von: "GF Muster", ts: "t", monat: "2026-09" } };
    expect(istNachtrag(e)).toBe(true);
    expect(abrechnungVon({ korrekturen: [e] }).nachtrag)
      .toEqual({ grund: "spät gemeldet", von: "GF Muster", ts: "t", monat: "2026-09" });
    expect(abrechnungVon({ korrekturen: [{ ...e, nachtrag: undefined }] }).nachtrag).toBe(null);
  });

  it("l'agrégat compte la journée rattrapée, et le CSV ouvre la colonne Nachtrag", () => {
    const res = berechneLohnMonat({ einsaetze: [SCHICHT], sd: SD, konfig: {}, monat: "2026-09",
      befund: karteMit(NACHTRAG_ABR) });
    expect(res.rows[0].nachtraege).toBe(1);
    expect(res.rows[0].netMin, "le Nachtrag commande les minutes").toBe(540);
    const csv = csvMonat(res, SD, null).split("\n");
    expect(csv[0].split(";")).toContain(NACHTRAG_SPALTE);
    const i = csv[0].split(";").indexOf(NACHTRAG_SPALTE);
    expect(csv[1].split(";")[i]).toBe("1");
    expect(csv[2].split(";")[i], "la Summe").toBe("1");
    const datev = csvDatev(res, SD, null).split("\n");
    const j = datev[0].split(";").indexOf(NACHTRAG_SPALTE);
    expect(j).toBeGreaterThan(-1);
    expect(datev[1].split(";")[j]).toBe("1");
  });

  it("sans Nachtrag, l'en-tête d'hier reste à l'octet près (aucune colonne vide)", () => {
    const res = berechneLohnMonat({ einsaetze: [SCHICHT], sd: SD, konfig: {}, monat: "2026-09",
      befund: karteMit({ minuten: 540 }) });
    expect(res.rows[0].nachtraege).toBe(0);
    expect(csvMonat(res, SD, null)).not.toContain(NACHTRAG_SPALTE);
    expect(csvDatev(res, SD, null)).not.toContain(NACHTRAG_SPALTE);
  });
});

// ============================================================
//  DÉCISION 42 — LE TROISIÈME FICHIER.
// ============================================================
describe("D42 UNIT — « ils ne fusionnent pas, et un troisième fichier porte les deux »", () => {
  const res = berechneLohnMonat({ einsaetze: [SCHICHT], sd: SD, konfig: {}, monat: "2026-09" });

  it("le CSV du mois ne change pas : pas de colonne Abgerechnet", () => {
    expect(csvMonat(res, SD, null)).not.toContain(ABGERECHNET_SPALTE);
  });

  it("le fichier Gesamt = les lignes du CSV + la case qui libère le salaire", () => {
    const g = csvLohnGesamt(res, SD, null, { abgerechnet: { [MA.id]: "2026-10-02T09:00:00.000Z" } }).split("\n");
    const kopf = g[0].split(";");
    for (const c of ["Abzuege", "Auszahlung", "Rundung", ABGERECHNET_SPALTE]) expect(kopf, c).toContain(c);
    const i = kopf.indexOf(ABGERECHNET_SPALTE);
    expect(g[1].split(";")[i]).toBe("ja");
    expect(g[2].split(";")[i], "la Summe dit combien de lignes sont libérées").toBe("1/1");
    // Même lignes que le CSV du mois, colonne en plus : retirer la colonne
    // redonne le CSV, à l'octet près.
    const ohne = g.map((z) => z.split(";").filter((_, k) => k !== i).join(";")).join("\n");
    expect(ohne).toBe(csvMonat(res, SD, null));
  });

  it("« nein » est un fait lu, « unbekannt » une table non lue — jamais l'un pour l'autre", () => {
    expect(abgerechnetWort({}, { maId: MA.id, name: MA.name })).toBe("nein");
    expect(abgerechnetWort(null, { maId: MA.id, name: MA.name })).toBe("unbekannt");
    expect(abgerechnetWort({ [MA.name]: "t" }, { maId: null, name: MA.name }), "repli par nom").toBe("ja");
    const g = csvLohnGesamt(res, SD, null, { abgerechnet: null }).split("\n");
    const i = g[0].split(";").indexOf(ABGERECHNET_SPALTE);
    expect(g[1].split(";")[i]).toBe("unbekannt");
  });

  it("nommé et daté : la porte `gesamt` exige sa date, et ne se confond avec aucune autre", () => {
    expect(LOHN_PORTEN).toEqual(["monat", "grundlage", "buero", "gesamt"]);
    expect(lohnDateiname("Lohn", "gesamt", "2026-09", "2026-10-01"))
      .toBe("Josan_Lohn-Gesamt_2026-09_erstellt-2026-10-01.csv");
    expect(() => lohnDateiname("Lohn", "gesamt", "2026-09")).toThrow(/Erstellungsdatum/);
    const namen = ["monat", "grundlage", "gesamt"].map((p) => lohnDateiname("Lohn", p, "2026-09", "2026-10-01"));
    expect(new Set(namen).size).toBe(3);
  });

  it("BANC DE SOURCE (pas un navigateur) : le bouton Gesamt est À CÔTÉ des deux autres", () => {
    const s = quelle("../components/LohnBereich.jsx");
    expect(s).toContain('data-anker="lohn.export-gesamt"');
    expect(s).toContain("onClick={csv}");
    expect(s).toContain("onClick={datev}");
    expect(s).toContain('lohnDateiname("Lohn", "gesamt", mk, erstellt)');
  });
});

// ============================================================
//  DÉCISION 40 — KETTE : la porte jouée contre le magasin.
// ============================================================
const TAG = "07.09-13.09.26";
const MONTAG_D = new Date(2026, 8, 7).toISOString();
const MONTAG = "2026-09-07";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
function woche() {
  const b = emptyBlock();
  b.titles[0] = "DL-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde Musterstadt", anr: "A-DL-0001" };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d === 0 ? "100 SI" : "", gemeldet: d === 0 ? MA.name : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG_D, blocks: [b] };
}
const SID = woche().blocks[0].days[0].sid;
const ID = zeitbefundId({ sid: SID, tag: MONTAG, person: { name: MA.name } });
const GF = { name: "GF Muster", drole: "chefin" };
const schliessen = () => sSet("state:monatsabschluss", {
  "2026-09": { status: "geschlossen", ts: "2026-10-01T08:00:00.000Z", akteur: "Lohn Beispiel" } });
const nachtragen = (z = {}) => zeitbefundRepository.abrechnungNachtragen({
  sid: SID, tag: MONTAG, person: { name: MA.name, maId: MA.id }, ort: ORT,
  minuten: 540, kategorie: "einsatz_nicht_erfasst", text: "Stundenzettel kam erst am 3. Oktober",
  grund: "Der Fehler wurde nach dem Abschluss gefunden", vorschlagMinuten: 480,
  satzCentProStunde: 1500, akteur: "GF Muster", rolle: "chefin", ...z });

describe("D40 KETTE — « il ne rouvre pas le mois »", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false);
    setVerlaufAkteur(null); setSchreibRechteAktuell(null);
    meldungenZuruecksetzen();
  });
  afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

  it("mois clos : la porte ordinaire refuse TOUJOURS la GF, et nomme la sortie", async () => {
    await schliessen();
    setVerlaufAkteur(GF);
    await expect(zeitbefundRepository.abrechnungSetzen({ sid: SID, tag: MONTAG,
      person: { name: MA.name }, ort: ORT, minuten: 540, kategorie: "sonstiges",
      text: "x", akteur: "GF Muster", rolle: "chefin" })).rejects.toThrow(ABRECHNUNG_NACH_ABSCHLUSS);
    expect(ABRECHNUNG_NACH_ABSCHLUSS).toMatch(/Nachtrag der Geschäftsführung/);
  });

  it("refus nommés : un autre profil, un Nachtrag sans motif, un mois ouvert — et RIEN n'est écrit", async () => {
    await schliessen();
    setVerlaufAkteur({ name: "Lohn Beispiel", drole: "lohn" });
    await expect(nachtragen({ rolle: "lohn" })).rejects.toThrow(NACHTRAG_FALSCHE_ROLLE);
    await expect(nachtragen({ rolle: "master" })).rejects.toThrow(NACHTRAG_FALSCHE_ROLLE);
    setVerlaufAkteur(GF);
    await expect(nachtragen({ grund: "  " })).rejects.toThrow(NACHTRAG_OHNE_GRUND);
    await expect(nachtragen({ text: "" })).rejects.toThrow(/Text ist Pflicht/);
    await expect(nachtragen({ beleg: { id: "d", daten: "AA" } })).rejects.toThrow(BELEG_NUR_AUS_ABLAGE);
    await sSet("state:monatsabschluss", {});
    await expect(nachtragen()).rejects.toThrow(NACHTRAG_MONAT_OFFEN);
    expect(await sGet("state:zeitbefunde", {})).toEqual({});
  });

  it("accepté : l'entrée porte SA marque, le Verlauf SON code, la cloche sonne chez les trois, le mois reste clos", async () => {
    await schliessen();
    setVerlaufAkteur(GF);
    const e = await nachtragen({ beleg: { id: "dok-7", name: "Stundenzettel KW37" } });
    expect(e.nachtrag).toMatchObject({ grund: "Der Fehler wurde nach dem Abschluss gefunden",
      von: "GF Muster", monat: "2026-09" });
    expect(e.beleg).toEqual({ id: "dok-7", name: "Stundenzettel KW37", quelle: "dokumente" });
    expect(e.akteur, "qui agit a un NOM").toBe("GF Muster");
    const z = (await sGet("state:zeitbefunde", {}))[ID];
    expect(abrechnungVon(z).minuten).toBe(540);
    expect(abrechnungVon(z).nachtrag.grund).toMatch(/nach dem Abschluss/);
    const log = (await sGet("state:eventlog", [])).find((x) => x.aktion === "zeitbefund_nachtrag");
    expect(log, "sa propre ligne au Verlauf").toBeTruthy();
    expect(log.grund).toMatch(/nach dem Abschluss/);
    expect(log.details.nachtrag).toBe(true);
    expect(AKTION_LABEL.zeitbefund_nachtrag).toBe("Nachtrag nach Monatsabschluss");
    const glocken = await notificationsRepository.meldungenVomTyp(["zeitbefund_nachtrag"]);
    expect(glocken.map((n) => n.an).sort(), "trois destinataires, trois cloches")
      .toEqual(["dispo:chefin", "dispo:master", "dispo:teamleiter"]);
    const ab = await sGet("state:monatsabschluss", {});
    expect(ab["2026-09"].status, "le mois n'est PAS rouvert").toBe("geschlossen");
  });

  it("le chemin de retour est un second Nachtrag : le dernier commande, le premier reste lu", async () => {
    await schliessen();
    setVerlaufAkteur(GF);
    await nachtragen();
    await nachtragen({ minuten: 480, grund: "Erster Nachtrag war zu hoch" });
    const z = (await sGet("state:zeitbefunde", {}))[ID];
    expect(z.korrekturen).toHaveLength(2);
    expect(abrechnungVon(z).minuten).toBe(480);
    expect(abrechnungVon(z).version).toBe(2);
  });
});
