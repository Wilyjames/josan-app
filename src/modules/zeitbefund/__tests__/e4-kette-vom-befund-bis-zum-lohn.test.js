// ============================================================
//  Wortlaut 222 : « le lohn manager doit egalement avoir la possibilite de reajuster les heures de tout le monde. il doitavoir ce que le systeme propose et ce que lui il abrechnen aufinal..mais quand il s eloigne de ce que le systeme propose..il doit pouvoir s expliquer sous l oeil attentif du geschaftfuhrer , teamleiter et l admin »
//  Wortlaut 223 : « parcek le lohnmanager peut avoir des infos sur le terrain qui ne sont pas erfass par le systeme..pour quelque raison que ce soit il peut ajouter ou retirer des heures,,aux mitarbeiter..mais ca doit etre streng geregelt..il doit obligatoirement s expliquer.. »
//  Wortlaut 219 : le concept de professionnalisation, update 16 (phase E).
//  Wortlaut 226 : la couche du Zeitbefund, que celle-ci ÉTEND sans la doubler.
//
//  E4 · ÉTAGE CHAÎNE — LA RECETTE DU CONCEPT, JOUÉE CONTRE UN VRAI MAGASIN.
//  30.09.2026.
//
//  CE BANC NE LIT PAS DU CODE. Il passe les gestes par les portes et mesure
//  ce qui est ÉCRIT : le sidecar, le journal, la cloche, la file, et les
//  heures que la paie retient. Un geste se mesure par son effet, jamais par
//  le clic ([[un-bouton-qui-ouvre-une-question]]) ; et une règle juste que
//  rien n'appelle ne protège personne ([[declencheur-manquant]]).
//
//  LA RECETTE DU CONCEPT, LIGNE PAR LIGNE :
//   ① correction sans motif refusée ;
//   ② correction avec motif = ligne de Verlauf, entrée de file chez les
//      trois, décompte dans Lohn, Nachweis et export, proposition toujours
//      visible ;
//   ③ « gesehen » par chacun des trois, tracé ;
//   ④ mois clos refuse ;
//   ⑤ la Statistik montre les heures corrigées COMME TELLES.
//
//  DONNÉES INVENTÉES ET DITES TELLES : noms de fantaisie, chantier
//  « E4-PRÜFSTAND », semaine du 21.09.2026. Rien de personnel n'entre ici.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { notificationsRepository, _resetDemo as meldungenZuruecksetzen }
  from "../../notifications/repository.js";
import { entscheidungenFuer, regelVon } from "../../../lib/entscheidungen.js";
import { istEinsatz } from "../../../lib/lohn.js";
import { emptyBlock } from "../../../lib/woche.js";
import { eKey } from "../adapter.js";
import { zeitbefundId } from "../logic.js";
import { befundKarte } from "../leser.js";
import { zeitbefundAus } from "../adapter.js";
import { zeilenAus } from "../zeiterfassung.js";
import {
  abrechnungVon, doppelwert, entscheidungsQuelleAbrechnung,
  ungeseheneAbrechnungen,
} from "../abrechnung.js";
import { zeitbefundRepository, ABRECHNUNG_NACH_ABSCHLUSS,
  ABRECHNUNG_UNBEKANNT } from "../repository.js";

const TAG = "21.09-27.09.26";
const MONTAG_D = new Date(2026, 8, 21).toISOString();   // lundi, heure locale
const MONTAG = "2026-09-21";
const NORA = "Nora Falkenbach";
const MA_ID = "ma-e4-erfunden";
const ORT = { weekTag: TAG, bi: 0, d: 0, pi: 0 };
const K = eKey(TAG, 0, 0, 0);
const SATZ = 1850;

const eventlog = () => sGet("state:eventlog", []);
const sidecar = () => sGet("state:zeitbefunde", {});

/** La semaine inventée, telle que `weekEinsaetze` la déplie vraiment. Un
 *  Kasten, le lundi, une personne : ce banc parle d'UNE journée, et tout le
 *  reste serait du bruit qui cacherait l'écart qu'on mesure.
 *  Le `sid` vient de `emptyBlock()` (identité F1) — on ne l'invente pas, on
 *  le LIT. Un `sid` écrit à la main désignerait un Befund que l'adaptateur ne
 *  retrouverait jamais, et le banc passerait à côté sans rien dire. */
function woche() {
  const b = emptyBlock();
  b.titles[0] = "E4-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00",
    kunde: "Kunde E4 (erfunden)", anr: "A-E4-0001" };
  b.pers = [{
    perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d === 0 ? "100 SI" : "",
      gemeldet: d === 0 ? NORA : "", abgerechnet: "", auto: "" })),
  }];
  return { tag: TAG, monday: MONTAG_D, blocks: [b] };
}
const WOCHE = woche();
const SID = WOCHE.blocks[0].days[0].sid;
const ID = zeitbefundId({ sid: SID, tag: MONTAG, person: { name: NORA } });

const lohnManager = () =>
  setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });

/** Le décompte de référence : huit heures là où le plan en promet sept et
 *  demie, avec le fait du terrain qui l'explique. */
const abrechnen = (zusatz = {}) => zeitbefundRepository.abrechnungSetzen({
  sid: SID, tag: MONTAG, person: { name: NORA, maId: MA_ID }, ort: ORT,
  minuten: 480, kategorie: "schicht_vor_ort_geaendert",
  text: "Vor Ort eine Stunde länger, Sperrung der Nachbargleise",
  vorschlagMinuten: 420, satzCentProStunde: SATZ,
  akteur: "Lohn (erfunden)", rolle: "lohn", ...zusatz,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null);
  setSchreibRechteAktuell(null);
  // La cloche de la démo vit dans un magasin à part du reste : sans cette
  // remise à zéro, un banc compterait les cloches du précédent et se
  // croirait vert pour la mauvaise raison.
  meldungenZuruecksetzen();
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); vi.useRealTimers(); });

// ============================================================
//  ① SANS MOTIF, LA PORTE REFUSE — ET ELLE DIT POURQUOI.
// ============================================================
describe("E4 ① « ca doit etre streng geregelt..il doit obligatoirement s expliquer »", () => {
  it("sans catégorie : refusé, et RIEN n'est écrit", async () => {
    lohnManager();
    await expect(abrechnen({ kategorie: "" })).rejects.toThrow(/Kategorie/);
    expect(await sidecar(), "un refus n'écrit pas la moitié d'un décompte").toEqual({});
    expect(await eventlog()).toEqual([]);
  });

  it("sans texte : refusé — la catégorie seule ne dit pas le fait du terrain", async () => {
    lohnManager();
    await expect(abrechnen({ text: "   " })).rejects.toThrow(/Text/);
    expect(await sidecar()).toEqual({});
  });

  it("sans minutes : refusé, et un champ vide n'est pas lu comme zéro", async () => {
    lohnManager();
    await expect(abrechnen({ minuten: null })).rejects.toThrow(/Minuten/);
    expect(await sidecar()).toEqual({});
  });

  it("une catégorie hors des quatre : refusée, même connue du catalogue commun", async () => {
    lohnManager();
    await expect(abrechnen({ kategorie: "tippfehler" }))
      .rejects.toThrow(/vier Gründen/);
    expect(await sidecar()).toEqual({});
  });

  it("LE TEAMLEITER NE DÉCOMPTE PAS, et le refus le nomme — la garde se resserre", async () => {
    // Il entre pourtant dans le domaine `zeitbefund` (clause 226) : il saisit
    // des heures. Décompter une paie est un autre geste.
    setVerlaufAkteur({ name: "TL (erfunden)", drole: "teamleiter" });
    await expect(abrechnen({ akteur: "TL (erfunden)", rolle: "teamleiter" }))
      .rejects.toThrow(/Lohnbuchhaltung/);
    expect(await sidecar()).toEqual({});
  });

  it("un profil hors du domaine est refusé par la garde EXISTANTE, avant tout", async () => {
    setVerlaufAkteur({ name: "Material (erfunden)", drole: "material" });
    await expect(abrechnen({ akteur: "Material", rolle: "material" }))
      .rejects.toThrow(/Berechtigung|Lohnbuchhaltung/);
    expect(await sidecar()).toEqual({});
  });

  it("les DEUX autres profils autorisés passent : Geschäftsführung et Administrator", async () => {
    setVerlaufAkteur({ name: "GF (erfunden)", drole: "chefin" });
    const a = await abrechnen({ akteur: "GF (erfunden)", rolle: "chefin" });
    expect(a.minuten).toBe(480);
    setVerlaufAkteur({ name: "Admin (erfunden)", drole: "master" });
    const b = await abrechnen({ akteur: "Admin (erfunden)", rolle: "master", minuten: 400 });
    expect(b.version, "la version est un numéro d'ordre").toBe(2);
  });
});

// ============================================================
//  ② LE DÉCOMPTE MOTIVÉ — CE QU'IL LAISSE DERRIÈRE LUI.
// ============================================================
describe("E4 ② un décompte motivé : la trace, la cloche, la file, la paie", () => {
  it("il s'AJOUTE à la liste des corrections — il n'ouvre pas une seconde couche", async () => {
    lohnManager();
    await zeitbefundRepository.korrigieren({ sid: SID, tag: MONTAG,
      person: { name: NORA }, ort: ORT, kategorie: "nachgemeldet",
      text: "Meldung kam erst am Dienstag", akteur: "Lohn (erfunden)", rolle: "lohn" });
    await abrechnen();
    const z = (await sidecar())[ID];
    expect(z.korrekturen.length, "une seule liste, deux entrées").toBe(2);
    expect(z.korrekturen[0].art).toBeUndefined();
    expect(z.korrekturen[1].art).toBe("abrechnung");
    expect(abrechnungVon(z).minuten, "seule la seconde commande").toBe(480);
  });

  it("LA PROPOSITION N'EST PAS RÉÉCRITE : `state:ist` reste ce qu'il était", async () => {
    lohnManager();
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG,
      person: { name: NORA }, ort: ORT, von: "07:00", bis: "15:00",
      abgleich: "ok", akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" });
    const vorher = (await sGet("state:ist", {}))[K];
    await abrechnen();
    expect((await sGet("state:ist", {}))[K]).toEqual(vorher);
  });

  it("le Verlauf porte UNE ligne nommée, avec l'écart en minutes ET en centimes", async () => {
    lohnManager();
    const e = await abrechnen();
    const log = await eventlog();
    const l = log.find((x) => x.aktion === "zeitbefund_abgerechnet");
    expect(l, "aucune écriture muette (n°158)").toBeTruthy();
    expect(l.vorher).toBe("420");
    expect(l.nachher).toBe("480");
    expect(l.grund).toMatch(/Sperrung der Nachbargleise/);
    expect(l.details.abweichungMinuten).toBe(60);
    expect(l.details.abweichungCent).toBe(1850);
    expect(l.details.kategorie).toBe("schicht_vor_ort_geaendert");
    expect(l.ref.abrechnungId).toBe(e.id);
  });

  it("le code d'action a son LIBELLÉ (k1676) — sinon le journal reste allemand bricolé", () => {
    expect(AKTION_LABEL.zeitbefund_abgerechnet)
      .toBe("Stunden vom Lohn-Manager abgerechnet");
    expect(AKTION_LABEL.zeitbefund_abrechnung_zurueck)
      .toBe("Abrechnung der Stunden zurückgenommen");
  });

  it("LA CLOCHE PART VERS LES TROIS, et pas une seule pour trois", async () => {
    lohnManager();
    await abrechnen();
    const meine = await notificationsRepository.meldungenVomTyp(["zeitbefund_abgerechnet"]);
    expect(meine.length, "trois destinataires, trois cloches").toBe(3);
    expect([...meine.map((n) => n.an)].sort())
      .toEqual(["dispo:chefin", "dispo:master", "dispo:teamleiter"]);
  });

  it("l'entrée entre dans la file unique, et les TROIS la voient", async () => {
    lohnManager();
    await abrechnen();
    const befunde = zeitbefundAus({ anwesen: await sGet("state:anwesen", {}),
      ist: await sGet("state:ist", {}), durchfuehrung: {}, antraege: [],
      week: WOCHE, zusatz: await sidecar() });
    const welt = { jetzt: "2026-09-30T12:00:00.000Z",
      lohnAbrechnungUngesehen: entscheidungsQuelleAbrechnung(befunde) };
    for (const profil of ["chefin", "teamleiter", "master"]) {
      const f = entscheidungenFuer(profil, welt)
        .filter((e) => e.regel === "lohn_abrechnung_ungesehen");
      expect(f.length, `la file de ${profil}`).toBe(1);
      expect(f[0].nichtGemessen).toBe(false);
      // LA PHRASE RESTE NUE, et le nom voyage à côté (règle S74 du 05.09) :
      // « Nora Falkenbach » dans une clé de dictionnaire rendrait l'entrée
      // allemande pour quatre lecteurs sur cinq.
      expect(f[0].text, "un nom dans la phrase la rend intraduisible")
        .not.toContain(NORA);
      expect(f[0].objekte, "le nom voyage dans `objekte`").toEqual([NORA]);
      expect(f[0].person).toBe(NORA);
      expect(f[0].baustelle).toBe("E4-PRÜFSTAND");
    }
    // …et le Lohn-Manager, lui, ne se relit pas dans la file des regards.
    const r = regelVon("lohn_abrechnung_ungesehen");
    expect(r.ziel, "l'écran que les trois atteignent").toBe("durchfuehrung");
    expect(r.impakt).toBe("geld");
  });

  it("LA PAIE RETIENT LE DÉCOMPTE — par le point de lecture unique de Z3", async () => {
    lohnManager();
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG,
      person: { name: NORA }, ort: ORT, von: "07:00", bis: "15:00",
      abgleich: "ok", akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" });
    await abrechnen();
    const karte = befundKarte({ anwesen: await sGet("state:anwesen", {}),
      ist: await sGet("state:ist", {}), durchfuehrung: {}, antraege: [], conf: {},
      zusatz: await sidecar() });
    const e = { name: NORA, id: K, weekTag: TAG, block: 0, tag: 0, pi: 0,
      sid: SID, monday: MONTAG_D, von: "07:00", bis: "15:00", net: 420,
      status: "geplant", funktion: "100 SI" };
    const rec = karte.istFuer(e);
    expect(rec.abrechnung.minuten, "le décompte voyage avec les heures").toBe(480);
    expect(rec.vorschlag.von, "la proposition part à côté, intacte").toBe("07:00");
    const r = istEinsatz(e, rec);
    expect(r.e.net, "c'est le décompte qui paie").toBe(480);
    expect(r.abrechnung).toBe(true);
  });

  it("« Einsatz nicht erfasst » : le décompte crée des heures là où il n'y en avait aucune", async () => {
    lohnManager();
    await zeitbefundRepository.abrechnungSetzen({ sid: SID, tag: MONTAG,
      person: { name: NORA, maId: MA_ID }, ort: ORT, minuten: 300,
      kategorie: "einsatz_nicht_erfasst",
      text: "Kurzeinsatz am Abend, nie im Plan gewesen",
      vorschlagMinuten: null, satzCentProStunde: SATZ,
      akteur: "Lohn (erfunden)", rolle: "lohn" });
    const karte = befundKarte({ anwesen: {}, ist: {}, durchfuehrung: {},
      antraege: [], conf: {}, zusatz: await sidecar() });
    const e = { name: NORA, id: K, weekTag: TAG, block: 0, tag: 0, pi: 0,
      sid: SID, monday: MONTAG_D, von: "", bis: "", net: 0,
      status: "geplant", funktion: "100 SI" };
    const rec = karte.istFuer(e);
    expect(rec.vorschlag, "il n'y avait RIEN, et ça se dit").toBe(null);
    expect(istEinsatz(e, rec).e.net).toBe(300);
  });

  it("RETIRER DES HEURES marche dans l'autre sens, zéro compris (clause 223)", async () => {
    lohnManager();
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG,
      person: { name: NORA }, ort: ORT, von: "07:00", bis: "15:00",
      abgleich: "ok", akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" });
    await zeitbefundRepository.abrechnungSetzen({ sid: SID, tag: MONTAG,
      person: { name: NORA, maId: MA_ID }, ort: ORT, minuten: 0,
      kategorie: "fehler_im_plan", text: "War an dem Tag gar nicht auf der Baustelle",
      vorschlagMinuten: 450, satzCentProStunde: SATZ,
      akteur: "Lohn (erfunden)", rolle: "lohn" });
    const karte = befundKarte({ anwesen: {}, ist: await sGet("state:ist", {}),
      durchfuehrung: {}, antraege: [], conf: {}, zusatz: await sidecar() });
    const e = { name: NORA, id: K, weekTag: TAG, block: 0, tag: 0, pi: 0,
      sid: SID, monday: MONTAG_D, von: "07:00", bis: "15:00", net: 420,
      status: "geplant", funktion: "100 SI" };
    const r = istEinsatz(e, karte.istFuer(e));
    expect(r.e.net, "zéro est une décision, pas un oubli").toBe(0);
    expect(r.abrechnung).toBe(true);
  });
});

// ============================================================
//  ③ LES TROIS REGARDS — CHACUN LE SIEN, ET CHACUN TRACÉ.
// ============================================================
describe("E4 ③ « sous l oeil attentif du geschaftfuhrer , teamleiter et l admin »", () => {
  it("chacun des trois marque le SIEN, et les deux autres restent ouverts", async () => {
    lohnManager();
    const a = await abrechnen();
    for (const [rolle, nom] of [["chefin", "GF (erfunden)"],
      ["teamleiter", "TL (erfunden)"], ["master", "Admin (erfunden)"]]) {
      setVerlaufAkteur({ name: nom, drole: rolle });
      await zeitbefundRepository.korrekturAlsGelesen({ id: ID, korrekturId: a.id,
        rolle, akteur: nom, kommentar: `Gesehen von ${rolle}` });
    }
    const z = (await sidecar())[ID];
    const e = z.korrekturen.find((k) => k.id === a.id);
    expect(Object.keys(e.gesehenVon).sort())
      .toEqual(["chefin", "master", "teamleiter"]);
    expect(e.gesehenVon.chefin.kommentar).toBe("Gesehen von chefin");
    expect(e.gesehenVon.teamleiter.von).toBe("TL (erfunden)");
  });

  it("UN REGARD N'ÉCRASE PAS L'AUTRE — c'était le défaut du `gesehen` unique", async () => {
    lohnManager();
    const a = await abrechnen();
    setVerlaufAkteur({ name: "GF (erfunden)", drole: "chefin" });
    await zeitbefundRepository.korrekturAlsGelesen({ id: ID, korrekturId: a.id,
      rolle: "chefin", akteur: "GF (erfunden)" });
    setVerlaufAkteur({ name: "TL (erfunden)", drole: "teamleiter" });
    const nach = await zeitbefundRepository.korrekturAlsGelesen({ id: ID,
      korrekturId: a.id, rolle: "teamleiter", akteur: "TL (erfunden)" });
    expect(nach.gesehenVon.chefin, "le premier regard a survécu au second").toBeTruthy();
    expect(nach.gesehen.rolle, "le champ d'hier porte toujours le dernier").toBe("teamleiter");
  });

  it("chaque regard laisse SA ligne de journal, et nomme ce qui reste ouvert", async () => {
    lohnManager();
    const a = await abrechnen();
    setVerlaufAkteur({ name: "GF (erfunden)", drole: "chefin" });
    await zeitbefundRepository.korrekturAlsGelesen({ id: ID, korrekturId: a.id,
      rolle: "chefin", akteur: "GF (erfunden)", kommentar: "Passt" });
    const l = (await eventlog()).find((x) => x.aktion === "zeitbefund_korrektur_gesehen");
    expect(l.details.rolle).toBe("chefin");
    expect(l.details.kommentar).toBe("Passt");
    expect([...l.details.offen].sort()).toEqual(["master", "teamleiter"]);
  });

  it("le Lohn-Manager ne peut pas se voir lui-même : son regard est REFUSÉ", async () => {
    lohnManager();
    const a = await abrechnen();
    await expect(zeitbefundRepository.korrekturAlsGelesen({ id: ID,
      korrekturId: a.id, rolle: "lohn", akteur: "Lohn (erfunden)" }))
      .rejects.toThrow(/gesehen/);
  });

  it("LE REGARD NE BLOQUE PAS LA PAIE : elle vaut déjà le décompte avant lui", async () => {
    lohnManager();
    await abrechnen();
    const karte = befundKarte({ anwesen: {}, ist: {}, durchfuehrung: {},
      antraege: [], conf: {}, zusatz: await sidecar() });
    const e = { name: NORA, id: K, weekTag: TAG, block: 0, tag: 0, pi: 0,
      sid: SID, monday: MONTAG_D, von: "07:00", bis: "15:00", net: 420,
      status: "geplant", funktion: "100 SI" };
    expect(istEinsatz(e, karte.istFuer(e)).e.net).toBe(480);
  });

  it("la clôture LISTE ce que les trois n'ont pas vu, et se tait quand ils l'ont vu", async () => {
    lohnManager();
    const a = await abrechnen();
    const befunde = async () => zeitbefundAus({ anwesen: {}, ist: {},
      durchfuehrung: {}, antraege: [], week: WOCHE, zusatz: await sidecar() });
    expect(ungeseheneAbrechnungen(await befunde(), { monat: "2026-09" }).length).toBe(1);
    for (const [rolle, nom] of [["chefin", "GF"], ["teamleiter", "TL"], ["master", "Ad"]]) {
      setVerlaufAkteur({ name: nom, drole: rolle });
      await zeitbefundRepository.korrekturAlsGelesen({ id: ID, korrekturId: a.id,
        rolle, akteur: nom });
    }
    expect(ungeseheneAbrechnungen(await befunde(), { monat: "2026-09" })).toEqual([]);
  });
});

// ============================================================
//  ④ LE MOIS CLOS REFUSE — ET IL NOMME CE QU'IL REFUSE.
// ============================================================
describe("E4 ④ « un mois clos ne se corrige plus »", () => {
  const schliessen = () => sSet("state:monatsabschluss", {
    "2026-09": { status: "geschlossen", ts: "2026-10-01T08:00:00.000Z",
      akteur: "Lohn (erfunden)" } });

  it("le Lohn-Manager est refusé par la garde EXISTANTE du §5.2", async () => {
    await schliessen();
    lohnManager();
    // `korrekturPruefen` ne compte pas `lohn` parmi les profils qui touchent
    // une Schicht close : ce refus-là existait avant l'update 16, et il reste.
    await expect(abrechnen()).rejects.toThrow(/Profil/);
    expect(await sidecar()).toEqual({});
  });

  it("LA GESCHÄFTSFÜHRUNG AUSSI, et c'est le verrou NEUF de l'update 16", async () => {
    // §5.2 laissait passer une correction motivée d'un profil autorisé : juste
    // pour une NOTE, qui n'ajoute pas d'euro. Un décompte commande la paie.
    await schliessen();
    setVerlaufAkteur({ name: "GF (erfunden)", drole: "chefin" });
    await expect(abrechnen({ akteur: "GF (erfunden)", rolle: "chefin" }))
      .rejects.toThrow(ABRECHNUNG_NACH_ABSCHLUSS);
    expect(await sidecar()).toEqual({});
  });

  it("LA NOTE, ELLE, PASSE ENCORE : le garde d'hier n'est pas affaibli", async () => {
    await schliessen();
    setVerlaufAkteur({ name: "GF (erfunden)", drole: "chefin" });
    const k = await zeitbefundRepository.korrigieren({ sid: SID, tag: MONTAG,
      person: { name: NORA }, ort: ORT, kategorie: "zeit_falsch",
      text: "40 Minuten zu viel erfasst", akteur: "GF (erfunden)", rolle: "chefin" });
    expect(k.kategorie).toBe("zeit_falsch");
    expect((await eventlog()).some((e) =>
      e.aktion === "zeitbefund_korrigiert_nach_abschluss")).toBe(true);
  });

  it("reprendre un décompte après la clôture est refusé de la même façon", async () => {
    lohnManager();
    const a = await abrechnen();
    await schliessen();
    setVerlaufAkteur({ name: "Admin (erfunden)", drole: "master" });
    await expect(zeitbefundRepository.abrechnungZuruecknehmen({ id: ID,
      abrechnungId: a.id, akteur: "Admin (erfunden)", rolle: "master",
      grund: "Zahl war falsch" })).rejects.toThrow(ABRECHNUNG_NACH_ABSCHLUSS);
  });

  it("un mois OUVERT ne change rien : le décompte de tous les jours reste", async () => {
    await sSet("state:monatsabschluss", { "2026-08": { status: "geschlossen" } });
    lohnManager();
    expect((await abrechnen()).minuten).toBe(480);
  });
});

// ============================================================
//  ⑤ LE CHEMIN DE RETOUR — CE QU'ON POSE, ON PEUT LE REPRENDRE.
// ============================================================
describe("E4 ⑤ une reprise exige son motif, et n'efface rien", () => {
  it("sans motif : refusée", async () => {
    lohnManager();
    const a = await abrechnen();
    await expect(zeitbefundRepository.abrechnungZuruecknehmen({ id: ID,
      abrechnungId: a.id, akteur: "Lohn", rolle: "lohn", grund: "  " }))
      .rejects.toThrow(/Grund/);
    expect(abrechnungVon((await sidecar())[ID]).minuten, "rien n'a bougé").toBe(480);
  });

  it("avec motif : la ligne RESTE, marquée, et la proposition reprend la main", async () => {
    lohnManager();
    await zeitbefundRepository.istSetzen({ sid: SID, tag: MONTAG,
      person: { name: NORA }, ort: ORT, von: "07:00", bis: "15:00",
      abgleich: "ok", akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" });
    const a = await abrechnen();
    await zeitbefundRepository.abrechnungZuruecknehmen({ id: ID, abrechnungId: a.id,
      akteur: "Lohn (erfunden)", rolle: "lohn", grund: "Der Teamleiter hat widersprochen" });
    const z = (await sidecar())[ID];
    expect(z.korrekturen.length, "append-only : la ligne est là").toBe(1);
    expect(z.korrekturen[0].zurueckgenommen.grund).toMatch(/widersprochen/);
    expect(abrechnungVon(z), "plus de décompte en vigueur").toBe(null);
    const karte = befundKarte({ anwesen: {}, ist: await sGet("state:ist", {}),
      durchfuehrung: {}, antraege: [], conf: {}, zusatz: z ? await sidecar() : {} });
    const e = { name: NORA, id: K, weekTag: TAG, block: 0, tag: 0, pi: 0,
      sid: SID, monday: MONTAG_D, von: "07:00", bis: "15:00", net: 420,
      status: "geplant", funktion: "100 SI" };
    expect(istEinsatz(e, karte.istFuer(e)).e.net, "la proposition repaie").toBe(450);
  });

  it("une reprise deux fois de suite est refusée, et le refus le dit", async () => {
    lohnManager();
    const a = await abrechnen();
    await zeitbefundRepository.abrechnungZuruecknehmen({ id: ID, abrechnungId: a.id,
      akteur: "Lohn", rolle: "lohn", grund: "Erster Rückzug" });
    await expect(zeitbefundRepository.abrechnungZuruecknehmen({ id: ID,
      abrechnungId: a.id, akteur: "Lohn", rolle: "lohn", grund: "Nochmal" }))
      .rejects.toThrow(ABRECHNUNG_UNBEKANNT);
  });

  it("la reprise laisse SA ligne de journal", async () => {
    lohnManager();
    const a = await abrechnen();
    await zeitbefundRepository.abrechnungZuruecknehmen({ id: ID, abrechnungId: a.id,
      akteur: "Lohn (erfunden)", rolle: "lohn", grund: "Zahl war falsch abgetippt" });
    const l = (await eventlog()).find((x) => x.aktion === "zeitbefund_abrechnung_zurueck");
    expect(l.vorher).toBe("480");
    expect(l.nachher).toBe("—");
    expect(l.grund).toMatch(/abgetippt/);
  });
});

// ============================================================
//  ⑥ L'ÉCRAN — LA DOUBLE VALEUR ARRIVE JUSQU'À LA LIGNE.
// ============================================================
describe("E4 ⑥ « la Statistik montre les heures corrigées comme telles »", () => {
  it("la ligne de la grille porte les DEUX nombres et l'écart", async () => {
    lohnManager();
    await abrechnen();
    const befunde = zeitbefundAus({ anwesen: {}, ist: {}, durchfuehrung: {},
      antraege: [], week: WOCHE, zusatz: await sidecar() });
    const zeilen = zeilenAus({ zeitbefunde: befunde, klaerungen: [],
      sicht: "lohn", saetzeCent: { [MA_ID]: SATZ } });
    const z = zeilen.find((x) => x.person.name === NORA);
    expect(z.doppel.vorschlag.minuten, "le plan : 7 h 30 nettes").toBe(450);
    expect(z.doppel.abrechnung.minuten).toBe(480);
    expect(z.doppel.massgeblich.quelle).toBe("abrechnung");
    expect(z.doppel.abweichung.minuten).toBe(60);
    expect(z.doppel.abweichung.euroCent).toBe(1850);
    expect(z.doppel.blick.offen.length, "les trois regards sont encore ouverts").toBe(3);
  });

  it("SANS TAUX DONNÉ, la minute se dit et l'euro reste inconnu", async () => {
    lohnManager();
    await zeitbefundRepository.abrechnungSetzen({ sid: SID, tag: MONTAG,
      person: { name: NORA, maId: MA_ID }, ort: ORT, minuten: 480,
      kategorie: "fehler_im_plan", text: "Plan zeigte die falsche Schicht",
      vorschlagMinuten: 420, akteur: "Lohn (erfunden)", rolle: "lohn" });
    const befunde = zeitbefundAus({ anwesen: {}, ist: {}, durchfuehrung: {},
      antraege: [], week: WOCHE, zusatz: await sidecar() });
    const z = zeilenAus({ zeitbefunde: befunde, klaerungen: [], sicht: "lohn" })
      .find((x) => x.person.name === NORA);
    expect(z.doppel.abweichung.minuten).toBe(60);
    expect(z.doppel.abweichung.euroCent,
      "un 0,00 € se lirait « ça ne coûte rien »").toBe(null);
  });

  it("sans décompte, la ligne dit la proposition et AUCUN écart", async () => {
    const befunde = zeitbefundAus({ anwesen: {}, ist: {}, durchfuehrung: {},
      antraege: [], week: WOCHE, zusatz: {} });
    const z = zeilenAus({ zeitbefunde: befunde, klaerungen: [], sicht: "lohn" })
      .find((x) => x.person.name === NORA);
    expect(z.doppel.abrechnung).toBe(null);
    expect(z.doppel.abweichung, "pas d'écart n'est pas un écart nul").toBe(null);
    expect(z.doppel.massgeblich.quelle).toBe("plan");
  });

  it("l'adaptateur pose `abrechnung` sur le Zeitbefund, et `null` sans décompte", async () => {
    const vide = zeitbefundAus({ anwesen: {}, ist: {}, durchfuehrung: {},
      antraege: [], week: WOCHE, zusatz: {} });
    expect(vide[0].abrechnung).toBe(null);
    lohnManager();
    await abrechnen();
    const plein = zeitbefundAus({ anwesen: {}, ist: {}, durchfuehrung: {},
      antraege: [], week: WOCHE, zusatz: await sidecar() });
    expect(doppelwert(plein[0]).abrechnung.minuten).toBe(480);
  });
});
