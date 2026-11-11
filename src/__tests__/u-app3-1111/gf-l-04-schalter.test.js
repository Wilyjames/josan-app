// u-app3 · PR-gf-l-04 — Stammdaten montait les trois matrices de droits d'office (≈ 6 500 nœuds) et lisait rechte_katalog 2×.
// Interrupteur read_from["stamm:rechte_zu"] (AUS par défaut) :
//   · AUS (banc ÉTEINT) : le comportement d'avant — les trois matrices montées à l'arrivée, aucun bouton « Rechte anzeigen » ;
//   · EIN : repliées à l'arrivée (≤ 1 000 nœuds, 0 lecture de rechte_katalog), dépliées au clic avec UNE seule lecture.
// Rouge sur la prod 1627764b56 pour EIN (l'interrupteur n'y existe pas), vert sur a/u-app3-b-1111.
/* global process */
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";
import os from "node:os";

const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "u-app3-gf-l-04-dist");
const lauf = (ein) => {
  const aus = execFileSync(process.execPath, [path.join("src", "__tests__", "u-app3-1111", "gf-l-04-schalter.mjs"), ...(ein ? ["--ein"] : []), "--dist", DIST],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "UTC" },   // build de prod : sans l environnement de vitest (comme parcours-021/_bank021.mjs)
    encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
let aus, ein;
beforeAll(() => { aus = lauf(false); ein = lauf(true); }, 1800000);

describe("PR-gf-l-04 · interrupteur stamm:rechte_zu", () => {
  it("AUS : comme avant — les trois matrices sont montées d'office, sans bouton", () => {
    expect(aus.ankunft.matrices).toBeGreaterThan(1000);
    expect(aus.ankunft.knopf).toBe(0);
    expect(aus.geoeffnet).toBeNull();
  });
  it("EIN : à l'arrivée, repliées (≤ 1 000 nœuds) et aucune lecture de rechte_katalog", () => {
    expect(ein.ankunft.matrices).toBeLessThanOrEqual(1000);
    expect(ein.ankunft.rechte_katalog).toBe(0);
  });
  it("EIN : au clic, les trois matrices sont là et rechte_katalog n'est lu qu'UNE fois", () => {
    expect(ein.geoeffnet).toBeTruthy();
    expect(ein.geoeffnet.matrices).toBeGreaterThan(1000);
    expect(ein.geoeffnet.rechte_katalog).toBe(1);
  });
});
