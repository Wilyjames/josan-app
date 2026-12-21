// ============================================================
//  NUIT 21.11.2026 (M8.material) — LA DEUXIÈME AUSGABE DE LA MÊME POSITION AU MÊME
//  MITARBEITER NE SONNAIT PAS.
//
//  « Material übernommen » porte un id fixe (position × personne, n°268) et son texte
//  ne dit que l'article, la quantité de CETTE sortie et le chantier. Le Lager remet
//  2 pièces lundi, le Mitarbeiter lit sa cloche ; mardi le Lager lui en remet 2 de
//  plus (souvent « abgelegt » : une Übergabe à confirmer) : même id, même texte →
//  `sende` garde l'entrée LUE (règle des Wächter, `meldungUnveraendert`). Il n'apprend
//  rien. Idem quand le Lager lève un Storno : la sortie lui revient, la cloche reste lue.
//  Même famille que fz-zuordnung et ks-chat (cette nuit) : l'instant de l'ACTE voyage
//  dans la cloche (`seit`).
//  Le banc joue le backend KV réel (`_kvBackend`) : en démo le « gelesen » vit sur
//  l'objet et masque le défaut. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const WER = { art: "ma", id: "M1", name: "P-Bank-Ali" };
const BS = "P-Bank-Stadt";
const ETAT = () => ({
  inventar: [{ id: "art-kegel", name: "P-Bank-Kegel", kategorie: "Sicherung", einheit: "Stück", bestand: 20, mindest: 1 }],
  bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [],
});
const LAGER = { rolle: "material" };
const ausgeben = (menge = 2) => materialRepository.bewegungBuchen({ artikelId: "art-kegel", typ: "ausgabe", baustelle: BS, menge,
  wer: "Lager-Bank", empfaenger: "P-Bank-Ali", empfaengerId: "M1" });
const still = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); await new Promise((r) => { setImmediate(r); }); };   // la cloche part sans être attendue
const glocken = async () => (await _kvBackend.list(WER)).filter((n) => n.typ === "material_ausgegeben");
const ungelesen = async () => (await glocken()).filter((n) => !n.gelesen_am);
const allesLesen = async () => { for (const n of await _kvBackend.list(WER)) await _kvBackend.markGelesen(WER, n.id); };
const spaeter = (min) => vi.setSystemTime(new Date(Date.now() + min * 60000));

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-23T07:00:00.000Z") });
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Lager-Bank", rolle: "material", drole: "material" });
  await sSet(MATERIAL_KEY, ETAT());
});
afterEach(() => { vi.useRealTimers(); });

describe("NUIT 21.11 · Material — une Ausgabe répétée sonne de nouveau", () => {
  it("témoin : la première Ausgabe sonne chez le Mitarbeiter", async () => {
    await ausgeben(); await still();
    const u = await ungelesen();
    expect(u).toHaveLength(1);
    expect(u[0].titel).toBe("Material übernommen");
    expect(u[0].text).toBe("P-Bank-Kegel · 2 Stück · P-Bank-Stadt — bitte Rückgabe im Blick behalten.");
  });
  it("le lendemain, la même quantité de plus au même homme : la cloche est de nouveau NON LUE (une seule, pas deux)", async () => {
    await ausgeben(); await still(); await allesLesen();
    expect(await ungelesen()).toHaveLength(0);
    spaeter(24 * 60);
    await ausgeben(); await still();
    expect(await glocken()).toHaveLength(1);
    expect(await ungelesen()).toHaveLength(1);
  });
  it("Storno levé par le Lager : la sortie lui revient, la cloche est de nouveau NON LUE", async () => {
    const b = await ausgeben(); await still(); await allesLesen();
    spaeter(5);
    await materialRepository.ausgabeStornieren(b.id, "Lager-Bank", "falsche Zeile", LAGER); await still(); await allesLesen();
    spaeter(5);
    await materialRepository.stornoAufheben(b.id, "doch richtig", "Lager-Bank", LAGER); await still();
    expect(await ungelesen()).toHaveLength(1);
  });
  it("le rejeu du MÊME envoi (clientRequestId) ne re-sonne pas", async () => {
    const ruf = { artikelId: "art-kegel", typ: "ausgabe", baustelle: BS, menge: 2, wer: "Lager-Bank", empfaenger: "P-Bank-Ali", empfaengerId: "M1", clientRequestId: "ruf-1" };
    await materialRepository.bewegungBuchen(ruf); await still(); await allesLesen();
    spaeter(1);
    await materialRepository.bewegungBuchen(ruf); await still();
    expect(await ungelesen()).toHaveLength(0);
  });
});
