// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, n°188 D « handfahrten-glocken », constat Projektierung n°1, 2, 3, 4) — BANC ROUGE PUIS VERT.
//  Clé NEUVE AUS fahrgemeinschaft:handfahrten_glocken_1121 (décision F3). Backend KV réel des cloches. DONNÉES INVENTÉES.
//   n°1 : conducteur constaté absent alors que sa voiture n'est qu'une Handfahrt → la Dispo l'apprend ; le constat démenti la retire ;
//   n°2 : Handfahrt angelegt → le conducteur désigné l'apprend ;
//   n°3 : Handfahrt geändert (heure, Treffpunkt, jour, conducteur) → l'équipage l'apprend ; l'ancien conducteur aussi ;
//   n°4 : Handfahrt gelöscht / wiederhergestellt → l'équipage l'apprend.
//  Contre-cas : un patch qui ne change rien ne sonne pas. Porte muette : une cloche qui ne répond pas ne retient aucun geste.
//  Témoins AUS (absente, "", "aus", "ein", true, "AN") : aucune de ces cloches. Morsure : BANC_MORSURE=1.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import { fahrgemeinschaftRepository as R, fahrerAusgefallen, fahrerZurueck, _fgGlockenRuhe } from "../../modules/fahrgemeinschaft/repository.js";
import { notificationsRepository, _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const K = "fahrgemeinschaft:handfahrten_glocken_1121";
const ALT = "fahrgemeinschaft:handfahrten_ma";   // « an » en prod : la clé du 07-B-01 seule n'allume RIEN de ce lot
const AN = process.env.BANC_MORSURE === "1" ? "aus" : "an";
const TAG = "2026-11-25";
const MA = (id) => ({ art: "ma", id });
const DISPO = { art: "dispo", drole: "fahrgemeinschaft" };
const PRAEFIXE = ["fahrt-angelegt:", "fahrt-geaendert:", "fahrt-fahrer-weg:", "fahrt-geloescht:", "fahrt-wieder:", "fahrt-fahrer-fehlt:"];
const ruhe = async () => { await _fgGlockenRuhe(); await new Promise((r) => { setTimeout(r, 10); }); };
const ids = async (wer) => (await _kvBackend.list(wer)).map((n) => n.id);
const hat = async (wer, praefix) => (await ids(wer)).some((i) => String(i).startsWith(praefix));
const meine = async (wer) => (await ids(wer)).filter((i) => PRAEFIXE.some((p) => String(i).startsWith(p)));
const anlegen = async (bs = "BS-Bank") => { const f = await R.anlegen({ datum: TAG, baustelle: bs, abfahrtZeit: "06:30", abfahrtOrt: "Hof", fahrerId: "F1", fahrerName: "P-Bank-Fahrer", plaetze: 4 }, "Dispo-Bank"); await ruhe(); return f; };
const mitM1 = async () => { const f = await anlegen(); await R.einsteigen(f.id, { maId: "M1", name: "P-Bank-Mit" }, "Dispo-Bank"); await ruhe(); return f; };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Dispo-Bank", rolle: "disposition", drole: "einsatzleiter" });
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

async function alleGesten() {
  const f = await mitM1();
  await R.aendern(f.id, { abfahrtZeit: "07:00" }, "Dispo-Bank"); await ruhe();
  await R.aendern(f.id, { fahrerId: "B2", fahrerName: "P-Bank-Zwei" }, "Dispo-Bank"); await ruhe();
  await R.loeschen(f.id, "Dispo-Bank", "Baustelle zu"); await ruhe();
  await R.wiederherstellen(f.id, "Dispo-Bank", "doch offen"); await ruhe();
  const g = await anlegen("BS-Bank-2");
  await fahrerAusgefallen("F1", TAG, { grund: "Schicht nicht durchgeführt", akteur: "Bank" }); await ruhe();
  const fehltVorZurueck = await hat(DISPO, `fahrt-fahrer-fehlt:F1:${TAG}`);
  await fahrerZurueck("F1", TAG, { akteur: "Bank" }); await ruhe();
  void g;
  return { fehltVorZurueck, f1: await meine(MA("F1")), m1: await meine(MA("M1")), b2: await meine(MA("B2")), dispo: await meine(DISPO) };
}

describe("n°188 D · handfahrten-glocken — la Handfahrt sonne comme la FG (clé neuve « an »)", () => {
  it("n°2 : Handfahrt angelegt → le conducteur désigné l'apprend", async () => {
    _readFromFuerBank({ [K]: AN });
    const f = await anlegen();
    expect(await hat(MA("F1"), `fahrt-angelegt:${f.id}:F1`), "conducteur").toBe(true);
  });
  it("n°3 : heure changée → conducteur et passager l'apprennent", async () => {
    _readFromFuerBank({ [K]: AN });
    const f = await mitM1();
    await R.aendern(f.id, { abfahrtZeit: "07:00" }, "Dispo-Bank"); await ruhe();
    expect(await hat(MA("F1"), `fahrt-geaendert:${f.id}:F1`), "conducteur").toBe(true);
    expect(await hat(MA("M1"), `fahrt-geaendert:${f.id}:M1`), "passager").toBe(true);
  });
  it("n°3 : conducteur changé → l'ancien sait qu'il ne conduit plus, le nouveau qu'il conduit, le passager que ça change", async () => {
    _readFromFuerBank({ [K]: AN });
    const f = await mitM1();
    await R.aendern(f.id, { fahrerId: "B2", fahrerName: "P-Bank-Zwei" }, "Dispo-Bank"); await ruhe();
    expect(await hat(MA("F1"), `fahrt-fahrer-weg:${f.id}:F1`), "ancien conducteur").toBe(true);
    expect(await hat(MA("B2"), `fahrt-angelegt:${f.id}:B2`), "nouveau conducteur").toBe(true);
    expect(await hat(MA("M1"), `fahrt-geaendert:${f.id}:M1`), "passager").toBe(true);
  });
  it("n°3 contre-cas : un patch qui ne change rien ne sonne pas", async () => {
    _readFromFuerBank({ [K]: AN });
    const f = await mitM1();
    await R.aendern(f.id, { abfahrtZeit: "06:30" }, "Dispo-Bank"); await ruhe();
    expect(await hat(MA("F1"), "fahrt-geaendert:"), "conducteur").toBe(false);
    expect(await hat(MA("M1"), "fahrt-geaendert:"), "passager").toBe(false);
  });
  it("n°4 : gelöscht puis wiederhergestellt → l'équipage l'apprend deux fois", async () => {
    _readFromFuerBank({ [K]: AN });
    const f = await mitM1();
    await R.loeschen(f.id, "Dispo-Bank", "Baustelle zu"); await ruhe();
    expect(await hat(MA("F1"), `fahrt-geloescht:${f.id}:F1`), "conducteur, löschen").toBe(true);
    expect(await hat(MA("M1"), `fahrt-geloescht:${f.id}:M1`), "passager, löschen").toBe(true);
    await R.wiederherstellen(f.id, "Dispo-Bank", "doch offen"); await ruhe();
    expect(await hat(MA("F1"), `fahrt-wieder:${f.id}:F1`), "conducteur, wiederherstellen").toBe(true);
    expect(await hat(MA("M1"), `fahrt-wieder:${f.id}:M1`), "passager, wiederherstellen").toBe(true);
  });
  it("n°1 : conducteur de Handfahrt constaté absent → la Dispo l'apprend ; constat démenti → la cloche tombe", async () => {
    _readFromFuerBank({ [K]: AN });
    await anlegen();
    await fahrerAusgefallen("F1", TAG, { grund: "Schicht nicht durchgeführt", akteur: "Bank" }); await ruhe();
    expect(await hat(DISPO, `fahrt-fahrer-fehlt:F1:${TAG}`), "Dispo").toBe(true);
    await fahrerZurueck("F1", TAG, { akteur: "Bank" }); await ruhe();
    expect(await hat(DISPO, `fahrt-fahrer-fehlt:F1:${TAG}`), "retirée").toBe(false);
  });
  it("porte muette : une cloche qui ne répond pas ne retient aucun geste", async () => {
    _readFromFuerBank({ [K]: AN });
    vi.spyOn(notificationsRepository, "sende").mockImplementation(() => new Promise(() => {}));
    const t0 = Date.now();
    const f = await R.anlegen({ datum: TAG, baustelle: "BS-Bank", abfahrtZeit: "06:30", fahrerId: "F1", fahrerName: "P-Bank-Fahrer", plaetze: 4 }, "Dispo-Bank");
    await R.aendern(f.id, { abfahrtZeit: "07:00" }, "Dispo-Bank");
    await R.loeschen(f.id, "Dispo-Bank", "Baustelle zu");
    expect(Date.now() - t0, "le geste n'attend pas sa cloche").toBeLessThan(1500);
    await _fgGlockenRuhe();   // la file muette se vide ICI, la maquette encore posée : rien ne fuit dans le banc suivant
  }, 30000);
});

describe("n°188 D · témoins AUS — aujourd'hui, octet pour octet", () => {
  for (const [nom, w] of [["absente", undefined], ["vide", ""], ["aus", "aus"], ["ein", "ein"], ["true", true], ["AN", "AN"]]) {
    it(`clé ${nom} → aucune cloche de Handfahrt nouvelle`, async () => {
      _readFromFuerBank(w === undefined ? {} : { [K]: w });
      const r = await alleGesten();
      expect(r.fehltVorZurueck).toBe(false);
      expect([...r.f1, ...r.m1, ...r.b2, ...r.dispo]).toEqual([]);
    });
  }
  it("prod d'aujourd'hui : handfahrten_ma « an », clé neuve absente → aucune cloche de ce lot", async () => {
    _readFromFuerBank({ [ALT]: "an" });
    const r = await alleGesten();
    expect(r.fehltVorZurueck).toBe(false);
    expect([...r.f1, ...r.m1, ...r.b2, ...r.dispo]).toEqual([]);
  });
});
