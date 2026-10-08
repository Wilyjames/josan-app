// ============================================================
//  08.10.2026 · LOT H5 : DANS LA DÉMO, ON PEUT ZUORDNEN QUELQU'UN
//  QUI EST À L'ÉCRAN.
//
//  CE QUI A ÉTÉ MESURÉ. Funktionsliste de la démo : la personne est là,
//  nommée, avec ses lignes. On choisit « 150 SA », on clique Zuordnen, et la
//  porte refuse « Diese Personalakte gibt es nicht mehr ».
//
//  LA CAUSE, et elle n'est PAS dans la porte. Le chargement de la démo pose
//  `normSd(demoData().stammdaten)` dans l'état React de l'hôte, et l'écran
//  reçoit cette copie par sa propriété `stammdaten`. Le magasin
//  `app:stammdaten` reste vide, et la porte le relit (c'est la vérité
//  fraîche, et c'est juste). Hors de la démo les deux côtés sont le MÊME
//  magasin : l'hôte charge par `stammdatenLesen()`, qui lit cette clé, et se
//  réabonne à elle. Le refus mesuré était donc un artefact de la démo.
//
//  CE QUE CE BANC GARDE DANS LES DEUX SENS. Que le versement ouvre le geste,
//  ET que le refus reste entier pour le seul cas réel qui l'atteigne : un
//  identifiant qui n'est dans aucune fiche.
//
//  DONNÉES INVENTÉES : noms de fantaisie, préfixe « P-H5 ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, sSeriell } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { STAMMDATEN_KEY } from "../../lohnsaetze.js";
import { normSd } from "../../lohn.js";
import { funktionslisteBauen } from "../../funktionsliste.js";
import { demoData } from "../../demoData.js";
import { VERWALTUNG_KEY } from "../../../modules/verwaltung/repository.js";
import { funktionenRepository } from "../../../modules/verwaltung/funktionenRepository.js";
import { demoStammdatenVersen } from "../hostMagazine.demodata.js";

const ALMA = { id: "ma-h5-1", name: "P-H5 Alma Verstett" };
const BENNO = { id: "ma-h5-2", name: "P-H5 Benno Quaritz" };
const HEUTE = "2026-10-08";

/** Le semis de l'hôte, à la forme de `demoData().stammdaten`. */
const SAAT = () => normSd({ mitarbeiter: [{ ...ALMA }, { ...BENNO }] });

const portes = (demo = true) => ({ demo, sGet, sSet, sSeriell });

/** Les lignes TELLES QUE L'ÉCRAN LES VOIT : il les bâtit de sa propriété
 *  `stammdaten`, la copie de l'hôte, jamais du magasin. */
const zeilenAmSchirm = (sd, maFunktionen = {}) =>
  funktionslisteBauen({ sd, wochen: [], qualis: [], heute: HEUTE, maFunktionen }).zeilen;

const ficheVon = async (id) => {
  const blob = await sGet(STAMMDATEN_KEY, null);
  return ((blob && blob.mitarbeiter) || []).find((m) => m && m.id === id);
};
const zuordnungVon = async (id) => {
  const S = await sGet(VERWALTUNG_KEY, null);
  return (S && S.maFunktionen && S.maFunktionen[id]) || null;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  // Celui qui pousse la porte : la Verwaltung, l'un des profils que
  // `SCHREIB_BEREICHE.verwaltung` nomme. Le droit n'est pas le sujet ici.
  setVerlaufAkteur({ name: "P-H5 Verwalterin", rolle: "Verwaltung", drole: "verwaltung" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); setGlobalDemo(false); });

describe("H5 · dans la démo, le magasin porte les gens que l'écran montre", () => {
  it("CAUSE, gardée : la personne est à l'écran et la porte refuse, parce que le magasin est vide", async () => {
    const sd = SAAT();
    const noms = zeilenAmSchirm(sd).map((z) => z.name);
    expect(noms, "elle est bien à l'écran, c'est tout le problème").toContain(ALMA.name);
    expect(await sGet(STAMMDATEN_KEY, null), "le magasin que la porte relit est vide").toBe(null);
    await expect(funktionenRepository.funktionenBestaetigen({ maId: ALMA.id, codes: ["150 SA"] }))
      .rejects.toThrow("Diese Personalakte gibt es nicht mehr");
  });

  it("avec le versement, le geste entre, et se relit dans la fiche ET dans la Zuordnung", async () => {
    const sd = SAAT();
    expect(await demoStammdatenVersen(sd, portes())).toBe(STAMMDATEN_KEY);
    const r = await funktionenRepository.funktionenBestaetigen({ maId: ALMA.id, codes: ["150 SA"] });
    expect(r.geaendert).toBe(true);
    expect((await ficheVon(ALMA.id)).funktionen).toEqual(["150 SA"]);
    expect(await zuordnungVon(ALMA.id), "la cascade a remis la Zuordnung en phase").toEqual(["150 SA"]);
  });

  it("plusieurs fonctions en un seul geste, et le magasin les porte toutes (521)", async () => {
    await demoStammdatenVersen(SAAT(), portes());
    const r = await funktionenRepository.funktionenBestaetigen({
      maId: BENNO.id, codes: ["150 SA", "300 SAS"], grund: "Von Hand zugeordnet (mehrere)" });
    expect(r.funktionen).toEqual(["150 SA", "300 SAS"]);
    expect((await ficheVon(BENNO.id)).funktionen).toEqual(["150 SA", "300 SAS"]);
    expect(await zuordnungVon(BENNO.id)).toEqual(["150 SA", "300 SAS"]);
  });

  it("le retrait d'UNE seule fonction laisse l'autre, et son motif voyage (519)", async () => {
    await demoStammdatenVersen(SAAT(), portes());
    await funktionenRepository.funktionenBestaetigen({ maId: BENNO.id, codes: ["150 SA", "300 SAS"] });
    const r = await funktionenRepository.funktionenZuruecknehmen({
      maId: BENNO.id, codes: ["150 SA"], grund: "P-H5 : ne conduit plus" });
    expect(r.funktionen).toEqual(["300 SAS"]);
    expect((await ficheVon(BENNO.id)).funktionen).toEqual(["300 SAS"]);
    expect(await zuordnungVon(BENNO.id)).toEqual(["300 SAS"]);
  });

  it("un magasin DÉJÀ écrit l'emporte entier : un semis ne recouvre pas une écriture", async () => {
    await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: ALMA.id, name: "P-H5 nom écrit", funktionen: ["100 SI"] }] });
    expect(await demoStammdatenVersen(SAAT(), portes()), "rien versé").toBe(null);
    const blob = await sGet(STAMMDATEN_KEY, null);
    expect(blob.mitarbeiter.length).toBe(1);
    expect(blob.mitarbeiter[0].name).toBe("P-H5 nom écrit");
  });

  it("hors de la démo rien n'est écrit, et un semis sans gens n'est pas versé", async () => {
    expect(await demoStammdatenVersen(SAAT(), portes(false))).toBe(null);
    expect(await sGet(STAMMDATEN_KEY, null)).toBe(null);
    expect(await demoStammdatenVersen({ mitarbeiter: [] }, portes())).toBe(null);
    expect(await demoStammdatenVersen(null, portes())).toBe(null);
    expect(await sGet(STAMMDATEN_KEY, null)).toBe(null);
  });

  it("LE REFUS RESTE : un identifiant qui n'est dans aucune fiche est toujours refusé", async () => {
    await demoStammdatenVersen(SAAT(), portes());
    await expect(funktionenRepository.funktionenBestaetigen({ maId: "ma-h5-fantome", codes: ["150 SA"] }))
      .rejects.toThrow("Diese Personalakte gibt es nicht mehr");
  });

  it("le monde de démo RÉEL : ses gens ont un identifiant, et la première ligne devient assignable", async () => {
    const sd = normSd(demoData().stammdaten);
    const zeilen = zeilenAmSchirm(sd);
    expect(zeilen.length, "la démo montre des gens").toBeGreaterThan(0);
    const sansId = (sd.mitarbeiter || []).filter((m) => m && m.name && !m.id);
    expect(sansId.map((m) => m.name), "sans identifiant, aucune porte ne peut écrire sur eux").toEqual([]);
    expect(await demoStammdatenVersen(sd, portes())).toBe(STAMMDATEN_KEY);
    const cible = (sd.mitarbeiter || []).find((m) => m && m.id && m.name);
    const r = await funktionenRepository.funktionenBestaetigen({ maId: cible.id, codes: ["150 SA"] });
    expect(r.funktionen).toEqual(["150 SA"]);
    expect(await zuordnungVon(cible.id)).toEqual(["150 SA"]);
  });

  it("le chargement de la démo verse EXACTEMENT ce qu'il donne à l'écran, près des cartes de l'hôte", () => {
    const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const ecran = src.indexOf("stammdaten:normSd(d.stammdaten)");
    const versement = src.indexOf("m.demoStammdatenVersen(normSd(d.stammdaten),p)");
    const cartes = src.indexOf("m.demoHostMagazineVersen(S,p)");
    expect(ecran, "l'écran reçoit normSd(d.stammdaten)").toBeGreaterThan(0);
    expect(versement, "le magasin reçoit LA MÊME valeur").toBeGreaterThan(0);
    expect(cartes).toBeGreaterThan(0);
    expect(versement - ecran).toBeGreaterThan(0);
    expect(versement - ecran).toBeLessThan(1600);
  });
});
