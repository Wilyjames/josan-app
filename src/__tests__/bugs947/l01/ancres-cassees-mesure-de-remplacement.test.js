// ============================================================
//  BUGS-947 · L01 · LES ANCRES DE TEXTE QUE MES CORRECTIONS ONT CASSEES
//
//  CINQ BANCS HORS DE MON PERIMETRE citent mot pour mot une ligne de
//  App.jsx que j'ai remplacee. Ils sont VERTS sur origin/bugs947/base et
//  ROUGES sur ma branche. Mesure faite, les deux cotes :
//
//      5 fichiers verts sur la base (72 mesures), 6 cas rouges chez moi.
//
//  Je ne les modifie pas : ils sont hors de mon perimetre, et le recalage
//  des ancres appartient a la coordination. Mais « effacer une mesure
//  n'est pas reparer un defaut » : je dois donc PROUVER, chez moi, que
//  le comportement que chacun gardait est toujours assure. C'est ce que
//  fait ce fichier, un cas par assertion cassee.
//
//  LA LISTE, pour le routage (elle est aussi dans RAPPORT-L01.md) :
//
//  ① lauf4/d2-sakra-anschreiben-ohne-pforte
//       « LE SEUIL : setMsgs (App.jsx:1975) ne prend qu'une VALEUR —
//         une fonction irait au miroir »
//       CE BANC DECRIVAIT LE DEFAUT ET NOMMAIT LE REMEDE. Il doit etre
//       retourne : la propriete est desormais l'inverse de ce qu'il dit.
//
//  ② agenten-urgence-zwei-welten-an-der-tuer
//       « ④ un compte Mitarbeiter n'entre jamais dans la Disposition »
//       Forme perimee : la garde a gagne `routedRef.current=true` (S013-6,
//       le refus de monde repartait a chaque mise a jour).
//
//  ③ agenten-konf2-S38-die-prokura-des-tauschs
//       « l'ordre est : verdict (pur) -> porte -> plan -> magasin »
//       CELUI-CI N'EST PAS UNE FORME PERIMEE, C'EST UN CHOIX A TRANCHER.
//       Voir le cas ③ plus bas : S028-5 inverse exprès les deux dernieres
//       etapes. La coordination doit choisir, pas moi.
//
//  ④ agenten-r22-stammdaten-spur-und-waisen (2 cas)
//       Le banc TRANCHE le corps de `upd` par son ancienne signature non
//       asynchrone. `upd` est devenu `async` (il attend l'ecriture avant
//       d'annoncer), donc la tranche rend la CHAINE VIDE et toutes ses
//       assertions echouent a vide : `expected '' to contain ...`.
//       Ce n'est pas le journal qui a disparu, c'est le decoupage.
//
//  ⑤ n419-zwei-uhren-ein-radar
//       « ① KETTE — Bestand & Radar ne fige plus heute a minuit »
//       Forme perimee : le memo a gagne son battement de minute.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { quelle } from "../../_quelle.js";   // T36 : App.jsx + écrans sortis (Stammdaten…)

const APP = quelle();

describe("① le miroir ne recoit JAMAIS une fonction (d2-sakra)", () => {
  const ligne = (APP.match(/^.*const setMsgs=.*$/m) || [""])[0];

  it("setMsgs resout la mise a jour AVANT d'ecrire le miroir", () => {
    expect(ligne).toMatch(/frischerWert\(frisch,"msgs",v\)/);
    // La valeur ecrite dans le miroir est la valeur RESOLUE, pas `v`.
    expect(ligne).toMatch(/spiegelSchreiben\("state:msgs",n\)/);
    expect(ligne).not.toMatch(/spiegelSchreiben\("state:msgs",v\)/);
  });

  it("les neuf enveloppes a miroir passent toutes par la resolution", () => {
    for (const s of ["msgs", "lnState", "abschluss", "showroom",
      "antraege", "lohn", "waState", "dispoMsgs", "ist"]) {
      const l = (APP.match(new RegExp("^.*const set" + s[0].toUpperCase()
        + s.slice(1) + "=.*$", "m")) || [""])[0];
      expect(l, `set${s} ne resout pas sa valeur`).toMatch(/frischerWert\(/);
    }
  });

  it("aucune enveloppe n'ecrit `v` au miroir apres avoir resolu `n`", () => {
    const mauvais = APP.match(/frischerWert\([^)]*\);[^\n]*spiegelSchreiben\("state:[a-zA-Z]+",v\)/g);
    expect(mauvais).toBe(null);
  });
});

describe("② un compte Mitarbeiter n'entre jamais dans la Disposition (urgence ④)", () => {
  const ligne = (APP.match(/^.*kontoWelt!==WELT_MA.*$/m) || [""])[0];

  it("la garde refuse, nomme son motif, et SORT", () => {
    expect(ligne).toMatch(/if\(kontoWelt!==WELT_MA\)\{/);
    expect(ligne).toMatch(/onWeltVerweigert\("kein_dispo"\)/);
    expect(ligne).toMatch(/return;\}/);
  });

  it("ce qui s'y est ajoute est la marque de routage, et rien d'autre", () => {
    // S013-6 : le refus de monde pouvait repartir a chaque mise a jour,
    // `routedRef` n'etait pose que sur l'AUTRE chemin.
    expect(ligne).toMatch(/routedRef\.current=true;/);
    const dedans = ligne.slice(ligne.indexOf("{") + 1, ligne.lastIndexOf("}"));
    expect(dedans.replace(/routedRef\.current=true;/, ""))
      .toBe('if(onWeltVerweigert)onWeltVerweigert("kein_dispo");return;');
  });
});

describe("③ l'ordre du tausch — S028-5 inverse les DEUX DERNIERES etapes", () => {
  const iVerdikt = APP.indexOf("verdikt=tauschImPlan(JSON.parse");
  const iTor = APP.indexOf("const torFehler=tauschAntwortFehler(");
  const iThrow = APP.indexOf("if(torFehler)throw new Error(torFehler);");
  const iMagasin = APP.indexOf("await bestaetigungRepository.antwort({");
  // SIM5 T4 : depuis O1 0c3febb74 le plan s'ecrit par le TAG de la semaine (`updateWeek(r.weekTag,…)`) et non plus par sa place `i` ; meme ecriture, meme ordre. Les reperes suivent la source, sans s'elargir.
  // M3 dispo-verw-fix-1208 (08.12, constat 5) : le plan s'écrit avec le 4e argument ; le repère suit la source.
  const iPlan = APP.indexOf("planEcht=tauschImPlan(w,r,ma.name,{maId:ma.id,vonName:a.name,vonMaId:a.mitarbeiterId});");

  it("les quatre reperes existent", () => {
    for (const [n, i] of [["verdikt", iVerdikt], ["porte", iTor],
      ["throw", iThrow], ["magasin", iMagasin], ["plan", iPlan]])
      expect(i, `repere ${n} introuvable`).toBeGreaterThan(0);
  });

  it("CE QUE LE BANC GARDAIT VRAIMENT TIENT : la porte juge AVANT le plan", () => {
    expect(iVerdikt).toBeLessThan(iTor);
    expect(iTor).toBeLessThan(iPlan);
    expect(iThrow).toBeLessThan(iPlan);
  });

  it("le plan ne s'ecrit qu'a UN endroit, donc l'ordre veut encore dire quelque chose", () => {
    expect(APP.split("planEcht=tauschImPlan(w,r,ma.name,{maId:ma.id,vonName:a.name,vonMaId:a.mitarbeiterId});").length - 1).toBe(1);
  });

  // M3 dispo-verw-fix-1208 (08.12) : la coordination a tranché l'inverse (constat 5) — plan d'abord, confirmé, puis le magasin ;
  // un refus du magasin remet la case (planZurueck). L'intention de S028-5 (jamais un échange montré sans confirmation) tient.
  it("CE QUI A CHANGE (08.12) : le magasin attend le plan CONFIRMÉ, et son refus remet le plan", () => {
    expect(iPlan).toBeLessThan(iMagasin);
    expect(APP.indexOf("await planTuer.warten(r.weekTag,planSeit)")).toBeLessThan(iMagasin);
    expect(APP).toMatch(/\}\)\.catch\(e=>\{planZurueck\(\);throw e;\}\);\};/);
  });

  it("LA QUESTION POUR LA COORDINATION est nommee, pas enterree", () => {
    // Les deux intentions sont legitimes et s'excluent sans transaction :
    //   S028-5        : ne pas montrer un echange que le magasin a refuse.
    //   banc S38      : plan avant magasin.
    // Deux ecritures, aucune transaction : un sens laisse une fenetre, et
    // l'autre aussi. J'ai garde S028-5 parce que la fenetre qu'il ferme
    // MENT A L'ECRAN, tandis que celle qu'il ouvre (magasin ecrit, plan
    // non rafraichi) se corrige a la lecture suivante. Si la coordination
    // tranche l'inverse, le geste est d'une ligne et je le refais.
    // 08.12 (M3, constat 5) : la coordination a tranché l'inverse — mesuré dans le nouveau sens.
    expect(iPlan < iMagasin).toBe(true);
  });
});

describe("④ la trace des Stammdaten est intacte (r22 — la tranche, pas le journal)", () => {
  const i = APP.indexOf("const upd=async(id,f,v)=>{");
  const corps = APP.slice(i, APP.indexOf("const add=()=>{", i));

  it("`upd` existe et il est devenu asynchrone", () => {
    expect(i).toBeGreaterThan(0);
    expect(corps.length).toBeGreaterThan(200);
  });

  it("il ecrit par mitarbeiterSchreiben, avec la valeur fraiche", () => {
    expect(corps).toMatch(/mitarbeiterSchreiben\(/);
  });

  it("le changement d'adresse retire bien la distance", () => {
    expect(corps).toContain("distanzRepository.adresseGeaendert");
  });

  it("le changement de fiche entre au journal", () => {
    expect(corps).toContain("logEreignis({domaene:\"stammdaten\",aktion:\"mitarbeiter_geaendert\"");
  });

  it("et l'echec d'ecriture se dit", () => {
    expect(corps).toContain("schreibFehlerText");
  });
});

describe("⑤ une seule horloge pour le radar, et elle ne se fige pas (n419)", () => {
  const ligne = (APP.match(/^.*const heute=useMemo\(\(\)=>new Date\(\).*$/m) || [""])[0];

  it("le memo existe toujours, et c'est bien une seule horloge", () => {
    expect(ligne).toMatch(/const heute=useMemo\(\(\)=>new Date\(\),\[/);
    expect(APP.split("const heute=useMemo(()=>new Date()").length - 1).toBe(1);
  });

  it("il garde ses deps d'origine — le radar lit la MEME horloge", () => {
    expect(ligne).toContain("mat.inventar");
    expect(ligne).toContain("mat.bewegungen");
    expect(ligne).toContain("data.weeks");
  });

  it("CE QUI S'Y EST AJOUTE : un battement de minute, donc minuit passe", () => {
    expect(ligne).toContain("uhrTick");
    expect(ligne).toMatch(/setInterval\(\(\)=>setUhrTick\(x=>x\+1\),60000\)/);
    expect(ligne).toMatch(/return\(\)=>clearInterval\(t\);/);
  });
});
