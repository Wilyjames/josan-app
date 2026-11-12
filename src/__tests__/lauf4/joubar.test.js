// ============================================================
//  LAUF 4 · F2 · LE TABLEAU DES JOUABLES : SA FORME, PAS SES CHIFFRES.
//
//  L'instrument (scripts/v10/lauf4/joubar.mjs) passe le juge de K9 sur les
//  28 jours du Drehbuch et écrit
//  docs/AUTOPILOT/VT2609/LAUF-4/JOUBAR-TABELLE.json. Sept lots corrigent
//  leurs jours en parallèle : les CHIFFRES du tableau bougent à chaque
//  avancée, et ce banc ne les fige donc jamais. Il garde quatre choses :
//    ① la mesure est déterministe : deux courses, le même résultat, et
//       exactement les 28 jours (les 21 de la fenêtre puis les 7 d'hiver,
//       jamais J0) ;
//    ② chaque jour compte juste : les sources s'additionnent au jour, les
//       verdicts (jouable, écarté, fautif) s'additionnent au total, et chaque
//       geste fautif porte au moins une cause nommée ;
//    ③ la synthèse est la somme des jours, et sa ligne dit jouables/total ;
//    ④ le fichier écrit est le relevé du jour, comparé par structure
//       (isDeepStrictEqual, pas une égalité de texte, comme liens.test
//       pour son registre) : un tableau en retard sur le Drehbuch ou sur
//       le code se voit ici, pas dans la main de la coordination ;
//    ⑤ les obstacles complets (toutes les causes, pas que le top-3) et le
//       relevé nommé des gestes à blanc, groupés par famille de porte et
//       par vue : la carte qui décide des prochains lots sans deviner.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { joubarBerechnen, ursacheVon, ligneEtat, MESSTAGE, ZIEL_REL } from "../../../scripts/v10/lauf4/joubar.mjs";
import { QUELLEN, WINTERTAGE, FENSTER } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { fensterTage } from "../../../scripts/v10/lauf4/ecran/tagesplan.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ZIEL = join(RACINE, ZIEL_REL);
const VERDIKTE = ["spielbar", "ausgeschlossen", "fehlerhaft"];

let erste, zweite, tabelle;
beforeAll(() => {
  erste = joubarBerechnen();
  zweite = joubarBerechnen();
  tabelle = existsSync(ZIEL) ? JSON.parse(readFileSync(ZIEL, "utf8")) : null;
}, 120000);

describe("LAUF 4 · F2 · le tableau des jouables", () => {
  it("① la mesure est déterministe, sur exactement les 28 jours (J0 exclu)", () => {
    expect(JSON.stringify(zweite)).toBe(JSON.stringify(erste));
    expect(MESSTAGE).toEqual([...fensterTage(), ...WINTERTAGE]);
    expect(MESSTAGE.length).toBe(28);
    expect(MESSTAGE).not.toContain(FENSTER.j0);
    expect(erste.tage.map((t) => t.tag)).toEqual([...MESSTAGE]);
  });

  it("② chaque jour compte juste : sources, verdicts et causes s'additionnent", () => {
    const fehler = [];
    for (const t of erste.tage) {
      const summe = (k) => Object.values(t.quellen).reduce((n, e) => n + e[k], 0);
      for (const k of ["gesamt", ...VERDIKTE, "nurTrocken", "schema"]) if (t[k] !== summe(k)) fehler.push(`${t.tag} : ${k} ${t[k]} au jour, ${summe(k)} par les sources`);
      for (const [q, e] of Object.entries(t.quellen)) {
        if (!QUELLEN.includes(q) && q !== "?") fehler.push(`${t.tag} : source inconnue ${q}`);
        if (e.spielbar + e.ausgeschlossen + e.fehlerhaft !== e.gesamt) fehler.push(`${t.tag} ${q} : ${e.spielbar}+${e.ausgeschlossen}+${e.fehlerhaft} n'est pas ${e.gesamt}`);
        if (e.nurTrocken > e.fehlerhaft) fehler.push(`${t.tag} ${q} : ${e.nurTrocken} à blanc pour ${e.fehlerhaft} fautifs`);
        const ursachen = Object.values(e.ursachen).reduce((n, x) => n + x, 0);
        if (e.fehlerhaft && ursachen < e.fehlerhaft) fehler.push(`${t.tag} ${q} : ${e.fehlerhaft} fautifs, ${ursachen} causes comptées`);
        if (!e.fehlerhaft && ursachen) fehler.push(`${t.tag} ${q} : des causes sans geste fautif`);
      }
    }
    expect(fehler.slice(0, 20)).toEqual([]);
  });

  it("③ la synthèse est la somme des jours, et sa ligne dit jouables/total", () => {
    const s = erste.synthese;
    const summe = (k) => erste.tage.reduce((n, t) => n + t[k], 0);
    expect(s.gesamt).toBe(summe("gesamt"));
    expect(s.spielbar).toBe(summe("spielbar"));
    expect(s.nurTrocken).toBe(summe("nurTrocken"));
    expect(s.ausgeschlossen).toBe(summe("ausgeschlossen"));
    expect(s.fehlerhaft).toBe(summe("fehlerhaft"));
    expect(s.schema).toBe(summe("schema") + erste.schemaSonstige.length);
    expect(s.tageGesamt).toBe(28);
    expect(s.text).toContain(`jouables ${s.spielbar}/${s.gesamt}`);
    expect(s.tageFertig + erste.tage.filter((t) => !t.gesamt || t.fehlerhaft || t.schema || t.ordnung).length).toBe(28);
  });

  it("④ le fichier écrit est le relevé du jour (le tableau se régénère, il ne se fige pas)", () => {
    expect(tabelle, `${ZIEL_REL} absent : lancer node scripts/v10/lauf4/joubar.mjs`).not.toBeNull();
    // Comparaison structurelle (isDeepStrictEqual), pas une égalité de texte :
    // un même relevé sérialisé dans un autre ordre de clefs ne doit pas
    // rougir le banc, seul un geste, un jour ou une cause qui diffère doit.
    // Si ça rougit, le message nomme le champ qui diffère au lieu d'un
    // binaire : un lecteur qui croise ce rouge sait d'emblée si c'est l'arbre
    // qui a bougé (tage différents) ou juste un regain de code (synthese ou
    // rezepte), plutôt que de chercher un défaut absent.
    const clefs = ["tage", "synthese", "rezepte", "schemaSonstige"];
    const diff = clefs.filter((k) => !isDeepStrictEqual(tabelle[k], erste[k]));
    expect(diff, `tableau en retard sur le Drehbuch ou sur le code (champ(s) différent(s) : ${diff.join(", ")}) : relancer node scripts/v10/lauf4/joubar.mjs`).toEqual([]);
    expect(tabelle.gemessenAm).toBeTruthy();
    expect(tabelle.befehl).toBe("node scripts/v10/lauf4/joubar.mjs");
  });

  it("⑤ une phrase du juge tombe dans une cause nommée, jamais dans le vide", () => {
    expect(ursacheVon("écran de départ : « wochenplan » n'est pas un id de vue de l'app (l'inventaire en porte 68)")).toBe("schirm hors inventaire");
    expect(ursacheVon("lecteur 4 (mitarbeiter) : « cloche » n'est pas un id de vue de l'app (l'inventaire en porte 68)")).toBe("schirm hors inventaire");
    expect(ursacheVon("lecteur 2 (material) : « Plan » n'est ni un id de vue, ni un titre de vue, ni un onglet du Mitarbeiter, ni un écran P5 (l'inventaire porte 68 vues et 4 écrans P5)")).toBe("schirm hors inventaire");
    expect(ursacheVon("écran de départ : « wochenplan » est le titre de 2 vues (plan, wochenplan-alt) : nommer l'id de la vue voulue")).toBe("titre ambigu entre vues");
    expect(ursacheVon("écran de départ : « antr » est une SECTION du menu, pas un écran (3 vue(s) dedans : antraege, urlaub)")).toBe("section au lieu d'une vue");
    expect(ursacheVon("lecteur 2 : lecteur mitarbeiter sans konto : le geste doit nommer le compte de l'homme qui lit")).toBe("lecteur sans konto");
    expect(ursacheVon("aucune recette d'écran : rezept.schritte absent ; eingabe.schritte absent ; rezept.familie non nommée. L'exécuteur générique ne devine pas un geste. À écrire : poser rezept.familie sur le geste, ou ses pas dans rezept.schritte. Et il ne nomme pas une seule ancre : même à blanc, il ne se traverse pas.")).toBe("aucune recette");
    expect(ursacheVon("pas 1 : wert cite $eingabe.patch.margeGruen, que le geste ne porte pas")).toBe("valeur de gabarit absente du geste");
    expect(ursacheVon("une phrase que le juge n'a jamais dite")).toBe("autre");
  });

  it("⑥ les trois plus gros obstacles sont triés par fautifs, et comptent juste (ordre de le propriétaire relayé)", () => {
    const top = erste.synthese.topObstacles;
    expect(top.length).toBe(Math.min(3, Object.keys(erste.synthese.ursachen).length));
    for (const o of top) {
      expect(erste.synthese.ursachen[o.cause]).toBe(o.fautifs);
      expect(o.jours).toBe(erste.tage.filter((t) => t.ursachen[o.cause] > 0).length);
    }
    for (let i = 1; i < top.length; i++) expect(top[i - 1].fautifs).toBeGreaterThanOrEqual(top[i].fautifs);
  });

  it("⑦ la ligne d'état porte le mot « jouables » (jamais « joué », qui est K13), son dénominateur et le socle", () => {
    expect(tabelle.sockel || tabelle.kopf, "aucune tête mesurée").toBeTruthy();
    const hash = tabelle.sockel || tabelle.kopf;
    expect(tabelle.ligneEtat).toBe(ligneEtat(tabelle.synthese, hash));
    expect(tabelle.ligneEtat).toMatch(/^\d+ des \d+ gestes jouables, [\d,]+ %, socle \S+$/);
    expect(tabelle.ligneEtat).toContain(`${tabelle.synthese.spielbar} des ${tabelle.synthese.gesamt} gestes jouables`);
    expect(tabelle.ligneEtat).toContain(hash);
    expect(tabelle.ligneEtat).not.toContain("joué,");
  });

  it("⑧ les obstacles complets couvrent toutes les causes, et topObstacles en est la tête", () => {
    const s = erste.synthese;
    expect(Object.keys(s.ursachen).length).toBe(s.obstaclesComplets.length);
    for (const o of s.obstaclesComplets) {
      expect(s.ursachen[o.cause]).toBe(o.fautifs);
      expect(o.jours).toBe(erste.tage.filter((t) => t.ursachen[o.cause] > 0).length);
    }
    for (let i = 1; i < s.obstaclesComplets.length; i++) expect(s.obstaclesComplets[i - 1].fautifs).toBeGreaterThanOrEqual(s.obstaclesComplets[i].fautifs);
    expect(s.topObstacles).toEqual(s.obstaclesComplets.slice(0, 3));
  });

  it("⑨ les gestes à blanc se regroupent par famille et par vue sans en perdre ni en dupliquer un", () => {
    const s = erste.synthese;
    const sommeOccurrences = (grp) => Object.values(grp).reduce((n, e) => n + e.occurrences, 0);
    expect(sommeOccurrences(s.aBlancParFamille)).toBe(s.nurTrocken);
    expect(sommeOccurrences(s.aBlancParVue)).toBe(s.nurTrocken);
    for (const [famille, e] of Object.entries(s.aBlancParFamille)) {
      if (famille === "sans porte") continue;
      for (const tor of e.portes) expect(tor.startsWith(`${famille}.`)).toBe(true);
    }
  });
});
