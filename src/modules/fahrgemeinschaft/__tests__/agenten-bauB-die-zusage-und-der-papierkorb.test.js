// ============================================================
//  04.09.2026 · CONSTRUCTEUR B — « ICH KOMME » ÉTAIT TERMINAL, ET LA FAHRT
//  SUPPRIMÉE PARTAIT DANS UN FILTER SEC.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — docs/AUTOPILOT/V10/RUNDEN/
//  ecrans-a-construire-2026-09-04.md, liste B, « Dignité », verbatim :
//
//    « Fahrgemeinschaft — `empfangZurueckziehen` : « Ich komme » est
//      terminal par personne ; la porte manque, le bouton vit dans
//      App.jsx:10890. Corbeille de la Fahrt supprimée (`wiederherstellen`
//      sur state:fahrgemeinschaft_papierkorb). »
//
//  CE QUE MESURE CE BANC — les portes RÉELLES jouées sur le magasin en
//  mémoire (MEM/DEMO), l'état relu après chaque geste, le Verlauf relu, la
//  corbeille relue, et l'écran RENDU par react-dom/server.
//
//  RÈGLE APPLIQUÉE (le propriétaire, 04.09.2026) : motif Pflicht, verrou du mois
//  clos, Verlauf avant → après, cloche à l'équipage — et JAMAIS un filter
//  sec sur une pièce qui porte une preuve.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import {
  fahrgemeinschaftRepository, fahrgemeinschaftenRepository,
  FAHRG_KEY, FAHRGN_KEY, FAHRG_PAPIERKORB_KEY,
} from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "FG-B-EINSATZ";
const HEUTE = new Date().toISOString().slice(0, 10);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Einsatzplanung" });
});

/** Une Fahrgemeinschaft CONFIRMÉE dont un homme a dit « je viens ». */
async function fgMitZusage() {
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [{
    id: "fg-1", datum: HEUTE, baustelle: "Speyer Bf", status: "Bestätigt",
    fahrer: { maId: "ma-fahrer", name: "Dorian" },
    mitfahrer: [{ maId: "ma-milan", name: "Milan" }],
    treffpunkt: "Lager", abfahrtZeit: "05:45", empfangen: {} }] });
  await fahrgemeinschaftenRepository.empfangBestaetigen("fg-1",
    { maId: "ma-milan", name: "Milan" }, AKTEUR);
  return "fg-1";
}
const fg = async () => (await fahrgemeinschaftenRepository.liste()).find((x) => x.id === "fg-1");

/** Une Fahrt du jour, avec un passager. */
async function eineFahrt() {
  await sSet(FAHRG_KEY, { fahrten: [{
    id: "f-1", datum: HEUTE, baustelle: "Speyer Bf", abfahrtOrt: "Lager",
    abfahrtZeit: "05:45", zielOrt: "Speyer Bf", fahrzeugId: null,
    fahrerId: "ma-fahrer", fahrerName: "Dorian", plaetze: 3,
    mehrfahrzeugGrund: null, mitfahrer: [{ maId: "ma-milan", name: "Milan" }],
    ts: new Date().toISOString() }] });
  return "f-1";
}

// ============================================================
describe("B · ① « Ich komme » se reprend — l'homme n'est plus attendu pour rien", () => {
  it("sans MOTIF, la porte refuse — une parole donnée ne se retire pas en silence", async () => {
    await fgMitZusage();
    await expect(fahrgemeinschaftenRepository.empfangZurueckziehen("fg-1",
      { maId: "ma-milan", name: "Milan" }, "  ", AKTEUR)).rejects.toThrow(/Grund/i);
    expect((await fg()).empfangen["ma-milan"], "la zusage tient").toBeTruthy();
  });

  it("avec motif : la zusage tombe, l'histoire reste, le Verlauf porte les deux états", async () => {
    await fgMitZusage();
    const vorher = (await fg()).empfangen["ma-milan"];
    expect(vorher, "il avait bien dit oui").toBeTruthy();
    const neu = await fahrgemeinschaftenRepository.empfangZurueckziehen("fg-1",
      { maId: "ma-milan", name: "Milan" }, "Kind krank — er fährt selbst", AKTEUR);
    expect(neu.empfangen["ma-milan"], "il n'est plus annoncé").toBeUndefined();
    // ON N'EFFACE PAS L'HISTOIRE.
    expect(neu.empfangZurueckgezogen["ma-milan"].bestaetigtAm, "le oui d'avant reste lisible").toBe(vorher);
    expect(neu.empfangZurueckgezogen["ma-milan"].grund).toMatch(/Kind krank/);
    const e = (await verlaufListe("fahrgemeinschaft")).find((x) => x.aktion === "empfang_zurueckgezogen");
    expect(e, "le geste porte son nom au Verlauf").toBeTruthy();
    expect(e.vorher).toMatch(/zugesagt am/);
    expect(e.nachher).toBe("keine Zusage");
    expect(e.grund).toMatch(/Kind krank/);
  });

  it("une personne SANS zusage n'a rien à retirer — la porte le dit", async () => {
    await fgMitZusage();
    await expect(fahrgemeinschaftenRepository.empfangZurueckziehen("fg-1",
      { maId: "ma-timon", name: "Timon" }, "war nie zugesagt", AKTEUR))
      .rejects.toThrow(/keine Zusage/i);
  });

  it("MOIS CLOS : la porte refuse et le dit", async () => {
    await fgMitZusage();
    const monat = HEUTE.slice(0, 7);
    const spy = vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(fahrgemeinschaftenRepository.empfangZurueckziehen("fg-1",
      { maId: "ma-milan", name: "Milan" }, "zu spät", AKTEUR))
      .rejects.toThrow(new RegExp(`Monat ${monat} ist geschlossen`));
    spy.mockRestore();
    expect((await fg()).empfangen["ma-milan"], "rien n'a bougé").toBeTruthy();
  });
});

// ============================================================
describe("B · ② la Fahrt supprimée va dans une corbeille — elle ne s'évapore pas", () => {
  it("la suppression range la pièce, avec son auteur et son motif", async () => {
    await eineFahrt();
    await fahrgemeinschaftRepository.loeschen("f-1", AKTEUR, "Schicht abgesagt");
    expect(await fahrgemeinschaftRepository.liste(), "elle quitte le plan").toHaveLength(0);
    const korb = await fahrgemeinschaftRepository.papierkorb();
    expect(korb, "…et elle est dans la corbeille").toHaveLength(1);
    expect(korb[0].geloescht).toBe(true);
    expect(korb[0].geloeschtVon).toBe(AKTEUR);
    expect(korb[0].geloeschtGrund).toMatch(/abgesagt/);
    expect(korb[0].mitfahrer, "avec ses passagers — c'est la preuve").toHaveLength(1);
    // Le magasin porte la clé nommée par la liste B.
    expect(await sGet(FAHRG_PAPIERKORB_KEY, null), "state:fahrgemeinschaft_papierkorb").toBeTruthy();
  });

  it("elle revient TELLE QU'ELLE ÉTAIT — conducteur et passagers compris", async () => {
    await eineFahrt();
    await fahrgemeinschaftRepository.loeschen("f-1", AKTEUR, "Irrtum");
    const f = await fahrgemeinschaftRepository.wiederherstellen("f-1", AKTEUR,
      "Die Schicht findet doch statt");
    expect(f.fahrerName).toBe("Dorian");
    expect(f.mitfahrer, "le passager revient avec elle").toHaveLength(1);
    expect(f.geloescht, "les marques de la corbeille ne remontent pas").toBeUndefined();
    expect(f.wiederhergestelltGrund).toMatch(/doch statt/);
    expect(await fahrgemeinschaftRepository.liste()).toHaveLength(1);
    expect(await fahrgemeinschaftRepository.papierkorb(), "la corbeille se vide de cette pièce").toHaveLength(0);
    const e = (await verlaufListe("fahrgemeinschaft")).find((x) => x.aktion === "fahrt_wiederhergestellt");
    expect(e.vorher).toBe("gelöscht");
    expect(e.nachher).toBe("aktiv");
    expect(e.grund).toMatch(/doch statt/);
    expect(e.details.geloeschtVon, "et la trace dit qui l'avait supprimée").toBe(AKTEUR);
  });

  it("une Fahrt qui n'est pas dans la corbeille ne se ressuscite pas", async () => {
    await expect(fahrgemeinschaftRepository.wiederherstellen("f-999", AKTEUR, "egal"))
      .rejects.toThrow(/Papierkorb/i);
  });

  it("MOIS CLOS : une Fahrt d'un mois payé ne se ressuscite pas en silence", async () => {
    await eineFahrt();
    await fahrgemeinschaftRepository.loeschen("f-1", AKTEUR, "Irrtum");
    const monat = HEUTE.slice(0, 7);
    const spy = vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(fahrgemeinschaftRepository.wiederherstellen("f-1", AKTEUR, "doch"))
      .rejects.toThrow(new RegExp(`Monat ${monat} ist geschlossen`));
    spy.mockRestore();
    expect(await fahrgemeinschaftRepository.papierkorb(), "elle reste dans la corbeille").toHaveLength(1);
  });
});

// ============================================================
describe("B · ③ l'écran RENDU : le droit décide du bouton, la lecture ne change pas", () => {
  const korbInhalt = [{ id: "f-1", datum: HEUTE, baustelle: "Speyer Bf",
    fahrerName: "Dorian", mitfahrer: [{ maId: "ma-milan", name: "Milan" }],
    geloescht: true, deletedAt: "2026-09-03T18:00:00.000Z",
    geloeschtVon: AKTEUR, geloeschtGrund: "Schicht abgesagt" }];

  const rendere = async (drole) => {
    vi.resetModules();
    vi.doMock("@tanstack/react-query", async () => {
      const echt = await vi.importActual("@tanstack/react-query");
      return { ...echt, useQuery: ({ queryKey }) => ({
        data: String(queryKey) === "fahrgemeinschaft,papierkorb" ? korbInhalt : [],
        isLoading: false, refetch: () => {} }) };
    });
    vi.doMock("../../fuhrpark/index.js", () => ({
      useFuhrpark: () => ({ laedt: false, fahrzeuge: [] }),
      fahrzeugNutzungssperre: () => null }));
    const { default: Bereich } = await import("../components/FahrgemeinschaftBereich.jsx");
    const html = renderToStaticMarkup(createElement(Bereich,
      { mitarbeiter: [], baustellen: [], weeks: [], toast: () => {},
        akteur: AKTEUR, drole, startSeg: "fahrten" }));
    vi.doUnmock("@tanstack/react-query"); vi.doUnmock("../../fuhrpark/index.js");
    vi.resetModules();
    return html;
  };

  it("le Papierkorb se montre, et le rôle qui écrit voit « ↩ Wiederherstellen »", async () => {
    const html = await rendere("einsatzleiter");
    expect(html, "la corbeille est à l'écran").toMatch(/Papierkorb/);
    expect(html).toMatch(/Wiederherstellen/);
  });

  it("le rôle qui ne fait que lire ne le voit pas — et lit quand même la pièce", async () => {
    const html = await rendere("lohn");
    expect(html).not.toMatch(/Wiederherstellen/);
    // LA LECTURE NE CHANGE PAS.
    expect(html, "le conducteur reste lisible").toMatch(/Dorian/);
    expect(html, "le motif de la suppression aussi").toMatch(/Schicht abgesagt/);
  });
});
