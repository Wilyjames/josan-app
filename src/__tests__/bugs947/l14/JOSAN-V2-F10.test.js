// ============================================================
//  JOSAN-V2-F10 (= S106-4 = S107-4) — LE REFUS DE LA SORTIE D'USINE ARRIVAIT
//  APRES LE VIDAGE.
//
//  `werksReset` promet, en toutes lettres dans ses commentaires, de « refuser
//  plutot que d'en vider une partie » quand les tranches du journal depassent
//  le plafond de lecture du serveur. Les deux controles etaient joues aux
//  etapes « 2 bis » et « 2 ter », donc APRES `demoRaumLeeren()`, apres
//  l'effacement des blobs chat/fichiers et apres le vidage de
//  KOMPLETT_LEEREN. Au moment du refus, la maison etait deja a moitie vide, et
//  tout ce qui suit le refus (magasins mixtes, plan, second etage, entree de
//  journal, marque de divergence) etait saute.
//
//  CE QUE CE BANC MESURE EXACTEMENT, et pourquoi il est ecrit ainsi. Le
//  chemin NORMAL d'une lecture tronquee ne menait deja PAS a la maison a
//  moitie vide : `sammleBackup()` (etape 1) joue le meme controle et refuse
//  « sauvegarde refusee » avant toute destruction. Ce qui restait ouvert est
//  la FENETRE entre la photo et le vidage : si le plafond est franchi apres
//  la photo — un autre poste qui ecrit pendant le geste —, l'ancien code
//  detruisait la moitie de la maison puis refusait. Le doublon ci-dessous
//  reproduit cette fenetre : la lecture devient tronquee une fois la photo
//  deposee.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const BACKUP_MEM_KEY = "backup:werksreset:latest";
// Laquelle des deux lectures se tronque, et a partir de quand.
const TRONQUE = { archiv: false, live: false, MEM: null };
/** La fenetre : tronque seulement une fois la photo deposee. */
const nachFoto = () => !!(TRONQUE.MEM && TRONQUE.MEM[BACKUP_MEM_KEY] != null);

vi.mock("../../../lib/verlauf.js", async (importOriginal) => {
  const reel = await importOriginal();
  return {
    ...reel,
    archivScheiben: async () => (TRONQUE.archiv && nachFoto()
      ? { zeilen: [], abgeschnitten: true }
      : reel.archivScheiben()),
    liveScheiben: async () => (TRONQUE.live && nachFoto()
      ? { zeilen: [], abgeschnitten: true }
      : reel.liveScheiben()),
  };
});

const { MEM, setDemo, sGet, sSet, setGlobalDemo } = await import("../../../lib/storage.js");
const { werksReset, WERKSRESET_BACKUP_KEY } = await import("../../../modules/demo/global.js");

/** Une maison peuplee : des saisies, un plan, des blobs, un monde demo. */
async function maisonPleine() {
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("state:msgs", [{ id: "echt-1", text: "une saisie reelle" }]);
  await sSet("state:conf2", { KW1_Anna: { schichten: {} } });
  await sSet("state:material", { inventar: [{ id: "a1" }], bewegungen: [{ id: "b1" }],
    rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] });
  await sSet("state:koordination", { todos: [{ id: "t1" }], ziele: [], berichte: [] });
  await sSet("state:fileindex", ["f-echt"]);
  await sSet("file:f-echt", "BLOB-ECHT");
  await sSet("state:chatindex", ["k-echt"]);
  await sSet("chat:konv:k-echt", { msgs: [{ id: "n1" }] });
  await sSet("plan:index", ["KW1"]);
  await sSet("plan:week:KW1", { tag: "KW1", blocks: [] });
  await sSet("demo:state:msgs", [{ id: "demo-1" }]);
}

/** Ce que la maison doit AVOIR ENCORE apres un refus. */
async function maisonIntacte(quoi) {
  expect(await sGet("state:msgs", []), quoi + " · les saisies sont la").toHaveLength(1);
  expect(await sGet("state:conf2", {}), quoi + " · le plan de service est la")
    .toHaveProperty("KW1_Anna");
  expect((await sGet("state:material", {})).bewegungen, quoi + " · les mouvements sont la")
    .toHaveLength(1);
  expect((await sGet("state:koordination", {})).todos, quoi + " · les taches sont la")
    .toHaveLength(1);
  expect(await sGet("file:f-echt", null), quoi + " · la piece jointe est la").toBe("BLOB-ECHT");
  expect(await sGet("chat:konv:k-echt", null), quoi + " · la conversation est la").toBeTruthy();
  expect(await sGet("state:fileindex", []), quoi + " · l index des fichiers est la")
    .toEqual(["f-echt"]);
  expect(await sGet("plan:index", []), quoi + " · l index du plan est la").toEqual(["KW1"]);
  expect(await sGet("plan:week:KW1", null), quoi + " · la semaine est la").toBeTruthy();
  expect(MEM["demo:state:msgs"], quoi + " · le monde demo est la").toBeTruthy();
}

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  TRONQUE.archiv = false; TRONQUE.live = false; TRONQUE.MEM = MEM;
});
afterEach(() => { setGlobalDemo(false); TRONQUE.archiv = false; TRONQUE.live = false; });

describe("JOSAN-V2-F10 — le refus arrive AVANT la premiere destruction", () => {
  it("archive tronquee apres la photo : le geste refuse et n'a rien efface", async () => {
    await maisonPleine();
    TRONQUE.archiv = true;
    await expect(werksReset("Admin", "master")).rejects.toThrow(/^Werksreset abgebrochen: Der archivierte Verlauf übersteigt die Lesegrenze des Servers .* es wurde nichts gelöscht/);   // 11.11.2026 (audit diagnose-demo) : le refus se lit en allemand — le Master le voit en toast ; motif plus strict qu'avant (/journal archiv/)
    await maisonIntacte("archive tronquee");
  });

  it("fenetre vive tronquee apres la photo : meme refus, meme maison intacte", async () => {
    await maisonPleine();
    TRONQUE.live = true;
    await expect(werksReset("Admin", "master")).rejects.toThrow(/^Werksreset abgebrochen: Der aktuelle Verlauf übersteigt die Lesegrenze des Servers .* es wurde nichts gelöscht/);   // 11.11.2026 : idem (avant : /fen.tre vive/)
    await maisonIntacte("fenetre vive tronquee");
  });

  it("la photo est prise avant le refus — l'acte reste reversible", async () => {
    await maisonPleine();
    TRONQUE.archiv = true;
    await expect(werksReset("Admin", "master")).rejects.toThrow();
    expect(await sGet(WERKSRESET_BACKUP_KEY, null), "la sauvegarde existe").toBeTruthy();
  });

  it("aucun refus : le geste passe et vide bien l'exploitation", async () => {
    await maisonPleine();
    const r = await werksReset("Admin", "master");
    expect(r.backup).toBe(WERKSRESET_BACKUP_KEY);
    expect(await sGet("state:msgs", []), "les saisies sont parties").toEqual([]);
    expect((await sGet("state:material", {})).bewegungen, "les mouvements aussi").toEqual([]);
    expect((await sGet("state:material", {})).inventar, "l inventaire RESTE").toHaveLength(1);
    expect(await sGet("plan:index", []), "le plan est parti").toEqual([]);
  });
});
