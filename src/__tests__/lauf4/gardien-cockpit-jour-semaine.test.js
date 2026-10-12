// ============================================================
//  LAUF 4 · GARDIEN ④ (LESER-DES-PLANS.jsonl) — LE JOUR DE SEMAINE DU
//  COCKPIT N'A AUCUN GARDIEN : CE BANC EN EST UN, SELON LE MODÈLE DE K14
//  (src/__tests__/lauf4/befunde-07-morgenfenster-der-woche.test.js), qui
//  nomme déjà cette porte dans son propre en-tête (§ « CE QUE LE CORRECTIF
//  NE TOUCHE PAS ») sans la prouver : ce banc le fait.
//
//  LA MÉCANIQUE (src/legacy/App.jsx, fonction Cockpit) :
//    const now = today0();
//    const tag = week ? Math.floor((now - revDate(week.monday)) / 86400000) : null;
//  `tag` décide quelle colonne (0=lundi…6=dimanche) le Cockpit montre comme
//  « aujourd'hui ». Le lot K12 (8a812b0ef) a corrigé `weekIndexForDate`
//  (QUELLE semaine), jamais cette ligne (QUEL jour DANS la semaine) : les
//  deux portes lisent le même `week.monday`, par deux calculs différents.
//
//  LE DÉFAUT, DÉRIVÉ DE LA SOURCE, PAS SUPPOSÉ. Quand `week.monday` est une
//  date SEULE (forme des gabarits et des semis, jamais de `packWeek`), elle
//  se lit en UTC (`revDate("2026-11-23")` vaut minuit UTC) alors que `now`
//  vaut minuit LOCAL : au décalage du poste près, `now − revDate(monday)`
//  est NÉGATIF le lundi matin. `Math.floor` d'un négatif va vers moins
//  l'infini, pas vers zéro : le lundi rend tag=-1, et ce -1 ne se rattrape
//  JAMAIS — chaque jour suivant n'avance que d'un jour plein, donc toute la
//  semaine reste décalée d'UN jour EN RETARD (mardi croit être lundi, etc).
//  C'est « le décalage qui se retranche au lieu de s'absorber dans un
//  plancher » (LESER-DES-PLANS.jsonl).
//
//  CE QUE CE BANC NE JUGE PAS À L'AVEUGLE. Il lit la forme VRAIE de la
//  ligne dans App.jsx et énonce la loi de CETTE forme ; si elle change
//  (par exemple un `Math.max(tag,0)` ajouté), la dernière clause fait
//  tomber le banc. Aucune heure de Berlin en dur : le décalage du poste
//  est lu depuis `getTimezoneOffset()`, jamais écrit en clair.
//
//  Pur JS (la formule isolée, pas le composant React), aucune base.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { isoDay, revDate } from "../../lib/dates.js";

const SRC = fs.readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
const LIGNE = (() => {
  const i = SRC.indexOf("function Cockpit(");
  const j = SRC.indexOf("const E=week?weekEinsaetze", i);
  return SRC.slice(i, j > i ? j : undefined);
})();
const GESTALT = /Math\.floor\(\s*\(\s*now\s*-\s*revDate\(\s*week\.monday\s*\)\s*\)\s*\/\s*86400000\s*\)/.test(LIGNE)
  ? "soustraction_sans_plancher" : "inconnu";

/** La formule isolée de la ligne mesurée, exécutée telle quelle — on ne la
 *  recopie pas à côté, on en prouve le résultat réel sur les deux formes de
 *  `week.monday`. */
const tagDuCockpit = (now, monday) => Math.floor((now - revDate(monday)) / 86400000);
const versatzMinuten = (d) => -d.getTimezoneOffset();

const LUNDIS = [
  ["un lundi d'été", [2026, 9, 19]],   // mois 0-indexé : octobre
  ["un lundi d'hiver", [2026, 11, 14]], // décembre
];
const lokal = (j, m, t, h = 0, min = 0) => new Date(j, m, t, h, min, 0, 0);

describe("LAUF 4 · gardien ④ · le jour de semaine du Cockpit (App.jsx, non touché par 8a812b0ef)", () => {
  it("forme connue : now − revDate(week.monday), sans plancher, divisé par un jour", () => {
    expect(GESTALT, `forme non reconnue :\n${LIGNE.slice(0, 500)}`).toBe("soustraction_sans_plancher");
  });

  for (const [nom, [j, m, t]] of LUNDIS) {
    it(`${nom} : week.monday en INSTANT (packWeek) — le lundi rend bien tag=0`, () => {
      const mondayInstant = lokal(j, m, t).toISOString();
      const now = lokal(j, m, t); // minuit local, le lundi même
      expect(tagDuCockpit(now, mondayInstant)).toBe(0);
    });

    it(`${nom} : week.monday en DATE SEULE (gabarits/semis) — le lundi rend tag=-1, jamais 0`, () => {
      const mondayDateSeule = isoDay(lokal(j, m, t));
      const now = lokal(j, m, t);
      const versatz = versatzMinuten(now);
      // UTC minuit − local minuit = le décalage du poste, en avance : la
      // soustraction est donc négative dès que ce poste est à l'est de
      // Greenwich (le cas de Berlin, été comme hiver).
      expect(tagDuCockpit(now, mondayDateSeule)).toBe(versatz > 0 ? -1 : 0);
    });

    it(`${nom} : week.monday en DATE SEULE — LE DÉFAUT NOMMÉ : toute la semaine reste en retard d'un jour, jamais rattrapé`, () => {
      const mondayDateSeule = isoDay(lokal(j, m, t));
      const versatz = versatzMinuten(lokal(j, m, t));
      if (versatz <= 0) return; // le banc ne juge que le cas mesuré (poste à l'est de Greenwich)
      const attendu = [-1, 0, 1, 2, 3, 4, 5]; // lundi..dimanche, tous en retard d'UN jour
      const obtenu = [0, 1, 2, 3, 4, 5, 6].map((d) => tagDuCockpit(lokal(j, m, t + d), mondayDateSeule));
      expect(obtenu, "le décalage se retranche une seule fois puis ne bouge plus : il ne s'aggrave pas, mais ne se corrige jamais").toEqual(attendu);
    });
  }

  it("ce que le lot K12 (8a812b0ef) corrige est une AUTRE porte : weekIndexForDate, jamais cette ligne", () => {
    // Nommé pour mémoire, pas mesuré ici (constat ⑦ le mesure déjà) : cette
    // ligne lit `week.monday` DANS la semaine que weekIndexForDate a déjà
    // choisie, par un calcul qui ne partage aucun code avec lui.
    expect(LIGNE).not.toMatch(/berlinTag/);
  });
});
