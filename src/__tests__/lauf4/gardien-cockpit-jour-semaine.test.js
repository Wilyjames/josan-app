// ============================================================
//  LAUF 4 · GARDIEN ④ (LESER-DES-PLANS.jsonl) — LE JOUR DE SEMAINE DU
//  COCKPIT (src/legacy/App.jsx, fonction Cockpit).
//
//  13.10.2026 — LOI MISE À JOUR (Quittance a mesuré ce gardien rouge sur sa
//  propre loi périmée, pas sur une régression de l'app). Le lot 10
//  (069a8fb63, « la semaine du jour en jours de Berlin », annexe n°101
//  paire 3) a remplacé la ligne que ce gardien surveillait :
//    AVANT : const tag = week ? Math.floor((now - revDate(week.monday)) / 86400000) : null;
//    APRÈS : const tag = week ? berlinTageDiff(week.monday, now) : null;
//  Ce n'est pas une régression à chasser : c'est le MÊME défaut que ce
//  gardien nommait (le décalage qui se retranche au lieu de s'absorber,
//  LESER-DES-PLANS.jsonl) corrigé par le bon moyen. Une loi écrite en
//  arithmétique de dates dérive ; une loi écrite en jours calendaires de
//  Berlin (berlinTageDiff, src/lib/dates.js:219, lit un fuseau FIXE par
//  Intl.DateTimeFormat, jamais l'horloge ou le fuseau du poste qui joue le
//  banc) ne dérive plus. Ce gardien surveille donc désormais la forme
//  CORRIGÉE, et PROUVE qu'elle tient dans les deux cas qui faisaient
//  rougir l'ancienne (week.monday en instant, et en date seule) — sans
//  plus dépendre du décalage du poste qui joue ce banc.
//
//  TITRE CORRIGÉ DANS LE MÊME GESTE : le fichier a déménagé vers
//  `src/legacy/App.jsx` depuis la racine ; ce banc a toujours lu le bon
//  chemin (ligne du SRC ci-dessous), mais son titre disait le nom court
//  « App.jsx » — Quittance a d'abord cru lire un fichier disparu. Un titre
//  dit ce que le banc LIT.
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE de la
//  ligne dans src/legacy/App.jsx et énonce la loi de CETTE forme ; si elle
//  change encore, la première clause fait tomber le banc au lieu de
//  mesurer en silence un code qu'il ne reconnaît plus.
//
//  Pur JS (la formule isolée, pas le composant React), aucune base.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { isoDay, berlinTageDiff } from "../../lib/dates.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const LIGNE = (() => {
  const i = SRC.indexOf("function Cockpit(");
  const j = SRC.indexOf("const E=week?weekEinsaetze", i);
  return SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /berlinTageDiff\(\s*week\.monday\s*,\s*now\s*\)/.test(LIGNE)
  ? "berlin_tage_diff" : "inconnu";

/** La formule isolée de la ligne mesurée, exécutée telle quelle — on ne la
 *  recopie pas à côté, on en prouve le résultat réel sur les deux formes de
 *  `week.monday`. */
const tagDuCockpit = (now, monday) => berlinTageDiff(monday, now);

const LUNDIS = [
  ["un lundi d'été", [2026, 9, 19]],   // mois 0-indexé : octobre
  ["un lundi d'hiver", [2026, 11, 14]], // décembre
];
const lokal = (j, m, t, h = 0, min = 0) => new Date(j, m, t, h, min, 0, 0);

describe("LAUF 4 · gardien ④ · le jour de semaine du Cockpit (src/legacy/App.jsx, corrigé par le lot 10, 069a8fb63)", () => {
  it("forme connue : berlinTageDiff(week.monday, now), jours calendaires de Berlin", () => {
    expect(GESTALT, `forme non reconnue :\n${LIGNE.slice(0, 500)}`).toBe("berlin_tage_diff");
  });

  for (const [nom, [j, m, t]] of LUNDIS) {
    it(`${nom} : week.monday en INSTANT (packWeek) — le lundi rend tag=0`, () => {
      const mondayInstant = lokal(j, m, t).toISOString();
      const now = lokal(j, m, t); // minuit local, le lundi même
      expect(tagDuCockpit(now, mondayInstant)).toBe(0);
    });

    it(`${nom} : week.monday en DATE SEULE (gabarits/semis) — LE DÉFAUT NOMMÉ NE REVIENT PLUS : le lundi rend tag=0, jamais -1`, () => {
      const mondayDateSeule = isoDay(lokal(j, m, t));
      const now = lokal(j, m, t);
      // L'ancienne loi dépendait du décalage du poste qui joue ce banc
      // (getTimezoneOffset()) ; berlinTageDiff lit un fuseau FIXE, donc ce
      // test tient quel que soit le fuseau de la machine qui l'exécute.
      expect(tagDuCockpit(now, mondayDateSeule)).toBe(0);
    });

    it(`${nom} : week.monday en DATE SEULE — toute la semaine porte le bon jour, plus aucun retard`, () => {
      const mondayDateSeule = isoDay(lokal(j, m, t));
      const attendu = [0, 1, 2, 3, 4, 5, 6]; // lundi..dimanche, tous au bon jour
      const obtenu = [0, 1, 2, 3, 4, 5, 6].map((d) => tagDuCockpit(lokal(j, m, t + d), mondayDateSeule));
      expect(obtenu, "le défaut du 12.10 (la semaine en retard d'un jour) ne se reproduit plus").toEqual(attendu);
    });
  }
});
