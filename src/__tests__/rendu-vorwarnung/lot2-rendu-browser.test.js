// ============================================================
//  M1.allumage (13.11.2026, ordre M1 12:39Z, LOT 2) — BANC NAVIGATEUR des clés josan jamais jugées au rendu :
//  josan.woher, josan.handeln, josan.zustaendig, josan.deutsch_zuerst. Même pilote (vorwarnung-rendu.mjs --lot2 [--ein]),
//  base prod 5e92b454df : build de prod local, monde PGlite, double PostgREST, 0 réseau hors 127.0.0.1, téléphone 390×844.
//  AUS puis EIN (les 17 clés du pilote, valeurs exactes). On ne clique JAMAIS « Ja » : rien n'est exécuté.
//  Captures : $BANK_TMP/vorwarnung-bilder/lot2-ein-390-*.png. JSON : $BANK_TMP/lot2-ergebnis.json.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "lot2-dist");   // nav37 vfqc : un dist PAR banc (4 bancs construisaient le même dossier en parallèle)
const BILDER = path.join(TMP, "vorwarnung-bilder");
const SKRIPT = path.join("src", "__tests__", "rendu-vorwarnung", "vorwarnung-rendu.mjs");
const lauf = (args) => {
  const a = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--lot2", ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
  return JSON.parse(a.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); }, 2400000);
afterAll(() => { try { fs.writeFileSync(path.join(TMP, "lot2-ergebnis.json"), JSON.stringify({ aus, ein }, null, 1)); } catch { /* rapport seul */ } });

const sauber = (m, name) => {
  expect(m && m.da, `${name} : présent`).toBe(true);
  expect(m.sichtbar, `${name} : visible`).toBe(true);
  expect(m.nativ, `${name} : boutons natifs`).toEqual([]);
  expect(m.kleber, `${name} : textes collés au bord`).toEqual([]);
  expect(m.wiederholt, `${name} : même texte deux fois dans un même élément`).toEqual([]);
  expect(m.zuOft, `${name} : plus de 2 fois le même texte`).toEqual([]);
  expect(m.fokus.filter((f) => !f.sichtbar), `${name} : focus invisible`).toEqual([]);
};

describe("LOT 2 · le monde (AUS puis EIN), chefin et unterkunft, 390×844", () => {
  it("l'Assistent s'ouvre dans les deux passes ; 17 clés EIN posées ; 0 sortie ; aucune erreur console neuve sous EIN", () => {
    for (const r of [aus, ein]) { expect(r.fehler).toBeUndefined(); expect(r.assistent).toBe(true); expect(r.ukAssistent).toBe(true); expect(r.fremd).toEqual([]); }
    expect(aus.schluessel).toBe(0); expect(ein.schluessel).toBe(17);
    expect(ein.konsole.filter((x) => !aus.konsole.includes(x))).toEqual([]);
  });
});

describe("josan.woher = ein : la réponse chiffrée porte « Woher? »", () => {
  it("EIN : un exemple de l'écran donne [assistent.woher], propre ; AUS : aucun [assistent.woher] sur les mêmes exemples", () => {
    expect(ein.woher, JSON.stringify(ein.woherVersuche)).toBeGreaterThan(0);
    sauber(ein.karten.woher, "woher");
    expect(aus.woher).toBe(0);
  });
});

describe("josan.handeln = ein : brouillon et contrôles AVANT le oui", () => {
  it("EIN : l'ordre tapé donne [assistent.befehl.entwurf], propre ; AUS : aucun brouillon", () => {
    expect(ein.handelnGetippt).toBe(true);
    expect(ein.befehlEntwurf).toBeGreaterThan(0);
    sauber(ein.karten["befehl-entwurf"], "befehl-entwurf");
    expect(aus.befehlEntwurf).toBe(0);
  });
});

describe("josan.zustaendig = ein : le relais dit qui répond (ou « niemand zuständig »)", () => {
  it("EIN : unterkunft, question du plan refusée → relais avec zuständig, propre ; AUS : relais sans zuständig", () => {
    expect(ein.zustaendigGetippt).toBe(true);
    expect(ein.relais).toBeGreaterThan(0);
    expect(ein.zustaendig).toBeGreaterThan(0);
    sauber(ein.karten.relais, "relais");
    expect(aus.zustaendig).toBe(0);
  });
});

describe("josan.deutsch_zuerst = ein : la réponse du manuel se rend proprement (différence de source relevée, non jugée)", () => {
  it("EIN : la question du manuel est posée et l'Assistent reste propre", () => {
    expect(ein.handbuchGetippt).toBe(true);
    sauber(ein.karten["assistent-nach"], "assistent après les questions");
  });
});

// M1 12:41Z (PRIORITÉ 1) : les 4 clés sont DÉJÀ à "ein" en prod. Même parcours sur les 3 profils, 390 px.
describe("LOT 2 · 3 profils (chefin, einsatzleiter, unterkunft), 390×844, sous EIN", () => {
  for (const drole of ["chefin", "einsatzleiter", "unterkunft"]) {
    it(`${drole} : l'Assistent s'ouvre, les questions passent, tout est propre, rien ne déborde`, () => {
      const p = (ein.profile || {})[drole] || {};
      expect(p.assistent, `Assistent de ${drole}`).toBe(true);
      expect((p.fragen || []).filter((f) => !f.ok), `questions non posées (${drole})`).toEqual([]);
      sauber(p.karte, `Assistent de ${drole}`);
      expect(p.breite.scroll, `débordement horizontal (${drole})`).toBeLessThanOrEqual(p.breite.sicht);
      if (p.woher) sauber(p.karte_woher, `woher (${drole})`);
      if (p.befehlEntwurf) sauber(p["karte_befehl-entwurf"], `befehl-entwurf (${drole})`);
      if (p.relais) sauber(p.karte_relais, `relais (${drole})`);
    });
  }
  it("relevé (non jugé) : ce que chaque profil reçoit sous EIN et sous AUS", () => {
    const z = (r) => Object.fromEntries(Object.entries(r.profile || {}).map(([d, p]) => [d, { woher: p.woher, befehl: p.befehlEntwurf, relais: p.relais, zustaendig: p.zustaendig }]));
    console.log("LOT2-PROFILE", JSON.stringify({ ein: z(ein), aus: z(aus) }));
    expect(Object.keys(ein.profile || {}).length).toBe(3);
  });
});
