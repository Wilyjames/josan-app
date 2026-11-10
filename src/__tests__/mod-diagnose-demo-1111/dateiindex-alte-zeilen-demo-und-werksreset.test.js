// ============================================================
//  AUDIT diagnose-demo (11.11.2026) — L'INDEX DES FICHIERS A PORTÉ DES
//  OBJETS `{ id, name }` (lib/fileindex.js : « des chaînes ET des objets
//  selon les époques »). `demo/global.js` fabriquait la clé par
//  `"file:" + ligne` : une ligne-objet donnait « file:[object Object] »,
//  qui n'atteint aucun fichier. Conséquences mesurées ici :
//   ① la démo globale s'ouvrait SANS cette pièce jointe ;
//   ② la sortie d'usine laissait le binaire en base, invisible, à jamais
//      (son index, lui, était vidé) — et le journal en comptait un de moins ;
//   ③ le ménage de l'espace démo ne l'atteignait pas non plus.
//  Mode démo local (MEM), données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { globalDemoAktivieren, globalDemoDeaktivieren, werksReset, demoRaumLeeren } from "../../modules/demo/global.js";

const ADMIN = "Administrator";
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "ma-1", name: "A. Muster" }] });
  await sSet("state:fileindex", [{ id: "f-alt", name: "beleg.pdf" }, "f-neu"]);
  await sSet("file:f-alt", { name: "beleg.pdf", data: "QUxU" });
  await sSet("file:f-neu", { name: "foto.jpg", data: "TkVV" });
});
afterEach(() => { setGlobalDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("index des fichiers avec une ligne ancienne { id, name }", () => {
  it("① la démo globale emporte AUSSI la pièce de la ligne ancienne", async () => {
    await globalDemoAktivieren(ADMIN, "master");
    expect(MEM["demo:file:f-neu"], "témoin : la ligne-chaîne").toEqual({ name: "foto.jpg", data: "TkVV" });
    expect(MEM["demo:file:f-alt"], "la ligne-objet").toEqual({ name: "beleg.pdf", data: "QUxU" });
    expect(Object.keys(MEM).filter((k) => k.includes("[object Object]"))).toEqual([]);
  });

  it("③ le ménage de l'espace démo atteint les deux copies", async () => {
    await globalDemoAktivieren(ADMIN, "master");
    await globalDemoDeaktivieren(ADMIN, "master");
    await demoRaumLeeren();
    expect(MEM["demo:file:f-alt"] ?? null).toBe(null);
    expect(MEM["demo:file:f-neu"] ?? null).toBe(null);
  });

  it("② la sortie d'usine efface les DEUX binaires et les compte", async () => {
    await werksReset(ADMIN, "master", "Bank");
    expect(MEM["file:f-neu"] ?? null, "témoin").toBe(null);
    expect(MEM["file:f-alt"] ?? null, "le binaire de la ligne ancienne ne survit pas").toBe(null);
    expect(MEM["state:fileindex"]).toEqual([]);
    const journal = Object.entries(MEM).filter(([k]) => k.startsWith("state:eventlog")).flatMap(([, v]) => (Array.isArray(v) ? v : []));
    const akt = journal.find((e) => e && e.aktion === "werksreset");
    expect(akt, "l'acte fondateur du journal neuf").toBeTruthy();
    expect(akt.details.blobs).toBe(2);
  });
});
