// ============================================================
//  FIX 10.09.2026 — LES DOUBLONS DU CATALOGUE DES TYPES DE DOCUMENTS.
//
//  CONSTATÉ EN PRODUCTION (lu en lecture seule par le miroir staging) : les
//  quatre types standard existaient deux fois, deux identifiants par nom, et
//  un des deux « Aufenthaltstitel und Arbeitserlaubnis » n'était pas Pflicht.
//  Huit cartes « 📄 » par Mitarbeiter au lieu de quatre ; un document saisi
//  sur l'une des cartes invisible depuis l'autre ; le verrou de Freigabe et
//  « Wer ist nicht planbar » regardaient chaque exemplaire séparément
//  (trouvé par la sonde lohn-a1-freigabe-gesperrt sur staging).
//
//  DÉCISION DE LE PROPRIÉTAIRE (10.09.2026) : fusionner comme décrit, et
//  « Aufenthaltstitel und Arbeitserlaubnis » reste NON Pflicht.
//
//  CE QUE CE BANC PROUVE, par la porte réelle
//  `verwaltungRepository.dokumentTypenDublettenZusammenfuehren` :
//    ① un seul exemplaire par nom survit — celui qui porte le plus de
//       documents, à égalité le premier du catalogue ;
//    ② les documents des exemplaires retirés sont rattachés au survivant,
//       leur origine gardée (`typIdAlt`) — aucun document ne disparaît ;
//    ③ les exemplaires retirés vont à la corbeille des types, jamais effacés ;
//    ④ un type fusionné n'est Pflicht que si TOUS ses exemplaires l'étaient
//       (c'est ce qui garde Aufenthaltstitel non Pflicht) ;
//    ⑤ les prérequis de fonction des deux exemplaires sont réunis ;
//    ⑥ la fusion se joue UNE fois (version persistée), et ne touche à rien
//       quand le catalogue n'a pas de doublon ;
//    ⑦ après la fusion, `nichtPlanbar` ne voit plus qu'un type par nom.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, sGet, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
import { nichtPlanbar } from "../logic.js";

const T = (id, name, pflicht, extra = {}) => ({ id, name, kategorie: "schein", pflicht, warnungTage: [30, 7],
  voraussetzungFuerFunktionen: [], deletedAt: null, ...extra });
const D = (id, mitarbeiterId, typId, ablaufAm = "2028-12-31") => ({ id, mitarbeiterId, typId, ausgestelltAm: "2026-01-15",
  ablaufAm, pruefung: { status: "geprueft", wer: "Banc", am: "2026-09-10T00:00:00.000Z" }, deletedAt: null });

/** Le catalogue tel qu'il était en production : quatre noms, deux exemplaires chacun. */
const PROD_ARTIG = () => ({
  dokumentTypen: [
    T("psy-1", "Psychologische Untersuchung", true),
    T("bahn-1", "Bahnarzt-Untersuchung", true),
    T("auf-1", "Aufenthaltstitel und Arbeitserlaubnis", false, { voraussetzungFuerFunktionen: ["100 SI"] }),
    T("pruef-1", "Prüfungsschein", true),
    T("psy-2", "Psychologische Untersuchung", true),
    T("bahn-2", "Bahnarzt-Untersuchung", true),
    T("auf-2", "Aufenthaltstitel und Arbeitserlaubnis", true, { voraussetzungFuerFunktionen: ["150 SA"] }),
    T("pruef-2", "Prüfungsschein", true),
  ],
  maDokumente: [
    // Kessler : ses pièces sont sur le SECOND jeu (deux documents) — c'est lui qui survit pour Psy.
    D("d1", "ma-kessler", "psy-2"), D("d2", "ma-perrin", "psy-2"),
    D("d3", "ma-kessler", "psy-1"),
    // Prüfungsschein : un seul document, sur le premier jeu.
    D("d4", "ma-kessler", "pruef-1"),
    // Aufenthaltstitel : un document sur chaque exemplaire.
    D("d5", "ma-kessler", "auf-1"), D("d6", "ma-perrin", "auf-2"),
  ],
  dokumentTypenPapierkorb: [],
  dokumentTypenStandardVersion: 2,
});

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("Verwaltung · les doublons du catalogue des types se fondent en un seul exemplaire par nom", () => {
  it("① quatre noms, quatre types : le survivant est celui qui porte le plus de documents, à égalité le premier du catalogue", async () => {
    await sSet(VERWALTUNG_KEY, PROD_ARTIG());
    const r = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r.zusammengefuehrt).toBe(4);
    const S = await sGet(VERWALTUNG_KEY, null);
    const aktiv = S.dokumentTypen.filter((t) => !t.deletedAt);
    expect(aktiv.map((t) => t.name).sort()).toEqual(["Aufenthaltstitel und Arbeitserlaubnis", "Bahnarzt-Untersuchung", "Prüfungsschein", "Psychologische Untersuchung"]);
    const par = Object.fromEntries(aktiv.map((t) => [t.name, t]));
    expect(par["Psychologische Untersuchung"].id).toBe("psy-2");   // 2 documents contre 1
    expect(par["Prüfungsschein"].id).toBe("pruef-1");                // 1 contre 0
    expect(par["Bahnarzt-Untersuchung"].id).toBe("bahn-1");          // 0 contre 0 → l'ordre du catalogue
    expect(par["Aufenthaltstitel und Arbeitserlaubnis"].id).toBe("auf-1"); // 1 contre 1 → l'ordre du catalogue
  });

  it("② aucun document ne disparaît : ceux des exemplaires retirés sont rattachés au survivant, leur origine gardée", async () => {
    await sSet(VERWALTUNG_KEY, PROD_ARTIG());
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    const S = await sGet(VERWALTUNG_KEY, null);
    expect(S.maDokumente).toHaveLength(6);
    const d3 = S.maDokumente.find((d) => d.id === "d3");
    expect(d3.typId).toBe("psy-2");
    expect(d3.typIdAlt).toBe("psy-1");
    const d6 = S.maDokumente.find((d) => d.id === "d6");
    expect(d6.typId).toBe("auf-1");
    expect(d6.typIdAlt).toBe("auf-2");
    // Un document déjà sur le survivant ne bouge pas et ne reçoit pas d'origine.
    const d1 = S.maDokumente.find((d) => d.id === "d1");
    expect(d1.typId).toBe("psy-2");
    expect(d1.typIdAlt).toBeUndefined();
  });

  it("③ les exemplaires retirés vont à la corbeille des types, avec leur motif — jamais effacés", async () => {
    await sSet(VERWALTUNG_KEY, PROD_ARTIG());
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    const S = await sGet(VERWALTUNG_KEY, null);
    expect(S.dokumentTypenPapierkorb.map((t) => t.id).sort()).toEqual(["auf-2", "bahn-2", "pruef-2", "psy-1"]);
    for (const t of S.dokumentTypenPapierkorb) {
      expect(t.geloescht).toBe(true);
      expect(t.geloeschtVon).toBe("Systemmigration");
      expect(t.geloeschtGrund).toMatch(/Dublette — zusammengeführt mit /);
    }
    expect(S.dokumentTypen.some((t) => t.id === "psy-1")).toBe(false);
  });

  it("④ décision de le propriétaire : « Aufenthaltstitel und Arbeitserlaubnis » reste NON Pflicht — un type fusionné n'est Pflicht que si tous ses exemplaires l'étaient", async () => {
    await sSet(VERWALTUNG_KEY, PROD_ARTIG());
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    const S = await sGet(VERWALTUNG_KEY, null);
    const par = Object.fromEntries(S.dokumentTypen.map((t) => [t.name, t]));
    expect(par["Aufenthaltstitel und Arbeitserlaubnis"].pflicht).toBe(false);
    expect(par["Psychologische Untersuchung"].pflicht).toBe(true);
    expect(par["Bahnarzt-Untersuchung"].pflicht).toBe(true);
    expect(par["Prüfungsschein"].pflicht).toBe(true);
  });

  it("⑤ les prérequis de fonction des deux exemplaires sont réunis sur le survivant", async () => {
    await sSet(VERWALTUNG_KEY, PROD_ARTIG());
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    const S = await sGet(VERWALTUNG_KEY, null);
    const auf = S.dokumentTypen.find((t) => t.name === "Aufenthaltstitel und Arbeitserlaubnis");
    expect([...auf.voraussetzungFuerFunktionen].sort()).toEqual(["100 SI", "150 SA"]);
  });

  it("⑥ la fusion se joue UNE fois ; un catalogue sans doublon n'est pas touché", async () => {
    await sSet(VERWALTUNG_KEY, PROD_ARTIG());
    const r1 = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r1.zusammengefuehrt).toBe(4);
    const S1 = await sGet(VERWALTUNG_KEY, null);
    expect(S1.dokumentTypenDublettenVersion).toBe(1);
    const r2 = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r2.zusammengefuehrt).toBe(0);
    expect(await sGet(VERWALTUNG_KEY, null)).toEqual(S1);

    for (const k of Object.keys(MEM)) delete MEM[k];
    const sauber = { dokumentTypen: [T("a", "Psychologische Untersuchung", true), T("b", "Prüfungsschein", true)],
      maDokumente: [D("x", "ma-1", "a")], dokumentTypenPapierkorb: [], dokumentTypenStandardVersion: 2 };
    await sSet(VERWALTUNG_KEY, sauber);
    const r3 = await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    expect(r3.zusammengefuehrt).toBe(0);
    const S3 = await sGet(VERWALTUNG_KEY, null);
    expect(S3.dokumentTypen).toEqual(sauber.dokumentTypen);
    expect(S3.maDokumente).toEqual(sauber.maDokumente);
    expect(S3.dokumentTypenPapierkorb).toEqual([]);
  });

  it("⑦ après la fusion, « Wer ist nicht planbar » ne juge plus qu'UN type par nom : un Prüfungsschein valable sur l'ancien exemplaire compte", async () => {
    await sSet(VERWALTUNG_KEY, PROD_ARTIG());
    await verwaltungRepository.dokumentTypenDublettenZusammenfuehren();
    const S = await sGet(VERWALTUNG_KEY, null);
    const mitarbeiter = [{ id: "ma-kessler", name: "Kessler", funktionen: [] }];
    const heute = new Date("2026-09-10T09:00:00");
    const liste = nichtPlanbar(mitarbeiter, S.maDokumente, S.dokumentTypen, {}, heute);
    const kessler = liste.find((x) => x.id === "ma-kessler" || x.mitarbeiterId === "ma-kessler" || (x.mitarbeiter && x.mitarbeiter.id === "ma-kessler"));
    // Kessler a Psy, Prüfungsschein et Aufenthaltstitel (non Pflicht) — il lui manque la Bahnarzt-Untersuchung, et rien d'autre.
    const gruende = kessler ? JSON.stringify(kessler) : "";
    expect(gruende).not.toMatch(/Prüfungsschein/);
    expect(gruende).not.toMatch(/Psychologische/);
    expect(gruende).not.toMatch(/Aufenthaltstitel/);
  });
});
