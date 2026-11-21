// ============================================================
//  Nuit 21.11 · M8.personal — UNE MITTEILUNG SUPPRIMÉE NE RESTE PAS DANS LA CLOCHE DU MITARBEITER.
//
//  Circuit : Disposition › Mitteilungen, un message au Mitarbeiter → cloche
//  « Neue Mitteilung · <Thema> / <Name>: <texte> » chez lui (`mitteilungNotif`,
//  niveau wichtig). La Disposition supprime son message dans les 30 minutes
//  (🗑 « löschen », MsgsView.jsx) : il disparaît du fil des deux côtés. La
//  cloche, elle, restait chez le Mitarbeiter avec le TEXTE SUPPRIMÉ, et son
//  clic ouvrait un fil où ce message n'existe plus.
//
//  Le banc joue la porte réelle des cloches en mémoire (DEMO) et lit la source
//  de l'écran pour le câblage (un écran ne se monte pas ici).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import { mitteilungNotif } from "../../modules/notifications/ereignisse.js";

const ECRAN = readFileSync(new URL("../../modules/mitteilungen/MsgsView.jsx", import.meta.url), "utf8");
const laden = () => import("../../modules/mitteilungen/loeschenGlocke.js");
const glocken = async () => (await notificationsRepository.meldungenVomTyp(["mitteilung"])).map((n) => n.id).sort();

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("mitteilungen · une Mitteilung supprimée retire sa cloche", () => {
  it("la cloche du message supprimé part ; celle d'un autre message reste", async () => {
    const { mitteilungGlockeZurueck } = await laden();
    const a = { id: "m-a", maId: "ma-bank-1", from: "dispo", text: "Falscher Treffpunkt, bitte ignorieren" };
    const b = { id: "m-b", maId: "ma-bank-1", from: "dispo", text: "Treffpunkt 06:30 am Tor" };
    await notificationsRepository.sendeAlle([a, b].map((m) => mitteilungNotif(m.maId, { msgId: m.id, text: m.text, von: "Disposition" })));
    expect(await glocken()).toEqual(["mitteilung:m-a:ma:ma-bank-1", "mitteilung:m-b:ma:ma-bank-1"]);
    await mitteilungGlockeZurueck(a, notificationsRepository);
    expect(await glocken()).toEqual(["mitteilung:m-b:ma:ma-bank-1"]);
  });

  it("l'id retiré est celui que l'envoi a posé (même fabrique) ; un message du Mitarbeiter n'a pas de cloche à retirer", async () => {
    const { mitteilungGlockeId } = await laden();
    const m = { id: "m-1", maId: "ma-7", from: "dispo", text: "x" };
    expect(mitteilungGlockeId(m)).toBe(mitteilungNotif("ma-7", { msgId: "m-1", text: "Hallo", von: "D", thema: "Lohn" }).id);
    expect(mitteilungGlockeId({ id: "m-2", maId: "ma-7", from: "ma", text: "x" })).toBeNull();
    expect(mitteilungGlockeId(null)).toBeNull();
  });

  it("une porte de cloches qui tombe ne lève pas : la suppression écrite reste écrite", async () => {
    const { mitteilungGlockeZurueck } = await laden();
    const kaputt = { zurueckziehenAlle: async () => { throw new Error("Netz"); } };
    await expect(mitteilungGlockeZurueck({ id: "m-1", maId: "ma-7", from: "dispo" }, kaputt)).resolves.toEqual({ entfernt: 0 });
  });

  it("l'écran : 🗑 « löschen » passe par la porte du lot, avec l'écrivain et la porte des cloches", () => {
    const zeile = ECRAN.split("\n").find((l) => l.includes('tt("Diese Nachricht löschen?")'));
    expect(zeile, "la ligne du bouton 🗑").toBeTruthy();
    expect(zeile).toMatch(/\)\)mitteilungLoeschen\(m,setMsgs,notificationsRepository\);\}\}/);
  });
});

describe("mitteilungen · interrupteur mitteilungen:loeschen_glocke_1121", () => {
  const m = { id: "m-1", maId: "ma-7", from: "dispo", text: "x" };
  const liste = [{ id: "m-0" }, m];

  it("le nom de la clé, et AUS par défaut", async () => {
    const { LOESCHEN_GLOCKE, loeschenGlockeAn } = await laden();
    expect(LOESCHEN_GLOCKE).toBe("mitteilungen:loeschen_glocke_1121");
    expect(loeschenGlockeAn()).toBe(false);
  });

  it("AUS : le 🗑 d'aujourd'hui — setMsgs appelé une fois, tout de suite, NON attendu ; aucune cloche touchée", async () => {
    const { mitteilungLoeschen } = await laden();
    const setMsgs = vi.fn(() => new Promise(() => {}));               // un écrivain qui ne répond jamais ne retient rien
    const repo = { zurueckziehenAlle: vi.fn() };
    const r = mitteilungLoeschen(m, setMsgs, repo, { an: () => false });
    expect(r).toBeUndefined();
    expect(setMsgs).toHaveBeenCalledTimes(1);
    expect(setMsgs.mock.calls[0][0](liste)).toEqual([{ id: "m-0" }]);  // le même filtre qu'avant
    await new Promise((ok) => setTimeout(ok, 30));
    expect(repo.zurueckziehenAlle).not.toHaveBeenCalled();
  });

  it("AN : écriture acceptée → la cloche du message part ; écriture REFUSÉE (false) → aucune cloche retirée", async () => {
    const { mitteilungLoeschen } = await laden();
    const repo = { zurueckziehenAlle: vi.fn(async () => ({ entfernt: 1 })) };
    await mitteilungLoeschen(m, vi.fn(async () => true), repo, { an: () => true });
    await vi.waitFor(() => expect(repo.zurueckziehenAlle).toHaveBeenCalledWith(["mitteilung:m-1:ma:ma-7"]));
    const repo2 = { zurueckziehenAlle: vi.fn() };
    expect(await mitteilungLoeschen(m, vi.fn(async () => false), repo2, { an: () => true })).toBe(false);
    await new Promise((ok) => setTimeout(ok, 30));
    expect(repo2.zurueckziehenAlle).not.toHaveBeenCalled();
  });

  it("AN, HORS LIGNE : la porte des cloches ne répond jamais — le geste rend la main dès que l'écriture a répondu", async () => {
    const { mitteilungLoeschen } = await laden();
    const repo = { zurueckziehenAlle: vi.fn(() => new Promise(() => {})) };
    const r = await Promise.race([
      mitteilungLoeschen(m, vi.fn(async () => undefined), repo, { an: () => true }),
      new Promise((ok) => setTimeout(() => ok("HAENGT"), 1000)),
    ]);
    expect(r).not.toBe("HAENGT");
    expect(repo.zurueckziehenAlle).toHaveBeenCalledTimes(1);
  });
});
