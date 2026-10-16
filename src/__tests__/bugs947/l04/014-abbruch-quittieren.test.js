// ============================================================
//  BUGS-947 · L04 · annexe partie B, constat 014 —
//  `wiederherstellungAbbruchQuittieren` HORS SWEEP, SANS CONTROLE.
//  `src/lib/backup.js` L1929.
//
//  Ce geste efface le bandeau qui dit « la derniere restauration s est coupee
//  au milieu ». Apres lui, plus rien a l ecran ne rappelle que la maison est
//  restee dans un etat intermediaire — et c etait le SEUL geste de ce fichier
//  a ne porter ni acteur ni ligne de journal, quand ses trois voisins
//  (effacement des protocoles, remise a zero, annulation d une
//  restauration) en portent deux.
//
//  IL NE DEVIENT PAS UNE GARDE, ET N INVENTE PAS DE MOTIF OBLIGATOIRE : ce
//  n est pas une reparation, c est une lecture (la note du fichier le dit).
//  Mais la lecture se SIGNE, et la coupure qu on vient de declarer lue reste
//  nommee au journal — avec la clef sur laquelle elle est tombee.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../../lib/storage.js";
import { wiederherstellungAbbruchQuittieren, abgebrocheneWiederherstellung,
  WIEDERHERSTELLUNG_ABBRUCH_KEY } from "../../../lib/backup.js";
import { EVENTLOG_KEY, setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";

const COUPURE = {
  ts: "2026-10-14T08:12:00.000Z", schluessel: "state:fileindex",
  geschrieben: 12, verbleibend: 3, gesamt: 15, erstelltAm: "2026-10-13T22:00:00.000Z",
  welt: "demo", wer: "Wilfrid Nya", meldung: "Kollision (veraltet): state:fileindex",
};

beforeEach(async () => {
  setDemo(true); setGlobalDemo(false);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(null);
  await sSet(WIEDERHERSTELLUNG_ABBRUCH_KEY, COUPURE);
});

const ligne = async () =>
  (await verlaufListe("system")).find((e) => e.aktion === "wiederherstellung_abbruch_quittiert");

describe("BUGS-947 L04 · 014 · l accuse de lecture se signe", () => {
  it("① le bandeau part, et la lecture entre au journal avec la clef de la coupure", async () => {
    expect(await wiederherstellungAbbruchQuittieren({ wer: "Anna Weber" })).toBe(true);
    expect(await abgebrocheneWiederherstellung(), "le bandeau part — c est son travail").toBe(null);

    const ev = await ligne();
    expect(ev, "declarer lue une restauration coupee est un acte").toBeTruthy();
    expect(ev.akteur).toBe("Anna Weber");
    expect(ev.details.schluessel, "la clef sur laquelle la maison s est arretee").toBe("state:fileindex");
    expect(ev.details.geschrieben).toBe(12);
    expect(ev.details.gesamt).toBe(15);
    expect(ev.vorher).toBe("Abbruch-Hinweis offen");
    expect(ev.nachher).toBe("quittiert");
  });

  it("② sans acteur nomme, c est la personne de la session qui signe", async () => {
    setVerlaufAkteur({ name: "Wilfrid Nya", rolle: "Administrator" });
    await wiederherstellungAbbruchQuittieren();
    expect((await ligne()).akteur).toBe("Wilfrid Nya");
  });

  it("③ il ne REFUSE rien et ne reclame aucun motif : une lecture n est pas une garde", async () => {
    await expect(wiederherstellungAbbruchQuittieren()).resolves.toBe(true);
    expect(await sGet(WIEDERHERSTELLUNG_ABBRUCH_KEY, null)).toBe(null);
  });

  it("④ quittancer n est pas reparer : la maison reste ou la coupure l a laissee", async () => {
    await sSet("state:wa", { "KW33|0|0": { gemeldet: "Anna" } });
    await wiederherstellungAbbruchQuittieren({ wer: "Anna Weber" });
    expect(await sGet("state:wa", null)).toEqual({ "KW33|0|0": { gemeldet: "Anna" } });
    expect((await sGet(EVENTLOG_KEY, [])).length, "une seule ligne, pas une reparation").toBe(1);
  });
});
