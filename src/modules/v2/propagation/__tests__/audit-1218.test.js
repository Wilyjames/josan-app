// AUDIT §10.5 + §12 (V2-TERRAIN, 18.12.2026) — les corrections simples A1–A3 sous concept:v2_audit_terrain_1218.
// AUS : dossiersBilden rend les MÊMES objets qu'avant (aucun champ), v2Signale ignore `fakten`.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { dossiersBilden } from "../dossier.js";
import { ereignisDef } from "../ereignisse.js";
import { V2_AUDIT_TERRAIN, ereignisseAusFakten, dossierZusatz } from "../audit1218.js";
import { berlinMinuten } from "../../kern/index.js";

const an = (v) => schalterLeserSetzen(() => ({ [V2_AUDIT_TERRAIN]: v ? "an" : "aus" }));
afterEach(() => schalterLeserSetzen(null));
const SEG = { von: berlinMinuten("2026-12-16", "06:00"), bis: berlinMinuten("2026-12-16", "14:00") };
const EINGABE = {
  ereignisse: [{ art: "panne", objektArt: "fahrzeug", objektRef: "fz-1", engagementIds: ["e1"], segmente: [SEG], version: 2 },
    { typ: "nicht_verfuegbar", objektArt: "schicht", objektRef: "schicht|e2", engagementIds: ["e2"], segmente: [SEG] }],
  zuteilungen: [{ ressourceId: "fz-1", engagementId: "e1" }],
};
const FELDER_HEUTE = ["id", "quelle", "ursachen", "engagements", "pfade", "minuten", "stunden", "reagieren", "frist", "gesundheit", "geld", "prioritaet", "version", "aenderung"];

describe("AUDIT 1218 · AUS : comme hier", () => {
  it("dossiersBilden : exactement les champs d'hier, même avec versionVon / getan", () => {
    an(false);
    const ohne = dossiersBilden(EINGABE);
    const mit = dossiersBilden({ ...EINGABE, versionVon: { "engagement:e1": 3 }, getan: { x: ["a"] } });
    expect(mit).toEqual(ohne);
    for (const d of ohne.dossiers) expect(Object.keys(d)).toEqual(FELDER_HEUTE);
  });
});

describe("AUDIT 1218 · A1 + A2 (12.1 l. 882, 12.2 l. 908)", () => {
  it("AN : critère de fin du catalogue, version de chaque objet atteint, actions déjà réalisées — inconnu = nicht gelesen", () => {
    an(true);
    const { dossiers } = dossiersBilden({ ...EINGABE, versionVon: { "engagement:e1": 3 }, getan: { "dossier:fahrzeug:fz-1": ["Ersatzfahrzeug angefragt"] } });
    const p = dossiers.find((d) => d.quelle === "fahrzeug:fz-1");
    expect(p.abschluss).toEqual([ereignisDef("panne").abschluss]);
    expect(p.stand).toEqual([{ objekt: "fahrzeug:fz-1", version: null, gelesen: false }, { objekt: "engagement:e1", version: 3, gelesen: true }]);
    expect(p.getan).toEqual({ gelesen: true, aktionen: ["Ersatzfahrzeug angefragt"] });
    const s = dossiers.find((d) => d.quelle === "schicht:schicht|e2");
    expect(s.getan).toEqual({ gelesen: true, aktionen: [] });   // JUMEAU-2 24.12 (ordre du Chef, 16:19) : les marques sont lues, ce dossier n'en a aucune = lu et vide (« noch nichts »), pas « nicht gelesen »
    const ohne = dossiersBilden({ ...EINGABE }).dossiers.find((d) => d.quelle === "schicht:schicht|e2");
    expect(ohne.getan).toEqual({ gelesen: false, aktionen: [] });   // rien n'a été lu du tout : cela se dit
    const laedt = dossiersBilden({ ...EINGABE, getan: { laedt: true } }).dossiers.find((d) => d.quelle === "schicht:schicht|e2");
    expect(laedt.getan).toBeNull();   // pas encore lu : ni « noch nichts » ni « nicht gelesen »
    expect(s.abschluss).toEqual([ereignisDef("nicht_verfuegbar").abschluss]);
    for (const k of FELDER_HEUTE) expect(p).toHaveProperty(k);   // rien d'hier n'est retiré
  });
  it("dossierZusatz : deux événements de même critère → un seul critère", () => {
    const z = dossierZusatz({ id: "d", quelle: "x:y", engagements: [] }, [{ def: "panne" }, { def: "panne" }], { defVon: ereignisDef });
    expect(z.abschluss.length).toBe(1);
  });
});

describe("AUDIT 1218 · A3 (12.1, 12.2 l. 906) — les faits du serveur deviennent des événements V2", () => {
  const FAKTEN = [
    { id: "ereignis:panne:fahrzeug:fz-1", quelle: "ereignis", herkunft: "panne", objekt_art: "fahrzeug", objekt_ref: "fz-1", frist: null, offen: true, titel: "Panne am Fahrzeug", melder: ["u1"] },
    { id: "ereignis:nachweis_ablauf:dokument:abc", quelle: "ereignis", herkunft: "nachweis_ablauf", objekt_art: "dokument", objekt_ref: "abc", frist: "2026-12-20", offen: true },
    { id: "ereignis:baustellenende:baustelle:b1", quelle: "ereignis", herkunft: "baustellenende", objekt_art: "baustelle", objekt_ref: "b1", offen: false },
    { id: "ereignis:ausfall:schicht:s1", quelle: "ereignis", herkunft: "ausfall", objekt_art: "schicht", objekt_ref: "s1", offen: true },
    { id: "kompass:x", quelle: "kompass", herkunft: "regel", objekt_art: "person", objekt_ref: "p", offen: true },
    { id: "autre-forme", quelle: "ereignis", herkunft: "panne", objekt_art: "fahrzeug", objekt_ref: "fz-9", offen: true },
  ];
  it("seuls les faits ouverts de la porte, hors santé ; ni titre ni melder repris ; frist par l'appelant", () => {
    const e = ereignisseAusFakten(FAKTEN, { fristMin: (iso) => berlinMinuten(iso, "00:00") });
    expect(e).toEqual([
      { id: "ereignis:panne:fahrzeug:fz-1", art: "panne", objektArt: "fahrzeug", objektRef: "fz-1", frist: null, kanal: "server" },
      { id: "ereignis:nachweis_ablauf:dokument:abc", art: "nachweis_ablauf", objektArt: "dokument", objektRef: "abc", frist: berlinMinuten("2026-12-20", "00:00"), kanal: "server" },
    ]);
    expect(ereignisseAusFakten(null)).toEqual([]);
    expect(ereignisseAusFakten(FAKTEN)[1].frist).toBe(null);   // sans fristMin : jamais une heure inventée
  });
  it("même fait par le serveur et par l'app : un seul incident, deux canaux", () => {
    an(true);
    const { dossiers } = dossiersBilden({ ereignisse: [...EINGABE.ereignisse.slice(0, 1), ...ereignisseAusFakten(FAKTEN.slice(0, 1))], zuteilungen: EINGABE.zuteilungen });
    expect(dossiers.length).toBe(1);
    expect(dossiers[0].ursachen[0]).toMatchObject({ ereignis: "ereignis:panne:fahrzeug:fz-1", meldungen: 2, kanaele: ["app", "server"] });
  });
});

describe("AUDIT 1218 · A3 dans v2Signale", async () => {
  const { v2Signale } = await import("../../anschluss/signale.js");
  const { echtStand } = await import("../../anschluss/__tests__/_echtWelt.js");
  const JETZT = berlinMinuten("2026-12-15", "12:00");
  const FAKT = [{ id: "ereignis:panne:fahrzeug:fz-1", quelle: "ereignis", herkunft: "panne", objekt_art: "fahrzeug", objekt_ref: "fz-1", offen: true }];
  it("AUS : `fakten` ignoré, résultat identique à l'appel sans fakten", () => {
    an(false);
    expect(v2Signale(echtStand(), { jetzt: JETZT, fakten: FAKT })).toEqual(v2Signale(echtStand(), { jetzt: JETZT }));
  });
  it("AN : le fait du serveur donne son dossier et ses signaux (profils du catalogue, jamais une personne)", () => {
    an(true);
    const { dossiers, signale } = v2Signale(echtStand(), { jetzt: JETZT, fakten: FAKT });
    expect(dossiers.map((d) => d.quelle)).toContain("fahrzeug:fz-1");
    const s = signale.filter((x) => x.dossierId === "dossier:fahrzeug:fz-1");
    expect(s.map((x) => x.an.profil)).toEqual(ereignisDef("panne").reagieren);
  });
});
