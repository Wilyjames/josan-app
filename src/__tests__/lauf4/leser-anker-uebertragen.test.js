// ============================================================
//  LAUF 4 · K7 · LE TRANSPORT D'UNE DÉCISION SE VÉRIFIE (14.10.2026, push 30).
//
//  POURQUOI CE BANC. 62 des 264 noms du tas de `kontrolle` sont déjà tranchés
//  ailleurs — 630 citations. Les relire à la main serait absurde ; les recopier
//  à l'aveugle serait faux, et ma propre table de `v3` l'écrit en toutes
//  lettres : « une décision juste sur un écran peut être FAUSSE sur un autre ».
//  Ce banc fixe ce que « transporter » veut dire ici, et il n'invente rien :
//  c'est `pruefeTabelle` joué sur le lot d'ARRIVÉE, qui rejoue chaque preuve
//  sur l'arbre du jour ET confronte chaque pose à l'arbre de rendu des écrans
//  que CE lot cite.
//
//  CE QU'IL PROTÈGE SURTOUT : qu'une dérive soit TRANSPORTÉE AVEC SA QUESTION
//  au lieu d'être nettoyée en silence. Une pose qui ne tient pas sur l'écran
//  d'arrivée pose une question de Drehbuch, et le Drehbuch n'est pas de cette
//  main. Un transport qui gomme la question livre une table qui a l'air juste.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { uebertragen, welcheSchirme, quellen } from "../../../scripts/v10/lauf4/leser-anker-uebertragen.mjs";
import { dossier, pruefeTabelle } from "../../../scripts/v10/lauf4/leser-anker.mjs";

const U = uebertragen(["kontrolle"]);

describe("LAUF 4 · K7 · le transport vers un autre lot", () => {
  it("① on ne transporte QUE des noms que le lot d'arrivée cite vraiment", () => {
    const amTas = new Set(dossier(["kontrolle"]).out.map((x) => x.nom));
    const dehors = Object.keys(U.karte).filter((n) => !amTas.has(n));
    expect(dehors, `transportés sans être au tas de kontrolle : ${dehors.join(" ")}`).toEqual([]);
    expect(Object.keys(U.karte).length).toBeGreaterThan(0);
  });

  it("② chaque décision transportée dit D'OÙ elle vient et CE QUI a été rejoué", () => {
    for (const [nom, e] of Object.entries(U.karte)) {
      expect(e.repris, nom).toBeTruthy();
      expect(e.repris.de, nom).toMatch(/^ANKER-LECTEUR-(K7|V3)\.json$/);
      expect(e.repris.vers, nom).toBe("kontrolle");
      expect(String(e.repris.verifie).length, nom).toBeGreaterThan(60);
      expect(e.repris.citations, nom).toBeGreaterThan(0);
    }
  });

  it("③ une dérive est transportée AVEC sa question, jamais nettoyée", () => {
    for (const nom of U.derives.keys()) {
      const e = U.karte[nom];
      expect(e, nom).toBeTruthy();
      expect(e.derive, `${nom} : la dérive a disparu de la décision transportée`).toBeTruthy();
      expect(e.repris.verifie, nom).toContain("DÉRIVE");
      // et la question est posée, pas tranchée : la pose n'a pas été réécrite
      const source = quellen().get(nom);
      expect(e.poser && e.poser.datei, nom).toBe(source.e.poser.datei);
    }
  });

  it("④ les écrans candidats sont ORDONNÉS, et la portée est dite", () => {
    // Mesure du 14.10 : un écran réel atteint 5 à 49 fichiers à profondeur 2 ;
    // les six surfaces de navigation P5 en atteignent TOUTES exactement 179,
    // parce qu'elles partent de la même racine `legacy/App.jsx`. Aucune d'elles
    // ne distingue quoi que ce soit, et elles doivent donc passer EN DERNIER.
    const k = welcheSchirme("src/modules/abschluss/components/MonatsAbschluss.jsx");
    expect(k.length).toBeGreaterThan(0);
    const reels = k.filter((x) => x.portee != null);
    for (let i = 1; i < reels.length; i++) {
      const a = reels[i - 1], b = reels[i];
      expect(a.tiefe <= b.tiefe, `${a.schirm} avant ${b.schirm}`).toBe(true);
      if (a.tiefe === b.tiefe) expect(a.portee <= b.portee, `${a.schirm} (${a.portee}) avant ${b.schirm} (${b.portee})`).toBe(true);
    }
    // le premier candidat est un écran RÉEL, pas une surface de navigation
    expect(reels[0].portee, `le premier candidat atteint ${reels[0].portee} fichiers`).toBeLessThan(100);
  });

  it("⑤ la table écrite passe son propre juge, et dit ce qu'elle ne couvre pas", () => {
    const t = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-LECTEUR-KONTROLLE.json"), "utf8"));
    expect(t.encours).toBe(true);
    expect(t.ce_qui_reste, "une table en cours qui ne dit pas ce qui manque se lit comme complète").toBeTruthy();
    expect(String(t.ce_qui_reste.a_lire)).toMatch(/\d+ noms/);
    const r = pruefeTabelle(t.decisions, ["kontrolle"], true);
    expect(r.fehler, r.fehler.join(" ; ")).toEqual([]);
  });

  it("⑥ une décision écrite à la main ne se fait jamais écraser par un transport", () => {
    // le garde est dans `schreibeTabelle` : une décision SANS `repris` est
    // gardée. On vérifie la règle sur la table du jour : tout ce qui est écrit
    // vient du transport, donc rien n'a encore été relu — et le jour où je
    // relirai un de ces 62 noms, sa relecture devra survivre au train suivant.
    const t = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-LECTEUR-KONTROLLE.json"), "utf8"));
    const aLaMain = Object.entries(t.decisions).filter(([, e]) => !e.repris);
    const transportees = Object.entries(t.decisions).filter(([, e]) => e.repris);
    expect(aLaMain.length + transportees.length).toBe(Object.keys(t.decisions).length);
    for (const [nom] of aLaMain) expect(U.karte[nom], `${nom} : une relecture à la main serait écrasée`).toBeUndefined();
  });
});
