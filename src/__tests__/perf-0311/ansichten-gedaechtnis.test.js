// ============================================================
//  PERF 03.11.2026 — `ansichtenVon()` gardé par (profil, version de la table).
//  Audit : KatalogSchirm 113 ms (toutes les vues de tous les profils, refaites
//  par entrée du catalogue). Ce banc prouve : même réponse qu'un calcul neuf,
//  invalidation à chaque pose de role_permissions, copies indépendantes,
//  rien de gardé tant que la table n'est pas lue.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

let roles, speicher;
beforeEach(async () => {
  vi.resetModules();
  speicher = await import("../../lib/rechteSpeicher.js");
  roles = await import("../../lib/roles.js");
});

/** Une table où chaque profil ouvre exactement ses vues du code, plus `extra` pour `qui`. */
function zeilen(extra = null, qui = null) {
  const z = [];
  for (const [rolle, drole] of Object.entries(speicher.ROLLE_ZU_DROLE)) {
    for (const v of roles.DISPO_ALLOW[drole] || []) z.push({ rolle, permission: "ansicht." + v });
    if (extra && drole === qui) z.push({ rolle, permission: "ansicht." + extra });
  }
  return z;
}

describe("perf-0311 · ansichtenVon mémoïsé", () => {
  it("sans table : la liste du code, et la lecture endormie est réveillée à CHAQUE question", () => {
    let geweckt = 0;
    speicher.setRechteBedarf(() => { geweckt++; });
    expect(roles.ansichtenVon("lohn")).toEqual(roles.ansichtenVon("lohn"));
    const n = geweckt;
    roles.ansichtenVon("lohn");
    expect(geweckt, "rien n'est gardé avant la table").toBeGreaterThan(n);
  });

  it("avec table : même réponse, invalidée quand la table change", () => {
    speicher.setRechteZeilen(zeilen());
    const avant = Object.fromEntries(roles.ALLE_PROFILE.map((p) => [p, roles.ansichtenVon(p)]));
    for (const p of roles.ALLE_PROFILE) expect(roles.ansichtenVon(p)).toEqual(avant[p]);
    const vue = roles.DISPO_ALLOW.master.find((v) => !roles.DISPO_ALLOW.lohn.includes(v) && v !== "konto");
    expect(avant.lohn).not.toContain(vue);
    expect(roles.profileMitAnsicht(vue)).not.toContain("lohn");
    speicher.setRechteZeilen(zeilen(vue, "lohn"));
    // ANSICHT_BRAUCHT peut encore refuser la vue : on compare à la règle, pas à une attente fixe
    const offen = speicher.ansichtOffen(vue, "lohn");
    expect(roles.ansichtenVon("lohn").includes(vue)).toBe(offen === true);
    expect(roles.profileMitAnsicht(vue).includes("lohn")).toBe(offen === true);
    // la table repart : on retrouve exactement l'avant
    speicher.setRechteZeilen(zeilen());
    expect(roles.ansichtenVon("lohn")).toEqual(avant.lohn);
  });

  it("chaque appelant reçoit sa copie", () => {
    speicher.setRechteZeilen(zeilen());
    const a = roles.ansichtenVon("chefin");
    a.push("bidon");
    expect(roles.ansichtenVon("chefin")).not.toContain("bidon");
    expect(roles.ansichtenVon("bidon")).toEqual([]);
    expect(roles.ansichtenVon("toString")).toEqual([]);
  });

  it("le coût : 2 000 questions du catalogue sous 150 ms", () => {
    speicher.setRechteZeilen(zeilen());
    const t = performance.now();
    for (let i = 0; i < 2000; i++) roles.profileMitAnsicht(roles.DISPO_ALLOW.master[i % roles.DISPO_ALLOW.master.length]);
    expect(performance.now() - t).toBeLessThan(150);
  });

  it("roles.js garde ses 1901 lignes", () => {
    const src = readFileSync(new URL("../../lib/roles.js", import.meta.url), "utf8");
    expect(src.split("\n").length - 1).toBe(1901);
  });
});
