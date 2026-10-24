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
import { bisMarke } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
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
      expect(bisMarke(c, schreiben, "})"), a).toContain("lauf: LAUF");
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
    // 07.10.2026 · lot Q1 — un quatrième porteur. Ordre de Wilfrid le même
    // jour : le Qualitätsmanagement voit désormais l'écran où les rapports
    // montent, parce que son Aufgabe 8 est le Qualitätsbericht à la
    // Geschäftsführung. La vue sans le droit aurait montré un écran vide.
    // Le LIBELLÉ, lui, ne bouge pas d'une lettre : c'est par lui que la
    // recette trouve la ligne, et c'est cela que ce contrôle garde.
    expect(ROLES).toMatch(/berichte_lesen: \{ label: "Berichte lesen", standard: \["master", "chefin", "teamleiter", "qm"\] \}/);
  });

  it("berichte_lesen porte sa signature — quatre coches depuis le 07.10, et ce qui reste ferme", () => {
    expect(schreibRollen("berichte_lesen", {}).sort()).toEqual(["chefin", "master", "qm", "teamleiter"]);
    // Et il entre comme un porteur ORDINAIRE : les trois inamovibles restent
    // les trois memes. La Geschaeftsfuehrung peut lui retirer ce droit d un
    // clic dans les Schreibrechte, ce qui est la difference entre un acces
    // accorde et un acces grave dans la pierre.
    // 24.10.2026, ORDRE DE WILFRID (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter »). `unentziehbar` ne filtre plus `DARF_RECHTE_AENDERN` mais `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
    expect(unentziehbar("berichte_lesen").sort()).toEqual(["chefin", "master"]);
    // Ce que le lot n'a PAS fait, et qui est la vraie garde : il n'a ouvert
    // le droit à personne d'autre. Les dix profils ci-dessous le lisaient
    // déjà fermé, et ils le lisent toujours fermé.
    for (const d of ["einsatzleiter", "lohn", "material", "fuhrpark", "verwaltung",
      "lnb", "statistiker", "projektmanager", "unterkunft", "kraftstoff"]) {
      expect(schreibRollen("berichte_lesen", {}), d).not.toContain(d);
    }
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

describe("point 6 · be-schluss : second essai sur INDECIS, prechauffage, reparation hors registre, horloge qui avance", async () => {
  const bs = await import("../../scripts/v10/kampagne/be-schluss.mjs");
  const { sequenzSpielen, befehlFuer, nichtGespielt, uhrFuer, RESTAURER, RUECKGAENGIG, BE_LAUF_TAG, UHR_VORWAERTS } = bs;
  const BELAUF = lies("scripts", "v10", "kampagne", "be-lauf.mjs");
  const INDECIS = "la recette n'a pas ete JOUEE — le coureur l'a sautee : SANS MESURE : ecran INDECIS apres 311 s (etat « laedt »), JETON VALIDE dans le profil";

  /** La restauration seule (modus « restauration ») contre des effets simules :
   *  `antwort(anker, n, zusatz)` rend { statut, grund } ou null (aucune ligne). */
  const fahre = (antwort, { abgeschnitten = () => false } = {}) => {
    const plan = [
      { profil: "master", anker: RESTAURER, rolle: "restauration", schreibt: ["magasin"] },
      { profil: "master", anker: RESTAURER, rolle: "restauration", schreibt: ["magasin"] },
      { profil: "master", anker: RUECKGAENGIG, rolle: "restauration", schreibt: ["magasin"] },
    ];
    const stand = { sha256: "a".repeat(64), schluss: { photo_sha: "a".repeat(64), beruehrt: true } };
    const aufrufe = [], logs = [], zaehler = new Map();
    let vorgewaermt = 0;
    const io = {
      spiele: (s, { zusatz, register }) => {
        const n = (zaehler.get(s.anker) || 0) + 1; zaehler.set(s.anker, n);
        aufrufe.push({ anker: s.anker, zusatz, register });
        const a = antwort(s.anker, n, zusatz);
        if (!a) return { zeile: null, befehl: "x" };
        return { zeile: { statut: a.statut, grund: a.grund || "", ref: { anker: s.anker }, lu: {} }, befehl: "x", abgeschnitten: abgeschnitten(s.anker, n) };
      },
      vorwaermen: () => { vorgewaermt++; },
      fremde: () => [], warteAufRuhe: () => [], buildGleich: () => true,
      standLesen: () => stand, photoFilet: () => ({ ok: true }),
      standSchluss: (patch) => { stand.schluss = { ...stand.schluss, ...patch }; },
      schonPass: () => false, pupitreFehlt: () => [], log: (e) => logs.push(e),
    };
    const aus = sequenzSpielen(plan, io, { modus: "restauration", lauf: "banc" });
    return { aus, aufrufe, logs, vorgewaermt: () => vorgewaermt };
  };

  it("nichtGespielt : seulement une ligne qui DIT que la recette n a pas ete jouee ; jamais FAIL, ligne absente, cap", () => {
    expect(nichtGespielt({ zeile: { statut: "BLOCKED", grund: INDECIS } })).toBe(true);
    expect(nichtGespielt({ zeile: { statut: "FAIL", grund: INDECIS } })).toBe(false);
    expect(nichtGespielt({ zeile: { statut: "BLOCKED", grund: "aucune semence a reprendre" } })).toBe(false);
    expect(nichtGespielt({ zeile: null })).toBe(false);
    expect(nichtGespielt({ zeile: { statut: "BLOCKED", grund: INDECIS }, abgeschnitten: true })).toBe(false);
  });

  it("une etape INDECIS est rejouee UNE fois apres le prechauffage, et le second essai juge", () => {
    const { aus, aufrufe, logs, vorgewaermt } = fahre((a, n) => (a === RESTAURER && n === 1 ? { statut: "BLOCKED", grund: INDECIS } : { statut: "PASS" }));
    expect(aufrufe.map((x) => x.zusatz)).toEqual(["passage 1", "passage 1, second essai", "passage 2", null]);
    expect(vorgewaermt()).toBe(1);
    expect(logs.some((l) => l.art === "second-essai")).toBe(true);
    expect(aus.restauriert).toBe(true);
    expect(aus.bilan.find((e) => e.zusatz === "passage 1").zweiter_versuch).toBe(true);
  });

  it("deux INDECIS de suite : pas de troisieme essai, le verdict reste celui du second", () => {
    const { aufrufe, aus } = fahre((a, n) => (a === RESTAURER && n <= 2 ? { statut: "BLOCKED", grund: INDECIS } : { statut: "PASS" }));
    expect(aufrufe.filter((x) => x.zusatz && x.zusatz.startsWith("passage 1"))).toHaveLength(2);
    expect(aus.bilan.find((e) => e.zusatz === "passage 1").statut).toBe("BLOCKED");
  });

  it("FAIL, ligne absente ou cap depasse : jamais rejoues", () => {
    const f = fahre((a, n) => (a === RESTAURER && n === 1 ? { statut: "FAIL", grund: "motif" } : { statut: "PASS" }));
    expect(f.aufrufe.map((x) => x.zusatz)).not.toContain("passage 1, second essai");
    const z = fahre((a, n) => (a === RESTAURER && n === 1 ? null : { statut: "PASS" }));
    expect(z.aufrufe.map((x) => x.zusatz)).not.toContain("passage 1, second essai");
    const c = fahre((a, n) => (a === RESTAURER && n === 1 ? { statut: "BLOCKED", grund: INDECIS } : { statut: "PASS" }), { abgeschnitten: (a, n) => a === RESTAURER && n === 1 });
    expect(c.aufrufe.map((x) => x.zusatz)).not.toContain("passage 1, second essai");
  });

  it("la passe de REPARATION ne s inscrit pas au registre ; les passages reguliers, si", () => {
    const { aufrufe } = fahre((a) => (a === RUECKGAENGIG ? { statut: "FAIL", grund: "retour manque" } : { statut: "PASS" }));
    const rep = aufrufe.find((x) => /reparation/.test(String(x.zusatz)));
    expect(rep).toBeTruthy();
    expect(rep.register).toBe(false);
    expect(aufrufe.filter((x) => /^passage/.test(String(x.zusatz))).every((x) => x.register === true)).toBe(true);
    const zwei = fahre((a, n) => (a === RESTAURER && n <= 2 ? { statut: "FAIL", grund: "x" } : { statut: "PASS" }));
    expect(zwei.aufrufe.find((x) => x.zusatz === "reparation").register).toBe(false);
  });

  it("befehlFuer : --ohne-register pour une reparation, --uhr qui avance ; be-lauf connait --ohne-register et n ecrit alors rien", () => {
    const s = { profil: "master", anker: RESTAURER };
    expect(befehlFuer(s, "o.json")).not.toContain("--ohne-register");
    expect(befehlFuer(s, "o.json", "be-lauf.mjs", { register: false })).toContain("--ohne-register");
    expect(befehlFuer(s, "o.json", "be-lauf.mjs", { uhr: "2026-10-07T17:20:00+02:00" })).toEqual(expect.arrayContaining(["--uhr", "2026-10-07T17:20:00+02:00"]));
    expect(befehlFuer({ ...s, uhr: "2026-10-08T10:00:00+02:00" }, "o.json", "be-lauf.mjs", { uhr: "x" }).filter((a) => a === "--uhr")).toHaveLength(1);
    expect(BELAUF).toContain('drapeau("ohne-register")');
    expect(BELAUF).toMatch(/if \(ohneRegister\) continue;/);
  });

  it("uhrFuer : heure de Berlin sur le jour de be-lauf, seulement pour les trois etapes a minute ; jamais si le plan fixe uhr", () => {
    expect(BELAUF).toContain(`arg("tag", "${BE_LAUF_TAG}")`);
    expect(UHR_VORWAERTS).toEqual([RESTAURER, RUECKGAENGIG, "master-backup-mois-reouvert"]);
    const t = new Date("2026-10-01T15:20:30Z");
    expect(uhrFuer({ anker: RESTAURER }, t)).toBe(`${BE_LAUF_TAG}T17:20:00+02:00`);
    expect(uhrFuer({ anker: RUECKGAENGIG, tag: "2026-10-08" }, t)).toBe("2026-10-08T17:20:00+02:00");
    expect(uhrFuer({ anker: "master-werksreset" }, t)).toBeNull();
    expect(uhrFuer({ anker: RESTAURER, uhr: "2026-10-07T10:00:00+02:00" }, t)).toBeNull();
    expect(uhrFuer({ anker: RESTAURER }, new Date("2026-10-01T15:21:00Z"))).not.toBe(uhrFuer({ anker: RESTAURER }, t));
  });
});

describe("point 7 · gf-4 : la fenetre choisit parmi les categories a regle propre, celle ou aucun euro ne bouge d abord", async () => {
  const { fensterZeileWaehlen } = await import("../../scripts/v10/schirm/proben/be/gf-4.mjs");
  const { zahl } = await import("../../scripts/v10/schirm/proben/_vt2609-kampagne.mjs");
  const SRC = LOT("gf-4.mjs");
  const INV = lies("src", "modules", "statistik", "components", "KostenInventar.jsx");
  const OPT = ["pauschal_tage", "pauschal_umsatz", "direkt", "aufteilen"];
  const z = (kategorie, anzahl, eigene, betrag, extra = {}) => ({ kategorie, standard: true, wirkung: "pauschal_tage", optionen: OPT,
    positionen_anzahl: anzahl, eigene_regel_anzahl: eigene, eigene_regel: eigene > 0, betrag, ...extra });

  it("la pastille ambre compte les positions qui echappent au reglage : ce n est pas une lecture fausse", () => {
    expect(INV).toMatch(/z\.eigeneRegel > 0 && \(\s*<span className="wchip amber"/);
  });

  it("onze categories toutes a regle propre (le 26.09) : une est choisie, plus aucune exclusion", () => {
    const elf = Array.from({ length: 11 }, (_, i) => z(`Kat ${i}`, 10 + i, 3 + i, `${100 * (i + 1)},00 €`));
    expect(fensterZeileWaehlen(elf, zahl)).not.toBeNull();
  });

  it("d abord celle dont TOUTES les positions echappent (aucun euro deplace), puis le moins de positions qui suivent, puis le montant", () => {
    const liste = [
      z("Kraftstoff", 12, 10, "50,00 €"),
      z("Unterkunft", 8, 8, "9 000,00 €"),
      z("Material", 5, 5, "300,00 €"),
    ];
    expect(fensterZeileWaehlen(liste, zahl).kategorie).toBe("Material");
    expect(fensterZeileWaehlen([liste[0]], zahl).kategorie).toBe("Kraftstoff");
  });

  it("les autres gardes restent : sans libelle, hors standard, ou sans Wirkung sans cible a offrir : jamais", () => {
    expect(fensterZeileWaehlen([z("", 1, 1, "1,00 €")], zahl)).toBeNull();
    expect(fensterZeileWaehlen([z("A", 1, 1, "1,00 €", { standard: false })], zahl)).toBeNull();
    expect(fensterZeileWaehlen([z("B", 1, 1, "1,00 €", { optionen: ["pauschal_tage", "direkt", "aufteilen"] })], zahl)).toBeNull();
  });

  it("la branche de fenetre passe par fensterZeileWaehlen, et le filtre !z.eigene_regel n y est plus", () => {
    expect(SRC).toContain("const zeileFenster = !zeileLeer && imFenster ? fensterZeileWaehlen(offenZumStellen, zahl) : null;");
    expect(SRC).not.toMatch(/z\.kategorie && z\.standard && !z\.eigene_regel/);
    // la ligne VIDE hors fenetre garde sa garde (une categorie vide n a pas de position)
    expect(SRC).toMatch(/z\.standard && z\.leer && zahl\(z\.betrag\) === 0 && !z\.eigene_regel/);
  });
});

describe("point 8 · mitarbeiter-1 : la semence Ist exige « offen », lue par la forme de la ligne", async () => {
  const { nettoMinuten, IST_ECART_MIN } = await import("../../scripts/v10/schirm/proben/be/mitarbeiter-1.mjs");
  const { netMinutes, PAUSE_DEF } = await import("../../src/lib/lohn.js");
  const SRC = LOT("mitarbeiter-1.mjs");
  const APP = lies("src", "legacy", "App.jsx");
  const istOffen = SRC.slice(SRC.indexOf("async function istOffenSaeen("), SRC.indexOf("// ============================================================\n//  LA TABLE DES GESTES"));

  it("la cause du faux vert du 26.09 : +45 min brutes franchissent le palier de pause, il ne reste que 15 min nettes", () => {
    expect(nettoMinuten("08:00", "13:43") - nettoMinuten("08:00", "12:58")).toBe(15);
    // le calcul du banc est celui de l app (regle par defaut)
    expect(nettoMinuten("08:00", "13:43")).toBe(netMinutes("08:00", "13:43"));
    expect(nettoMinuten("06:00", "17:30")).toBe(netMinutes("06:00", "17:30"));
    expect(PAUSE_DEF()).toEqual([{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }]);
    // 16.10.2026 (BUGS-947 L01) — cette ancre epinglait l'instruction entiere, et
    // elle a grandi : une mesure DEJA DECIDEE (bestaetigt / abgelehnt) garde sa
    // decision, et si la VALEUR change elle retourne a « offen » au lieu de se
    // re-confirmer toute seule. CE QUE LA NOUVELLE FORME GARDE est precisement le
    // fait de ce cas-ci — une mesure NEUVE dans la tolerance vaut « ok », hors
    // tolerance « offen » — et c'est la branche la plus interne de la forme
    // actuelle. On la derive sur sa ligne au lieu de recopier l'instruction.
    const iSt = APP.indexOf("Math.abs(istN-e.net)");
    expect(iSt, "la tolerance ne decide plus du statut Ist").toBeGreaterThan(0);
    const ligneSt = APP.slice(APP.lastIndexOf("\n", iSt) + 1, APP.indexOf("\n", iSt));
    expect(ligneSt).toMatch(/\bconst st=/);
    expect(ligneSt, "la tolerance ne rend plus ok/offen pour une mesure neuve")
      .toContain('Math.abs(istN-e.net)<=tol?"ok":"offen"');
  });

  it("l ecart de deux heures reste au-dessus de la tolerance par defaut (15) quel que soit le palier franchi", () => {
    expect(IST_ECART_MIN).toBe(120);
    for (let debut = 6 * 60; debut <= 8 * 60; debut += 30) {
      for (let duree = 120; duree <= 11 * 60; duree += 7) {
        const hm = (t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
        const fin = debut + duree;
        if (fin + IST_ECART_MIN > 23 * 60 + 59) continue;
        const d = netMinutes(hm(debut), hm(fin + IST_ECART_MIN)) - netMinutes(hm(debut), hm(fin));
        expect(d, `${hm(debut)}-${hm(fin)}`).toBeGreaterThan(15);
      }
    }
  });

  it("la forme de la ligne dans l app : « ok » porte un span en graisse 800, « offen » le texte nu « wird geprüft »", () => {
    expect(APP).toMatch(/rec\.st==="ok"\?<span style=\{\{color:C\.green,fontWeight:800\}\}>\{tt\("bestätigt"\)\}<\/span>:rec\.st==="abgelehnt"\?<span style=\{\{color:C\.red\}\}>\{tt\("abgelehnt"\)\}<\/span>:tt\("wird geprüft"\)/);
    expect(SRC).toMatch(/String\(sp\.style\.fontWeight\) === "800" \? "bestaetigt" : "abgelehnt"/);
  });

  it("le PASS exige `status === \"offen\"`, la pastille ambre seule ne suffit plus ; le rejeu aussi", () => {
    const pruefung = istOffen.indexOf('if (status !== "offen") {');
    const pass = istOffen.lastIndexOf('return { statut: "PASS"');
    expect(pruefung).toBeGreaterThan(0);
    expect(pass).toBeGreaterThan(pruefung);
    expect(istOffen).toMatch(/if \(start\.lu\.ist\.status !== "offen"\) \{/);
    expect(istOffen).toContain("plusMinuten(plan[2], IST_ECART_MIN)");
    expect(istOffen).not.toContain("plusMinuten(plan[2], 45)");
  });
});

describe("point 9 · lnb-3 : le registre compose et relu AVANT televersement ; le Leistungszeitraum borne aux boxes du lot", async () => {
  const lnb = await import("../../scripts/v10/schirm/proben/be/lnb-3.mjs");
  const XLSX = await import("xlsx");
  const { writeFileSync, mkdtempSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const SRC = LOT("lnb-3.mjs");
  const APP = lies("src", "legacy", "App.jsx");

  const datei = (zeilen) => {
    const dir = mkdtempSync(join(tmpdir(), "be310-"));
    const aoa = [["Nummer", "Objekt", "Baustelle", "Kunde", "Netto", "Brutto", "Eingegangenes Brutto", "Status", "Leistungszeitraum", "Datum", "Fälligkeit", "Jahr", "Offen"]];
    for (const r of zeilen) aoa.push([r.nr, r.anr || "", r.baustelle || "", "", r.netto ?? null, null, null, "offen", "", "", "", 2026, null]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(aoa), "Rechnungsausgang");
    const pfad = join(dir, "r.xlsx");
    writeFileSync(pfad, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
    return { pfad, weg: () => rmSync(dir, { recursive: true, force: true }) };
  };

  it("un registre entier se relit entier par parseRegister de l app", async () => {
    const zeilen = [{ nr: "RE-1", baustelle: "VT2609-B01", netto: 100 }, { nr: "RE-2", baustelle: "VT2609-B02", netto: 50 }, { nr: "BE-LNB-RE1", baustelle: "BE-EL2 LNB-Rechnung", netto: 1 }];
    const d = datei(zeilen);
    try { expect(await lnb.registerDateiPruefen(d.pfad, zeilen)).toEqual({ ok: true, gelesen: 3, erwartet: 3, fehlen: [] }); } finally { d.weg(); }
  });

  it("le cas du 25/26.09 : des lignes sans numero, ou sans netto ni Baustelle, disparaissent : le fichier est REFUSE", async () => {
    const zeilen = [{ nr: "", baustelle: "VT2609-B01", netto: 100 }, { nr: "RE-9", baustelle: "", netto: 0 }, { nr: "BE-LNB-RE1", baustelle: "BE-EL2 LNB-Rechnung", netto: 1 }];
    const d = datei(zeilen);
    try {
      const p = await lnb.registerDateiPruefen(d.pfad, zeilen);
      expect(p.ok).toBe(false);
      expect(p.gelesen).toBe(1);
      expect(p.fehlen).toEqual(["(sans numero)", "RE-9"]);
    } finally { d.weg(); }
  });

  it("les trois verrous precedent le televersement : compte affiche, numeros presents, fichier relu", () => {
    const f = SRC.slice(SRC.indexOf("async function lnbRegisterSichern("), SRC.indexOf("/** LES QUATRE GESTES DE lnb-rechnung-manuel-zeitraum-anr"));
    const upload = f.indexOf("await feld.uploadFile(pfad);");
    for (const verrou of ["anzeige.zahl !== alt.anzahl", "if (alt.ohne_nr) {", "probe = await registerDateiPruefen(pfad, neu)", "if (!probe.ok) {"]) {
      const i = f.indexOf(verrou);
      expect(i, verrou).toBeGreaterThan(0);
      expect(i, verrou).toBeLessThan(upload);
    }
    // le compte affiche est celui que l ecran ecrit (phrase non traduite)
    expect(APP).toContain("Zeilen geladen`");
    expect(SRC).toMatch(/sub\.match\(\/\(\\d\+\)\\s\+Zeilen geladen\/\)/);
  });

  it("une pastille de Kasten est du lot seulement pour la famille lnb ou le Kasten de la piece d essai", () => {
    expect(lnb.tbKastenDesLots("🛠 BE-EL2 LNB-Akzeptieren 2026-10-07 · 1 Tage", "BE-EL2 Probekasten 2026-10-08")).toBe(true);
    expect(lnb.tbKastenDesLots("🛠 BE-EL2 Probekasten 2026-10-08 · 1 Tage", "BE-EL2 Probekasten 2026-10-08")).toBe(true);
    expect(lnb.tbKastenDesLots("🛠 VT2609-B01 Frankfurt · 3 Tage", "BE-EL2 Probekasten 2026-10-08")).toBe(false);
    expect(lnb.tbKastenDesLots("🛠 BE-EL2 Zielkasten 2026-10-08 · 1 Tage", "BE-EL2 Probekasten 2026-10-08")).toBe(false);
    expect(lnb.tbKastenTitel("🛠 BE-EL2 LNB-Rechnung 2026-10-07 · 2 Tage")).toBe("BE-EL2 LNB-Rechnung 2026-10-07");
  });

  it("les periodes s essaient des plus courtes aux plus longues ; la semaine entiere vient en dernier", () => {
    const p = lnb.zeitraumPaare(["0", "1", "2", "3", "4", "5", "6"]);
    expect(p.slice(0, 7)).toEqual([["0", "0"], ["1", "1"], ["2", "2"], ["3", "3"], ["4", "4"], ["5", "5"], ["6", "6"]]);
    expect(p[p.length - 1]).toEqual(["0", "6"]);
    expect(p).toHaveLength(28);
  });

  it("le mode Leistungszeitraum du Tankbeleg passe par tbZeitraumWaehlen et revérifie les pastilles avant de cliquer", () => {
    const t = anker(SRC, "lnb-tankbeleg");
    const wahl = t.indexOf("const zr = await tbZeitraumWaehlen(page, neu.baustelle);");
    const garde = t.indexOf("every((c) => tbKastenDesLots(c, neu.baustelle))");
    const klick = t.indexOf('was: "mode « Leistungszeitraum » de la fiche de Zuordnung"');
    expect(wahl).toBeGreaterThan(0);
    expect(garde).toBeGreaterThan(wahl);
    expect(klick).toBeGreaterThan(garde);
  });
});

describe("point 10 · mitarbeiter-erstlogin sous master par le mode demo local (UMSPIELER)", async () => {
  const m5 = await import("../../scripts/v10/schirm/proben/be/mitarbeiter-5.mjs");
  const { UMSPIELER, umspielerAnker } = await import("../../scripts/v10/kampagne/be-lauf.mjs");
  const SRC = LOT("mitarbeiter-5.mjs");
  const APP = lies("src", "legacy", "App.jsx");
  const demo = SRC.slice(SRC.indexOf("async function erstloginDemo("), SRC.indexOf("/** Attend qu'un sélecteur soit là"));

  it("la chaine existe dans l app telle que la recette la vise", () => {
    expect(APP).toMatch(/<Sec n="🎭" t="DEMO-MODUS"/);
    expect(APP).toContain('sessionStorage.setItem("josan_demo","1")');
    expect(APP).toMatch(/if\(v==="new"\)\{[^}]*setupOk:false/);
    expect(APP).toContain('<span className="drp-ic">🆕</span>{tt("Neuer Mitarbeiter (Einrichtung)")}');
    expect(APP).toContain('<button className="demo-exit" onClick={()=>setDemoMode(false)}');
    expect(APP).toMatch(/className=\{"drp-item"\+\(value==="m:"\+m\.name\?" on":""\)\}/);
  });

  it("le profil du lauf se lit dans --profil ; seule la valeur master ouvre la branche demo", () => {
    expect(m5.profilDiesesLaufs(["node", "schirm.mjs", "--profil", "C:\\Users\\x\\JosanV10\\profil-vt2609-master"])).toBe("master");
    expect(m5.profilDiesesLaufs(["node", "schirm.mjs", "--profil", "/x/profil-vt2609-m14/"])).toBe("m14");
    expect(m5.profilDiesesLaufs(["node", "schirm.mjs"])).toBeNull();
    expect(SRC).toContain('if (!armiert && profilDiesesLaufs() === "master") return erstloginDemo(page, o);');
  });

  it("le rejeu UMSPIELER la joue sous master, et le lauf principal du mitarbeiter la laisse", () => {
    expect(UMSPIELER.mitarbeiter.some((u) => u.spieler === "master" && u.anker.includes("mitarbeiter-erstlogin") && !u.hauptlauf)).toBe(true);
    expect(umspielerAnker("mitarbeiter").has("mitarbeiter-erstlogin")).toBe(true);
  });

  it("le PASS ne sort que par la sortie relue (barre partie, josan_demo efface, fiche de campagne relue)", () => {
    expect(demo.match(/statut: "PASS"/g)).toBeNull();
    expect(demo).toContain('return mitAusgang("PASS", null);');
    expect(demo).toMatch(/const ok = !!\(r\.ok && lage && !lage\.leiste && lage\.josan_demo === null && welt\.includes\(kampagne\)\);/);
    expect(demo).toMatch(/statut: statut === "PASS" \? "FAIL" : statut/);
    // « ne revient pas » se mesure en revenant sur le Mitarbeiter, jamais par un rechargement
    expect(demo).toContain('demoRolleWaehlen(page, "ma", maName0)');
    expect(demo).not.toMatch(/page\.reload\(/);
  });
});

describe("point 11 · BE-SEMOIRE.json : la paire kraftstoff-tankbeleg-pruefen vers lnb-tankbeleg, inscrite et hors service", () => {
  const TABLE = JSON.parse(lies("docs", "AUTOPILOT", "VT2609", "BE-SEMOIRE.json"));
  const REPO = lies("src", "modules", "kraftstoff", "repository.js");
  const e = TABLE.semoire.find((x) => x.semoir === "kraftstoff:kraftstoff-tankbeleg-pruefen");

  it("la paire existe, nomme lnb-tankbeleg, et n agit pas (« à confirmer », aktiv false), avec son motif", () => {
    expect(e).toBeTruthy();
    expect(e.verbraucher).toEqual(["lnb:lnb-tankbeleg"]);
    expect(e.statut).toBe("à confirmer");
    expect(e.aktiv).toBe(false);
    expect(e.achtung.length).toBeGreaterThan(20);
  });

  it("le motif tient au code : sans schichtId, belegAutoZuordnen ne propose rien (les semences sont des Besonderheiten)", () => {
    expect(REPO).toMatch(/if \(teile\.length < 2\) return null;\s*\/\/ Besondere Fahrt : aucun chantier/);
    expect(LOT("_ks-beleg.mjs")).toMatch(/exige `a\.schichtId` : les semences sont des Besonderheiten a zero/);
  });
});
