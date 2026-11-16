// ============================================================
//  V5.f (16.11.2026, DIAG, R9) — CÔTÉ CLIENT, carte ENTIÈRE (V4 → V5).
//  La classification des 135 clés lues par le client seul (envoi / écriture /
//  lecture, ce qui part sous APRÈS) est dans travail/M6.diag/V5f-ENVOIS-ECRITURES.md.
//  Ce banc épingle ce qui se PROUVE en exécutant :
//  ① chaque clé V5 est EIN sous APRÈS par sa porte (schalterAn pour « an »,
//     readFromKarte()[k] === "ein" pour « ein ») et AUS sous AVANT ;
//     aucun fichier de src/ ne compare une clé V5 à l'AUTRE valeur.
//  ② DÉFAUT DE LECTEUR (pas de carte) : App.jsx lit 2 clés par
//     `kastenKarte(CLÉ) === "an"` ; kastenKarte = readFromKarte, qui IGNORE son
//     argument et rend la carte entière : la comparaison est TOUJOURS fausse.
//     ma:heute_karte et ma:startpunkt_meldung restent donc éteintes sous APRÈS.
//  ③ ma:startpunkt_meldung : son code d'envoi (P60 a, startpunktGeaendertNotif)
//     n'existe au gel QUE dans MaProfil, écran mort (MQ_PROFIL=true) ; le profil
//     vivant (ProfilMaquette) ne l'appelle pas. Sous APRÈS : AUCUNE cloche ne part.
//  ④ stammdaten:start_suche : son lecteur n'a aucun appelant (clé sans effet).
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { execSync } from "node:child_process";
import { DA, KARTEN, clientKarte, V5_KLEFS, MD5 } from "./_karte.js";
import { schalterAn, readFromKarte } from "../../data/backendFlag.js";

const WARUM = "V5F_KARTEN absent (dossier des cartes cibles V4/V5) : banc sauté, aucun vert inventé";
afterAll(() => clientKarte(null));
const APP = fs.readFileSync("src/legacy/App.jsx", "utf8");
const an = (k) => (KARTEN.APRES[k] === "ein" ? readFromKarte()[k] === "ein" : schalterAn(k));

describe.skipIf(!DA)(`V5.f · client, carte ENTIÈRE (${DA ? `V4 ${MD5.V4} → V5 ${MD5.V5}` : WARUM})`, () => {
  it("les cartes sont celles du FEU : V4 6ec8b969c1db, V5 eed6182cfd61, 165 clés", () => {
    expect(MD5).toEqual({ V4: "6ec8b969c1db", V5: "eed6182cfd61" });
    expect(V5_KLEFS).toHaveLength(165);
  });

  it("① chaque clé : AUS sous AVANT, EIN sous APRÈS, par la porte de sa valeur", () => {
    clientKarte(KARTEN.AVANT); expect(V5_KLEFS.filter(an)).toEqual([]);
    clientKarte(KARTEN.APRES); expect(V5_KLEFS.filter((k) => !an(k))).toEqual([]);
  });

  it("① aucun fichier de src/ ne compare une clé V5 (écrite en clair) à l'AUTRE valeur", () => {
    const dateien = execSync("git grep -l -F -f - -- src ':!src/__tests__' ':!**/__tests__/**'", { input: V5_KLEFS.join("\n"), encoding: "utf8" }).trim().split("\n");
    const falsch = [];
    for (const f of dateien) {
      const t = fs.readFileSync(f, "utf8");
      for (const k of V5_KLEFS) {
        const anders = KARTEN.APRES[k] === "an" ? "ein" : "an";
        const e = k.replace(/[.]/g, "\\.");
        if (new RegExp(`["'\`]${e}["'\`]\\s*\\]?\\s*\\)?\\s*[!=]==?\\s*["']${anders}["']`).test(t)) falsch.push(`${f} : ${k} comparée à « ${anders} »`);
      }
    }
    expect(dateien.length).toBeGreaterThan(50);
    expect(falsch).toEqual([]);
  });

  it("② kastenKarte(CLÉ) === \"an\" est toujours faux : ma:heute_karte et ma:startpunkt_meldung restent éteintes sous APRÈS", () => {
    expect(APP).toMatch(/import \{[^}]*readFromKarte as kastenKarte[^}]*\} from "\.\.\/data\/backendFlag\.js"/);
    const stellen = [...APP.matchAll(/kastenKarte\(([A-Z_]+)\)\s*===\s*"an"/g)].map((m) => m[1]).sort();
    expect(stellen).toEqual(["HEUTE_KARTE_SCHALTER", "STARTPUNKT_SCHALTER"]);
    clientKarte(KARTEN.APRES);
    for (const k of ["ma:heute_karte", "ma:startpunkt_meldung"]) {
      expect(schalterAn(k), k).toBe(true);                 // la carte dit « an »…
      expect(readFromKarte(k) === "an", k).toBe(false);    // … mais la lecture d'App.jsx rend la carte entière
      expect(typeof readFromKarte(k)).toBe("object");
    }
  });

  it("③ ma:startpunkt_meldung : l'envoi n'existe que dans MaProfil (écran mort) ; ProfilMaquette ne l'appelle pas", () => {
    expect(APP).toMatch(/const MQ_PROFIL=true;/);
    const i = APP.indexOf("startpunktGeaendertNotif({"), von = APP.indexOf("function MaProfil("), bis = APP.indexOf("\nfunction ", von + 10);
    expect(i).toBeGreaterThan(von); expect(i).toBeLessThan(bis);
    expect(APP.indexOf("startpunktGeaendertNotif({", i + 1)).toBe(-1);
    expect(fs.readFileSync("src/modules/ma-profil/ProfilMaquette.jsx", "utf8")).not.toMatch(/startpunktGeaendertNotif|STARTPUNKT_SCHALTER|startpunkt_meldung/);
  });

  it("④ stammdaten:start_suche : stammdatenStartSucheAn n'a aucun appelant", () => {
    const l = execSync("git grep -n 'stammdatenStartSucheAn' -- src ':!src/__tests__' ':!**/__tests__/**'", { encoding: "utf8" }).trim().split("\n");
    expect(l).toHaveLength(1);
    expect(l[0]).toMatch(/stammZiel\.js:\d+:export function stammdatenStartSucheAn/);
  });
});
