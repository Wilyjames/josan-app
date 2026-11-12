// ============================================================
//  24.09.2026 — ORDRE DE LE PROPRIÉTAIRE (« fais tout pour avoir 100 % de
//  Seitenabdeckung ») : LE DEMANDEUR NE POUVAIT PAS RETIRER SA PROPRE
//  DEMANDE.
//
//  MESURÉ À L'ÉCRAN, dans la nuit du 23 au 24.09 : un Schichttausch au
//  statut « kollege » (« wartet auf die Zusage des Kollegen ») n'offrait
//  AUCUN bouton à la Disposition (SonstigeAntraegeBereich.jsx ne boutonne
//  que beantragt/pruefung/rueckfrage) et le demandeur n'avait, lui,
//  strictement aucun geste (MaSonstigeAntraege.jsx, « MEINE
//  TAUSCHANTRÄGE » n'affichait que la carte, jamais un acte). Deux Tausch
//  de sonde sont restés ouverts depuis le 17.09, bloquant leur case
//  (`schichtSchluessel`) sans qu'aucune des deux Abteilungen puisse y
//  toucher.
//
//  DEUX ÉTAGES, comme les bancs voisins de ce module (n°303 : ni jsdom ni
//  testing-library ici) :
//   UNIT  — la porte réelle `tauschZurueckziehen`, magasin en mémoire.
//   KETTE — la source des deux écrans qui l'appellent (regex sur le texte,
//           comme `agenten-konf2-S30-rueckweg-auf-demselben-recht.test.js`).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { ANTRAG_UEBERGANG } from "../timeline.js";

const GLOCKEN = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GLOCKEN.push(n); return n; },
    zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo, SONSTIGE_KEY } = await import("../repository.js");

const MA = { id: "p-kette-rz24-ma", name: "P-KETTE-RZ24 Selin" };
const KOLLEGE = { id: "p-kette-rz24-kollege", name: "P-KETTE-RZ24 Bora" };
const SCHICHT = { weekTag: "24.09-30.09.26", block: 0, tag: 2, pi: 5,
  label: "Mittwoch · P-KETTE-RZ24-Baustelle" };
const MOTIF = "Termin fällt aus — Tausch nicht mehr nötig";

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  GLOCKEN.length = 0;
});

/** Un Tausch qui NOMME un collègue — naît « kollege » (11.08). */
async function tauschKollege() {
  return repo.antragStellen({ typ: "tausch", mitarbeiterId: MA.id, name: MA.name,
    grund: "Arzttermin", zielMitarbeiterId: KOLLEGE.id, schichtRef: SCHICHT });
}
const lies = async (id) => (await repo.uebersicht()).antraege.find((x) => x.id === id);

// ------------------------------------------------------------
//  UNIT — la porte réelle
// ------------------------------------------------------------
describe("tauschZurueckziehen · le demandeur retire sa propre demande", () => {
  it("① au statut « kollege », le demandeur retire — la demande tombe « entfallen »", async () => {
    const a = await tauschKollege();
    expect(a.status, "précondition").toBe("kollege");
    const n = await repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF });
    expect(n.status).toBe("entfallen");
    expect(n.entfallenGrund).toBe(MOTIF);
  });

  it("② au statut « beantragt » (sans collègue), le demandeur retire aussi", async () => {
    const a = await repo.antragStellen({ typ: "tausch", mitarbeiterId: MA.id, name: MA.name,
      grund: "Sonstiges", zielMitarbeiterId: KOLLEGE.id, schichtRef: SCHICHT });
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: KOLLEGE.id, antwort: "ja" });
    expect((await lies(a.id)).status, "précondition : Zusage → beantragt").toBe("beantragt");
    const n = await repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF });
    expect(n.status).toBe("entfallen");
  });

  it("③ le Verlauf porte le VRAI état — `antrag_entfallen`, avant/après, motif", async () => {
    const a = await tauschKollege();
    await repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF });
    const spuren = await verlaufListe();
    const d = spuren.find((x) => x.aktion === "antrag_entfallen" && x.ref && x.ref.antragId === a.id);
    expect(d, "n°158 : aucun acte sans trace").toBeTruthy();
    expect(d.vorher).toBe("kollege");
    expect(d.nachher).toBe("entfallen");
    expect(d.grund).toBe(MOTIF);
  });

  it("④ le collègue nommé apprend que la question n'a plus d'objet", async () => {
    const a = await tauschKollege();
    await repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF });
    const g = GLOCKEN.find((n) => n.an === "ma:" + KOLLEGE.id && n.typ === "tausch_zurueckgezogen");
    expect(g, "entscheiderAdresse ne connaît pas le collègue — cette cloche-ci est à part").toBeTruthy();
    expect(g.text).toContain(MOTIF);
  });

  it("⑤ le demandeur qui retire lui-même n'apprend pas sa propre décision — la Disposition, elle, l'apprend", async () => {
    const a = await tauschKollege();
    await repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF });
    expect(GLOCKEN.some((n) => n.an === "ma:" + MA.id), "silence chez celui qui vient d'agir").toBe(false);
    expect(GLOCKEN.some((n) => n.an === "dispo:einsatzleiter"), "la Disposition perd une ligne, elle doit le savoir").toBe(true);
  });

  it("⑥ la Disposition (einsatzleiter) retire À LA PLACE du demandeur — qui l'apprend, cette fois", async () => {
    const a = await tauschKollege();
    const n = await repo.tauschZurueckziehen({ id: a.id, akteur: "Nina Cavusoglu",
      rolle: "einsatzleiter", grund: MOTIF });
    expect(n.status).toBe("entfallen");
    expect(GLOCKEN.some((g) => g.an === "ma:" + MA.id), "ce n'est pas lui qui a agi — il doit l'apprendre").toBe(true);
  });

  it("⑦ master et chefin passent aussi — la même porte que kannBearbeiten(tausch)", async () => {
    for (const rolle of ["master", "chefin"]) {
      const a = await tauschKollege();
      const n = await repo.tauschZurueckziehen({ id: a.id, akteur: "P-KETTE-" + rolle, rolle, grund: MOTIF });
      expect(n.status, rolle).toBe("entfallen");
    }
  });

  it("⑧ un tiers anonyme (ni demandeur, ni rôle nommé) reste refusé — rien n'est écrit", async () => {
    const a = await tauschKollege();
    await expect(repo.tauschZurueckziehen({ id: a.id, akteur: "curieux", grund: MOTIF }))
      .rejects.toThrow(/Antragsteller|zuständige Stelle/);
    expect((await lies(a.id)).status, "un refus n'écrit rien").toBe("kollege");
  });

  it("⑨ un rôle SANS pouvoir sur le Tausch (le Lohn) reste refusé", async () => {
    const a = await tauschKollege();
    await expect(repo.tauschZurueckziehen({ id: a.id, akteur: "P-KETTE-lohn", rolle: "lohn", grund: MOTIF }))
      .rejects.toThrow();
    expect((await lies(a.id)).status).toBe("kollege");
  });

  it("⑩ sans motif, la porte refuse — même verrou que ses sœurs (genehmigungZuruecknehmen)", async () => {
    const a = await tauschKollege();
    await expect(repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: "" }))
      .rejects.toThrow(/Grund/);
    expect((await lies(a.id)).status).toBe("kollege");
  });

  it("⑪ une demande déjà en examen (« pruefung ») n'est plus retirable par cette porte — sa PROPRE porte de retour existe", async () => {
    const a = await repo.antragStellen({ typ: "tausch", mitarbeiterId: MA.id, name: MA.name,
      grund: "Sonstiges", zielMitarbeiterId: KOLLEGE.id, schichtRef: SCHICHT });
    await repo.tauschKollegeAntwort({ id: a.id, mitarbeiterId: KOLLEGE.id, antwort: "ja" });
    await repo.antragBearbeiten({ id: a.id, status: "pruefung", bearbeitetVon: "Nina", darfEntscheiden: true });
    await expect(repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF }))
      .rejects.toThrow(/zurückziehen/);
    expect((await lies(a.id)).status).toBe("pruefung");
  });

  it("⑫ un Vorschuss ne se retire pas par cette porte — elle nomme le type qu'il faudrait être", async () => {
    const a = await repo.antragStellen({ typ: "vorschuss", mitarbeiterId: MA.id, name: MA.name,
      betrag: 100, grund: "Miete" });
    await expect(repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF }))
      .rejects.toThrow(/Schichttausch/);
  });

  it("⑬ IDEMPOTENT — un second retrait sur un antrag déjà « entfallen » ne réécrit rien et ne resonne pas deux fois", async () => {
    const a = await tauschKollege();
    const premier = await repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF });
    GLOCKEN.length = 0;
    const avant = (await verlaufListe()).length;
    const second = await repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: "un autre motif" });
    expect(second.status).toBe("entfallen");
    expect(second.entfallenGrund, "le premier motif fait foi").toBe(premier.entfallenGrund);
    expect((await verlaufListe()).length, "le rejeu n'ajoute pas de ligne").toBe(avant);
    expect(GLOCKEN, "le rejeu ne sonne pas deux fois").toHaveLength(0);
  });

  it("⑭ `ANTRAG_UEBERGANG` porte déjà kollege→entfallen et beantragt→entfallen — la porte s'appuie sur un chemin qui existe", () => {
    expect(ANTRAG_UEBERGANG.kollege).toContain("entfallen");
    expect(ANTRAG_UEBERGANG.beantragt).toContain("entfallen");
  });

  it("⑮ le magasin brut ne perd pas la ligne — `uebersicht` la montre toujours, fermée", async () => {
    const a = await tauschKollege();
    await repo.tauschZurueckziehen({ id: a.id, akteur: MA.id, grund: MOTIF });
    const S = await sGet(SONSTIGE_KEY, {});
    const ligne = S.antraege.find((x) => x.id === a.id);
    expect(ligne, "rien n'est détruit — la maison n'efface pas une décision").toBeTruthy();
    expect(ligne.status).toBe("entfallen");
  });
});

// ------------------------------------------------------------
//  KETTE — écran → porte (source : ni jsdom ni testing-library, n°303)
// ------------------------------------------------------------
describe("tauschZurueckziehen · KETTE écran → porte", () => {
  const MA_SRC = readFileSync(
    new URL("../components/MaSonstigeAntraege.jsx", import.meta.url), "utf8");
  const DISPO_SRC = readFileSync(
    new URL("../components/SonstigeAntraegeBereich.jsx", import.meta.url), "utf8");
  const DEPOT = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
  const HOOKS = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");

  it("le demandeur : MaSonstigeAntraege.jsx appelle `sa.tauschZurueckziehen`", () => {
    expect(MA_SRC).toMatch(/sa\.tauschZurueckziehen\(\{\s*id:\s*a\.id,\s*akteur:\s*me\.id/);
  });

  it("le bouton du demandeur ne s'offre qu'aux DEUX statuts ouverts au retrait", () => {
    expect(MA_SRC).toMatch(/\["kollege",\s*"beantragt"\]\.includes\(a\.status\)/);
  });

  it("le bouton du demandeur respecte `nurLesen` — l'emprunt de vue ne retire rien à sa place", () => {
    const bloc = MA_SRC.slice(MA_SRC.indexOf('"kollege", "beantragt"'), MA_SRC.indexOf('"kollege", "beantragt"') + 400);
    expect(bloc).toMatch(/disabled=\{nurLesen\}/);
    expect(bloc).toMatch(/if \(nurLesen\) return;/);
  });

  it("la Disposition : SonstigeAntraegeBereich.jsx appelle `sa.tauschZurueckziehen` avec rôle ET acteur", () => {
    expect(DISPO_SRC).toMatch(/sa\.tauschZurueckziehen\(\{\s*id:\s*a\.id,\s*grund:\s*notiz,\s*akteur:\s*drole,\s*rolle:\s*drole\s*\}\)/);
  });

  it("le bouton Dispo ne s'affiche que sur le statut « kollege », et se garde par `kannBearbeiten`", () => {
    const zone = DISPO_SRC.slice(DISPO_SRC.indexOf('a.status === "kollege" && ('),
      DISPO_SRC.indexOf('a.status === "kollege" && (') + 1100);
    expect(zone).toContain("kannBearbeiten(drole, a.typ)");
    expect(zone).toContain('tt("Zurückziehen (Dispo)")');
  });

  it("le bouton Dispo exige le motif — le même verrou que ses voisins de la carte", () => {
    const zone = DISPO_SRC.slice(DISPO_SRC.indexOf('a.status === "kollege" && ('),
      DISPO_SRC.indexOf('a.status === "kollege" && (') + 1100);
    expect(zone).toMatch(/disabled=\{!clean\(notiz\)\}/);
  });

  it("la porte refuse sans acteur reconnu, refuse sans motif, et refuse hors fenêtre — les trois messages vivent dans le dépôt", () => {
    expect(DEPOT).toContain("nur der Antragsteller oder die zuständige Stelle zieht diesen Antrag zurück");
    expect(DEPOT).toContain("Ein Rückzug braucht einen Grund — bitte die Notiz ausfüllen");
    expect(DEPOT).toMatch(/\["kollege", "beantragt"\]\.includes\(a\.status\)/);
  });

  it("le hook `useSonstigeAntraege` expose la porte à l'écran — sans lui, `sa.tauschZurueckziehen` n'existe pour personne", () => {
    expect(HOOKS).toMatch(/tauschZurueckziehen:\s*aktion\(\(a\)\s*=>\s*sonstigeAntraegeRepository\.tauschZurueckziehen\(a\)\)/);
  });

  it("la façade du repository délègue la porte AVANT `tauschUmsetzen` — sa dernière ligne reste la dernière (n158)", () => {
    const faconde = DEPOT.slice(DEPOT.indexOf("const _sonstigeAntraegeRepositoryRoh"));
    const iTZ = faconde.indexOf("async tauschZurueckziehen(a)");
    const iTU = faconde.indexOf("async tauschUmsetzen(a)");
    expect(iTZ, "la délégation existe").toBeGreaterThan(-1);
    expect(iTU, "la dernière ligne de la façade n'a pas bougé").toBeGreaterThan(iTZ);
  });
});
