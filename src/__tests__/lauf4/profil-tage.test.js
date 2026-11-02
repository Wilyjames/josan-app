// ============================================================
//  LAUF 4 · LA TABLE PROFIL x JOUR (transversalité, §3 ter point 1).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §3 ter.
//  Le relevé (scripts/v10/lauf4/profil-tage.mjs) compte, pour chaque profil
//  et chaque jour de la fenêtre (les 21 jours plus les sept jours d'hiver
//  ciblés), les gestes où il est acteur et ceux où il est lecteur, et nomme
//  les trous : un profil sans geste acteur un jour où d'autres profils en
//  ont. Ce banc garde que la table se régénère : elle ne se fige jamais,
//  elle est relue depuis le Drehbuch à chaque course.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, PROFILE, FENSTER, WINTERTAGE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { profilTageRechnen, tousLesJours, ZIEL_REL } from "../../../scripts/v10/lauf4/profil-tage.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ZIEL = join(RACINE, ZIEL_REL);

let gesten, table, registre;

beforeAll(() => {
  ({ gesten } = liesDrehbuch());
  table = profilTageRechnen(gesten);
  registre = existsSync(ZIEL) ? JSON.parse(readFileSync(ZIEL, "utf8")) : null;
});

describe("LAUF 4 · la table profil x jour (§3 ter point 1)", () => {
  it("① la fenêtre porte les 21 jours plus les sept jours d'hiver ciblés, sans doublon", () => {
    const jours = tousLesJours();
    expect(jours).toHaveLength(21 + 7);
    expect(new Set(jours).size).toBe(jours.length);
    expect(jours.slice(0, 2)).toEqual([FENSTER.von, "2026-11-27"]);
    expect(jours.slice(-7)).toEqual(WINTERTAGE);
  });

  it("② chaque geste acteur ou lecteur de la fenêtre est compté une fois, pour le bon profil et le bon jour", () => {
    const g1 = { tag: FENSTER.von, akteur: { profil: "lohn", konto: "p-lohn" }, lesen: [{ profil: "gf", schirm: "s", anker: "a" }] };
    const t = profilTageRechnen([g1]);
    expect(t.profils.lohn.jours[FENSTER.von]).toEqual({ akteur: 1, lecteur: 0 });
    expect(t.profils.gf.jours[FENSTER.von]).toEqual({ akteur: 0, lecteur: 1 });
    // un geste hors fenêtre, ou sans profil connu, ne compte nulle part
    const t2 = profilTageRechnen([{ tag: "2026-01-01", akteur: { profil: "lohn" } }, { tag: FENSTER.von, akteur: { profil: "fantome" } }]);
    expect(Object.values(t2.profils).every((p) => Object.values(p.jours).every((j) => j.akteur === 0))).toBe(true);
    // le compte du Mitarbeiter se tient à part, par konto
    const g2 = { tag: FENSTER.von, akteur: { profil: "mitarbeiter", konto: "p-vt2609-m03" } };
    expect(profilTageRechnen([g2]).profils.mitarbeiter.comptes).toEqual({ "p-vt2609-m03": { [FENSTER.von]: 1 } });
  });

  it("③ un trou nomme le profil et le jour, avec le nombre de gestes des autres profils ce jour-là, jamais inventé à zéro gestes", () => {
    const g = { tag: FENSTER.von, akteur: { profil: "lohn" } };
    const t = profilTageRechnen([g]);
    const trouGf = t.trous.find((x) => x.profil === "gf" && x.tag === FENSTER.von);
    expect(trouGf.motif).toBe("aucun geste acteur ce jour, alors que 1 gestes d'autres profils y sont posés");
    const trouLohn = t.trous.find((x) => x.profil === "lohn" && x.tag === FENSTER.von);
    expect(trouLohn).toBeUndefined();
    // un jour sans aucun geste, de personne, se dit tel quel, pas « trou » parmi d'autres
    const jourVide = tousLesJours().find((j) => j !== FENSTER.von);
    const trouVide = profilTageRechnen([g]).trous.find((x) => x.tag === jourVide && x.profil === "lohn");
    expect(trouVide.motif).toBe("aucun geste posé pour ce jour, tous profils confondus");
  });

  it("④ le droit de lecture par profil se dit inconnu : aucun chiffre n'est inventé sans le relevé de K10", () => {
    expect(table.droitsDeLecture).toMatch(/^inconnu/);
  });

  it("⑤ la table se régénère : le fichier écrit vaut ce que le relevé rend aujourd'hui sur le vrai Drehbuch", () => {
    expect(registre).not.toBeNull();
    const sansHorodatage = (x) => JSON.stringify({ ...x, erzeugtAm: null, source: null });
    expect(sansHorodatage(registre)).toBe(sansHorodatage(table));
    expect(gesten.length).toBeGreaterThan(0);
    expect(table.trous.length).toBeGreaterThan(0);
    // chaque profil du Drehbuch a sa ligne, même les seize, même sans trou
    expect(Object.keys(table.profils).sort()).toEqual([...PROFILE].sort());
  });
});
