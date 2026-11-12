import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  22.10.2026 · ORDRE DE LE PROPRIÉTAIRE (23 h, ses mots) : « le lohnmanager peut
//  pouvoir einstellen le Azk manuellement ». Répartition du coordinateur
//  cloud (23 h 20) : chantier Istzeiten — « une ligne de correction motivée,
//  visible, journalisée au Verlauf, jamais d'effacement de l'historique ;
//  solde = Istzeiten + corrections ».
//
//  Ce banc tient LA PORTE et LE SOLDE :
//   ① sans grund, refus en toutes lettres — rien n'est écrit (la leçon de
//      sonderfall.aufheben, prise AVANT la porte cette fois) ;
//   ② la garde du Bereich lohn : le Lohnbüro écrit, un profil étranger est
//      refusé avec son motif ;
//   ③ APPEND-ONLY : la reprise d'une correction ne l'efface pas, elle la
//      MARQUE (zurueckgenommen, motivé) — l'historique reste lisible ;
//   ④ mois clos refusé (c'est le compte qui nourrit la paie) ;
//   ⑤ la trace vit au Verlauf (azk_korrektur_gesetzt / _zurueckgenommen),
//      et la cloche part chez le Mitarbeiter touché ;
//   ⑥ LE SOLDE : nachweisMonat plie la correction dans l'AZK du mois —
//      korrektur porté, neu = vormonat + aufbau − abbau + korrektur, et le
//      contrôle azkKette reste VRAI (l'invariant s'étend, il ne se tait pas) ;
//   ⑦ LA CHAÎNE : le mois suivant hérite du solde corrigé (azkVormonatAuto) ;
//   ⑧ LE JOURNAL : la correction est un MOUVEMENT du journal AZK — date,
//      heures, motif, auteur, solde avant/après (Bloc 12) ;
//   ⑨ une correction reprise ne compte plus — mais sa ligne d'histoire reste.
//
//  DONNÉES INVENTÉES : « P-SIM5-AZK », novembre 2026 (après le Stichtag du
//  plancher pour ne rien mélanger : ici on mesure le COMPTE-TEMPS, pas l'€).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat, azkVormonatAuto, azkJournalFuer } from "../nachweis.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  const gesendet = [];
  return { ...echt, __gesendet: gesendet,
    notificationsRepository: { ...echt.notificationsRepository,
      sende: async (n) => { gesendet.push(n); return n; }, zurueckziehen: async () => {} } };
});
const { azkKorrekturRepository, azkKorrekturenFuer, AZK_GRUND_FEHLT }
  = await import("../azk.js");
const { __gesendet } = await import("../../notifications/repository.js");

const NAME = "P-SIM5-AZK";
const MA_ID = "m-azk-9";
const SD = normSd({
  mitarbeiter: [{ id: MA_ID, name: NAME, vertrag: "vollzeit_168" }],
  loehne: { [MA_ID]: { std: 20 } },
  zuschlaege: { regeln: [], feiertage: [] },
});
// UNE journée de 8 h en novembre : Ist 8 h, Soll 168 h → Abbau 160, neu −160.
const EINSAETZE = [{ id: "azk-0", name: NAME,
  monday: new Date("2026-11-02T00:00:00.000Z").toISOString(), tag: 0,
  funktion: "225 ARB W", von: "06:00", bis: "14:30", net: 480,
  baustelle: "Speyer Bf", wirk: statusWirkung(""), uhrzeit: "06:00-14:30",
  date: new Date(Date.UTC(2026, 10, 2)) }];

const lohnbuero = () => setVerlaufAkteur({ person: "Lora Lohn", drole: "lohn" });
const korrigieren = (zusatz = {}) => azkKorrekturRepository.korrigieren({
  maId: MA_ID, name: NAME, monat: "2026-11", bereich: "baustelle",
  stunden: 12.5, grund: "Übernahme Altkonto aus Papierliste",
  akteur: "Lora Lohn", ...zusatz });

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  __gesendet.length = 0;
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("la porte du réglage manuel de l'AZK (ordre du 22.10, 23 h)", () => {
  it("① sans grund : refus en toutes lettres, rien n'est écrit", async () => {
    lohnbuero();
    await expect(korrigieren({ grund: "  " })).rejects.toThrow(AZK_GRUND_FEHLT);
    expect(await azkKorrekturRepository.alle()).toEqual([]);
  });

  it("② la garde du Bereich lohn : le Lohnbüro écrit, le Fuhrpark est refusé", async () => {
    lohnbuero();
    const r = await korrigieren();
    expect(r.monat).toBe("2026-11");
    setVerlaufAkteur({ person: "Frank Fuhrpark", drole: "fuhrpark" });
    await expect(korrigieren()).rejects.toThrow(/Keine Berechtigung/);
  });

  it("③ append-only : la reprise MARQUE, elle n'efface jamais", async () => {
    lohnbuero();
    const r = await korrigieren();
    await expect(azkKorrekturRepository.zuruecknehmen({ id: r.id, grund: " " }))
      .rejects.toThrow(AZK_GRUND_FEHLT);
    await azkKorrekturRepository.zuruecknehmen({ id: r.id,
      grund: "Doppelt erfasst", akteur: "Lora Lohn" });
    const alle = await azkKorrekturRepository.alle();
    expect(alle.length, "la ligne reste — l'historique ne s'efface pas").toBe(1);
    expect(alle[0].zurueckgenommen && alle[0].zurueckgenommen.grund).toBe("Doppelt erfasst");
    // …et le coupeur d'un compte REND aussi la ligne reprise : c'est le
    // LECTEUR (nachweis.js) qui l'écarte du solde, pas le filtre.
    expect(azkKorrekturenFuer(alle, { maId: MA_ID, bereich: "baustelle" }).length).toBe(1);
    // reprise d'une ligne déjà reprise : refus, pas un second marquage
    await expect(azkKorrekturRepository.zuruecknehmen({ id: r.id,
      grund: "nochmal", akteur: "Lora Lohn" })).rejects.toThrow(/bereits zurückgenommen/);
  });

  it("③ter double clic : le rejeu du MÊME contenu dans la minute ne pose pas deux lignes", async () => {
    // La garde de contenu du train 4 (didem-19, forme tranchée par le propriétaire
    // pour buero le 14-16.10) : égalité ENTIÈRE dans la minute → la porte
    // REND la ligne déjà écrite (wiederholung), rien ne s'empile. Deux
    // corrections voulues à plus d'une minute d'écart restent deux lignes.
    lohnbuero();
    const a = await korrigieren();
    const b = await korrigieren();
    expect(b.wiederholung, "le second clic retombe sur la même ligne").toBe(true);
    expect(b.id).toBe(a.id);
    expect((await azkKorrekturRepository.alle()).length).toBe(1);
    // un CONTENU différent, lui, s'ajoute — c'est un geste voulu
    const c = await korrigieren({ stunden: -4, grund: "Abzug Altkonto" });
    expect(c.wiederholung).toBeUndefined();
    expect((await azkKorrekturRepository.alle()).length).toBe(2);
  });

  it("④ mois clos : refus — le compte nourrit la paie", async () => {
    lohnbuero();
    // Un mois FUTUR ne se ferme pas (garde d'abschluss) : le clos se mesure
    // sur septembre, déjà passé — la porte AZK, elle, refuse TOUT mois clos.
    const { abschlussRepository } = await import("../../abschluss/repository.js");
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Chefin", rolle: "chefin" });
    await expect(korrigieren({ monat: "2026-09" })).rejects.toThrow(/geschlossen/);
  });

  it("⑤ la trace au Verlauf, la cloche chez le Mitarbeiter", async () => {
    lohnbuero();
    const r = await korrigieren();
    await azkKorrekturRepository.zuruecknehmen({ id: r.id,
      grund: "Doppelt erfasst", akteur: "Lora Lohn" });
    const akten = (await verlaufListe()).filter((a) => a && String(a.aktion || "").startsWith("azk_korrektur_"));
    expect(akten.map((a) => a.aktion).sort())
      .toEqual(["azk_korrektur_gesetzt", "azk_korrektur_zurueckgenommen"]);
    expect(akten.find((a) => a.aktion === "azk_korrektur_gesetzt").nachher)
      .toContain("12,5");
    expect(__gesendet.some((n) => n.an === "ma:" + MA_ID && n.typ === "azk_korrektur"),
      "l'homme dont le compte-temps bouge l'apprend par la cloche").toBe(true);
  });
});

describe("le solde = Istzeiten + corrections (ordre du 22.10, 23 h 20)", () => {
  const KORR = [{ id: "k1", maId: MA_ID, name: NAME, bereich: "baustelle",
    monat: "2026-11", stunden: 12.5, grund: "Übernahme Altkonto",
    akteur: "Lora Lohn", ts: "2026-11-05T10:00:00.000Z", zurueckgenommen: null }];

  it("⑥ nachweisMonat plie la correction dans l'AZK — et azkKette reste VRAI", () => {
    const ohne = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD,
      einsaetze: EINSAETZE, ist: {} });
    expect(ohne.azk.neu, "sans correction : Abbau 160 → −160").toBe(-160);
    const mit = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD,
      einsaetze: EINSAETZE, ist: {}, azkKorrekturen: KORR });
    expect(mit.azk.korrektur).toBe(12.5);
    expect(mit.azk.neu, "solde = Istzeiten + corrections").toBe(-147.5);
    expect(mit.kontrollen.azkKette, "l'invariant s'étend, il ne se tait pas").toBe(true);
    // une correction REPRISE ne compte plus (⑨) — mais la liste la garde
    const zurueck = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD,
      einsaetze: EINSAETZE, ist: {},
      azkKorrekturen: [{ ...KORR[0], zurueckgenommen: { grund: "doppelt" } }] });
    expect(zurueck.azk.korrektur || 0).toBe(0);
    expect(zurueck.azk.neu).toBe(-160);
  });

  it("⑦ la chaîne : décembre hérite du solde corrigé de novembre", () => {
    const vm = azkVormonatAuto({ monat: "2026-12", name: NAME, sd: SD,
      einsaetze: EINSAETZE, maId: MA_ID, ist: {}, azkKorrekturen: KORR });
    expect(vm, "le NEU corrigé de novembre EST le Vormonat de décembre").toBe(-147.5);
  });

  it("⑧ le journal porte la correction : date, heures, motif, auteur, davor/danach", () => {
    const j = azkJournalFuer({ name: NAME, sd: SD, einsaetze: EINSAETZE,
      maId: MA_ID, bisMonat: "2026-12", ist: {}, azkKorrekturen: KORR });
    const zeile = j.find((z) => z.art === "korrektur-zeile");
    expect(zeile, "la correction est un MOUVEMENT du journal (Bloc 12)").toBeTruthy();
    expect(zeile.stunden).toBe(12.5);
    expect(zeile.richtung).toBe("+");
    expect(zeile.grund).toBe("Übernahme Altkonto");
    expect(zeile.autor).toBe("Lora Lohn");
    expect(zeile.danach - zeile.davor).toBeCloseTo(12.5, 2);
    // et la chaîne du journal se referme sur le même solde que le panneau
    expect(j[j.length - 1].danach).toBe(-147.5);
  });
});
