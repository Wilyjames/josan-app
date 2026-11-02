// ============================================================
//  VT10F · G6 · MODULE 4 — ANSCHLÄGE (Schwarzes Brett)
//
//  Cadre : CONTRAT.md §3 (module 4), §5. Les cinq gestes de la porte (grep
//  `src/modules/anschlaege/repository.js`) : publier (`erstellen`), lire
//  (`alsGelesen`), modifier (`aendern`), rappeler (`loeschen` — retirer
//  l'avis du Brett, les signatures restent), retrait de lecture
//  (`lesungZuruecknehmen` — une signature posée par erreur se retire). La
//  matrice `anschlaege` (lib/roles.js) autorise master/chefin/teamleiter/
//  einsatzleiter/material/unterkunft/verwaltung/projektmanager — PAS
//  lohn/statistiker : c'est la garde négative de ce banc (S72).
//
//  À BLANC : `weltBauen()` idempotent, horloge pilotée, acteur nommé.
//
//  ÉTAPE 2 (10.09) : `welt.js` est arrivé — `AKTEURE.teamleiter` et
//  `AKTEURE.lohn` portent les vrais profils du monde (datensatz.json).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { anschlaegeRepository } from "../../../modules/anschlaege/repository.js";
import { weltBauen, alsAkteur, AKTEURE, DATENSATZ } from "../welt/welt.js";

const AKT_TL = AKTEURE.teamleiter;
const AKT_LOHN = AKTEURE.lohn;

const t01 = () => (DATENSATZ.mitarbeiter || []).find((m) => m.id === "t01");

let AUSHANG = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 22, 9, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① PUBLIER — la garde de rôle (S72), et la preuve positive.
// ============================================================
describe("① Anschläge · publier — la matrice décide, pas un mode d'affichage", () => {
  it("GARDE NÉGATIVE — la Lohnbuchhaltung ne peut pas publier au Brett", async () => {
    await expect(anschlaegeRepository.erstellen({
      titel: "VT10F-G6 Aushang interdit", text: "ne doit jamais exister",
      von: AKT_LOHN.name, vonRolle: AKT_LOHN.drole,
    })).rejects.toThrow("Diese Rolle darf keine Aushänge verwalten");
    const store = await anschlaegeRepository.list();
    expect((store.items || []).some((a) => a.titel === "VT10F-G6 Aushang interdit")).toBe(false);
  });

  it("le Teamleiter publie — l'annonce entre dans la liste", async () => {
    const r = await alsAkteur(AKT_TL, () => anschlaegeRepository.erstellen({
      titel: "VT10F-G6 Aushang", text: "Betrifft alle — bitte lesen.",
      von: AKT_TL.name, vonRolle: AKT_TL.drole,
    }));
    expect(r.leer).toBeFalsy();
    AUSHANG = r.anschlag;
    const store = await anschlaegeRepository.list();
    expect((store.items || []).some((a) => a.id === AUSHANG.id)).toBe(true);
  });
});

// ============================================================
//  ② LIRE — idempotent, aval (le compteur de signatures) visible.
// ============================================================
describe("② Anschläge · lire — la Lesebestätigung est idempotente", () => {
  it("un Mitarbeiter lit l'annonce — la signature apparaît", async () => {
    const ma = t01();
    await anschlaegeRepository.alsGelesen({ id: AUSHANG.id, leserId: ma.id });
    const lesungen = await anschlaegeRepository.lesungen();
    expect(lesungen[AUSHANG.id] && lesungen[AUSHANG.id][ma.id]).toBeTruthy();
  });

  it("relire ne change rien — l'horodatage d'origine tient", async () => {
    const ma = t01();
    const avant = (await anschlaegeRepository.lesungen())[AUSHANG.id][ma.id];
    await anschlaegeRepository.alsGelesen({ id: AUSHANG.id, leserId: ma.id, wann: new Date().toISOString() });
    const apres = (await anschlaegeRepository.lesungen())[AUSHANG.id][ma.id];
    expect(apres).toBe(avant);
  });
});

// ============================================================
//  ③ MODIFIER — motif obligatoire, les signatures restent mais sont datées.
// ============================================================
describe("③ Anschläge · modifier — le fond touché rend les signatures d'avant caduques", () => {
  it("GARDE NÉGATIVE — sans motif, aucune correction n'est possible", async () => {
    await expect(alsAkteur(AKT_TL, () => anschlaegeRepository.aendern({
      id: AUSHANG.id, titel: "VT10F-G6 Aushang corrigé", von: AKT_TL.name, vonRolle: AKT_TL.drole,
    }))).rejects.toThrow("Ohne Begründung ist keine Änderung möglich");
  });

  it("avec motif, le titre change — la signature déjà posée devient caduque (fond touché)", async () => {
    const r = await alsAkteur(AKT_TL, () => anschlaegeRepository.aendern({
      id: AUSHANG.id, titel: "VT10F-G6 Aushang corrigé", grund: "faute de frappe",
      von: AKT_TL.name, vonRolle: AKT_TL.drole,
    }));
    expect(r.anschlag.titel).toBe("VT10F-G6 Aushang corrigé");
    expect(r.inhaltGeaendert).toBe(true);
    expect(r.entwertet).toBe(1);
    // Les signatures elles-mêmes ne sont PAS effacées — seulement datées caduques.
    const ma = t01();
    const lesungen = await anschlaegeRepository.lesungen();
    expect(lesungen[AUSHANG.id][ma.id]).toBeTruthy();
    const spur = (await verlaufListe("anschlaege")).filter((e) => e.ref === AUSHANG.id);
    expect(spur.some((e) => e.aktion === "anschlag_geaendert" && e.grund === "faute de frappe")).toBe(true);
  });
});

// ============================================================
//  ④ RETRAIT DE LECTURE — une signature fausse se retire, et se dit.
// ============================================================
describe("④ Anschläge · retrait de lecture — la preuve fausse est pire que son absence", () => {
  it("GARDE NÉGATIVE — sans motif, aucun retrait", async () => {
    const ma = t01();
    await expect(anschlaegeRepository.lesungZuruecknehmen({
      id: AUSHANG.id, leserId: ma.id, von: AKT_TL.name, vonRolle: AKT_TL.drole,
    })).rejects.toThrow("Ohne Begründung ist keine Änderung möglich");
  });

  it("avec motif, la signature disparaît du sidecar — et la trace la garde", async () => {
    const ma = t01();
    const r = await anschlaegeRepository.lesungZuruecknehmen({
      id: AUSHANG.id, leserId: ma.id, grund: "doigt sur l'écran, pas lu",
      von: AKT_TL.name, vonRolle: AKT_TL.drole,
    });
    expect(r.ok).toBe(true);
    const lesungen = await anschlaegeRepository.lesungen();
    expect(lesungen[AUSHANG.id][ma.id]).toBeUndefined();
    const spur = (await verlaufListe("anschlaege")).filter((e) => e.ref === AUSHANG.id);
    expect(spur.some((e) => e.aktion === "lesung_zurueckgenommen"
      && e.grund === "doigt sur l'écran, pas lu")).toBe(true);
  });
});

// ============================================================
//  ⑤ RAPPELER — retirer l'avis, les signatures restent (elles datent un fait).
// ============================================================
describe("⑤ Anschläge · rappeler — l'avis part, ses signatures restent debout", () => {
  it("GARDE NÉGATIVE — un profil hors matrice ne peut pas rappeler l'avis", async () => {
    await expect(anschlaegeRepository.loeschen({
      id: AUSHANG.id, von: AKT_LOHN.name, vonRolle: AKT_LOHN.drole, grund: "test",
    })).rejects.toThrow("Diese Rolle darf keine Aushänge verwalten");
  });

  it("le Teamleiter rappelle l'avis — il quitte la liste, la trace garde le nombre de signatures debout", async () => {
    const ma = t01();
    // Re-signer, pour mesurer que le rappel préserve la preuve.
    await anschlaegeRepository.alsGelesen({ id: AUSHANG.id, leserId: ma.id });
    const r = await alsAkteur(AKT_TL, () => anschlaegeRepository.loeschen({
      id: AUSHANG.id, von: AKT_TL.name, vonRolle: AKT_TL.drole, grund: "VT10F-G6 fin de test",
    }));
    expect(r.ok).toBe(true);
    expect(r.unterschriften).toBeGreaterThanOrEqual(1);
    const store = await anschlaegeRepository.list();
    expect((store.items || []).some((a) => a.id === AUSHANG.id)).toBe(false);
    const lesungen = await anschlaegeRepository.lesungen();
    expect(lesungen[AUSHANG.id][ma.id]).toBeTruthy(); // §5 : la signature survit à l'annonce
    const spur = (await verlaufListe("anschlaege")).filter((e) => e.ref === AUSHANG.id);
    expect(spur.some((e) => e.aktion === "geloescht" && e.grund === "VT10F-G6 fin de test")).toBe(true);
  });
});
