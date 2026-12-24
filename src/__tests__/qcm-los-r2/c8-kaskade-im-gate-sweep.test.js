// ============================================================
//  FEHLER 43 · Befund 2 (K3-PRÜFER-XY #36 6534360826) — die gefährlichste Tür
//  des Hauses darf im Kehrbericht nicht blind werden.
//
//  BANC DE SOURCE (il lit le dépôt, il n'ouvre aucun écran).
//
//  C8 avait écrit `export const KASKADE_RECHT = "…"; export function
//  darfKaskade(drole) {` sur UNE ligne et demandé `hatRecht(KASKADE_RECHT, …)`.
//  Le balayage ne lit une fonction qu'en TÊTE de ligne (`hilfsFunktionen`,
//  `rechtePrueferVon`) : `darfKaskade` sortait de la carte des prédicats, et
//  `verwaisteBaustellendatenBereinigen` tombait en WRONG ACTOR W1 alors que
//  la garde est là (:2453). La règle de la maison pour le balayage : le droit
//  en LITTÉRAL (même classe que FEHLER 30, `torWache("erloes_zuordnung")`).
//
//  ROT AUF ef032e588 : ①, ② et ③ tombent. GRÜN nach dem Delta.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { nacktAlle } from "../../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";
import { balayen, hilfsFunktionen, rechtePrueferVon, RACINE } from "../../../scripts/v10/gardes/gate-sweep.mjs";
import { KASKADE_RECHT } from "../../lib/baustelleCascade.js";

const DATEI = "src/lib/baustelleCascade.js";
const zeilen = readFileSync(join(RACINE, DATEI), "utf8").split("\n");
const TUER = "baustelleCascade.verwaisteBaustellendatenBereinigen";

describe("FEHLER 43 · darfKaskade bleibt für den Gate-Sweep sichtbar", () => {
  it("① darfKaskade steht in der Karte der Hilfsfunktionen und der Rechte-Prüfer", () => {
    expect(hilfsFunktionen(zeilen, nacktAlle(zeilen)).has("darfKaskade")).toBe(true);
    const karte = rechtePrueferVon();
    expect(karte && karte.test("darfKaskade(drole)")).toBe(true);
  });
  it("② die Prüfung nennt das Recht als Literal, und es ist dasselbe wie KASKADE_RECHT", () => {
    const kopf = zeilen.findIndex((z) => /^export function darfKaskade\s*\(/.test(z));
    expect(kopf, "en-tête de darfKaskade en tête de ligne").toBeGreaterThanOrEqual(0);
    const koerper = zeilen.slice(kopf, kopf + 7).join("\n");
    const m = /hatRecht\(\s*"([^"]+)"\s*,\s*drole\s*\)/.exec(koerper);
    expect(m, "hatRecht avec un littéral").toBeTruthy();
    expect(m[1]).toBe(KASKADE_RECHT);
  });
  it("③ WRONG ACTOR und LIVE RIGHT REMOVED sind grün, auf darfKaskade(drole)", () => {
    const t = balayen().find((x) => x.porte === TUER);
    expect(t, TUER).toBeTruthy();
    for (const k of ["WRONG ACTOR", "LIVE RIGHT REMOVED"]) {
      expect(t.kontrollen[k].stand, k).toBe("gruen");
      expect(t.kontrollen[k].beleg, k).toMatch(/darfKaskade\(drole\)/);
    }
  }, 120000);   // 23.12 : 12 à 17 s mesurées seul, plus de 20 s à côté d'une autre série ; le délai, pas la mesure
});
