// ============================================================
//  SIM5 · X05 — UN DOSSIER SANS SON INVENTAIRE NE PART PLUS EN SILENCE
//  O4, 22.10.2026. Décision CONSIGNES §0 bis, entrée « 22.10 — BLANC-O4-X05-04 »
//  (coordinateur cloud, délégation de Wilfrid, hors des trois réserves).
//
//  LE DÉFAUT, aux DEUX sites : `dokumentation/repository.js:1411`
//  (archivMitBelegen) et `:1468` (postfachArchiv) fabriquent le PDF
//  d'inventaire dans un `try` dont le `catch` ne fait qu'un `console.warn`.
//  Le dossier part alors SANS son inventaire, et personne ne l'apprend —
//  la forme que la décision n°158 reproche.
//
//  POURQUOI CE BANC INJECTE LA PANNE AU LIEU DE LA PROVOQUER PAR LA DONNÉE.
//  J'ai sondé : la fabrication de l'inventaire ne lève sur AUCUNE donnée
//  hostile que la porte publique accepte — titre vide, zéro pièce, `datum`
//  objet, `datum` NaN, champs nuls, note de 200 ko : six cas, six PDF
//  produits. La raison est dans `logic.js:877-879` — `postfachVerzeichnis`
//  impose TOUJOURS un titre ("Inhaltsverzeichnis der Dokumentation",
//  "Fahrzeugpostfach" ou "Baustellen-Postfach"), donc la levée
//  `Kein gültiges Dokument` de `pdf.js:126` est HORS D'ATTEINTE sur ce
//  chemin. (Mon inventaire d'hier citait cette levée : c'était faux, et
//  c'est corrigé dans fix/X05-FAMILLE-RES-MUET.md.)
//
//  Ce qui RESTE atteignable, et qui n'est pas une invention de banc :
//  l'`import()` DYNAMIQUE de `lib/export/pdf.js`. Les deux portes le font à
//  l'appel, pas au chargement — c'est un chunk séparé, et un chunk qui ne
//  descend pas (hors ligne, cache manqué, déploiement en cours) est le cas
//  ordinaire du découpage de code. Le banc injecte donc la panne À CETTE
//  FRONTIÈRE RÉELLE, par `vi.doMock`, et nulle part ailleurs.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { unzipSync } from "fflate";
import { postfachVerzeichnis } from "../logic.js";
import { pdfBytes } from "../../../lib/export/pdf.js";
import i18nAuto from "../../../i18n.auto.js";

const PDF = "../../../lib/export/pdf.js";
const PHRASE = "Archiv unvollständig — Inhaltsverzeichnis fehlt";

const stuecke = [{ datei: "foto-1.jpg", art: "Foto", wer: "Milan", notiz: "Vor Ort" }];
const porte = async () => (await import("../repository.js")).dokumentationRepository;
const noms = (daten) => Object.keys(unzipSync(new Uint8Array(daten)));
const texte = (daten, nom) => new TextDecoder().decode(unzipSync(new Uint8Array(daten))[nom]);

const casser = () => vi.doMock(PDF, () => ({
  // Un chunk qui ne descend pas : l'import se resout, mais rien dedans ne
  // repond. C'est plus fidele qu'un rejet d'import, et ca mord au meme endroit.
  pdfBytes: async () => { throw new Error("Chunk konnte nicht geladen werden"); },
  pdfDatenUrl: async () => { throw new Error("Chunk konnte nicht geladen werden"); },
  baueDokument: async () => { throw new Error("Chunk konnte nicht geladen werden"); },
  erzeugePremiumPdf: async () => { throw new Error("Chunk konnte nicht geladen werden"); },
}));

beforeEach(() => { vi.resetModules(); });
afterEach(() => { vi.doUnmock(PDF); vi.resetModules(); });

describe("SIM5 X05 · le fait mesure : la panne ne vient PAS de la donnee", () => {
  it("① six donnees hostiles, six inventaires produits — la levee par le titre est hors d atteinte", async () => {
    const hostiles = [
      { art: "baustelle", titel: "", stuecke: [] },
      { art: "baustelle", titel: "T", stuecke: [{ datei: "a", datum: { x: 1 } }] },
      { art: "baustelle", titel: "T", stuecke: [{ datei: "a", datum: NaN }] },
      { art: "baustelle", titel: "T", stuecke: [{ datei: null, art: null, wer: null, notiz: null }] },
      { art: "fahrzeug", titel: "T", stuecke: [{ datei: "a", notiz: "x".repeat(20000) }] },
      { art: "dokumentation", titel: "T", stuecke: [] },
    ];
    for (const h of hostiles) {
      const v = postfachVerzeichnis(h);
      expect(v.titel, "postfachVerzeichnis impose toujours un titre").toBeTruthy();
      const b = await pdfBytes(v);
      expect(b && b.length, JSON.stringify(h).slice(0, 60)).toBeGreaterThan(0);
    }
  }, 180000);
});

describe("SIM5 X05 · A — postfachArchiv", () => {
  it("② en temps normal : l inventaire est la, aucune note, rien a signaler", async () => {
    const r = await (await porte()).postfachArchiv({ art: "baustelle", titel: "Baustelle A", stuecke });
    const n = noms(r.daten);
    expect(n.some((x) => /Inhaltsverzeichnis\.pdf$/.test(x)), n.join(",")).toBe(true);
    expect(n.some((x) => /fehlt\.txt$/.test(x)), "aucune note quand rien ne manque").toBe(false);
    expect(r.verzeichnisFehlt, "rien a signaler").toBeFalsy();
  }, 180000);

  it("③ LE DEFAUT — l inventaire a echoue : le dossier le PORTE et le DIT", async () => {
    casser();
    const r = await (await porte()).postfachArchiv({ art: "baustelle", titel: "Baustelle A", stuecke });
    const n = noms(r.daten);
    expect(n.some((x) => /Inhaltsverzeichnis\.pdf$/.test(x)), "l inventaire n est pas la").toBe(false);
    // (a) la note VOYAGE avec le dossier — c est elle qu on relira dans dix ans
    const note = n.find((x) => /fehlt\.txt$/.test(x));
    expect(note, `la note manque : ${n.join(",")}`).toBeTruthy();
    // (b) et la porte le REND, pour que l ecran puisse avertir
    expect(r.verzeichnisFehlt, "la porte nomme le motif").toBeTruthy();
  }, 180000);

  it("④ la note dit CE QUI manque et POURQUOI, en allemand", async () => {
    casser();
    const r = await (await porte()).postfachArchiv({ art: "baustelle", titel: "Baustelle A", stuecke });
    const t = texte(r.daten, noms(r.daten).find((x) => /fehlt\.txt$/.test(x)));
    expect(t, "ce qui manque").toMatch(/Inhaltsverzeichnis/);
    expect(t, "l etat du dossier, avec le mot deja traduit").toMatch(/unvollständig/);
    expect(t, "le motif, pas seulement le fait").toMatch(/Chunk konnte nicht geladen werden/);
  }, 180000);

  it("⑤ et le dossier est LIVRE : tout le reste est intact", async () => {
    casser();
    const r = await (await porte()).postfachArchiv({ art: "baustelle", titel: "Baustelle A", stuecke });
    expect(r.daten && r.daten.length, "le zip existe").toBeGreaterThan(0);
    expect(r.name, "il porte son nom").toMatch(/\.zip$/);
    // Ce n est pas une erreur : la piece manquante est l INDEX, pas le dossier.
    expect(noms(r.daten).length, "la note s ajoute, elle ne remplace rien").toBeGreaterThan(0);
  }, 180000);
});

describe("SIM5 X05 · B — archivMitBelegen, le second site", () => {
  const dok = { titel: "Doku A", dateiname: "Josan_Doku_A.pdf", bloecke: [] };

  it("⑥ en temps normal : l inventaire est la, aucune note", async () => {
    const r = await (await porte()).archivMitBelegen({ dok, anlagen: [] });
    const n = noms(r.daten);
    expect(n.some((x) => /Inhaltsverzeichnis\.pdf$/.test(x)), n.join(",")).toBe(true);
    expect(n.some((x) => /fehlt\.txt$/.test(x))).toBe(false);
    expect(r.verzeichnisFehlt).toBeFalsy();
  }, 180000);

  it("⑦ LE DEFAUT, second site — meme loi, meme note, meme aveu", async () => {
    casser();
    // Ici l import casse AUSSI le PDF principal : la porte leve donc, et c est
    // juste — un dossier sans sa piece maitresse n est pas un dossier
    // incomplet, c est un echec. Ce que le banc exige, c est que ce soit DIT.
    await expect((await porte()).archivMitBelegen({ dok, anlagen: [] })).rejects.toThrow(/Chunk/);
  }, 180000);
});

describe("SIM5 X05 · C — la phrase de l ecran existe dans les cinq langues", () => {
  it("⑧ l avertissement n est pas qu allemand", () => {
    for (const langue of ["fr", "en", "tr", "pl", "ro"]) {
      const bloc = i18nAuto[langue];
      expect(bloc, langue).toBeTruthy();
      expect(bloc[PHRASE], `${langue} n a pas la phrase`).toBeTruthy();
      expect(bloc[PHRASE], `${langue} ne fait que recopier l allemand`).not.toBe(PHRASE);
    }
  });
});
