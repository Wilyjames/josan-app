// ============================================================
//  V10 · LE WORTLAUT COMPILE (concept 7.1) — la couverture CALCULEE.
//
//  « Chaque entree du Wortlaut est liee mecaniquement a ses preuves.
//  La couverture cesse d'etre un registre tenu a la main : elle est
//  calculee. Une regle sans preuve est visible immediatement ; un code
//  qu'aucune regle ne couvre aussi. »
//
//  Zero token, zero jugement : le programme ENUMERE. Trois sources de
//  preuve par entree [→ (n) du Wortlaut :
//   · les bancs et le code livre qui citent « Wortlaut n » (git grep src) ;
//   · le Revier qui revendique l'entree a la table de repartition ;
//   · les dossiers de Reviere qui la citent.
//  Et l'autre sens : les modules de src/modules qu'AUCUNE citation du
//  Wortlaut ne touche — le code sans loi, nomme, jamais tu.
//
//  Usage : node scripts/v10/loi/wortlaut-abdeckung.mjs
//  Sortie : docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md
// ============================================================

import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { eintragMarken } from "../../wortlaut-registre.mjs";
import { istEinstieg } from "../moteur/einstieg.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const lire = (p) => readFileSync(join(repo, p), "utf8");

// ---- les entrees du Wortlaut — par l'AUTORITE du registre (n298 ⑭) ----
export function wortlautEintraege() {
  return eintragMarken(lire("docs/ANFORDERUNGEN-WORTLAUT.md"))
    .map((m) => ({ n: m.nummer, titel: m.kopf.slice(m.kopf.indexOf(")") + 1).trim() }))
    .sort((a, b) => a.n - b.n);
}

// ---- les citations d une entree dans le code livre, en UNE passe ----
//
//  01.10.2026 . QM3 — LE COMPILATEUR NE LISAIT QU UN DES DEUX MOTS DE LA
//  MAISON, ET DECLARAIT SANS PREUVE CE QUI ETAIT ECRIT NOIR SUR BLANC.
//  Mesure du 01.10 : quatorze entrees « sans preuve » pour un plafond de dix.
//  Sept d entre elles — 292, 296, 298, 305, 306, 307, 310 — sont citees dans
//  le code et dans les dossiers, mais sous le mot que la maison ECRIT
//  vraiment : « clause 305 (MENU-305) », « clause 310, constat (4) ». Le
//  compilateur ne cherchait que « Wortlaut n ». La dette n etait pas une
//  dette, c etait un desaccord de vocabulaire entre le lecteur et l ecrivain.
//
//  CE QU ON N ACCEPTE PAS, ET POURQUOI. La forme « n°N » reste HORS du
//  balayage, bien qu elle soit frequente : dans ce depot elle designe le plus
//  souvent un numero de DEFAUT et non une entree du Wortlaut — « GARDE DU
//  n°307 » date du 03.09, quand le Wortlaut 307 est du 01.10. L accepter
//  ferait entrer de fausses preuves, ce qui serait pire que la dette.
//
//  08.10.2026 . H5 — LA MEME LECON, UN CRAN PLUS LOIN : LA CASSE.
//  Mesure du 08.10 : la 517 etait declaree sans preuve alors qu elle est
//  citee cinq fois, deux dans src/styles.js et trois dans son propre banc,
//  sous la forme que la maison ECRIT dans ses en-tetes : « WORTLAUT 517 »,
//  en capitales. Le balayage etait sensible a la casse, donc aveugle a la
//  forme la plus repandue du depot. C etait le meme desaccord de vocabulaire
//  que le 01.10, et la dette n en etait pas une.
//  CE QUE LA CASSE N OUVRE PAS. Le motif exige toujours une ESPACE puis des
//  chiffres : « wortlaut-474 », le nom d un fichier de banc, ne compte pas,
//  et « WORTLAUT-ABDECKUNG » non plus. Le refus de la forme « n°N » reste
//  entier : c est le SENS qui est ambigu la-bas, pas la casse.
export function zitateImCode() {
  let brut = "";
  try {
    brut = execSync('git grep -o -i -E "(Wortlaut|clause) ((n°|no) ?)?[0-9]{1,3}" -- src', { cwd: repo, encoding: "utf8" });
  } catch (err) {
    // 03.09 (agent doc-WORTLAUT-ABDECKUNG) : git grep sort 1 quand il ne trouve RIEN
    // — zero legitime — et plus de 1 sur panne. Le catch muet annoncait alors
    // « plus une seule regle citee dans tout le code » comme un resultat.
    if (err.status !== 1) throw err;
  }
  const je = new Map();
  for (const ligne of brut.split("\n").filter(Boolean)) {
    const [datei, fund] = [ligne.slice(0, ligne.indexOf(":")), ligne.slice(ligne.indexOf(":") + 1)];
    const n = +(fund.match(/(\d+)/) || [])[1];
    if (!n) continue;
    if (!je.has(n)) je.set(n, new Set());
    je.get(n).add(datei);
  }
  return je;
}

// ---- les citations dans les dossiers de Reviere ----
export function zitateInDossiers() {
  const dd = join(repo, "docs", "AUTOPILOT", "V10", "DOSSIERS");
  const je = new Map();
  for (const f of readdirSync(dd)) {
    if (!f.endsWith(".md")) continue;
    const t = readFileSync(join(dd, f), "utf8");
    // Le meme vocabulaire que dans le code : « Wortlaut n » ou « clause n ».
    for (const m of t.matchAll(/(?:Wortlaut|[Cc]lause)\s+(?:n[°o]\s*)?(\d{1,3})/g)) {
      const n = +m[1];
      if (!je.has(n)) je.set(n, new Set());
      je.get(n).add(f.replace(".md", ""));
    }
  }
  return je;
}

// ---- le code sans loi : les modules qu'aucune citation ne touche ----
export function moduleOhneGesetz() {
  const racine = join(repo, "src", "modules");
  const aus = [];
  for (const mod of readdirSync(racine, { withFileTypes: true })) {
    if (!mod.isDirectory()) continue;
    let brut = "";
    try {
      brut = execSync(`git grep -l "Wortlaut" -- "src/modules/${mod.name}"`, { cwd: repo, encoding: "utf8" });
    } catch (err) {
      // 03.09 : meme lecon — une panne de git accusait un module d etre sans loi.
      if (err.status !== 1) throw err;
    }
    if (!brut.trim()) aus.push(mod.name);
  }
  return aus;
}

/** 08.10.2026 . H8 — MESURER SANS ECRIRE.
 *
 *  CE QUI A ETE MESURE. Le registre portait 507 entrees et le document
 *  committe en annoncait 506 : un document CALCULE avait derive de sa source,
 *  et rien ne le disait. Mon propre banc ne pouvait pas le voir, parce qu'il
 *  appelait `kompiliere()`, qui REECRIT le document avant de le comparer : un
 *  banc qui garde un chiffre qu'il vient d'ecrire ne garde rien.
 *
 *  D'OU le drapeau. `kompiliere()` sans argument ecrit, comme avant, et tous
 *  ses appelants sont inchanges ; `kompiliere({ schreiben: false })` rend le
 *  document SANS toucher au disque, ce qui permet de comparer le committe a
 *  ce que la source produirait maintenant.
 *
 *  28.10.2026 (EXT-34) : le document SUIVI n'est plus reecrit par une course
 *  de bancs ordinaire. `schreiben` ecrit sous os.tmpdir() ; le fichier suivi
 *  seulement avec `erzeugen: true` (le CLI ci-dessous, donc le crochet de
 *  commit et la chaine) ou ERZEUGEN=1. Le document est toujours rendu (`doc`).
 *
 *  @param {{schreiben?: boolean, erzeugen?: boolean}} options
 */
export function kompiliere({ schreiben = true, erzeugen = false } = {}) {
  const eintraege = wortlautEintraege();
  const code = zitateImCode();
  const dossiers = zitateInDossiers();
  const zuteilung = JSON.parse(lire("docs/AUTOPILOT/V10/ZUTEILUNG.json")).wortlaut || {};

  // LES NUMEROS AMBIGUS PAR CONSTRUCTION (lecon du garde G4, 28.08) :
  // avant la numerotation continue, plusieurs blocs portaient le meme
  // petit numero (cinq blocs disent « (1) »). Une citation « Wortlaut 1 »
  // ne designerait RIEN d'unique : ces entrees ne se couvrent pas par le
  // numero mais par leur TITRE, dans les dossiers de Reviere. Les compter
  // en dette serait faux ; les taire le serait aussi : section dediee.
  const parNummer = new Map();
  for (const e of eintraege) parNummer.set(e.n, (parNummer.get(e.n) || 0) + 1);
  const zeilen = [];
  const ohneBeweis = [];
  const mehrdeutig = [];
  // 08.10.2026 . H7 — « AU MOINS UNE PREUVE » RECOUVRAIT DEUX CHOSES TRES
  // DIFFERENTES, ET LE DOCUMENT LES APLATISSAIT.
  //
  // Mesure du 08.10 : sur 501 entrees jugeables, 132 ne tiennent a RIEN de
  // verifiable — ni une citation au code, ni un dossier — mais seulement a un
  // nom inscrit dans ZUTEILUNG.json. La phrase « 501 portent au moins une
  // preuve » etait vraie au sens que ce programme donne au mot preuve, et un
  // lecteur y entendait quelque chose qu'il peut aller lire.
  //
  // CE QU ON NE FAIT PAS, ET POURQUOI. Exiger qu une revendication nomme un
  // chemin ferait naitre 130 dettes d un coup (mesure : 130 des 132 ne
  // nomment ni chemin ni le mot Beweis), tres au-dela du plafond de dix, et
  // accuserait a tort tout le travail qui vit HORS de src — le film, dont la
  // clause 491 dit qu il n entre ni dans l app ni dans le depot. Une
  // revendication est alors la seule preuve possible, et elle est legitime.
  //
  // CE QU ON FAIT. La doctrine de la maison : nommer et compter, ni accuser
  // ni taire, comme la section des numeros ambigus de la lecon G4. Aucune
  // entree ne devient une dette ; la colonne `preuve` dit de QUELLE sorte
  // elle est, et une section dediee donne le compte et la liste.
  const nurRevier = [];
  for (const e of eintraege) {
    if (parNummer.get(e.n) > 1) { mehrdeutig.push(e); continue; }
    const c = code.get(e.n) || new Set();
    const d = dossiers.get(e.n) || new Set();
    const r = zuteilung[String(e.n)] || "";
    const beweise = c.size + d.size;
    if (!beweise && !r) ohneBeweis.push(e);
    if (!beweise && r) nurRevier.push(e);
    const art = beweise
      ? (c.size && d.size ? "code+dossier" : c.size ? "code" : "dossier")
      : (r ? "Revier seul" : "aucune");
    zeilen.push(`| ${e.n} | ${e.titel.replace(/\|/g, "/")} | ${art} | ${r || "—"} | ${c.size} | ${d.size ? [...d].join(" ") : "—"} |`);
  }

  const nackt = moduleOhneGesetz();
  const doc = `# WORTLAUT-ABDECKUNG — la couverture CALCULEE (concept 7.1)

Genere par scripts/v10/loi/wortlaut-abdeckung.mjs — ne pas editer a la
main : ce fichier est un CALCUL, la source est le Wortlaut et le code.
Compile le ${new Date().toLocaleString("sv-SE", { timeZone: "Europe/Berlin" }).slice(0, 16)}.

## Le compte

${eintraege.length} entrees marquees dans le Wortlaut, dont ${mehrdeutig.length} aux numeros
ambigus d'avant la numerotation continue (section dediee). Sur les
autres, ${eintraege.length - mehrdeutig.length - ohneBeweis.length} portent au moins une preuve (citation au code
livre, Revier a la table, dossier) ; ${ohneBeweis.length} n'en portent AUCUNE : la
premiere dette de la Campagne Zero, listee ci-dessous.

Et sur ces ${eintraege.length - mehrdeutig.length - ohneBeweis.length}, ${nurRevier.length} ne tiennent qu'a une REVENDICATION de Revier,
sans une seule citation au code ni un dossier. Ce n'est pas une dette (le
travail hors de src, clause 491, n'a pas d'autre preuve possible), mais ce
n'est pas la meme chose qu'une preuve qu'on peut aller lire : elles ont leur
section, et la colonne "preuve" de la table le dit entree par entree.

## Les regles sans preuve

${ohneBeweis.length ? ohneBeweis.map((e) => `${e.n} : ${e.titel}`).join("\n") : "(aucune)"}

## Les numeros ambigus par construction (lecon G4)

Leur preuve se lie par le TITRE dans les dossiers, jamais par le numero.

${mehrdeutig.map((e) => `(${e.n}) ${e.titel}`).join("\n")}

## Le code sans loi

Modules de src/modules sans UNE citation du Wortlaut :
${nackt.length ? nackt.join(", ") : "(aucun)"}

## Les regles prouvees SEULEMENT par une revendication de Revier

Un nom dans ZUTEILUNG.json, et rien d'autre : ni citation au code, ni
dossier. Ce n'est pas une dette — le travail qui vit hors de src (clause 491)
n'a pas d'autre preuve possible — mais ce n'est pas une preuve qu'on peut
aller lire, et le compte ne doit pas monter en silence.

${nurRevier.length ? nurRevier.map((e) => `${e.n} · ${e.titel}`).join("\n") : "(aucune)"}

## La table, entree par entree

| n | titre (tronque) | preuve | Revier | fichiers de code | dossiers |
|---|---|---|---|---|---|
${zeilen.join("\n")}
`;
  if (schreiben) {
    const echt = erzeugen || process.env.ERZEUGEN === "1";
    const ziel = echt ? join(repo, "docs", "AUTOPILOT", "V10", "WORTLAUT-ABDECKUNG.md")
      : join(tmpdir(), "josan-artefakte", "WORTLAUT-ABDECKUNG.md");
    if (!echt) mkdirSync(dirname(ziel), { recursive: true });
    writeFileSync(ziel, doc, "utf8");
  }
  return { eintraege: eintraege.length, ohneBeweis: ohneBeweis.length,
    nurRevier: nurRevier.length, nurRevierNummern: nurRevier.map((e) => e.n),
    moduleOhneGesetz: nackt, doc };
}

// 03.09.2026 (Supervision, K-1799) : point d'entree par chemin resolu,
// jamais par suffixe de nom (une sonde nommee *wortlaut-abdeckung.mjs
// declenchait ce runner au lieu de jouer sa mesure).
if (istEinstieg(import.meta.url, process.argv[1])) {
  const r = kompiliere({ erzeugen: true });
  console.log(`ABDECKUNG: ${r.eintraege} entrees, ${r.ohneBeweis} sans preuve, `
    + `${r.nurRevier} par revendication de Revier SEULE, `
    + `${r.moduleOhneGesetz.length} module(s) sans loi (${r.moduleOhneGesetz.join(", ") || "aucun"}).`);
}
