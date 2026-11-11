// ============================================================
//  R29A-4 (11.11.2026) — DEUX BUREAUX CLASSENT LE MÊME HOMME : LA SECONDE
//  ÉCRITURE EFFACE LA PREMIÈRE.
//
//  L'écran (FunktionsListe) envoie la liste ENTIÈRE qu'il voit
//  (`[...z.bestaetigt, v.code]`) et la porte la POSE telle quelle. Deux
//  postes ouverts sur « Nord Alma [150 SA] » : le premier ajoute 100 SI
//  (→ [150 SA, 100 SI]) ; le second, dont l'écran montre encore [150 SA],
//  ajoute 300 SAS → la porte écrit [150 SA, 300 SAS] : 100 SI disparaît sans
//  refus, sans motif (le retrait EXIGE un motif : `funktionenZuruecknehmen`).
//
//  Attendu : quand l'appelant dit sur quelle liste il s'appuyait (`basis`),
//  la porte n'ajoute que ce qu'il a AJOUTÉ à ce que le magasin porte.
//  Sans `basis` : la porte pose la liste, comme avant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { funktionenRepository } from "../../modules/verwaltung/funktionenRepository.js";

const ID = "ma-r29a-1";
const fiche = async () => ((await sGet(STAMMDATEN_KEY, null)).mitarbeiter || []).find((m) => m.id === ID);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "P-R29A Verwalterin", rolle: "Verwaltung", drole: "verwaltung" });
  await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: ID, name: "Nord Alma", funktionen: ["150 SA"] }] });
});

describe("R29A-4 · deux écrans, une fiche : aucun ajout ne se perd", () => {
  it("le second écran (périmé) ajoute 300 SAS : 100 SI posé entre-temps reste", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: ID, codes: ["150 SA", "100 SI"], basis: ["150 SA"], von: "Bureau 1" });
    const r = await funktionenRepository.funktionenBestaetigen({ maId: ID, codes: ["150 SA", "300 SAS"], basis: ["150 SA"], von: "Bureau 2" });
    expect([...(await fiche()).funktionen].sort()).toEqual(["100 SI", "150 SA", "300 SAS"]);
    expect([...r.funktionen].sort()).toEqual(["100 SI", "150 SA", "300 SAS"]);
  });
  it("témoin : sans `basis`, la porte pose la liste donnée (inchangé)", async () => {
    await funktionenRepository.funktionenBestaetigen({ maId: ID, codes: ["300 SAS"], von: "Bureau 1" });
    expect((await fiche()).funktionen).toEqual(["300 SAS"]);
  });
});
