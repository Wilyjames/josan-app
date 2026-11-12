// ============================================================
//  08.10.2026 · CLAUSE 396 — LE MAGASIN DE L'AUDIT-MAPPE, ET Q7 DANS LA
//  PRÉPARATION.
//
//  le propriétaire : « non inclues les lots Les lots Q5, Q6 et Q7 dans ce deploiement
//  ci ». Restaient l'écran de l'Audit-Mappe et son magasin, et le branchement
//  de Q7 dans la préparation. Ce banc garde le magasin et le branchement :
//   ① la Mappe se garde (clé, forme vide, sauvegarde et sortie d'usine) ;
//   ② le tirage se fait DANS le magasin et garde sa graine, il se rejoue ;
//   ③ chaque écriture monte la version, et une version périmée est refusée
//     au lieu d'écraser ce que l'autre vient de poser ;
//   ④ chaque geste laisse sa ligne au Verlauf, avec un libellé allemand ;
//   ⑤ le droit est celui de la matrice, et le refus se REND avec son motif ;
//   ⑥ Q7 fait trois maillons, et ce que la règle a mesuré ne se couvre pas à
//     la main.
//
//  MONDE INVENTÉ : trois chantiers, des noms de personne fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufNachholen } from "../../../lib/verlauf.js";
import { STATE_KEYS } from "../../../lib/backup.js";
import { SCHREIB_BEREICHE, DISPO_ALLOW, darfSchreiben } from "../../../lib/roles.js";
import { AKTION_LABEL } from "../../../modules/verlauf/aktionen.js";
import {
  auditMappeRepository as REPO, AUDIT_MAPPE_KEY, AUDIT_MAPPE_BEREICH, AM_REFUS, mappeNormalisieren,
} from "../auditMappe.js";
import {
  MAILLON_STAND, ketteFuer, gleisBefunde, befundeZusammenfuehren,
} from "../../../lib/audit/auditMappe.js";

const BS = [
  { aNummer: "A-431", kunde: "InfraGo", von: "2026-09-01", bis: "2026-09-30", name: "Musterstadt Hbf" },
  { aNummer: "A-118", kunde: "InfraGo", von: "2026-09-05", bis: "2026-09-06", name: "Beispieldorf" },
  { aNummer: "A-990", kunde: "Andere", von: "2026-09-02", bis: "2026-09-03", name: "Feldweg" },
];
const T = (h) => `2026-10-0${h}T08:00:00.000Z`;
const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });
// 22.10.2026 · lot A — `spure` ne tient plus la file de sa clef (verlauf.js
// `ohneWarten`) : une ligne peut etre EN ROUTE quand le banc lit. La maison lit
// son journal par `verlaufBereit`, qui attend ce qui est en route ; une lecture
// BRUTE doit donc le faire elle-meme. Aucune assertion n'est relachee : la
// ligne attendue doit toujours etre la, et un vrai manque rougit encore.
const log = async (aktion) => { await verlaufNachholen();
  return (await sGet("state:eventlog", [])).filter((e) => e.aktion === aktion); };

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  sitzung("Quentin Prüfer", "qm");
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function neueMappe() {
  const r = await REPO.anlegen({ titel: "DB-Audit Oktober", jetzt: T(1) });
  expect(r.art).toBe("angelegt");
  return r.mappe;
}

describe("396 ① la Mappe se garde", () => {
  it("la clé est sauvegardée et part à la sortie d'usine", () => {
    expect(STATE_KEYS).toContain(AUDIT_MAPPE_KEY);
  });

  it("une Mappe s'ouvre avec son identifiant, sa version 1 et sa première version écrite", async () => {
    const m = await neueMappe();
    expect(m.id).toBe("AM-20261001-0001");
    expect(m.version).toBe(1);
    expect(m.versionen).toEqual([{ version: 1, am: T(1), von: "Quentin Prüfer", geste: "angelegt" }]);
    const liste = await REPO.liste();
    expect(liste.map((x) => x.id)).toEqual([m.id]);
  });

  it("le second appui n'ouvre pas une seconde Mappe, et un titre vide est refusé avec son motif", async () => {
    const m = await neueMappe();
    const r = await REPO.anlegen({ titel: "DB-Audit Oktober" });
    expect(r.refus.code).toBe("schon_angelegt");
    expect(r.refus.id).toBe(m.id);
    expect((await REPO.anlegen({ titel: "  " })).refus.text).toBe(AM_REFUS.ohne_titel);
    expect(await REPO.liste()).toHaveLength(1);
  });

  it("une forme incomplète se relit avec ses formes vides, jamais undefined", () => {
    const m = mappeNormalisieren({ id: "AM-1" });
    expect(m.baustellen).toEqual([]);
    expect(m.hand).toEqual({});
    expect(m.gleis).toEqual({});
    expect(m.version).toBe(1);
  });
});

describe("396 ② le tirage se fait dans le magasin, et il se rejoue", () => {
  it("même graine, même échantillon, et la graine est gardée", async () => {
    const m = await neueMappe();
    const r = await REPO.umfangSetzen({ id: m.id, baustellen: BS, auswahl: { stichprobe: 2, graine: "audit-2026-10" } });
    expect(r.art).toBe("umfang");
    expect(r.mappe.umfang.graine).toBe("audit-2026-10");
    expect(r.mappe.umfang.ausWievielen).toBe(3);
    expect(r.mappe.baustellen).toHaveLength(2);
    // Un second magasin, la même graine : le même échantillon.
    for (const k of Object.keys(MEM)) delete MEM[k];
    const m2 = await neueMappe();
    const r2 = await REPO.umfangSetzen({ id: m2.id, baustellen: BS.slice().reverse(), auswahl: { stichprobe: 2, graine: "audit-2026-10" } });
    expect(r2.mappe.baustellen.map((b) => b.aNummer)).toEqual(r.mappe.baustellen.map((b) => b.aNummer));
  });

  it("sans graine, pas de tirage ; sans chantier, pas de périmètre", async () => {
    const m = await neueMappe();
    expect((await REPO.umfangSetzen({ id: m.id, baustellen: BS, auswahl: { stichprobe: 2 } })).refus.code).toBe("ohne_graine");
    expect((await REPO.umfangSetzen({ id: m.id, baustellen: BS, auswahl: { kunde: "Niemand" } })).refus.code).toBe("ohne_baustellen");
    expect((await REPO.liste())[0].version).toBe(1);
  });
});

describe("396 ③ les versions ne laissent pas écraser l'autre", () => {
  it("chaque écriture monte la version et l'écrit dans la liste des versions", async () => {
    const m = await neueMappe();
    const r = await REPO.umfangSetzen({ id: m.id, basis: 1, baustellen: BS, auswahl: { kunde: "InfraGo" }, jetzt: T(2) });
    expect(r.mappe.version).toBe(2);
    expect(r.mappe.versionen.map((v) => v.geste)).toEqual(["angelegt", "umfang"]);
  });

  it("une écriture sur une version périmée est refusée, et rien ne bouge", async () => {
    const m = await neueMappe();
    await REPO.umfangSetzen({ id: m.id, basis: 1, baustellen: BS, auswahl: { kunde: "InfraGo" } });
    const r = await REPO.befundSetzen({ id: m.id, basis: 1, aNummer: "A-431", glied: "betra", stand: "vorhanden" });
    expect(r.refus.code).toBe("veraltet");
    expect(r.refus.version).toBe(2);
    expect((await REPO.liste())[0].hand).toEqual({});
  });

  it("une Mappe inconnue est refusée, pas créée", async () => {
    expect((await REPO.befundSetzen({ id: "AM-X", aNummer: "A-1", glied: "betra", stand: "fehlt" })).refus.code).toBe("unbekannt");
  });
});

describe("396 ④ les constats à la main et la Gleissicherung, avec leur Verlauf", () => {
  it("un constat à la main garde son auteur, et « nicht gemessen » le retire", async () => {
    const m = await neueMappe();
    await REPO.umfangSetzen({ id: m.id, baustellen: BS, auswahl: { kunde: "InfraGo" } });
    let r = await REPO.befundSetzen({ id: m.id, aNummer: "A-431", glied: "betra", stand: "vorhanden", hinweis: "Betra 12/26", jetzt: T(3) });
    expect(r.mappe.hand["A-431"].betra).toEqual({ stand: "vorhanden", hinweis: "Betra 12/26", von: "Quentin Prüfer", am: T(3) });
    r = await REPO.befundSetzen({ id: m.id, aNummer: "A-431", glied: "betra", stand: "nicht_gemessen" });
    expect(r.mappe.hand["A-431"].betra).toBeUndefined();
    const spur = await log("auditmappe_befund");
    expect(spur).toHaveLength(2);
    expect(spur[0].vorher).toBe("A-431 · betra · nicht_gemessen");
  });

  it("hors du périmètre, maillon ou état inconnu : refusé avec son motif", async () => {
    const m = await neueMappe();
    await REPO.umfangSetzen({ id: m.id, baustellen: BS, auswahl: { kunde: "InfraGo" } });
    expect((await REPO.befundSetzen({ id: m.id, aNummer: "A-990", glied: "betra", stand: "fehlt" })).refus.code).toBe("ausser_umfang");
    expect((await REPO.befundSetzen({ id: m.id, aNummer: "A-431", glied: "kaffee", stand: "fehlt" })).refus.code).toBe("unbekanntes_glied");
    expect((await REPO.befundSetzen({ id: m.id, aNummer: "A-431", glied: "betra", stand: "vielleicht" })).refus.code).toBe("unbekannter_stand");
    expect((await REPO.gleisSetzen({ id: m.id, aNummer: "A-431", sicherungsplan: { erwartet: "V99" } })).refus.code).toBe("unbekannte_form");
  });

  it("la Gleissicherung se garde, et une date vide reste vide", async () => {
    const m = await neueMappe();
    await REPO.umfangSetzen({ id: m.id, baustellen: BS, auswahl: { kunde: "InfraGo" } });
    const r = await REPO.gleisSetzen({
      id: m.id, aNummer: "A-118",
      sicherungsplan: { erwartet: "v10", vorhanden: "V11" },
      posten: [{ name: "Ali Beispiel", funktion: "100", fortbildung: "", nachweisArt: "elba" }, { name: "" }],
    });
    expect(r.mappe.gleis["A-118"]).toEqual({
      sicherungsplan: { erwartet: "V10", vorhanden: "V11" },
      posten: [{ id: "p1", name: "Ali Beispiel", funktion: "100", fortbildung: null, nachweisArt: "ELBA" }],
    });
    expect(await log("auditmappe_gleis")).toHaveLength(1);
  });

  it("LE CHEMIN DE RETOUR : une Mappe se retire avec motif, ne s'écrit plus, et se rétablit", async () => {
    const m = await neueMappe();
    await REPO.umfangSetzen({ id: m.id, baustellen: BS, auswahl: { kunde: "InfraGo" } });
    expect((await REPO.zurueckziehen({ id: m.id, grund: " " })).refus.code).toBe("ohne_grund");
    const r = await REPO.zurueckziehen({ id: m.id, grund: "Audit verschoben", jetzt: T(4) });
    expect(r.mappe.zurueckgezogen).toEqual({ am: T(4), von: "Quentin Prüfer", grund: "Audit verschoben" });
    expect((await REPO.befundSetzen({ id: m.id, aNummer: "A-431", glied: "betra", stand: "fehlt" })).refus.code)
      .toBe("zurueckgezogen");
    expect((await REPO.zurueckziehen({ id: m.id, grund: "nochmal" })).refus.code).toBe("schon_zurueckgezogen");
    const w = await REPO.wiederherstellen({ id: m.id });
    expect(w.mappe.zurueckgezogen).toBeNull();
    expect((await REPO.wiederherstellen({ id: m.id })).refus.code).toBe("nicht_zurueckgezogen");
    // Rien n'a été effacé : la Mappe, son périmètre et ses versions sont là.
    expect(w.mappe.baustellen).toHaveLength(2);
    expect(w.mappe.versionen.map((v) => v.geste)).toEqual(["angelegt", "umfang", "zurueckgezogen", "wiederhergestellt"]);
    expect((await log("auditmappe_wiederhergestellt"))[0].vorher).toBe("Audit verschoben");
  });

  it("chaque geste a son libellé allemand au Verlauf", () => {
    for (const a of ["auditmappe_angelegt", "auditmappe_umfang", "auditmappe_befund", "auditmappe_gleis",
      "auditmappe_zurueckgezogen", "auditmappe_wiederhergestellt"]) {
      expect(AKTION_LABEL[a], a).toBeTruthy();
    }
  });
});

describe("396 ⑤ le droit est celui de la matrice", () => {
  it("le domaine existe, et il va au Qualitätsmanagement et aux deux qui écrivent partout", () => {
    expect(SCHREIB_BEREICHE[AUDIT_MAPPE_BEREICH].standard).toEqual(["master", "chefin", "qm"]);
    for (const p of ["master", "chefin", "qm"]) expect(DISPO_ALLOW[p]).toContain("auditmappe");
    expect(DISPO_ALLOW.teamleiter).not.toContain("auditmappe");
  });

  it("un profil sans le droit est refusé avec son motif, et rien n'est écrit", async () => {
    sitzung("Tom Leiter", "teamleiter");
    expect(darfSchreiben(AUDIT_MAPPE_BEREICH, "teamleiter")).toBe(false);
    const r = await REPO.anlegen({ titel: "Nicht meine" });
    expect(r.refus.code).toBe("keine_berechtigung");
    expect(r.refus.grund).toMatch(/Audit-Mappe vorbereiten/);
    expect(await REPO.liste()).toEqual([]);
  });
});

describe("396 ⑥ Q7 branché dans la préparation", () => {
  const JOUR = "2026-10-07";

  it("rien de saisi : les trois maillons restent « non mesurés », jamais « manquants »", () => {
    const g = gleisBefunde(undefined, JOUR);
    expect(g.befunde).toEqual({});
    const k = ketteFuer({ aNummer: "A-1" }, befundeZusammenfuehren(g.befunde, {}));
    for (const c of ["sicherungsplan", "fortbildung", "qualifikation"]) {
      expect(k.glieder.find((x) => x.code === c).stand).toBe(MAILLON_STAND.UNGEMESSEN);
    }
  });

  it("le Sicherungsplan : la bonne forme est présente, une autre forme est un manque qui dit les deux", () => {
    expect(gleisBefunde({ sicherungsplan: { erwartet: "V10", vorhanden: "V10" } }, JOUR).befunde.sicherungsplan).toBe("vorhanden");
    const g = gleisBefunde({ sicherungsplan: { erwartet: "V10", vorhanden: "V11" } }, JOUR);
    expect(g.befunde.sicherungsplan).toBe("fehlt");
    expect(g.detail.sicherungsplan).toEqual({ stand: "falsche_form", erwartet: "V10", vorhanden: "V11" });
  });

  it("la Fortbildung de dix-neuf mois fait tomber le maillon ; une date manquante le laisse non mesuré", () => {
    const tombee = gleisBefunde({ posten: [
      { name: "A", funktion: "100", fortbildung: "2026-06-01", nachweisArt: "ELBA" },
      { name: "B", funktion: "325", fortbildung: "2025-03-01", nachweisArt: "ELBA" },
    ] }, JOUR);
    expect(tombee.befunde.fortbildung).toBe("fehlt");
    expect(tombee.befunde.qualifikation).toBe("vorhanden");
    expect(tombee.detail.abgelaufen).toBe(1);
    const muette = gleisBefunde({ posten: [{ name: "A", funktion: "100", fortbildung: "" }] }, JOUR);
    expect(muette.befunde.fortbildung).toBeUndefined();
  });

  it("une preuve papier existe et ne suffit plus : le maillon de la Befähigung manque", () => {
    const g = gleisBefunde({ posten: [{ name: "A", funktion: "350", fortbildung: "2026-06-01", nachweisArt: "PAPIER" }] }, JOUR);
    expect(g.befunde.qualifikation).toBe("fehlt");
    expect(g.detail.papier).toBe(1);
  });

  it("une fonction qui n'est pas de sécurité ne compte ni pour ni contre", () => {
    const g = gleisBefunde({ posten: [{ name: "A", funktion: "200", fortbildung: "2020-01-01", nachweisArt: "PAPIER" }] }, JOUR);
    expect(g.befunde).toEqual({});
    expect(g.detail.posten[0].fortbildung).toBe("ohne_pflicht");
  });

  it("LE VERDICT MESURÉ L'EMPORTE : une main verte ne couvre pas une Fortbildung tombée", () => {
    const g = gleisBefunde({ posten: [{ name: "B", funktion: "100", fortbildung: "2024-01-01", nachweisArt: "ELBA" }] }, JOUR);
    const b = befundeZusammenfuehren(g.befunde, { fortbildung: { stand: "vorhanden" }, betra: { stand: "vorhanden", hinweis: "gesehen" } });
    expect(b.fortbildung).toBe("fehlt");
    expect(b.fortbildung_quelle).toBe("gemessen");
    expect(b.betra).toBe("vorhanden");
    expect(b.betra_quelle).toBe("hand");
    const k = ketteFuer({ aNummer: "A-1" }, b);
    expect(k.glieder.find((x) => x.code === "betra")).toMatchObject({ stand: "vorhanden", herkunft: "hand", hinweis: "gesehen" });
    expect(k.glieder.find((x) => x.code === "fortbildung").herkunft).toBe("gemessen");
  });
});
