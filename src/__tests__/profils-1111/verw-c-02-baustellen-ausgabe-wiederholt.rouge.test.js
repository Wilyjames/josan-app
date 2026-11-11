// ============================================================
//  PR-verw-c-02 (M2.p-verw-c, 11.11.2026) — ROUGE VOULU. Prio haute : stock faux.
//  Baustellen-QR › Ausgabe (feuille « material.baustellen-ausgabe »), lot de plusieurs lignes.
//
//  ① La feuille montre Leitkegel (10 au Lager) et Absperrgitter (3 au Lager) ; le compteur
//     local est celui de l'ouverture. Entre-temps un autre poste sort 2 Absperrgitter (reste 1).
//  ② Le MA tape Leitkegel 2 + Absperrgitter 3 → « Ausgeben ». Ligne 1 écrite ; ligne 2 refusée
//     (« nicht im Lager verfügbar »). La feuille RESTE ouverte, ses quantités intactes
//     (src/modules/material/components/BaustellenQr.jsx:117-131 : le catch ne retire pas les lignes passées).
//  ③ Il corrige Absperrgitter à 1 et retape « Ausgeben » (plus de 10 s après : la garde
//     « Doppelter Scan » ne regarde que la DERNIÈRE bewegung dans les 10 s).
//  Obtenu : Leitkegel sorti 2 FOIS (4 dehors pour 2 réelles, 2 mouvements pour 1 geste).
//  Attendu : 1 mouvement Leitkegel (2 dehors).
//
//  Cause : src/modules/material/baustellenQr.js:91-108 — chaque ligne part sans `clientRequestId` ;
//  un lot à moitié écrit se rejoue en entier.
//  À verdir : une clé par ligne, stable pour la feuille ouverte (ex. `clientRequestId: lotId + ":" + artikelId`,
//  `lotId` créé une fois à l'ouverture de la feuille et passé à `baustellenAusgabeBuchen`), la porte
//  `bewegungBuchen` rendant le mouvement déjà fait ; et/ou l'écran retire de `mengen` les lignes de `e.gebucht`.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../../modules/material/repository.js";
import { baustellenAusgabeBuchen } from "../../modules/material/baustellenQr.js";

const K = "p-verw-c-kegel", G = "p-verw-c-gitter", BAU = "BÜ Wiesloch";
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T08:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Lagerist A", rolle: "Materialwirtschaft" });
  MEM[MATERIAL_KEY] = { inventar: [
    { id: K, name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 10, mindest: 0, preis: 12.5 },
    { id: G, name: "Absperrgitter", kategorie: "absperrung", einheit: "Stück", bestand: 3, mindest: 0, preis: 40 }],
    bewegungen: [], rueckgaben: [], audit: [], vorschlagEntscheidungen: {} };
});
afterEach(() => { vi.useRealTimers(); });
const aus = (id) => MEM[MATERIAL_KEY].bewegungen.filter((b) => b.artikelId === id && b.typ === "ausgabe" && !b.storniert);

describe("PR-verw-c-02 · Ausgabe par lot : un lot à moitié refusé puis renvoyé double la ligne déjà écrite", () => {
  it("ligne 2 refusée, corrigée, renvoyée : la ligne 1 n'est sortie qu'UNE fois", async () => {
    const inventarOffen = MEM[MATERIAL_KEY].inventar.map((a) => ({ ...a }));                 // ① compteur local de la feuille
    await materialRepository.bewegungBuchen({ artikelId: G, typ: "ausgabe", baustelle: "Karlsruhe Gbf", menge: 2, wer: "Lagerist B", empfaenger: "Kollege B" });
    vi.setSystemTime(new Date("2026-11-11T08:01:00Z"));
    const lot = (gitter) => baustellenAusgabeBuchen({ buchen: (a) => materialRepository.bewegungBuchen(a), inventar: inventarOffen,
      zeilen: [{ artikelId: K, menge: 2 }, { artikelId: G, menge: gitter }], baustelle: BAU, wer: "Kollege A", empfaenger: "Kollege A" });
    let erster = null; try { await lot(3); } catch (e) { erster = e; }                        // ②
    expect(erster, "témoin : la ligne Absperrgitter 3 est refusée (il n'en reste qu'1)").toBeTruthy();
    expect((erster.gebucht || []).length, "témoin : la ligne Leitkegel est déjà écrite").toBe(1);
    vi.setSystemTime(new Date("2026-11-11T08:01:30Z"));                                      // 30 s pour corriger
    await lot(1);                                                                            // ③ même feuille, quantité corrigée
    const kegel = aus(K);
    expect({ mouvements: kegel.length, dehors: kegel.reduce((s, b) => s + Number(b.menge), 0) }, "mesuré aujourd'hui : 2 mouvements, 4 dehors")
      .toEqual({ mouvements: 1, dehors: 2 });
  });
});
