// ============================================================
//  M1.allumage (13.11.2026, LOT 2, ordre M1 12:39Z) — BANC NAVIGATEUR DE LA CLÉ 315 :
//  read_from["dokumente:ma_beteiligt_schluessel"] = "ein" (serveur seul : dokumente_ma_koepfe_lesen juge les têtes par la
//  colonne beteiligt ; migrations 432390 + 432400 posées par le monde). La fiche dit « octet pour octet égale à AUS ».
//  Le banc joue le compte MA (390 px) sur Heute et Profil (MeineUnterschriften) sous AUS puis EIN (315 seule) et exige :
//  écran ouvert, même texte rendu, 0 sortie, 0 erreur console neuve, aucun bouton natif / texte collé / focus invisible neuf.
//  DONNÉES INVENTÉES. À jouer sous le lanceur-piège (blanche.mjs / filtre-transitif.mjs), tête du 37 (b003a4f881).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "rendu-315-dist");
const BILDER = path.join(TMP, "rendu-315-bilder");
const SKRIPT = path.join("src", "__tests__", "allumage-37-rendu", "rendu-37.mjs");
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--nur315", ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); }, 3600000);
afterAll(() => { try { fs.writeFileSync(path.join(TMP, "rendu-315-ergebnis.json"), JSON.stringify({ aus, ein }, null, 1)); } catch { /* rapport seul */ } });

const neu = (e = [], a = []) => e.filter((x) => !a.includes(x));
const finde = (r, nr) => (r.schirme || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };

describe("315 : le monde porte la clé seule", () => {
  it("EIN : dokumente:ma_beteiligt_schluessel = ein ; AUS : absente", () => {
    expect(ein.schluessel315).toBe("ein");
    expect(aus.schluessel315).toBeNull();
  });
});

describe("315 : rendu MA (390 px) identique sous EIN et AUS", () => {
  for (const nr of ["315-ma-heute", "315-ma-profil"]) {
    it(`${nr} : ouvert, même texte, 0 sortie, rien de neuf (natif, collé, focus, console)`, () => {
      const e = finde(ein, nr); const a = finde(aus, nr);
      expect(e.fehler, `EIN ${nr}`).toBeUndefined();
      expect(a.fehler, `AUS ${nr}`).toBeUndefined();
      expect(e.navigiert, `onglet de ${nr}`).toBe(true);
      expect(e.wurzel, `racine de ${nr}`).toBe(true);
      expect(a.wurzel, `racine AUS de ${nr}`).toBe(true);
      expect(e.text, `texte de ${nr}`).toBe(a.text);
      expect(e.fremd, "requêtes sortantes").toEqual([]);
      expect(neu(e.konsole, a.konsole), "erreurs console neuves sous EIN").toEqual([]);
      expect(neu(e.mass.kahl, a.mass && a.mass.kahl), "boutons natifs gris neufs").toEqual([]);
      expect(neu(e.mass.kleber, a.mass && a.mass.kleber), "textes collés au bord neufs").toEqual([]);
      expect(neu(e.fokus, a.fokus), "focus invisible neuf").toEqual([]);
    });
  }
  it("anmeldung : 0 sortie sous EIN", () => {
    for (const [r, s] of Object.entries(ein.anmeldung || {})) expect(s.fremd, `anmeldung ${r}`).toEqual([]);
  });
});
