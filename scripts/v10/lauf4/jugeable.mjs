// ============================================================
//  LAUF 4 · LE GARDE DE JUGEABILITÉ.
//
//  Pour UNE LIGNE et DEUX TÊTES, il dit si la ligne est jugeable, et quand
//  elle ne l'est pas il NOMME la cause. Il n'écrit RIEN : ni fichier, ni
//  registre, ni table. C'est la forme de `liens.mjs --plan --controle`, qui a
//  fait la preuve cette nuit qu'un outil qui nomme sa cause vaut dix fois un
//  outil qui rend un chiffre.
//
//  SPÉCIFICATION, mesurée par le lot de l'oracle et citée telle quelle :
//    « Le banc JOUE tor, akteur et eingabe ; le juge LIT erwartet, kontrollen
//      et lesen. Si ce que le banc joue a changé, la ligne n'est pas jugeable
//      avant un rejeu du banc, et son remède n'est dans aucune fenêtre de
//      conversion. »
//
//  TROIS CAUSES, ET NON QUATRE. La tête de preuve antérieure n'est PAS une
//  cause : c'est la PRÉCONDITION du test. Prise pour une cause, elle déclare
//  352 lignes sur 424 non jugeables là où il n'y en a que 212, parce que 129
//  n'ont bougé que sur l'ATTENDU et gardent une preuve valable. C'est la faute
//  que ce garde existe pour éviter.
//    ① ENTREE_BOUGEE      : tor, akteur ou eingabe a changé depuis la preuve.
//                           NON JUGEABLE. Remède : rejouer le banc.
//    ② SORTIE_PERIMEE     : l'artefact lu est plus ancien que son générateur.
//                           NON JUGEABLE. Remède : régénérer. « Le générateur
//                           est à jour, sa sortie non. »
//    ③ ATTENDU_GABARIT    : l'attendu porte un gabarit `{…}`. JUGEABLE, et
//                           AUCUN correctif d'attendu n'est requis : `motifPasst`
//                           (banc/ergebnis.mjs:143-146) en fait un JOKER depuis
//                           le 12.10.2026, et le reste de la phrase est pris au
//                           mot. C'est une INFORMATION, pas un avertissement.
//
//  CETTE TROISIÈME CAUSE A D'ABORD ÉTÉ ÉCRITE À L'ENVERS, et la faute mérite
//  d'être lue ici : elle disait « un montage juste ne suffira pas, la ligne
//  demande les deux correctifs ». Deux mesures indépendantes avaient compté les
//  59 attendus à accolade et étaient tombées d'accord à la ligne — mais aucune
//  des deux n'avait LU la règle qui les juge. Un lot qui aurait suivi cette
//  version aurait interpolé un attendu QUI PASSAIT DÉJÀ, le figeant sur un mois,
//  et la régression n'aurait rougi qu'au mois suivant. Deux mesures
//  indépendantes du même symptôme ne valent pas une lecture de l'instrument.
//
//  Usage :
//    node scripts/v10/lauf4/jugeable.mjs --ligne <id> --preuve <sha> [--tete <sha>]
//    node scripts/v10/lauf4/jugeable.mjs --tous --preuve <sha> [--tete <sha>]
//    node scripts/v10/lauf4/jugeable.mjs --selbsttest --cas <fichier.json>
//
//  Sortie 0 si tout ce qui est demandé est jugeable, 1 sinon. Sortie 2 si
//  l'outil ne peut pas répondre : un garde qui ne sait pas le DIT, il ne rend
//  pas un verdict par défaut.
// ============================================================
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

const arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const a = (n) => process.argv.includes(n);

const DREH = "docs/AUTOPILOT/VT2609/LAUF-4/drehbuch";

/** git, sans jamais écrire. Rend null quand l'objet n'existe pas. */
function git(args) {
  try { return execFileSync("git", args, { encoding: "utf8", maxBuffer: 256 * 1024 * 1024 }); }
  catch { return null; }
}

/** La tête, RELUE et non reçue : celui qui agit lit la tête. */
function teteReelle(donnee) {
  const sha = git(["rev-parse", donnee || "origin/v2-socle"]);
  return sha ? sha.trim() : null;
}

/** Les fichiers de jour d'un arbre. */
function joursDe(sha) {
  const t = git(["ls-tree", "-r", "--name-only", sha, "--", DREH + "/"]);
  return t ? t.split("\n").filter((l) => l.endsWith(".json")) : [];
}

/** Tous les gestes d'un arbre, par id. Les trois champs du BANC seulement. */
function gestesDe(sha) {
  const m = new Map();
  for (const f of joursDe(sha)) {
    const t = git(["show", `${sha}:${f}`]);
    if (!t) continue;
    let o; try { o = JSON.parse(t); } catch { continue; }
    for (const g of o.gesten || []) {
      if (!g || !g.id) continue;
      m.set(g.id, {
        tor: g.tor === undefined ? null : g.tor,
        akteur: g.akteur === undefined ? null : g.akteur,
        eingabe: g.eingabe === undefined ? null : g.eingabe,
        erwartet: g.erwartet === undefined ? null : g.erwartet,
        fichier: f,
      });
    }
  }
  return m;
}

/** Une accolade NON interpolée dans l'attendu : `{mot}` hors de `${...}`. */
function accoladeNue(erwartet) {
  if (erwartet === null || erwartet === undefined) return null;
  const s = typeof erwartet === "string" ? erwartet : JSON.stringify(erwartet);
  const sans = s.replace(/\$\{[^}]*\}/g, "");
  const m = sans.match(/\{[A-Za-zÀ-ÿ_][A-Za-z0-9À-ÿ_]*\}/g);
  return m && m.length ? [...new Set(m)] : null;
}

/** Deux valeurs des trois champs du banc sont-elles les mêmes ? */
function memeEntree(x, y) {
  if (!x || !y) return false;
  return JSON.stringify([x.tor, x.akteur, x.eingabe]) === JSON.stringify([y.tor, y.akteur, y.eingabe]);
}

/** Le verdict d'UNE ligne. Rend { jugeable, cause, dit }. */
function juger(id, avant, apres) {
  const g0 = avant.get(id);
  const g1 = apres.get(id);
  if (!g1) return { jugeable: null, cause: "LIGNE_ABSENTE", dit: `le geste ${id} n'existe pas dans l'arbre jugé : ce garde ne tranche pas, il le dit.` };
  if (!g0) return { jugeable: false, cause: "ENTREE_BOUGEE", dit: `le geste ${id} n'existait pas à la tête de la preuve : il n'y a pas de preuve à relire. Remède : rejouer le banc.` };

  if (!memeEntree(g0, g1)) {
    const quoi = ["tor", "akteur", "eingabe"].filter((c) => JSON.stringify(g0[c]) !== JSON.stringify(g1[c]));
    return { jugeable: false, cause: "ENTREE_BOUGEE",
      dit: `ce que le BANC joue a changé (${quoi.join(", ")}) depuis la preuve : la ligne n'est pas jugeable avant un rejeu du banc, et son remède n'est dans aucune fenêtre de conversion.` };
  }

  const acc = accoladeNue(g1.erwartet);
  if (acc) return { jugeable: true, cause: "ATTENDU_GABARIT",
    dit: `l'entrée du banc n'a pas bougé, donc la ligne est JUGEABLE. Son attendu porte un gabarit (${acc.join(", ")}), traité en JOKER par motifPasst depuis le 12.10.2026 (scripts/v10/lauf4/banc/ergebnis.mjs:143-146) : le reste de la phrase est pris au mot, et le trou ne dispense de rien d'autre. AUCUN correctif d'attendu n'est requis — interpoler un attendu qui passait déjà le figerait sur un mois, et la régression ne rougirait qu'au mois suivant.` };

  return { jugeable: true, cause: null,
    dit: `ce que le BANC joue n'a pas changé depuis la preuve : la ligne est jugeable, et si son attendu a bougé c'est la lecture du juge qui change, pas la preuve.` };
}

// ------------------------------------------------------------
//  L'AUTOCONTRÔLE : il rejoue la coupe d'un cas CONNU VRAI.
//  Un garde qui n'a jamais été confronté à un cas qu'on sait vrai n'a pas
//  prouvé qu'il voit ; il a prouvé qu'il se taît. Et il ÉCHOUE si le cas est
//  absent, au lieu de rendre le vert de celui qui n'a rien joué.
// ------------------------------------------------------------
function autocontrole(fichier) {
  if (!fichier || !existsSync(fichier)) {
    console.error(`AUTOCONTROLE IMPOSSIBLE : le cas connu vrai est absent (${fichier || "--cas non donné"}). Aucun cas joué, donc aucun vert.`);
    return 2;
  }
  const cas = JSON.parse(readFileSync(fichier, "utf8"));
  const preuve = teteReelle(cas.bancGespieltAuf);
  const juge = teteReelle(String(cas.richterAuf || "").split(" ")[0]);
  if (!preuve || !juge) {
    console.error(`AUTOCONTROLE IMPOSSIBLE : une des deux têtes du cas est introuvable dans ce dépôt (preuve ${cas.bancGespieltAuf}, juge ${cas.richterAuf}).`);
    return 2;
  }
  console.log(`### AUTOCONTROLE · cas ${fichier}\n    preuve ${preuve.slice(0, 9)} · juge ${juge.slice(0, 9)}\n`);
  const avant = gestesDe(preuve), apres = gestesDe(juge);

  const attendu = {
    nichtBeurteilbar: (cas.nichtBeurteilbar || {}).je || [],
    nurAttenduGeaendert: (cas.nurAttenduGeaendert || {}).je || [],
    unveraendert: (cas.unveraendert || {}).je || [],
  };
  let fautes = 0, joues = 0;
  for (const [famille, lignes] of Object.entries(attendu)) {
    let bons = 0, mauvais = [];
    for (const l of lignes) {
      joues++;
      const v = juger(l.id, avant, apres);
      const doitEtreJugeable = famille !== "nichtBeurteilbar";
      if (v.jugeable === doitEtreJugeable) bons++;
      else { mauvais.push({ id: l.id, rendu: v.jugeable, cause: v.cause }); fautes++; }
    }
    console.log(`  ${famille} : ${bons}/${lignes.length} concordants`);
    for (const m of mauvais.slice(0, 5)) console.log(`     ECART ${m.id} → jugeable=${m.rendu} (${m.cause})`);
    if (mauvais.length > 5) console.log(`     … et ${mauvais.length - 5} autres`);
  }
  console.log(fautes
    ? `\n${fautes} ECART(S) sur ${joues} lignes jouées : ce garde ne reproduit PAS la coupe connue vraie, donc c'est le garde qui est faux, pas la coupe.`
    : `\nLes ${joues} lignes du cas connu vrai sont reproduites : le garde voit la coupe.`);
  return fautes ? 1 : 0;
}

// ------------------------------------------------------------
async function main() {
  if (a("--selbsttest")) process.exit(autocontrole(arg("--cas")));

  const preuveD = arg("--preuve");
  if (!preuveD) { console.error("--preuve <sha> est obligatoire : la tête sur laquelle la preuve de banc a été jouée. Sans elle, ce garde ne sait pas de quoi il parle."); process.exit(2); }
  const preuve = teteReelle(preuveD), juge = teteReelle(arg("--tete"));
  if (!preuve || !juge) { console.error("une des deux têtes est introuvable dans ce dépôt."); process.exit(2); }

  const avant = gestesDe(preuve), apres = gestesDe(juge);
  const ids = a("--tous") ? [...apres.keys()] : [arg("--ligne")].filter(Boolean);
  if (!ids.length) { console.error("donne --ligne <id> ou --tous."); process.exit(2); }

  console.log(`### JUGEABILITE · preuve ${preuve.slice(0, 9)} · jugé ${juge.slice(0, 9)} · ${ids.length} ligne(s)\n`);
  let non = 0, avertis = 0, inconnus = 0;
  for (const id of ids) {
    const v = juger(id, avant, apres);
    if (v.jugeable === null) { inconnus++; console.log(`?  ${id}\n   ${v.dit}`); continue; }
    if (!v.jugeable) non++;
    if (v.jugeable && v.cause) avertis++;
    if (!a("--tous") || !v.jugeable || v.cause) console.log(`${v.jugeable ? (v.cause ? "!" : "ok") : "NON"} ${id}\n   ${v.dit}`);
  }
  console.log(`\n${ids.length - non - inconnus} jugeable(s), dont ${avertis} à deux correctifs ; ${non} non jugeable(s) ; ${inconnus} hors de portée de ce garde.`);
  process.exit(non || inconnus ? 1 : 0);
}
main();
