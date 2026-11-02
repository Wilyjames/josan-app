// LES PORTES DONT LE REFUS NE PEUT PAS ÊTRE PROUVÉ AUJOURD'HUI —
//   node _outils/nav-qui-ecrit.mjs
//
// CET OUTIL A CHANGÉ DE SUJET EN COURS DE ROUTE, ET C'EST LE SUJET QUI A GAGNÉ. Je l'ai écrit pour
// traquer un défaut que je croyais avoir trouvé : un `klick` marqué `nav: true` qui écrit, puisque
// `schreibt()` (schritte.mjs:130-131) tient qu'un clic `nav` n'écrit pas, que le jeu à blanc JOUE
// tout pas qui n'écrit pas (spielen.mjs:284-291), et qu'un gabarit sans ancre d'action laisse tous
// les gestes de REFUS de sa porte fautifs (`ankerAusSchritten`, schritte.mjs:228-233).
//
// J'AI CORRIGÉ DEUX GABARITS SUR CETTE BASE, MESURÉ +3 JOUABLES / 0 RÉGRESSION, PUIS J'AI TOUT
// ANNULÉ — et la raison est la seule chose qui compte ici. `bestLiefern` (VerwaltungBereich.jsx:2523)
// ouvre une `frage()` AVANT d'écrire : le clic n'écrit donc pas, et `nav: true` disait vrai. Mon
// « +3 » aurait été payé au banc : `verbotSpielen` clique l'ancre d'action UNE FOIS (spielen.mjs:410)
// quand le geste n'a pas de pas propres, ne lit que les toasts err/warn et les ancres `-refus`
// (seite.mjs:716-722) — une boîte de question n'est ni l'un ni l'autre — donc `uiUrteil` rend
// « angenommen » (verbot.mjs:125) et `verbotVerdikt` rend **FAIL classe B**, « l'interface laisse
// jouer l'action interdite » (verbot.mjs:141). J'aurais transformé trois fautes honnêtes en trois
// ROUGES de banc, et gonflé le thermomètre au passage.
//
// CE QUE L'OUTIL MESURE DONC VRAIMENT. ① Les portes dont le bouton d'action OUVRE UNE QUESTION : un
// `nav` suivi d'un `bestaetige` ou d'un `fuelle` sur `.frage-box`, sans écriture entre les deux.
// Leur refus n'est PAS prouvable aujourd'hui, et ce n'est pas un défaut de gabarit : la maison
// écrit elle-même qu'une question « se répond par bestaetige, elle ne se ferme pas »
// (seite.mjs:842-859), mais `verbotSpielen` ne la répond pas. La réparation est chez la maison
// (répondre la `.frage-box` ouverte avant de juger), ou dans les pas propres du geste. PAS DANS LE
// CATALOGUE : je ne peux pas y faire mieux que de laisser la faute honnête.
// ② Les gabarits qui cliquent sans aucune ancre d'action : à relire un par un, parce qu'un gabarit
// qui n'ouvre qu'un écran est légitime (la porte écrit à l'arrivée).
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const D = join(R, "scripts/v10/lauf4/ecran/rezepte");
const ART = ["geh", "klick", "doppelklick", "fuelle", "waehle", "lade", "zeichne", "taste", "bestaetige", "warte", "lies"];
const artDe = (s) => ART.find((k) => k in s);
const ECRIT_SANS_NAV = (s) => { const a = artDe(s); return a === "klick" ? !s.nav : ["doppelklick", "fuelle", "waehle", "lade", "zeichne", "taste", "bestaetige"].includes(a); };
const QUESTION = (s) => artDe(s) === "bestaetige" || (artDe(s) === "fuelle" && /\.frage-box/.test(s.fuelle || ""));
const un = [], deux = [];
for (const f of readdirSync(D).filter((x) => x.endsWith(".json"))) {
  const d = JSON.parse(readFileSync(join(D, f), "utf8"));
  const pas = d.schritte || [];
  for (const [i, s] of pas.entries()) {
    if (s.nav !== true || typeof s.klick !== "string") continue;
    const suite = pas.slice(i + 1);
    const q = suite.findIndex(QUESTION);
    if (q === -1) continue;
    // si un AUTRE pas qui écrit s'intercale entre le clic et la question, c'est lui l'action
    if (suite.slice(0, q).some(ECRIT_SANS_NAV)) continue;
    un.push({ fam: d.familie, tor: (d.toren || []).join(","), i, sel: s.klick, q: artDe(suite[q]) });
  }
  // ② l'ancre d'action du gabarit, calculée comme ankerAusSchritten
  let anc = null;
  for (let i = pas.length - 1; i >= 0; i--) { const s = pas[i], a = artDe(s);
    if (a && ECRIT_SANS_NAV(s) && typeof s[a] === "string") { anc = s[a]; break; } }
  if (!anc && pas.some((s) => artDe(s) === "klick" || artDe(s) === "doppelklick"))
    deux.push({ fam: d.familie, tor: (d.toren || []).join(","), pas: JSON.stringify(pas).slice(0, 160) });
}
// COMBIEN DE GESTES DE REFUS SONT EN JEU, ET DE QUEL CÔTÉ ILS TOMBENT. L'ancre d'action d'un gabarit
// de cette famille est celle du DERNIER pas qui écrit : quand un `fuelle ".frage-box …"` suit le
// clic, c'est LE CHAMP DE LA BOÎTE qui devient l'ancre d'action. `verbotSpielen` la cherche sans
// jamais ouvrir la boîte, ne la trouve pas, et `uiUrteil` rend « aktion-fehlt » (verbot.mjs:118),
// donc le verdict est PASS — « refusé par l'interface ». LE REFUS PASSE PARCE QUE LE CHAMP D'UNE
// BOÎTE FERMÉE EST ABSENT, pas parce que la porte refuse : c'est un faux acquis, et il est VERT.
// Quand aucun `fuelle` ne suit (le cas de psaBestellungLiefern), il n'y a aucune ancre d'action et
// les gestes de refus sont FAUTIFS — une faute honnête, qui ne trompe personne.
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const refusDe = new Map();
for (const g of gesten) if (g.tor && g.erwartet && g.erwartet.ergebnis !== "ok") refusDe.set(g.tor, (refusDe.get(g.tor) || 0) + 1);
let vert = 0, honnete = 0;
for (const x of un) { const n = (x.tor.split(",").reduce((s, t) => s + (refusDe.get(t) || 0), 0));
  x.refus = n; x.boite = x.q === "fuelle"; if (x.boite) vert += n; else honnete += n; }
console.log(`① ${un.length} porte(s) dont le bouton d'action OUVRE UNE QUESTION (nav suivi d'un bestaetige ou d'un fuelle .frage-box)`);
console.log(`   — « nav » y dit VRAI : le clic n'écrit pas, l'écriture est après la confirmation. Mais leur REFUS n'est pas`);
console.log(`   prouvable : verbotSpielen clique une fois (spielen.mjs:410) et ne répond pas la boîte, donc uiUrteil rend`);
console.log(`   « angenommen » (verbot.mjs:125) et le verdict est FAIL classe B (verbot.mjs:141). Réparation : chez la maison.\n`);
for (const x of un) console.log(`  ${x.fam} [pas ${x.i}] → ${x.q} · ${x.refus} geste(s) de refus · ${x.boite ? "ancre d'action = LE CHAMP DE LA BOÎTE : refus VERT pour la mauvaise raison" : "aucune ancre d'action : refus FAUTIF, faute honnête"}\n        porte ${x.tor}\n        ${x.sel.slice(0, 110)}`);
console.log(`\nBILAN DE ①   ${vert} geste(s) de refus PASSENT au banc parce que le champ d'une boîte fermée est absent (faux acquis VERTS)`);
console.log(`             ${honnete} geste(s) de refus sont FAUTIFS faute d'ancre d'action (fautes honnêtes)`);
console.log(`\n② ${deux.length} gabarit(s) qui CLIQUENT mais n'ont AUCUNE ancre d'action (tous leurs clics sont nav) — à relire un par un :`);
console.log(`   un gabarit qui n'ouvre qu'un écran est légitime (la porte écrit à l'arrivée), les autres ne le sont pas.\n`);
for (const x of deux) console.log(`  ${x.fam}\n        porte ${x.tor}\n        ${x.pas}`);
