// ============================================================
//  R05 · BATTERIE V10, RUBRIQUES A5 (les bords), A10 (orphelins et
//  cascades), A12 (le temps), A14 (le poids) et A15 (les clauses du
//  Wortlaut) — JOUÉES EN MACHINE LE 03.09.2026.
//
//  CE QUE LE DOSSIER DEMANDE (R05.md, III) :
//   · A5  « Fermer un mois vide ; fermer le mois courant ; fermer deux fois ;
//     rouvrir un mois jamais fermé. »
//   · A10 « Supprimer un objet d'un mois clos : refusé ou tracé, jamais
//     silencieux. »
//   · A12 « Le mois calendaire (156) ; le passage de minuit du dernier jour ;
//     la clôture de décembre et l'année. »
//   · A14 « Douze mois fermés, l'ouverture de l'écran reste vive. »
//   · A15 « Entrées 156 (le mois calendaire) et, en frontière lue, 143 (deux
//     paies, deux verrous) ; VERBATIM à la source. »
//
//  Le VERBATIM d'A15 se lit dans `docs/ANFORDERUNGEN-WORTLAUT.md` au moment
//  de jouer (loi anti-simplification, REVIERE.md 1bis) : les cas ci-dessous
//  relisent le fichier source, ils ne recopient pas son texte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { bisMarke } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import { abschlussFehler, abschlussPruefung, schnappschuss } from "../logic.js";
import { bueroRepository } from "../../lohn/buero.js";
import { korrekturKontext } from "../../durchfuehrung/repository.js";

const WORTLAUT = () => readFileSync(process.cwd() + "/docs/ANFORDERUNGEN-WORTLAUT.md", "utf8");
const laufend = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  A5 · LES BORDS
// ------------------------------------------------------------
describe("R05 A5 — les quatre bords que le dossier nomme", () => {
  it("① fermer un mois VIDE : c'est permis, et la photo dit qu'il était vide", async () => {
    const foto = schnappschuss({ monat: "2026-02", lohnRes: { rows: [], summe: {} },
      pruefung: abschlussPruefung({ monat: "2026-02" }) });
    const rec = await abschlussRepository.schliessen({ monat: "2026-02", rolle: "master",
      akteur: "Geschäftsführung", schnappschuss: foto });
    expect(rec.status).toBe("geschlossen");
    expect(foto.lohn.einsaetze).toBe(0);
    expect(foto.lohn.mitarbeiter).toBe(0);
    expect(foto.lohn.brutto, "un mois vide n'a pas un brut de 0 EUR : il n'a pas de brut").toBeNull();
    expect(foto.offenBeimSchliessen).toBe(0);
  });

  it("② fermer le MOIS COURANT : autorisé (Q15) — un mois FUTUR ne l'est pas", async () => {
    const m = laufend();
    const rec = await abschlussRepository.schliessen({ monat: m, rolle: "master", akteur: "Geschäftsführung" });
    expect(rec.status).toBe("geschlossen");
    const futur = `${new Date().getFullYear() + 1}-01`;
    await expect(abschlussRepository.schliessen({ monat: futur, rolle: "master", akteur: "G" }))
      .rejects.toThrow("Ein Monat in der Zukunft wird nicht geschlossen");
    expect(await abschlussRepository.fuerMonat(futur)).toBeNull();
  });

  it("③ fermer DEUX FOIS : la seconde reçoit son motif, la première tient", async () => {
    await abschlussRepository.schliessen({ monat: "2026-06", rolle: "master", akteur: "G" });
    await expect(abschlussRepository.schliessen({ monat: "2026-06", rolle: "master", akteur: "G" }))
      .rejects.toThrow("Monat ist bereits geschlossen");
    const rec = await abschlussRepository.fuerMonat("2026-06");
    expect(rec.verlauf.length, "une seule ligne d'histoire").toBe(1);
  });

  it("④ rouvrir un mois JAMAIS fermé : refusé, et rien n'apparaît dans le magasin", async () => {
    await expect(abschlussRepository.oeffnen({ monat: "2026-04", grund: "g", rolle: "master", akteur: "G" }))
      .rejects.toThrow("Monat ist nicht geschlossen");
    expect(await abschlussRepository.list()).toEqual({});
  });

  it("BORD DE PLUS — un mois déjà ROUVERT ne se rouvre pas deux fois", async () => {
    await abschlussRepository.schliessen({ monat: "2026-06", rolle: "master", akteur: "G" });
    await abschlussRepository.oeffnen({ monat: "2026-06", grund: "g", rolle: "master", akteur: "G" });
    await expect(abschlussRepository.oeffnen({ monat: "2026-06", grund: "g2", rolle: "master", akteur: "G" }))
      .rejects.toThrow("Monat ist nicht geschlossen");
  });

  it("BORD DE PLUS — un mois vide se déclare `bereit` ; un mois SANS NOM ne conclut rien", () => {
    expect(abschlussPruefung({ monat: "2026-02" }).bereit).toBe(true);
    expect(abschlussPruefung({}).bereit, "un contrôle sans mois nommé ne déclare rien").toBe(false);
    expect(abschlussPruefung({ monat: "2026-13" }).bereit).toBe(false);
    // Un compte NÉGATIF n'efface plus les points ouverts des autres.
    const p = abschlussPruefung({ monat: "2026-02", offeneIstZeiten: 3, offeneVorschlaege: -3 });
    expect(p.offenGesamt).toBe(3);
    expect(p.bereit).toBe(false);
  });
});

// ------------------------------------------------------------
//  A12 · LE TEMPS — le mois calendaire (156)
// ------------------------------------------------------------
describe("R05 A12 — le mois calendaire, minuit, décembre et l'année", () => {
  it("les DOUZE mois se ferment ; le treizième, le zéro et le mois inventé sont refusés", async () => {
    for (let m = 1; m <= 12; m++) {
      const k = `2025-${String(m).padStart(2, "0")}`;
      expect(abschlussFehler({ monat: k }), k).toBeNull();
    }
    for (const faux of ["2026-13", "2026-00", "2026-99", "2026-1", "26-01", "august", "2026-08-01", ""]) {
      expect(abschlussFehler({ monat: faux }), faux).toBe("Monat fehlt (JJJJ-MM)");
      await expect(abschlussRepository.schliessen({ monat: faux, rolle: "master", akteur: "G" }),
        faux).rejects.toThrow("Monat fehlt (JJJJ-MM)");
    }
    expect(await abschlussRepository.list()).toEqual({});
  });

  it("DÉCEMBRE ET L'ANNÉE : décembre se ferme, janvier suivant reste un autre mois", async () => {
    await abschlussRepository.schliessen({ monat: "2025-12", rolle: "master", akteur: "G" });
    expect(await abschlussRepository.istGeschlossen("2025-12")).toBe(true);
    expect(await abschlussRepository.istGeschlossen("2026-01"), "l'année ne déborde pas").toBe(false);
    expect(await abschlussRepository.istGeschlossen("2025-11")).toBe(false);
  });

  it("LE PASSAGE DE MINUIT — le 31 à 23:59 et le 1er à 00:01 tombent dans DEUX mois", () => {
    // La question de la rubrique : un objet daté appartient au mois de sa
    // DATE, pas au mois où l'on regarde. L'appartenance se joue sur la clé.
    const fin = new Date("2026-08-31T23:59:00");
    const debut = new Date("2026-09-01T00:01:00");
    const cle = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    expect(cle(fin)).toBe("2026-08");
    expect(cle(debut)).toBe("2026-09");
    // Et le contrôle ne compte QUE le mois qu'il nomme.
    const einsaetze = [
      { id: "a", date: "2026-08-31", wirk: { zaehlt: true } },
      { id: "b", date: "2026-09-01", wirk: { zaehlt: true } },
    ];
    expect(abschlussPruefung({ monat: "2026-08", einsaetze }).einsaetze).toBe(1);
    expect(abschlussPruefung({ monat: "2026-09", einsaetze }).einsaetze).toBe(1);
  });

  it("UNE SEMAINE À CHEVAL se répartit entre les deux mois — jamais entière d'un côté (156)", () => {
    // « Une semaine qui enjambe deux mois se répartit entre eux ; c'est le
    // mois calendaire qui décide, jamais la semaine. »
    const semaine = ["2026-08-29", "2026-08-30", "2026-08-31", "2026-09-01", "2026-09-02"]
      .map((d, i) => ({ id: "s" + i, date: d, wirk: { zaehlt: true } }));
    expect(abschlussPruefung({ monat: "2026-08", einsaetze: semaine }).einsaetze).toBe(3);
    expect(abschlussPruefung({ monat: "2026-09", einsaetze: semaine }).einsaetze).toBe(2);
  });
});

// ------------------------------------------------------------
//  A10 · ORPHELINS ET CASCADES
// ------------------------------------------------------------
describe("R05 A10 — supprimer dans un mois clos : refusé ou tracé, jamais silencieux", () => {
  it("le verrou du MOIS ferme la correction d'une Schicht du mois clos, avec motif", async () => {
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "G" });
    // Mois OUVERT : la question ne se pose meme pas.
    expect(await korrekturKontext({ schichtDatum: "2026-07-12", rolle: "einsatzleiter", notiz: "x" })).toBeNull();
    // Mois CLOS : le consommateur du verrou le lit vraiment, et REFUSE.
    const k = await korrekturKontext({ schichtDatum: "2026-08-12", rolle: "material", notiz: "" });
    expect(k, "un mois clos rend un contexte, pas null").toBeTruthy();
    expect(k.erlaubt, "profil non autorise + motif absent : refuse").toBe(false);
    expect(k.fehler).toContain("dieses Profil darf eine abgeschlossene Schicht nicht ändern");
    expect(k.fehler).toContain("Grund ist Pflicht — ohne ihn ist die Änderung später nicht erklärbar");
    // Avec le profil ET le motif, la correction passe — mais elle NE PASSE
    // PAS EN SILENCE : elle change de nom, et le mot dit ce qu'elle est.
    const ok = await korrekturKontext({ schichtDatum: "2026-08-12", rolle: "chefin", notiz: "Krankmeldung nachgereicht" });
    expect(ok.erlaubt).toBe(true);
    expect(ok.nachMonatsabschluss, "jamais silencieux : refuse, ou NOMME").toBe(true);
    expect(ok.art).toBe("nachtrag");
    expect(ok.wirktAuf).toEqual(["Lohn", "Statistik", "Verlauf"]);
  });

  it("le verrou du BÜRO refuse la suppression d'une heure du mois clos, avec motif", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4, akteur: "Lohnbüro" });
    const e = (await bueroRepository.liste())[0];
    await bueroRepository.monatSchliessen("2026-08", "Lohnbüro", "lohn");
    await expect(bueroRepository.loeschen(e.id, "Lohnbüro"))
      .rejects.toThrow("Büro-Monat 2026-08 ist geschlossen.");
    expect((await bueroRepository.liste()).length, "l'objet est toujours là").toBe(1);
  });

  it("AUCUN ORPHELIN — lever le verrou du mois ne touche à rien d'autre qu'à lui", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4, akteur: "Lohnbüro" });
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "G" });
    await bueroRepository.monatSchliessen("2026-08", "Lohnbüro", "lohn");
    await abschlussRepository.oeffnen({ monat: "2026-08", grund: "Korrektur", rolle: "master", akteur: "G" });
    // DEUX verrous, DEUX clés (entrée 143 en frontière) : lever l'un ne lève
    // pas l'autre, et l'écriture Büro reste refusée.
    expect(await abschlussRepository.istGeschlossen("2026-08")).toBe(false);
    expect((await bueroRepository.abschluesse())["2026-08"].status).toBe("geschlossen");
    await expect(bueroRepository.eintragen({ maId: "m1", datum: "2026-08-09", stunden: 2 }))
      .rejects.toThrow(/geschlossen/);
    expect((await bueroRepository.liste()).length, "aucune heure orpheline, aucune perdue").toBe(1);
  });

  it("la CASCADE ne remonte pas : fermer le mois de paie ne ferme pas le mois du bureau", async () => {
    await abschlussRepository.schliessen({ monat: "2026-08", rolle: "master", akteur: "G" });
    expect((await bueroRepository.abschluesse())["2026-08"], "state:bueroabschluss reste intact").toBeUndefined();
    const ein = await bueroRepository.eintragen({ maId: "m1", datum: "2026-08-05", stunden: 4 });
    expect(ein.stunden, "le bureau garde sa propre porte, entrée 143").toBe(4);
  });
});

// ------------------------------------------------------------
//  A14 · LE POIDS
// ------------------------------------------------------------
describe("R05 A14 — douze mois fermés, la lecture reste vive", () => {
  it("douze mois fermés avec leur photo : la lecture d'UN mois ne parcourt pas les douze", async () => {
    for (let m = 1; m <= 12; m++) {
      const k = `2025-${String(m).padStart(2, "0")}`;
      await abschlussRepository.schliessen({ monat: k, rolle: "master", akteur: "G",
        schnappschuss: schnappschuss({ monat: k,
          lohnRes: { rows: Array.from({ length: 40 }, (_, i) => ({ maId: "m" + i, name: "N" + i, netMin: 9000, brutto: 2000 })),
            summe: { mitarbeiter: 40, count: 800, netMin: 360000, brutto: 80000, auszahlung: 62000, abzuege: 18000 } } }) });
    }
    const t0 = Date.now();
    const un = await abschlussRepository.fuerMonat("2025-07");
    const alle = await abschlussRepository.list();
    const ms = Date.now() - t0;
    expect(Object.keys(alle).length).toBe(12);
    expect(un.schnappschuss.lohn.jeMitarbeiter.length).toBe(40);
    expect(ms, "l'ouverture de l'écran reste vive").toBeLessThan(500);
  });

  it("douze mois fermés ne changent rien au treizième : le refus reste immédiat et motivé", async () => {
    for (let m = 1; m <= 12; m++) {
      await abschlussRepository.schliessen({ monat: `2025-${String(m).padStart(2, "0")}`, rolle: "master", akteur: "G" });
    }
    await expect(abschlussRepository.schliessen({ monat: "2025-13", rolle: "master", akteur: "G" }))
      .rejects.toThrow("Monat fehlt (JJJJ-MM)");
    expect(Object.keys(await abschlussRepository.list()).length).toBe(12);
  });
});

// ------------------------------------------------------------
//  A15 · SES CLAUSES DU WORTLAUT, UNE PAR UNE
// ------------------------------------------------------------
describe("R05 A15 — l'entrée 156, et la frontière 143, lues à la source", () => {
  it("156 · « du 1er au dernier jour du mois civil, sans période décalée »", () => {
    const t = WORTLAUT();
    const i = t.indexOf("[→ (156) LA CLÔTURE SUIT LE MOIS CALENDAIRE.");
    expect(i, "l'entrée 156 se lit à la source, verbatim").toBeGreaterThan(0);
    const clause = bisMarke(t, i, "[\u2192 (");
    expect(clause).toMatch(/par KALENDERMONAT/);
    expect(clause).toMatch(/du 1er au dernier jour du mois civil/);
    expect(clause).toMatch(/sans\s+période décalée ni semaine à cheval/);
    // ① « par KALENDERMONAT, du 1er au dernier jour » — la clé du verrou EST
    //   un mois civil, rien d'autre ne se pose.
    expect(abschlussFehler({ monat: "2026-08" })).toBeNull();
    expect(abschlussFehler({ monat: "2026-08-01" })).toBe("Monat fehlt (JJJJ-MM)");
    expect(abschlussFehler({ monat: "2026-W35" })).toBe("Monat fehlt (JJJJ-MM)");
    // ② « sans période décalée » — aucune porte du module n'accepte un
    //   intervalle : la seule signature parle d'un `monat`.
    const rep = readFileSync(process.cwd() + "/src/modules/abschluss/repository.js", "utf8");
    expect(rep).not.toMatch(/\bvon\s*,\s*bis\b|zeitraum|periode/i);
    // ③ « c'est le mois calendaire qui décide, jamais la semaine » — déjà
    //   mesuré ci-dessus sur la semaine à cheval du 29.08 au 02.09.
  });

  it("143 · « deux Nachweise INDÉPENDANTS » — donc deux verrous, deux clés", async () => {
    const t = WORTLAUT();
    const i = t.indexOf("[→ (143) LE BÜRO EST UNE PAIE COMPLÈTE");
    expect(i).toBeGreaterThan(0);
    const clause = bisMarke(t, i, "[\u2192 (");
    expect(clause).toMatch(/ne se mélange pas/i);
    expect(clause).toMatch(/\*\*deux Nachweise\s+INDÉPENDANTS l'un de l'autre\*\*/);
    expect(clause).toMatch(/Pas un document\s+fusionné, pas un total commun/);
    // La conséquence sur le TERRITOIRE : deux clés distinctes, lues
    // séparément — jamais l'une pour l'autre.
    const { ABSCHLUSS_KEY } = await import("../repository.js");
    const { BUERO_ABSCHLUSS_KEY } = await import("../../lohn/buero.js");
    expect(ABSCHLUSS_KEY).toBe("state:monatsabschluss");
    expect(BUERO_ABSCHLUSS_KEY).toBe("state:bueroabschluss");
    expect(ABSCHLUSS_KEY).not.toBe(BUERO_ABSCHLUSS_KEY);
    await bueroRepository.monatSchliessen("2026-08", "Lohnbüro", "lohn");
    expect(await abschlussRepository.istGeschlossen("2026-08"),
      "fermer le bureau ne ferme pas le chantier").toBe(false);
  });

  it("156 · le mois COURANT se ferme, le mois qui n'a pas eu lieu ne se ferme pas (Q15)", async () => {
    const m = laufend();
    expect(abschlussFehler({ monat: m })).toBeNull();
    await abschlussRepository.schliessen({ monat: m, rolle: "master", akteur: "G" });
    const [an, mo] = m.split("-").map(Number);
    const suivant = mo === 12 ? `${an + 1}-01` : `${an}-${String(mo + 1).padStart(2, "0")}`;
    await expect(abschlussRepository.schliessen({ monat: suivant, rolle: "master", akteur: "G" }))
      .rejects.toThrow("Ein Monat in der Zukunft wird nicht geschlossen");
  });
});
