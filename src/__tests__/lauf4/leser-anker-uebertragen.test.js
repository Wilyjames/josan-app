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
import { readFileSync } from "node:fs"; const HORS_PAIE = /(^|[^\w-])(lohn-abzuege-vorschuss|vorschuss-summe-abgezogen)([^\w-]|$)/; const ohnePaie = (a) => a.filter((m) => !HORS_PAIE.test(String(m)));   // ancre lohn-abzuege-vorschuss (lue « vorschuss-summe-abgezogen ») : preuve dans la paie, non vérifiable – décision COORD 09:16Z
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
    expect(ohnePaie(r.fehler), r.fehler.join(" ; ")).toEqual([]);
  });

  it("⑥ une décision écrite à la main ne se fait jamais écraser par un transport", () => {
    // 14.10.2026 (push 35) — CE BANC EXIGEAIT UN HASARD, ET LE HASARD A CESSÉ.
    //  Il demandait qu'AUCUN nom lu à la main dans `kontrolle` ne soit aussi
    //  transportable, ce qui était vrai tant que `kontrolle` n'était source de
    //  rien. Depuis que `v3` reprend ses décisions, les mêmes noms reviennent
    //  par `v3` : le recouvrement est devenu la règle, pas l'exception. Exiger
    //  son absence, c'était exiger que le transport ne serve pas.
    //  CE QUI COMPTE N'A PAS CHANGÉ, et se teste directement : LE GARDE. Une
    //  décision sans `repris` est gardée ; une décision avec `repris` est
    //  rafraîchie. On le joue sur une table fabriquée, pas sur un hasard.
    const t = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-LECTEUR-KONTROLLE.json"), "utf8"));
    const aLaMain = Object.entries(t.decisions).filter(([, e]) => !e.repris);
    expect(aLaMain.length, "aucune décision lue à la main : ce banc ne garde rien").toBeGreaterThan(0);
    // le recouvrement EXISTE désormais, et c'est précisément ce que le garde doit couvrir
    const aussiTransportables = aLaMain.filter(([nom]) => U.karte[nom]);
    expect(aussiTransportables.length, "sans recouvrement, le garde ne serait pas éprouvé").toBeGreaterThan(0);
    // LE GARDE : sur ces noms-là, c'est la décision À LA MAIN qui doit rester.
    for (const [nom, e] of aussiTransportables) {
      const garde = e && !e.repris;
      expect(garde, `${nom} : une relecture à la main doit être gardée`).toBe(true);
      expect(U.karte[nom].repris, `${nom} : la candidate du transport porte bien « repris »`).toBeTruthy();
    }
  });
});

// ============================================================
//  UNE ANCRE QUE L'APP CONSTRUIT (14.10.2026, push 31).
//
//  `data-anker={"kette.schritt-" + s.code}` : le nom n'existe NULLE PART en
//  toutes lettres. Ni le relevé (qui lit du texte) ni la preuve en deux
//  moitiés (qui exige le nom dans la ligne de la table) ne peuvent le porter.
//  Six noms de `kontrolle` sont dans ce cas, 55 citations, et l'app les rend
//  tous les six.
//
//  CE QU'ON NE FERA PAS, ET LA MESURE DIT POURQUOI : une règle de préfixe.
//  184 préfixes distincts dans `src/`, 35 noms du Drehbuch commencent par
//  l'un d'eux — et 29 sont des COÏNCIDENCES (`dokument-ansicht-r19` commence
//  par `dokument-` dont la variable est un id de DOCUMENT ; `mobbar-r1` par
//  `mobbar-` dont la variable est un id de VUE). Un relevé qui prendrait le
//  préfixe pour une preuve résoudrait 29 noms à FAUX pour en gagner 6 vrais :
//  le faux couvert du LAUF 3, à l'échelle. On lit donc la variable À LA MAIN,
//  nom par nom, et l'instrument ne rejoue QUE ce qu'il peut rejouer : le lieu
//  et l'écriture.
// ============================================================
describe("LAUF 4 · K7 · une ancre que l'app construit", () => {
  const T = () => JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-LECTEUR-KONTROLLE.json"), "utf8"));

  it("⑦ chaque ancre construite porte son lieu ET son préfixe, et les deux se rejouent", () => {
    const d = Object.entries(T().decisions).filter(([, e]) => e.preuveGebaut);
    expect(d.length, "aucune ancre construite : ce banc ne garde rien").toBeGreaterThan(0);
    for (const [nom, e] of d) {
      expect(e.preuveGebaut.ort, nom).toMatch(/^src\/.+:\d+$/);
      expect(e.preuveGebaut.praefix, nom).toBeTruthy();
      const [datei, zeile] = [e.preuveGebaut.ort.slice(0, e.preuveGebaut.ort.lastIndexOf(":")), Number(e.preuveGebaut.ort.slice(e.preuveGebaut.ort.lastIndexOf(":") + 1))];
      const l = readFileSync(join(RACINE, datei), "utf8").split("\n")[zeile - 1] || "";
      expect(l, `${nom} : la ligne ne construit plus d'ancre`).toMatch(/data-(?:anker|testid|geste)=\{/);
      expect(l.includes(e.preuveGebaut.praefix), `${nom} : le préfixe « ${e.preuveGebaut.praefix} » n'est plus sur la ligne`).toBe(true);
    }
  });

  it("⑧ la preuve ne prétend PAS que la variable prend cette valeur", () => {
    // ce que l'instrument rejoue est le LIEU et l'ÉCRITURE ; la valeur se lit
    // à la main et se dit au motif. Le motif doit donc la nommer.
    const d = Object.entries(T().decisions).filter(([, e]) => e.preuveGebaut);
    for (const [nom, e] of d) {
      expect(String(e.motif), `${nom} : le motif ne dit pas quelle variable a été lue`).toMatch(/LA PREUVE EST LA VARIABLE, LUE/);
      expect(e.vocabulaire, nom).toBe("ancre-construite");
    }
  });

  it("⑨ une ligne qui ne construit plus rien RÉGRESSE, un déplacement DÉRIVE", () => {
    const t = T();
    const nom = Object.keys(t.decisions).find((n) => t.decisions[n].preuveGebaut);
    // ① le fichier ne porte plus rien de cette famille -> régression
    const mort = JSON.parse(JSON.stringify(t.decisions));
    mort[nom].preuveGebaut = { ort: "src/supabase.js:1", praefix: "ceci-nexiste-nulle-part-" };
    expect(pruefeTabelle(mort, ["kontrolle"], true).fehler.join(" ")).toContain("RÉGRESSION");
    // ② la ligne a bougé -> dérive nommée, et ça ne rougit pas
    const bouge = JSON.parse(JSON.stringify(t.decisions));
    const o = bouge[nom].preuveGebaut.ort;
    bouge[nom].preuveGebaut = { ...bouge[nom].preuveGebaut, ort: `${o.slice(0, o.lastIndexOf(":"))}:${Number(o.slice(o.lastIndexOf(":") + 1)) + 9}` };
    const g = pruefeTabelle(bouge, ["kontrolle"], true);
    expect(ohnePaie(g.fehler), "un déplacement ne doit pas rougir").toEqual([]);
    expect(g.abweichungen.join(" ")).toContain("dérive de l'ancre construite");
  });
});

// ============================================================
//  LA FENETRE DU DISPATCH LEGACY (14.10.2026, push 34).
//
//  `legacyVues` lit le dispatch du monolithe — `{view==="x"&&<Composant…>}` —
//  dans une fenetre de DOUZE lignes. Mesure du 14.10 : une vue sur 68 tombe a
//  cote, `abwesenheiten`, parce que son bloc s'ouvre sur un fragment `<>` suivi
//  d'un commentaire de huit lignes, et que son premier composant arrive
//  DIX-SEPT lignes plus bas (App.jsx:5859 -> :5876). Resultat : l'ecran
//  `abwesenheiten` ne resolvait AUCUNE racine, donc aucun de ses deux noms de
//  lecteur ne pouvait etre confronte a son arbre de rendu — la garde qui dit
//  « ce fichier de pose n'est pas dans l'arbre » restait muette pour eux.
//
//  LA REPARATION EST BORNEE PAR LA STRUCTURE ELLE-MEME : on lit jusqu'au
//  DISPATCH SUIVANT (`view===`), pas jusqu'a un nombre de lignes choisi au
//  hasard. Tout ce qui est entre deux dispatchs appartient au premier.
// ============================================================
describe("LAUF 4 · le dispatch du monolithe se lit jusqu'au dispatch suivant", () => {
  it("⑩ `abwesenheiten` resout sa racine, et les 68 vues du registre aussi", async () => {
    const { leseBaum, legacyVues, schirmWurzeln, schirmKontext } = await import("../../../scripts/v10/lauf4/leser-anker.mjs");
    const v = legacyVues(leseBaum());
    expect(v.get("abwesenheiten"), "la vue tombait a cote de la fenetre de 12 lignes").toBeTruthy();
    expect([...v.get("abwesenheiten")]).toContain("AbwesenheitenView");
    // et plus aucune vue du registre ne reste sans racine
    const INV = JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "APP-STRUKTUR-LAUF-4.json"), "utf8")).elemente;
    const ctx = schirmKontext();
    const sans = [];
    for (const e of INV.filter((x) => x.art === "ansicht" && !x.onglet)) {
      let w;
      try { w = schirmWurzeln(e.id, (e.profile || ["master"])[0], ctx); } catch { continue; }
      if (!w || !w.wurzeln || !w.wurzeln.length) sans.push(e.id);
    }
    expect(sans, `vues du registre sans racine : ${sans.join(" ")}`).toEqual([]);
  });
});

// ============================================================
//  « SANS ÉCRAN PAR DESSEIN » : UNE TROISIÈME PROPOSITION, ET SA GARDE
//  (14.10.2026, push 38 — décision de la coordination).
//
//  Trois noms de `kontrolle` sont lus sur ce que le Drehbuch lui-même déclare
//  SANS ÉCRAN : `objekt` (265 citations), `material-mitarbeiter-entfernt` (8),
//  `master-personalakte-trennen` (7). La coordination tranche : un geste que le
//  Drehbuch déclare sans écran se joue AU BANC SEUL et ne porte aucun
//  `lesen[].anker` — le joueur d'écran n'a rien à lire là où il n'y a pas
//  d'écran. Le retrait des 280 citations est une écriture du générateur, et
//  elle va chez K4 ; ma table, elle, doit les COMPTER À PART.
//
//  CE QUI SERAIT DANGEREUX SANS GARDE : « sans écran » deviendrait la sortie
//  par le haut de tout nom qu'on ne sait pas trancher. La proposition se PROUVE
//  donc comme les deux autres, et par la mesure : ou l'écran du lecteur ne
//  résout AUCUNE racine, ou son libellé dit lui-même qu'il n'y a pas d'écran.
//  Un nom dont tous les écrans se résolvent et dont aucun ne le dit est une
//  FAUTE — on ne déclare pas sans écran un écran qui existe.
// ============================================================
describe("LAUF 4 · « sans écran par dessein » se prouve comme les deux autres", () => {
  const T = () => JSON.parse(readFileSync(join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "ANKER-LECTEUR-KONTROLLE.json"), "utf8"));

  // REDATÉ LE 14.10 AU SOIR, ET C'EST UNE MESURE QUI L'A DÉPLACÉ. Ils étaient
  //  TROIS ; `objekt` est passé à « ancre à poser » quand l'instrument a appris
  //  à lire aussi le `ort` de chaque citation : 235 des 265 sont sans écran, et
  //  les 30 qui restent nomment un vrai chemin, bouton compris. Le banc ne
  //  recopie donc plus la liste des trois — il garde que `objekt` N'Y EST PLUS
  //  et pour quelle raison, sinon le jour où quelqu'un l'y remettrait, rien
  //  ne le dirait.
  it("⑪ les noms sans écran sont décidés, `objekt` n'en est plus, et `kontrolle` est à 100 %", () => {
    const t = T();
    const sans = Object.entries(t.decisions).filter(([, e]) => e.proposition === "ohne-schirm");
    expect(sans.map(([n]) => n).sort()).toEqual(["master-personalakte-trennen", "material-mitarbeiter-entfernt"]);
    expect(t.decisions.objekt.proposition, "`objekt` est redevenu « sans écran » : il a 30 citations sur un vrai chemin").toBe("ancre-a-poser");
    const d = dossier(["kontrolle"]);
    const sansDecision = d.out.filter((x) => !t.decisions[x.nom]);
    expect(sansDecision.map((x) => x.nom), "le lot n'est pas à 100 % de décidé").toEqual([]);
  });

  it("⑫ chacun porte sa preuve : l'écran ne résout pas, ou il dit lui-même qu'il n'y en a pas", () => {
    const t = T();
    const r = pruefeTabelle(t.decisions, ["kontrolle"], true);
    expect(ohnePaie(r.fehler), r.fehler.join(" ; ")).toEqual([]);
    for (const z of r.zeilen.filter((x) => x.proposition === "ohne-schirm")) {
      expect(z.preuveVerifiee.length, `${z.nom} : aucune preuve de « sans écran »`).toBeGreaterThan(0);
      // TROIS PREUVES, parce que le Drehbuch écrit le refus à trois endroits :
      //  l'écran ne résout rien, son libellé le dit, ou le `ort` de la citation le dit.
      for (const p of z.preuveVerifiee) expect(["aucune racine", "le Drehbuch le dit", "le Drehbuch le dit dans le `ort` de la citation"]).toContain(p.par);
    }
  });

  it("⑬ on ne déclare pas « sans écran » un écran qui existe", () => {
    const t = T();
    // `verlauf-zeile` est lu sur l'écran `verlauf`, qui se résout et porte 17 ancres.
    const faux = JSON.parse(JSON.stringify(t.decisions));
    faux["verlauf-zeile"] = { proposition: "ohne-schirm", motif: "x".repeat(90) };
    const g = pruefeTabelle(faux, ["kontrolle"], true);
    expect(g.fehler.join(" "), "un écran qui se résout doit refuser « sans écran »").toContain("verlauf-zeile");
  });
});
