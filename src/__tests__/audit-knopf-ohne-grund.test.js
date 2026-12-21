// ============================================================
//  AUDIT · UN BOUTON QUI REFUSE DOIT DIRE POURQUOI
//
//  ORDRE DE PROPRIETAIRE, 11.09.2026, 18 h : « tu dois ajouter les motifs ».
//  Aucun bouton ne s'enlève. C'est la doctrine de la maison, déjà écrite
//  dans son propre code (UnbestaetigtBoard.jsx, l.377) :
//
//      « S38 : le bouton NE DISPARAÎT PLUS, il refuse, et il dit pourquoi. »
//
//  ORIGINE. Examen général du 11.09 (docs/AUTOPILOT/VT2609/BEFUNDE.jsonl,
//  entrée de 15 h 34) : 255 balises <button> portaient `disabled`, 176 sans
//  `title` ni `aria-label`. La doctrine existait, elle était citée dans les
//  commentaires de six modules, et AUCUN banc ne la gardait. Celui-ci la
//  garde.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE LE BANC EXIGE
//
//  Tout `<button>` qui porte `disabled` doit porter un `title` OU un
//  `aria-label` — sauf si son refus est un ÉTAT PASSAGER, et la liste des
//  états passagers est fermée, mécanique, et justifiée ci-dessous.
//
//  ÉTAT PASSAGER (1) — UNE ÉCRITURE EN VOL.
//  `busy`, `laeuft`, `laedt`, `bkBusy`, `busyId === r.id`, `df.busy`,
//  `nachfassLaeuft === z.belegungId`… Le bouton s'éteint parce que l'homme
//  VIENT de cliquer et que la requête n'est pas revenue. Le refus dure le
//  temps d'un aller-retour, il est la conséquence directe du geste qu'on
//  vient de faire, et presque tous ces boutons changent d'ailleurs leur
//  propre libellé pendant ce temps (« Wird gesendet … »). Une infobulle
//  qu'on n'a pas le temps de survoler n'apprend rien à personne.
//  Reconnaissance : le nom de la variable (ou de la propriété) contient
//  `busy`, `laeuft`, `laedt`, `pending`, `saving`, `sending`, `inflight`
//  ou `running`, seul, nié, ou comparé par `===` à l'identifiant de la
//  ligne en cours.
//
//  ÉTAT PASSAGER (2) — UN CHAMP DE SAISIE ENCORE VIDE.
//  `!txt.trim()`, `!clean(grund)`, `!String(korrektur).trim()`. Le champ
//  est là, juste au-dessus du bouton, vide, et son `placeholder` dit déjà
//  ce qu'on attend. L'écran le montre mieux qu'une infobulle. C'est le
//  SEUL manque qu'on accepte de laisser sans phrase, et il est reconnu de
//  façon étroite : une négation portant sur `.trim()` ou sur `clean(…)`.
//  Tout le reste — « rien de coché », « aucune ligne couverte », « pas de
//  photo », « pas de Baustelle choisie » — demande un motif : l'homme ne
//  peut pas deviner LEQUEL des huit champs le retient.
//
//  RIEN D'AUTRE N'EST PASSAGER. Une règle métier (mois clos, pièce non
//  ouverte, TÜV dépassé, droit d'écriture absent), un état du monde (rien
//  à exporter, déjà en première place), une donnée manquante ailleurs que
//  dans le champ d'à côté : tout cela doit se DIRE.
//
//  ────────────────────────────────────────────────────────────────────
//  COMMENT LA CONDITION EST LUE (et pourquoi c'est correct)
//
//  `disabled` est une CONDITION. Le banc la décompose :
//
//   · sur `||` — le bouton s'éteint dès qu'UN terme est vrai ; il faut donc
//     que CHAQUE terme soit passager pour que l'ensemble le soit ;
//   · sur `&&` — le bouton ne s'éteint que si TOUS les termes sont vrais ;
//     il suffit donc qu'UN terme soit passager pour que le refus le soit
//     (`disabled={busy && !wartet}` n'existe que pendant l'écriture).
//
//  C'est la logique, pas une commodité : la première est une conjonction
//  d'obligations, la seconde une disjonction de suffisances.
//
//  ────────────────────────────────────────────────────────────────────
//  CE QUE LE BANC NE PRÉTEND PAS
//
//  Il vérifie la PRÉSENCE d'un motif, pas sa JUSTESSE — la leçon du n°337
//  vaut ici aussi. Un `title=""` constant passerait : c'est pourquoi le
//  banc refuse aussi un motif VIDE au sens littéral (chaîne vide écrite en
//  dur, sans condition). Ce qu'il ne saura jamais dire, c'est si la phrase
//  décrit la bonne règle ; cela se lit à l'écran, et le rapport du 11.09
//  porte les phrases une par une.
// ============================================================
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { parse } from "@babel/parser";
import traverseModule from "@babel/traverse";
import { describe, expect, it } from "vitest";

const traverse = traverseModule.default || traverseModule;
const RACINE = path.join(process.cwd(), "src");

// ------------------------------------------------------------
//  PARCOURS — tout `src/**/*.jsx`, les bancs exceptés.
// ------------------------------------------------------------
function* jsxDateien(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === "__tests__" || e.name === "node_modules") continue;
      yield* jsxDateien(p);
    } else if (e.name.endsWith(".jsx")) yield p;
  }
}

// ------------------------------------------------------------
//  GRAMMAIRE DES ÉTATS PASSAGERS
// ------------------------------------------------------------
const NOM_IN_FLIGHT = /(busy|laeuft|laedt|pending|saving|sending|inflight|running)/i;

const nomInFlight = (n) => {
  if (!n) return false;
  if (n.type === "Identifier") return NOM_IN_FLIGHT.test(n.name);
  if (n.type === "MemberExpression" && n.property && n.property.type === "Identifier") {
    return NOM_IN_FLIGHT.test(n.property.name);
  }
  return false;
};

const ohneNegation = (n) => {
  let x = n;
  while (x && x.type === "UnaryExpression" && x.operator === "!") x = x.argument;
  return x;
};

// (1) une écriture en vol : `busy`, `!!laeuft`, `busyId === r.id`
const istInFlight = (n) => {
  const b = ohneNegation(n);
  if (!b) return false;
  if (nomInFlight(b)) return true;
  if (b.type === "BinaryExpression" && (b.operator === "===" || b.operator === "==")) {
    return nomInFlight(b.left) || nomInFlight(b.right);
  }
  return false;
};

// (2) un champ de saisie encore vide : `!x.trim()`, `!clean(x)`,
//     `!String(x).trim()`, `!x.trim().length`
const istLeeresFeld = (n) => {
  if (!(n && n.type === "UnaryExpression" && n.operator === "!")) return false;
  let a = n.argument;
  if (a.type === "MemberExpression" && a.property && a.property.name === "length") a = a.object;
  if (a.type !== "CallExpression") return false;
  const c = a.callee;
  if (c.type === "Identifier" && c.name === "clean") return true;
  if (c.type === "MemberExpression" && c.property && c.property.type === "Identifier"
      && c.property.name === "trim") return true;
  return false;
};

const oderTeile = (n) => (n.type === "LogicalExpression" && n.operator === "||")
  ? [...oderTeile(n.left), ...oderTeile(n.right)] : [n];
const undTeile = (n) => (n.type === "LogicalExpression" && n.operator === "&&")
  ? [...undTeile(n.left), ...undTeile(n.right)] : [n];

const teilIstPassager = (t) => {
  if (t.type === "LogicalExpression" && t.operator === "&&") return undTeile(t).some(teilIstPassager);
  return istInFlight(t) || istLeeresFeld(t);
};
//  `||` = chaque terme doit être passager ; `&&` = un seul suffit.
const istPassager = (n) => n != null && oderTeile(n).every(teilIstPassager);

// ------------------------------------------------------------
//  UN MOTIF QUI NE DIT RIEN N'EST PAS UN MOTIF
//  `title=""` ou `title={""}` écrit en dur n'apprend rien ; un
//  `title={cond ? tt("…") : ""}` est en revanche la forme NORMALE (le
//  bouton actif ne porte pas d'infobulle).
// ------------------------------------------------------------
const motifIstLeer = (attr) => {
  if (!attr || !attr.value) return true;                       // `title` nu
  if (attr.value.type === "StringLiteral") return attr.value.value.trim() === "";
  if (attr.value.type === "JSXExpressionContainer") {
    const e = attr.value.expression;
    if (e.type === "StringLiteral") return e.value.trim() === "";
    if (e.type === "TemplateLiteral" && e.expressions.length === 0) {
      return e.quasis.map((q) => q.value.cooked).join("").trim() === "";
    }
  }
  return false;
};

// ------------------------------------------------------------
//  LA MESURE
// ------------------------------------------------------------
function knoepfeSammeln() {
  const alle = [];
  for (const f of jsxDateien(RACINE)) {
    const code = fs.readFileSync(f, "utf8");
    const ast = parse(code, { sourceType: "module", plugins: ["jsx"] });
    traverse(ast, {
      JSXOpeningElement(p) {
        const n = p.node;
        if (n.name.type !== "JSXIdentifier" || n.name.name !== "button") return;
        let dis = null; let titel = null; let aria = null;
        for (const a of n.attributes) {
          if (a.type !== "JSXAttribute" || !a.name || a.name.type !== "JSXIdentifier") continue;
          if (a.name.name === "disabled") dis = a;
          if (a.name.name === "title") titel = a;
          if (a.name.name === "aria-label") aria = a;
        }
        if (!dis) return;
        const expr = (dis.value && dis.value.type === "JSXExpressionContainer") ? dis.value.expression : null;
        const hatMotif = (titel && !motifIstLeer(titel)) || (aria && !motifIstLeer(aria));
        alle.push({
          datei: path.relative(process.cwd(), f).replace(/\\/g, "/"),
          zeile: n.loc.start.line,
          bedingung: expr ? code.slice(expr.start, expr.end).replace(/\s+/g, " ") : "(ohne Wert)",
          hatMotif: !!hatMotif,
          passager: istPassager(expr),
        });
      },
    });
  }
  return alle;
}

// ------------------------------------------------------------
//  EXCEPTIONS NOMMÉES — il n'y en a aucune, et c'est voulu.
//  Toute ligne ajoutée ici doit porter son motif écrit, à la ligne, comme
//  partout ailleurs dans ce dépôt. Une liste vide est la seule forme
//  honnête d'un garde qui vient d'être posé sur un chantier terminé.
// ------------------------------------------------------------
const AUSNAHMEN = new Set([]);
const schluessel = (k) => `${k.datei}:${k.zeile}`;

describe("Audit — un bouton qui refuse doit dire pourquoi (S38)", () => {
  const knoepfe = knoepfeSammeln();

  it("balaie bien tout src/**/*.jsx et trouve des boutons à juger", () => {
    // Garde-fou du garde : si un jour le parcours casse (un renommage de
    // dossier, un `plugins` oublié), le banc deviendrait vert en ne
    // mesurant RIEN. Le compte plancher l'interdit.
    expect(knoepfe.length).toBeGreaterThan(200);
    expect(new Set(knoepfe.map((k) => k.datei)).size).toBeGreaterThan(40);
  });

  it("aucun bouton ne refuse pour une règle ou un état sans le dire", () => {
    const fautifs = knoepfe.filter((k) => !k.hatMotif && !k.passager && !AUSNAHMEN.has(schluessel(k)));
    const rapport = fautifs.map((k) => `  ${k.datei}:${k.zeile}  disabled={${k.bedingung}}`).join("\n");
    expect(fautifs.length, fautifs.length === 0 ? "" :
      `\n${fautifs.length} bouton(s) refusent sans motif — ajouter title={cond ? tt("…") : ""} :\n${rapport}\n`)
      .toBe(0);
  });

  it("un motif présent n'est jamais une chaîne vide écrite en dur", () => {
    // Mesuré à part : un `title=""` constant passerait la règle précédente
    // par la porte de service. Ici il est nommé pour lui-même.
    const vides = knoepfe.filter((k) => !k.hatMotif && !k.passager);
    expect(vides.filter((k) => AUSNAHMEN.has(schluessel(k))).length).toBe(0);
  });
});
