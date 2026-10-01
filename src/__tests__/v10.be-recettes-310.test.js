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

describe("point 4 · master-3 : la matrice par libelle, les traces du Verlauf attendues, la colonne Konto attendue", async () => {
  const m3 = await import("../../scripts/v10/schirm/proben/be/master-3.mjs");
  const SRC = LOT("master-3.mjs");
  const ROLES = lies("src", "lib", "roles.js");
  const I18N = lies("src", "i18n.auto.js");
  const { SCHREIB_BEREICHE, unentziehbar, schreibRollen } = await import("../../src/lib/roles.js");

  const rolle = (name, an, gesperrt) => ({ name, an, gesperrt });
  const zeile = (i, bereich, extra = {}) => ({ i, bereich, standard: false, rollen: [
    rolle("Administrator", true, true), rolle("Geschäftsführung", true, true), rolle("Teamleiter", true, true),
    rolle("Fahrgemeinschaft", false, false), rolle("Statistiker", false, false)], ...extra });

  it("le libelle cherche est celui de roles.js et ses cinq traductions (i18n.auto.js)", () => {
    expect(SCHREIB_BEREICHE.berichte_lesen.label).toBe("Berichte lesen");
    expect(SRC).toContain('const MATRIX_LABELS = ["Berichte lesen", "Lire les rapports", "Read reports", "Raporları oku", "Czytanie raportów", "Citirea rapoartelor"];');
    for (const t of ["Lire les rapports", "Read reports", "Raporları oku", "Czytanie raportów", "Citirea rapoartelor"]) {
      expect(I18N).toContain(`"Berichte lesen": "${t}"`);
    }
    expect(ROLES).toMatch(/berichte_lesen: \{ label: "Berichte lesen", standard: \["master", "chefin", "teamleiter"\] \}/);
  });

  it("berichte_lesen porte toujours la signature (trois coches, trois fermes) dans l application", () => {
    expect(schreibRollen("berichte_lesen", {}).sort()).toEqual(["chefin", "master", "teamleiter"]);
    expect(unentziehbar("berichte_lesen").sort()).toEqual(["chefin", "master", "teamleiter"]);
  });

  it("la ligne se choisit par son LIBELLE, quel que soit son rang (25.09 : rang 21 = lohn, berichte_lesen au rang 24)", () => {
    const zeilen = Array.from({ length: 38 }, (_, i) => zeile(i, `Bereich ${i}`, { rollen: [rolle("Administrator", true, true)] }));
    zeilen[24] = zeile(24, "Berichte lesen");
    zeilen[20] = zeile(20, "Entscheidung");
    const w = m3.matrixZielWaehlen({ zeilen });
    expect(w.ok).toBe(true);
    expect(w.zeile.i).toBe(24);
    expect(w.wie).toMatch(/libelle/);
    const fr = zeilen.map((z) => (z.i === 24 ? { ...z, bereich: "Lire les rapports" } : z));
    expect(m3.matrixZielWaehlen({ zeilen: fr }).zeile.i).toBe(24);
  });

  it("berichte_lesen deja surchargee : le repli reste une ligne A LA SIGNATURE, jamais « la premiere sans surcharge »", () => {
    const zeilen = [zeile(0, "Einsatztabelle", { rollen: [rolle("Administrator", true, true), rolle("Fahrgemeinschaft", false, false)] }),
      zeile(20, "Entscheidung"), zeile(25, "Berichte lesen", { standard: true })];
    const w = m3.matrixZielWaehlen({ zeilen });
    expect(w.ok).toBe(true);
    expect(w.zeile.i).toBe(20);
    expect(w.wie).toMatch(/signature/);
  });

  it("aucune ligne a la signature : BLOCKED, et `lu` porte la ligne « Berichte lesen » telle que lue", () => {
    const zeilen = [zeile(0, "Einsatztabelle", { rollen: [rolle("Administrator", true, true), rolle("Fahrgemeinschaft", false, false)] }),
      zeile(25, "Berichte lesen", { standard: true })];
    const w = m3.matrixZielWaehlen({ zeilen });
    expect(w.ok).toBe(false);
    expect(w.berichte).toMatchObject({ gefunden: true, i: 25, standard: true });
    expect(w.berichte.an).toEqual(["Administrator", "Geschäftsführung", "Teamleiter"]);
    expect(w.grund).toMatch(/Berichte lesen/);
    expect(SRC.match(/lu: \{ zeilen: matrix\.zeilen\.length, berichte_lesen: wahl\.berichte \}/g)).toHaveLength(2);
    expect(SRC.match(/rolle: wahl\.rolle, berichte_lesen: berichteZeile\(matrix\)/g).length).toBeGreaterThanOrEqual(2);
  });

  it("les traces des quatre ancres jouables attendent le compte qui monte (remontage du Verlauf, jamais un rechargement)", () => {
    const helfer = SRC.slice(SRC.indexOf("async function verlaufZuwachsAbwarten("), SRC.indexOf("const spurUnlesbar"));
    expect(helfer).toMatch(/await zumSchirm\(page, o, weg\)/);
    expect(helfer).not.toMatch(/reload|neuLaden/);
    expect(helfer).toMatch(/sekunden = 240/);
    for (const [a, code] of [["master-schreibrecht-case", "schreibrechte_geaendert"], ["master-schreibrecht-standard", "schreibrechte_geaendert"],
      ["master-sperrregel", "dokumentregel_geaendert"], ["master-mitarbeiter-crud", "mitarbeiter_entfernt"]]) {
      const c = anker(SRC, a);
      expect(c, a).toContain(`verlaufZuwachsAbwarten(page, o, "${code}"`);
      expect(c, a).toMatch(/spurUnlesbar\(/);
    }
  });

  it("crud : la trace du retrait est attendue AVANT le rechargement, puis relue apres lui (ordinaire et fenetre)", () => {
    const c = anker(SRC, "master-mitarbeiter-crud");
    const vor = c.indexOf('const vorF5Weg = await verlaufZuwachsAbwarten(page, o, "mitarbeiter_entfernt", vorlaufWeg, 1);');
    const f5 = c.indexOf("const wieder2 = await neuLaden(page, o, SCHIRM.stamm);");
    expect(vor).toBeGreaterThan(0);
    expect(f5).toBeGreaterThan(vor);
    const loeschen = SRC.slice(SRC.indexOf("  loeschen: async (page, o) => {"), SRC.indexOf("  neu: async (page, o) => {"));
    expect(loeschen.indexOf("const vorF5 = await verlaufZuwachsAbwarten(")).toBeGreaterThan(0);
    expect(loeschen.indexOf("const f5 = await neuLaden(")).toBeGreaterThan(loeschen.indexOf("const vorF5 = await verlaufZuwachsAbwarten("));
  });

  it("la colonne Konto : chargee quand une ligne porte son statut ou quand l ecran dit l echec ; jamais sur des lignes seules", () => {
    const sans = { da: true, anzahl: 2, zeilen: [{ name: "A", konto: { da: false, einladenZu: false, titel: "" } }, { name: "B", konto: { da: false, einladenZu: false, titel: "" } }] };
    expect(m3.kontenGeladen(sans)).toBe(false);
    expect(m3.kontenGeladen({ ...sans, zeilen: [...sans.zeilen, { name: "C", konto: { da: true, zeichen: "✓" } }] })).toBe(true);
    expect(m3.kontenGeladen({ ...sans, zeilen: [{ name: "A", konto: { da: false, einladenZu: true, titel: "401" } }] })).toBe(true);
    expect(m3.kontenGeladen({ da: true, anzahl: 0, zeilen: [] })).toBe(false);
    expect(SRC).toMatch(/warteBis\(\(\) => maZeilenLesen\(page\), kontenGeladen, \{ sekunden: 60/);
  });

  it("kontoUebersicht : m03 a m15, le statut lu et la presence d une adresse, jamais l adresse", () => {
    const nameVon = (k) => `Name ${k}`;
    const tab = { zeilen: [
      { name: "Name m03", mail: "x@josan-test.invalid", konto: { da: true, zeichen: "✓" } },
      { name: "Name m14", mail: "", konto: { da: false } },
    ] };
    const u = m3.kontoUebersicht(tab, nameVon);
    expect(u).toHaveLength(13);
    expect(u[0]).toEqual({ kurz: "m03", name: "Name m03", zeilen: 1, konto: "✓", mail: true });
    expect(u.find((x) => x.kurz === "m14")).toEqual({ kurz: "m14", name: "Name m14", zeilen: 1, konto: "aucun", mail: false });
    expect(u.find((x) => x.kurz === "m05").zeilen).toBe(0);
    expect(JSON.stringify(u)).not.toContain("@");
  });
});

describe("point 5 · master-4 : pas de rechargement avant le fait de la reouverture", () => {
  const SRC = LOT("master-4.mjs");
  const APP = lies("src", "modules", "abschluss", "components", "MonatsAbschluss.jsx");
  const c = anker(SRC, "master-mois-reouvrir");

  it("l ecran rend le fait : le toast de la porte puis laden() (panneau 🔒 vers 📋)", () => {
    expect(APP).toMatch(/await abschlussRepository\.oeffnen\([\s\S]{0,200}toast && toast\(tt\("Monat wieder geöffnet"\)\);[\s\S]{0,120}laden\(\);/);
  });

  it("le guetteur de toasts est arme avant le OUI ; le panneau ouvert (ou un toast err) est attendu AVANT tout rechargement", () => {
    const horchen = c.indexOf("await toastsHorchen(page)");
    const ja = c.indexOf("const ja = await page.evaluate(");
    const fakt = c.indexOf("const fakt = await aufFaktWarten(page,");
    const reload = c.indexOf("await page.reload(");
    expect(horchen).toBeGreaterThan(0);
    expect(ja).toBeGreaterThan(horchen);
    expect(fakt).toBeGreaterThan(ja);
    expect(reload).toBeGreaterThan(fakt);
    const corps = c.slice(fakt, reload);
    expect(corps).toMatch(/!l\.geschlossen/);
    expect(corps).toMatch(/x\.typ === "err"/);
    expect(corps).toMatch(/}, 900, 2000\);/);
    // sans le fait, on ne recharge PAS : BLOCKED qui le dit
    expect(corps).toMatch(/if \(!fakt\.ok\) \{\s*return \{ statut: "BLOCKED"/);
  });
});
