// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — FAHRGEMEINSCHAFT · UNE CLOCHE RÉÉMISE À
//  L'IDENTIQUE RESTAIT LUE : LE DESTINATAIRE N'APPRENAIT PAS LE SECOND FAIT.
//
//  Deux cloches du module ont un id FIXE par Fahrgemeinschaft et par personne, et un texte qui ne dit que la
//  Fahrt (chantier, jour) :
//    · fg-empfang:<fg>:<wer>  « Mitfahrer bestätigt » → le conducteur. Le passager dit « ich komme », RETIRE sa
//      Zusage (autre cloche : « Zusage zurückgezogen »), puis redit « ich komme » : la cloche repart mot pour
//      mot. `sende` la garde telle quelle, LUE (règle des Wächter) : le conducteur croit qu'il ne vient pas.
//    · fg-ausfall:<fg>:<ma>   « Deine Fahrgemeinschaft hat ein Problem » → l'équipage. Le conducteur tombe, la
//      Dispo répare (« Bestätigt »), il retombe : même texte, la cloche reste LUE, le passager attend au bord
//      de la route. Même chose par la cascade d'annulation (Schicht storniert).
//  Remède (famille fz-zuordnung / ks-chat de la nuit) : un champ de plus dans la cloche — l'instant du fait.
//  Le banc joue le backend KV réel (`_kvBackend`) ; le chemin TABLES est au banc voisin (PGlite). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY, _fgGlockenRuhe } from "../../modules/fahrgemeinschaft/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const FAHRER = { art: "ma", id: "F1", name: "P-Bank-Fahrer" };
const MIT = { art: "ma", id: "M1", name: "P-Bank-Mit" };
const TAG = "2026-11-25", BS = "BS-Nord";
const WELT = () => ({ fahrgemeinschaften: [{ id: "fg1", datum: TAG, status: "Bestätigt", baustelle: BS, fahrzeugId: "privat",
  fahrer: { maId: "F1", name: "P-Bank-Fahrer" }, mitfahrer: [{ maId: "M1", name: "P-Bank-Mit" }] }] });
const PLAN = (...wer) => wer.map((p) => ({ name: p.name, maId: p.id, baustelle: BS, status: "geplant" }));
const glocke = async (wer, id) => (await _kvBackend.list(wer)).find((n) => n.id === id) || null;
const pause = () => new Promise((r) => { setTimeout(r, 5); });
const fg = async () => (await sGet(FAHRGN_KEY, null)).fahrgemeinschaften[0];
/** La Dispo a réparé la Fahrt : elle est de nouveau « Bestätigt » (équipage inchangé). */
const repariert = async () => { await sSet(FAHRGN_KEY, { fahrgemeinschaften: [{ ...(await fg()), status: "Bestätigt" }] }); };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();   // le chemin KV
  setVerlaufAkteur({ name: "Dispo-Bank", rolle: "disposition", drole: "einsatzleiter" });
  await sSet(FAHRGN_KEY, WELT());
});

describe("NUIT 21.11 · Fahrgemeinschaft — « Mitfahrer bestätigt » (fg-empfang) re-sonne à la seconde Zusage", () => {
  const ID = "fg-empfang:fg1:M1";
  it("témoin : la première Zusage sonne chez le conducteur", async () => {
    await fahrgemeinschaftenRepository.empfangBestaetigen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "P-Bank-Mit"); await _fgGlockenRuhe();
    const g = await glocke(FAHRER, ID);
    expect(g.titel).toBe("Mitfahrer bestätigt");
    expect(g.gelesen_am).toBeFalsy();
  });
  it("témoin : « ich komme » deux fois de suite n'est pas un second fait — la cloche lue reste lue", async () => {
    await fahrgemeinschaftenRepository.empfangBestaetigen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "P-Bank-Mit"); await _fgGlockenRuhe();
    await _kvBackend.markGelesen(FAHRER, ID); await pause();
    await fahrgemeinschaftenRepository.empfangBestaetigen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "P-Bank-Mit"); await _fgGlockenRuhe();
    expect((await glocke(FAHRER, ID)).gelesen_am).toBeTruthy();
  });
  it("Zusage, retrait, Zusage : le conducteur a de nouveau une cloche NON LUE", async () => {
    await fahrgemeinschaftenRepository.empfangBestaetigen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "P-Bank-Mit"); await _fgGlockenRuhe();
    await _kvBackend.markGelesen(FAHRER, ID); await pause();
    await fahrgemeinschaftenRepository.empfangZurueckziehen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "Arzttermin", "P-Bank-Mit"); await _fgGlockenRuhe();
    expect((await fg()).empfangen.M1).toBeUndefined();
    await pause();
    await fahrgemeinschaftenRepository.empfangBestaetigen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "P-Bank-Mit"); await _fgGlockenRuhe();
    expect((await fg()).empfangen.M1).toBeTruthy();
    expect((await glocke(FAHRER, ID)).gelesen_am).toBeFalsy();
  });
});

describe("NUIT 21.11 · Fahrgemeinschaft — « Deine Fahrgemeinschaft hat ein Problem » (fg-ausfall) re-sonne au second fait", () => {
  const AN_MIT = "fg-ausfall:fg1:M1", AN_FAHRER = "fg-ausfall:fg1:F1";
  it("témoin : le conducteur tombe (ronde d'actualité) → le passager a sa cloche", async () => {
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: PLAN(MIT) }, "System"); await _fgGlockenRuhe();
    const g = await glocke(MIT, AN_MIT);
    expect(g.titel).toBe("Deine Fahrgemeinschaft hat ein Problem");
    expect(g.text).toMatch(/der Fahrer ist ausgefallen/);
    expect(g.gelesen_am).toBeFalsy();
  });
  it("le conducteur tombe, la Dispo répare, il RETOMBE : le passager a une cloche NON LUE", async () => {
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: PLAN(MIT) }, "System"); await _fgGlockenRuhe();
    await _kvBackend.markGelesen(MIT, AN_MIT); await pause();
    await repariert();
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: PLAN(MIT) }, "System"); await _fgGlockenRuhe();
    expect((await fg()).status).toBe("Problem");
    expect((await glocke(MIT, AN_MIT)).gelesen_am).toBeFalsy();
  });
  it("cascade d'annulation, deux fois la Schicht du conducteur : le passager a une cloche NON LUE", async () => {
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: PLAN(MIT) }, "System"); await _fgGlockenRuhe();
    const g = await glocke(MIT, AN_MIT);
    expect(g.text).toMatch(/die Schicht des Fahrers ist storniert/);
    await _kvBackend.markGelesen(MIT, AN_MIT); await pause();
    await repariert();
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: PLAN(MIT) }, "System"); await _fgGlockenRuhe();
    expect((await glocke(MIT, AN_MIT)).gelesen_am).toBeFalsy();
  });
  it("cascade d'annulation, deux fois la Schicht du même passager : le conducteur a une cloche NON LUE", async () => {
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: PLAN(FAHRER) }, "System"); await _fgGlockenRuhe();
    const g = await glocke(FAHRER, AN_FAHRER);
    expect(g.titel).toBe("Fahrgemeinschaft: Mitfahrer fällt weg");
    await _kvBackend.markGelesen(FAHRER, AN_FAHRER); await pause();
    await repariert();
    await fahrgemeinschaftenRepository.stornoKaskade({ datum: TAG, baustelle: BS, eintraege: PLAN(FAHRER) }, "System"); await _fgGlockenRuhe();
    expect((await glocke(FAHRER, AN_FAHRER)).gelesen_am).toBeFalsy();
  });
  it("témoin : la ronde repassée sur une Fahrt déjà « Problem » ne re-sonne pas (pas de bruit)", async () => {
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: PLAN(MIT) }, "System"); await _fgGlockenRuhe();
    await _kvBackend.markGelesen(MIT, AN_MIT); await pause();
    await fahrgemeinschaftenRepository.aktualitaetPruefen({ datum: TAG, eintraege: PLAN(MIT) }, "System"); await _fgGlockenRuhe();
    expect((await glocke(MIT, AN_MIT)).gelesen_am).toBeTruthy();
  });
});
