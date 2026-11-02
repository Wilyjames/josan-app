// ============================================================
//  BUGS-947 · L04 · S041-7 — UNE PHOTO DE PROFIL NEE APRES LA PHOTO
//  SURVIVAIT A LA RESTAURATION.  `src/lib/backup.js` blobsDerFamilie
//  (L1714-1718).
//
//  La garde demande « la photo nomme-t-elle ce PORTEUR ? ». Pour les fichiers
//  et les conversations, c est la bonne question : l index de la photo nomme
//  les blobs eux-memes. Pour `foto:` non — le porteur (un Mitarbeiter, un
//  acces Disposition) existait DEJA dans la photo ; seule l IMAGE est nee
//  depuis. Elle passait donc la garde et restait debout apres un retour dans
//  le temps, alors que `sammleBackup` (l.809) ecrit `foto:<id>` des que
//  l image existe : pour cette famille, « la photo porte la clef » est la
//  question exacte et complete.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../../lib/storage.js";
import { sammleBackup, backupWiederherstellen } from "../../../lib/backup.js";

const MONTAG = "2026-08-10";

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bogdan" }] });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: MONTAG, blocks: [{ id: "b1", ma: "m1" }] });
  await sSet("state:fileindex", ["f1"]);
  await sSet("file:f1", { name: "tankbeleg.jpg", data: "AAA" });
});

describe("BUGS-947 L04 · S041-7 · la restauration rend aussi les visages d avant", () => {
  it("① une image deposee APRES la photo ne survit pas au retour dans le temps", async () => {
    await sSet("foto:m1", { data: "ANCIENNE" });
    const photo = await sammleBackup();
    expect(photo.keys["foto:m1"], "la photo porte l image d alors").toEqual({ data: "ANCIENNE" });
    expect("foto:m2" in photo.keys, "m2 n avait pas de visage ce jour-la").toBe(false);

    // Depuis la photo : m2 se fait photographier, m1 change de visage.
    await sSet("foto:m2", { data: "NEUVE" });
    await sSet("foto:m1", { data: "AUTRE" });

    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet("foto:m1", null), "le visage d alors est rendu").toEqual({ data: "ANCIENNE" });
    expect(await sGet("foto:m2", null), "et celui qui n existait pas s en va").toBe(null);
  });

  it("② un acces Disposition photographie depuis s en va aussi", async () => {
    await sSet("state:dispoprofiles", { "chef@josan.de": { name: "Chef" } });
    const photo = await sammleBackup();
    const { dpAvatarId } = await import("../../../lib/roles.js");
    await sSet("foto:" + dpAvatarId("chef@josan.de"), { data: "NEUVE" });

    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await sGet("foto:" + dpAvatarId("chef@josan.de"), null)).toBe(null);
  });

  it("③ la garde ne devine pas : une famille que la photo ne nomme pas reste intacte", async () => {
    await sSet("foto:m1", { data: "ANCIENNE" });
    const photo = await sammleBackup();
    const sansStammdaten = { ...photo, keys: { ...photo.keys } };
    delete sansStammdaten.keys["app:stammdaten"];
    delete sansStammdaten.keys["state:dispoprofiles"];
    await sSet("foto:m2", { data: "NEUVE" });

    await backupWiederherstellen(sansStammdaten, { rolle: "master" });
    expect(await sGet("foto:m2", null), "photo partielle : on n efface pas a l aveugle").toEqual({ data: "NEUVE" });
  });
});
