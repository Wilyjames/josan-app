// ============================================================
//  BUGS-947 / L12 · R1-21 (annexe B, LOW) — « DEUX CLES ETRANGERES
//  REECRITES HORS DE LEUR FILE ».
//
//  `mitarbeiterEntfernt` tourne SERIALISE sur `state:verwaltung`
//  (`seriellesRepository`). Mais sa cascade touche deux cles qui
//  n'appartiennent pas a ce module : `state:qualis` (les Nachweise que
//  ZertPflege et le Mitarbeiter lui-meme deposent) et `state:antraege`
//  (les Urlaub/Krank). Les deux etaient lues ENTIERES puis reecrites
//  ENTIERES, hors de leur propre file : tout ce qu'une autre porte y
//  ecrivait entre le `sGet` et le `sSet` etait perdu.
//
//  La reparation passe les deux lectures-ecritures par `sSeriell(<cle>)`,
//  le meme mecanisme que `seriellesRepository` emploie.
//
//  CE QUE CE BANC TIENT, ET CE QU'IL NE TIENT PAS — dit honnetement. La
//  perte d'ecriture elle-meme ne se REPRODUIT PAS sur le magasin de
//  memoire : `MEM` repond sans attente, les deux retraits ne s'entrelacent
//  donc jamais, et les clauses ② et ③ ci-dessous sont vertes sur le code
//  d'AVANT comme sur celui d'apres. Elles sont ici comme garde de
//  non-regression : la file ne doit rien casser de la cascade. La clause ①
//  mesure la FORME, la seule chose qui distingue les deux codes : chaque
//  cle etrangere est lue ET ecrite DANS sa file. Un banc qui pretendrait
//  prouver la course sur MEM mentirait.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY, QUALIS_KEY,
  ANTRAEGE_KEY } from "../../../modules/verwaltung/repository.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const leer = { maDokumente: [], dokumentTypen: [], schulungen: [], kostenPositionen: [],
  psaArtikel: [], psaBestellungen: [], urlaubKonto: {}, urlaubFreigaben: {},
  maFunktionen: {}, medizinischZugriffe: [] };

const ohneKommentar = (t) => t
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
const REPO = ohneKommentar(readFileSync(
  new URL("../../../modules/verwaltung/repository.js", import.meta.url), "utf8"));

describe("R1-21 · ① la FORME : chaque cle etrangere est ecrite dans SA file", () => {
  it("state:qualis est lu et ecrit dans la file de state:qualis", () => {
    expect(REPO).toContain("await sSeriell(QUALIS_KEY, async () => {");
    const bloc = REPO.split("async function nachweiseArchivieren")[1].split("\nasync function")[0];
    expect(bloc.indexOf("sSeriell(QUALIS_KEY"),
      "la file entoure la lecture ET l'ecriture").toBeLessThan(bloc.indexOf("await sGet(QUALIS_KEY"));
    expect(bloc.indexOf("await sSet(QUALIS_KEY")).toBeGreaterThan(bloc.indexOf("sSeriell(QUALIS_KEY"));
  });

  it("state:antraege aussi", () => {
    expect(REPO).toContain("await sSeriell(ANTRAEGE_KEY, async () => {");
    const bloc = REPO.split("async function antraegeArchivieren")[1].split("\nimport")[0];
    expect(bloc.indexOf("sSeriell(ANTRAEGE_KEY"))
      .toBeLessThan(bloc.indexOf("await sGet(ANTRAEGE_KEY"));
    expect(bloc.indexOf("await sSet(ANTRAEGE_KEY"))
      .toBeGreaterThan(bloc.indexOf("sSeriell(ANTRAEGE_KEY"));
  });

  it("plus une seule ecriture de ces deux cles hors file dans ce fichier", () => {
    const hors = REPO.split("await sSet(QUALIS_KEY").length - 1
      + (REPO.split("await sSet(ANTRAEGE_KEY").length - 1);
    expect(hors, "une ecriture par cle, et chacune dans sa file").toBe(2);
  });
});

describe("R1-21 · ②③ la file ne casse rien de la cascade", () => {
  it("deux retraits en parallele archivent LES DEUX hommes dans state:qualis", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer,
      stammdaten: { mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bernd" }] } });
    await sSet(QUALIS_KEY, [
      { id: "q1", maId: "m1", name: "SiGe", ablauf: "2027-01-01" },
      { id: "q2", maId: "m2", name: "Gabelstapler", ablauf: "2027-01-01" },
    ]);
    await Promise.all([
      verwaltungRepository.mitarbeiterEntfernt("m1", "Vera", "Anna", "Austritt"),
      verwaltungRepository.mitarbeiterEntfernt("m2", "Vera", "Bernd", "Austritt"),
    ]);
    const q = await sGet(QUALIS_KEY, []);
    expect(q.find((x) => x.id === "q1").deletedAt, "le premier retrait tient").toBeTruthy();
    expect(q.find((x) => x.id === "q2").deletedAt,
      "…et le second n'a pas ete efface par le premier").toBeTruthy();
  });

  it("…et les Antraege des deux hommes aussi, dans state:antraege", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer,
      stammdaten: { mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Bernd" }] } });
    await sSet(ANTRAEGE_KEY, [
      { id: "a1", mitarbeiterId: "m1", typ: "urlaub", status: "beantragt" },
      { id: "a2", mitarbeiterId: "m2", typ: "krank", status: "beantragt" },
    ]);
    await Promise.all([
      verwaltungRepository.mitarbeiterEntfernt("m1", "Vera", "Anna", "Austritt"),
      verwaltungRepository.mitarbeiterEntfernt("m2", "Vera", "Bernd", "Austritt"),
    ]);
    const a = await sGet(ANTRAEGE_KEY, []);
    expect(a.find((x) => x.id === "a1").archiviertGrund).toBe("mitarbeiter_entfernt");
    expect(a.find((x) => x.id === "a2").archiviertGrund).toBe("mitarbeiter_entfernt");
  });

  it("un homme sans rien a archiver ne touche a aucune des deux cles", async () => {
    await sSet(VERWALTUNG_KEY, { ...leer });
    await sSet(QUALIS_KEY, [{ id: "q1", maId: "m9", name: "SiGe" }]);
    await sSet(ANTRAEGE_KEY, [{ id: "a1", mitarbeiterId: "m9", typ: "urlaub" }]);
    const r = await verwaltungRepository.mitarbeiterEntfernt("m1", "Vera", "Anna", "Austritt");
    expect(r).toBeTruthy();
    expect((await sGet(QUALIS_KEY, []))[0].deletedAt).toBeUndefined();
    expect((await sGet(ANTRAEGE_KEY, []))[0].deletedAt).toBeUndefined();
  });
});
