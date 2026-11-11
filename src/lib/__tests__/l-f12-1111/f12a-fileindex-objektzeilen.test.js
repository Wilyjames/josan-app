// ============================================================
//  F12a (diagnose H1, HAUTE) — UNE LIGNE D'INDEX ANCIENNE `{ id, name }`.
//
//  `state:fileindex` a porté des chaînes ET des objets `{ id, name }` selon
//  les époques (`lib/fileindex.js` `fileindexIds` lit les deux). La sauvegarde
//  et la restauration ne lisaient que la chaîne :
//   ① sauvegarde (`sammleBackup`) : `"file:" + ligne` → `file:[object Object]`
//      — la pièce n'était ni lue ni emportée, sans un mot ;
//   ② restauration (`blobsDerFamilie`) : l'index de la photo comparé à celui
//      d'aujourd'hui par `String(ligne)` — une photo à lignes-objets ne
//      reconnaissait AUCUNE pièce d'aujourd'hui comme sienne : la pièce que la
//      photo nommait partait du magasin (perte), et une pièce née après la
//      photo sous une ligne-objet y restait (règle S94 non tenue).
//  Tout passe par les portes ; aucune assertion ne lit du texte de source.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../storage.js";
import { sammleBackup, backupWiederherstellen } from "../../backup.js";

async function maison() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "P-MA-01" }] });
  await sSet("plan:index", ["KW46"]);
  await sSet("plan:week:KW46", { tag: "KW46", monday: "2026-11-09", blocks: [] });
  await sSet("file:f1", { name: "P-FOTO-1.jpg", data: "eins" });
  await sSet("file:f2", { name: "P-BELEG-2.pdf", data: "zwei" });
}

describe("F12a · l'index des fichiers à lignes-objets `{ id, name }`", () => {
  beforeEach(async () => {
    setDemo(true);
    for (const k of Object.keys(MEM)) delete MEM[k];
    await maison();
  });

  it("① la sauvegarde emporte la pièce d'une ligne-objet (et celle d'une ligne-chaîne à côté)", async () => {
    await sSet("state:fileindex", [{ id: "f1", name: "P-FOTO-1.jpg" }, "f2"]);
    const photo = await sammleBackup();
    expect(photo.keys["file:f1"], "la pièce de la ligne-objet est dans la photo").toEqual({ name: "P-FOTO-1.jpg", data: "eins" });
    expect(photo.keys["file:f2"], "la ligne-chaîne reste emportée").toBeTruthy();
    expect(Object.keys(photo.keys).filter((k) => k.includes("[object")), "aucune clé fabriquée").toEqual([]);
  });

  it("② une photo ANCIENNE à lignes-objets (sans les blobs) ne fait pas partir la pièce qu'elle nomme", async () => {
    // La photo telle que l'ancienne sauvegarde la produisait : l'index en
    // objets, et PAS de `file:f1` (elle avait lu `file:[object Object]`).
    await sSet("state:fileindex", [{ id: "f1", name: "P-FOTO-1.jpg" }, { id: "f2", name: "P-BELEG-2.pdf" }]);
    const photo = await sammleBackup();
    delete photo.keys["file:f1"]; delete photo.keys["file:f2"];
    // Depuis, l'index s'écrit en chaînes.
    await sSet("state:fileindex", ["f1", "f2"]);
    await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    expect(await sGet("file:f1", null), "la pièce nommée par la photo est toujours là").toEqual({ name: "P-FOTO-1.jpg", data: "eins" });
    expect(await sGet("file:f2", null), "la seconde aussi").toBeTruthy();
  });

  it("③ une pièce née APRÈS la photo sous une ligne-objet part avec la restauration (règle S94), la pièce de la photo reste", async () => {
    await sSet("state:fileindex", ["f1", "f2"]);
    const photo = await sammleBackup();
    await sSet("file:f4", { name: "P-FOTO-4.jpg", data: "vier" });
    await sSet("state:fileindex", ["f1", "f2", { id: "f4", name: "P-FOTO-4.jpg" }]);
    await backupWiederherstellen(photo, { rolle: "master", wer: "P-ADMIN" });
    expect(await sGet("state:fileindex", []), "l'index de la photo").toEqual(["f1", "f2"]);
    expect(await sGet("file:f4", null), "née après la photo : partie, comme une ligne-chaîne").toBe(null);
    expect(await sGet("file:f1", null), "la pièce de la photo reste").toBeTruthy();
    expect(MEM["file:[object Object]"], "aucune clé fabriquée n'est écrite").toBeUndefined();
  });
});
