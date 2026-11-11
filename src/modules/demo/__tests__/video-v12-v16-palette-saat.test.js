// ============================================================
//  FAUTE V-12, V-16 (bus 20261111T090102Z-M1_r17b-M1_c-divers2-j7x4 ; source :
//  video-ma/Defauts-vus-dans-l-app.md, a/video-ma-1111 @52bc451b7a, captures
//  de l'app Mitarbeiter, monde « palette », 390×844).
//  V-16 : Material › Übergabe « Absperrbake · 6 » — l'aperçu propose « Foto
//  ansehen », le détail dit « ⚠ Foto nicht verfügbar » : la démo sème un
//  fotoId (« foto-ablage-lkw7 ») sans AUCUN fichier derrière. Attendu : la
//  photo s'affiche (getFile rend un fichier avec ses octets).
//  V-12 (part de demo/maB3Palette.js) : la paire de repli de la matrice des
//  distances porte « Depot Nord, Halle 2 » → « Hafenstraße 3 », deux adresses
//  que le juge de la fiche Tank (adresseGenau, n°76 : rue + numéro + ville)
//  refuse. Attendu : deux adresses EXACTES fictives — les mêmes que celles
//  proposées à M1.c-ma2 pour les seeds du plan et du profil.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { setDemo, sGet, sSet } from "../../../lib/storage.js";
import { getFile } from "../../../lib/files.js";
import { adresseGenau } from "../../kraftstoff/logic.js";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-09T09:00:00Z")); });
afterAll(() => vi.useRealTimers());

describe("V-16 · la photo d'Übergabe de la démo existe", () => {
  it("après seedMaterial, chaque fotoId d'une Übergabe en attente a son fichier (octets compris)", async () => {
    setDemo(true);
    const { MATERIAL_KEY } = await import("../../material/repository.js");
    await sSet(MATERIAL_KEY, { ...((await sGet(MATERIAL_KEY, null)) || {}), inventar: [], bewegungen: [], rueckgaben: [] });
    await (await import("../maB3Palette.js")).seedMaterial();
    const M = await sGet(MATERIAL_KEY, null);
    const mitFoto = (M.bewegungen || []).filter((b) => b && b.uebergabeArt && b.fotoId);
    expect(mitFoto.length, "la Übergabe « Absperrbake · 6 » porte un fotoId").toBeGreaterThan(0);
    for (const b of mitFoto) {
      const f = await getFile(b.fotoId);
      expect(f && typeof f.data === "string" && f.data.startsWith("data:image/"), `fichier derrière ${b.fotoId}`).toBe(true);
    }
  });
});

describe("V-12 · les adresses de repli de la démo passent le juge de la fiche Tank", () => {
  it("WELT_START et WELT_BAU sont exactes (rue + numéro + ville)", async () => {
    const { WELT_START, WELT_BAU } = await import("../maB3Palette.js");
    expect(adresseGenau(WELT_START), String(WELT_START)).toBe(true);
    expect(adresseGenau(WELT_BAU), String(WELT_BAU)).toBe(true);
  });
});
