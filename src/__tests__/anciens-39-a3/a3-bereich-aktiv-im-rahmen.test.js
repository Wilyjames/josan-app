// ============================================================
//  14.11.2026 · M1.a2-ma — ANCIENS du visuel 38, A3 (M4 tour 01:04Z, lot M5 …dtpo) : Unterkunft à 390, la bande des
//  Bereiche (une rangée qui défile, szene.js ≤ 640 px) s'ouvrait poussée au bout : « ng », le Bereich ouvert hors du cadre.
//  Banc NODE (pas de DOM vivant : une rangée simulée, mesures données) :
//   ① ouvert hors du cadre à gauche (le défaut) → ramené au milieu ;  ② hors du cadre à droite → ramené au milieu ;
//   ③ déjà dans le cadre → rien ne bouge ;  ④ tout tient (bureau) → rien ne bouge ;
//   ⑤ ModulBereiche branche la rangée (ref) et la ramène à chaque changement du Bereich ouvert, après la peinture.
//  La passe écran (390 / 1440, clair / sombre, Unterkunft, Kraftstoff, Material, Fahrgemeinschaft, Projekte) : nav37/nav37b.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import * as MB from "../../modules/gemeinsam/ModulBereiche.jsx";

const QUELLE = fs.readFileSync(path.resolve(process.cwd(), "src/modules/gemeinsam/ModulBereiche.jsx"), "utf8");

/** Une rangée de 350 px (x 20 → 370) dont le contenu fait `inhalt` px ; l'onglet ouvert est à [aL, aR] À L'ÉCRAN. */
function leiste({ inhalt, aL, aR, scrollLeft = 0 }) {
  const offen = { getBoundingClientRect: () => ({ left: aL, right: aR, width: aR - aL }) };
  return { scrollLeft, scrollWidth: inhalt, clientWidth: 350,
    getBoundingClientRect: () => ({ left: 20, right: 370, width: 350 }),
    querySelector: (s) => (s === ".mod-bereich.an" ? offen : null) };
}

describe("A3 · le Bereich ouvert reste dans le cadre de la rangée (téléphone)", () => {
  it("① hors du cadre à gauche (« ng ») → ramené au milieu", () => {
    expect(typeof MB.aktivZeigen, "aktivZeigen exporté par ModulBereiche.jsx").toBe("function");
    const l = leiste({ inhalt: 700, aL: -300, aR: -150, scrollLeft: 350 });
    MB.aktivZeigen(l);
    // milieu : le centre de l'onglet (−225) vient au centre du cadre (195) → scrollLeft −= 420
    expect(l.scrollLeft).toBe(350 - 420);
  });
  it("② hors du cadre à droite → ramené au milieu", () => {
    expect(typeof MB.aktivZeigen).toBe("function");
    const l = leiste({ inhalt: 700, aL: 330, aR: 480 });
    MB.aktivZeigen(l);
    expect(l.scrollLeft).toBe((330 - 20) - (350 - 150) / 2);
  });
  it("③ déjà dans le cadre → rien ne bouge", () => {
    expect(typeof MB.aktivZeigen).toBe("function");
    const l = leiste({ inhalt: 700, aL: 40, aR: 190, scrollLeft: 0 });
    MB.aktivZeigen(l);
    expect(l.scrollLeft).toBe(0);
  });
  it("④ tout tient (bureau) → rien ne bouge", () => {
    expect(typeof MB.aktivZeigen).toBe("function");
    const l = leiste({ inhalt: 350, aL: -300, aR: -150, scrollLeft: 0 });
    MB.aktivZeigen(l);
    expect(l.scrollLeft).toBe(0);
  });
  it("⑤ la rangée est branchée et ramenée à chaque Bereich ouvert, après la peinture", () => {
    expect(QUELLE).toMatch(/<nav ref=\{leisteRef\} className="mod-bereiche/);
    expect(QUELLE).toMatch(/requestAnimationFrame\(\(\) => \{ t = setTimeout\(\(\) => aktivZeigen\(leiste\), 0\); \}\)/);
    expect(QUELLE).toMatch(/\}, \[aktiv\]\);/);
    expect(QUELLE).not.toMatch(/scrollIntoView/);   // seule la rangée bouge, jamais la page
  });
});
