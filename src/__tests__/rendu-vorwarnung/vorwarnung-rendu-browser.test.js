// ============================================================
//  M1.allumage (13.11.2026, ordre M1 ~10:25Z) — BANC NAVIGATEUR : la carte « Josan warnt vor » (hotfix 1f28c6c796)
//  au téléphone (390×844), profil chefin, semaine courante avec cinq personnes en infraction ArbZG (> 10 h).
//  Chromium + build de prod local + monde PGlite ; aucun réseau hors 127.0.0.1. DONNÉES INVENTÉES.
//  À jouer sous le lanceur-piège, dans un arbre qui porte la garde (règle « Bancs navigateur »), sur 1f28c6c796.
//  Captures : $BANK_TMP/vorwarnung-bilder (ein-390-karte.png = la capture pour le propriétaire). JSON : $BANK_TMP/vorwarnung-ergebnis.json.
//  EIN = read_from["josan.vorwarnen"] = "ein" (josanSchalter.js:36 compare === "ein" ; « an » laisse la carte éteinte).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "vorwarnung-dist");
const BILDER = path.join(TMP, "vorwarnung-bilder");
const SKRIPT = path.join("src", "__tests__", "rendu-vorwarnung", "vorwarnung-rendu.mjs");
const NAMEN = ["Anna Muster", "Bert Muster", "Cem Muster", "Dora Muster", "Emil Muster"];
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); }, 1800000);
afterAll(() => { try { fs.writeFileSync(path.join(TMP, "vorwarnung-ergebnis.json"), JSON.stringify({ aus, ein }, null, 1)); } catch { /* rapport seul */ } });

describe("le monde : semaine courante avec cinq personnes à 13 h, Lage ouverte en chefin", () => {
  it("la semaine est écrite dans les tables, la Lage s'ouvre, 0 sortie, sous AUS et sous EIN", () => {
    for (const r of [aus, ein]) {
      expect(r.fehler).toBeUndefined();
      expect(r.tabelle && r.tabelle.ok, JSON.stringify(r.tabelle)).toBe(true);
      expect(r.navigiert).toBe(true);
      expect(r.lage).toBe(true);
      expect(r.fremd).toEqual([]);
    }
    expect(aus.readFrom).toBeNull();
    expect(ein.readFrom).toBe("ein");
  });
});

describe("AUS (état de prod depuis 10:20Z) : la carte est absente", () => {
  it("aucun [data-anker=lage.josan-vorwarnung]", () => { expect(aus.karte.da).toBe(false); });
});

describe("EIN (read_from[\"josan.vorwarnen\"] = \"ein\"), téléphone 390×844", () => {
  it("une seule phrase ArbZG, un seul groupe ArbZG, un seul « Öffnen » pour lui", () => {
    expect(ein.karte.da).toBe(true);
    expect(ein.karte.satzArbzg).toBe(1);
    expect(ein.karte.gruppenArbzg).toBe(1);
    expect(ein.karte.oeffnenArbzg).toBe(1);
  });
  it("3 lignes visibles, les autres repliées sous « Alle anzeigen » ; les cinq personnes inventées sont là", () => {
    expect(ein.karte.zeilenSichtbar).toBe(3);
    expect(ein.karte.zeilenAlle).toBeGreaterThanOrEqual(5);
    expect(ein.karte.mehrDa).toBe(true);
    expect(ein.karte.mehrText.trim()).toBe("Alle anzeigen");
    expect(ein.karte.mehrOffen).toBe(false);
    const namen = ein.karte.namen.join(" | ");
    for (const n of NAMEN) expect(namen).toContain(n);
    expect(ein.nachAufklappen).toBe(ein.karte.zeilenAlle);
  });
  it("polster ≥ 16 px : aucun texte ni bouton à moins de 16 px du bord intérieur de la carte", () => {
    expect(ein.karte.nah, "textes trop près du bord").toEqual([]);
    expect(ein.karte.polsterL).toBeGreaterThanOrEqual(16);
    expect(ein.karte.polsterR).toBeGreaterThanOrEqual(16);
  });
  it("boutons de la maison : aucun bouton natif (fond ≠ ButtonFace, pas de bord outset)", () => {
    expect(ein.karte.knoepfe.length).toBeGreaterThan(0);
    expect(ein.karte.knoepfe.filter((b) => b.nativ)).toEqual([]);
  });
  it("focus clavier visible sur chaque bouton et sur « Alle anzeigen »", () => {
    expect(ein.fokus.length).toBeGreaterThan(0);
    expect(ein.fokus.filter((f) => !f.sichtbar)).toEqual([]);
  });
  it("pas de défilement horizontal ; aucune erreur console neuve par rapport à AUS", () => {
    expect(ein.karte.queren).toBeLessThanOrEqual(1);
    expect(ein.konsole.filter((x) => !aus.konsole.includes(x))).toEqual([]);
  });
});
