// ============================================================
//  V10 · CLAUSE 310, PLAN-42, ETAPE 1 (points 3 a 11) : LES RECETTES ET LE
//  CONDUCTEUR CORRIGES SANS NAVIGATEUR.
//
//  Ce banc ne joue aucun ecran. Il tient, hors ligne, la forme de chaque
//  correction : si une main future remet l ancienne lecture (une minute
//  affichee prise pour un instant, une barre lue avant la carte, un compte
//  du Verlauf pris trop tot), il rougit ici, avant qu un tour de trois heures
//  ne la retrouve au staging. Un vert de ce banc ne dit RIEN de l ecran : le
//  prochain jeu le dira (memoire « un banc n est pas un navigateur »).
//  Les points 1, 2, la premiere moitie du 3 et la semaine du Speicher sont
//  tenus par v10.be-semoirs-onglets-310.test.js (agent BE-SEMOIRS).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const lies = (...p) => readFileSync(join(RACINE, ...p), "utf8");
const LOT = (n) => lies("scripts", "v10", "schirm", "proben", "be", n);

/** Le corps d une ancre de GESTE (de sa cle a la suivante). */
const anker = (src, name) => {
  const a = src.indexOf(`"${name}": async`);
  if (a < 0) return "";
  const b = src.indexOf('": async (page', a + name.length + 10);
  return src.slice(a, b > 0 ? b : a + 40000);
};

describe("point 3 · master-2 : rueckwegFrisch ne se fie plus a une minute affichee sous une horloge qui redemarre", async () => {
  const { rueckwegFrisch, rueckwegStatut, LAUF } = await import("../../scripts/v10/schirm/proben/be/master-2.mjs");
  const SRC = LOT("master-2.mjs");
  const klick = { tag: "07.10.2026", schluessel: 202610071001 };
  const Z = "↩ Stand vor letzter Wiederherstellung: 10:01";

  it("le cas mesure du 26.09 : meme minute, point d avant pose par un AUTRE be-lauf : ni PASS ni FAIL, BLOCKED", () => {
    const r = rueckwegFrisch(Z, Z, klick, { vorige: { lauf: "1234-1", klick } });
    expect(r.frisch).toBe(false);
    expect(r.unentscheidbar).toBe(true);
    expect(rueckwegStatut(r)).toBe("BLOCKED");
    expect(r.grund).toMatch(/autre be-lauf/);
  });

  it("un point d avant sans lauf connu (carnet d avant le 01.10) : indecidable aussi", () => {
    const r = rueckwegFrisch(Z, Z, klick, { vorige: { klick } });
    expect(r.unentscheidbar).toBe(true);
    expect(rueckwegStatut(r)).toBe("BLOCKED");
  });

  it("meme minute ET point d avant de CE be-lauf : c est l ancien point, FAIL comme avant", () => {
    const r = rueckwegFrisch(Z, Z, klick, { vorige: { lauf: LAUF }, lauf: LAUF });
    expect(r.frisch).toBe(false);
    expect(r.unentscheidbar).toBe(false);
    expect(rueckwegStatut(r)).toBe("FAIL");
  });

  it("une ligne d AVANT le clic reste un FAIL, quel que soit le lauf (c est une preuve)", () => {
    const r = rueckwegFrisch("↩ Stand vor letzter Wiederherstellung: 09:58", "↩ Stand vor letzter Wiederherstellung: 09:58", klick, { vorige: { lauf: "x" } });
    expect(r.frisch).toBe(false);
    expect(r.unentscheidbar).toBe(false);
    expect(rueckwegStatut(r)).toBe("FAIL");
  });

  it("une ligne qui change et ne date pas d avant le clic : fraiche ; aucune ligne : pas fraiche", () => {
    expect(rueckwegFrisch(Z, "↩ Stand vor letzter Wiederherstellung: 10:04", klick).frisch).toBe(true);
    expect(rueckwegFrisch(null, Z, klick).frisch).toBe(true);
    const leer = rueckwegFrisch(Z, null, klick);
    expect(leer.frisch).toBe(false);
    expect(rueckwegStatut(leer)).toBe("FAIL");
  });

  it("les trois restaurations lisent l entree precedente AVANT d ecrire la leur, y posent leur lauf, et passent `vorige`", () => {
    for (const a of ["master-backup-restaurer", "master-backup-rueckgaengig", "master-backup-mois-reouvert"]) {
      const c = anker(SRC, a);
      const lesen = c.indexOf("const vorige = (standLesen() || {}).letzte_wiederherstellung || null;");
      const schreiben = c.indexOf(`standSchreiben({ letzte_wiederherstellung: { anker: "${a}", phase: "vor_klick"`);
      expect(lesen, a).toBeGreaterThan(0);
      expect(schreiben, a).toBeGreaterThan(lesen);
      expect(c.slice(schreiben, schreiben + 500), a).toContain("lauf: LAUF");
      expect(c, a).toMatch(/rueckwegFrisch\([^;]*\{ vorige \}\)/);
      expect(c, a).toMatch(/if \(!frisch\.frisch\) return \{ statut: rueckwegStatut\(frisch\)/);
      expect(c, a).not.toMatch(/if \(!frisch\.frisch\) return \{ statut: "FAIL"/);
    }
  });

  it("arme, la carte qui DOIT porter son chemin de retour est attendue comme un fait (rueckgaengig, mois)", () => {
    const rg = anker(SRC, "master-backup-rueckgaengig");
    expect(rg).toMatch(/sicherungKarteMitFakt\(page, rueckErwartet \?/);
    expect(rg).toMatch(/lwStand\.phase === "fertig"/);
    const mo = anker(SRC, "master-backup-mois-reouvert");
    expect(mo).toMatch(/sicherungKarteMitFakt\(page,\s*monatErwartet \?/);
    // la barre reste lue APRES la carte (travail de BE-SEMOIRS, garde ici aussi)
    expect(rg.indexOf("sicherungKarteMitFakt(")).toBeLessThan(rg.indexOf("werkzeugeLesen(page, SEK.sicherung)"));
    expect(mo.indexOf("sicherungKarteMitFakt(")).toBeLessThan(mo.indexOf("werkzeugeLesen(page, SEK.sicherung)"));
  });
});
