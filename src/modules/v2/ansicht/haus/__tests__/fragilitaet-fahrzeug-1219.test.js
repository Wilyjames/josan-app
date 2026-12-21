// V2 · C2-ZIEL-HAUS (I17) — ÉCART DOCUMENTÉ, moteur aktiviert NON MODIFIÉ : resilienz/fragilitaet.js `engagementMinuten`
// n'exclut que le lit (« bett ») et compte le véhicule (« fahrzeug ») comme un poste de service. Concept 6.3 / 6.7 : les
// heures de service sont postes de PERSONNES × durée. Sur le monde fictif du ch. 09 (écran Fristen, plans P0–P2), une
// nuit R + SI + véhicule de 8 Std. vaut 16 Std. de service ; le moteur en rend 24.
// Correction proposée (BESOIN COMPTE 1, lot du moteur resilienz) : filtrer `["bett", "fahrzeug"]` dans engagementMinuten,
// derrière une clé, avec banc « même sortie clé AUS ». Le test `it.fails` passera au rouge le jour où la correction arrive :
// il faudra alors le retourner en `it`. Données INVENTÉES. À lancer sous TZ=UTC ET TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import { resilienzWelt } from "../../fristen/fristenBild.js";
import { besteZuteilung } from "../../../resilienz/ersatz.js";
import { einzelpunkte } from "../../../resilienz/fragilitaet.js";
import { mitOptionen } from "../../../szenario/krise.js";
import { kriseWelt, OPTIONEN, PLAENE } from "../../kriseWelt.js";

/** Pour chaque point unique de rupture : [plan, ressource, minutes du moteur, minutes de service (personnes seulement)]. */
function zeilen() {
  const out = [];
  for (const id of Object.keys(PLAENE).sort()) {
    const p = PLAENE[id];
    const W = resilienzWelt(mitOptionen(kriseWelt(), OPTIONEN.filter((o) => p.optionen.includes(o.id)), { nur: p.engagements }));
    const geschuetzt = ["A", "B"].filter((e) => p.engagements.includes(e));
    const ep = einzelpunkte(W, besteZuteilung(W, { engagements: p.engagements, geschuetzt }), { geschuetzt });
    for (const z of ep.zeilen.filter((x) => x.einzelpunkt)) {
      const dienst = W.bedarfe.filter((b) => z.faellt.includes(b.engagementId)).reduce((s, b) =>
        s + b.posten.filter((x) => x.funktion !== "fahrzeug" && x.funktion !== "bett").reduce((n, x) => n + (x.anzahl || 0), 0) * (b.segment.bis - b.segment.von), 0);
      out.push([id, z.ressourceId, z.minuten, dienst]);
    }
  }
  return out;
}

describe("concept 6.3 · fragilitaet.js engagementMinuten compte le véhicule comme un poste (écart documenté)", () => {
  it("état actuel du moteur : une nuit R + SI + véhicule (8 Std.) est comptée 24 Std. (1440 min) au lieu de 16", () => {
    const z = zeilen();
    expect(z.length).toBeGreaterThan(0);
    expect(z.find(([p, r]) => p === "P0" && r === "R-A")).toEqual(["P0", "R-A", 1440, 960]);
    expect(z.every(([, , m, d]) => m - d === 480 * Math.round((m - d) / 480))).toBe(true);
  });
  it.fails("attendu (concept 6.3) : minutes d'un point de rupture = postes de personnes × durée, véhicule exclu", () => {
    for (const [, , m, d] of zeilen()) expect(m).toBe(d);
  });
});
