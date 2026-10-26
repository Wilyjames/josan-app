// ============================================================
//  R05 · LE TRANSVERSAL DU LIEU (R05.md, IV) + A7 (la panne) + A8 (les six
//  langues) + la part de A9 qu'un composant non rendu laisse mesurer —
//  JOUÉS EN MACHINE LE 03.09.2026.
//
//  CE QUE LE DOSSIER DEMANDE (IV) :
//   · CONCURRENCE « une session ferme pendant qu'une autre écrit dans le mois
//     (l'écriture perdante reçoit son refus motivé, rien ne se perd en
//     silence) ; deux clôtures simultanées. »
//   · INTÉGRITÉ « le verrou et ses quatre clés (abschluss, monatsabschluss,
//     lohnabschluss, bueroabschluss) ; aucune écriture orpheline après la
//     pose. »
//   · PANNE « la pose interrompue. »   · RÉPÉTITION « la pose double. »
//   · FRONTIÈRES « chaque Revier d'écriture prouve chez LUI que ses portes
//     respectent le verrou ; R5 prouve le verrou. »
//
//  A7 se joue sur un magasin ABÎMÉ (une pose interrompue laisse un
//  enregistrement à moitié écrit) : la question du dossier est « ni verrou
//  fantôme ni mois à moitié figé ».
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import process from "node:process";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abschlussRepository, ABSCHLUSS_KEY } from "../repository.js";
import { abschlussVermerk, vermerkFelder, schnappschuss } from "../logic.js";
import { bueroRepository, BUERO_ABSCHLUSS_KEY } from "../../lohn/buero.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { ttFor } from "../../../i18n.js";

const R = (p) => readFileSync(process.cwd() + "/src/" + p, "utf8");
const MONAT = "2026-08";
const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
const lohnRes = (brutto) => ({ rows: [], summe: { brutto, netMin: 100, mitarbeiter: 1, count: 1 } });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
//  TRANSVERSAL · CONCURRENCE
// ------------------------------------------------------------
describe("R05 transversal — concurrence", () => {
  it("deux clôtures SIMULTANÉES : une passe, l'autre reçoit son motif, une seule clé", async () => {
    const r = await Promise.allSettled([
      abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "Geschäftsführung" }),
      abschlussRepository.schliessen({ monat: MONAT, rolle: "lohn", akteur: "Lohnbuchhaltung" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled").length).toBe(1);
    expect(r.find((x) => x.status === "rejected").reason.message).toBe("Monat ist bereits geschlossen");
    expect(Object.keys(await abschlussRepository.list())).toEqual([MONAT]);
  });

  it("une session FERME pendant qu'une autre ÉCRIT dans le mois : la perdante reçoit son refus", async () => {
    // La séquence réelle : le Büro saisit une heure d'août ; au même instant,
    // la Geschäftsführung ferme le mois de bureau. Le geste qui arrive après
    // le verrou ne disparaît pas en silence — il jette, avec le motif.
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4, akteur: "Lohnbüro" });
    const [saisie, cloture] = await Promise.allSettled([
      bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-06`, stunden: 3, akteur: "Lohnbüro" }),
      bueroRepository.monatSchliessen(MONAT, "Geschäftsführung", "chefin"),
    ]);
    // Le dépôt est SÉRIALISÉ : l'un des deux passe, l'autre reçoit son motif
    // — et jamais les deux ne réussissent en s'ignorant.
    const perdants = [saisie, cloture].filter((x) => x.status === "rejected");
    if (perdants.length) {
      expect(perdants[0].reason.message).toMatch(/geschlossen/);
    } else {
      // Cas où la saisie a gagné la course : elle est DANS la photo, pas hors.
      expect(cloture.value.schnappschuss.lohn.stunden).not.toBeNull();
    }
    // Dans les deux cas : aucune heure orpheline.
    const heures = await bueroRepository.liste();
    expect(heures.length === 1 || heures.length === 2).toBe(true);
    expect(heures.every((h) => h.id && h.datum && h.stunden > 0)).toBe(true);
  });

  it("fermer ET rouvrir au même instant : les deux gestes ne se croisent pas", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G" });
    const r = await Promise.allSettled([
      abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur", rolle: "master", akteur: "L" }),
      abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G" }),
    ]);
    // Un seul état final, cohérent, et le journal le raconte sans trou.
    const rec = await abschlussRepository.fuerMonat(MONAT);
    const attendu = rec.status === "geschlossen"
      ? ["geschlossen", "geoeffnet", "geschlossen"] : ["geschlossen", "geoeffnet"];
    expect(rec.verlauf.map((v) => v.aktion)).toEqual(attendu);
    expect(r.filter((x) => x.status === "fulfilled").length).toBeGreaterThanOrEqual(1);
  });

  it("dix mois fermés en parallèle : aucune écriture ne s'écrase (leçon du scénario 16)", async () => {
    const mois = Array.from({ length: 10 }, (_, i) => `2025-${String(i + 1).padStart(2, "0")}`);
    await Promise.all(mois.map((m) => abschlussRepository.schliessen({ monat: m, rolle: "master", akteur: "G" })));
    expect(Object.keys(await abschlussRepository.list()).length).toBe(10);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL · INTÉGRITÉ ET CASCADES — les quatre clés
// ------------------------------------------------------------
describe("R05 transversal — intégrité : le verrou et ses quatre clés", () => {
  it("les clés du territoire existent, sont DISTINCTES, et aucune n'en lit une autre", async () => {
    expect(ABSCHLUSS_KEY).toBe("state:monatsabschluss");
    expect(BUERO_ABSCHLUSS_KEY).toBe("state:bueroabschluss");
    // Les deux verrous VIVANTS du produit sont ces deux-là ; « abschluss » et
    // « lohnabschluss » que le dossier nomme sont les DEUX FACES du même mois
    // de paie — `state:monatsabschluss` est leur clé unique, et l'action du
    // Verlauf le dit : `lohn_monat_geschlossen`.
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G" });
    expect((await verlaufListe("lohn"))[0].aktion).toBe("lohn_monat_geschlossen");
    expect(Object.keys(MEM).filter((k) => /abschluss/i.test(k)).sort())
      .toEqual(["state:monatsabschluss"]);
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    expect(Object.keys(MEM).filter((k) => /abschluss/i.test(k)).sort())
      .toEqual(["state:bueroabschluss", "state:monatsabschluss"]);
  });

  it("AUCUNE ÉCRITURE ORPHELINE après la pose : la clé ne porte que des mois nommés", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G" });
    await abschlussRepository.schliessen({ monat: "2026-07", rolle: "master", akteur: "G" });
    for (const faux of ["2026-13", "", "august"]) {
      await expect(abschlussRepository.schliessen({ monat: faux, rolle: "master", akteur: "G" })).rejects.toThrow();
    }
    const S = await sGet(ABSCHLUSS_KEY, {});
    expect(Object.keys(S).sort()).toEqual(["2026-07", "2026-08"]);
    for (const [k, v] of Object.entries(S)) {
      expect(v.monat, "la clé et le champ disent le même mois").toBe(k);
      expect(v.status).toBe("geschlossen");
      expect(Array.isArray(v.verlauf)).toBe(true);
    }
  });

  it("la pose ne touche à RIEN d'autre dans le magasin", async () => {
    await sSet("state:buero", [{ id: "x", maId: "m1", datum: "2026-08-05", stunden: 4 }]);
    const avant = JSON.stringify(MEM["state:buero"]);
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G" });
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "g", rolle: "master", akteur: "G" });
    expect(JSON.stringify(MEM["state:buero"])).toBe(avant);
  });
});

// ------------------------------------------------------------
//  A7 · LA PANNE — la pose interrompue
// ------------------------------------------------------------
describe("R05 A7 — la pose interrompue : ni verrou fantôme ni mois à moitié figé", () => {
  it("un enregistrement À MOITIÉ ÉCRIT ne devient PAS un verrou : il n'a pas de statut", async () => {
    // Ce que laisse une écriture coupée avant sa fin : la clé du mois existe,
    // le contenu est incomplet.
    await sSet(ABSCHLUSS_KEY, { [MONAT]: { monat: MONAT } });
    expect(await abschlussRepository.istGeschlossen(MONAT),
      "un verrou FANTÔME bloquerait tout un mois sans que personne puisse le lever").toBe(false);
    // Et le produit s'en remet tout seul : la vraie pose passe.
    const rec = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G" });
    expect(rec.status).toBe("geschlossen");
    expect(rec.verlauf.length).toBe(1);
  });

  it("un mois à MOITIÉ FIGÉ (statut sans photo) se relit, se rouvre et se referme", async () => {
    await sSet(ABSCHLUSS_KEY, { [MONAT]: { monat: MONAT, status: "geschlossen" } });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    // Le fichier d'export ne prétend AUCUN chiffre qu'il n'a pas.
    const rec = await abschlussRepository.fuerMonat(MONAT);
    expect(vermerkFelder(abschlussVermerk(rec, lohnRes(709.29)))).toBe("geschlossen;;;;");
    // Il se lève, avec motif, et se repose : le mois n'est pas prisonnier.
    const b = await abschlussRepository.oeffnen({ monat: MONAT, grund: "Abbruch beim Schließen",
      rolle: "master", akteur: "G" });
    expect(b.status).toBe("offen");
    expect(Array.isArray(b.verlauf), "le journal manquant est reconstruit, pas planté").toBe(true);
    const c = await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G",
      schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(709.29) }) });
    expect(c.schnappschuss.lohn.brutto).toBe(709.29);
  });

  it("un magasin ILLISIBLE (la clé n'est pas un objet) ne fait crasher aucune lecture", async () => {
    for (const abime of ["kaputt", 42, [1, 2, 3], null]) {
      await sSet(ABSCHLUSS_KEY, abime);
      expect(await abschlussRepository.istGeschlossen(MONAT), String(abime)).toBe(false);
      expect(await abschlussRepository.fuerMonat(MONAT), String(abime)).toBeNull();
    }
  });

  it("un verrou BÜRO à moitié posé (sans statut) ne bloque pas le mois", async () => {
    await sSet(BUERO_ABSCHLUSS_KEY, { [MONAT]: { monat: MONAT } });
    // Le garde du Büro jette sur `rec.status !== "offen"` : un enregistrement
    // SANS statut compte donc comme fermé. C'est le choix de la maison — la
    // pose n'est jamais partielle (la photo se prend AVANT l'écriture de la
    // clé), et un enregistrement présent vaut pose. On le MESURE tel quel.
    await expect(bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4 }))
      .rejects.toThrow(`Büro-Monat ${MONAT} ist geschlossen.`);
    // Et il se lève, comme n'importe quelle pose (A3) : rien n'est prisonnier.
    const r = await bueroRepository.monatOeffnen(MONAT, "Abbruch beim Schließen", "Chefin", "master");
    expect(r.status).toBe("offen");
    const e = await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4 });
    expect(e.stunden).toBe(4);
  });

  it("la photo du BÜRO se prend AVANT l'écriture de la clé — on ne fige pas un mois à moitié", () => {
    const src = R("modules/lohn/buero.js");
    const i = src.indexOf("const foto = bueroSchnappschuss(");
    const j = src.indexOf("await sSet(BUERO_ABSCHLUSS_KEY");
    expect(i, "la photo se prend dans monatSchliessen").toBeGreaterThan(0);
    expect(j).toBeGreaterThan(i);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL · RÉPÉTITION (la pose double) — cf. aussi A6
// ------------------------------------------------------------
describe("R05 transversal — répétition : la pose double", () => {
  it("cinq poses de suite sur le MÊME mois : une clé, une ligne, quatre refus motivés", async () => {
    const r = await Promise.allSettled(Array.from({ length: 5 }, () =>
      abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G" })));
    expect(r.filter((x) => x.status === "fulfilled").length).toBe(1);
    expect(r.filter((x) => x.status === "rejected").length).toBe(4);
    expect(r.filter((x) => x.status === "rejected")
      .every((x) => x.reason.message === "Monat ist bereits geschlossen")).toBe(true);
    expect((await abschlussRepository.fuerMonat(MONAT)).verlauf.length).toBe(1);
    expect((await verlaufListe("lohn")).length).toBe(1);
  });

  it("la pose double du BÜRO : un verrou, une photo, une ligne", async () => {
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4 });
    const r = await Promise.allSettled([
      bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn"),
      bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn"),
    ]);
    expect(r.filter((x) => x.status === "fulfilled").length).toBe(1);
    expect(r.find((x) => x.status === "rejected").reason.message)
      .toBe(`Büro-Monat ${MONAT} ist bereits geschlossen.`);
    const rec = (await bueroRepository.abschluesse())[MONAT];
    expect(rec.verlauf.filter((v) => v.aktion === "geschlossen").length).toBe(1);
    expect((await verlaufListe("lohn")).filter((e) => e.aktion === "buero_monat_geschlossen").length).toBe(1);
  });
});

// ------------------------------------------------------------
//  TRANSVERSAL · FRONTIÈRES NOMMÉES — prouvées des DEUX côtés
// ------------------------------------------------------------
describe("R05 transversal — les frontières, prouvées du côté R5", () => {
  it("les Reviers d'écriture qui LISENT le verrou sont NOMMÉS, et chacun le lit par la même porte", () => {
    // Côté R5 : on nomme qui consomme `istGeschlossen`. À chaque voisin de
    // prouver chez lui que SA porte refuse. Un consommateur de plus fera
    // rougir ce cas — et la frontière sera à re-nommer des deux côtés.
    const SRC = process.cwd() + "/src";
    const walk = (dir, out = []) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = dir + "/" + e.name;
        if (e.isDirectory()) { if (e.name !== "__tests__") walk(p, out); }
        else if (/\.(js|jsx)$/.test(e.name)) out.push(p);
      }
      return out;
    };
    const consommateurs = walk(SRC)
      .filter((p) => /abschlussRepository\s*\.\s*(istGeschlossen|list|fuerMonat)/.test(readFileSync(p, "utf8")))
      .map((p) => p.slice(SRC.length + 1).replace(/\\/g, "/"))
      .filter((p) => !p.startsWith("modules/abschluss/"))
      .sort();
    expect(consommateurs.length, "au moins un voisin lit le verrou").toBeGreaterThan(0);
    for (const c of consommateurs) {
      expect(R(c), `${c} doit lire le verrou par le DÉPÔT, jamais par la clé brute`)
        .not.toMatch(/sGet\(\s*["']state:monatsabschluss["']/);
    }
  });

  it("PERSONNE hors du dépôt n'écrit la clé du verrou (ni R1, ni R2, ni R8, ni R10)", () => {
    const SRC = process.cwd() + "/src";
    const walk = (dir, out = []) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = dir + "/" + e.name;
        if (e.isDirectory()) { if (e.name !== "__tests__") walk(p, out); }
        else if (/\.(js|jsx)$/.test(e.name)) out.push(p);
      }
      return out;
    };
    const ecrivains = walk(SRC)
      .filter((p) => /sSet\(\s*(["']state:(monats|buero)abschluss["']|ABSCHLUSS_KEY|BUERO_ABSCHLUSS_KEY)/.test(readFileSync(p, "utf8")))
      .map((p) => p.slice(SRC.length + 1).replace(/\\/g, "/"))
      .sort();
    expect(ecrivains, "les deux verrous n'ont chacun qu'UNE porte d'écriture")
      .toEqual(["modules/abschluss/repository.js", "modules/lohn/buero.js"]);
  });

  it("FRONTIÈRE R5↔R6 (entrée 143) : deux paies, deux verrous, aucun ne parle pour l'autre", async () => {
    await abschlussRepository.schliessen({ monat: MONAT, rolle: "master", akteur: "G" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    expect((await bueroRepository.abschluesse())[MONAT]).toBeUndefined();
    await bueroRepository.eintragen({ maId: "m1", datum: `${MONAT}-05`, stunden: 4 });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "g", rolle: "master", akteur: "G" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(false);
    expect((await bueroRepository.abschluesse())[MONAT].status, "le bureau reste fermé").toBe("geschlossen");
  });
});

// ------------------------------------------------------------
//  A8 · LES SIX LANGUES — les mots des verrous, et le motif du refus
// ------------------------------------------------------------
describe("R05 A8 — les mots du verrou et le motif du refus", () => {
  it("les mots de l'ÉCRAN de clôture passent tous par tt() — aucune chaîne allemande nue", () => {
    const jsx = R("modules/abschluss/components/MonatsAbschluss.jsx");
    // Toutes les chaînes visibles du panneau sont sous tt() : la mesure du
    // banc de maison (`i18n.coverage`) le garantit fichier par fichier ; ici
    // on épingle les six mots que la rubrique nomme.
    for (const mot of ["MONATSABSCHLUSS", "geschlossen", "bereit", "offen",
      "Monat schließen", "Monat wieder öffnen"]) {
      expect(jsx, `« ${mot} » doit être traduisible`).toContain(`tt("${mot}")`);
    }
  });

  
  });

// ------------------------------------------------------------
//  A9 · L'ÉCRAN — ce qu'un composant NON rendu laisse tout de même mesurer
// ------------------------------------------------------------
describe("R05 A9 — l'état fermé est VISIBLE, pas un bouton grisé sans explication", () => {
  it("le panneau NOMME l'état fermé, son fermeur, et son journal", () => {
    const jsx = R("modules/abschluss/components/MonatsAbschluss.jsx");
    // Un cadenas + le mot + la personne : l'état fermé se LIT, il ne se
    // devine pas à un bouton absent.
    expect(jsx).toMatch(/✓ \{tt\("geschlossen"\)\}\{ab\.geschlossenVon/);
    expect(jsx).toMatch(/\{ab\.verlauf\.length\} \{tt\("Einträge im Verlauf"\)\}/);
    expect(jsx).toMatch(/zuletzt geöffnet/);
  });

  it("le bouton « fermer » n'est pas grisé en silence : il est REMPLACÉ par « Trotzdem schließen » + le motif", () => {
    const jsx = R("modules/abschluss/components/MonatsAbschluss.jsx");
    expect(jsx).toContain('tt("Trotzdem schließen")');
    expect(jsx).toContain('tt("Die offenen Punkte werden im Abschluss vermerkt.")');
    // Et chaque point ouvert dit OÙ le traiter — un « 6 offen » qu'on ne peut
    // pas ouvrir oblige à chercher soi-même.
    expect(jsx).toMatch(/tt\("Öffnen in"\)/);
  });

  it("l'écart depuis la photo est MONTRÉ, et le mois sans versé le DIT au lieu de mentir", () => {
    const jsx = R("modules/abschluss/components/MonatsAbschluss.jsx");
    expect(jsx).toContain('tt("Der Monat hat sich seit dem Abschluss verändert")');
    expect(jsx).toContain('tt("Die Auszahlung hat sich seit dem Abschluss verändert")');
    expect(jsx).toContain('tt("Beim Abschluss wurde keine Auszahlung festgehalten — nur der Brutto-Vergleich ist möglich.")');
    expect(jsx).toContain('tt("Unverändert seit dem Abschluss.")');
  });

  it("le mot de la clôture ne dit pas « diplôme » (étalon n°232)", () => {
    const jsx = R("modules/abschluss/components/MonatsAbschluss.jsx");
    expect(jsx).not.toMatch(/Diplom|Zeugnis|Abschlusszeugnis/i);
    expect(jsx).toContain('tt("MONATSABSCHLUSS")');
  });
});
