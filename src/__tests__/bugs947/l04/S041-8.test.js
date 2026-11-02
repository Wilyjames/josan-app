// ============================================================
//  BUGS-947 · L04 · S041-8 — LE FILET D AVANT NOMMAIT UN MELANGE.
//  `src/lib/backup.js` vorWiederherstellungAblegen (L430-432).
//
//  Les morceaux du filet portent des noms FIXES : ils ecrasent ceux du filet
//  precedent. L index, lui, s ecrivait EN DERNIER — donc pendant toute la
//  duree de l ecriture, l ANCIEN index restait debout et nommait des morceaux
//  deja remplaces. Une ecriture tombee au milieu laissait cet index-la :
//  `vorWiederherstellungVoll` rendait alors un etat MIXTE — des clefs du
//  nouveau filet, des clefs de l ancien — comme un instant coherent de la
//  maison, et c est sur cet instant-la qu une annulation serait partie.
//
//  La note du fichier promet pourtant l inverse (« un filet coupe au milieu
//  n a pas d index, donc il se lit comme ABSENT »). Ce banc mesure l ORDRE
//  REEL des ecritures par le temoin de `storage.js` : l index part d abord.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet, setzeSchreibBeobachter } from "../../../lib/storage.js";
import { backupWiederherstellen, sammleBackup, vorWiederherstellungVoll,
  VOR_WIEDERHERSTELLUNG_KEY } from "../../../lib/backup.js";

const MONTAG = "2026-08-10";
/** Les morceaux vivent sous `…:t:<clef>`, l index sous `…:latest`. */
const FAMILLE = "backup:vor_wiederherstellung";

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  await sSet("app:stammdaten", { mitarbeiter: [{ id: "m1", name: "Anna" }] });
  await sSet("plan:index", ["KW33"]);
  await sSet("plan:week:KW33", { tag: "KW33", monday: MONTAG, blocks: [{ id: "b1", ma: "m1" }] });
  await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
});
afterEach(() => { setzeSchreibBeobachter(null); setGlobalDemo(false); });

describe("BUGS-947 L04 · S041-8 · l index du filet part AVANT ses morceaux", () => {
  it("① l ancien index est invalide des la premiere ecriture, et le nouveau arrive en dernier", async () => {
    const photo = await sammleBackup();
    // Un filet d avant existe deja : c est lui qui mentirait.
    await backupWiederherstellen(photo, { rolle: "master" });
    expect(await vorWiederherstellungVoll(), "le premier filet est bien la").toBeTruthy();

    const ordre = [];
    setzeSchreibBeobachter((k) => { if (String(k).startsWith(FAMILLE)) ordre.push(String(k)); });
    await backupWiederherstellen(photo, { rolle: "master" });
    setzeSchreibBeobachter(null);

    const morceaux = ordre.filter((k) => k !== VOR_WIEDERHERSTELLUNG_KEY);
    const indexAux = ordre.map((k, i) => (k === VOR_WIEDERHERSTELLUNG_KEY ? i : -1)).filter((i) => i >= 0);
    expect(morceaux.length, "le filet s ecrit bien en morceaux").toBeGreaterThan(1);
    expect(indexAux.length, "l index est touche DEUX fois : invalide, puis pose").toBe(2);
    expect(indexAux[0], "la premiere ecriture du filet est celle de l index").toBe(0);
    expect(indexAux[1], "et la derniere aussi").toBe(ordre.length - 1);
  });

  it("② entre les deux, l index ne nomme rien : un filet coupe se lit comme ABSENT", async () => {
    const photo = await sammleBackup();
    await backupWiederherstellen(photo, { rolle: "master" });

    let gesehen;   // ce que vaudrait l index au moment ou le premier morceau s ecrit
    setzeSchreibBeobachter((k) => {
      if (gesehen === undefined && String(k).startsWith(FAMILLE + ":t:"))
        gesehen = MEM[VOR_WIEDERHERSTELLUNG_KEY];
    });
    await backupWiederherstellen(photo, { rolle: "master" });
    setzeSchreibBeobachter(null);

    expect(gesehen, "aucun index ne nomme les morceaux pendant qu ils s ecrivent").toBe(null);
    expect(await sGet(VOR_WIEDERHERSTELLUNG_KEY, null), "et le filet entier finit pose").toBeTruthy();
  });
});
