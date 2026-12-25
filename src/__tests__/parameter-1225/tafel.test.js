// REGLER-100 n° 1 : la table de tous les paramètres, faite du code lui-même. `PARAMETER_TAFEL=<fichier.md> npx vitest run src/__tests__/parameter-1225/tafel` l'écrit.
import { it, expect } from "vitest"; import fs from "node:fs";
import { FRISTEN_KATALOG, F2B_FRISTEN, Q1_FRISTEN, LN_FRISTEN, BEDINGUNG_FRISTEN } from "../../modules/zwillingRegler/leitstand/fristenWirken.js"; import { SIGNAL_FRISTEN } from "../../modules/signale1216/signalStandard.js";
import { FRIST } from "../../modules/planspiel1215/host/plan1222/regler/namen.js"; import { STANDARDWERTE } from "../../modules/standardwerte/katalog.js"; import { BETRIEBSWERTE } from "../../lib/betriebswerte1225.js";
import { FRIST_WORT } from "../../modules/zwillingRegler/einstellungen1225/fristen1225.js"; import { betrBauen } from "../../modules/planspielFassung/direkt/bauer/betr.js"; import { APP_CONFIG, OHNE_WIRKUNG, FESTE } from "./bestand.js";

const z = (...l) => `| ${l.map((x) => String(x == null || x === "" ? "–" : x).replace(/\|/g, "/").replace(/\s+/g, " ")).join(" | ")} |`;
const kopf = (...l) => `${z(...l)}\n|${"---|".repeat(l.length)}`;
it("la table se fait, chaque Frist a son nom", () => {
  const fristen = [...FRISTEN_KATALOG, ...F2B_FRISTEN, ...Q1_FRISTEN, ...LN_FRISTEN, ...SIGNAL_FRISTEN, ...BEDINGUNG_FRISTEN].filter((f) => !f.element.includes("<"));
  expect(fristen.filter((f) => !FRIST[`${f.art}:${f.element}`]).map((f) => f.element)).toEqual([]);
  const b = betrBauen({}), cfgFest = Object.entries(APP_CONFIG).filter(([k]) => !BETRIEBSWERTE.some((x) => x.key === k));
  const t = [
    `### Fristen (${fristen.length}) · table zwilling_frist · se règlent dans « Einstellungen » (app, ville, Wily)`, kopf("Nom", "Standard", "Unité", "Où elle agit"), ...fristen.map((f) => z(FRIST[`${f.art}:${f.element}`].name, f.hier, f.einheit, f.wo)), "",
    `### Délais de l'entreprise (${BETRIEBSWERTE.length}) · app_config · « Einstellungen »`, kopf("Nom", "Standard", "Bornes", "Lue par"), ...BETRIEBSWERTE.map((x) => z(FRIST_WORT[x.key][0], x.standard, `${x.min} à ${x.max}`, APP_CONFIG[x.key][2])), "",
    `### Valeurs de secours (${STANDARDWERTE.length}) · table standardwerte · « Einstellungen » et « was fehlt »`, kopf("Nom", "Standard", "Unité", "Sert à"), ...STANDARDWERTE.map((x) => z(x.name, x.wert, x.einheit, x.wirkung)), "",
    "### Autres valeurs d'app_config", kopf("Clé", "Unité", "Où", "Lue par"), ...cfgFest.map(([k, [e, o, l]]) => z(k, e, o, l)), ...OHNE_WIRKUNG.map((k) => z(k, "–", "**sans effet en production** : montrée, pas réglable", "un chemin du serveur qui ne tourne pas")), "",
    `### Valeurs de l'entreprise dans leurs modules (${b.w.length})`, kopf("Groupe", "Nom", "Standard"), ...b.w.map((w) => z(b.gr[w[1]][1], w[2], w[4])), "",
    `### Nombres fixes du code (${FESTE.length})`, kopf("Nom", "Valeur", "Pourquoi fixe"), ...FESTE.map((f) => z(...f)), ""].join("\n");
  expect(t.length).toBeGreaterThan(5000); if (process.env.PARAMETER_TAFEL) fs.writeFileSync(process.env.PARAMETER_TAFEL, t);
});
