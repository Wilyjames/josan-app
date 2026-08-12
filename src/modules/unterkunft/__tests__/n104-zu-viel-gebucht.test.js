// ============================================================
//  12.08 · DÉFAUT n°104 — LA FONCTION SAVAIT DIRE CE QUI MANQUE,
//  JAMAIS CE QUI EST EN TROP.
//
//  S-045 : « le chantier est fortement raccourci → besoin en baisse, maison
//  sous-occupée, **alerte** ».
//
//  Joué en production. Le chantier FINALTEST-BAU-001 passe de **3 personnes
//  à 1** (deux retirées du Wochenplan). Mesuré aussitôt :
//
//    · BEDARF JE BAUSTELLE  → BAU-001 « geplant » **3 → 1** ✔ le besoin suit
//    · ZUORDNUNGEN          → UK-01 « **3 GEPLANT** · 3 RESERVIERT, UNGENUTZT »
//    · OPTIMIERUNG          → « UK-01: 12 Plätze · **3 geplant** »
//    · UNTERBELEGT          → « UK-01: **3/12 geplant** — 1000,00 € je Kopf »
//
//  Trois lecteurs sur quatre restent figés sur 3. `z.geplant` est saisi à la
//  réservation et **jamais reconfronté au plan** : des lits payés pour
//  personne, en silence. Vérifié après rechargement complet — ce n'est pas un
//  cache.
//
//  `bedarfJeBaustelle` calculait `fehlt` (le manque) depuis toujours. Son
//  symétrique n'existait pas.
//
//  CHOIX DE COMPARAISON, et il est délibéré : on compare `gedeckt` au nombre
//  de personnes PLANIFIÉES, pas au sous-ensemble « besoin probable ». Réserver
//  3 lits quand le chantier ne compte plus qu'une personne est un excédent
//  CERTAIN. Comparer à `mitBedarf` crierait au loup dès qu'une adresse reste à
//  vérifier — c'est le cas de tout le terrain FINALTEST.
// ============================================================
import { describe, it, expect } from "vitest";
import { bedarfJeBaustelle } from "../logic.js";

const p = (name) => ({ name, start: "" });
const zuordnung = (geplant, o = {}) => ({ id: "z1", unterkunftId: "u1",
  baustelle: "BAU-001", von: "2026-08-10", bis: "", geplant, tatsaechlich: 0, ...o });

const B = (eintraege, zuordnungen) => bedarfJeBaustelle({
  baustelle: "BAU-001", von: "2026-08-10", bis: "2026-08-16",
  eintraege, zuordnungen, unterkuenfte: [] });

describe("n°104 · une réservation qui dépasse le besoin se dit", () => {
  it("① l'état de départ : 3 planifiés, 3 réservés — rien à signaler", () => {
    const r = B([p("A"), p("B"), p("C")], [zuordnung(3)]);
    expect(r.geplant).toBe(3);
    expect(r.gedeckt).toBe(3);
    expect(r.zuviel).toBe(0);
  });

  it("② le cas mesuré : le chantier tombe à 1, la réservation reste à 3", () => {
    const r = B([p("A")], [zuordnung(3)]);
    expect(r.geplant, "le besoin a bien baissé").toBe(1);
    expect(r.gedeckt, "la réservation, elle, n'a pas bougé").toBe(3);
    expect(r.zuviel, "deux lits payés pour personne").toBe(2);
  });

  it("③ un chantier vidé : tout est en trop", () => {
    expect(B([], [zuordnung(3)]).zuviel).toBe(3);
  });

  it("④ le manque et l'excédent ne coexistent jamais", () => {
    const manque = B([p("A"), p("B"), p("C")], [zuordnung(1)]);
    const trop = B([p("A")], [zuordnung(3)]);
    expect(manque.zuviel).toBe(0);
    expect(trop.fehlt).toBe(0);
  });

  it("⑤ plusieurs réservations s'additionnent avant comparaison", () => {
    const r = B([p("A")], [zuordnung(2), zuordnung(2, { id: "z2", unterkunftId: "u2" })]);
    expect(r.gedeckt).toBe(4);
    expect(r.zuviel).toBe(3);
  });

  it("⑥ une réservation TERMINÉE ne compte plus comme un excédent", () => {
    expect(B([p("A")], [zuordnung(3, { beendet: true })]).zuviel).toBe(0);
  });

  it("⑦ une réservation HORS période ne compte pas non plus", () => {
    expect(B([p("A")], [zuordnung(3, { von: "2026-09-01", bis: "2026-09-30" })]).zuviel).toBe(0);
  });

  it("⑧ des adresses encore à vérifier ne déclenchent AUCUNE fausse alerte", () => {
    // Tout le terrain FINALTEST est « prüfen » : mitBedarf vaut 0. Comparer à
    // lui aurait annoncé « 3 zu viel » alors que 3 personnes travaillent bien.
    const r = B([p("A"), p("B"), p("C")], [zuordnung(3)]);
    expect(r.mitBedarf.length, "personne n'est classé « besoin certain »").toBe(0);
    expect(r.pruefen.length).toBe(3);
    expect(r.zuviel, "et pourtant : rien en trop").toBe(0);
  });

  it("⑨ sans aucune réservation, il n'y a pas d'excédent — seulement un manque possible", () => {
    const r = B([p("A")], []);
    expect(r.gedeckt).toBe(0);
    expect(r.zuviel).toBe(0);
  });
});
