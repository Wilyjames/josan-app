// ============================================================
//  M1.allumage (13.11.2026, ordre M1 12:24Z) — BANC NAVIGATEUR : josan.lernen, le chemin « 3× Nein → Weniger davon →
//  Rückgängig », que le banc vorwarnen + E9 n'avait pas mis à l'épreuve. À JOUER SEUL (fichier à part).
//  Même pilote (vorwarnung-rendu.mjs --lernen) : build de prod local, monde PGlite (migration 20261112420500 posée), double
//  PostgREST, 0 réseau hors 127.0.0.1, téléphone 390×844, compte chefin, 17 clés EIN dont josan.lernen = "ein".
//  Les 3 « Nein » passent par josan_rueckmeldung_setzen sous le JWT de chefin (la fonction même que le bouton « Nein »
//  appelle via lernenMerken) : 3 questions distinctes, une famille = la 1re puce d'exemple de l'écran.
//  Captures : $BANK_TMP/vorwarnung-bilder/lernen-390-lernen-weniger.png, lernen-390-nach-rueckgaengig.png.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "lernen-dist");   // nav37 vfqc : un dist PAR banc (4 bancs construisaient le même dossier en parallèle)
const BILDER = path.join(TMP, "vorwarnung-bilder");
const SKRIPT = path.join("src", "__tests__", "rendu-vorwarnung", "vorwarnung-rendu.mjs");
let r;
beforeAll(() => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--lernen", "--neu-bauen"],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
  r = JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
}, 1200000);
afterAll(() => { try { fs.writeFileSync(path.join(TMP, "lernen-ergebnis.json"), JSON.stringify(r, null, 1)); } catch { /* rapport seul */ } });

const nein = (stand, fam) => { const z = Array.isArray(stand) ? stand.find((x) => x && x.familie === fam) : null; return z ? Number(z.nein) : 0; };

describe("josan.lernen = ein · 3× Nein → « Weniger davon » → Rückgängig (chefin, 390×844)", () => {
  it("le monde : josan.lernen EIN, l'Assistent s'ouvre, une famille d'exemple est identifiée, 0 sortie", () => {
    expect(r.fehler).toBeUndefined();
    expect(r.schluessel).toBe(17);
    expect(r.assistent).toBe(true);
    expect(r.familie, "aucune puce d'exemple ne correspond à une famille de FRAGEN").toBeTruthy();
    expect(r.fremd).toEqual([]);
  });
  it("3 « Nein » acceptés par le serveur ; le stand du compte compte 3 pour la famille", () => {
    expect(r.setzen).toEqual([true, true, true]);
    expect(nein(r.standNachNein, r.familie)).toBe(3);
  });
  it("à la réouverture : « Weniger davon, weil du 3× Nein gesagt hast » nomme la famille, avec un « Rückgängig »", () => {
    expect(r.wenigerDa).toBe(true);
    expect(r.weniger.text).toMatch(/Weniger davon, weil du 3× Nein gesagt hast/);
    expect(r.weniger.familien).toContain(r.familie);
    expect(r.weniger.knoepfe).toBeGreaterThanOrEqual(1);
  });
  it("la famille refusée passe en fin des exemples ; rien n'est retiré", () => {
    expect([...r.beispieleNachNein].sort()).toEqual([...r.beispieleVorher].sort());
    expect(r.beispieleNachNein[r.beispieleNachNein.length - 1]).toBe(r.familieBeispiel);
  });
  it("l'indice est propre : aucun bouton natif, aucun texte collé, focus visible", () => {
    const m = r.karten["lernen-weniger"];
    expect(m && m.da).toBe(true);
    expect(m.nativ).toEqual([]);
    expect(m.kleber).toEqual([]);
    expect(m.fokus.filter((f) => !f.sichtbar)).toEqual([]);
  });
  it("« Rückgängig » efface l'indice à l'écran et remet le compte serveur à zéro", () => {
    expect(r.rueckgaengig).toBe(true);
    expect(r.wenigerWeg).toBe(true);
    expect(nein(r.standNachRueck, r.familie)).toBe(0);
  });
  it("aucune erreur console", () => { expect(r.konsole).toEqual([]); });
});
