// ============================================================
//  05.09.2026 · DÉCISION 28 — LA PIÈCE DU DÉPÔT SE VOIT AU DATENCENTER.
//
//  « chaque export s'enregistre comme pièce (mois, type, auteur, horodatage,
//  empreinte) DANS LE DATENCENTER ; un second export du même mois remplace le
//  premier et le dit. » (ENTSCHEIDUNGEN-26-2026-09-05.md, décision 28.)
//
//  Le dépôt lui-même a son banc chez lui (dateien/__tests__, décision 28).
//  Celui-ci garde la MOITIÉ VISIBLE : que la pièce arrive bien au centre, dans
//  la catégorie qui la protège, avec le statut que sa source déduit, et que la
//  pièce REMPLACÉE y reste — « archivée, jamais détruite », exactement comme
//  la pièce d'un Aushang (§ 11) et celle d'un Bericht (§ 12).
//
//  À BLANC : logique pure, aucun écran, aucun navigateur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sammleDokumente, kategorienFuer, bearbStatusVon, bearbBilanz, katMeta,
  filtereDokumente, datencenterBadge } from "../logic.js";
import { datencenterRepository } from "../repository.js";
import { lohnExportAblegen, lohnExportRepository } from "../../dateien/lohnexport.js";

const MONAT = "2026-09";
const REF = { modul: "Lohn-Monat", monat: MONAT, datei: `Josan_DATEV_Lohn_${MONAT}.csv`,
  mitarbeiter: 7, ohneFreigabe: 2 };

const ablegen = (art, ref = REF, inhalt = null) =>
  lohnExportAblegen(art, ref, { inhalt, akteur: "Uwe Pfaff", drole: "lohn" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("Décision 28 · la pièce d'un export au Datencenter", () => {
  it("elle entre au centre, classée `lohn`, et son origine se lit dans la Zuordnung", async () => {
    await ablegen("datev");
    const dokumente = sammleDokumente({ lohnExporte: await lohnExportRepository.liste() });
    expect(dokumente, "l'export n'entre nulle part").toHaveLength(1);
    const d = dokumente[0];
    expect(d.kategorie, "un fichier de paie doit être rangé avec la paie").toBe("lohn");
    expect(d.name).toBe(REF.datei);
    expect(d.bezug, "l'origine que la décision nomme").toContain("Lohn-Export");
    expect(d.bezug).toContain(MONAT);
    expect(d.bezug).toContain("DATEV");
    expect(d.wer, "la pièce ne dit pas qui l'a sortie").toBe("Uwe Pfaff");
    expect(d.datum, "la pièce ne dit pas quand").toBeTruthy();
    expect(d.id.startsWith("lohnexport:"), "l'id ne dit pas d'où la pièce vient").toBe(true);
    // Le fichier est parti sur le disque de celui qui a cliqué : l'app n'en a
    // jamais eu un octet. C'est pour cela que la décision demande l'empreinte.
    expect(d.dateiId).toBe(null);
  });

  it("la catégorie `lohn` est CONFIDENTIELLE — elle n'appartient qu'à la paie", () => {
    expect(kategorienFuer("lohn")).toContain("lohn");
    // Un profil sans domaine propre (Material, Statistiker) n'ouvre ni la
    // santé ni la paie : la pièce d'un export ne lui est donc pas visible.
    expect(kategorienFuer("material"), "un fichier de paie s'est ouvert à tout le monde")
      .not.toContain("lohn");
    expect(kategorienFuer("einsatzleiter")).not.toContain("lohn");
    expect(katMeta("lohn").label).toBe("Lohnabrechnungen");
  });

  it("un export n'est pas une TÂCHE : il n'arrive pas « neu » et ne gonfle aucun badge", async () => {
    await ablegen("datev");
    const dokumente = sammleDokumente({ lohnExporte: await lohnExportRepository.liste() });
    expect(bearbStatusVon(dokumente[0], {})).toBe("bearbeitet");
    const z = bearbBilanz(dokumente.map((d) => ({ ...d, bearbStatus: bearbStatusVon(d, {}) })));
    expect(z.offen, "l'export s'est mis à réclamer du travail").toBe(0);
    expect(z.bearbeitet).toBe(1);
    expect(datencenterBadge(dokumente.map((d) => ({ ...d, bearbStatus: bearbStatusVon(d, {}) })), "lohn"))
      .toBe(0);
  });

  it("la pièce REMPLACÉE reste au centre, au statut `archiviert`", async () => {
    await ablegen("datev", REF, "erste Fassung");
    await ablegen("datev", REF, "zweite Fassung");
    const dokumente = sammleDokumente({ lohnExporte: await lohnExportRepository.liste() });
    expect(dokumente, "la pièce d'hier a disparu du centre").toHaveLength(2);
    const stände = dokumente.map((d) => bearbStatusVon(d, {})).sort();
    expect(stände).toEqual(["archiviert", "bearbeitet"]);
  });

  it("on la RETROUVE — la recherche du centre lit son nom, son origine et son auteur", async () => {
    await ablegen("datev");
    await ablegen("csv", { modul: "Lohn-Monat", monat: MONAT, datei: "Josan_Lohn_2026-09.csv", mitarbeiter: 7 });
    const dokumente = sammleDokumente({ lohnExporte: await lohnExportRepository.liste() });
    expect(filtereDokumente(dokumente, { suche: "Lohn-Export" })).toHaveLength(2);
    expect(filtereDokumente(dokumente, { suche: "DATEV" })).toHaveLength(1);
    expect(filtereDokumente(dokumente, { suche: "Uwe" })).toHaveLength(2);
  });

  it("le centre LIT le dépôt par sa source — comme les onze autres", async () => {
    await ablegen("datev");
    const q = await datencenterRepository.quellen();
    expect(Array.isArray(q.lohnExporte), "le centre ne lit pas le dépôt").toBe(true);
    expect(q.lohnExporte).toHaveLength(1);
    expect(sammleDokumente({ ...q })).toHaveLength(1);
  });

  it("SAIN — sans dépôt, le centre ne change pas d'un iota", () => {
    expect(sammleDokumente({})).toEqual([]);
    expect(sammleDokumente({ lohnExporte: null })).toEqual([]);
    expect(sammleDokumente({ lohnExporte: [{ ohneId: true }] }),
      "une pièce sans identité est entrée quand même").toEqual([]);
  });
});
