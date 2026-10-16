//  S051-2 (MEDIUM) — deux corrections sur une v1 distribuee faisaient DEUX v2.
//
//  La garde « une Fassung n'a qu'une suite » (Q-B1 ⑥) ne vivait que dans
//  `versionAnlegen`. La branche `istVerteilt` de `korrigieren` appelle
//  `neueVersion` en direct, et ni l'une ni l'autre ne regardait si la piece
//  avait deja un successeur. Deux corrections rangeaient donc deux v2 ayant le
//  MEME vorgaenger : la chaine bifurquait, et `aktuelleVersion` choisissait
//  l'une des deux sans que personne l'ait decide.
import { describe, it, expect, beforeEach, vi } from "vitest";

vi.mock("../../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../../lib/verlauf.js");
const { dokumentAblage, DOKUMENTE_KEY } = await import("../../../lib/dokument/ablage.js");
const { LNW_VORLAGE_ID } = await import("../../../lib/lnwVordruck.js");
const { LNW_INFRAGO } = await import("../../../lib/kunden.js");
await import("jspdf");
await import("jspdf-autotable");

const VORLAGE = LNW_VORLAGE_ID(LNW_INFRAGO);
const GABARIT = {
  id: VORLAGE, version: "1", titel: "Leistungsnachweis",
  kopf: [{ feld: "akte", label: "AKTE" }],
  abschnitte: [{ art: "felder", titel: "A", felder: [{ feld: "bemerkung", label: "Bemerkung" }] }],
  unterschriften: [{ label: "Ort, Datum" }],
};

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "Anna Muster", drole: "lohn" });
});

/** Un LN rangé puis PARTI de la maison par la porte du partage : elle pose la
 *  marque de distribution, donc `korrigieren` prend sa branche `istVerteilt` —
 *  celle que ce banc veut atteindre. */
const verteilterLn = async () => {
  const r = await dokumentAblage.entwurfAnlegen({
    vorlage: VORLAGE, vorlageVersion: "1", akte: "AKTE-S051", baustelle: "28.09-04.10.26|0",
    felder: { akte: { wert: "AKTE-S051", schicht: "plan", herkunft: "Aktenregister" } },
    von: "Anna Muster", kennung: "g-1",
  });
  expect(r.refus).toBeUndefined();
  //  La marque de distribution ne se pose pas sans un artefact a nommer : on
  //  tire donc le PDF d'abord, comme l'ecran le fait.
  const ex = await dokumentAblage.exportieren(r.dokument.id, GABARIT, { von: "Anna Muster" });
  expect(ex.refus).toBeUndefined();
  const g = await dokumentAblage.geteilt(r.dokument.id, { von: "Anna Muster" });
  expect(g.refus).toBeUndefined();
  expect(g.dokument.verteilt, "la marque de distribution n'est pas posee").toBeTruthy();
  return g.dokument;
};
const korrigiere = (id, wert) => dokumentAblage.korrigieren(id, GABARIT, {
  aenderungen: [{ art: "feld", feld: "bemerkung", wert }],
  von: "Anna Muster", grund: "Korrektur",
});

describe("S051-2 — une Fassung distribuee n'a qu'une suite", () => {
  it("la premiere correction tire la v2", async () => {
    const d = await verteilterLn();
    const r = await korrigiere(d.id, "erste");
    expect(r.refus).toBeUndefined();
    expect(r.neueVersion).toBe(true);
    expect(r.dokument.version).toBe(2);
    expect(r.dokument.vorgaenger).toBe(d.id);
  });

  it("la seconde est REFUSEE, et elle nomme la suite qui existe", async () => {
    const d = await verteilterLn();
    const a = await korrigiere(d.id, "erste");
    expect(a.refus).toBeUndefined();
    const b = await korrigiere(d.id, "zweite");
    expect(b.refus).toBeTruthy();
    expect(b.refus.code).toBe("schon_nachfolger");
    expect(b.refus.nachfolger).toBe(a.dokument.id);
    expect(b.refus.version).toBe(2);
  });

  it("et la chaine ne bifurque pas : une seule v2 au magasin", async () => {
    const d = await verteilterLn();
    await korrigiere(d.id, "erste");
    await korrigiere(d.id, "zweite");
    const liste = await sGet(DOKUMENTE_KEY, []);
    expect(liste.filter((x) => x.vorgaenger === d.id).length).toBe(1);
  });
});
