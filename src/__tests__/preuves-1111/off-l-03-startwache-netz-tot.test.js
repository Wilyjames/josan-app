// off-l-03 ② (M2.fautes-app, 12.11.2026) — réseau MORT mais navigator.onLine vrai : après l'entrée par la mémoire de
// l'appareil (correctif PR-off-l-03, AuthGate.jsx), la garde de démarrage effaçait la session (« anmelden ») parce
// qu'elle croyait l'appareil en ligne. Sous l'interrupteur `start_wache_netz_tot` (AUS), AuthGate marque l'entrée
// due au réseau (`notausgangRef.netzTot`) et StartWache la dit « hors ligne » à la règle (src/lib/startWache.js,
// inchangée) : « ok », la session reste. L'interrupteur se lit HORS LIGNE (schalterAnGemerkt, off-l-03 ③, backendFlag.js). PATCH docs/PATCHS-fautes-app-1112/off-l-03-startwache-netz-tot.md.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { startWacheEntscheid } from "../../lib/startWache.js";

const AG = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
const SW = readFileSync(new URL("../../components/StartWache.jsx", import.meta.url), "utf8");
/** L'expression `offline` RÉELLE de StartWache, exécutée. */
const offlineVon = ({ onLine, netzTot, an }) => {
  const zeile = /const offline = (.+?); const sichtbar = /.exec(SW)[1];
  return new Function("navigator", "r", "schalterAnGemerkt", "return " + zeile + ";")({ onLine }, { notausgang: { current: true, netzTot } }, (k) => an && k === "start_wache_netz_tot");
};
const urteil = (o) => startWacheEntscheid({ bootSichtbar: true, durchNotausgang: true, abgelaufen: false, schonEntschieden: false, offline: offlineVon(o) });

describe("off-l-03 ② · réseau mort, onLine vrai : la garde de démarrage n'efface pas une session valable", () => {
  it("AuthGate marque l'entrée par la mémoire due au RÉSEAU (statut 0 et rejet)", () => {
    expect(AG).toContain('ausDemGedaechtnis() === "offline_weiter") { notausgangRef.netzTot = true; return; }');
    expect(AG.split("notausgangRef.netzTot = true").length - 1).toBe(2);
  });
  it("EIN : réseau mort (onLine vrai) + entrée par la mémoire → « ok » (la session reste)", () => {
    expect(urteil({ onLine: true, netzTot: true, an: true })).toBe("ok");
  });
  it("AUS : comme avant → « anmelden » (session effacée)", () => {
    expect(urteil({ onLine: true, netzTot: true, an: false })).toBe("anmelden");
  });
  it("EIN : entrée par la mémoire SANS échec réseau (serveur lent) → « anmelden », comme avant", () => {
    expect(urteil({ onLine: true, netzTot: false, an: true })).toBe("anmelden");
  });
  it("StartWache lit l'interrupteur par schalterAnGemerkt (lisible sans réseau), pas par schalterAn", () => {
    expect(SW).toContain('schalterAnGemerkt("start_wache_netz_tot")');
    expect(SW).not.toContain('schalterAn("start_wache_netz_tot")');
  });
  it("témoin mode avion (onLine faux) → « ok », EIN ou AUS", () => {
    expect(urteil({ onLine: false, netzTot: false, an: false })).toBe("ok");
  });
});
