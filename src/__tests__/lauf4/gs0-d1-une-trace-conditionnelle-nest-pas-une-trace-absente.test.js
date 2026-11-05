// ============================================================
//  LAUF 4 · GS-0 · D1 ④ — UNE TRACE CONDITIONNELLE N'EST PAS UNE TRACE
//  ABSENTE : `writeWeekZusammengefuehrt` AUDIT.
//
//  CE QUE LA PREUVE DIT. `planungRepository.writeWeekZusammengefuehrt` · AUDIT,
//  colonne CODE verte, « aucune entrée au journal »
//  (BEWEIS-BANC-2026-12-09.jsonl:15, geste `schicht-planen|M14#v3`).
//
//  POURQUOI LA COLONNE CODE EST VERTE : le corps de la porte PORTE bien un
//  `logEreignis({ domaene: "plan", aktion: "plan_zusammengefuehrt", … })`
//  (`data/repositories/planung.js:946`). Le balayage le voit, et il a raison.
//
//  POURQUOI LA BOÎTE RESTE VIDE, ET POURQUOI C'EST JUSTE. La trace est sous
//  CONDITION, et la maison écrit laquelle, juste au-dessus :
//      « LA TRACE, seulement quand il s'est VRAIMENT passé quelque chose entre
//        deux personnes : une semaine enregistrée sans que le serveur ait bougé
//        ne raconte rien (le journal se remplirait toutes les 400 ms de frappe). »
//  La condition est `!gleichwertig(ohneStand(server), ohneStand(basis))` : il
//  faut qu'un COLLÈGUE ait écrit entre la lecture de ma page et ma sauvegarde.
//  Le banc joue UN acteur ; rien ne bouge entre les deux ; donc rien à tracer.
//  Une semaine de frappe journalisée toutes les 400 ms serait le défaut.
//
//  CE QUE CE BANC JOUE, SUR LA VRAIE PORTE (MEM, démo) :
//   ① une sauvegarde seule — le monde change, et le journal reste vide ;
//   ② une VRAIE fusion à deux (la base de ma page, le serveur qui a bougé) —
//      et la ligne `plan_zusammengefuehrt` est là. La porte sait tracer : ce
//      qu'elle refuse, c'est de tracer un non-événement.
//
//  LE MANQUE EST DANS LE CONTRÔLE, ET IL A DÉJÀ SON FRÈRE. Le contrôle
//  NOTIFICATION sait rendre « rien d'éprouvé » quand les avis déclarés d'une
//  porte sont tous CONDITIONNELS (`banc/pruefer.mjs` : « les avis déclarés de
//  cette porte sont tous conditionnels … la condition n'est pas jouée par
//  l'essai »). Le contrôle AUDIT n'a aucune branche équivalente : il compte un
//  défaut dès que le journal est vide. Il lui faut la même déclaration en fiche
//  — « cette trace est conditionnelle, voici sa condition » — et le même
//  verdict NICHT_SPIELBAR quand l'essai ne la joue pas.
//  PROPRIÉTAIRE : **M4/K12** (`banc/pruefer.mjs`, branche AUDIT ; la fiche pour
//  la déclaration). Classe C du §2.
//  **Aucune ligne de produit ne change ici**, et surtout pas la condition :
//  tracer chaque sauvegarde remplirait le Verlauf de frappe et noierait les
//  vraies fusions — c'est exactement ce que le commentaire de la porte refuse.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../lib/verlauf.js");
const P = await import("../../data/repositories/planung.js");
const { planungRepository, planBasisUebernehmen } = P;

const PLANUNG = "src/data/repositories/planung.js";
const PRUEFER = "scripts/v10/lauf4/banc/pruefer.mjs";
const TAG = "2026-12-07";
const semaine = (blocks = []) => ({ tag: TAG, monday: TAG, blocks });

const lignes = async () => {
  await new Promise((r) => setTimeout(r, 0));
  return ((await verlaufListe("plan")) || []).filter((l) => l && l.aktion === "plan_zusammengefuehrt");
};

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "GS-0 Einsatzleitung", drole: "einsatzleiter" });
});

describe("LAUF 4 · GS-0 · D1 ④ une trace conditionnelle n'est pas une trace absente", () => {
  it("① une sauvegarde SEULE écrit la semaine et ne trace rien — la condition n'est pas remplie", async () => {
    const r = await planungRepository.writeWeekZusammengefuehrt(TAG, semaine());
    expect(r.gespeichert).toBe(true);
    expect(await lignes()).toEqual([]);                       // le journal reste vide
    // et le monde a bel et bien bougé : ce n'est pas un geste sans effet
    expect(await planungRepository.readWeek(TAG)).toBeTruthy();
  });

  it("② TÉMOIN : une VRAIE fusion à deux — et la ligne `plan_zusammengefuehrt` est là", async () => {
    // ma page a lu la semaine vide : c'est MA base
    await planungRepository.writeWeekZusammengefuehrt(TAG, semaine());
    const base = await planungRepository.readWeek(TAG);
    planBasisUebernehmen(TAG, base);
    // le collègue écrit entre-temps, par la porte simple
    await planungRepository.writeWeek(TAG, semaine([{ id: "gs0-bloc-collegue", pers: [] }]));
    // je sauvegarde ma version : la fusion a lieu, et elle se raconte
    const r = await planungRepository.writeWeekZusammengefuehrt(TAG, semaine([{ id: "gs0-bloc-moi", pers: [] }]));
    expect(r.gespeichert).toBe(true);
    expect(r.zusammengefuehrt).toBe(true);
    const l = await lignes();
    expect(l.length).toBe(1);
    expect(l[0].ref).toBe(TAG);
  });

  it("③ la condition de la trace est écrite dans le produit, avec sa raison", () => {
    const src = readFileSync(PLANUNG, "utf8");
    expect(src).toContain("if (!gleichwertig(ohneStand(server), ohneStand(basis))) {");
    expect(src).toMatch(/le journal se remplirait toutes les 400 ms de frappe/);
    expect(src).toContain('aktion: "plan_zusammengefuehrt"');
  });

  // 05.11.2026 — LE MANQUE EST RÉPARÉ, comme ce banc le prescrivait : la fiche
  // déclare la condition (`audit.wenn`, kontrollen.mjs) et le contrôle AUDIT a
  // la branche sœur de NOTIFICATION. La clause garde maintenant la réparation :
  // la branche existe, elle passe AVANT le FAIL « aucune entrée », et le FAIL
  // reste pour toute porte dont la trace n'est pas déclarée conditionnelle.
  it("④ AUDIT a, comme NOTIFICATION, sa branche pour la trace conditionnelle déclarée en fiche", async () => {
    const p = readFileSync(PRUEFER, "utf8");
    expect(p).toContain("les avis déclarés de cette porte sont tous conditionnels");
    const i = p.indexOf("async AUDIT(k)");
    const corps = p.slice(i, p.indexOf("async NOTIFICATION(k)"));
    const branche = corps.indexOf("la trace de cette porte est conditionnelle");
    const faute = corps.indexOf('r("AUDIT", FAIL, s.text, "aucune entrée au journal", mesure)');
    expect(branche).toBeGreaterThan(0);
    expect(faute).toBeGreaterThan(branche);
    const { FAKTEN } = await import("../../../scripts/v10/lauf4/kontrollen.mjs");
    expect(FAKTEN["planungRepository.writeWeekZusammengefuehrt"].audit.wenn).toMatch(/serveur a bougé/);
  });
});
