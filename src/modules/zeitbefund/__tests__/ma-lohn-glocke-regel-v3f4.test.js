// ============================================================
//  30.11.2026 · VAGUE 3, LOT F4 ① — ISTZEIT : UNE SEULE RÈGLE POUR LA CLOCHE ET LA MARQUE.
//
//  Constat (relecture d'Istzeit Lohn → MA, train53 @264be35ca3, clé zeitbefund:ma_lohn_glocke_1130 AN) :
//   · la cloche « Zeit korrigiert » comparait l'heure d'avant et la nouvelle, PAUSE comprise, et partait
//     même sans Meldung du MA ; la marque « … korrigiert » comparait la Meldung à l'heure, sans la pause ;
//   · d'où trois écarts : (a) une pause seule sonne « korrigiert » sans marque ; (b) un effacement sonne
//     « korrigiert. » sans heure ; (c) une saisie du Lohn sans Meldung sonne « korrigiert » sans marque ;
//   · « Vom Lohn-Manager geprüft — nur lesend » ne suivait pas le rôle qui a tamponné.
//  Après : la cloche sonne SI ET SEULEMENT SI la marque apparaît ou change d'heure (korrekturGemeldet),
//  toujours avec l'heure corrigée ; le libellé « geprüft » suit korrekturStelle.
//  Aucune heure de paie n'est lue ni changée : la porte istSetzen écrit la même case qu'avant (vérifié ici).
//  MONDE INVENTÉ (aucun nom réel), aucun réseau.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const glocken = [], zurueck = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { glocken.push(n); return n; }, zurueckziehen: async (id) => { zurueck.push(id); }, zurueckziehenAlle: async () => {} } };
});

const { MEM, setDemo, setGlobalDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../../lib/roles.js");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { zeitbefundRepository } = await import("../repository.js");
const { eKey } = await import("../adapter.js");
const sicht = await import("../maLohnSicht.js");

const SCHALTER = "zeitbefund:ma_lohn_glocke_1130";
const NAME = "Testperson Erfunden";
const MA_ID = "ma-erf-v3f4";
const ORT = { weekTag: "09.11-15.11.26", bi: 0, d: 1, pi: 0 };
const K = eKey(ORT.weekTag, ORT.bi, ORT.d, ORT.pi);
const FALL = { sid: "S-V3F4", tag: "2026-11-10", person: { name: NAME, maId: MA_ID }, ort: ORT };
const LOHN = { akteur: "Lohn (erfunden)", rolle: "lohn", kanal: "lohn" };
const GEMELDET = { von: "07:00", bis: "15:30", st: "offen", ts: "2026-11-10T17:00:00.000Z", maId: MA_ID, name: NAME,
  meldung: { von: "07:00", bis: "15:30", wer: NAME, ts: "2026-11-10T17:00:00.000Z" } };
const STEMPEL = { von: "Lohn (erfunden)", rolle: "lohn", am: "2026-11-11T08:00:00.000Z" };
/** Déjà corrigée par le Lohn : 07:00–15:30 déclaré → 07:00–14:00, tamponnée. */
const KORRIGIERT = { ...GEMELDET, bis: "14:00", pause: 30, geprueft: STEMPEL };

const ruhe = async () => { for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0)); };
const anMa = () => glocken.filter((g) => String(g.an || "").startsWith("ma:"));
const zelle = async () => (await sGet("state:ist", {}))[K];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  glocken.length = 0; zurueck.length = 0;
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });
  setSchreibRechteAktuell(null);
  _readFromFuerBank({ [SCHALTER]: "an" });
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); _readFromFuerBank(null); });

describe("F4 ① les trois écarts : plus de cloche sans marque", () => {
  it("(a) le Lohn ne change que la pause d'une case déjà corrigée : aucune cloche, et aucune marque nouvelle", async () => {
    await sSet("state:ist", { [K]: { ...KORRIGIERT } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "14:00", pause: 45, ...LOHN });
    await ruhe();
    expect(anMa()).toEqual([]);
    const c = await zelle();
    expect(c.pause, "la porte a bien écrit la pause (rien de la paie n'a changé de chemin)").toBe(45);
    expect(sicht.lohnKorrektur(c).ist).toEqual({ von: "07:00", bis: "14:00" });
  });

  it("(a') le Lohn ne change que la pause d'une case déclarée, sans toucher l'heure : aucune cloche, aucune marque", async () => {
    await sSet("state:ist", { [K]: { ...GEMELDET } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:30", pause: 60, ...LOHN });
    await ruhe();
    expect(anMa()).toEqual([]);
    expect(sicht.lohnKorrektur(await zelle())).toBe(null);
  });

  it("(b) le Lohn efface la case : aucune cloche « korrigiert » sans heure", async () => {
    await sSet("state:ist", { [K]: { ...KORRIGIERT } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "", bis: "", ...LOHN });
    await ruhe();
    expect(anMa()).toEqual([]);
    expect(await zelle() ?? null, "la case est retirée").toBe(null);
  });

  it("(c) le Lohn saisit une heure là où le MA n'a rien déclaré : aucune cloche « korrigiert », aucune marque", async () => {
    await sSet("state:ist", {});
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "14:00", ...LOHN });
    await ruhe();
    expect(anMa()).toEqual([]);
    const c = await zelle();
    expect(c && c.geprueft && c.geprueft.rolle).toBe("lohn");
    expect(sicht.lohnKorrektur(c)).toBe(null);
  });

  it("une vraie correction sonne toujours, avec l'heure, et la marque est là", async () => {
    await sSet("state:ist", { [K]: { ...GEMELDET } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "14:00", ...LOHN });
    await ruhe();
    expect(anMa().map((g) => g.text)).toEqual(["Deine Zeit am 10.11.2026 wurde von der Lohnbuchhaltung korrigiert: 07:00–14:00."]);
    expect(sicht.lohnKorrektur(await zelle()).label).toBe("von der Lohnbuchhaltung korrigiert");
  });

  it("une seconde correction vers une AUTRE heure sonne à nouveau ; la même heure reposée avec une autre pause, non", async () => {
    await sSet("state:ist", { [K]: { ...KORRIGIERT } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "13:00", pause: 30, ...LOHN });
    await ruhe();
    expect(anMa().map((g) => g.text)).toEqual(["Deine Zeit am 10.11.2026 wurde von der Lohnbuchhaltung korrigiert: 07:00–13:00."]);
  });

  it("le Lohn remet l'heure de la Meldung : la marque s'en va, aucune cloche « korrigiert »", async () => {
    await sSet("state:ist", { [K]: { ...KORRIGIERT } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:30", pause: 30, ...LOHN });
    await ruhe();
    expect(anMa()).toEqual([]);
    expect(sicht.lohnKorrektur(await zelle())).toBe(null);
  });
});

describe("F4 ① cloche ⇔ marque : la marque partie, la cloche part", () => {
  it("le Lohn remet l'heure de la Meldung : la cloche « korrigiert » d'avant est retirée", async () => {
    await sSet("state:ist", { [K]: { ...KORRIGIERT } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "15:30", pause: 30, ...LOHN });
    await ruhe();
    expect(zurueck).toEqual(["ma-ist-lohn:" + K]);
  });
  it("le Lohn efface une case corrigée : la cloche est retirée", async () => {
    await sSet("state:ist", { [K]: { ...KORRIGIERT } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "", bis: "", ...LOHN });
    await ruhe();
    expect(zurueck).toEqual(["ma-ist-lohn:" + K]);
  });
  it("une pause seule sur une case corrigée : la marque reste, rien n'est retiré", async () => {
    await sSet("state:ist", { [K]: { ...KORRIGIERT } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "07:00", bis: "14:00", pause: 45, ...LOHN });
    await ruhe();
    expect(zurueck).toEqual([]);
  });
  it("clé AUS : rien n'est retiré", async () => {
    _readFromFuerBank(null);
    await sSet("state:ist", { [K]: { ...KORRIGIERT } });
    await zeitbefundRepository.istSetzen({ ...FALL, von: "", bis: "", ...LOHN });
    await ruhe();
    expect(zurueck).toEqual([]);
  });
  it("chaque correction porte son tampon (daten.am) : un avis neuf, que la garde 1064 n'avale pas", () => {
    const g = sicht.korrekturGlocke({ k: K, maId: MA_ID, tag: "2026-11-10", vorher: GEMELDET, wert: { ...GEMELDET, bis: "14:00" }, stempel: STEMPEL });
    expect(g.daten).toEqual({ am: STEMPEL.am });
  });
});

describe("F4 ① la règle partagée, pure : cloche ⇔ marque nouvelle", () => {
  const glocke = (vorher, wert, stempel = STEMPEL) => sicht.korrekturGlocke({ k: K, maId: MA_ID, tag: "2026-11-10", vorher, wert, stempel });
  const nachMitStempel = (w) => (w ? { ...w, geprueft: STEMPEL } : null);
  const faelle = [
    ["déclarée → corrigée", GEMELDET, { ...GEMELDET, bis: "14:00" }],
    ["déclarée → même heure tamponnée", GEMELDET, { ...GEMELDET }],
    ["déclarée → pause seule", GEMELDET, { ...GEMELDET, pause: 45 }],
    ["corrigée → pause seule", KORRIGIERT, { ...KORRIGIERT, pause: 60 }],
    ["corrigée → autre heure", KORRIGIERT, { ...KORRIGIERT, bis: "13:00" }],
    ["corrigée → effacée", KORRIGIERT, null],
    ["vide → saisie du Lohn", null, { von: "07:00", bis: "14:00", maId: MA_ID }],
    ["déclarée → bis vidé", GEMELDET, { ...GEMELDET, bis: "" }],
  ];
  for (const [name, vorher, wert] of faelle) {
    it(name, () => {
      const g = glocke(vorher, wert);
      const marke = wert ? sicht.lohnKorrektur(nachMitStempel(wert)) : null;
      const markeVorher = vorher ? sicht.lohnKorrektur(vorher) : null;
      const neueMarke = !!marke && !(markeVorher && markeVorher.ist.von === marke.ist.von && markeVorher.ist.bis === marke.ist.bis);
      expect(!!g, "cloche ⇔ marque nouvelle").toBe(neueMarke);
      if (g) expect(g.text).toMatch(/korrigiert: \d\d:\d\d–\d\d:\d\d\.$/);
    });
  }
  it("sans tampon (Einsatzleitung) : jamais de cloche", () => {
    expect(glocke(GEMELDET, { ...GEMELDET, bis: "14:00" }, null)).toBe(null);
  });
});

describe("F4 ① « geprüft — nur lesend » suit le rôle qui a tamponné", () => {
  it("lohn / chefin / master ou autre", () => {
    expect(sicht.maIstGeprueftLesen("lohn")).toBe("Von der Lohnbuchhaltung geprüft — nur lesend");
    expect(sicht.maIstGeprueftLesen("chefin")).toBe("Von der Geschäftsführung geprüft — nur lesend");
    expect(sicht.maIstGeprueftLesen("master")).toBe("Vom Büro geprüft — nur lesend");
    expect(sicht.maIstGeprueftLesen("")).toBe("Vom Büro geprüft — nur lesend");
    expect(sicht.MA_IST_GEPRUEFT_LESEN).not.toMatch(/Lohn-Manager/);
  });
  it("maIstLage porte le libellé de la case (les trois écrans du MA le lisent)", () => {
    expect(sicht.maIstLage({ ...KORRIGIERT, geprueft: { ...STEMPEL, rolle: "chefin" } }).lesen).toBe("Von der Geschäftsführung geprüft — nur lesend");
    expect(sicht.maIstLage(GEMELDET).lesen).toBe(null);
  });
});
