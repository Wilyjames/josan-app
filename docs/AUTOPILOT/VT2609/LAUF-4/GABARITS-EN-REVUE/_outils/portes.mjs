// L'ÉTAT DU CATALOGUE, PAR PORTE — node _outils/portes.mjs [--rezepte <dossier>] [--json <sortie>]
//
// Le juge rend des GESTES ; le registre compte des PORTES. Cet outil fait le pont, en EXÉCUTANT
// le juge (jamais en lisant un chiffre écrit la veille) :
//   · les portes de la fenêtre : tout `tor` que porte un geste du Drehbuch ;
//   · écrite : une porte déclarée dans les `toren` d'un gabarit du catalogue ;
//   · fautes d'une porte : ses gestes en « aucune recette » + « essai interdit sans ancre »
//     (la définition du registre, PORTES-SANS-GABARIT.md).
// Il relit aussi le registre pour dire ce qui a bougé depuis sa dernière écriture, et range
// chaque porte à combler dans son groupe de prérequis. L'ORDRE EST V > IV > II > III > I > VI :
// au plus lourd de ses obstacles, jamais au plus léger (règle du PLAN-COMBLEMENT). Cet ordre
// n'est pas choisi ici, il est RETROUVÉ — c'est le seul qui redonne le partage publié du plan
// (48/150/102/30/38/15) depuis la colonne « cause » du registre ; mesuré, pas supposé.
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const R = process.cwd();
const { liesDrehbuch, DREHBUCH_DIR } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/geste-schema.mjs`).href);
const { pruefeFenster } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/pruefen.mjs`).href);
const { katalogLesen } = await import(pathToFileURL(`${R}/scripts/v10/lauf4/ecran/rezepte.mjs`).href);

const args = process.argv.slice(2);
const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
const REG = `${R}/scripts/v10/lauf4/ecran/rezepte/PORTES-SANS-GABARIT.md`;

const kat = katalogLesen(arg("--rezepte", undefined));
for (const f of kat.fehler) console.error(`gabarit refusé : ${f}`);
const declarees = new Map();                                  // porte -> [familles]
for (const r of kat.rezepte.values()) for (const t of r.toren || []) declarees.set(t, [...(declarees.get(t) || []), r.familie]);

const { gesten } = liesDrehbuch(DREHBUCH_DIR);
const portesFenetre = new Set(gesten.map((g) => g.tor).filter(Boolean));

const res = pruefeFenster(DREHBUCH_DIR, { katalog: kat.rezepte });
const parGeste = new Map(gesten.map((g) => [g.id, g]));
const fautes = new Map();                                     // porte -> nb de fautes du registre
const autres = new Map();                                     // porte -> nb d'autres fautes
for (const t of res.tage) for (const e of t.fehler) {
  const tor = (parGeste.get(e.id) || {}).tor;
  if (!tor) continue;
  for (const m of e.fehler) {
    const cpt = /^aucune recette d'écran|^essai interdit sans ancre/.test(m) ? fautes : autres;
    cpt.set(tor, (cpt.get(tor) || 0) + 1);
  }
}

// Le registre tel qu'il est écrit aujourd'hui
const txt = readFileSync(REG, "utf8").split("\n");
const section = (titre) => { const i = txt.findIndex((l) => l.startsWith(titre)); if (i < 0) return []; 
  const j = txt.findIndex((l, k) => k > i && l.startsWith("## ")); return txt.slice(i, j < 0 ? txt.length : j); };
const ligne = (l) => { const m = /^\| `([^`]+)` \| *(\d+) \| *([^|]*)\|/.exec(l); return m && { tor: m[1], fautes: Number(m[2]), cause: m[3].trim() }; };
const regSans = section("## Les portes sans gabarit").map(ligne).filter(Boolean);
const regDessein = section("## Non jouables par dessein").map(ligne).filter(Boolean);
const regEcrites = section("## Les portes qui ont leur gabarit")
  .map((l) => { const m = /^- `([^`]+)` \((\d+) fautes?\)/.exec(l); return m && { tor: m[1], fautes: Number(m[2]) }; }).filter(Boolean);

const dessein = new Set(regDessein.map((x) => x.tor));
const causeDe = new Map(regSans.map((x) => [x.tor, x.cause]));

// Le groupe de prérequis, au plus lourd des obstacles (PLAN-COMBLEMENT)
const ORDRE = [["v", "V"], ["iv", "IV"], ["ii", "II"], ["iii", "III"], ["i", "I"], ["vi", "VI"]];
const groupeDe = (cause) => {
  const c = new Set(String(cause).toLowerCase().replace(/\([^)]*\)/g, "").split(/[^a-z]+/).filter(Boolean));
  for (const [cl, g] of ORDRE) if (c.has(cl)) return g;
  return "VI";
};

// L'état MESURÉ, porte par porte
const etat = new Map();
for (const tor of [...portesFenetre].sort()) {
  const ecrite = declarees.has(tor);
  etat.set(tor, { tor, ecrite, familles: declarees.get(tor) || [], dessein: dessein.has(tor),
    fautes: fautes.get(tor) || 0, autresFautes: autres.get(tor) || 0,
    cause: causeDe.get(tor) || null, groupe: ecrite || dessein.has(tor) || !causeDe.has(tor) ? null : groupeDe(causeDe.get(tor)) });
}
const liste = [...etat.values()];
const ecrites = liste.filter((x) => x.ecrite);
const connue = (t) => causeDe.has(t) || dessein.has(t) || regEcrites.some((y) => y.tor === t);
const horsRegistreToutes = liste.filter((x) => !connue(x.tor));
const aCombler = liste.filter((x) => !x.ecrite && !x.dessein && connue(x.tor));
const parGroupe = new Map(ORDRE.map(([, g]) => [g, { portes: 0, fautes: 0 }]));
for (const x of aCombler) { const e = parGroupe.get(x.groupe); e.portes++; e.fautes += x.fautes; }

console.log(`### MESURÉ (juge exécuté, catalogue ${kat.rezepte.size} famille(s))`);
console.log(`gestes : ${res.anzahl} · jouables ${res.spielbar} · à blanc seulement ${res.nurTrocken} · à reprendre ${res.fehler}`);
console.log(`portes de la fenêtre : ${portesFenetre.size} · écrites ${ecrites.length} · non jouables par dessein ${liste.filter((x) => x.dessein).length} · à combler ${aCombler.length}`);
console.log(`hors registre : ${horsRegistreToutes.length} porte(s), dont ${horsRegistreToutes.filter((x) => x.fautes).length} avec au moins une faute du registre`);
console.log(`fautes du registre (aucune recette + essai interdit sans ancre) : ${[...fautes.values()].reduce((a, b) => a + b, 0)}`);
console.log(`\n| Prérequis | Portes | Fautes |\n|---|---|---|`);
for (const [, g] of ORDRE) console.log(`| ${g} | ${parGroupe.get(g).portes} | ${parGroupe.get(g).fautes} |`);

console.log(`\n### LE REGISTRE TEL QU'IL EST ÉCRIT`);
console.log(`sans gabarit ${regSans.length} · par dessein ${regDessein.length} · avec gabarit ${regEcrites.length} · total ${regSans.length + regDessein.length + regEcrites.length}`);

const ecritesPasAuRegistre = ecrites.filter((x) => !regEcrites.some((y) => y.tor === x.tor));
const registreDitSansMaisEcrite = regSans.filter((x) => etat.get(x.tor) && etat.get(x.tor).ecrite);
const registreDitEcriteMaisPas = regEcrites.filter((x) => etat.get(x.tor) && !etat.get(x.tor).ecrite);
const horsFenetre = [...regSans, ...regDessein, ...regEcrites].filter((x) => !portesFenetre.has(x.tor));
const horsRegistre = horsRegistreToutes.filter((x) => x.fautes > 0);
const fautesBougees = [...regSans, ...regDessein, ...regEcrites]
  .filter((x) => etat.has(x.tor) && etat.get(x.tor).fautes !== x.fautes)
  .map((x) => `${x.tor} : registre ${x.fautes} -> mesuré ${etat.get(x.tor).fautes}`);

const dis = (titre, xs, f = (x) => x.tor) => { console.log(`\n${titre} : ${xs.length}`); for (const x of xs.slice(0, 40)) console.log(`  ${f(x)}`); 
  if (xs.length > 40) console.log(`  … et ${xs.length - 40} autres`); };
dis("ÉCRITES mais rangées « sans gabarit » au registre", registreDitSansMaisEcrite);
dis("dites ÉCRITES au registre mais aucun gabarit ne les déclare", registreDitEcriteMaisPas);
dis("écrites et absentes de la liste « ont leur gabarit »", ecritesPasAuRegistre);
dis("au registre mais hors de la fenêtre (aucun geste ne les nomme)", horsFenetre);
dis("dans la fenêtre, hors du registre ET avec des fautes (à relever)", horsRegistre, (x) => `${x.tor} (${x.fautes} fautes)`);
dis("fautes qui ont bougé depuis l'écriture du registre", fautesBougees, (x) => x);

const dejaDeuxFois = [...declarees].filter(([, f]) => f.length > 1);
dis("portes déclarées par DEUX gabarits (elles s'annulent)", dejaDeuxFois, ([t, f]) => `${t} : ${f.join(", ")}`);

if (arg("--json")) { writeFileSync(arg("--json"), JSON.stringify({ portes: liste, parGroupe: Object.fromEntries(parGroupe) }, null, 1)); console.log(`\nécrit : ${arg("--json")}`); }
