// ============================================================
//  PR-verw-c-01, -02, -08 (M2.smart-f1, 12.11.2026) — LE CHEMIN DES DONNÉES.
//  Rouge avant (la prod @41e9dfc9f7 n'a pas les interrupteurs : EIN ne change
//  rien), vert après :
//   ① EIN : chacun des trois scénarios de chef-profils-2 tient (refus nommé
//      ou mouvement unique) ;
//   ② AUS : la porte est celle d'hier — même résultat que la mesure
//      d'aujourd'hui, rien d'ajouté à la fiche ;
//   ③ EIN : l'écran n'est pas gêné — une fiche lue à jour s'enregistre, la
//      garde `_fp` / `vorher` de l'écran reste seule juge quand elle est là,
//      et la clef `ruf` de l'appelant passe avant celle de la feuille.
//  Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { baustellenAusgabeBuchen } from "../../modules/material/baustellenQr.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../../modules/fuhrpark/repository.js";

const SCHALTER = ["material.fiche_fassung", "material.ausgabe_lot", "fuhrpark.fiche_fassung"];
const EIN = () => _readFromFuerBank(Object.fromEntries(SCHALTER.map((k) => [k, "ein"])));
const AUS = () => _readFromFuerBank({});
const K = "vck-kegel", G = "vck-gitter";

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Lagerist A", rolle: "Materialwirtschaft" });
  MEM[MATERIAL_KEY] = { inventar: [
    { id: K, name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 12.5, notiz: null },
    { id: G, name: "Absperrgitter", kategorie: "absperrung", einheit: "Stück", bestand: 3, mindest: 0, preis: 40 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});
afterEach(() => { vi.useRealTimers(); AUS(); });

const artikel = (id = K) => MEM[MATERIAL_KEY].inventar.find((a) => a.id === id);
const fz = (id) => MEM[FUHRPARK_KEY].fahrzeuge.find((v) => v.id === id);   // le magasin lui-même (la liste ne montre ni notiz ni fassung)
const aus = (id) => MEM[MATERIAL_KEY].bewegungen.filter((b) => b.artikelId === id && b.typ === "ausgabe" && !b.storniert);

async function fiche01() {
  const formA = { ...artikel(), rolle: "material" };
  await materialRepository.inventarSpeichern({ ...artikel(), bestand: 25, rolle: "material" });
  let refus = null;
  try { await materialRepository.inventarSpeichern({ ...formA, notiz: "Regal 3" }); } catch (e) { refus = e; }
  return { bestand: artikel().bestand, refus: refus && refus.message };
}
async function lot02() {
  const offen = MEM[MATERIAL_KEY].inventar.map((a) => ({ ...a }));
  await materialRepository.bewegungBuchen({ artikelId: G, typ: "ausgabe", baustelle: "Karlsruhe Gbf", menge: 2, wer: "Lagerist B", empfaenger: "Kollege B" });
  vi.setSystemTime(new Date("2026-11-11T08:01:00Z"));
  const lot = (g) => baustellenAusgabeBuchen({ buchen: (a) => materialRepository.bewegungBuchen(a), inventar: offen,
    zeilen: [{ artikelId: K, menge: 2 }, { artikelId: G, menge: g }], baustelle: "BÜ Wiesloch", wer: "Kollege A", empfaenger: "Kollege A" });
  let erster = null; try { await lot(3); } catch (e) { erster = e; }
  vi.setSystemTime(new Date("2026-11-11T08:01:30Z"));
  await lot(1);
  const k = aus(K);
  return { gebuchtErst: (erster && erster.gebucht || []).length, mouvements: k.length, dehors: k.reduce((s, b) => s + Number(b.menge), 0), gitter: aus(G).filter((b) => b.wer === "Kollege A").length };
}
async function fahrzeug08() {
  const x = await fuhrparkRepository.speichern({ kennzeichen: "GG-VC 208", name: "Transporter", typ: "bus", tuevBis: "2026-12-01", status: "verfuegbar", rolle: "fuhrpark" });
  const formA = { ...x, rolle: "fuhrpark" };
  await fuhrparkRepository.speichern({ ...x, tuevBis: "2028-12-01", status: "werkstatt", rolle: "fuhrpark" });
  let refus = null;
  try { await fuhrparkRepository.speichern({ ...formA, notiz: "Winterreifen im Lager" }); } catch (e) { refus = e; }
  const f = fz(x.id);
  return { id: x.id, tuevBis: f.tuevBis, status: f.status, notiz: f.notiz || null, refus: refus && refus.message };
}

describe("PR-verw-c · ① EIN : le chemin des données tient", () => {
  it("01 · fiche d'article périmée sans _fp : refusée, la livraison (25) tient", async () => {
    EIN();
    const r = await fiche01();
    expect(r.bestand).toBe(25);
    expect(r.refus).toMatch(/inzwischen geändert/);
  });
  it("02 · lot à moitié refusé puis renvoyé : Leitkegel sort UNE fois, la ligne corrigée passe", async () => {
    EIN();
    expect(await lot02()).toEqual({ gebuchtErst: 1, mouvements: 1, dehors: 2, gitter: 1 });
  });
  it("08 · fiche véhicule périmée sans vorher : refusée, TÜV 2028 et « werkstatt » tiennent", async () => {
    EIN();
    const r = await fahrzeug08();
    expect({ tuevBis: r.tuevBis, status: r.status }).toEqual({ tuevBis: "2028-12-01", status: "werkstatt" });
    expect(r.refus).toMatch(/inzwischen geändert/);
  });
});

describe("PR-verw-c · ② AUS : la porte d'hier, au résultat près", () => {
  it("01 · AUS : bestand 10, aucun refus, aucune fassung posée", async () => {
    AUS();
    expect(await fiche01()).toEqual({ bestand: 10, refus: null });
    expect(artikel()).not.toHaveProperty("fassung");
  });
  it("02 · AUS : 2 mouvements, 4 dehors (la mesure d'aujourd'hui)", async () => {
    AUS();
    const r = await lot02();
    expect({ mouvements: r.mouvements, dehors: r.dehors }).toEqual({ mouvements: 2, dehors: 4 });
  });
  it("08 · AUS : 2026-12-01, verfuegbar, aucune fassung posée", async () => {
    AUS();
    const r = await fahrzeug08();
    expect({ tuevBis: r.tuevBis, status: r.status, refus: r.refus }).toEqual({ tuevBis: "2026-12-01", status: "verfuegbar", refus: null });
    expect(fz(r.id)).not.toHaveProperty("fassung");
  });
});

describe("PR-verw-c · ③ EIN : l'écran et les gestes à jour ne sont pas gênés", () => {
  it("01 · deux enregistrements à la suite, chacun depuis la fiche relue : les deux passent", async () => {
    EIN();
    await materialRepository.inventarSpeichern({ ...artikel(), bestand: 25, rolle: "material" });
    await materialRepository.inventarSpeichern({ ...artikel(), notiz: "Regal 3", rolle: "material" });
    expect(artikel()).toMatchObject({ bestand: 25, notiz: "Regal 3", fassung: 2 });
  });
  it("01 · l'édition rapide de la table avance la version : un formulaire ouvert avant est refusé", async () => {
    EIN();
    const form = { ...artikel(), rolle: "material" };
    await materialRepository.inventarFeld(K, "mindest", 4);
    await expect(materialRepository.inventarSpeichern({ ...form, notiz: "x" })).rejects.toThrow(/inzwischen geändert/);
    expect(artikel().mindest).toBe(4);
  });
  it("01 · avec _fp (l'écran), la garde de l'écran reste seule juge", async () => {
    EIN();
    const lu = (await materialRepository.uebersicht()).inventar.find((a) => a.id === K);
    expect(lu._fp).toBeDefined();
    await materialRepository.inventarSpeichern({ ...lu, notiz: "Regal 3", rolle: "material" });
    expect(artikel()).toMatchObject({ notiz: "Regal 3", fassung: 1 });
    expect(artikel()).not.toHaveProperty("_fp");
  });
  it("02 · la clef ruf de l'appelant passe avant celle de la feuille", async () => {
    EIN();
    const offen = MEM[MATERIAL_KEY].inventar.map((a) => ({ ...a }));
    const lot = (ruf) => baustellenAusgabeBuchen({ buchen: (a) => materialRepository.bewegungBuchen(a), inventar: offen, ruf,
      zeilen: [{ artikelId: K, menge: 1 }], baustelle: "BÜ Wiesloch", wer: "Kollege A", empfaenger: "Kollege A" });
    await lot("r1"); vi.setSystemTime(new Date("2026-11-11T08:05:00Z")); await lot("r2");
    expect(aus(K).map((b) => b.clientRequestId)).toEqual(["r1:" + K, "r2:" + K]);
  });
  it("02 · une NOUVELLE feuille (nouveau compteur) sort de nouveau : deux gestes, deux mouvements", async () => {
    EIN();
    const lot = () => baustellenAusgabeBuchen({ buchen: (a) => materialRepository.bewegungBuchen(a), inventar: MEM[MATERIAL_KEY].inventar.map((a) => ({ ...a })),
      zeilen: [{ artikelId: K, menge: 1 }], baustelle: "BÜ Wiesloch", wer: "Kollege A", empfaenger: "Kollege A" });
    await lot(); vi.setSystemTime(new Date("2026-11-11T08:05:00Z")); await lot();
    expect(aus(K)).toHaveLength(2);
  });
  it("08 · avec vorher (l'écran), seuls les champs touchés s'écrivent, sans refus", async () => {
    EIN();
    const x = await fuhrparkRepository.speichern({ kennzeichen: "GG-VC 308", name: "T", typ: "bus", tuevBis: "2026-12-01", status: "verfuegbar", rolle: "fuhrpark" });
    const formA = { ...x, vorher: x, rolle: "fuhrpark" };
    await fuhrparkRepository.speichern({ ...x, tuevBis: "2028-12-01", status: "werkstatt", rolle: "fuhrpark" });
    await fuhrparkRepository.speichern({ ...formA, notiz: "Winterreifen" });
    expect(fz(x.id)).toMatchObject({ tuevBis: "2028-12-01", status: "werkstatt", notiz: "Winterreifen", fassung: 2 });
  });
});
