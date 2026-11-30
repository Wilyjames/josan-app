// ============================================================
//  30.11.2026 · ISTZEIT LOHN → MITARBEITER ① — LA CLOCHE AU MITARBEITER.
//
//  Constat (rouge sur eab71a3d38) : quand le Lohn-Manager corrige directement
//  l'Ist d'un Mitarbeiter (`istSetzen`, rôle lohn) ou décompte sa journée
//  (`abrechnungSetzen`), les cloches partent vers dispo:einsatzleiter,
//  dispo:lohn, GF, Teamleiter, Admin — AUCUNE vers `ma:<id>`.
//  Après : sous read_from["zeitbefund:ma_lohn_glocke_1130"] = "an", une cloche
//  `info` « Deine Zeit am TT.MM.JJJJ wurde von der Lohnbuchhaltung (chefin : von der Geschäftsführung, sonst : vom Büro) korrigiert
//  / abgerechnet », sans montant ni minutes, vers ma:<maId>, onglet Stunden ;
//  AUS (défaut) = aucune cloche de plus. Le Mitarbeiter lui-même, l'Einsatz-
//  leitung, la même heure reposée, une case sans maId : aucune cloche au MA.
//  MONDE INVENTÉ (aucun nom réel), aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const glocken = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { glocken.push(n); return n; }, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { zeitbefundRepository } = await import("../repository.js");
const { eKey } = await import("../adapter.js");

const SCHALTER = "zeitbefund:ma_lohn_glocke_1130";
const NAME = "Testperson Erfunden";
const MA_ID = "ma-erf-1130";
const ORT = { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 };
const K = eKey(ORT.weekTag, ORT.bi, ORT.d, ORT.pi);
const FALL = { sid: "S-1130", tag: "2026-11-10", person: { name: NAME, maId: MA_ID }, ort: ORT };
const LOHN = { akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
/** La case telle que le Mitarbeiter l'a déclarée (saveIst : st « offen », meldung). */
const GEMELDET = { von: "07:00", bis: "15:30", st: "offen", ts: "2026-11-10T17:00:00.000Z", maId: MA_ID, name: NAME,
  meldung: { von: "07:00", bis: "15:30", wer: NAME, ts: "2026-11-10T17:00:00.000Z" } };

/** Les cloches partent en tâche de fond : on laisse la file se vider. */
const ruhe = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };
const anMa = () => glocken.filter((g) => String(g.an || "").startsWith("ma:"));

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  glocken.length = 0;
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });
  setSchreibRechteAktuell(null);
  _readFromFuerBank({ [SCHALTER]: "an" });
  await sSet("state:ist", { [K]: { ...GEMELDET } });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); _readFromFuerBank(null); });

describe("① Istzeit Lohn → MA : la correction directe du Lohn-Manager sonne chez le Mitarbeiter", () => {
  it("le Lohn corrige 07:00–15:30 → 07:00–14:00 : une cloche info à ma:<id>, le jour en allemand, sans montant", async () => {
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "14:00", ...LOHN });
    await ruhe();
    const ma = anMa();
    expect(ma).toHaveLength(1);
    expect(ma[0]).toMatchObject({ an: "ma:" + MA_ID, prioritaet: "info", ziel: { tab: "stunden" } });
    expect(ma[0].text).toBe("Deine Zeit am 10.11.2026 wurde von der Lohnbuchhaltung korrigiert: 07:00–14:00.");
    expect(ma[0].text).not.toMatch(/€|EUR|Cent|\bh\b|Std/);
    expect(ma[0].id).toBe("ma-ist-lohn:" + K);
    // la Meldung du MA reste sous `meldung`, le tampon est posé : rien de la porte n'a changé
    const zelle = (await sGet("state:ist", {}))[K];
    expect(zelle).toMatchObject({ von: "07:00", bis: "14:00", meldung: { von: "07:00", bis: "15:30" } });
    expect(zelle.geprueft && zelle.geprueft.rolle).toBe("lohn");
  });

  it("le texte suit le rôle qui corrige : chefin → Geschäftsführung, master → Büro (décision de la coordination, 30.11)", async () => {
    for (const [rolle, wer] of [["chefin", "von der Geschäftsführung"], ["master", "vom Büro"]]) {
      await sSet("state:ist", { [K]: { ...GEMELDET } });
      glocken.length = 0;
      setVerlaufAkteur({ name: "Büro (erfunden)", drole: rolle });
      await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "14:00", akteur: "Büro (erfunden)", rolle, kanal: "lohn" });
      await ruhe();
      expect(anMa().map((g) => g.text), rolle).toEqual([`Deine Zeit am 10.11.2026 wurde ${wer} korrigiert: 07:00–14:00.`]);
    }
  });

  it("le Lohn ne fait que tamponner la même heure : aucune cloche au MA", async () => {
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:30", abgleich: "offen", ...LOHN });
    await ruhe();
    expect(anMa()).toEqual([]);
    expect((await sGet("state:ist", {}))[K].geprueft).toBeTruthy();
  });

  it("l'Einsatzleitung corrige (pas de tampon) : aucune cloche au MA", async () => {
    setVerlaufAkteur({ name: "Einsatzleitung (erfunden)", drole: "einsatzleiter" });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "14:00", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" });
    await ruhe();
    expect(anMa()).toEqual([]);
  });

  it("clé AUS (défaut) : aucune cloche au MA, les cloches d'hier inchangées", async () => {
    _readFromFuerBank(null);
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "14:00", abgleich: "offen", ...LOHN });   // la marque que l'écran pose (abgleichBeimSpeichern)
    await ruhe();
    expect(anMa()).toEqual([]);
    expect(glocken.map((g) => g.an)).toEqual(["dispo:einsatzleiter"]);
  });

  it("sans maId connu (ni case, ni personne) : aucune cloche — on ne devine pas un destinataire par le nom", async () => {
    await sSet("state:ist", { [K]: { ...GEMELDET, maId: undefined } });
    await zeitbefundRepository.istSetzen({ ...FALL, person: { name: NAME }, von: "07:00", bis: "14:00", ...LOHN });
    await ruhe();
    expect(anMa()).toEqual([]);
  });
});

describe("① Istzeit Lohn → MA : le décompte du Lohn-Manager sonne chez le Mitarbeiter", () => {
  const ABR = { minuten: 420, kategorie: "sonstiges", text: "wie vor Ort (erfunden)", vorschlagMinuten: 450, funktion: "999 Büro", ...LOHN };

  it("un décompte : une cloche info à ma:<id>, sans minutes ni montant ; les trois regards d'hier restent", async () => {
    const eintrag = await zeitbefundRepository.abrechnungSetzen({ ...FALL, ...ABR });
    await ruhe();
    const ma = anMa();
    expect(ma).toHaveLength(1);
    expect(ma[0]).toMatchObject({ an: "ma:" + MA_ID, prioritaet: "info", id: "ma-zeit-abgerechnet:" + eintrag.id, ziel: { tab: "stunden" } });
    expect(ma[0].text).toBe("Deine Zeit am 10.11.2026 wurde von der Lohnbuchhaltung abgerechnet.");
    expect(ma[0].text).not.toMatch(/420|450|7:00|€|Cent/);
    expect(glocken.filter((g) => g.typ === "zeitbefund_abgerechnet")).toHaveLength(3);
  });

  it("le texte suit le rôle qui décompte : chefin → Geschäftsführung, master → Büro", async () => {
    for (const [rolle, wer] of [["chefin", "von der Geschäftsführung"], ["master", "vom Büro"]]) {
      glocken.length = 0;
      setVerlaufAkteur({ name: "Büro (erfunden)", drole: rolle });
      await zeitbefundRepository.abrechnungSetzen({ ...FALL, ...ABR, akteur: "Büro (erfunden)", rolle });
      await ruhe();
      expect(anMa().map((g) => g.text), rolle).toEqual([`Deine Zeit am 10.11.2026 wurde ${wer} abgerechnet.`]);
    }
  });

  it("le maId vient de la case quand la personne n'en porte pas", async () => {
    await zeitbefundRepository.abrechnungSetzen({ ...FALL, person: { name: NAME }, ...ABR });
    await ruhe();
    expect(anMa().map((g) => g.an)).toEqual(["ma:" + MA_ID]);
  });

  it("clé AUS : aucune cloche au MA", async () => {
    _readFromFuerBank(null);
    await zeitbefundRepository.abrechnungSetzen({ ...FALL, ...ABR });
    await ruhe();
    expect(anMa()).toEqual([]);
  });
});
