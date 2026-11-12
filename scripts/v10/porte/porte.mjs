// ============================================================
//  V10 · LA PORTE — plus rien n'entre en production sans preuve
//  (KONZEPT-V10.md, chapitre 6.1). Elle rejoue le patrimoine entier,
//  dans l'ordre, et s'arrête au premier rouge : un build qui casse une
//  preuve NE PART PAS. Le défaut du 12.08 (un build rouge parti en
//  production) devient physiquement impossible.
//
//  Les étapes, sérielles :
//   P1  eslint, propre (98 s sur 80 fichiers le 02.09 ; 124 s en repli
//       INTÉGRAL sur 371 fichiers le 03.09 à 00:46Z ; jusqu'à 9 min sur
//       un gros diff) ;
//   P2  la suite vitest COMPLÈTE (bancs de campagne + banc génératif ;
//       depuis le 02.09 aussi les bancs des agents,
//       src/**/__tests__/agenten-<territoire>-*.test.js) ;
//   P3  le build, code de sortie lu sans tube (la leçon du 12.08) ;
//   P4  l'Œil : la matrice contre le référentiel, lois L1..L4 ;
//   P5  SCHIRM en local : le ticket ;
//   P6  SEULEMENT avec --deploy : deploy-guard puis wrangler deploy ;
//   P7  après un déploiement : SCHIRM --produktion — sur les surfaces
//       qu'il JOUE réellement, et il dit lesquelles il saute (n373).
//
//  Sans --deploy, la Porte s'arrête après P5 : « VERTE, prêt à
//  déployer ». Elle n'invente aucun droit : elle exécute la discipline
//  que la campagne payait à la main.
//
//  Usage :
//    node scripts/v10/porte/porte.mjs             (contrôle, sans envoi)
//    node scripts/v10/porte/porte.mjs --deploy    (contrôle puis envoi)
//
//  DEPUIS LE 02.09 (SOIR), CE QUE LA SUITE EST DEVENUE (32 agents de
//  mesure, 45 de réparation — AGENTEN-BILAN-2026-09-02.md,
//  AGENTEN-REPARATION-2026-09-02.md) : 245 défauts rapportés, 112 jugés
//  graves — 73 CONFIRMÉS par un réfutateur (registre K-1452..K-1524),
//  39 RÉFUTÉS —, 133 moyens ou bas ; 194 réparés, 37 refusés (scénario
//  sans producteur : leurs preuves sont devenues des tests SAINS), 32
//  renvoyés. Le dossier de règles K-1525 était clos par K-1542, le propriétaire
//  ayant retenu toutes les recommandations de CETTE vague-là.
//
//  ET LA NUIT DU 02 AU 03.09 A REMIS UNE COUCHE (42 agents, un par banc
//  — AGENTEN-98-PREUVES-2026-09-03.md, AGENTEN-V10-NACHT-2026-09-03.md) :
//  146 preuves de plus réparées, 39 rendues SAINES, 13 laissées debout,
//  et 31 RÈGLES POSÉES À LE PROPRIÉTAIRE. Registre : 69 des 73 clefs de campagne
//  sont FERMÉES ; 4 restent ouvertes — K-1462, K-1463, K-1468, K-1469.
//
//  03.09 AU MATIN — LES 31 SONT TRANCHÉES, ET CE PARAGRAPHE DISAIT LE
//  CONTRAIRE. Il portait « encore sans réponse », et la règle qui suivait
//  (« tant que le propriétaire n'a pas répondu, ces 31 points se nomment en
//  attente de décision ») commandait donc à la Porte et aux sondes de
//  ménager un état qui n'existe plus. le propriétaire a répondu EN BLOC — « toutes
//  les questions ont comme réponse ta recommandation » — et 15 agents
//  d'implémentation les ont POSÉES le matin même (ENTSCHEIDUNGEN-31-
//  2026-09-03.md). La conséquence pour l'instrument tient en une phrase,
//  et elle est plus exigeante que l'ancienne : UNE SONDE MESURE DÉSORMAIS
//  LA RÈGLE NOUVELLE, JAMAIS L'ANCIENNE. Un écran qui obéit à la décision
//  n'est pas un défaut ; un écran resté à l'état d'avant en est un. Les
//  31 sont listées plus bas, en tête de ce que P2 câble.
//
//  COMPTÉ LE 03.09 AU MATIN SUR L'ARBRE : 790 fichiers de test, dont 118
//  bancs d'agents (src/**/__tests__/agenten-<territoire>-*.test.js),
//  ~10 975 tests VERTS et 7 seulement « expected fail » (ils étaient 11
//  après la nuit, 98 à 00:46Z, et 469 le 02.09 : les vagues les ont
//  retournés). Le compte des 7 se relit à tout instant, sans jouer la
//  suite : `it.fails(` sous src/ — c'est LUI la vérité, jamais ce
//  commentaire. P2 : 283 s mesurées le 03.09 à 00:46Z ; 2 à 3 min machine
//  libre, 6 à 10 min sous charge. Les bancs des agents prouvent un défaut par
//  `it.fails(...)` : le test PASSE tant que le défaut existe et se
//  retourne en `it(...)` à la réparation. Le bilan de vitest les compte
//  À PART, dans un seau « expected fail » qui n'est PAS un seau de
//  rouges. P2 ne lit que le CODE DE SORTIE de vitest, jamais son texte
//  — c'est ce qui la garde juste : un lecteur qui compterait les mots
//  « fail » du bilan prendrait ces attendus pour des échecs. La ligne
//  « Tests … » entre au rapport (`bilanz`) pour DÉCRIRE, pas pour juger,
//  et depuis le 03.09 elle porte son propre démenti (`erwartete_fehler`,
//  plus bas : le nombre relevé, dit comme des preuves ouvertes).
//
//  CE QUE P2 PORTE DEPUIS CETTE NUIT, et que la Porte n'a pas à savoir
//  autrement que par le code de sortie de vitest — écrit ici pour que
//  personne ne cherche ailleurs pourquoi la suite a grossi : la garde
//  n158 (aucune écriture sans Verlauf) couvre désormais TOUS les
//  repositories avec une liste BEKANNT ; et les décisions du 02.09 au soir
//  Q22..Q30 ont leurs bancs (attention au NUMÉRO : ce Q22..Q30-là est
//  celui des huit questions du 02.09 au soir, PAS celui des 31 du 03.09
//  au matin — deux listes, deux numérotations, et un lecteur pressé les
//  confond. Q22 : la loi du pouce se mesure sur le label qui ACTIVE ;
//  Q25 : « + Mitarbeiter » ne pré-choisit plus 100 SI, la carte dit
//  « (offen) » ; Q27 : les <select> de Kfz-Kosten/Versicherung/Ereignisse
//  portent « — ⚠ TÜV abgelaufen »).
//
//  LA GARDE DES MIGRATIONS, ÉTAT DU 03.09 AU MATIN — ET CE PASSAGE
//  VIEILLISSAIT D'UNE MIGRATION PAR NUIT. Il disait « 53 le 02.09 puis 54
//  le 03.09 » et donnait l'empreinte des droits 6e27776a48da : les deux
//  chiffres sont morts avant midi. Le compte est de 57 migrations (dépôt
//  et base d'accord, MIGRATIONS-WACHE-LETZTER-LAUF.json du 03.09 06:13Z),
//  l'empreinte des droits vaut e1334423811b, et la référence a été
//  RE-POSÉE sur elle (552 grants, 74 RLS, 128 policies). Les quatre
//  dernières, toutes APPLIQUÉES : 20260903031700 (rolle_aus_drole — les
//  trois profils perdus obtiennent leur claim user_role), 20260903090000
//  (Q13, permissions miroir), 20260903091000 (Q15, lohnsatz.select),
//  20260903092000 (kosten_zuordnung_manuell accepte le texte).
//  scripts/v10/balayage/migration-anwenden.mjs en applique une par son
//  nom. LA LEÇON POUR CET EN-TÊTE : ne plus recopier ici un compte qui
//  bouge — le nommer avec sa SOURCE, qui, elle, se relit.
//
//  ET DEPUIS LA NUIT DU 03.09, LA SUITE CÂBLE AUSSI CECI — écrit ici
//  pour qu'aucune sonde n'accuse un écran qui obéit désormais à la
//  règle. (Les Qnn de CE paragraphe sont ceux des RENVOIS de la nuit,
//  encore une autre numérotation que les huit du 02.09 au soir et que
//  les 31 du 03.09 au matin ; les trois listes se croisent sur les mêmes
//  numéros sans parler des mêmes choses.) Q06/Q41, un profil inconnu
//  ouvre « konto » et la cloche ne lui ouvre RIEN (roles.js#startAnsicht
//  et notifications/logic.js ne replient plus sur DISPO_ALLOW.master) ;
//  Q21, les heures du PLAN ne comptent plus comme réel
//  (abschlussDatenJeSchicht prend un 3e argument istZeiten) ; Q49, le
//  total du fichier DATEV vaut l'AUSZAHLUNG et non le brut (lignes 2000
//  Abzuege et 2001 Rundung), et
//  « 1000;Grundlohn;0.00;0.00 » ne s'écrit plus pour un mois sans
//  Einsatz, sans heure et sans euro ; un TÜV déjà expiré ne lève plus
//  que le plancher 7 ; un nom de chantier n'est jamais une adresse
//  (lib/baustellen-adresse.js rend "") ; todoLoeschen refuse une cible
//  absente ; revDate/isoDay/dayDate/monthKey/monthLabel/weekTagFor
//  refusent une date illisible et rendent null ou "" — jamais NaN ni
//  « Invalid Date » ; markGelesen ne redate pas une lecture déjà posée ;
//  l'écran de connexion parle les SIX langues (16 phrases traduites,
//  les deux listes de dette VIDES, leur plafond à zéro) ; la garde n337
//  tolère 17 valeurs turques sans signes (« Tekrar dene ») ; un
//  Stundenlohn orphelin se retire à la main depuis l'écran
//  Stundenlöhne, sous mot à taper.
//
//  LA LIGNE « SUSPENDUE » NE L'EST PLUS (03.09, matin). Ce paragraphe
//  finissait sur une exception : les trois profils rendus par la
//  migration avaient un rôle et ZÉRO permission, donc authorize() leur
//  rendait faux, « c'est la question Q13, posée à le propriétaire ». Q13 est
//  TRANCHÉE et POSÉE : la migration 20260903090000 leur donne leurs
//  permissions MIROIR — exactement ce que DISPO_ALLOW leur montrait
//  déjà, jamais un euro de paie. Il n'y a donc plus rien de suspendu
//  ici, et une sonde qui verrait encore ces trois-là sans droit mesure
//  un DÉFAUT, non une attente.
//
//  LES 31 DÉCISIONS DU MATIN, TELLES QU'UNE SONDE DOIT LES MESURER
//  (ENTSCHEIDUNGEN-31-2026-09-03.md fait foi ; ce résumé sert à ne pas
//  crier sur un écran qui obéit) : un Einsatz à date illisible paraît
//  dans Lohn ▸ Klärung sous « Datum unlesbar » (Q1) ; rallumer une démo
//  déjà allumée ne fait RIEN (Q2) ; « Protokolle leeren » exige motif et
//  auteur réel (Q3) ; « Stunden gerundet angezeigt » est écrit sous
//  Lohnkosten (Q4) ; aucun mois clos n'est retouché, l'outil est
//  scripts/v10/balayage/avances-doppelt.mjs (Q5) ; la sentinelle S3
//  compare au BRUTTO, Lohnarten brutes seules (Q6) ; les quatre décisions
//  d'argent du carburant tracent AVEC le montant (Q7) ; _setStatus et
//  _setStatusErstmals ne tracent PAS (Q8) ; les trois profils de
//  DARF_RECHTE_AENDERN sont unentziehbar là où le standard les porte
//  (Q9) ; le PDF du Nachweis porte la case « (offen) » (Q10) ; un mois
//  sans heures mais avec coupe ouvre sa ligne Brutto 0 / Auszahlung
//  négative (Q11) ; reposer après un retrait ne notifie personne (Q12) ;
//  permissions miroir pour unterkunft/fahrgemeinschaft/projektmanager
//  (Q13) ; deux sujets de Mitteilungen (Q14) ; permission lohnsatz.select
//  — les taux NOMINATIFS restent aux 3 rôles d'hier, l'Einsatzleitung
//  garde les euros du SUIVI (Q15) ; BueroTab montre ces euros à
//  l'Einsatzleitung et son bandeau ne nomme plus lohn.select (Q16) ;
//  kraftstoff et fuhrpark lisent le bloc 04 (Q17) ; material lit 06, lnb
//  07 et 08 (Q18) ; teamleiter a 8 blocs, sans 04 (Q19) ; les droits se
//  relisent à CHAQUE changement d'écran, la phrase du panneau a changé
//  (Q20) ; la cloche vise un COMPTE, adresse konto:<id>, rechtEntzogenNotif
//  (Q21) ; les jours de janvier mis de côté se reprennent au passage
//  d'année (Q22) ; le carburant se range jour par jour, calcFuelWeek.proTag
//  (Q23) ; les trois phrases d'erreur de l'écran de connexion passent par
//  tt(), dette à ZÉRO (Q24) ; le domaine « buero » entre dans la matrice
//  (Q25) ; la garde des deux verrous du mois est OBLIGATOIRE — un appel
//  sans profil est REFUSÉ (Q26/Q29) ; le chip du Wochenplan exige une
//  Ist-Zeit à partir du 01.09.2026 (Q27) ; gueltigBis sur les documents
//  qui expirent (Q28) ; la trace de clôture nomme le profil RÉEL (Q30) ;
//  un Stundenlohn orphelin se retire à la main (Q31). Et Q49 : la photo
//  de clôture prend `summe.brutto`, jamais `summe.bruttoGerundet`
//  (abschluss/logic.js) — c'est de l'argent, le propriétaire l'a tranché.
//
//  Aucune de ces gardes ne s'appelle d'ici : elles vivent dans la suite,
//  et P2 les joue toutes.
// ============================================================
import { spawnSync } from "node:child_process";
import { writeFileSync, readFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const DEPLOY = process.argv.includes("--deploy");

// 04.09 (K-1874/K-1877) — BOUCLE FERMEE CASSEE ICI. `p4_boden` n'avait qu'un
// seul site d'ecriture, DANS la marche P4 : une Porte morte en P2 ecrivait un
// rapport sans la clef, un banc du tronc lisait ce rapport, rougissait, tuait
// P2 au lauf suivant — donc P4 n'etait plus jamais atteinte, donc la clef
// n'etait plus jamais ecrite. La Porte ne pouvait plus redevenir verte par
// elle-meme, sans une ligne d'application en cause. Le rapport DIT desormais
// toujours l'etat de son sol : « pas atteinte » est un fait, pas un trou.
const rapport = { joue_le: new Date().toISOString(), mode: DEPLOY ? "DEPLOY" : "CONTROLE", etapes: [], verdict: "VERTE",
  p4_boden: { eigen: false, grund: "P4 pas atteinte a ce lauf (marche anterieure rouge, ou marche sautee) — aucun sol n'a ete pris" } };

/** Une marche SAUTEE porte son motif au rapport et a l'ecran, comme un
 *  refus (regle du 09.08). Sauter en silence, ce serait retirer une
 *  garde et laisser le mot « VERTE » promettre ce qu'il ne mesure plus. */
function sautMitGrund(nom, motif) {
  console.log(`  ${nom} ... SAUTEE — ${motif}`);
  rapport.etapes.push({ nom, ok: true, uebersprungen: true, motif, duree_s: 0 });
  return true;
}

// ============================================================
//  LA COLLISION N'EST PAS UN DEFAUT (28.08, deux mesures).
//
//  Six workers modifient l'arbre pendant que la Porte le lit. Deux
//  rouges FANTOMES l'ont prouve le meme soir : vitest rouge sur un test
//  qu'un worker ECRIVAIT (vert deux minutes plus tard, sans qu'une
//  ligne bouge), puis eslint rouge en ENOENT sur un script JETABLE cree
//  puis supprime pendant le lint. Aucun des deux n'etait un defaut, et
//  chacun a bloque tout deploiement.
//
//  LA REGLE : une marche qui echoue sur une SIGNATURE DE COLLISION se
//  rejoue UNE fois. Un vrai defaut echoue deux fois — il ne guerit pas
//  parce qu'on regarde a nouveau. La reprise est ECRITE au rapport :
//  elle ne se cache pas, sinon elle deviendrait le moyen de faire
//  passer un rouge intermittent pour un vert.
// ============================================================
// 29.08 — « UNKNOWN: unknown error, open » est le VERROU DE FICHIER de
// Windows : un test ecrit docs/AUTOPILOT/V10/INSTRUIT/R01.md a l'instant ou
// un mesureur du pool ecrit le meme fichier (depuis le 02.09, INSTRUIT/ est
// hors git — .gitignore l.42 — mais le fichier s'ecrit toujours, et le
// verrou reste possible). Mesure du jour : rouge en
// suite complete, VERT quand le test est rejoue seul. Le signe manquait a
// cette liste, donc la Porte n'aurait pas rejoue : elle aurait bloque un
// deploiement sain. Le motif reste etroit a dessein — un verrou nomme, pas
// un « UNKNOWN » general, qui ferait rejouer de vrais rouges.
const KOLLISION = /ENOENT|no such file or directory|EBUSY|EPERM.*open|UNKNOWN.*open|file changed as we read|cannot find module.*tmp/i;

// ============================================================
//  02.09 — LA REGLE CI-DESSUS NOMMAIT DEUX CAS ET N'EN TENAIT QU'UN.
//
//  `KOLLISION` est un motif de TEXTE : il attrape le second fantome du
//  28.08 (ENOENT sur un jetable efface pendant le lint), jamais le
//  premier — « vitest rouge sur un test qu'un worker ECRIVAIT ». Celui-la
//  ne rend pas d'erreur d'entree-sortie : il rend une assertion ratee,
//  un texte ordinaire. Et il ne FAUT PAS l'attraper par le texte, sous
//  peine de laisser passer de vrais defauts (le banc ㊻ le garde).
//
//  MESURE QUI L'A PAYE : Porte de 13:30:33Z ce jour, P2 vitest ROUGE,
//  aucune reprise, sur une assertion du banc n429 qui lit une chaine
//  presente et dans HEAD et dans l'arbre — donc non falsifiable par le
//  code, seulement par la lecture du fichier pendant qu'un worker
//  vivant le reecrivait (mtime 13:37:56Z, en pleine marche). Rejoue
//  seul a 13:41:34Z, sans qu'une ligne bouge : 11/11 VERT. Un
//  deploiement sain est reste bloque. C'est le fait K-0105, « la Porte
//  est ROUGE au rejeu de cadence », mis de cote cinq fois.
//
//  LA SECONDE SIGNATURE EST UN FAIT, PAS UNE RESSEMBLANCE : l'arbre
//  a-t-il bouge PENDANT la marche ? On l'empreinte avant, on le relit
//  apres (scripts/v10/porte/baumbewegung.mjs). Rien n'est desserre :
//  la reprise reste UNE, un vrai defaut echoue toujours deux fois, et
//  elle s'ECRIT au rapport en nommant les fichiers qui ont bouge.
// ============================================================
// 03.09 (13 h, n436) : `solNehmen`/`lebtNoch` remplacaient ici l'appel
// direct a `bodenBesetzt` — repondre en HTTP n'est pas un titre de
// propriete. 04.09 (K-1803) : la Porte ne prend plus de sol du tout et
// n'importe donc plus ces deux faits ; ils vivent toujours dans
// baumbewegung.mjs, mesures et tenus par un banc, et c'est l'Œil qui les
// importe maintenant (oeil.mjs, `prendreLeSol`). Une importation qu'on
// n'utilise plus se retire : elle ferait croire a un geste qui n'existe pas.
const { abdruck, gewandert, roteBancs, startetProzess, kopfUndSchwanz } = await import("./baumbewegung.mjs");
const OHNE_GIT = "git n'a pas repondu : impossible de dire si l'arbre a bouge — on rejoue plutot que de bloquer";

// ============================================================
//  02.09 (SOIR) — UNE MARCHE N'AVAIT PAS DE BORNE.
//
//  `spawnSync` attendait sans limite : une suite qui pend (un worker
//  vitest bloque, un Chrome qui ne repond plus) tenait la fenetre MESS
//  pour toujours, et les couloirs A/B/C du moteur avec elle. La ronde
//  abat la Porte ENTIERE a 30 min (ronde.mjs, werkzeug("porte", …, 30))
//  — mais une Porte lancee a la main ou par le routeur n'a personne
//  au-dessus d'elle. Le budget est PAR MARCHE et se tare sur la suite
//  telle qu'elle est ce soir (AGENTEN-BILAN-2026-09-02) : P2 de 6 a
//  10 min (330 s mesurees a 18:00Z), P1 jusqu'a 9 min sur un gros diff.
//  Le DOUBLE du pire mesure — pas le budget d'une suite de 2 minutes,
//  qui declarerait ROUGE une suite saine.
//
//  03.09 (MATIN) — LA SUITE A ENCORE GROSSI (790 fichiers, ~10 975 verts,
//  7 « expected fail ») ET LE BUDGET NE BOUGE PAS. Mesure de la nuit :
//  P2 283 s a 00:46Z, machine libre ; 2 a 3 min libre, 6 a 10 min sous
//  charge — le pire mesure reste 10 min, le double reste 20. Baisser le
//  budget a la mesure du jour LIBRE (3 min) rendrait ROUGE, sous charge,
//  une suite parfaitement saine : c'est le piege que cet en-tete
//  interdit depuis le 02.09, et il vaut aussi dans ce sens-la.
//
//  Un budget depasse est ROUGE, il s'ECRIT (« SANS REPONSE »), et il ne
//  se rejoue PAS : rejouer doublerait un temps deja hors mesure, et la
//  collision n'y est pour rien. Sous Windows, terminer le shell laisse
//  vivre ses enfants (le node de vitest) : on les abat par leur parent,
//  sans quoi la marche suivante mesurerait a cote d'un fantome qui ecrit.
//  A noter, hors de ce fichier : P1 + P2 au pire font deja 19 min, une
//  reprise de P2 passe la borne de 30 min de la ronde.
// ============================================================
const ZEITBUDGET_MIN = 20;
// 04.09.2026 (07 h), K-1942 — LE BUDGET SUIT LA MARCHE. P5 et P7 jouent desormais 59 sondes
// (les a9-* de la ronde 3, les m8-* de la ronde 8) : le lauf de 04:26Z a ete abattu a 1202 s alors
// qu il mesurait encore, sept sondes debout, et la Porte ne pouvait plus fermer quel que soit
// l etat du code. Decision (session, sur la question posee par le couloir Porte) : un budget PAR
// marche — les marches d ecran ont le leur, les autres gardent les 20 min.
const SCHIRM_BUDGET_MIN = 50;

/** Les enfants d'un shell abattu par le budget. `spawnSync` termine cmd.exe,
 *  pas ce que cmd.exe avait lance ; les orphelins gardent le pid de leur
 *  parent mort, c'est par lui qu'on les retrouve. Windows seulement — la
 *  machine du moteur ; ailleurs on le DIT plutot que de faire semblant. */
function waisenFaellen(pid) {
  if (!pid) return "pid du shell inconnu, rien a abattre";
  if (process.platform !== "win32") return `plateforme ${process.platform} : les enfants du shell ${pid} ne sont pas abattus (geste Windows seulement)`;
  const r = spawnSync("powershell", ["-NoProfile", "-NonInteractive", "-Command",
    `Get-CimInstance Win32_Process -Filter 'ParentProcessId=${Number(pid)}' | ForEach-Object { taskkill /PID $_.ProcessId /T /F | Out-Null; $_.ProcessId }`],
    { encoding: "utf8", shell: false, timeout: 60000 });
  const abattus = (r.stdout || "").split("\n").map((s) => s.trim()).filter(Boolean);
  return abattus.length ? `enfant(s) du shell ${pid} abattu(s) : ${abattus.join(", ")}` : `aucun enfant vivant sous le shell ${pid}`;
}

/** SANS REPONSE : la marche a ete COUPEE, on n'a pas de mesure. `spawnSync`
 *  le dit de deux facons — l'erreur ETIMEDOUT du budget, ou un enfant
 *  termine par un SIGNAL sans code de sortie (le geste du budget sous
 *  Windows, ou un taskkill venu d'ailleurs). Les deux valent « rien
 *  mesure », et aucune ne se rejoue : rejouer doublerait un temps deja
 *  hors mesure. Le rapport dit LAQUELLE des deux, pour ne pas nommer
 *  « budget depasse » ce qui n'en est pas un. (03.09) */
function ohneAntwort(r) {
  if (r.error && r.error.code === "ETIMEDOUT") return true;
  return r.status === null && Boolean(r.signal);
}

/** La ligne « Tests  N passed | … » de vitest, debarrassee de ses couleurs.
 *  Elle DECRIT ce que P2 a joue ; le verdict reste le code de sortie.
 *
 *  03.09 — CE COMMENTAIRE DISAIT UNE CHOSE FAUSSE SUR L'APP QU'IL MESURE.
 *  Il affirmait que « les `it.fails` des agents y comptent comme passes ».
 *  Ils ne le font PAS : vitest les compte A PART, dans son propre seau.
 *  Releve du 03.09 a 00:46Z, dans PORTE-LETZTER-LAUF.json :
 *    « Tests 10626 passed | 98 expected fail (10724) »
 *  — et la marche etait VERTE (exit 0). Apres la vague de la nuit la meme
 *  ligne se lisait « 10 789 passed | 11 expected fail (10 800) » ; apres
 *  les 15 agents du MATIN elle se lit « ~10 975 passed | 7 expected fail ».
 *  Le chiffre qui suit « passed » n'est donc pas le total, et un lecteur qui
 *  additionnerait mal — ou qui verrait le mot « fail » — croirait la Porte
 *  rouge sur une suite saine. */
const FARBEN = new RegExp(String.fromCharCode(27) + "\\[[0-9;]*m", "g");
function vitestBilanz(ausgabe) {
  const m = ausgabe.replace(FARBEN, "").match(/^\s*Tests\s+\d.*$/m);
  return m ? m[0].trim().replace(/\s+/g, " ") : null;
}

/** Le seau « expected fail » du bilan, releve pour etre DIT — jamais pour
 *  juger. (03.09) Une preuve d'agent encore ouverte (`it.fails`) sort dans
 *  ce seau : elle est un defaut CONNU, pas un rouge de la Porte, et elle
 *  n'a jamais touche le code de sortie. On le nomme au rapport et a
 *  l'ecran pour que la phrase de l'instrument dise ce que le chiffre veut
 *  dire : 7 preuves ouvertes le 03.09 au matin, 11 apres la nuit, 98 a
 *  00:46Z, 469 le 02.09. */
function erwarteteFehler(bilanz) {
  const m = bilanz && bilanz.match(/(\d+)\s+expected fail/);
  return m ? Number(m[1]) : null;
}

// ============================================================
//  n436 (K-1405, DEPOSE LE 02.09, REJOUE ET REPARE LE 03.09) — LE
//  RAPPORT DE LA PORTE GARDAIT LA PILE ET PERDAIT LA CAUSE.
//
//  L'extrait etait `slice(-8)` : les HUIT DERNIERES lignes. Or sur un
//  echec node comme sur un echec vitest, le MESSAGE est en TETE et le
//  bruit en QUEUE. Deux mesures independantes l'ont paye le 02.09 : le
//  P4 rouge de 14:17:33Z (mort dans `page.goto`) dont le rapport ne
//  garde que la pile ; et le P6b rouge de 14:38:23Z, qui commence AU
//  MILIEU d'une phrase de wrangler (« Common causes: ... fetch failed »),
//  l'en-tete qui nomme l'operation ayant disparu.
//
//  Le REJEU du 03.09 le refait a la commande, hors de toute Porte : une
//  sortie vitest reelle (`npx vitest run` sur une sonde jetable) finit
//  par le source du test, les compteurs et « Duration ... » — huit
//  lignes ou « AssertionError: expected 1 to be 2 » ne figure PAS. Le
//  defaut se produit donc encore : il est REPARE, pas classe.
//
//  LE REMEDE GARDE LES DEUX BOUTS et dit ce qu'il jette. Jamais un
//  extrait plus court qu'avant : quand la sortie tient dans le budget,
//  elle passe ENTIERE. La coupure elle-meme est ecrite en clair, pour
//  qu'un lecteur sache qu'il lui manque quelque chose et combien —
//  meme famille que la faute du BAUJOURNAL (« un garde-fou lit le
//  bilan, jamais un extrait »), prise par l'autre bout.
// ============================================================
//  Le geste lui-meme vit dans baumbewegung.mjs, avec les deux autres
//  pieces que la Porte ne peut pas mesurer sur elle-meme : porte.mjs
//  prend la fenetre MESS des sa premiere ligne executee, aucun banc ne
//  l'importe, et une reparation sans banc n'est pas une reparation.
// ============================================================
//  n437 (K-1406, DEPOSE LE 02.09, REJOUE ET REPARE LE 03.09) — UN BANC
//  QUI LANCE UN PROCESSUS EXTERNE ROUGISSAIT SANS RECOURS.
//
//  Mesure du 02.09 : P2 ROUGE sur n398-marqueur-destructif.test.js,
//  rejoue seul 5/5 VERT, rejoue en suite complete 662/662 VERT, arbre
//  IMMOBILE (la garde d'arbre est restee muette, a juste titre). Ce
//  banc n'ecrit pas la regle, il l'EXECUTE : un `powershell.exe` NEUF
//  par cas. Sous des centaines de fichiers en workers paralleles et une
//  ronde qui marche a cote, la creation de processus se refuse.
//
//  LA SIGNATURE EST UN FAIT, PAS UNE RESSEMBLANCE, comme le mouvement
//  de l'arbre : on ne demande pas a quoi le message ressemble — on
//  demande QUELS bancs vitest a declares rouges, puis on LIT leur
//  source. Un banc qui lance un processus se rejoue UNE fois. Un vrai
//  defaut echoue deux fois, et rien ici ne change cela : la reprise
//  reste UNE pour toute la marche, toutes signatures confondues.
//
//  ET LE ROUGE DIT LEQUEL, rejoue ou pas : les bancs rouges entrent au
//  rapport (`rote_bancs`) et a l'ecran. C'est la moitie qui manquait le
//  02.09 — le rapport ne portait que « [2/2] » et le source du test.
// ============================================================
function prozessBancs(texte) {
  const bancs = roteBancs(texte);
  const mit = bancs.filter((b) => startetProzess(repo, b) === true);
  return { bancs, mit };
}

/** Le MOTIF de la reprise, en un mot lisible. Il vit hors de `etape` pour
 *  que la condition de reprise et le second lancer restent voisins : le
 *  banc ㊻ de v10.moteur lit cette distance (« KOLLISION.test ... spawnSync »),
 *  et il a raison de le faire — une reprise dont le declencheur s'eloigne
 *  de son geste est une reprise qu'on ne relit plus. (03.09) */
function signatur(texte, bewegt, prozess, zusatz) {
  return (texte.match(KOLLISION) || [""])[0]
    || (bewegt === null ? OHNE_GIT
      : bewegt.length ? `l'arbre a bouge pendant la mesure (${bewegt.length} fichier(s))`
        : prozess.mit.length ? `banc(s) a processus externe : ${prozess.mit.join(", ")} (n437)`
          : zusatz);
}

function etape(nom, commande, args, options = {}, zusatzSignatur = null) {
  const debut = Date.now();
  process.stdout.write(`  ${nom} ... `);
  const vorher = abdruck(repo);
  // 02.09 (soir) : les deux lancers partagent le meme budget (voir ZEITBUDGET_MIN).
  const lauf = { cwd: repo, shell: true, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, timeout: ZEITBUDGET_MIN * 60000, ...options };
  let r = spawnSync(commande, args, lauf);
  let reprise = null;
  // 03.09 — LE BUDGET NE VALAIT QUE POUR LE PREMIER LANCER. `ueberzogen`
  // et `waisen` etaient des `const` calcules sur `r` AVANT la reprise, et
  // jamais relus apres. Une marche rejouee qui pendait sortait donc en
  // « ROUGE (exit null) » — le mot faux — et surtout ses enfants (le node
  // de vitest) n'etaient PAS abattus : ils continuaient d'ecrire pendant
  // que la marche suivante mesurait, ce que la regle des orphelins
  // ci-dessus interdit precisement. On les recalcule apres le second
  // lancer ; la reprise, elle, reste UNE.
  let ueberzogen = ohneAntwort(r);
  let coupure = ueberzogen ? (r.error && r.error.code) || `signal ${r.signal}` : null;
  let waisen = ueberzogen ? waisenFaellen(r.pid) : null;
  const texte = (r.stdout || "") + (r.stderr || "");
  const bewegt = r.status === 0 || ueberzogen ? [] : gewandert(repo, vorher);
  // n437 : les bancs rouges, et ceux d'entre eux qui lancent un processus.
  const prozess = r.status === 0 || ueberzogen ? { bancs: [], mit: [] } : prozessBancs(texte);
  if (r.status !== 0 && !ueberzogen
      && (KOLLISION.test(texte) || bewegt === null || bewegt.length || prozess.mit.length || zusatzSignatur)) {
    const signe = signatur(texte, bewegt, prozess, zusatzSignatur);
    process.stdout.write(`(collision « ${signe} » — on rejoue une fois) `);
    // ============================================================
    //  03.09.2026 (soir) — K-1744 · « SUR » SE DIT DU SECOND LANCER,
    //  PAS DU PREMIER.
    //
    //  MESURE : PORTE-LETZTER-LAUF.json du 16:23:00Z nomme
    //  src/__tests__/v10.oeil-sol-etranger.test.js parmi ses bancs
    //  rouges avec `reprise.attribution = "SUR"` — ce banc est VERT
    //  (rejoue seul a 16:50:20Z et dans le vitest complet de 16:51Z,
    //  3/3). La cause tient en une ligne : `bewegt` etait calcule UNE
    //  fois, sur l'empreinte d'AVANT le PREMIER lancer, et jamais repris.
    //  « SUR » etait donc ecrit parce que l'arbre avait bouge au premier
    //  tour, sans que personne ne verifie qu'il s'etait tenu tranquille
    //  pendant le second — c'est-a-dire pendant le lancer QUI A DECIDE
    //  du verdict. Une attribution qui ne regarde pas la mesure qu'elle
    //  qualifie n'est pas une attribution.
    //
    //  L'arbre est donc rephotographie JUSTE AVANT la reprise et relu
    //  juste apres : « SUR » ne se dit plus que d'un sol qui bougeait
    //  ENCORE pendant le second lancer ; un sol redevenu tranquille rend
    //  « UNSICHER », avec la phrase qui dit pourquoi.
    // ============================================================
    const vorZweitem = abdruck(repo);
    r = spawnSync(commande, args, lauf);
    ueberzogen = ohneAntwort(r);
    if (ueberzogen) { coupure = (r.error && r.error.code) || `signal ${r.signal}`; waisen = waisenFaellen(r.pid); }
    const bewegtBeiReprise = gewandert(repo, vorZweitem);
    reprise = { motif: signe, verdict_apres: ueberzogen ? "SANS REPONSE" : r.status === 0 ? "vert" : "ROUGE",
      ...(bewegt === null || bewegtBeiReprise === null ? { attribution: "INCONNUE" }
        : bewegtBeiReprise.length ? { attribution: "SUR", gewandert: bewegtBeiReprise.slice(0, 12) }
          : bewegt.length ? { attribution: "UNSICHER", gewandert: bewegt.slice(0, 12),
            attribution_grund: "l'arbre avait bouge pendant le PREMIER lancer, mais il s'est tenu tranquille pendant la reprise :"
              + " le verdict du second lancer ne s'explique donc pas par le mouvement du sol (K-1744)" }
            : {}) };
  }
  const duree = Math.round((Date.now() - debut) / 1000);
  const ok = r.status === 0;
  const ausgabe = (r.stdout || "") + (r.stderr || "");
  // n436 : la TETE nomme la cause, la queue porte le bruit — on garde les deux.
  const queue = kopfUndSchwanz(ausgabe);
  const bilanz = vitestBilanz(ausgabe);
  const offeneBeweise = erwarteteFehler(bilanz);
  // n437 : le rouge DIT lequel. Releve sur la sortie FINALE (apres reprise),
  // celle qui a decide du verdict.
  const rote = ok ? { bancs: [], mit: [] } : prozessBancs(ausgabe);
  rapport.etapes.push({ nom, ok, exit: r.status, duree_s: duree, queue: queue.slice(0, 6000),
    ...(rote.bancs.length ? { rote_bancs: rote.bancs.slice(0, 20),
      ...(rote.mit.length ? { rote_bancs_mit_prozess: rote.mit.slice(0, 20) } : {}) } : {}),
    ...(ueberzogen ? { zeit_ueberzogen: true, budget_min: Math.round(lauf.timeout / 60000), coupure, waisen } : {}),
    ...(bilanz ? { bilanz } : {}),
    ...(offeneBeweise === null ? {} : { erwartete_fehler: offeneBeweise,
      erwartete_fehler_hinweis: "preuves d'agents encore ouvertes (`it.fails`) — comptees a part par vitest, JAMAIS des rouges : le verdict est le code de sortie" }),
    ...(reprise ? { reprise } : {}) });
  if (reprise) console.log(`     ↳ rejouee apres collision (« ${reprise.motif} ») — ${reprise.verdict_apres}`);
  if (bilanz) console.log(`     ↳ ${bilanz}`);
  // 03.09 : la ligne ci-dessus porte le mot « fail ». On dit tout de suite
  // ce qu'il vaut, sinon un lecteur presse ferme un deploiement sain.
  if (offeneBeweise !== null)
    console.log(`     ↳ dont ${offeneBeweise} preuve(s) d'agent encore ouverte(s) (« expected fail ») — pas un rouge : 7 le 03.09 au matin, 11 apres la nuit, 98 a 00:46Z, 469 le 02.09`);
  console.log(ok ? `vert (${duree}s)`
    : ueberzogen ? `SANS REPONSE apres ${duree}s — marche coupee (${coupure}, budget de ${Math.round(lauf.timeout / 60000)} min), abattue (${waisen}) : ROUGE`
      : `ROUGE (exit ${r.status}, ${duree}s)`);
  if (!ok) {
    rapport.verdict = "ROUGE";
    // n437 : nommer les bancs AVANT l'extrait. Le 02.09, le rapport de P2
    // ne portait que « [2/2] » et le source du test : personne n'a pu dire
    // QUEL banc avait rougi sans rejouer la suite entiere.
    if (rote.bancs.length) {
      console.log(`  --- banc(s) rouge(s) : ${rote.bancs.join(", ")} ---`);
      if (rote.mit.length) console.log(`      dont a processus externe (n437) : ${rote.mit.join(", ")}`);
    }
    console.log("  --- tête et queue de la sortie (n436) ---");
    console.log(queue.split("\n").map((l) => "  | " + l).join("\n"));
  }
  return ok;
}

console.log(`PORTE V10 — ${rapport.mode} — ${rapport.joue_le}`);

// KONZEPT-MOTEUR (fige 27.08), couloir D : la Porte est la SEULE voie
// build/deploy — elle prend la fenetre de mesure (SCHLEUSE_MESS) pour
// toute sa course, et les couloirs A/B/C du moteur se suspendent
// pendant qu'un build change sous eux. Sans moteur en marche, le
// verrou est libre et ne coute rien. Un verrou orphelin se reprend en
// le disant (la regle du 24h/24 : un moteur mort ne condamne rien).
const { nimmWennFrei, gib } = await import("../moteur/schleuse.mjs");
// LE NOM DU DETENTEUR EST UNIQUE PAR PROCESSUS (29.08). Deux Portes
// peuvent vivre en meme temps — la seconde attend son tour, c'est
// correct. Mais toutes deux s'appelaient « porte » : `gib` verifie le
// NOM, pas le pid, si bien que la seconde, en sortant (abandon, erreur,
// fin d'attente), LIBERAIT LE VERROU DE LA PREMIERE. Le pool se
// remettait alors a ecrire pendant qu'une Porte mesurait encore — et
// les rouges fantomes revenaient par cette porte-la. Mesure : deux
// processus porte.mjs vivants a 02h08 (pid 24532 et 7964).
const MOI = `porte-${process.pid}`;
const mess = await nimmWennFrei("MESS", MOI);
if (!mess.genommen) {
  console.error("PORTE: la fenetre de mesure ne s'est pas liberee — abandon propre.");
  process.exit(3);
}
if (mess.verwaist) console.log(`  (verrou orphelin repris : ${mess.grund})`);
// 03.09 — CE `catch` ETAIT MUET, ET LE REFUS NE SE LISAIT NULLE PART.
// `gib` REND UN BOOLEEN : il REFUSE de rendre un verrou dont le nom
// n'est pas le notre (schleuse.mjs, `export function gib` — l.219 le
// 03.09, le renvoi avait glisse de l.140 avec ses lignes). Si MESS avait ete repris
// comme orphelin puis pris par un autre pendant la course, la Porte
// sortait en croyant l'avoir rendu — et le pool restait suspendu
// jusqu'au plafond d'age sans que personne sache pourquoi. On le DIT,
// des deux cotes : le refus comme l'erreur.
process.on("exit", () => {
  try {
    if (!gib("MESS", MOI))
      console.error(`PORTE: la fenetre MESS n'etait plus a ${MOI} — rien rendu (reprise orpheline pendant la course ?).`);
  } catch (e) {
    console.error(`PORTE: la fenetre MESS n'a PAS pu etre rendue (${String(e.message).slice(0, 90)}) — le pool restera suspendu jusqu'au plafond d'age.`);
  }
});
// Ctrl+C, ou un arret demande, ne joue PAS le `exit` ci-dessus : node
// meurt sur le signal et MESS reste pris. Deux lignes suffisent a
// repasser par la sortie propre. (Un `taskkill /F` ne laisse jouer
// personne : c'est alors la reprise d'orphelin de l'ecluse qui vaut,
// et elle se dit — « verrou orphelin repris » ci-dessus.)
const abgang = () => process.exit(130);
process.on("SIGINT", abgang);
process.on("SIGTERM", abgang);

// ============================================================
//  n373 (27.08) — « VERDICT PRODUCTION » ETAIT UN MOT PLUS GRAND QUE
//  SA MESURE (la famille du n368 : un mot sans son sujet).
//
//  La Porte appelait SCHIRM sans --profil. Or une sonde `braucht:
//  "sitzung"` sans profil ne rougit pas : elle est SAUTEE, avec son
//  motif, et le rapport reste VERT. Au 27.08, quatre des huit sondes
//  sont des sondes d'ecran authentifie — Nachweis, Lohn-Monat,
//  Stundenloehne, Konditionen : TOUTE la paie. Ce correctif NOMME (la
//  marche dit ce qu'elle a joue et ce qu'elle a saute) — geste
//  toujours actif pour toute sonde qui resterait sautee.
//
//  Wortlaut 180 (Q20, branche b, 27.08 soir) — LE PROFIL EST BRANCHE.
//  Rendu possible par le Wortlaut 179 : la sonde qui portait n371 en
//  assertion rouge VOULUE porte desormais le SOLL correct (Urlaub non
//  paye hors Vollzeit EST la regle, Buero compris) et repasse au vert
//  d'elle-meme. Brancher --profil ne ferme donc plus la Porte sur rien.
// ============================================================
// 02.09 (soir), K-0997 : un profil Chrome se donne TOUJOURS en chemin
// ABSOLU — des sondes a chemin relatif ont fabrique des couloirs a la
// racine du depot (R08/, UserswilfrJosanV10profil/, ignores depuis).
// Celui-ci l'est, et il n'est PAS un couloir du pool
// (~/JosanV10/couloirs/profil-<Revier>) : c'est le profil AUTHENTIFIE de
// P7, garde a part, present sur la machine (dossier verifie le 03.09).
//
// 03.09 — LE CHEMIN ETAIT RECOPIE ICI ALORS QUE gemeinsam.mjs LE PORTE
// DEJA. `join(homedir(), "JosanV10", "profil")` etait une SECONDE verite
// pour un meme chemin (profilPfad, Wortlaut 187) : le jour ou l'une
// bouge, l'autre vieillit en silence. Mais P7 veut le profil MAITRE,
// celui qui porte la SESSION — jamais le couloir d'un mesureur ; or
// profilPfad rend d'abord JOSAN_V10_PROFIL, que la serie pose pour
// chaque worker (serie.ps1, la ligne qui compose `$psi` — l.406 le
// 03.09, le renvoi disait encore l.335). On pose donc la question SANS la
// variable, et on la REMET dans un `finally` : ce processus lance
// ensuite SCHIRM, qui la relira.
const { profilPfad } = await import("../gemeinsam.mjs");
function meisterProfil() {
  const couloir = process.env.JOSAN_V10_PROFIL;
  if (couloir === undefined) return profilPfad();
  delete process.env.JOSAN_V10_PROFIL;
  try { return profilPfad(); }
  finally { process.env.JOSAN_V10_PROFIL = couloir; }
}
const PROFIL_V10 = meisterProfil();
// Et son absence se DIT AVANT P7, pas apres : sans lui, les sondes
// d'ecran authentifie sont SAUTEES (schirmBefund les nomme deja) et le
// « VERTE » de la Porte ne mesurerait plus la paie du tout.
if (DEPLOY && !existsSync(PROFIL_V10)) {
  console.log(`  (AVERTISSEMENT : le profil ${PROFIL_V10} n'existe pas — les sondes d'ecran authentifie de P7 seront SAUTEES)`);
  rapport.profil_fehlt = PROFIL_V10;
}

// ============================================================
//  K-0087 (29.08) — LA PORTE ATTESTAIT LE RAPPORT D'UN AUTRE.
//
//  `SCHIRM-LETZTER-LAUF.json` etait le fichier de TOUT LE MONDE : la
//  ronde du couloir A y ecrit toutes les 10 minutes, P5 et P7 y
//  ecrivaient aussi. Mesure du 29.08 07:09, dans PORTE-LETZTER-LAUF.json :
//    { marche: "P5", mode: "PRODUKTION", gespielt: 1 }
//    { marche: "P7", mode: "PRODUKTION", gespielt: 1 }
//  P5 lance `--serveur` : son mode ne PEUT PAS etre PRODUKTION, et un
//  lauf complet joue 35 sondes, pas une. Les deux lignes etaient la
//  copie d'un rapport etranger, celui d'un tick de mesure de 02:05.
//  La marche disait vrai sur son propre code de sortie, et faux sur ce
//  qu'elle avait mesure — le pire des deux mondes.
//
//  DEUX MOITIES DE GARDE. Chaque marche NOMME son fichier (P5 et P7
//  n'ecrivent plus au meme endroit, et plus au meme endroit que la
//  ronde) ; et chaque marche VERIFIE qu'elle relit bien le sien, par le
//  mode qu'elle a demande. Un rapport qu'on ne peut pas attribuer ne
//  s'atteste pas : il se DIT, avec son motif.
//
//  Le verdict de la marche, lui, reste le code de sortie de SCHIRM : ce
//  releve DECRIT ce qui a ete joue, il ne juge pas. Un releve qui ne
//  sait pas de qui il parle doit se taire en le disant, pas eteindre un
//  deploiement sain.
// ============================================================
const SCHIRM_P5 = "SCHIRM-PORTE-P5.json";
const SCHIRM_P7 = "SCHIRM-PORTE-P7.json";
const mitSchirmRapport = (nom) => ({ env: { ...process.env, JOSAN_V10_SCHIRM_RAPPORT: nom }, timeout: SCHIRM_BUDGET_MIN * 60000 });

function schirmBefund(marche, fichier, modeErwartet) {
  let r;
  try { r = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", fichier), "utf8")); }
  catch (e) {
    const motif = `rapport ${fichier} introuvable ou ILLISIBLE (${String(e.message).slice(0, 90)})`;
    console.log(`     ↳ ${marche} : cette marche a joue, mais je ne peux RIEN dire de ce qu'elle a mesure — ${motif}`);
    rapport.schirm_befund = [...(rapport.schirm_befund || []), { marche, attribution: "IMPOSSIBLE", motif }];
    return;
  }
  if (r.mode !== modeErwartet) {
    const motif = `le rapport ${fichier} porte le mode « ${r.mode} » alors que ${marche} a demande « ${modeErwartet} »`
      + ` — appel releve : « ${r.aufruf || "inconnu"} », joue le ${r.joue_le || "?"}. Ce rapport n'est PAS celui de cette marche.`;
    console.log(`     ↳ ${marche} : attribution REFUSEE — ${motif}`);
    rapport.schirm_befund = [...(rapport.schirm_befund || []), { marche, attribution: "REFUSEE", motif }];
    return;
  }
  // 04.09.2026 (07 h), K-1943 — LA FRAICHEUR. Une marche abattue avant d ecrire son rapport laissait
  // celui de la VEILLE en place, et la Porte l attribuait « SUR » a la marche du jour (le 04.09 a
  // 04:26Z : un rapport de 19:01Z, neuf heures et demie plus tot, avec sa cause d hier). Un rapport
  // anterieur au debut de CE lauf n est pas le sien.
  if (r.joue_le && rapport.joue_le && String(r.joue_le) < String(rapport.joue_le)) {
    const motif = `le rapport ${fichier} a ete joue le ${r.joue_le}, AVANT le debut de ce lauf (${rapport.joue_le}) : la marche ${marche} n a pas ecrit le sien (coupee ou abattue) — ce rapport est celui d un lauf precedent, il ne dit RIEN de celui-ci.`;
    console.log(`     ↳ ${marche} : attribution REFUSEE (VERALTET) — ${motif}`);
    rapport.schirm_befund = [...(rapport.schirm_befund || []), { marche, attribution: "VERALTET", motif, rapport: fichier, joue_le: r.joue_le }];
    return;
  }
  const saut = (r.sondes || []).filter((s) => s.verdict === "UEBERSPRUNGEN");
  const joue = (r.sondes || []).length - saut.length;
  const compte = { marche, attribution: "SUR", rapport: fichier, mode: r.mode, joue_le: r.joue_le, gespielt: joue, uebersprungen: saut.map((s) => ({ sonde: s.nom, motif: s.motif })) };
  // ============================================================
  //  03.09.2026 — K-1713 · UN « SANS MESURE » SE LIT COMME UN ROUGE
  //  D'INSTRUMENT, JAMAIS COMME UN VERT NI COMME UN DEFAUT DE L'APP.
  //  Le code de sortie 2 de SCHIRM fait deja tomber la marche (`etape` ne
  //  passe que sur 0) ; ce qui manquait, c'est le MOT. Sans lui, P7
  //  rougissait et le lecteur cherchait un defaut de production la ou il
  //  n'y avait qu'un ecran qui n'avait pas fini de se poser — et P7 se
  //  serait fait « reparer » en relachant une garde saine.
  // ============================================================
  if (r.verdict === "OHNE MESSUNG") {
    compte.instrument = "SANS MESURE";
    compte.instrument_motif = (r.ohne_messung && r.ohne_messung.warum) || "ecran indecis alors que le jeton du profil vit (K-1713)";
    console.log(`     ↳ ${marche} : SANS MESURE — ${compte.instrument_motif}`);
    // 03.09.2026 (soir, Supervision, K-1804) : cette ligne AFFIRMAIT une
    // cause qu'elle n'avait pas mesuree — « l'ecran n'a pas fini de se
    // poser » — une ligne apres avoir imprime la vraie. Elle avait ete
    // ecrite pour la SEULE premisse de K-1713 (jeton vivant devant un
    // ecran indecis) ; K-1761 §3 a elargi OHNE MESSUNG a toute sonde non
    // mesuree — dont l'absence de --profil — sans que la phrase suive.
    // Le lauf du 03.09 a 19 h l'a payee : les cinq sondes publiques du
    // meme lauf rendaient 21/21, 10/10, 27/27 et 26/26 sur ce meme build,
    // l'ecran s'etait donc parfaitement pose. On ne dit plus que le motif
    // releve, et ce qu'il implique — jamais une cause de plus.
    console.log("        Ni un vert ni un defaut de l'app : c'est l'INSTRUMENT qui n'a rien regarde — voir le motif ci-dessus.");
  }
  rapport.schirm_befund = [...(rapport.schirm_befund || []), compte];
  if (saut.length) {
    console.log(`     ↳ ${joue} sonde(s) jouee(s), ${saut.length} SAUTEE(S) — cette marche ne mesure PAS :`);
    // La sonde porte son nom sous `nom` (schirm.mjs) : `sonde` n'existe
    // que dans le releve remonte au rapport ci-dessus. Le premier jet
    // imprimait quatre « undefined » — un correctif sur les mots sans
    // sujet qui, lui-meme, ne nommait personne.
    for (const s of saut) console.log(`        · ${s.nom} — ${s.motif}`);
  } else {
    console.log(`     ↳ ${joue} sonde(s) jouee(s), aucune sautee.`);
  }
}

// ============================================================
//  CE QUI A CHANGÉ DEPUIS LE DERNIER LAUF VERT (28.08) — la Porte
//  cessait de refaire, au tarif du correcteur, ce que la ronde fait
//  déjà gratuitement en continu. Mesure : 8,8 min de Porte par tick,
//  dont 94 s d'eslint sur TOUT le dépôt et 141 s d'Œil, même quand le
//  tick n'avait touché qu'une migration SQL.
//
//  LE PÉRIMÈTRE EST ANCRÉ, jamais deviné : le SHA du dernier lauf VERT
//  est écrit au rapport, et l'on compare à lui — plus le non-committé.
//  Tout ce qui a bougé depuis la dernière fois que la Porte a dit vert
//  est donc couvert, y compris à travers plusieurs commits d'un tick.
//
//  ET LE REPLI EST TOUJOURS L'INTÉGRALE : pas d'ancre connue, un git
//  qui bronche, un doute quelconque → on relit TOUT. Une optimisation
//  qui échoue doit coûter du temps, jamais de la couverture.
//
//  02.09 (soir), les chiffres de ce jour-là : P1 sur 80 fichiers touchés
//  = 98 s (jusqu'à 9 min sur un gros diff), P2 = 330 s pour ~10 700
//  tests, P3 = 6 s, P4 = 15 s, P5 = 38 s — 8 min de Porte (18:00Z).
//
//  03.09, 00:46Z, LA MESURE D'AUJOURD'HUI (PORTE-LETZTER-LAUF.json) :
//  P1 = 124 s — et le périmètre valait 371 fichiers, donc trop long pour
//  le shell, donc REPLI INTÉGRAL (voir P1 plus bas) ; P2 = 283 s ;
//  P3 = 12 s ; P4 = 31 s ; P5 = 25 s. Une nuit de 42 agents fait un
//  périmètre de plusieurs centaines de fichiers : le repli intégral de
//  P1 est devenu l'ordinaire, pas l'exception, et il coûte du temps —
//  jamais de la couverture.
//
//  03.09 (MATIN) — CE QUE LE DERNIER RAPPORT DIT, ET CE QU'IL NE DIT PAS.
//  Ce lauf de 00:46Z est le DERNIER en date, et son verdict est ROUGE :
//  P1/P2/P3/P4 verts, P5 SCHIRM rouge. Sa cause n'est PAS le code —
//  Supabase répond HTTP 402 à tout (« Service for this project is … »),
//  et les 174 erreurs de console que P5 relève en descendent toutes. Une
//  Porte lue trop vite fait donc croire l'arbre cassé alors que la suite
//  était verte le même quart d'heure. Conséquences mécaniques, écrites
//  ici pour qu'on ne les redécouvre pas : un rouge N'ANCRE RIEN, l'ancre
//  est restée 0a2f085f, et le prochain périmètre part de là — après les
//  vagues de la nuit et du matin il vaut plusieurs centaines de fichiers,
//  donc P1 repartira en REPLI INTÉGRAL. Ce qui est mesuré depuis : 790
//  fichiers, ~10 975 verts, 7 « expected fail », 57 migrations et
//  l'empreinte des droits e1334423811b.
// ============================================================
function seitLetztemGruen() {
  // 03.09 — LE CATCH AVALAIT LE MOTIF. Un rapport ILLISIBLE et un rapport
  // SANS ancre menaient au meme mot (« aucune ancre verte connue ») : la
  // Porte relisait tout — 472 s d'eslint mesurees le 02.09 — sans que
  // personne puisse jamais dire POURQUOI, donc sans pouvoir le reparer.
  // Le repli ne change pas d'un pouce (integral, toujours) ; seule la
  // cause cesse d'etre perdue.
  let technisch = null;
  const anker = (() => {
    try {
      const alt = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", "PORTE-LETZTER-LAUF.json"), "utf8"));
      // 02.09 : l ancre ne depend PLUS du verdict du dernier lauf. Un lauf
      // rouge ne pose jamais d ancre (voir la fin du fichier) : il RECOPIE
      // la precedente, qui reste donc le dernier etat prouve VERT. La
      // condition `alt.verdict === "VERTE"` la jetait des le premier rouge,
      // et la Porte relisait TOUT (472 s d eslint mesurees ce jour) tant
      // qu un vert n etait pas revenu -- sous charge, jamais. Le perimetre
      // reste « tout ce qui a bouge depuis le dernier vert prouve ».
      if (/^[0-9a-f]{7,40}$/.test(alt.commit_gruen || "")) return alt.commit_gruen;
      technisch = `le rapport precedent (verdict « ${alt.verdict || "?"} », joue le ${alt.joue_le || "?"}) ne porte pas d'ancre de forme SHA`;
      return null;
    } catch (e) {
      technisch = `PORTE-LETZTER-LAUF.json illisible ou absent (${String(e.message).slice(0, 90)})`;
      return null;
    }
  })();
  if (!anker) return { alles: true, grund: "aucune ancre verte connue — on relit tout", technisch };
  const lauf = (args) => {
    const r = spawnSync("git", args, { cwd: repo, encoding: "utf8", shell: false });
    if (r.status !== 0) return null;
    return (r.stdout || "").split("\n").map((s) => s.trim()).filter(Boolean);
  };
  const commite = lauf(["diff", "--name-only", `${anker}..HEAD`]);
  const arbeit = lauf(["diff", "--name-only", "HEAD"]);
  const ungefolgt = lauf(["ls-files", "--others", "--exclude-standard"]);
  if (commite === null || arbeit === null || ungefolgt === null)
    return { alles: true, grund: "git n'a pas répondu — on relit tout" };
  return { alles: false, dateien: [...new Set([...commite, ...arbeit, ...ungefolgt])], anker };
}

const geaendert = seitLetztemGruen();
if (geaendert.alles) console.log(`  (périmètre : INTÉGRAL — ${geaendert.grund}${geaendert.technisch ? ` [${geaendert.technisch}]` : ""})`);
else console.log(`  (périmètre : ${geaendert.dateien.length} fichier(s) depuis ${geaendert.anker.slice(0, 8)})`);
rapport.perimeter = geaendert.alles
  ? { integral: true, grund: geaendert.grund, ...(geaendert.technisch ? { technisch: geaendert.technisch } : {}) }
  : { anker: geaendert.anker, dateien: geaendert.dateien.length };

// Le lint ne vaut que pour le code LIVRÉ (src, scripts) : les brouillons
// d'archive v6 sous docs/AUTOPILOT/local ne partent pas en production.
const lintbar = geaendert.alles ? null
  : geaendert.dateien.filter((f) => /^(src|scripts)\/.*\.(js|jsx|mjs|cjs)$/.test(f) && existsSync(join(repo, f)));

// L'Œil est une matrice VISUELLE. Si RIEN de src/ n'a bougé, le build
// est identique au pixel près et le rejouer ne peut rien apprendre.
// Le test est volontairement grossier — TOUT src/, pas seulement les
// .jsx : styles.js est un .js, et un fichier « logique » peut nourrir
// un rendu. On saute peu, mais on ne saute jamais à tort.
const uiBeruehrt = geaendert.alles || geaendert.dateien.some((f) => f.startsWith("src/"));

// ============================================================
//  n436 (K-1405), SECONDE MOITIE — LE SOL DE P4 ETAIT CELUI DE TOUT LE
//  MONDE, ET IL MOURAIT SOUS LA MARCHE.
//
//  >>> CE BLOC EST DE L'HISTOIRE DEPUIS K-1803 (04.09). Le geste qu'il
//  >>> decrit — la Porte prend le sol de P4 — A ETE RETIRE ; la raison,
//  >>> mesuree, est au bloc « K-1803 » quelques lignes plus bas. On garde
//  >>> le recit parce qu'il porte la lecon de n436, qui reste vraie ; on
//  >>> ne garde plus le geste, parce que sa premisse (« l'Œil le trouve
//  >>> debout, le reutilise ») est morte avec K-1741. Lire ce qui suit
//  >>> comme ce qui a ete, jamais comme ce que la Porte fait.
//
//  MESURE DU 02.09 : Porte --deploy de 14:17:33Z, P1/P2/P3 verts, P4
//  l'Œil ROUGE exit 1 en 57 s, mort dans `page.goto`. Rejoue seul avec
//  la commande IDENTIQUE, sans qu'une ligne de code bouge : VERT, exit 0.
//  Un deploiement sain est reste bloque une seconde fois.
//
//  LE MECANISME, RELU A LA SOURCE LE 03.09 : l'Œil sert
//  `vite preview --port 4173 --strictPort` et, si le port repond DEJA,
//  il REUTILISE le serveur d'autrui (oeil.mjs, « serveur deja a
//  l'ecoute, il est reutilise ») — alors que chaque proprietaire tue le
//  sien en `finally`. Six mesureurs tournent : le serveur emprunte meurt
//  sous P4 et les `goto` suivants tombent.
//
//  CE QUE LA PORTE PEUT FAIRE SEULE, ET QU'ELLE FAIT ICI : PRENDRE LE
//  SOL ELLE-MEME. Si 4173 ne repond pas, la Porte y monte SON `vite
//  preview` avant P4 et le tue apres — l'Œil le trouve debout, le
//  reutilise, et PERSONNE d'autre ne peut le tuer, puisque son
//  proprietaire est la Porte, qui ne rend la main qu'apres P4. Le
//  fantome n'a plus de producteur dans ce cas-la.
//
//  ET SI 4173 REPOND DEJA, la Porte ne peut pas le prendre : elle le
//  DIT au rapport, et un P4 rouge sur un sol EMPRUNTE devient une
//  signature de collision — une reprise, UNE, comme pour l'arbre qui
//  bouge. Un vrai defaut de rendu echouera deux fois.
//
//  LE PORT SE CHOISIT LIBRE — ET « LIBRE » EST UN BIND, PAS UNE REPONSE
//  (03.09, 13 h). La Porte ne prend le sol qu'apres avoir PRIS le port
//  elle-meme (bind, puis relache aussitot) : un socket qui accepte et se
//  tait faisait jeter `fetch`, et 4173 PRIS passait pour libre.
//
//  CE QUE LA PORTE NE PEUT PAS FAIRE SEULE, dit ici pour ne pas le
//  redecouvrir : DEMENAGER sur un autre port quand 4173 est pris. Le sol PROPRE de l'Œil est
//  cloue a http://localhost:4173 (oeil.mjs l.76) et tout autre sol le
//  fait ecrire sous un AUTRE nom de rapport (l.96-97,
//  « OEIL-LETZTER-LAUF.<hote>.json ») que la ronde, le greffier et
//  l'instruction ne lisent pas (ronde.mjs l.345, greffier.mjs l.289,
//  instruktion.mjs l.415) : la Porte perdrait la trace de P4 dans
//  l'organe pour gagner un port. C'est la regle K-0086, et elle vaut
//  plus que ce gain. Le vrai remede du port libre est DANS oeil.mjs et
//  il est demande la-bas.
// ============================================================
//  03.09 (13 h), REJEU DU REJEU — « PROPRE A LA PORTE » N'ETAIT PAS
//  ETABLI. Le geste pose ce matin annoncait le sol propre des que
//  QUELQU'UN repondait sur 4173 apres le lancer. Deux etats mesures a la
//  commande le rendaient faux, et ils vivent maintenant dans
//  `solNehmen` (baumbewegung.mjs), ou un banc les atteint :
//   ① un port PRIS par un socket muet passait pour libre (`fetch` jette,
//      la Porte lisait « libre ») — le port se choisit donc en le PRENANT,
//      par un bind, jamais par une reponse HTTP ;
//   ② un `vite --strictPort` mort-ne (port pris entre-temps) laissait la
//      Porte annoncer `eigen: true` sur le serveur d'AUTRUI — le fantome
//      du 02.09 entier, et sans meme la reprise. Le sol n'est propre que
//      si NOTRE processus vit encore quand le port repond.
// ============================================================
//  04.09.2026 — K-1803 · LA PORTE PAYAIT UN SERVEUR QUE PERSONNE NE
//  PRENAIT PLUS. TOUT LE GESTE CI-DESSUS EST RETIRE, ET VOICI POURQUOI.
//
//  Tout ce qui precede a ete ecrit pour UN comportement de l'Œil : « il
//  le trouve debout, LE REUTILISE ». Ce comportement n'existe PLUS depuis
//  K-1741 (03.09, 18 h 39). Relu a la source ce matin, oeil.mjs
//  `prendreLeSol` : `if (await bodenBesetzt(url, 1500)) return { eigen:
//  false, grund: "un serveur repond deja sur … : il est a autrui …" }` —
//  et la boucle passe au port SUIVANT (PORTS_CANDIDATS : 4173, puis vingt
//  ports propres au pid). Un port pris n'est plus une aubaine pour l'Œil,
//  c'est un port de moins.
//
//  CONSEQUENCE MESUREE AU RAPPORT DU 03.09 A 18:54:59Z, deux lignes du
//  MEME lauf : `p4_boden: { eigen: true, port: 4173, pid: 12896 }` d'un
//  cote, et la queue de P4 de l'autre : « OEIL: sol PROPRE — vite preview
//  20148 sur http://localhost:4316 (le port habituel 4173 etait pris) ».
//  DEUX `vite preview` pour UNE marche : celui de la Porte, servi a
//  personne, et celui de l'Œil, qui portait toute la mesure. La Porte
//  payait un spawn, jusqu'a 10 s d'attente HTTP et un taskkill /T /F —
//  et, pire que le prix, elle CHASSAIT l'Œil de son port habituel.
//
//  LA FORME LA MOINS COUTEUSE, CHOISIE ET DITE : P4 NE PREND PLUS DE SOL
//  DU TOUT. L'Œil monte le sien, comme il le fait deja, et il le fait
//  MIEUX que la Porte ne le ferait pour lui (il choisit un port libre, il
//  verifie que NOTRE processus vit encore quand le port repond, il l'abat
//  dans son propre finally). L'autre forme envisagee — un seul serveur
//  monte pour P4 ET P7 — ne vaut rien ici : P7 mesure la PRODUCTION
//  (`schirm.mjs --produktion`, base https://josan-cockpit.de), elle n'a
//  aucun usage d'un sol local ; et P5, le seul autre consommateur local,
//  monte deja le sien (gemeinsam.mjs `serveurLocal`, qui reutilise un
//  serveur debout s'il en trouve un). Un sol partage ne servirait donc
//  qu'a une seule marche : ce serait le meme gaspillage sous un autre nom.
//
//  CE QUI N'EST PAS PERDU : la lecon de n436 ② (« repondre n'est un titre
//  de propriete que si le repondeur est le notre ») vit toujours, mesuree
//  et tenue par un banc, dans `solNehmen`/`portFrei`/`lebtNoch`
//  (baumbewegung.mjs) — et l'Œil les IMPORTE. La Porte cesse d'en avoir
//  un second usage, elle ne les efface pas.
//
//  LE CHAMP `p4_boden` RESTE AU RAPPORT : il dit desormais que la Porte
//  n'a pris aucun sol et pourquoi. Un lecteur qui cherche le sol de la
//  mesure le trouve dans le rapport de l'Œil (OEIL-LETZTER-LAUF.json,
//  champ `base`), la ou il a toujours ete vrai.
// ============================================================
const P4_BODEN_GRUND = "P4 ne prend plus de sol (K-1803) : l'Œil monte le sien sur un port libre "
  + "et l'abat dans son finally — le serveur que la Porte montait sur 4173 n'etait plus repris par personne depuis K-1741";

// ============================================================
//  04.09.2026 — K-1802 · P5 PARTAIT SANS PROFIL, DONC LA PORTE NE
//  POUVAIT PLUS S'OUVRIR, QUEL QUE SOIT L'ETAT DU CODE.
//
//  LE FAIT, MESURE TROIS FOIS (K-1802 le 03.09 a 19 h, K-1834 a 21 h 40,
//  K-1863 a 23 h 10, et vu au lauf reel K-1856) : `node
//  scripts/v10/schirm/schirm.mjs --serveur` — sans `--profil`. schirm
//  saute alors TOUTE sonde `braucht: "sitzung"` (30 sur 35) avec le motif
//  « aucun --profil fourni » ; K-1761 §3 fait de tout lauf a sondes
//  sautees un « OHNE MESSUNG » (exit 2) ; `etape` ne passe que sur 0.
//  P5 etait donc ROUGE A CHAQUE LAUF DE CONTROLE, structurellement, et le
//  --deploy de le propriétaire est tombe dessus.
//
//  LA REPARATION, ET POURQUOI ELLE NE PREND PAS LA SESSION DU MAITRE.
//  P5 fabrique son couloir comme le couloir A (K-1787) :
//  `profil-couloir.mjs PORTE-P5 --ohne-sitzung` rend un dossier de profil
//  Chrome NEUF, sans porteur de session — donc le refresh_token du maitre
//  de le propriétaire reste intact (K-1715 : une copie de session le tue par
//  rotation Supabase). La session ne se copie pas, elle NAIT dans la
//  fenetre : schirm voit un couloir dont la carte dit `sitzung_kopiert:
//  false` et un coffre pose, ouvre alors une fenetre REELLE (K-1787 :
//  headless ne lit pas le presse-papiers de Windows) et colle le coffre.
//  P7 garde le profil MAITRE, lui : elle mesure la PRODUCTION, ou le
//  coffre local n'a rien a coller.
//
//  ET SI LE COULOIR NE PEUT PAS SE FAIRE : on le DIT, on lance P5 quand
//  meme sans profil, et P5 rendra « SANS MESURE » — nomme, jamais VERT,
//  jamais un rouge anonyme. C'est la doctrine K-1713 : un instrument qui
//  n'a rien regarde le dit ; il ne se tait pas, et il n'accuse pas l'app.
// ============================================================
const P5_COULOIR = "PORTE-P5";
function p5Couloir() {
  const outil = join(repo, "scripts", "v10", "oeil", "profil-couloir.mjs");
  if (!existsSync(outil)) return { chemin: null, grund: `profil-couloir.mjs introuvable (${outil})` };
  let r;
  try {
    r = spawnSync(process.execPath, [outil, P5_COULOIR, "--ohne-sitzung"],
      { cwd: repo, encoding: "utf8", shell: false, timeout: 180000 });
  } catch (e) { return { chemin: null, grund: `profil-couloir.mjs n'a pas pu etre lance (${String(e.message).slice(0, 90)})` }; }
  // stdout ne porte QUE le chemin (profil-couloir.mjs le promet en tete) ;
  // avis, refus et motifs partent sur stderr. On prend la DERNIERE ligne
  // non vide, jamais la premiere : une ligne de bruit en tete ne doit pas
  // devenir un chemin de profil.
  const lignes = String((r && r.stdout) || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const chemin = lignes[lignes.length - 1] || "";
  const fehler = String((r && r.stderr) || "").split(/\r?\n/).filter(Boolean).pop() || "";
  if (r && r.status !== 0)
    return { chemin: null, grund: `profil-couloir.mjs a rendu ${r.status}${fehler ? ` — ${fehler.slice(0, 160)}` : ""}` };
  // K-0997 : un profil se donne en chemin ABSOLU, sinon Chrome le CREE
  // sous le cwd et toutes les sondes « sitzung » sautent en silence.
  if (!chemin || !isAbsolute(chemin))
    return { chemin: null, grund: `profil-couloir.mjs n'a pas rendu de chemin absolu (« ${chemin.slice(0, 80)} »)` };
  if (!existsSync(chemin))
    return { chemin: null, grund: `le couloir annonce n'existe pas au disque (${chemin})` };
  return { chemin };
}

const suite = [
  () => {
    if (lintbar && lintbar.length === 0)
      return sautMitGrund("P1 eslint", "aucun fichier .js/.jsx de src ou scripts n'a change depuis le dernier lauf vert (la ronde garde la couverture complete)");
    // 03.09 — « Die Befehlszeile ist zu lang. » P1 est tombee ROUGE en 0 s,
    // exit 1, sur 369 fichiers : `etape` passe par le shell, et cmd.exe
    // refuse au-dela de 8191 caracteres. Ce rouge-la ne disait RIEN du code
    // — il disait que la liste etait trop longue — et il fermait la Porte a
    // tout le monde, donc le deploiement, des qu'un perimetre grossissait.
    // Une liste trop longue se REPLIE sur l'integral : `src scripts` est un
    // SURENSEMBLE du perimetre, on ne perd aucune couverture, on paie du
    // temps. Jamais l'inverse : on ne tronque pas une liste de controle.
    const BUDGET = 7000; // caracteres d'arguments, sous les 8191 de cmd.exe
    const zuLang = lintbar && lintbar.join(" ").length > BUDGET;
    const args = lintbar && !zuLang ? ["eslint", ...lintbar] : ["eslint", "src", "scripts"];
    const titel = !lintbar ? "P1 eslint (code livré, INTEGRAL)"
      : zuLang ? `P1 eslint (${lintbar.length} fichier(s) — liste trop longue pour le shell, repli INTEGRAL)`
      : `P1 eslint (${lintbar.length} fichier(s) touche(s))`;
    return etape(titel, "npx", args);
  },
  () => etape("P2 vitest (suite complète)", "npx", ["vitest", "run"]),
  () => etape("P3 build", "npm", ["run", "build"]),
  async () => {
    if (!uiBeruehrt)
      return sautMitGrund("P4 l'Œil", "aucun fichier de src/ n'a change depuis le dernier lauf vert : le build est identique, la matrice visuelle ne peut rien apprendre");
    // K-1803 : la Porte ne monte plus rien. L'Œil prend son sol, le
    // nomme dans son propre rapport, et l'abat lui-meme.
    rapport.p4_boden = { eigen: false, grund: P4_BODEN_GRUND };
    console.log(`  (sol de P4 : AUCUN — ${P4_BODEN_GRUND})`);
    return etape("P4 l'Œil (matrice vs référentiel)", "node", ["scripts/v10/oeil/oeil.mjs", "--serveur"]);
  },
  () => {
    // K-1802 : P5 partait SANS --profil. Voir `p5Couloir` ci-dessus.
    const couloir = p5Couloir();
    rapport.p5_profil = couloir.chemin
      ? { couloir: P5_COULOIR, chemin: couloir.chemin, ohne_sitzung: true }
      : { couloir: P5_COULOIR, chemin: null, grund: couloir.grund };
    const args = ["scripts/v10/schirm/schirm.mjs", "--serveur"];
    // 05.09 : le ticket, ce sont les sondes de la maison — pas les 155 sondes
    // des scenarios terrain (s<nn>-*), qui ont coupe P5 a 3003 s.
    args.push("--ohne-szenarien");
    if (couloir.chemin) {
      args.push("--profil", couloir.chemin);
      console.log(`  (profil de P5 : couloir ${P5_COULOIR} SANS session copiee — ${couloir.chemin} ; le coffre connectera dans la fenetre, K-1787)`);
    } else {
      console.log(`  (profil de P5 : AUCUN — ${couloir.grund})`);
      console.log("     Les 30 sondes d'ecran authentifie seront SAUTEES et P5 rendra SANS MESURE (exit 2) : "
        + "ni un vert, ni un rouge anonyme — l'instrument dira qu'il n'a pas regarde, et pourquoi.");
    }
    const ok = etape("P5 SCHIRM (ticket local)", "node", args, mitSchirmRapport(SCHIRM_P5));
    schirmBefund("P5", SCHIRM_P5, "LOKAL");
    return ok;
  },
];
let vert = true;
// 03.09 (n436) : P4 prend son sol avant de mesurer, donc la marche est
// asynchrone. La boucle reste SERIELLE — c'est toute la doctrine de la
// Porte : on s'arrete au premier rouge.
for (const s of suite) { if (!(await s())) { vert = false; break; } }

if (vert && DEPLOY) {
  vert = etape("P6a deploy-guard", "node", ["scripts/deploy-guard.mjs", "produktion"])
      && etape("P6b wrangler deploy", "npx", ["wrangler", "deploy"])
      && (() => { const ok = etape("P7 SCHIRM (production, ecrans authentifies compris — voir le detail)", "node", ["scripts/v10/schirm/schirm.mjs", "--produktion", "--profil", PROFIL_V10], mitSchirmRapport(SCHIRM_P7)); schirmBefund("P7", SCHIRM_P7, "PRODUKTION"); return ok; })();
  if (!vert) rapport.verdict = "ROUGE";
}

// L'ANCRE : un lauf VERT pose le commit qu'il a valide, et c'est LUI
// que la Porte suivante prendra pour mesurer ce qui a change. Un lauf
// ROUGE n'ancre RIEN — sinon on batirait le perimetre du prochain tick
// sur un etat qui n'a jamais ete prouve.
if (rapport.verdict === "VERTE") {
  const r = spawnSync("git", ["rev-parse", "HEAD"], { cwd: repo, encoding: "utf8", shell: false });
  if (r.status === 0) rapport.commit_gruen = (r.stdout || "").trim();
} else {
  // On RECOPIE l'ancre precedente : elle reste le dernier etat prouve,
  // et le prochain lauf mesurera donc depuis lui, pas depuis ce rouge.
  try {
    const alt = JSON.parse(readFileSync(join(repo, "docs", "AUTOPILOT", "V10", "PORTE-LETZTER-LAUF.json"), "utf8"));
    if (alt.commit_gruen) rapport.commit_gruen = alt.commit_gruen;
    // 02.09 (soir) : une ancre absente se DIT — le prochain lauf relira
    // tout, et le rapport en porte la raison au lieu de la taire.
    else rapport.anker_hinweis = "le rapport precedent ne portait aucune ancre verte : le prochain lauf relira tout";
  } catch (e) {
    rapport.anker_hinweis = `aucune ancre precedente a recopier (${String(e.message).slice(0, 90)}) : le prochain lauf relira tout`;
  }
}

const sortie = join(repo, "docs", "AUTOPILOT", "V10");
mkdirSync(sortie, { recursive: true });
writeFileSync(join(sortie, "PORTE-LETZTER-LAUF.json"), JSON.stringify(rapport, null, 2));
console.log(`\nPORTE: ${rapport.verdict}${rapport.verdict === "VERTE" && !DEPLOY ? " — prêt à déployer (relancer avec --deploy)" : ""}`);
console.log("Rapport: docs/AUTOPILOT/V10/PORTE-LETZTER-LAUF.json");
process.exitCode = rapport.verdict === "VERTE" ? 0 : 1;
