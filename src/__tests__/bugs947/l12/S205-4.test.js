// ============================================================
//  BUGS-947 / L12 · S205-4 (LOW) et S205-3 (LOW), S204-7 (LOW) —
//  « UN HORODATAGE N'EST PAS UNE DATE », « UN ID INCONNU REPARTAIT COMME
//  UNE SUPPRESSION », « L'INSTANTANE DATAIT DE TROIS AWAIT PLUS TOT ».
//
//  S205-4. `monatsWache` faisait `String(datum).slice(0,7)`. Pour une date
//  nue (« 2026-09-30 ») c'est juste. Pour un INSTANT — `deletedAt`, qui est
//  un ISO UTC — ce n'est pas le mois de Berlin : 2026-09-30T22:30Z est le
//  01.10 a Berlin, et la garde lisait « 2026-09 ». Elle jugeait le mois
//  d'a cote : elle refusait une purge dont le mois est ouvert, et laissait
//  passer celle dont le mois est clos. Une frontiere de mois ne se
//  franchit pas a cause d'un fuseau.
//
//  S205-3. `dokumentLoeschen` sur un id inconnu : la `map` ne changeait
//  rien, mais le Verlauf inscrivait « dokument_geloescht » et la porte
//  rendait `{id}`. L'ecran disait « entfernt », le journal portait un
//  retrait qui n'a pas eu lieu, et la piece visee etait toujours la.
//
//  S204-7. `kostenLoeschen` lisait `state:statistik` AVANT d'ecrire
//  `state:verwaltung` et la ligne de Verlauf, puis le reecrivait ENTIER :
//  tout ce qu'une autre porte y posait dans cette fenetre etait perdu. Et
//  cette cle n'appartient pas a ce module, donc elle n'est pas serialisee
//  avec lui.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../../modules/verwaltung/repository.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../../../modules/abschluss/repository.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const monatSchliessen = async (monat) => {
  await sSet(ABSCHLUSS_KEY, { [monat]: { monat, status: "geschlossen",
    von: "le propriétaire", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
};
const leer = { maDokumente: [], dokumentTypen: [{ id: "t1", name: "BÜP", kategorie: "sonstiges" }],
  schulungen: [], kostenPositionen: [], psaArtikel: [], psaBestellungen: [],
  urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [] };

// Le retrait a eu lieu le 30.09 a 22:30 UTC — c'est-a-dire le 01.10 a Berlin.
const RETRAIT_UTC = "2026-09-30T22:30:00.000Z";
const archiviert = { id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-31",
  deletedAt: RETRAIT_UTC };

describe("S205-4 · la garde du mois lit l'instant a l'heure de Berlin", () => {
  it("un retrait du 01.10 berlinois n'est pas retenu par un SEPTEMBRE clos", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, maDokumente: [{ ...archiviert }] });
    await monatSchliessen("2026-09");
    const r = await verwaltungRepository.dokumentWiederherstellen({ id: "d1",
      grund: "Irrtum", akteur: "Vera", drole: "verwaltung" });
    expect(r, "l'instant appartient a octobre, et octobre est ouvert").toBeTruthy();
  });

  it("…et il EST retenu par un OCTOBRE clos, qui est bien son mois", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, maDokumente: [{ ...archiviert }] });
    await monatSchliessen("2026-10");
    await expect(verwaltungRepository.dokumentWiederherstellen({ id: "d1",
      grund: "Irrtum", akteur: "Vera", drole: "verwaltung" }))
      .rejects.toThrow(/2026-10 ist abgeschlossen/);
  });

  it("une date NUE reste lue telle quelle — rien ne se deplace sans raison", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, kostenPositionen: [{ id: "k1",
      kategorie: "leasing", bezeichnung: "x", betrag: 10, datum: "2026-09-01",
      verteilungsregel: "direkt" }] });
    await monatSchliessen("2026-09");
    await expect(verwaltungRepository.kostenLoeschen("k1", { grund: "Irrtum", akteur: "Vera" })).rejects.toThrow(/2026-09 ist abgeschlossen/);
  });
});

describe("S205-3 · un id inconnu n'est pas une suppression", () => {
  it("la porte refuse, et le journal ne porte rien", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    await expect(verwaltungRepository.dokumentLoeschen("inexistant",
      { akteur: "Vera", grund: "Irrtum" })).rejects.toThrow(/nicht gefunden/);
    const l = (await verlaufListe("verwaltung")).filter((e) => e && e.aktion === "dokument_geloescht");
    expect(l, "un retrait qui n'a pas eu lieu ne s'inscrit pas").toEqual([]);
  });

  it("un vrai document part toujours, et une seconde fois ne redit rien", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, maDokumente: [{ id: "d1", mitarbeiterId: "m1",
      typId: "t1", ablaufAm: "2026-12-31", deletedAt: null }] });
    expect(await verwaltungRepository.dokumentLoeschen("d1",
      { akteur: "Vera", grund: "Irrtum" })).toMatchObject({ id: "d1" });
    expect(await verwaltungRepository.dokumentLoeschen("d1",
      { akteur: "Vera", grund: "Irrtum" })).toMatchObject({ schon: true });
  });
});

describe("S204-7 · l'ecriture de state:statistik relit juste avant d'ecrire", () => {
  it("ce qu'une autre porte a pose pendant la fenetre survit", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer, kostenPositionen: [{ id: "k1",
      kategorie: "leasing", bezeichnung: "Bagger", betrag: 900, datum: "2026-11-02",
      verteilungsregel: "direkt" }] });
    await sSet("state:statistik", { zuordnungen: { k1: "B-A2-03" }, eigeneKosten: [] });
    // La porte voisine ecrit DANS la fenetre : entre le sGet du debut et le
    // sSet de la fin, un classement neuf arrive pour une AUTRE position.
    const vorher = await sGet("state:statistik", null);
    await sSet("state:statistik", { ...vorher,
      zuordnungen: { ...vorher.zuordnungen, k9: "B-B1-01" } });
    await verwaltungRepository.kostenLoeschen("k1", { grund: "doppelt", akteur: "Vera" });
    const nach = await sGet("state:statistik", null);
    expect(nach.zuordnungen.k1, "la position retiree perd son classement").toBeUndefined();
    expect(nach.zuordnungen.k9, "celle de la porte voisine le garde").toBe("B-B1-01");
    expect(nach.eigeneKosten, "et le reste de la cle n'est pas efface").toEqual([]);
  });
});
