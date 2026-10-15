// ============================================================
//  LAUF 4 · D1 · LES CITATIONS DU SWEEP QUE MES CORRECTIONS ONT PÉRIMÉES.
//
//  CE QUE CE MODULE NE REFAIT PAS. M4 a mesuré le 15.10.2026 que le registre
//  nomme la FAÇADE pour 191 portes sur 672, et son outil
//  (`outils/M4/registre-facade-ou-corps.mjs`) est LA liste de ce fait : je ne
//  la recopie pas (doctrine S-072, une liste par fait, importée jamais
//  recopiée). J'ai écrit une recopie, je l'ai mesurée moins bonne que la
//  sienne (23 puis 26 paires contre ses 28), et je l'ai RETIRÉE.
//
//  CE QUE CE MODULE MESURE, ET QUE RIEN D'AUTRE NE MESURE. En faisant tourner
//  SON outil sur MON arbre, il rend 163 façades au lieu de 191 — et le module
//  `kraftstoff` DISPARAÎT entièrement de son tableau, ses 28 portes avec,
//  sans une plainte, pendant que son verdict dit encore « le dénombrement
//  vaut ». La cause n'est pas son détecteur : c'est que `gate-sweep.json`
//  cite `datei`+`zeile`, et que MES PROPRES CORRECTIONS ont ajouté 85 lignes
//  et retiré 4 à `src/modules/kraftstoff/repository.js`. La ligne 2345 était
//  `async uebersicht(maId) { return kv.uebersicht(maId); }` sur le socle ;
//  sur ma tête elle tombe au milieu d'une projection.
//
//  POURQUOI ÇA NE CRIE PAS. Son détecteur se rabat sur le nom de la porte
//  quand la ligne citée ne porte pas `async <nom>(` :
//      const nom = (l.match(/^\s*async\s+(\w+)\s*\(/) || [])[1]
//                  || String(t.porte).split(".").pop();
//  donc `nom` n'est jamais vide, donc rien n'entre dans `portesSansNomReconnu`,
//  donc la porte sort du compte EN SILENCE. Ce n'est pas une faute de son
//  outil : c'est la faute de TOUT instrument qui lit un numéro de ligne
//  enregistré. Le sien l'a juste rendue visible, parce qu'il compte.
//
//  LA RÈGLE QUE ÇA DONNE : UNE LIGNE CITÉE N'EST PAS UNE ADRESSE, C'EST UNE
//  PHOTO. Elle vaut jusqu'à la prochaine pose dans le fichier, et la clause
//  546 veut la ligne d'aujourd'hui. Un instrument qui lit `zeile` doit donc
//  COMPARER le nom trouvé à la ligne au nom de la porte, et crier quand ils
//  diffèrent — c'est la seule garde qui transforme une dérive silencieuse en
//  défaut nommé.
//
//  LA COLONNE TÉMOIN, SANS LAQUELLE LE CHIFFRE NE VAUT RIEN. Une citation qui
//  ne tombe pas sur la déclaration attendue n'est pas forcément périmée : le
//  sweep peut citer, à dessein, la ligne d'une ÉCRITURE à l'intérieur de la
//  porte. Ma première version comptait 155 citations « périmées » sur 672 en
//  mélangeant les deux populations — un chiffre sur lequel on ne peut rien
//  faire. Chaque citation est donc lue DEUX FOIS : sur ma tête et sur
//  `origin/v2-socle`. Seule compte comme PÉRIMÉE PAR MA POSE celle qui tombe
//  juste sur le socle et faux chez moi. C'est la loi des deux colonnes, et je
//  l'applique à mon propre instrument avant de l'appliquer à l'app.
//
//  LA GARDE DE CE MODULE. Sortie 1 dès qu'une citation est périmée PAR MA POSE :
//  c'est un défaut, et il est à moi. Sortie 1 aussi si le sweep est illisible
//  ou vide, ou si le socle n'est pas lisible — un instrument qui n'a pas lu son
//  objet, ou qui a perdu sa colonne témoin, doit le dire au lieu de rendre
//  « 0 périmée ».
//
//  Usage : node scripts/v10/lauf4/d1-citations-du-sweep-perimees.mjs
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RACINE = fileURLToPath(new URL("../../../", import.meta.url));
const SWEEP = RACINE + "src/diagnose/gate-sweep.json";

const fehler = [];
let sweep = null;
try { sweep = JSON.parse(readFileSync(SWEEP, "utf8")); }
catch (e) { fehler.push(`gate-sweep.json illisible : ${e.message}`); }
const tore = (sweep && Array.isArray(sweep.tore) ? sweep.tore : []);
if (!fehler.length && !tore.length) fehler.push("le sweep ne porte aucune porte : rien n'a été mesuré");

const cache = new Map();
function zeilen(f) {
  if (!cache.has(f)) {
    const p = RACINE + f;
    cache.set(f, existsSync(p) ? readFileSync(p, "utf8").split("\n") : null);
  }
  return cache.get(f);
}

/** La MÊME ligne sur le socle : la colonne témoin. */
const socleCache = new Map();
function socleZeilen(f) {
  if (!socleCache.has(f)) {
    try {
      socleCache.set(f, execFileSync("git", ["show", `origin/v2-socle:${f}`],
        { cwd: RACINE, maxBuffer: 1 << 28 }).toString().split("\n"));
    } catch { socleCache.set(f, null); }
  }
  return socleCache.get(f);
}

/** Le nom que DÉCLARE réellement la ligne citée, s'il y en a un.
 *
 *  LES QUATRE FORMES. Ma première version ne connaissait que la méthode d'objet
 *  (`async nom(a) {`), et M4 m'a rendu la mesure le 15.10.2026 en posant chez
 *  elle la garde que je lui proposais : sur SON arbre, cette garde a écarté 12
 *  portes dont les 12 citations étaient TOUTES JUSTES — son motif ne lisait
 *  qu'une forme sur quatre. Ce que son détecteur a appris, le mien devait
 *  l'apprendre : un chiffre de péremption bâti sur une seule forme de
 *  déclaration compte comme périmé ce qui n'est qu'inconnu de son motif.
 *
 *  ET LE NOM PRÉFIXÉ PAR SON MODULE est une CONVENTION, pas une faute :
 *  `unterkunft.problemMelden` se déclare `unterkunftProblemMelden`. Le nom de
 *  la porte est donc un SUFFIXE du nom déclaré, et la comparaison est un
 *  `endsWith` insensible à la casse de la jointure — jamais une égalité. C'est
 *  la seule nuance que M4 a ajoutée à ma garde, et elle est juste. */
const FORMEN = [
  /^\s*export\s+(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/,   // export async function nom(
  /^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/,             // function nom(
  /^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(/, // const nom = async (a) =>
];
/** La méthode d'objet, qui est la forme la plus difficile à distinguer d'un
 *  APPEL. Le discriminant n'est pas le nom, c'est ce qui suit la parenthèse
 *  fermante : une déclaration ouvre un corps (`) {`), un appel ne l'ouvre pas.
 *  Et la signature peut tenir sur plusieurs lignes — ma première version
 *  exigeait `([^)]*)` sur la même ligne et perdait celles-là, ce qui a fait
 *  monter « fausse des deux côtés » de 9 à 40 : une stricture qui perd de
 *  vraies déclarations est aussi fausse qu'un motif qui en invente. */
const MOTS = new Set(["if", "for", "while", "switch", "catch", "return", "function",
  "await", "typeof", "new", "delete", "throw", "else", "do", "try", "expect", "it", "describe"]);
const LARGE = 400;
const fenster = { breite: Number(process.env.D1_FENETRE_DU_CORPS) || 30, max: 0, wo: null, histogramm: new Map() };
function methodeDObjet(zeilen, i, merken = false) {
  const m = /^\s*(?:async\s+)?([A-Za-z_$][\w$]*)\s*\(/.exec(zeilen[i] || "");
  if (!m || MOTS.has(m[1])) return null;
  // équilibrage des parenthèses sur au plus cinq lignes, puis `{` attendu
  let d = 0, vu = false;
  // La fenêtre est un PARAMÈTRE, parce qu'un instrument qui ne peut pas
  //  s'accuser lui-même n'accuse que sa source. Trente lignes, pas cinq : la
  //  dernière irréductible de la mesure était
  //  `async unterschreiben(id, gabarit, {` (ablage.js), dont la liste de
  //  paramètres déstructurés court sur une dizaine de lignes. Une borne trop
  //  courte ne rend pas « inconnu », elle rend « aucune déclaration » — donc
  //  un faux. Le discriminant reste le même et c'est lui qui protège du
  //  faux positif : la parenthèse fermante doit être suivie de `{`.
  for (let j = i; j < Math.min(i + fenster.breite, zeilen.length); j++) {
    const l = zeilen[j];
    const von = j === i ? (zeilen[i].indexOf("(")) : 0;
    for (let k = von; k < l.length; k++) {
      if (l[k] === "(") { d++; vu = true; }
      else if (l[k] === ")") {
        d--;
        if (vu && d === 0) {
          const ouvre = /^\s*\{/.test(l.slice(k + 1));
          if (ouvre && merken) {
            const n = j - i + 1;
            fenster.histogramm.set(n, (fenster.histogramm.get(n) || 0) + 1);
            if (n > fenster.max) { fenster.max = n; fenster.wo = `${m[1]} (ligne ${i + 1})`; }
          }
          return ouvre ? m[1] : null;
        }
      }
    }
  }
  return null;
}
function nomDeLaLigne(zeilen, i, merken = false) {
  for (const re of FORMEN) {
    const m = re.exec(zeilen[i] || "");
    if (m) return m[1];
  }
  return methodeDObjet(zeilen, i, merken);
}

/** LA CLAUSE DE CORPS, RÉFUTÉE À CHAQUE EXÉCUTION.
 *
 *  M4 me l'a apprise le 15.10.2026 en la posant chez elle : « une garde qui
 *  n'écarte rien sur mon arbre est indistinguable d'une garde qui n'écarte
 *  rien du tout — sauf si on lui donne, à chaque tour, ce qu'elle doit
 *  refuser. » Sans cela, ma clause ne rendrait que le même zéro qu'une clause
 *  creuse, et je viens d'écrire deux fois qu'une clause satisfaite par un
 *  repli ne prouve rien. Huit lignes fabriquées : cinq à accepter, trois à
 *  refuser. Si une seule se trompe, l'instrument SORT À 1 ET NE PUBLIE AUCUN
 *  CHIFFRE — un dénombrement dont l'outil n'est pas prouvé n'est pas un
 *  dénombrement. */
function clauseReprouvee() {
  const acceptent = [
    ["  async uebersicht(maId) {", "uebersicht"],
    ["  problemMelden(id, t) {", "problemMelden"],
    ["export async function adminProtokolleLoeschen(wer) {", "adminProtokolleLoeschen"],
    ["const sakraAnschreiben = async (e, text) => {", "sakraAnschreiben"],
    ["  async unterschreiben(id, gabarit, {", "unterschreiben"],
  ];
  const refusent = [
    "    return kv.problemMelden(id, t);",
    "    melde(a, b);",
    "    const x = berechne(a) + 1;",
  ];
  const faute = [];
  // la signature déstructurée a besoin de ses lignes suivantes pour s'équilibrer
  const suite = ["    zone, bild, person = null,", "  }) {"];
  for (const [l, attendu] of acceptent) {
    const bloc = [l, ...suite];
    if (nomDeLaLigne(bloc, 0) !== attendu)
      faute.push(`la clause REFUSE une déclaration : « ${l.trim()} »`);
  }
  for (const l of refusent) {
    if (nomDeLaLigne([l, "  }"], 0) !== null)
      faute.push(`la clause ACCEPTE un appel : « ${l.trim()} »`);
  }
  return faute;
}

/** La ligne citée déclare-t-elle LA porte attendue ? Égalité, ou suffixe pour
 *  le nom préfixé par son module. */
const estLaPorte = (declare, attendu) =>
  !!declare && (declare === attendu
    || declare.toLowerCase().endsWith(String(attendu).toLowerCase()));

const fauteDeClause = clauseReprouvee();
if (fauteDeClause.length) {
  console.log("LA CLAUSE DE CORPS NE MORD PAS — rien n'est publié :");
  for (const f of fauteDeClause) console.log("  · " + f);
  process.exit(1);
}

const vu = { portes: 0, citees: 0, lisibles: 0, socleLisible: 0 };
const classe = { justeDesDeuxCotes: 0, fausseDesDeuxCotes: 0, fausseNommees: [], perimeeParMaPose: [], reparreeParMaPose: 0, maFenetreTropCourte: [] };
for (const t of tore) {
  vu.portes++;
  if (!t.datei || !t.zeile) continue;
  vu.citees++;
  const a = zeilen(t.datei);
  if (!a) continue;
  vu.lisibles++;
  const s = socleZeilen(t.datei);
  if (!s) { fehler.push(`colonne témoin absente : ${t.datei} illisible sur origin/v2-socle`); continue; }
  vu.socleLisible++;
  const attendu = String(t.porte).split(".").pop();
  const chezMoi = estLaPorte(nomDeLaLigne(a, t.zeile - 1, true), attendu);
  const surSocle = estLaPorte(nomDeLaLigne(s, t.zeile - 1), attendu);
  // ACCUSER MA FENÊTRE AVANT D'ACCUSER LA SOURCE (M4, 15.10.2026). Une
  //  citation qui ne s'équilibre pas dans ma fenêtre peut être une citation
  //  périmée OU une fenêtre trop courte, et les deux ne doivent pas se
  //  confondre. Toute citation qui échoue est donc RÉESSAYÉE à 400 lignes ;
  //  si elle passe là, la faute est à moi et l'instrument le DIT.
  if (!chezMoi || !surSocle) {
    const avant = fenster.breite;
    fenster.breite = LARGE;
    const largeMoi = estLaPorte(nomDeLaLigne(a, t.zeile - 1), attendu);
    const largeSocle = estLaPorte(nomDeLaLigne(s, t.zeile - 1), attendu);
    fenster.breite = avant;
    if ((largeMoi && !chezMoi) || (largeSocle && !surSocle))
      classe.maFenetreTropCourte.push({ porte: t.porte, ort: `${t.datei}:${t.zeile}`,
        cote: largeMoi && !chezMoi ? "ma tête" : "le socle" });
  }
  if (chezMoi && surSocle) classe.justeDesDeuxCotes++;
  else if (!chezMoi && !surSocle) {
    classe.fausseDesDeuxCotes++;
    classe.fausseNommees.push({ porte: t.porte, ort: `${t.datei}:${t.zeile}`, attendu,
      trouve: nomDeLaLigne(a, t.zeile - 1) || "(aucune déclaration)" });
  }
  else if (!chezMoi && surSocle) classe.perimeeParMaPose.push({ porte: t.porte, ort: `${t.datei}:${t.zeile}`,
    attendu, trouve: nomDeLaLigne(a, t.zeile - 1) || "(aucune déclaration)" });
  else classe.reparreeParMaPose++;
}

const parFichier = new Map();
for (const p of classe.perimeeParMaPose) {
  const f = p.ort.replace(/:\d+$/, "");
  parFichier.set(f, (parFichier.get(f) || 0) + 1);
}

console.log(`portes du sweep : ${vu.portes} · citées (datei+zeile) : ${vu.citees}`);
console.log(`fichiers lisibles chez moi : ${vu.lisibles} · et sur le socle : ${vu.socleLisible}`);
console.log("");
console.log(`juste des deux côtés              : ${classe.justeDesDeuxCotes}`);
console.log(`fausse des deux côtés (PAS à moi) : ${classe.fausseDesDeuxCotes}`);
console.log(`réparée par ma pose               : ${classe.reparreeParMaPose}`);
console.log(`PÉRIMÉE PAR MA POSE               : ${classe.perimeeParMaPose.length}`);
console.log("");
console.log("la clause de corps, réfutée à cette exécution : 5 déclarations acceptées, 3 appels refusés");
console.log(`fenêtre nominale : ${fenster.breite} lignes · réessai large : ${LARGE}`);
console.log("fenêtre d'équilibrage utilisée, PARMI LES CITATIONS QUI RÉSOLVENT CHEZ MOI : "
  + [...fenster.histogramm].sort((x, y) => x[0] - y[0]).map(([n, c]) => `${n} ligne(s) ${c}`).join(" · "));
console.log(`la plus large PARMI CELLES-LÀ : ${fenster.max} ligne(s) — ${fenster.wo || "(aucune)"}`);
console.log("  (ce maximum ne borne QUE l'ensemble qui réussit : une citation qui échoue n'y entre pas,");
console.log("   donc il ne justifie JAMAIS la fenêtre à lui seul — c'est le réessai large qui le fait.)");
console.log(`MA FENÊTRE EST TROP COURTE POUR : ${classe.maFenetreTropCourte.length}`);
for (const f of classe.maFenetreTropCourte)
  console.log(`  · ${f.porte} ${f.ort} — s'équilibre au-delà de ${fenster.breite} lignes, sur ${f.cote}`);
console.log("");
for (const [f, n] of [...parFichier].sort((a, b) => b[1] - a[1]))
  console.log(`${String(n).padStart(5)}  ${f}`);
if (classe.fausseNommees.length) {
  console.log("\nles fausses des DEUX côtés, nommées (elles ne sont pas à moi, et elles ne se cachent pas) :");
  for (const p of classe.fausseNommees)
    console.log(`  ${p.ort.padEnd(52)} attendu « ${p.attendu} » · trouvé « ${p.trouve} »`);
}
if (classe.perimeeParMaPose.length) {
  console.log("\nchacune, nommée :");
  for (const p of classe.perimeeParMaPose)
    console.log(`  ${p.ort.padEnd(52)} attendu « ${p.attendu} » · trouvé « ${p.trouve} »`);
}
if (fehler.length) { console.log("\nL'INSTRUMENT N'A PAS LU SON OBJET :"); for (const f of fehler) console.log("  · " + f); }
// Une fenêtre trop courte est une faute de l'INSTRUMENT, pas de la source :
//  elle sort à 1 pour elle-même, et le dénombrement ne vaut pas tant qu'elle dure.
process.exit(fehler.length || classe.maFenetreTropCourte.length || classe.perimeeParMaPose.length ? 1 : 0);
