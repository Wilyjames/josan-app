// ============================================================
//  BUGS-947 · L04 · annexe partie B, constat 014 —
//  `wiederherstellungAbbruchQuittieren` HORS SWEEP, SANS CONTROLE.
//  `src/lib/backup.js` L1929.
//
//  Ce geste efface le bandeau qui dit « la derniere restauration s est coupee
//  au milieu ». Il posait `null` sur la clef : apres lui, plus rien dans la
//  maison ne disait qu une restauration s etait coupee, ni quand, ni sur
//  quelle clef, ni qui l avait lu — et c etait le SEUL geste de ce fichier a
//  ne porter ni acteur ni trace, quand ses trois voisins en portent deux.
//
//  IL NE DEVIENT PAS UNE GARDE, ET NE RECLAME AUCUN MOTIF : ce n est pas une
//  reparation, c est une lecture (la note du fichier le dit, et ③ le mesure).
//  Mais la lecture se SIGNE, et la coupure SURVIT, marquee `quittiert`. Le
//  bandeau part quand meme — `abgebrocheneWiederherstellung` rend `null` pour
//  une coupure lue — et `quittierterAbbruch` garde le fait entier.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../../lib/storage.js";
import { wiederherstellungAbbruchQuittieren, abgebrocheneWiederherstellung,
  quittierterAbbruch, WIEDERHERSTELLUNG_ABBRUCH_KEY } from "../../../lib/backup.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";

const COUPURE = {
  ts: "2026-10-14T08:12:00.000Z", schluessel: "state:fileindex",
  geschrieben: 12, verbleibend: 3, gesamt: 15, erstelltAm: "2026-10-13T22:00:00.000Z",
  welt: "demo", wer: "le propriétaire", meldung: "Kollision (veraltet): state:fileindex",
};

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(null);
  await sSet(WIEDERHERSTELLUNG_ABBRUCH_KEY, COUPURE);
});

describe("BUGS-947 L04 · 014 · l accuse de lecture se signe, et n efface pas le fait", () => {
  it("① le bandeau part, mais la coupure survit avec son accuse de lecture", async () => {
    expect(await wiederherstellungAbbruchQuittieren({ wer: "Anna Weber" })).toBe(true);
    expect(await abgebrocheneWiederherstellung(), "le bandeau part — c est son travail").toBe(null);

    const q = await quittierterAbbruch();
    expect(q, "effacer une mesure n est pas la lire").toBeTruthy();
    expect(q.schluessel, "la clef sur laquelle la maison s est arretee").toBe("state:fileindex");
    expect(q.geschrieben).toBe(12);
    expect(q.gesamt).toBe(15);
    expect(q.quittiert.wer).toBe("Anna Weber");
    expect(q.quittiert.am, "et l instant de la lecture").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("② sans acteur nomme, c est la personne de la session qui signe", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
    await wiederherstellungAbbruchQuittieren();
    expect((await quittierterAbbruch()).quittiert.wer).toBe("le propriétaire");
  });

  it("③ il ne REFUSE rien et ne reclame aucun motif : une lecture n est pas une garde", async () => {
    await expect(wiederherstellungAbbruchQuittieren()).resolves.toBe(true);
    expect(await abgebrocheneWiederherstellung()).toBe(null);
  });

  it("④ sans coupure ouverte, aucun accuse de lecture n est fabrique", async () => {
    await sSet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null);
    expect(await wiederherstellungAbbruchQuittieren({ wer: "Anna Weber" })).toBe(true);
    expect(await quittierterAbbruch(), "F2 : aucune valeur inventee").toBe(null);
    expect(await sGet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null)).toBe(null);
  });

  it("⑤ quittancer n est pas reparer : la maison reste ou la coupure l a laissee", async () => {
    await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
    await wiederherstellungAbbruchQuittieren({ wer: "Anna Weber" });
    expect(await sGet("state:wa", null)).toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
  });
});
