// ============================================================
//  M1.allumage (13.11.2026, LOT 2, ordre M1 12:52Z) — BANC NAVIGATEUR DE LA CLÉ 334 :
//  read_from["postfach:domaenen"] = "an" (client seul, T39 ; fiche m3/fiche-postfach-domaenen-37-1113 @21fe827a2e).
//  EIN monte, au Datencenter, un volet repliable « 📥 Postfach » avec un onglet par domaine que le profil ouvre déjà.
//  Classe A, personne ne perd rien. Base : b003/e40a (code du 37). 4 profils à 390 px : chefin, lohn, material, einsatzleiter.
//  Exige : écran ouvert, le volet présent sous EIN et absent sous AUS, 0 sortie, 0 erreur console neuve, aucun bouton natif /
//  texte collé / focus invisible neuf, rien ne déborde à 390 px. DONNÉES INVENTÉES. Lanceur-piège, p033 absent au list.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "rendu-334-dist");
const BILDER = path.join(TMP, "rendu-334-bilder");
const SKRIPT = path.join("src", "__tests__", "allumage-37-rendu", "rendu-37.mjs");
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--nur334", ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); }, 3600000);
afterAll(() => { try { fs.writeFileSync(path.join(TMP, "rendu-334-ergebnis.json"), JSON.stringify({ aus, ein }, null, 1)); } catch { /* rapport seul */ } });

const neu = (e = [], a = []) => e.filter((x) => !a.includes(x));
const finde = (r, nr) => (r.schirme || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const PROFILE = ["chefin", "lohn", "material", "einsatzleiter"];

describe("334 : le monde porte la clé seule", () => {
  it("EIN : postfach:domaenen = an ; AUS : absente", () => {
    expect(ein.schluessel334).toBe("an");
    expect(aus.schluessel334).toBeNull();
  });
});

describe("334 : rendu Datencenter (390 px), volet Postfach sous EIN, absent sous AUS", () => {
  for (const d of PROFILE) {
    const nr = "334-" + d;
    it(`${nr} : Datencenter ouvert ; volet présent EIN / absent AUS ; propre ; 0 sortie ; rien ne déborde`, () => {
      const e = finde(ein, nr); const a = finde(aus, nr);
      expect(e.fehler, `EIN ${nr}`).toBeUndefined();
      expect(a.fehler, `AUS ${nr}`).toBeUndefined();
      expect(e.navigiert, `menu de ${nr}`).toBe(true);
      expect(e.wurzel, `racine de ${nr}`).toBe(true);
      expect(e.zeichen, `volet Postfach sous EIN (${nr})`).toBeGreaterThan(0);
      expect(a.zeichen, `volet Postfach ABSENT sous AUS (${nr})`).toBe(0);
      expect(e.fremd, "requêtes sortantes").toEqual([]);
      expect(neu(e.konsole, a.konsole), "erreurs console neuves sous EIN").toEqual([]);
      expect(neu(e.mass.kahl, a.mass && a.mass.kahl), "boutons natifs gris neufs").toEqual([]);
      expect(neu(e.mass.kleber, a.mass && a.mass.kleber), "textes collés au bord neufs").toEqual([]);
      expect(neu(e.fokus, a.fokus), "focus invisible neuf").toEqual([]);
      if (e.zeichenMass) {
        expect(e.zeichenMass.kahl, `bouton natif dans le volet (${nr})`).toEqual([]);
        expect(e.zeichenMass.kleber, `texte collé dans le volet (${nr})`).toEqual([]);
      }
      expect(e.breite.scroll, `débordement horizontal à 390 px (${nr})`).toBeLessThanOrEqual(e.breite.sicht);
    });
  }
  it("relevé (non jugé) : domaines et sources muettes par profil sous EIN", () => {
    const par = Object.fromEntries(PROFILE.map((d) => { const e = finde(ein, "334-" + d); return [d, { domaenen: e.domaenen, stumm: e.stumm }]; }));
    console.log("334-DOMAENEN", JSON.stringify(par));
    expect(PROFILE.every((d) => Array.isArray((finde(ein, "334-" + d) || {}).domaenen))).toBe(true);
  });
  it("anmeldung : 0 sortie sous EIN", () => {
    for (const [r, s] of Object.entries(ein.anmeldung || {})) expect(s.fremd, `anmeldung ${r}`).toEqual([]);
  });
});
