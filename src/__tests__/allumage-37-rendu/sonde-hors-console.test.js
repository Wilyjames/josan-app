// ============================================================
//  A8 (lot anciens-39, M2.a2-droits, 14.11.2026) — le 403 « neuf sous EIN » de fuhrpark:fahrzeug_notiz_eng
//  (visuel 38, nav37 : notiz-ma-anfrage et notiz-fuhrpark) venait du BANC, pas de l'app.
//  rendu-serveur.mjs fait lui-même, dans la page, la lecture directe de fahrzeuge.notiz (la SONDE) : sous EIN
//  le serveur la refuse (403, VOULU), et le navigateur écrit ce refus en console. Le banc retirait déjà les
//  appels REST de la sonde du jugement (nVorSonde), mais coupait la console APRÈS la sonde : le refus voulu
//  était jugé comme une « erreur console neuve » de l'écran.
//  Ce banc lit le TEXTE de rendu-serveur.mjs (aucun import, rien n'est lancé) et exige :
//   ① la console jugée de l'écran est coupée à un index pris AVANT la sonde (comme nVorSonde pour le REST) ;
//   ② la console de la sonde n'est pas perdue : elle est rendue à part (r.sondeKonsole) ;
//   ③ le REST garde sa règle (r.rest coupé à nVorSonde).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const TEXT = readFileSync(new URL("./rendu-serveur.mjs", import.meta.url), "utf8");
const iSonde = TEXT.indexOf("if (s.sonde");
const vor = TEXT.slice(0, iSonde);
const nach = TEXT.slice(iSonde);

describe("A8 · la sonde du banc de rendu ne compte pas dans la console de l'écran", () => {
  it("le banc a bien une sonde (repère)", () => {
    expect(iSonde).toBeGreaterThan(0);
  });

  it("① r.konsole = console de l'écran coupée à un index pris AVANT la sonde", () => {
    const m = /r\.konsole\s*=\s*sitz\.konsole\.slice\(\s*k0\s*,\s*(\w+)\s*\)/.exec(nach);
    expect(m, "r.konsole doit être sitz.konsole.slice(k0, <index d'avant la sonde>)").not.toBeNull();
    expect(vor, `const ${m && m[1]} = sitz.konsole.length avant « if (s.sonde »`).toMatch(new RegExp(`const\\s+${m && m[1]}\\s*=\\s*sitz\\.konsole\\.length`));
  });

  it("② la console de la sonde est rendue à part (r.sondeKonsole), rien n'est jeté", () => {
    expect(nach).toMatch(/r\.sondeKonsole\s*=\s*sitz\.konsole\.slice\(/);
  });

  it("③ le REST garde sa règle : r.rest coupé à nVorSonde", () => {
    expect(vor).toMatch(/const\s+nVorSonde\s*=\s*sitz\.rest_log\.length/);
    expect(nach).toMatch(/r\.rest\s*=\s*sitz\.rest_log\.slice\(\s*0\s*,\s*nVorSonde\s*\)/);
  });
});
