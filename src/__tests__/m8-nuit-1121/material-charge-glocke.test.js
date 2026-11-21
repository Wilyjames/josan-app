// ============================================================
//  NUIT 21.11.2026 (M8.material, n°81) — LA CHARGE D'UN MITARBEITER AUGMENTE SANS QU'IL L'APPRENNE.
//
//  Quatre gestes posent du matériel sur un homme sans lui sonner « Material übernommen » :
//   ① annahmeKorrigieren — le Lager corrige sa réponse vers le HAUT (teilweise 1 → voll 4) ;
//   ②③④ le reliquat d'un Transfer qui « n'est pas arrivé » retourne, en litige, sur l'EXPÉDITEUR
//      (ligne transfer_strittig à empfaengerId = absenderId) : Teilannahme / Ablehnung du destinataire
//      (uebergabeBestaetigen), Fehlschlag (fehlschlagVerbuchen), correction vers le bas (annahmeKorrigieren).
//  Clé NEUVE `material:charge_glocke_1121`, AUS par défaut : sous « an », la cloche EXISTANTE
//  « Material übernommen » (même fabricant, même id par position × personne, instant de l'acte) part
//  vers l'homme dont la charge monte — jamais attendue (règle du train n°1). Aucun texte neuf.
//  Backend KV réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { notificationsRepository, _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const KLE = "material:charge_glocke_1121";
const ALI = { art: "ma", id: "M1", name: "P-Bank-Ali" };
const A = "P-Bank-Stadt-A", B = "P-Bank-Stadt-B";
const LAGER = { rolle: "material" };
const ETAT = () => ({
  inventar: [{ id: "art-kegel", name: "P-Bank-Kegel", kategorie: "Sicherung", einheit: "Stück", bestand: 20, mindest: 1 }],
  bewegungen: [
    { id: "b-1", artikelId: "art-kegel", typ: "ausgabe", menge: 4, baustelle: A, wer: "Lager-Bank",
      empfaenger: "P-Bank-Ali", empfaengerId: "M1", uebergabeArt: "direkt", ts: "2026-11-20T08:00:00.000Z" },
    { id: "b-2", artikelId: "art-kegel", typ: "ausgabe", menge: 4, baustelle: B, wer: "Lager-Bank",
      empfaenger: "P-Bank-Ali", empfaengerId: "M1", uebergabeArt: "depot", ts: "2026-11-20T09:00:00.000Z" }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [],
});
const NUR_A = () => { const e = ETAT(); e.bewegungen = [e.bewegungen[0]]; return e; };
const still = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); await new Promise((r) => { setImmediate(r); }); };
const beiAli = async () => (await _kvBackend.list(ALI)).filter((n) => n.typ === "material_ausgegeben");
const zeilen = async () => (await sGet(MATERIAL_KEY, null)).bewegungen;
const an = () => _readFromFuerBank({ [KLE]: "an" });

/** ① Ali a répondu « teilweise 1 » sur b-2 ; le Lager corrige en « voll ». */
async function korrekturNachOben() {
  await materialRepository.uebergabeBestaetigen("b-2", "P-Bank-Ali", { annahme: "teilweise", mengeErhalten: 1, notiz: "nur einer da" });
  await still();
  const r = await materialRepository.annahmeKorrigieren("b-2", { annahme: "voll", grund: "Zählfehler" }, "Lager-Bank", LAGER);
  await still();
  return r;
}
/** Ali (A) envoie ses 4 Kegel à Bea (B) ; rend l'id de la sortie du Transfer. */
async function transfer() {
  await sSet(MATERIAL_KEY, NUR_A());
  await materialRepository.transferBuchen({ artikelId: "art-kegel", vonBaustelle: A, nachBaustelle: B, menge: 4, wer: "Lager-Bank",
    grund: "Umzug", empfaenger: "P-Bank-Bea", empfaengerId: "M2", uebergabeArt: "depot" });
  await still();
  const t = (await zeilen()).find((b) => b.typ === "ausgabe" && b.quelle === "transfer");
  expect(t.absenderId, "le Transfer connaît son expéditeur").toBe("M1");
  return t.id;
}
const strittig = async () => (await zeilen()).filter((b) => b.quelle === "transfer_strittig");
const GESTEN = [
  ["① annahmeKorrigieren vers le haut (1 → 4)", async () => { await korrekturNachOben(); }, "P-Bank-Kegel · 4 Stück · " + B, B],
  ["② Teilannahme du destinataire d'un Transfer (reliquat 3 sur l'expéditeur)", async () => {
    const id = await transfer();
    await materialRepository.uebergabeBestaetigen(id, "P-Bank-Bea", { annahme: "teilweise", mengeErhalten: 1, notiz: "nur einer angekommen" }); await still();
    expect(await strittig()).toHaveLength(1);
  }, "P-Bank-Kegel · 3 Stück · " + A, A],
  ["③ Fehlschlag d'un Transfer (tout retourne sur l'expéditeur)", async () => {
    const id = await transfer();
    await materialRepository.fehlschlagVerbuchen(id, "Lager-Bank", "nicht angekommen"); await still();
    expect(await strittig()).toHaveLength(1);
  }, "P-Bank-Kegel · 4 Stück · " + A, A],
  ["④ annahmeKorrigieren vers le bas sur un Transfer (voll → 1 : reliquat 3 sur l'expéditeur)", async () => {
    const id = await transfer();
    await materialRepository.uebergabeBestaetigen(id, "P-Bank-Bea", { annahme: "voll" }); await still();
    await materialRepository.annahmeKorrigieren(id, { annahme: "teilweise", mengeErhalten: 1, grund: "nur einer da" }, "Lager-Bank", LAGER); await still();
    expect(await strittig()).toHaveLength(1);
  }, "P-Bank-Kegel · 3 Stück · " + A, A],
];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Lager-Bank", rolle: "material", drole: "material" });
  await sSet(MATERIAL_KEY, ETAT());
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe.each(GESTEN)("NUIT 21.11 · Material — %s", (_nom, geste, text, baustelle) => {
  it("clé AUS : l'app d'aujourd'hui — l'homme n'apprend rien", async () => {
    _readFromFuerBank(null);
    await geste();
    expect(await beiAli()).toHaveLength(0);
  });
  it("clé « an » : « Material übernommen » sonne chez lui, avec la quantité et la Baustelle de SA charge", async () => {
    an();
    await geste();
    const g = await beiAli();
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ an: "ma:M1", titel: "Material übernommen", prioritaet: "wichtig", ziel: { tab: "material" } });
    expect(g[0].text).toBe(`${text} — bitte Rückgabe im Blick behalten.`);
    expect(String(g[0].id)).toContain(":ma:M1");
    expect(g[0].seit, "l'instant de l'acte : une 2e fois re-sonne").toBeTruthy();
    expect(baustelle).toBeTruthy();
  });
});

describe("NUIT 21.11 · Material — charge-glocke : témoin des cartes, sens de la correction, portes", () => {
  it.each([["absente", null], ["vide", { [KLE]: "" }], ["« aus »", { [KLE]: "aus" }], ["« ein »", { [KLE]: "ein" }], ["true (booléen)", { [KLE]: true }], ["« AN » en majuscules", { [KLE]: "AN" }]])(
    "témoin des cartes — clé %s : AUS (aucune cloche de plus, mêmes écritures)", async (_nom, karte) => {
      _readFromFuerBank(karte);
      const senden = vi.spyOn(notificationsRepository, "sende");
      const r = await korrekturNachOben();
      expect(r).toMatchObject({ annahme: "voll", mengeErhalten: 4 });
      expect(await beiAli()).toHaveLength(0);
      expect(senden.mock.calls.map(([n]) => n.typ)).not.toContain("material_ausgegeben");
    });
  it("témoin des cartes — seule la valeur « an » allume", async () => {
    an();
    await korrekturNachOben();
    expect(await beiAli()).toHaveLength(1);
  });
  it("clé « an » : une correction vers le BAS (voll → 1, hors Transfer) ne sonne pas — la charge baisse", async () => {
    an();
    await materialRepository.uebergabeBestaetigen("b-2", "P-Bank-Ali", { annahme: "voll" }); await still();
    await materialRepository.annahmeKorrigieren("b-2", { annahme: "teilweise", mengeErhalten: 1, grund: "nur einer da" }, "Lager-Bank", LAGER); await still();
    expect(await beiAli()).toHaveLength(0);
  });
  it("clé « an » : la cloche du Lager (« Übergabe … ») part comme avant, à côté de celle de l'homme", async () => {
    an();
    const senden = vi.spyOn(notificationsRepository, "sende");
    await korrekturNachOben();
    const typen = senden.mock.calls.map(([n]) => n.typ);
    expect(typen.filter((t) => t === "material_ausgegeben")).toHaveLength(1);
    expect(typen.filter((t) => t !== "material_ausgegeben").length).toBeGreaterThanOrEqual(2);
  });
  it("clé « an », ② répondu par une session MITARBEITER : aucune cloche tentée vers l'expéditeur (le serveur la refuserait, 42501) — limite connue, voie serveur plus tard", async () => {
    an();
    const id = await transfer();
    setVerlaufAkteur({ name: "P-Bank-Bea", rolle: "mitarbeiter", drole: "mitarbeiter", maId: "M2" });
    const senden = vi.spyOn(notificationsRepository, "sende");
    await materialRepository.uebergabeBestaetigen(id, "P-Bank-Bea", { annahme: "teilweise", mengeErhalten: 1, notiz: "nur einer angekommen" }); await still();
    expect(await strittig()).toHaveLength(1);
    expect(senden.mock.calls.map(([n]) => n.typ)).not.toContain("material_ausgegeben");
    expect(await beiAli()).toHaveLength(0);
  });
  it.each([["muette", () => new Promise(() => {})], ["qui lève", () => Promise.reject(new Error("42501"))]])(
    "clé « an », porte %s : la correction n'attend pas la cloche et reste écrite", async (_n, tuer) => {
      an();
      vi.spyOn(notificationsRepository, "sende").mockImplementation(tuer);
      const r = await Promise.race([korrekturNachOben(), new Promise((x) => { setTimeout(() => x("FIGÉ"), 1500); })]);
      expect(r).not.toBe("FIGÉ");
      expect((await zeilen()).find((b) => b.id === "b-2")).toMatchObject({ annahme: "voll", mengeErhalten: 4 });
    });
});
