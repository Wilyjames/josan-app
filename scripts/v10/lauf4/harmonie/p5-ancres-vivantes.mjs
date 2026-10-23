// ============================================================
//  LES ANCRES DES 42 PORTES SONT-ELLES ENCORE VIVANTES DANS LE CODE ?
//
//  POURQUOI AVANT LA PASSE D'ÉCRAN. Le registre `src/diagnose/
//  schirme-nach-abbildung.json` a été généré le 30.09 ; ma tête a bougé depuis.
//  Une ancre renommée ou retirée ferait dépenser un navigateur — denrée rare,
//  plancher de RAM à 500 Mo — pour apprendre à l'écran ce que la source dit
//  gratuitement. C'est la même leçon que mes 19 hôtes faux : ce qui se lit dans
//  le code ne se devine pas à l'écran.
//
//  CE QUE CE SCRIPT NE PROUVE PAS, et c'est important : qu'une ancre EXISTE au
//  code ne dit pas qu'elle est RENDUE, ni qu'elle OUVRE. Il écarte seulement
//  les ancres mortes. L'écran garde le dernier mot.
//
//  TROIS RÉSULTATS, parce qu'une ancre peut vivre sans être écrite en clair :
//    VIVANTE     le littéral est dans la source
//    COMPOSEE    elle est bâtie dans un gabarit (`data-anker={`x.${id}`}`) :
//                son préfixe est là, la fin vient d'une donnée. Elle vit, mais
//                son nom exact ne se lit pas au code — l'écran le dira.
//    MORTE       rien, ni littéral ni préfixe. Celle-là ferait échouer la passe
//                sur un geste qui n'existe plus.
//  Une absence annoncée comme « morte » sans avoir cherché le gabarit serait un
//  faux : un format qui ne colle pas se lit comme une absence.
//
//   node scripts/v10/lauf4/harmonie/p5-ancres-vivantes.mjs [--ecrire]
// ============================================================
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { join, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";
// Le JOUR vient d une seule implementation : .slice(0,10) sur toISOString()
// normalise au jour UTC et non au jour VECU — faux a 0 h et 1 h locales.
import { horodatage } from "./paquet-servi.mjs";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const FICHIER = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json");
const ECRIRE = process.argv.includes("--ecrire");

// Toute la source une fois en mémoire : 42 × plusieurs ancres feraient autant
// de balayages de disque.
const sources = [];
(function marcher(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    const p = join(d, e.name);
    if (e.isDirectory()) { if (!/^(node_modules|__tests__)$/.test(e.name)) marcher(p); continue; }
    if (!/\.(jsx|js)$/.test(e.name) || /\.test\.js$/.test(e.name)) continue;
    sources.push({ f: relative(W, p).split("\\").join("/"), t: readFileSync(p, "utf8") });
  }
})(join(W, "src"));

/** Où le littéral exact apparaît. */
const litteral = (a) => sources.filter((s) => s.t.includes(a)).map((s) => s.f);
/**
 * Le plus long préfixe de l'ancre qui existe dans un GABARIT. « wochenplan.
 * zelle.zusatz » absent en clair se retrouve peut-être en `wochenplan.zelle.`
 * suivi d'une donnée. On remonte segment par segment, et on rend ce qu'on a vu.
 */
const parGabarit = (a) => {
  const bouts = a.split(".");
  for (let n = bouts.length - 1; n >= 1; n -= 1) {
    const prefixe = bouts.slice(0, n).join(".") + ".";
    // Un gabarit a la forme `…${…}` : on cherche le prefixe SUIVI d une
    // interpolation ou d une concatenation, pas n importe ou dans le fichier.
    const re = new RegExp(prefixe.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?:\\$\\{|\" ?\\+|' ?\\+)");
    const ou = sources.filter((s) => re.test(s.t)).map((s) => s.f);
    if (ou.length) return { prefixe, ou };
  }
  return null;
};

const classer = (a) => {
  const l = litteral(a);
  if (l.length) return { etat: "VIVANTE", ou: l.slice(0, 3), combien: l.length };
  const g = parGabarit(a);
  if (g) return { etat: "COMPOSEE", prefixe: g.prefixe, ou: g.ou.slice(0, 3), combien: g.ou.length };
  return { etat: "MORTE", ou: [], combien: 0 };
};

// ------------------------------------------------------------
//  AUTOCONTRÔLE : l'instrument VOIT-IL une ancre morte ?
//
//  Mon relevé a rendu « 52 vivantes, 0 morte » du premier coup, et un relevé
//  qui dit toujours oui ne prouve rien. On le met donc devant des cas dont la
//  réponse est connue d'avance, dont deux qu'il DOIT refuser.
// ------------------------------------------------------------
if (process.argv.includes("--controle")) {
  const cas = [
    ["josan-tiroir.tor", "VIVANTE", "la seule ancre deja prouvee a l ecran"],
    ["wochenplan.raster", "VIVANTE", "porte 1 de telefon-hochformat-474"],
    //  TRAIN 3 (17.10.2026) : l adresse stockee App.jsx:5653 n a jamais ete
    //  juste (faux de 55, puis 61) — on designe par ce que la chose EST.
    ["lage.bilanz-tor", "VIVANTE", "l emplacement dans la Lage (le div data-anker lage.bilanz-tor, unique dans App.jsx)"],
    ["bilanz.tor", "VIVANTE", "la section du panneau (BilanzWoche.jsx:38)"],
    ["ancre-que-personne-na-jamais-ecrite-xyz", "MORTE", "inventee : l instrument DOIT la refuser"],
    ["wochenplan.zelle.ancre-inventee-xyz", "COMPOSEE|MORTE", "inventee sous un prefixe reel : jamais VIVANTE"],
  ];
  let fautes = 0;
  console.log("### AUTOCONTROLE de la relecture d ancres\n");
  for (const [a, attendu, pourquoi] of cas) {
    const r = classer(a);
    const bon = attendu.split("|").includes(r.etat);
    if (!bon) fautes += 1;
    console.log(`  ${bon ? "✔" : "✗ FAUTE"} ${a.padEnd(40)} ${r.etat.padEnd(10)} attendu ${attendu.padEnd(16)} ${pourquoi}`);
  }
  console.log(fautes ? `\n${fautes} FAUTE(S) : l instrument ne distingue pas une ancre vivante d une morte, son « 0 morte » ne vaut rien.` : "\nLes six cas tiennent : l instrument VOIT les vivantes et REFUSE les inventees.");
  process.exit(fautes ? 1 : 0);
}

const d = JSON.parse(readFileSync(FICHIER, "utf8"));
const bilan = { VIVANTE: 0, COMPOSEE: 0, MORTE: 0 };
const mortes = [];
for (const s of d.schirme || []) {
  if (!s.ouverture) continue;
  const portes = s.ouverture.portes || [];
  const releve = [];
  for (const [i, p] of portes.entries()) {
    const ancres = (p.anker || []).map((a) => ({ anker: a, ...classer(a) }));
    for (const x of ancres) bilan[x.etat] += 1;
    const mortesIci = ancres.filter((x) => x.etat === "MORTE").map((x) => x.anker);
    if (mortesIci.length === ancres.length && ancres.length) mortes.push(`${s.id} porte ${i + 1} (${p.sicht}) : ${mortesIci.join(", ")}`);
    releve.push({ porte: i + 1, sicht: p.sicht, ancres });
  }
  // Les ancres PROPRES du panneau : ce sont elles qui serviront de PREUVE. Une
  // preuve dont le critere est mort ne pourrait jamais etre satisfaite.
  const propres = (s.ouverture.ancres_du_panneau || []).map((a) => ({ anker: a, ...classer(a) }));
  const propresVives = propres.filter((x) => x.etat !== "MORTE").length;
  s.ouverture.ancres_relues = {
    quand: horodatage().releve_le,
    a_la_tete: "relu dans la source de CET arbre, pas dans le registre du 30.09",
    portes: releve,
    ancres_du_panneau: propres,
    critere_de_preuve_tient: propresVives > 0,
    note: propresVives > 0
      ? `${propresVives} des ${propres.length} ancres propres vivent au code : le critere de preuve peut etre satisfait.`
      : "AUCUNE ancre propre ne vit au code : le critere de preuve ne pourrait JAMAIS etre satisfait, et un echec a l ecran ne voudrait rien dire. A dire avant de mesurer.",
  };
}

console.log("### LES ANCRES DES PORTES, RELUES A MA TETE\n");
console.log(`ancres de porte : VIVANTE ${bilan.VIVANTE} · COMPOSEE ${bilan.COMPOSEE} · MORTE ${bilan.MORTE}`);
console.log(`\nportes dont TOUTES les ancres sont mortes (elles feraient echouer la passe pour rien) : ${mortes.length}`);
for (const m of mortes) console.log("   ✗ " + m);
const sansCritere = (d.schirme || []).filter((s) => s.ouverture && !s.ouverture.ancres_relues.critere_de_preuve_tient);
console.log(`\nP5 dont AUCUNE ancre propre ne vit (critere de preuve impossible) : ${sansCritere.length}`);
for (const s of sansCritere) console.log(`   ✗ ${s.id} — ${(s.ouverture.ancres_du_panneau || []).join(", ") || "(le registre ne lui donne aucune ancre propre)"}`);
const composees = (d.schirme || []).filter((s) => s.ouverture && (s.ouverture.ancres_relues.portes || []).some((p) => p.ancres.some((a) => a.etat === "COMPOSEE")));
console.log(`\nP5 dont une ancre de porte est COMPOSEE (son nom exact ne se lit pas au code) : ${composees.length}`);
for (const s of composees) {
  const a = s.ouverture.ancres_relues.portes.flatMap((p) => p.ancres).filter((x) => x.etat === "COMPOSEE");
  console.log(`   · ${s.id.padEnd(28)} ${a.map((x) => x.anker + " → gabarit « " + x.prefixe + "${…} » dans " + x.ou[0]).join(" ; ")}`);
}
if (ECRIRE) { writeFileSync(FICHIER, JSON.stringify(d, null, 1) + "\n", "utf8"); console.log("\nP5-A-OUVRIR.json reecrit · les ancres relues sont dans chaque ligne"); }
