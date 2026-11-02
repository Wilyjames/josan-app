// ============================================================
//  DÉFAUT n°464 — UNE `const` LUE AVANT SA LIGNE : L'ÉCRAN MEURT, ET AUCUN
//  BANC NE LE VOIT.
//
//  07.10.2026, mesuré en production sur le commit eedbc936 : l'onglet WhatsApp
//  ne s'affichait plus du tout. `const nOk = names.filter(istGruen)` tombait
//  vingt-cinq lignes AVANT `const istGruen = …`. Une `const` n'est pas hissée :
//  la lire avant sa ligne lève « Cannot access 'istGruen' before
//  initialization », et React n'affiche rien.
//
//  POURQUOI RIEN NE L'A VU, et c'est le vrai sujet de ce banc. Les quelque
//  deux mille cas de la maison lisent le TEXTE des fichiers — ils cherchent
//  une phrase, une forme, un compteur. Aucun n'EXÉCUTE le corps d'un composant
//  de `legacy/App.jsx` : il faudrait monter un monolithe de dix-neuf mille
//  lignes avec son magasin, sa session et son Supabase. Le défaut a donc
//  traversé le lint (la règle `no-use-before-define` n'est pas activée : elle
//  rend trente-quatre signalements, presque tous légitimes — une closure qui
//  lit une valeur déclarée plus bas est appelée APRÈS, et ne risque rien), les
//  bancs, et la revue.
//
//  CE QUE CE BANC MESURE, ET CE QU'IL NE MESURE PAS. Il ne monte PAS React :
//  ce n'est donc pas un rendu, et il ne prouve pas qu'un écran s'affiche. Il
//  mesure LE CAS EXACT qui tue un composant au premier rendu, et lui seul :
//  l'initialiseur d'une déclaration du corps qui lit une déclaration ÉCRITE
//  PLUS BAS dans le même corps, hors de toute fonction imbriquée. Hors closure,
//  cette lecture est synchrone et garantie : elle lèvera, à chaque rendu, sans
//  exception. C'est pourquoi ce banc n'a pas de seuil et pas d'exception : il
//  exige ZÉRO, là où la règle d'eslint en tolérerait trente-quatre.
//
//  Il couvre TOUS les composants du fichier, pas seulement celui qui a payé.
//
//  MESURE DIFFÉRENTIELLE, celle qui vaut plus que « le banc est vert ». Le
//  même balayage, joué sur `git show eedbc936:src/legacy/App.jsx` — le commit
//  qui portait le défaut :
//      fonctions parcourues : 1176 · fautes : 1
//        WhatsAppExport l.10917 : « nOk » lit « istGruen », déclaré l.10942
//  Une seule faute dans mille cent soixante-seize fonctions, et c'est
//  exactement celle qui a tué l'écran. Sur la tête d'aujourd'hui : zéro.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";

const traverse = traverseModule.default || traverseModule;

const DATEIEN = [
  "../legacy/App.jsx",
  "../modules/bestaetigung/components/UnbestaetigtBoard.jsx",
  "../modules/projekte/components/AkteAnsicht.jsx",
];

/** Les fonctions imbriquées : ce qu'elles lisent est lu PLUS TARD, quand tout
 *  le corps a été évalué. Une closure qui nomme une valeur déclarée plus bas
 *  est licite, et c'est le cas le plus courant du fichier — la confondre avec
 *  le défaut rendrait ce banc inutilisable. */
const IST_FUNKTION = new Set([
  "FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression",
  "ObjectMethod", "ClassMethod",
]);

/** Les lectures SYNCHRONES d'un nœud : on descend partout SAUF dans les corps
 *  de fonctions. */
function gelesenNamen(knoten) {
  const namen = [];
  const gehe = (n) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { n.forEach(gehe); return; }
    if (!n.type) return;
    if (IST_FUNKTION.has(n.type)) return;              // appelée plus tard
    if (n.type === "Identifier") { namen.push({ name: n.name, zeile: n.loc && n.loc.start.line }); return; }
    // Une propriété d'objet (`a.istGruen`) ou une clé (`{ istGruen: 1 }`)
    // n'est pas une lecture de variable.
    // 08.10.2026 (chaine 7b) : `x?.id` est un OptionalMemberExpression ; sa
    // propriete n'est pas plus une lecture que celle de `x.id`. Le banc lisait
    // « id » dans `maByName(…)?.id` et accusait une const declaree plus bas.
    if (n.type === "MemberExpression" || n.type === "OptionalMemberExpression") { gehe(n.object); if (n.computed) gehe(n.property); return; }
    if (n.type === "ObjectProperty") { if (n.computed) gehe(n.key); gehe(n.value); return; }
    for (const k of Object.keys(n)) {
      if (k === "loc" || k === "start" || k === "end" || k === "leadingComments"
        || k === "trailingComments" || k === "innerComments") continue;
      gehe(n[k]);
    }
  };
  gehe(knoten);
  return namen;
}

/** Les `const`/`let` d'un corps de fonction, dans l'ordre, avec ce que leur
 *  initialiseur lit SYNCHRONEMENT. */
function tdzFehler(korper, wer, datei) {
  const fehler = [];
  const deklariert = new Map();           // nom → ligne de SA déclaration
  const schritte = [];
  for (const satz of (korper && korper.body) || []) {
    if (satz.type !== "VariableDeclaration" || satz.kind === "var") continue;
    for (const d of satz.declarations) {
      if (!d.id || d.id.type !== "Identifier") continue;
      schritte.push({ name: d.id.name, zeile: d.id.loc.start.line, init: d.init });
    }
  }
  for (const s of schritte) deklariert.set(s.name, s.zeile);
  for (const s of schritte) {
    for (const g of gelesenNamen(s.init)) {
      const wo = deklariert.get(g.name);
      if (wo == null || wo <= s.zeile) continue;        // déclarée avant : licite
      fehler.push(`${datei} · ${wer} l.${s.zeile} : « ${s.name} » lit « ${g.name} », déclaré l.${wo}`);
    }
  }
  return fehler;
}

function balayen(relativ) {
  const quelle = readFileSync(new URL(relativ, import.meta.url), "utf8");
  const ast = parse(quelle, { sourceType: "module", plugins: ["jsx"], errorRecovery: false });
  const fehler = [];
  let gesehen = 0;
  traverse(ast, {
    Function(pfad) {
      const n = pfad.node;
      if (!n.body || n.body.type !== "BlockStatement") return;
      const name = (n.id && n.id.name)
        || (pfad.parent && pfad.parent.type === "VariableDeclarator" && pfad.parent.id && pfad.parent.id.name)
        || "(anonyme)";
      gesehen += 1;
      fehler.push(...tdzFehler(n.body, name, relativ.replace("../", "src/")));
    },
  });
  return { fehler, gesehen };
}

describe("n°464 · aucune const n'est lue avant sa ligne", () => {
  for (const datei of DATEIEN) {
    it(`${datei.replace("../", "")} — zéro lecture avant déclaration, hors closure`, () => {
      const { fehler, gesehen } = balayen(datei);
      // Le garde doit AVOIR REGARDÉ. Un parcours qui ne voit aucune fonction
      // rendrait « zéro faute » sans rien mesurer — c'est le faux vert que ce
      // dépôt traque depuis le n°97.
      expect(gesehen, `${datei} : aucune fonction parcourue, le garde est aveugle`)
        .toBeGreaterThan(5);
      expect(fehler, fehler.join("\n")).toEqual([]);
    });
  }

  it("le garde ATTRAPE le défaut du 07.10 quand on le lui remet sous les yeux", () => {
    // Sans ce cas, « zéro faute » ne prouverait rien : un balayage cassé rend
    // zéro aussi. On lui donne le code EXACT de eedbc936, réduit à son os.
    const schlecht = `
      function WhatsAppExport(props) {
        const names = props.names;
        const nOk = names.filter(istGruen).length;
        const zustandVon = (n) => ({ offen: 0 });
        const istGruen = (n) => zustandVon(n).offen === 0;
        return nOk;
      }`;
    const ast = parse(schlecht, { sourceType: "module", plugins: ["jsx"] });
    const gefunden = [];
    traverse(ast, {
      Function(pfad) {
        if (pfad.node.body && pfad.node.body.type === "BlockStatement")
          gefunden.push(...tdzFehler(pfad.node.body, "WhatsAppExport", "probe"));
      },
    });
    expect(gefunden.length, "le défaut du 07.10 doit être vu").toBeGreaterThan(0);
    expect(gefunden.join(" ")).toContain("istGruen");
  });

  it("…et il LAISSE PASSER la closure, qui est licite", () => {
    // Une fonction qui nomme une valeur déclarée plus bas est appelée APRÈS
    // l'évaluation du corps : elle ne risque rien. Confondre les deux rendrait
    // ce banc inutilisable — c'est pour cette raison exacte que la règle
    // d'eslint reste éteinte dans ce dépôt.
    const gut = `
      function Schirm() {
        const handler = () => spaeter(1);
        const spaeter = (n) => n + 1;
        return handler;
      }`;
    const ast = parse(gut, { sourceType: "module", plugins: ["jsx"] });
    const gefunden = [];
    traverse(ast, {
      Function(pfad) {
        if (pfad.node.body && pfad.node.body.type === "BlockStatement")
          gefunden.push(...tdzFehler(pfad.node.body, "Schirm", "probe"));
      },
    });
    expect(gefunden, gefunden.join("\n")).toEqual([]);
  });
});
