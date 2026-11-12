// ============================================================
//  V10 · L'INSTRUCTION DES DOSSIERS ET LA PROPAGATION (concept 6.2).
//
//  « Le magistrat ne cherche plus : il recoit. » Deux gestes :
//
//  instruisDossier("R01") : compile le DOSSIER INSTRUIT d'un Revier —
//  le texte du dossier, ses revendications de la table de repartition,
//  les clauses du Wortlaut citees LUES VERBATIM a la source (jamais
//  copiees dans une seconde autorite), les faits ouverts des registres
//  qui le concernent, l'etat des organes. Un seul fichier, pret.
//
//  propageEntscheidung(nnn) : une decision de le propriétaire tombe (entree
//  Wortlaut nnn) — qui doit etre rejoue ? Le Revier qui revendique la
//  clause, les dossiers qui la citent, les bancs qui la portent. La
//  liste est DRESSEE, jamais executee : executer appartient au moteur,
//  dont le concept s'elabore avec le propriétaire.
//
//  ETAT AU 03.09.2026 (matin) — l'en-tete se met a jour, il ne s'efface
//  pas. LA CAMPAGNE EST FINIE. Le 02.09, hors du moteur, 32 agents de
//  mesure ont rapporte 245 defauts (112 juges graves, 73 CONFIRMES par un
//  refutateur, registre K-1452..K-1524 ; le dossier de regles K-1525 clos
//  par K-1542) ; 45 agents en ont repare 194 et refuse 37 faute de
//  producteur (bancs devenus SAINS) ; puis 42 agents, un par banc, ont
//  rendu 146 preuves reparees, 39 saines, 13 laissees debout et 31
//  questions de regle. le propriétaire a repondu EN BLOC — « toutes ont comme
//  reponse ta recommandation » — et 15 agents d'implementation ont pose
//  les 31 regles ce matin. Registre : 69 des 73 clefs de campagne closes,
//  4 ouvertes (K-1462, K-1463, K-1468, K-1469).
//  Bilans : AGENTEN-BILAN-2026-09-02.md, AGENTEN-REPARATION-2026-09-02.md,
//  AGENTEN-98-PREUVES-2026-09-03.md, AGENTEN-V10-NACHT-2026-09-03.md,
//  ENTSCHEIDUNGEN-31-2026-09-03.md.
//  CE QUE L'INSTRUCTION DOIT SERVIR AU TICK (LAGE_DER_SUITE) : les bancs
//  des agents s'appellent src/**/__tests__/agenten-<territoire>-*.test.js
//  (118 au disque), un defaut s'y prouve par it.fails(...) — le banc PASSE
//  tant que le defaut vit et se RETOURNE en it(...) a la reparation ; il
//  n'en reste que 7, et ces « expected fail » NE SONT PAS des rouges. Et
//  surtout : les 31 regles sont POSEES, donc une sonde mesure desormais la
//  regle NOUVELLE, jamais celle d'avant ce matin.
// ============================================================

import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { offeneEintraege, REGISTER } from "./register.mjs";
import { eintragVerbatim } from "../../wortlaut-registre.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const lire = (p) => readFileSync(join(repo, p), "utf8");

// ---- L'HEURE DE LA MAISON, PAS CELLE DE GREENWICH (03.09, nuit) ----
//  Tous les en-tetes instruits etaient dates par `new Date().toISOString()`,
//  c'est-a-dire en UTC. Mesure faite cette nuit meme : a 01h32 heure locale
//  (CEST, UTC+2), le dossier compile portait « 2026-09-02 23:32 » — la
//  VEILLE. Le digest et les dossiers sont precisement ce qu'on relit pour
//  savoir ce qui s'est passe cette nuit-la ; ils mentaient d'un jour a
//  chaque compilation faite entre minuit et 02h. On date desormais a
//  l'horloge LOCALE, la seule qu'un lecteur puisse verifier a sa montre.
//  Un seul horodateur pour les deux fichiers du Greffier : greffier.mjs
//  l'importe d'ici plutot que de le recopier.
export function horodatage(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// ============================================================
//  CE QUE LA SUITE DIT CE MATIN — SERVI AU TICK, JAMAIS DEDUIT PAR LUI
//  (03.09 au matin ; campagne des 32 + 45 + 42 agents, et les 31 regles).
//
//  CE QUI L'A FAIT NAITRE : 118 fichiers de bancs d'agents ecrits en deux
//  jours, tous nes en `it.fails`. Un tick qui lance la suite et voit des
//  « expected fail » sans savoir ce que c'est conclut « la suite est
//  rouge », rend BLOCKED, et brule son tick sur une suite qui allait bien.
//  CE QUI L'A FAIT GRANDIR CE MATIN : les 31 regles sont tranchees ET
//  posees. Le danger a change de camp — ce n'est plus le faux rouge, c'est
//  la sonde qui mesure encore la regle d'HIER et rapporte un defaut la ou
//  la maison a decide autrement. L'instruction le dit EN TETE DU DOSSIER,
//  la ou le tick regarde — meme geste que l'avertissement des ticks morts.
// ============================================================
export const LAGE_DER_SUITE = [
  "## LA SUITE ET LES REGLES, TELLES QU'ELLES SONT LE 03.09.2026 AU MATIN",
  "",
  "- Les bancs des agents s'appellent `src/**/__tests__/agenten-<territoire>-*.test.js` :",
  "  118 fichiers au disque. Un defaut s'y prouve par `it.fails(...)` — le banc PASSE",
  "  tant que le defaut VIT, et se RETOURNE en `it(...)` le jour de la reparation.",
  "  Un `it.fails` devenu rouge est donc une BONNE nouvelle : le defaut est mort.",
  "- Il ne reste que 7 `it.fails` dans toute la suite (98 la nuit derniere, 469 le",
  "  02.09). Ces « expected fail » ne sont PAS des rouges : ne lis jamais un bilan",
  "  vitest en comptant `failed` sans retrancher les attendus, et lis le BILAN",
  "  complet, jamais un extrait.",
  "- La suite complete fait 790 fichiers / ~10 975 tests verts. Compte 2 a 3 minutes",
  "  sur une machine libre, 6 a 10 sous charge : ne lui donne pas un timeout de",
  "  2 minutes, et ne la relance pas « pour voir ».",
  "",
  "### LA CAMPAGNE EST FINIE — NE LA REJOUE PAS",
  "",
  "- 245 defauts mesures le 02.09 (112 graves : 73 confirmes, 39 refutes) ; 194",
  "  repares par 45 agents, 37 refuses faute de producteur (leurs bancs sont SAINS) ;",
  "  puis 42 agents un par banc : 146 preuves reparees, 39 saines, 13 laissees.",
  "  Avant de re-declarer un fait, lis les bilans et la section n372 ci-dessous :",
  "  `AGENTEN-BILAN-2026-09-02.md`, `AGENTEN-REPARATION-2026-09-02.md`,",
  "  `AGENTEN-98-PREUVES-2026-09-03.md`, `AGENTEN-V10-NACHT-2026-09-03.md`.",
  "- Registre : 69 des 73 clefs de campagne sont CLOSES. Quatre restent ouvertes,",
  "  toutes de la dette des ecritures muettes : K-1462, K-1463 (R08), K-1468,",
  "  K-1469 (R04). Rouvrir une clef close est possible mais bruyant : le registre",
  "  ecrit `nach_clot` sur l'entree et le CRIE — assure-toi d'avoir mesure la regle",
  "  d'aujourd'hui avant de le faire.",
  "",
  "### LES 31 REGLES SONT TRANCHEES ET POSEES — MESURE LA NOUVELLE",
  "",
  "le propriétaire a repondu en bloc (« toutes ont comme reponse ta recommandation ») et",
  "15 agents les ont posees ce matin. Verbatim et chiffres : ENTSCHEIDUNGEN-31-2026-09-03.md.",
  "Les pieges les plus surs pour une sonde qui daterait d'hier :",
  "",
  "- Une date d'Einsatz illisible n'est plus invisible : elle parait dans Lohn ▸",
  "  Klaerung avec « Datum unlesbar » (Q1).",
  "- Rallumer une demo deja allumee ne fait RIEN (porte idempotente, Q2).",
  "- « Protokolle leeren » exige motif ET auteur reel, comme son voisin (Q3).",
  "- Les heures restent arrondies a l'affichage, avec la mention sous Lohnkosten ;",
  "  l'euro, lui, ne bouge pas (Q4).",
  "- Aucun mois clos n'est retouche : les avances doubles se LISENT, outil",
  "  `scripts/v10/balayage/avances-doppelt.mjs` (Q5).",
  "- La sentinelle S3 compare au BRUTTO (Lohnarten brutes seules, sans 2000/2001) (Q6).",
  "- Les quatre decisions d'argent du carburant tracent avec le MONTANT (Q7) ;",
  "  `_setStatus`/`_setStatusErstmals` ne tracent pas (Q8).",
  "- Les trois profils de DARF_RECHTE_AENDERN sont indecochables la ou le standard",
  "  les porte (Q9) ; le PDF du Nachweis porte la case « (offen) » (Q10).",
  "- Un mois sans heures mais avec coupe OUVRE sa ligne : Brutto 0, Auszahlung",
  "  negative (Q11). Reposer un homme apres retrait ne notifie pas (Q12).",
  "- unterkunft / fahrgemeinschaft / projektmanager ont leurs permissions miroir",
  "  (migration 20260903090000, Q13) et deux sujets de Mitteilungen (Q14).",
  "- Permission `lohnsatz.select` (20260903091000) : les taux nominatifs restent aux",
  "  3 roles d'hier, l'Einsatzleitung garde les euros du suivi (Q15) — BueroTab les",
  "  lui affiche et son bandeau ne nomme plus `lohn.select` (Q16).",
  "- Blocs de la matrice : kraftstoff et fuhrpark lisent 04 (Q17) ; material lit 06,",
  "  lnb 07 et 08 (Q18) ; teamleiter a 8 blocs, sans 04 (Q19) ; domaine « buero »",
  "  dans la matrice (Q25).",
  "- Les droits se relisent a chaque changement d'ecran (Q20) ; la cloche vise un",
  "  COMPTE (adresse `konto:<id>`, `rechtEntzogenNotif`, Q21).",
  "- Les jours de janvier mis de cote se reprennent au passage d'annee (Q22) ; le",
  "  carburant se range jour par jour (`calcFuelWeek.proTag`, Q23).",
  "- Les trois phrases d'erreur de l'ecran de connexion passent par `tt`, dette a",
  "  zero (Q24). Le chip du Wochenplan exige une Ist-Zeit a partir du 01.09.2026 (Q27).",
  "- Les deux verrous du mois ont une garde OBLIGATOIRE : un appel sans profil est",
  "  REFUSE (Q26/Q29). `gueltigBis` sur les documents qui expirent (Q28).",
  "- La trace de cloture nomme le profil reel (Q30) ; un Stundenlohn orphelin se",
  "  retire a la main (Q31) ; la photo de cloture prend `summe.brutto` (Q49).",
  "",
  "Le dossier de regles K-1525 est CLOS par K-1542 : rien de tout cela ne se",
  "rediscute. Une sonde qui mesure l'ancienne regle ne rapporte pas un defaut :",
  "elle rapporte son propre retard.",
  "",
].join("\n");

// ---- le Wortlaut, lu verbatim — par l'AUTORITE du registre (n298 ⑭ :
// le motif ne vit que dans wortlaut-registre.mjs, jamais recopie) ----
export function clauseVerbatim(nummer) {
  return eintragVerbatim(lire("docs/ANFORDERUNGEN-WORTLAUT.md"), nummer);
}

// ============================================================
//  LE DEJA-VU (n372, 27.08) — CE QUE LES CAMPAGNES D'AVANT ONT DEJA
//  ECRIT DU MEME FAIT.
//
//  Le contrat interdit au worker de fouiller : « Tu ne fouilles pas les
//  registres : tu recois. » L'instruction lui servait l'entree, les
//  clauses et l'etat des organes — jamais la memoire des campagnes
//  precedentes. Le prix a ete paye le 27.08 : le constat K-0023 a
//  depense le numero n371 et ecrit « aucun registre anterieur ne
//  mentionne » sur un fait que docs/TEST-ULTIME/ portait depuis le
//  17.08 en toutes lettres (TEST-DATA, DATA-LINEAGE, WORTLAUT-COVERAGE,
//  SZENARIEN, INVARIANTS, EVENT-EFFECT), avec la meme conclusion et la
//  meme reserve. Le worker avait obei ; c'est l'instruction qui taisait.
//
//  Comment on cherche : la CLEF METIER (schluessel) est le nom du fait.
//  On la reduit a ses mots distinctifs, plies sans accent et tronques a
//  cinq lettres — « decochee » retrouve « decoche », « contrats »
//  retrouve « contrat ». Une ligne qui porte une MAJORITE de ces mots
//  SERRES ENSEMBLE (n375) est servie avec son fichier, son numero et le
//  passage qui a repondu. Rien n'est juge ici : le worker lit, cite, et
//  decide ce qui a CHANGE depuis.
// ============================================================
const PLIE = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// ---- LA MEMOIRE NE SE PLIE QU'UNE FOIS (02.09, K-1027) ----
//  Le deja-vu relisait et REPLIAIT les quatorze memoires a CHAQUE appel :
//  7,62 Mo et 58 797 lignes normalisees en NFD, autant de chaines neuves,
//  a chaque clef interrogee. Tant que le corpus etait petit, nul ne l'a vu.
//  Il grossit maintenant a chaque tick — KONSTATE.jsonl seul pesait 2,65 Mo
//  ce jour-la, et 2,89 Mo pour 1675 lignes au matin du 03.09, quatre pages
//  de memoire de plus etant desormais pliees avec lui —
//  et la facture est devenue visible la ou elle fait le plus mal : dans la
//  suite complete, ou huit workers vitest se partagent une machine mesuree
//  ce jour a 0,38 Go libre sur 7,21 (5,3 %). Les bancs ⑱ et ⑱bis, qui
//  tiennent en 2,3 s quand leur fichier tourne seul, ont depasse les 20 s
//  du budget par defaut et rendu la Porte ROUGE (P2, lauf de 18:06). Le
//  code mesure n'avait pas bouge : c'est le REGISTRE qui avait grandi.
//
//  On plie donc une fois par processus, et le pli tient tant que le fichier
//  n'a pas change — mtime ET taille, car un registre append only grossit a
//  chaque ligne. Un tick qui ECRIT au registre puis relit voit bien son
//  ecriture : la clef du cache change avec elle.
const PLIS = new Map();
function memoirePliee(datei) {
  const chem = join(repo, datei);
  // `existsSync` d'abord, et le `stat` HORS de tout catch : une memoire
  // absente est un fait normal (les registres naissent vides), mais une
  // faute de programmation ici doit CRIER. Ecrit apres l'avoir paye : le
  // premier jet enveloppait `statSync` d'un `catch { return null; }`, et
  // l'import manquant est remonte en ReferenceError que ce catch avalait —
  // le deja-vu rendait zero souvenir sur TOUTES les clefs, sans un mot.
  if (!existsSync(chem)) return null;
  const st = statSync(chem);
  const cle = st.mtimeMs + ":" + st.size;
  const vu = PLIS.get(datei);
  if (vu && vu.cle === cle) return vu;
  let brut;
  try { brut = readFileSync(chem, "utf8").split(/\r?\n/); } catch { return null; }
  const frais = { cle, brut, plie: brut.map(PLIE) };
  PLIS.set(datei, frais);
  return frais;
}

const STOPP = new Set(["la", "le", "les", "des", "de", "du", "un", "une", "et", "est", "sur",
  "tous", "toutes", "dans", "pour", "par", "aux", "avec", "qui", "que", "quoi", "son", "sa",
  "ses", "pas", "plus", "cette", "ce", "sans", "non", "sont", "leur", "elle", "mais", "encore",
  "deja", "meme", "tout", "toute", "chaque", "etait", "avait"]);

/** Les OU l'on se souvient : les registres de la campagne d'avant, ceux
 *  de la V10, et le journal des lecons. Jamais le code, jamais le
 *  Wortlaut (qui est la loi, pas un souvenir). */
const MEMOIRES = [
  "docs/TEST-ULTIME/TEST-DATA.md", "docs/TEST-ULTIME/DATA-LINEAGE.md",
  "docs/TEST-ULTIME/WORTLAUT-COVERAGE.md", "docs/TEST-ULTIME/INVARIANTS.md",
  "docs/TEST-ULTIME/EVENT-EFFECT.md", "docs/TEST-ULTIME/SZENARIEN.md",
  "docs/TEST-ULTIME/ABDECKUNG.md", "docs/TEST-ULTIME/PASS-REGISTRY.md",
  "docs/TEST-ULTIME/RETEST-QUEUE.md",
  "docs/AUTOPILOT/V10/BAUJOURNAL.md",
  // 03.09, nuit : la memoire de la nuit des agents. 245 defauts mesures et
  // presque tous repares hors du moteur — sans ces deux pages, le deja-vu
  // laissait un tick re-declarer, comme neuf, un fait que 32 agents avaient
  // deja nomme, prouve et parfois deja corrige quelques heures plus tot.
  // C'est exactement la faute K-0023 (n372), a une campagne d'intervalle.
  "docs/AUTOPILOT/V10/AGENTEN-BILAN-2026-09-02.md",
  "docs/AUTOPILOT/V10/BILAN-DEFAUTS.md",
  // 03.09, matin : les trois pages ecrites APRES ce bilan. Sans elles, le
  // deja-vu ne connaissait que les defauts MESURES — pas ce qu'on en avait
  // fait. Un tick pouvait donc lire « defaut confirme » et ignorer que la
  // reparation etait posee, le scenario declare inexistant, ou la question
  // tranchee. ENTSCHEIDUNGEN-31 est la plus importante des quatre : c'est
  // la seule page ou une regle NOUVELLE se lit avec la question qu'elle
  // remplace, et donc la seule qui empeche de mesurer l'ancienne.
  "docs/AUTOPILOT/V10/AGENTEN-REPARATION-2026-09-02.md",
  "docs/AUTOPILOT/V10/AGENTEN-98-PREUVES-2026-09-03.md",
  "docs/AUTOPILOT/V10/AGENTEN-V10-NACHT-2026-09-03.md",
  "docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-31-2026-09-03.md",
  "docs/AUTOPILOT/V10/REGISTER/KONSTATE.jsonl",
  "docs/AUTOPILOT/V10/REGISTER/DERIVEN.jsonl",
  "docs/AUTOPILOT/V10/REGISTER/VORAUSSICHT.jsonl",
  "docs/AUTOPILOT/V10/REGISTER/URTEILE.jsonl",
];

/** LA DENSITE, PAS LE SEMIS (n375, 27.08) — un registre JSONL porte une
 *  entree ENTIERE sur UNE ligne : deux, trois mille caracteres. Compter
 *  les radicaux n'importe ou dans une telle ligne, c'est faire de toute
 *  entree longue un aimant : trois mots epars sur trois mille suffisent.
 *  On ne compte donc que les radicaux qui se TIENNENT ENSEMBLE — dans
 *  une meme fenetre de FENETRE caracteres, la longueur d'une phrase qui
 *  enonce un fait. On rend aussi l'endroit, pour montrer le passage au
 *  lieu du debut de la ligne. */
const FENETRE = 400;

function densite(plie, mots) {
  const pos = [];
  for (const m of mots) {
    for (let i = plie.indexOf(m); i !== -1; i = plie.indexOf(m, i + 1)) pos.push({ m, i });
  }
  if (!pos.length) return { score: 0, ou: -1 };
  pos.sort((a, b) => a.i - b.i);
  let score = 0, ou = -1;
  for (let d = 0; d < pos.length; d++) {
    const fin = pos[d].i + FENETRE;
    const dedans = new Set();
    for (let f = d; f < pos.length && pos[f].i < fin; f++) dedans.add(pos[f].m);
    if (dedans.size > score) { score = dedans.size; ou = pos[d].i; }
  }
  return { score, ou };
}

export function vorbefund(schluessel, { max = 10, ausser = null } = {}) {
  const mots = [...new Set(PLIE(schluessel).split(/[^a-z0-9]+/g)
    .filter((m) => m.length >= 4 && !STOPP.has(m))
    .map((m) => m.slice(0, 5)))];
  if (mots.length < 2) return [];
  // Une MAJORITE des mots du fait, jamais un forfait de trois : sur une
  // clef de six mots, trois coincidences ne sont pas un souvenir.
  const seuil = Math.max(3, Math.ceil(mots.length * 0.6));
  const trouve = [];
  for (const datei of MEMOIRES) {
    const memoire = memoirePliee(datei);
    if (!memoire) continue;
    for (let i = 0; i < memoire.brut.length; i++) {
      const ligne = memoire.brut[i];
      if (ausser && ligne.includes(ausser)) continue;   // jamais l'entree elle-meme
      const { score, ou } = densite(memoire.plie[i], mots);
      if (score < seuil) continue;
      // Le passage QUI a repondu, pas la tete de la ligne (n375).
      const debut = Math.max(0, ou - 60);
      const text = (debut ? "…" : "") + ligne.slice(debut, debut + 300).trim() + (ligne.length > debut + 300 ? "…" : "");
      trouve.push({ datei, zeile: i + 1, score, text });
    }
  }
  return trouve.sort((a, b) => b.score - a.score || a.datei.localeCompare(b.datei)).slice(0, max);
}

// ============================================================
//  LE CODE LIVRE SE CHERCHE AU DISQUE, PAS DANS L'INDEX DE GIT
//  (03.09, nuit — c'est la lecon de l'adoption du worker 88, jamais
//  reportee sur la propagation).
//
//  CE QUI L'A FAIT NAITRE : `git grep -l ... -- src` ne voit QUE ce que
//  git suit. Dans la nuit du 02 au 03.09, 32 agents de mesure ont depose
//  85 fichiers de bancs, et les agents de reparation d'autres encore ;
//  apres la vague des 42 et les 15 agents des regles, ils sont 118
//  fichiers src/**/__tests__/agenten-*.test.js au disque ce matin (mesure
//  du 03.09), une part JAMAIS commitee. La propagation d'une decision de
//  le propriétaire etait donc aveugle PRECISEMENT aux bancs qui portent les
//  faits de cette nuit — elle rendait « 3 fichiers » la ou il y en a
//  peut-etre trente, et personne ne voit un resultat qui manque.
//  Deuxieme faute reparee au passage : `git grep "Wortlaut 170"` en
//  texte nu attrapait aussi « Wortlaut 1700 » ; la borne (?!\d) le
//  ferme, et n°170 / n170 sont acceptes comme partout ailleurs ici.
//  Troisieme : plus aucun git dans le Greffier — il dit ce QUI EXISTE.
// ============================================================
const IGNORE = new Set(["node_modules", ".git", "dist", "build", "coverage", ".vite", ".next"]);
const LISIBLE = /\.(js|jsx|ts|tsx|mjs|cjs|sql|md|json)$/;
const clauseRegex = (n) => new RegExp(`Wortlaut\\s+(?:n[°o]\\s*)?${n}(?!\\d)`);

/** Les fichiers de `racine` dont le TEXTE porte `rx`, en chemins repo
 *  relatifs a barres droites, tries. Parcours BORNE : `max` fichiers au
 *  plus — une arborescence qui enflerait ne doit pas faire tourner le
 *  Greffier sans fin, et la borne atteinte se DIT au lieu de se taire. */
function fichiersPortant(racine, rx, max = 20000) {
  const trouve = [];
  const pile = [racine];
  let vus = 0, borne = false;
  while (pile.length) {
    const d = pile.pop();
    let entrees;
    // Un dossier illisible (droits, lien casse) est un fait normal ici et
    // ne doit pas tuer la propagation ; il est saute, pas avale en silence.
    try { entrees = readdirSync(d, { withFileTypes: true }); }
    catch (e) { console.error(`GREFFIER: dossier saute ${d} (${e.code || e.message}).`); continue; }
    for (const e of entrees) {
      if (IGNORE.has(e.name)) continue;
      const p = join(d, e.name);
      if (e.isDirectory()) { pile.push(p); continue; }
      if (!LISIBLE.test(e.name)) continue;
      if (++vus > max) { borne = true; pile.length = 0; break; }
      let t;
      try { t = readFileSync(p, "utf8"); } catch { continue; }
      if (rx.test(t)) trouve.push(p.slice(repo.length + 1).replace(/\\/g, "/"));
    }
  }
  if (borne) console.error(`GREFFIER: parcours borne a ${max} fichiers sous ${racine} — la liste peut etre incomplete.`);
  return trouve.sort();
}

// ---- la table de repartition, inversee par Revier ----
function revendicationsDe(revier) {
  const z = JSON.parse(lire("docs/AUTOPILOT/V10/ZUTEILUNG.json"));
  const mienne = {};
  for (const [famille, table] of Object.entries(z)) {
    const liste = Object.entries(table).filter(([, r]) => r === revier).map(([k]) => k);
    if (liste.length) mienne[famille] = liste;
  }
  return mienne;
}

export function instruisDossier(revier) {
  const nom = revier.toUpperCase().replace(/^R(\d)$/, "R0$1");
  const cheminDossier = `docs/AUTOPILOT/V10/DOSSIERS/${nom}.md`;
  if (!existsSync(join(repo, cheminDossier))) throw new Error(`Dossier introuvable : ${cheminDossier}`);
  const dossier = lire(cheminDossier);
  const revend = revendicationsDe(nom.replace(/^R0/, "R"));

  // Les clauses citees par le dossier ET revendiquees a la table.
  const citees = new Set([...(revend.wortlaut || [])].map(String));
  for (const m of dossier.matchAll(/Wortlaut\s+(?:n[°o]\s*)?(\d{1,3})/g)) citees.add(m[1]);
  const clauses = [...citees].sort((a, b) => a - b)
    .map((n) => ({ n, texte: clauseVerbatim(n) })).filter((c) => c.texte);

  // Les faits ouverts des registres qui nomment ce Revier.
  const faits = {};
  for (const reg of Object.keys(REGISTER)) {
    const miens = offeneEintraege(reg).filter((e) => (e.revier || "") === nom.replace(/^R0/, "R") || (e.revier || "") === nom);
    if (miens.length) faits[reg] = miens;
  }

  // L'etat des organes, tel que leurs derniers rapports le disent.
  // ---- UN RAPPORT ILLISIBLE N'EST PAS UN ORGANE MUET (03.09) ----
  //  Le catch rendait `null`, et le dossier ecrivait alors « aucun lauf » :
  //  indiscernable d'un organe qui n'a jamais tourne. Le BOM UTF-8 de
  //  PowerShell suffit a produire ce silence (la lecon du 29.08, deja payee
  //  sur TICK-TIMEOUTS.json et jamais reportee ici). On retire le BOM, et
  //  si le fichier reste illisible on le DIT — sur stderr et dans le dossier.
  const organe = (p) => {
    if (!existsSync(join(repo, p))) return null;
    try { return JSON.parse(lire(p).replace(/^﻿/, "")); } catch (e) {
      console.error(`GREFFIER: ${p} illisible (${e.message}).`);
      return { verdict: "ILLISIBLE (le fichier existe mais ne se lit pas)", joue_le: "" };
    }
  };
  const porte = organe("docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json");
  const oeil = organe("docs/AUTOPILOT/V10/OEIL-LETZTER-LAUF.json");

  const parts = [];
  parts.push(`# DOSSIER INSTRUIT · ${nom} — compile le ${horodatage()} (heure locale)`);
  parts.push("");
  parts.push("Compile par le Greffier (zero token). Le texte du dossier fait foi ;");
  parts.push("les clauses sont lues VERBATIM a la source au moment de la compilation.");
  parts.push("");
  parts.push(LAGE_DER_SUITE);
  parts.push("## L'etat des organes au moment de l'instruction");
  parts.push("");
  parts.push(`Porte : ${porte ? porte.verdict + " (" + String(porte.joue_le).slice(0, 16) + ")" : "aucun lauf"}.`);
  parts.push(`Oeil : ${oeil ? oeil.verdict + " (" + String(oeil.joue_le).slice(0, 16) + ")" : "aucun lauf"}.`);
  parts.push("");
  parts.push("## Les revendications de la table de repartition");
  parts.push("");
  for (const [fam, liste] of Object.entries(revend))
    parts.push(`${fam} : ${liste.join(", ")}`);
  if (!Object.keys(revend).length) parts.push("(aucune revendication a la table)");
  parts.push("");
  if (Object.keys(faits).length) {
    parts.push("## Les faits OUVERTS des registres qui nomment ce Revier");
    parts.push("");
    for (const [reg, liste] of Object.entries(faits))
      for (const e of liste)
        parts.push(`${e.id} (${reg}) : ${JSON.stringify(e).slice(0, 200)}`);
    parts.push("");
  }
  parts.push("## Les clauses du Wortlaut, verbatim");
  parts.push("");
  for (const c of clauses) { parts.push(c.texte); parts.push(""); }
  parts.push("## Le dossier, verbatim");
  parts.push("");
  parts.push(dossier.trimEnd());
  parts.push("");

  const sortie = join(repo, "docs", "AUTOPILOT", "V10", "INSTRUIT");
  mkdirSync(sortie, { recursive: true });
  const fichier = join(sortie, `${nom}.md`);
  writeFileSync(fichier, parts.join("\n"), "utf8");
  return { fichier: `docs/AUTOPILOT/V10/INSTRUIT/${nom}.md`, clauses: clauses.length, faits };
}

export function propageEntscheidung(nummer) {
  const n = String(nummer);
  const z = JSON.parse(lire("docs/AUTOPILOT/V10/ZUTEILUNG.json"));
  const revier = (z.wortlaut || {})[n] || null;

  // Les dossiers qui citent la clause.
  const dossiers = [];
  const dd = join(repo, "docs", "AUTOPILOT", "V10", "DOSSIERS");
  for (const f of readdirSync(dd)) {
    if (!f.endsWith(".md")) continue;
    const t = readFileSync(join(dd, f), "utf8");
    if (new RegExp(`Wortlaut\\s+(?:n[°o]\\s*)?${n}(?!\\d)`).test(t)) dossiers.push(f.replace(".md", ""));
  }

  // Les bancs qui portent la clause (le code livre, jamais les archives).
  const bancs = fichiersPortant(join(repo, "src"), clauseRegex(n));

  return {
    entscheidung: n,
    revier,
    dossiers_a_rejouer: dossiers,
    bancs_et_code: bancs,
    clause: (clauseVerbatim(n) || "(clause introuvable)").split("\n")[0],
  };
}
