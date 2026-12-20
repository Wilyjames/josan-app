// ============================================================
//  M3 · 08.12.2026 · audit modC — un chapitre ne s'offre que sur une vue du
//  menu VIVANT (role_permissions). La matrice retire « plan » à
//  l'Einsatzleitung : le chapitre du Wochenplan ne s'offre plus (avant : offert,
//  « Üben » rechargeait l'app et retombait 15 s plus tard sur l'accueil, muet).
//  Sans table : la liste du code, rien ne change. CAS INVENTÉS.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { kapitelFuerAlle, imMenue } from "../kapitel/register.js";
import { DISPO_ALLOW, ansichtenVon } from "../../../lib/roles.js";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";

afterEach(() => setRechteZeilen(null));

describe("audit modC · chapitres et menu vivant", () => {
  it("sans table : chaque chapitre reste (la liste du code)", () => {
    for (const p of ["einsatzleiter", "master", "kraftstoff"]) expect(imMenue(p, kapitelFuerAlle(p))).toBe(kapitelFuerAlle(p));
    expect(imMenue("mitarbeiter", kapitelFuerAlle("mitarbeiter"))).toBe(kapitelFuerAlle("mitarbeiter"));
  });

  it("la matrice retire « plan » : son chapitre ne s'offre plus, les autres restent", () => {
    const alle = kapitelFuerAlle("einsatzleiter");
    expect(alle.some((k) => k.sicht === "plan")).toBe(true);
    // toutes les lignes du profil, sauf ansicht.plan
    const rows = [];
    for (const v of DISPO_ALLOW.einsatzleiter) if (v !== "plan") rows.push({ rolle: "einsatzleiter", permission: "ansicht." + v });
    rows.push({ rolle: "administrator", permission: "ansicht.plan" });   // la vue est semée : la matrice la retire à l'Einsatzleitung
    setRechteZeilen(rows);
    const menu = ansichtenVon("einsatzleiter");
    expect(menu).not.toContain("plan");
    const gezeigt = imMenue("einsatzleiter", alle);
    expect(gezeigt.some((k) => k.sicht === "plan")).toBe(false);
    expect(gezeigt.every((k) => menu.includes(k.sicht))).toBe(true);
    expect(gezeigt.length).toBeGreaterThan(0);
  });

  it("l'hôte filtre ses chapitres et ceux des autres profils par le menu vivant", () => {
    const src = readFileSync(new URL("../TutorialHost.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/imMenue\(profil, kapitelFuer\(profil\), menue\)/);
    expect(src).toMatch(/imMenue\(p, kapitelFuer\(p\), menueSchluessel\(p\)\)/);
  });
});
