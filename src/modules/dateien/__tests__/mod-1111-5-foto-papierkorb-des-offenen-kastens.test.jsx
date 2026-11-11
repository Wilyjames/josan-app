// ============================================================
//  11.11.2026 · MOD-DATEIEN — AUDIT DU DOMAINE `dateien`.
//  Un banc de COMPORTEMENT par faute corrigée ; chacun était rouge sur la
//  tête du train 27+28 (f5d1a3d6f2). Mondes inventés, aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { fotoKorbVon } from "../logic.js";
import { dateienRepository, BAUSTELLENFOTOS_KEY } from "../repository.js";

describe("⑤ la corbeille des photos affichée est celle du Kasten ouvert", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("la réponse tardive d'un AUTRE Kasten n'est pas montrée sous celui-ci", async () => {
    MEM[BAUSTELLENFOTOS_KEY] = { "KW-A|0": [{ id: "foto-a", fileId: "fa", name: "A.jpg" }], "KW-B|0": [{ id: "foto-b", fileId: "fb", name: "B.jpg" }] };
    await dateienRepository.fotoLoeschen("KW-A|0", "foto-a", "Carla Testmann", "", "Test");
    await dateienRepository.fotoLoeschen("KW-B|0", "foto-b", "Carla Testmann", "", "Test");
    const antwortA = await dateienRepository.fotoPapierkorb("KW-A|0");   // partie pour A, arrivée quand B est ouvert
    expect(fotoKorbVon(antwortA, "KW-B|0"), "rien de A sous B").toEqual([]);
    expect(fotoKorbVon(antwortA, "KW-A|0").map((f) => f.id)).toEqual(["foto-a"]);
    expect(fotoKorbVon(await dateienRepository.fotoPapierkorb("KW-B|0"), "KW-B|0").map((f) => f.id)).toEqual(["foto-b"]);
  });
  it("sans Kasten, ou sur une corbeille illisible : vide, sans jeter", () => {
    expect(fotoKorbVon([{ id: "x", baustelleKey: "K" }], "")).toEqual([]);
    expect(fotoKorbVon(null, "K")).toEqual([]);
    expect(fotoKorbVon([null, { id: "x", baustelleKey: "K" }], "K").map((f) => f.id)).toEqual(["x"]);
  });
});
