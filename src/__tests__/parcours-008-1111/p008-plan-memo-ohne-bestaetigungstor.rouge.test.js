// ROUGE VOULU : les Einsätze du Plan MA restent figés sur l'état d'AVANT le chargement des confirmations (conf/conf2) — une Schicht passée non confirmée s'affiche « ✓ Ist bestätigt » jusqu'au prochain changement de semaine — à verdir par la correction dans src/legacy/App.jsx (l. 20627, dépendances du useMemo `all`)
// ============================================================
//  PARCOURS 008 (11.11.2026) · Mitarbeiter, téléphone 390×844, monde de banc local.
//  Geste : connexion, Plan (KW 46). Le lundi 09.11 (fini, jamais confirmé)
//  porte « ✓ Ist bestätigt » (Plan.jsx l. 425 : `vorbei && e.wirk.zaehlt`).
//  Onglet Stunden puis retour au Plan : la mention a disparu — la porte
//  (woche.js `setBestaetigungsTor`, posée par App.jsx l. 1592/1771 APRÈS le
//  premier rendu) dit « Nicht bestätigt ». Tant que MaPlan n'est pas
//  remonté, il garde l'ancien calcul : App.jsx l. 20627
//      const all=useMemo(()=>week?weekEinsaetze(week):[],[week]);
//  ne dépend que de `week`, alors que `weekEinsaetze` lit aussi la porte.
//  Le banc exécute la VRAIE ligne d'App.jsx (trouvée par son contenu) avec un
//  useMemo fidèle (mêmes règles de dépendances que React) : premier rendu sans
//  porte, puis la porte arrive (conf/conf2 neufs, MÊME semaine).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { gleicherName } from "../../lib/format.js";
import { demoData } from "../../lib/demoData.js";
import { einsatzWeltStand } from "../../lib/einsatzWelt.js";   // transposé (u-app3) : la ligne corrigée lit le stand du monde

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8").split("\n");
const NAME = "Dorian Hellmann";   // personne INVENTÉE de demoData.js

/** useMemo comme React : recalcule si une dépendance change (Object.is), sinon rend l'ancienne valeur. */
function memoFabrik() {
  let vorher = null;
  return (fn, deps) => {
    if (vorher && deps.length === vorher.deps.length && deps.every((d, i) => Object.is(d, vorher.deps[i]))) return vorher.wert;
    const wert = fn(); vorher = { wert, deps }; return wert;
  };
}

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T12:00:00+01:00")); setBestaetigungsTor(null); });
afterAll(() => { setBestaetigungsTor(null); vi.useRealTimers(); });

describe("PARCOURS 008 · le Plan MA suit la porte de confirmation quand elle arrive", () => {
  it("même semaine, porte posée après le premier rendu → le lundi passe à « Nicht bestätigt »", () => {
    const zeile = APP.find((l) => /^\s*const all=useMemo\(\(\)=>week\?weekEinsaetze\(week\):\[\]/.test(l));
    expect(zeile, "la ligne `const all=useMemo(()=>week?weekEinsaetze(week)…` d'App.jsx (MaPlan)").toBeTruthy();
    const rendu = new Function("useMemo", "week", "weekEinsaetze", "conf", "conf2", "einsatzWeltStand", `${zeile.trim()} return all;`);

    const d = demoData();
    const week = { ...JSON.parse(JSON.stringify(d.weeks[0])), tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString() };
    const useMemo = memoFabrik();
    const montag = (all) => all.find((e) => gleicherName(e.name, NAME) && e.tag === 0 && e.status === "Erfolgreich");

    // ① premier rendu : les confirmations ne sont pas encore lues (App : conf = conf2 = null, porte débranchée)
    const vor = montag(rendu(useMemo, week, weekEinsaetze, null, null, einsatzWeltStand));
    expect(vor.wirk.zaehlt).toBe(true);

    // ② App lit state:conf / conf2 : setBestaetigungsTor + nouveaux objets conf/conf2 passés à MaPlan
    const conf = {}, conf2 = {};
    setBestaetigungsTor({ conf, conf2 });
    const nach = montag(rendu(useMemo, week, weekEinsaetze, conf, conf2, einsatzWeltStand));
    // vérité de référence : un calcul neuf
    const frisch = montag(weekEinsaetze(week));
    expect(frisch.wirk.label).toBe("Nicht bestätigt");
    expect(nach.wirk.label, "le Plan doit montrer ce que la porte dit maintenant").toBe(frisch.wirk.label);
  });
});
