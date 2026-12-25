// ============================================================
//  GATE SWEEP DES PORTES DE REPOSITORY — LE MOTEUR DE MESURE (bloc BF).
//
//  POURQUOI CE FICHIER EXISTE, ET POURQUOI IL N'EST PAS LE BANC. La mesure
//  est née le 11.09.2026 DANS le banc (src/__tests__/gate-sweep.test.js).
//  Elle y était prisonnière : pour savoir ce que le balayage voit d'une
//  porte, il fallait relancer vitest sur toute la maison et lire un JSON de
//  450 ko. Le 17.09, l'ordre de Proprietaire — « GATE SWEEP · REPOSITORY-TORE
//  doit être corrigé et tout vert » — a demandé de regarder porte par porte,
//  des centaines de fois. Une mesure qu'on ne peut pas INTERROGER se corrige
//  à l'aveugle, et corriger à l'aveugle, c'est fabriquer du faux vert.
//
//  LE MOTEUR EST DONC ICI, ET IL N'Y EN A QU'UN. Le banc l'importe et se
//  contente d'AFFIRMER puis d'écrire le registre ; la ligne de commande
//  l'importe et se contente de MONTRER. Deux lecteurs, une seule vérité —
//  la même règle que le découpage de source, emprunté à la garde G8 et
//  jamais recopié.
//
//  CE QUE LE MOTEUR MESURE. Les PORTES de la maison — les méthodes des
//  objets `xxxRepository` (et `abwesenheitTor`) exportés par src/ — et,
//  pour chacune, les onze contrôles du bloc BF, sur ce que la SOURCE dit.
//  Chaque contrôle rend « gruen », « rot » ou « ohne » (sans objet) AVEC la
//  ligne qui le prouve : un vert sans ligne ne vaudrait pas plus que la
//  phrase du cahier.
//
//  IL NE DEVINE RIEN, ET IL LE DIT. Un contrôle lit un IDIOME de la maison
//  (darfSchreiben, monatsTor, logEreignis, melde, sSet…). Il mesure donc ce
//  qui est ÉCRIT, pas ce qui est vrai à l'exécution — la leçon « un banc
//  n'est pas un navigateur ». Un rouge est une QUESTION posée à la porte,
//  un vert une preuve textuelle, jamais une quittance de comportement.
//
//  USAGE :
//    node scripts/v10/gardes/gate-sweep.mjs            — le compte
//    node scripts/v10/gardes/gate-sweep.mjs --rot "AUDIT"   — les rouges
//    node scripts/v10/gardes/gate-sweep.mjs --tor lohnRepository.buchen
//                                                      — ce que le
//        balayage VOIT de cette porte : ses onze verdicts, puis son corps
//        résolu ligne à ligne. C'est la seule façon de distinguer un manque
//        du code d'un défaut de l'instrument.
// ============================================================
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie démontée, la paie est balayée comme le reste
import { join, dirname, relative, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  repositoriesVon, schreibt, nacktAlle, methodenVonObjekt, domaenePortenVon,
} from "./g8-bildschirm-je-tuer.mjs";
import { ohneKommentare } from "./ohne-kommentare.mjs";

/** Une barre oblique inverse, nommée. Les motifs de ce fichier se
 *  construisent à la main (`new RegExp`) : écrite en clair dans une
 *  chaîne, la barre se perd au premier outil qui relit ce fichier. */
const BS = String.fromCharCode(92);

const ICI = dirname(fileURLToPath(import.meta.url));
export const RACINE = join(ICI, "..", "..", "..");
export const SRC = join(RACINE, "src");

// Les onze contrôles du bloc BF, dans l'ordre du cahier.
export const KONTROLLEN = [
  "GOOD ACTOR", "WRONG ACTOR", "LIVE RIGHT REMOVED", "CLOSED MONTH",
  "MISSING REASON", "STALE VERSION/CAS", "DOUBLE CLICK", "IDEMPOTENCE",
  "AUDIT", "NOTIFICATION", "RÜCKWEG",
];

// ------------------------------------------------------------
//  LES IDIOMES DE LA MAISON — ce que chaque contrôle CHERCHE dans la
//  source. Chacun est un mot que le dépôt écrit vraiment ; aucun n'est
//  inventé pour ce banc.
// ------------------------------------------------------------
export const IDIOM = {
  // QUI AGIT — jamais le sujet du geste. `maId` dit sur QUI on écrit ;
  // `akteur`, `rolle`, `bearbeiter`, `schreibRechte` disent QUI écrit. La
  // nuance est tout le contrôle : une porte qui ne reçoit que le sujet ne
  // sait pas de qui elle tient son ordre.
  // 17.09.2026 — LE VOCABULAIRE MESURÉ, PAS DEVINÉ. Les 176 rouges du
  // premier jeu ont été relus un par un : la maison nomme aussi l'auteur
  // `von` (et `vonRolle`, `vonName`, `vonId` — l'expéditeur d'un message,
  // d'un Aushang, d'un todo), `…Von` quand l'acte est déjà fait
  // (`zugewiesenVon`, `entschiedenVon`, `umgesetztVon`, `erstelltVon`),
  // `melder` pour celui qui signale, `leserId`/`michId` pour celui qui
  // accuse réception. Aucun de ces mots ne désigne le SUJET : `maId`,
  // `mitarbeiterId`, `besitzerRolle` (à qui la tâche échoit) restent
  // dehors, et c'est toute la valeur du contrôle.
  akteur: /\b(akteur|akteurName|akteurRolle|akteurId|rolle|drole|rollen|bearbeiter|bearbeiterName|benutzer|wer|werName|absender|autor|ersteller|schreibRechte|schreibRecht|angemeldet|melder|leser|leserId|leserName|michId|von|vonRolle|vonName|vonId)\b|\b[a-zA-Z]+Von\b/,
  // L'ACTEUR DE SESSION. La maison le pose au login et à chaque changement
  // de profil (lib/verlauf.js : `setVerlaufAkteur`, « sans lui aucune garde
  // de repository ne pouvait lire QUI pousse la porte »). Une porte qui le
  // lit sait qui agit, exactement comme celle qui le reçoit en argument.
  sitzungsAkteur: /\bverlaufAkteur\s*\(|\bakteurPerson\s*\(|\bverlaufDienst\s*\.\s*akteur\s*\(/,
  // L'AUTEUR INSCRIT DANS L'ÉCRIT. `zugewiesenVon: …`, `melder: …`,
  // `akteur: …` : la porte qui range l'auteur dans son enregistrement l'a
  // forcément reçu — souvent par un objet qu'elle relaie champ par champ
  // (`uebernehmen("zugewiesenVon", null)`), invisible à une signature.
  akteurFeld: /\b(?:akteur|bearbeiter|absender|autor|ersteller|melder|leserId|michId|von|[a-zA-Z]+Von)\s*[:.]/,
  // Le refus de droit, écrit avant le magasin. La maison a une famille
  // entière de gardes nommées : …RechtFehler, …RolleFehler, …RolleWache,
  // rollenWache(Geregelt), rollenSperre, idUndRecht — toutes lisent la
  // matrice de lib/roles.js, aucune ne recopie une liste de profils.
  recht: /\b(?:[a-zA-Z]*(?:RechtFehler|RolleFehler|RolleWache|RollenWache|RollenSperre)|rolleFehler|rollenWache|rollenWacheGeregelt|rollenSperre|idUndRecht|darfSchreiben|schreibRollen|zugriffVerweigert|istAdmin|darfDokumentRegel|darfRechteAendern|maAnsichtSchreibrecht|nurMaster)\s*\(|\b(?:SCHREIB_BEREICHE|MA_ANSICHT_SPERRWORT|[A-Z][A-Z_]*_SCHREIBT)\b/,
  // Le verrou du mois de paie clos : monatsTor, monatsWache,
  // monatSperrePruefen, istGeschlossen, et les verrous de libération.
  monat: /\b(?:monats?(?:Tor|Wache|Sperre)[a-zA-Z]*|monatSperrePruefen|istGeschlossen|monatGeschlossen|geschlossenFehler|freigabeSperre|dokumentSperre|klaerungSperre)\s*\(|\babschlussRepository\s*\.\s*(?:fuerMonat|list)\s*\(/,
  // LA MATIÈRE QU'UN MOIS CLOS GÈLE, EN DEUX DEGRÉS.
  //  ① L'ARGENT ET LES HEURES : c'est exactement ce que la paie relit après
  //     la clôture. Une porte qui en écrit doit demander le verrou, quel que
  //     soit son module.
  //  ② UNE DATE, UN MOIS : seulement dans un module que la clôture GOUVERNE.
  //     Le premier jeu prenait `datum` partout, et demandait le verrou du
  //     mois de paie à un rapport de coordination, à un fil de chat et à une
  //     pièce de documentation — trois métiers qu'aucune clôture n'a jamais
  //     gelés. Les modules gouvernés ne sont pas une liste d'humeur : ce sont
  //     ceux qui INTERROGENT le verrou quelque part dans leur source
  //     (`istGeschlossen`, `monatSperrePruefen`, `monatsTor`) — douze,
  //     mesurés, et la mesure se refait à chaque course.
  // L'ARGENT QUI S'ECRIT, pas l'argent dont on parle. Le premier jeu
  // cherchait le MOT : une porte qui rappelle un Tankbeleg manquant, ou qui
  // leve un drapeau sur un compte, cite un montant dans sa cloche sans rien
  // poser dans un mois — et se voyait reclamer le verrou de la paie. Ce qui
  // compte, c'est le CHAMP ECRIT : `betrag:`, `kosten:`, `stunden:`.
  monatsGeld: /\b(betrag|summe|stunden|lohn|kosten|vorschuss|abzug|zuschlag|satz|brutto|netto)[A-Za-z]*\s*:/i,
  monatsStoff: /\b(monat|datum|zeitraum)\b/i,
  // L'ADRESSE D'UNE SOMME. `monat` en toutes lettres (le champ sur lequel la
  // cloture est posee), ou la coupe qui fabrique un mois a partir d'une date
  // (`.slice(0, 7)`), ou les fonctions maison qui le lisent. « kostenMonat »
  // n'en est pas une : le mot y est colle a son objet, c'est un TARIF.
  monatsAdresse: new RegExp("\\bmonate?\\b|\\bmonatsG(?:eld|renze)\\b"
    + "|\\bmonatAus|\\bmonatVon|\\bmonatDer\\w|\\babrechnungsmonat"
    + "|\\bslice\\s*\\(\\s*0\\s*,\\s*7\\s*\\)", "i"),
  // Le motif obligatoire. Forme dominante de la maison : `if (!clean(grund))
  // throw new Error("Grund ist Pflicht")` — 91 fois — plus les gardes
  // nommées (…GrundWache, …grundFehler).
  grundFeld: /\b[a-zA-Z]*[Gg]rund\b/,
  grundPflicht: /!\s*(?:clean\s*\(|String\s*\(|\s)*[a-zA-Z]*[Gg]rund\b|\b[a-zA-Z]*(?:GrundWache|GrundFehler|grundFehler)\s*\(/,
  // …et le MESSAGE que la maison écrit, lu sur la ligne brute (la mesure
  // neutralise les chaînes : sans cette seconde passe, 66 refus nommés
  // « Grund ist Pflicht » resteraient invisibles).
  grundText: /Grund (?:ist Pflicht|fehlt|erforderlich)/,
  // L'écriture qui porte la version (storage.js : `versionen`, KOLLISION).
  sSet: /\bsSet\s*\(/,
  // Le refus d'une collision sur une table (Wortlaut 532) : la phrase de la
  // maison, jetée. Voir ⑥ STALE VERSION/CAS.
  tabellenCas: /\bthrow\s+new\s+Error\s*\(\s*KOLLISION_MELDUNG\s*\)/,
  // Une écriture qui ne passe PAS par le magasin versionné.
  fremdeSchreibung: /(\.setItem\s*\(|supabase\s*\.\s*from\([^)]*\)\s*\.\s*(insert|update|upsert|delete))/,
  // ÉCRIRE PAR UNE AUTRE PORTE. `notificationsRepository.sende` pose sa
  // cloche par son backend, `verlaufRepository.richtigstellen` écrit par
  // `logEreignis`, `planungRepository.vormerkenWeek` dépose par
  // `schreibungVormerken`. Aucune ne touche un magasin elle-même : leur
  // demander de porter la version d'une clé qu'elles n'écrivent pas serait
  // poser la question à la mauvaise porte — celle qui écrit VRAIMENT la
  // porte déjà (lib/storage.js, dix reprises).
  fremdeSchreibkraft: /\blogEreignis\s*\(|\bspure\s*\(|\bschreibungVormerken\s*\(|\b[a-zA-Z]+Repository\s*\.|\bbackends\s*\[/,
  // LA MARQUE D'UNE ÉCRITURE, MESURÉE. La garde G8 PRÉSUME qu'une méthode
  // écrit dès que son nom ne dit pas « lecture » — bonne règle pour elle
  // (devant le doute, une garde accuse), mauvaise ici : les onze contrôles
  // portent tous sur l'ÉCRITURE, et accuser une lecture de ne pas tracer
  // serait un rouge d'outil. On exige donc la marque : un magasin touché,
  // une trace, une cloche ou un appel serveur, quelque part dans le corps.
  // 13.10.2026 (Wortlaut 541) — ET L'ÉCRIVAIN REÇU EN PARAMÈTRE. La porte du
  // blob de la paie (`lohnsaetze.stammdatenSchreiben`) dépose par
  // `await schreiben(LOHNSAETZE_KEY, neu)` : un magasin TOUCHÉ, exactement ce
  // que cette marque demande, mais sous un nom que l'appelant injecte. Sans
  // cette alternative, le crible la disait « Nur Lesen » et ses onze contrôles
  // tombaient d'un coup en « ohne » : un mensonge sur la porte qui dépose les
  // salaires. Registre entier remesuré avant et après cette ligne.
  schreibMarke: /\bsSet\s*\(|\.setItem\s*\(|\bdualSchreiben\s*\(|\.rpc\s*\(|\.from\s*\([^)]*\)\s*\.\s*(?:insert|update|upsert|delete)|\blogEreignis\s*\(|\bmelde\s*\(|\bsende\s*\(|\bschreibungVormerken\s*\(|\bschreiben\s*\(/,
  // La relecture de l'état, puis le refus, avant d'écrire.
  // LA RELECTURE DE L'ÉTAT, telle que la maison l'écrit vraiment. Le premier
  // jeu ne connaissait que `sGet`, `kv.`, `this.` et `xRepository.` — or la
  // moitié des modules appelle son objet interne `_roh` (`await _roh.liste()`),
  // et des dizaines de portes qui refusent APRÈS avoir relu paraissaient ne
  // rien relire du tout. On accepte donc aussi `await <objet>.<lecture>(` —
  // et seulement une LECTURE : `await autreRepository.schreiben()` n'est pas
  // une relecture, c'est une écriture de plus.
  // R3.3 perf P1 (27.10.2026) : `sGetViele` est la relecture groupée de `sGet` — même lecture d'état. AUD-X-002 (04.11.2026) : `verlaufListeGezielt` est la relecture ciblée de `verlaufListe` (RPC verlauf_gezielt) — même lecture du journal.
  liestZustand: /\b(await\s+verlaufListe(?:Gezielt)?\s*\(|await\s+Promise\s*\.\s*all\s*\(\s*\[\s*(?:sGet\s*\(|$)|await\s+sGet\s*\(|await\s+sGetViele\s*\(|await\s+(?:kv|_roh|this|_[A-Za-z]*Roh)\s*\.|await\s+[a-zA-Z]+(?:Repository|Tor)\s*\.|await\s+[A-Za-z_$][\w$]*\s*\.\s*(?:list|liste|listen|lesen|uebersicht|einstellungen|holen|laden|read|find|zaehle)[A-Za-z]*\s*\()/,
  refus: /(throw\s+(?:new\s+Error|zuFehler)\s*\(|return\s+\{\s*ok\s*:\s*false)/,
  // ET LE REFUS QUI NE LÈVE PAS. Le second clic le plus souvent ne lève
  // rien : il REPART. `if (!(k in conf2)) return;`,
  // `if (fuer[leserId]) return { store: les };` — mesuré dans tout le dépôt,
  // c'est LA forme du garde-fou de rejeu, et la lire comme un silence
  // accusait 225 portes qui refusent bel et bien. Le retour doit être
  // CONDITIONNEL et tomber entre la relecture et l'écriture : un `return`
  // nu en fin de corps n'est pas un refus, c'est une sortie.
  bedingterAusstieg: /^\s*(?:\}\s*)?if\s*\(/,
  // Un identifiant stable : un rejeu remplace au lieu d'empiler.
  // Une adresse stable, sous ses deux formes : l'identifiant porté par
  // l'écrit (`id:`, `uid()`, `upsert`) ET la CLÉ CALCULÉE à partir des
  // arguments — `const k = wKey(tag, name); if (!(k in conf2)) return;`.
  // La seconde est la plus répandue dans cette maison (un magasin est un
  // objet indexé), et l'ignorer accusait 96 portes rigoureusement
  // idempotentes d'empiler des doublons.
  kennung: /(\buid\s*\(\)|crypto\s*\.\s*randomUUID|clientRequestId|\bid\s*:|findIndex\s*\(|\.id\s*===|\bupsert\b|\[\s*[A-Za-z_$][\w$]*\s*\]|\b[A-Za-z_$][\w$]*Key\s*\(|\bin\s+[A-Za-z_$][\w$]*\b|\.\s*(?:includes|has)\s*\(\s*(?:[A-Za-z_$][\w$]*(?:Id|id)|id)\s*\))/,
  // ============================================================
  //  16.10.2026 · BUGS-947 · JOSAN-V2-004 — UNE SIGNATURE N'EST PAS UNE
  //  IDEMPOTENCE, et `kennung` melangeait les deux.
  //
  //  `kennung` ci-dessus accepte `\bid\s*:` — la simple PRESENCE du mot `id:`
  //  dans le corps — et `uid()` / `randomUUID`. Une porte qui fait
  //  `[...alt, { id: uid(), … }]` les porte donc TOUS LES DEUX et sortait
  //  verte, alors qu'elle est l'exemple meme du contraire : rejouee, elle
  //  fabrique une identite NEUVE et empile un doublon. Mesure de l'audit :
  //  dix-huit verts IDEMPOTENCE ne reposaient que sur cette signature, et le
  //  banc en contredit cinquante.
  //
  //  LA QUESTION SE DERIVE DU GESTE, pas du vocabulaire : l'ecrit est-il
  //  ADRESSE ? Une adresse stable, c'est un `upsert`, une case de carte
  //  (`liste[cle] =`), un `findIndex` suivi d'un remplacement, une clef
  //  calculee (`…Key(`), ou une verification d'existence avant d'ajouter
  //  (`.has(id)`, `.includes(id)`, `.id === `). Une identite FABRIQUEE au
  //  moment d'ecrire (`uid()`, `randomUUID`, `Date.now()`) est l'inverse
  //  d'une adresse : elle garantit qu'un rejeu ne retombera jamais au meme
  //  endroit.
  // ============================================================
  kennungStabil: /(\bupsert\b|findIndex\s*\(|\.id\s*===|\[\s*[A-Za-z_$][\w$]*(?:\s*\.\s*[A-Za-z_$][\w$]*)*\s*\]\s*[:=][^=]|\b[A-Za-z_$][\w$]*Key\s*\(|\bin\s+[A-Za-z_$][\w$]*\b|\.\s*(?:includes|has|some)\s*\(\s*(?:[A-Za-z_$][\w$]*(?:Id|id)|id)\s*\))/,
  kennungFrisch: /(\buid\s*\(\s*\)|crypto\s*\.\s*randomUUID|\bDate\s*\.\s*now\s*\(\s*\)|\bclientRequestId\b)/,
  // ============================================================
  //  CE QUI SEPARE UNE GARDE DE SECOND CLIC D'UNE GARDE D'EXISTENCE EST SA
  //  POLARITE, et rien d'autre.
  //
  //  `if (!alt) throw new Error("nicht gefunden")` refuse quand la piece est
  //  ABSENTE. Au second clic la piece EST la : cette garde laisse passer, et
  //  elle n'a jamais rien mesure du premier clic. L'audit en a compte cent
  //  quarante-et-un verts DOUBLE CLICK appuyes sur cette seule forme.
  //
  //  `if (schon) return { dokument: schon, wiederholung: true }` arrete quand
  //  la piece est PRESENTE — c'est exactement le rejeu, reconnu et rendu sans
  //  rien ecrire (`lib/dokument/ablage.js`, la cle d'idempotence Q-B1 ⑥). De
  //  meme `if (fuer[leserId]) return` : « ce lecteur l'a-t-il DEJA lu ? ».
  //
  //  Le critere n'est donc pas « la condition interroge-t-elle un champ »
  //  — j'avais d'abord ecrit cela, et le banc Q-B1 l'a refute en rendant
  //  `entwurfAnlegen` rouge a tort — mais « la condition ne teste-t-elle QUE
  //  une ABSENCE ». Une absence ne stoppe pas un rejeu ; tout le reste peut.
  // ============================================================
  abwesenheitsGarde: /^\s*(?:\}\s*)?if\s*\(\s*!\s*[A-Za-z_$][\w$]*\s*\)|^\s*(?:\}\s*)?if\s*\(\s*[A-Za-z_$][\w$]*\s*(?:<\s*0|===?\s*(?:-\s*1|null|undefined))\s*\)/,
  // …et ce qui, dans la MEME condition, va au-dela de l'absence : un champ de
  // la piece relue, une case de carte, une comparaison de valeurs. Une
  // condition qui fait les deux (`if (!alt || alt.erledigt)`) compte.
  zustandsGarde: /\bif\s*\([^)]*(?:[A-Za-z_$][\w$]*\s*(?:\.\s*[A-Za-z_$][\w$]*|\[[^\]]+\])|[=!]==\s*(?!\s*(?:-\s*1|null|undefined)\s*\))|\.\s*(?:includes|has|some)\s*\()/,
  // EMPILER, OU REMPLACER. Une porte qui ajoute un élément à une liste
  // (`[...alt, neu]`, `.push(`, `.concat(`) peut créer un doublon : elle doit
  // une adresse stable. Une porte qui réécrit la CLÉ ENTIÈRE (un réglage, un
  // barème, une semaine de plan, une carte revue par `map`) ne le peut pas :
  // rejouer le même geste repose la même valeur au même endroit. Lui demander
  // un identifiant, c'est lui demander de nommer ce qui n'a qu'un exemplaire.
  anhaengen: /\[\s*\.\.\.[A-Za-z_$]|\.push\s*\(|\.concat\s*\(|\.\.\.[A-Za-z_$][\w$]*\s*,\s*[A-Za-z_$][\w$]*\s*\]|\{\s*\.\.\.[A-Za-z_$][\w$]*\s*,\s*\[/,
  // L'EMPILEMENT ECRIT DEFENSIVEMENT : `[...(x || [])]`. Lu par ⑧ seul, voir
  // `haeuftAn` — l'elargir a ⑪ fabriquerait dix-sept faux verts (mesure).
  anhaengenGeklammert: /\[\s*\.\.\.\s*\(/,
  // La trace au journal universel.
  spur: /\b(logEreignis\s*\(|spure\s*\(|[A-Za-z]+Spur\s*\()/,
  // La cloche.
  meldung: /\b(?:melde|meldeAlle|sende|sendeAlle|benachrichtige|zuweisungStatusNotif)\s*\(|\bnotificationsRepository\s*\.\s*sende|\bglocke/i,   // 26.10 : `meldeAlle(` — le lot best-effort des repositories (kraftstoff, unterkunft), même geste que `sendeAlle(`
  // Les portes qui DÉCIDENT : ce sont elles qu'un silence prive d'un lecteur.
  // LA REPONSE A UNE CLOCHE : on la RETIRE. §11.1 de la maison — « l'emetteur
  // retire, avec l'id qu'il avait utilise ».
  glockeZurueck: new RegExp("\\bzurueckziehen\\s*\\(|\\bziehe[A-Za-z\\$_]*Zurueck\\s*\\("),
  // 01.10.2026 · clause 301 ④ — `oeffn` NE LIT PLUS LE PARTICIPE. Le verbe
  // visé est `oeffnen`, rouvrir une clôture ; `geoeffnet` (dokumentAblage,
  // concept LN digital §3.4) CONSTATE qu'un écran s'est ouvert, il ne décide
  // rien et ne défait rien. Le mot tombait dans les deux motifs : N1 « décide
  // sans prévenir », et R0 « est un retour ». Le préfixe `ge` du participe est
  // exclu, et lui seul : `wiedereroeffnen`, `monatOeffnen`, `kwOeffnen`
  // restent lus comme avant (aucune autre porte de la maison ne porte
  // `geoeffn`, mesuré sur le registre du 01.10).
  entscheidet: /(entscheid|genehmig|ablehn|freigeb|freigab|bestaetig|schliess|(?<!ge)oeffn|zuweis|anforder|melden|storn|pruef|eskalier|zurueckweis|umsetz)/i,
  // Les portes qui DÉFONT : elles exigent un motif, et elles SONT un retour.
  // `oeffnen` en fait partie : dans cette maison, rouvrir un mois ou un cas
  // clos, c'est défaire une clôture (abschluss/repository.js#oeffnen, le
  // modèle que les autres modules recopient).
  rueckweg: /(loesch|entfern|storn|zuruecknehm|zurueckzieh|zurueck|aufheb|verwerf|widerruf|wiederherstell|reaktivier|(?<!ge)oeffn|rueckgaengig|zuruecksetz|abbrech|absag|aussteig|ausgetret|leeren|trennen|ablehn|abweis|zurueckweis|papierkorb|richtigstell|korrigier|entkoppel|abmeld)/i,
  // LA PORTE QUI SE DÉFAIT ELLE-MÊME. `statusSetzen(id, status)`,
  // `inventarFeld(id, feld, wert)`, `regelnSpeichern(r)` : le même geste
  // repose l'autre valeur. Exiger d'elles une porte JUMELLE reviendrait à
  // demander un `statusZuruecksetzen` qui ferait mot pour mot la même
  // chose — du code mort écrit pour satisfaire un tableau.
  // CE QUI EFFACE OU ANNULE — et qui doit donc un MOTIF (contrôle ⑤). Plus
  // étroit que `rueckweg` ci-dessus, et c'est toute la nuance : `fahrerZurueck`
  // (le conducteur tombé malade est de retour) EST un retour — il ferme la
  // boucle de `fahrerAusgefallen` — mais il n'efface rien et ne doit aucun
  // motif. `loeschen`, `stornieren`, `verwerfen`, si.
  machtRueckgaengig: /(loesch|entfern|storn|zuruecknehm|zurueckzieh|aufheb|verwerf|widerruf|rueckgaengig|zuruecksetz|abbrech|absag|leeren|trennen|ablehn|abweis)/i,
  // 18.10.2026 (train 4) — « neuEntscheiden » entre dans la famille : une
  // porte qui RE-DÉCIDE (akzeptiert ↔ abgelehnt par le même geste, la
  // première décision gardée dans ersteEntscheidung) se défait d'elle-même,
  // comme la Schuldfrage. Son vert d'avant venait d'une déclaration
  // @rueckweg du VOISIN, héritée par la lecture non bornée — mesuré sur
  // materialRepository.rueckgabeNeuEntscheiden, seule porte de cette forme.
  selbstUmkehr: /(setzen|umschalten|wechseln|aendern|bearbeiten|korrigieren|feld|regeln|einstellungen|verschieben|write|sortier|markier|pinn|hinterleg|status|neuentscheid)/i,
  // LA PORTE QUI SUIT UN FAIT au lieu d'en créer un : un rapprochement, un
  // rappel, une migration, une vérification. Il n'y a rien à reprendre —
  // le fait vit ailleurs, et c'est LUI qui a son retour.
  //  17.10.2026 (train 4, R1) — « bereinig » entre dans la famille : une
  //  Bereinigung nettoie ce qu'un evenement a laisse (orphelins d'une
  //  suppression de chantier), elle ne cree rien qu'il faudrait reprendre —
  //  exactement la phrase de R3. Une seule porte du registre porte ce mot
  //  (baustelleCascade.verwaisteBaustellendatenBereinigen), verifie avant
  //  d'elargir ; le temoin du banc epingle tient la forme.
  nachlaufend: /(abgleich|pruefen|pruefung|erinner|migrier|aktualisier|nachziehen|kaskade|sicherstellen|zusammenfuehren|vormerken|posteingang|bilanz|bereinig)/i,
  // LE GESTE SYSTÈME : il tourne au démarrage, pour le profil qui se trouve
  // là, et n'appartient à personne. Son nom le dit, sinon la tolérance tombe.
  systemTor: /(migrier|sicherstellen|standard|zusammenfuehren|abgleich|nachziehen|aufraeum|bereinig|indexier|vormerken|kaskade|trennen)/i,
};

// Les verbes de création/décision et leur queue, pour retrouver le frère
// qui défait ce que la porte a fait.
const TAT_SUFFIX = /(Speichern|Anlegen|Erstellen|Erfassen|Hinzufuegen|Buchen|Setzen|Einreichen|Melden|Planen|Liefern|Zuordnen|Bestaetigen|Freigeben|Schliessen|Umschalten|Wechseln|Senden|Stellen|Uebernehmen|Entscheiden|Korrigieren|Anfordern|Vorschlagen|Belegen|Aendern)$/;
const TAT_WORT = /^(speichern|anlegen|erstellen|erfassen|hinzufuegen|buchen|setzen|einreichen|melden|planen|liefern|zuordnen|bestaetigen|freigeben|schliessen|senden|stellen|uebernehmen|entscheiden|belegen|aendern|zuweisen|einsteigen)$/;

// ------------------------------------------------------------
//  LECTURE DU DÉPÔT
// ------------------------------------------------------------
function jsDateien(wurzel, aus = []) {
  if (!existsSync(wurzel)) return aus;
  for (const e of readdirSync(wurzel)) {
    if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) jsDateien(p, aus);
    else if (e.endsWith(".js")) aus.push(p);
  }
  return aus;
}

// 08.11.2026 (lot gate-sweep-w0, mineur m1 de C.rel-cets) — LE CHEMIN EST
// RELATIF À LA RACINE DU BALAYAGE. Avant, on coupait `SRC.length + 1`
// caractères, quelle que soit la racine : sous une racine témoin (un dossier
// temporaire), le chemin rendu était un morceau du chemin absolu
// (`src/es/w0/service.js`), et ce qu'en lisent les filtres (W0, semis,
// module) dépendait de TMPDIR et du dossier de travail.
const relSrc = (p, wurzel = SRC) => "src/" + relative(wurzel, p).split(sep).join("/").split(BS).join("/");

// ============================================================
//  16.10.2026 · BUGS-947 · JOSAN-V2-003 — LE BALAYAGE NE VOYAIT QUE LES .js.
//
//  `jsDateien` n'accepte que « .js ». Les ecrans etaient donc invisibles a
//  TOUT ce que l'outil deduit de la source, et pas seulement a la recherche
//  de portes : les modules que la cloture du mois gouverne, les predicats de
//  droit, les validateurs de motif. Un module dont seul l'ecran interroge le
//  verrou du mois n'etait pas compte comme gouverne par lui, et ses portes
//  recevaient « ohne » (sans objet) au controle CLOSED MONTH au lieu de la
//  question.
//
//  MESURE DU 16.10, avant d'elargir, pour ne rien supposer : AUCUN fichier
//  .jsx n'exporte un objet de magasin (`seriellesRepository`, `mitWache`, ou
//  un objet nu exporte), donc l'elargissement n'ajoute AUCUNE porte — le
//  compte de 672 ne bouge pas de ce fait. Ce qu'il ajoute est ailleurs :
//  `src/legacy/App.jsx` interroge le verrou du mois, donc le module `legacy`
//  entre dans `monatsModuleVon`.
//
//  ET CE QUE L'ELARGISSEMENT NE REPARE PAS, on le MESURE au lieu de le taire :
//  les fichiers qui ECRIVENT sans porter aucune porte (`schreibtOhneTor`
//  ci-dessous). Ceux-la ne peuvent pas devenir verts ni rouges aux onze
//  controles — il n'y a pas de porte a interroger — et c'est precisement
//  pourquoi « 4086 verts » ne disait pas la verite tant que leur nombre
//  restait hors du rapport. Un compte de rouges est un minorant.
// ============================================================
function quellDateien(wurzel, aus = []) {
  if (!existsSync(wurzel)) return aus;
  for (const e of readdirSync(wurzel)) {
    if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) quellDateien(p, aus);
    else if (e.endsWith(".js") || e.endsWith(".jsx")) aus.push(p);
  }
  return aus;
}

/** LES FICHIERS QUI ECRIVENT SANS PORTER DE PORTE.
 *
 *  Une primitive d'ecriture (`sSet`, un `.from(…).insert`, un `.rpc(`) dans un
 *  fichier qui n'exporte aucun magasin : le balayage n'a rien a interroger, et
 *  cette ecriture echappe donc aux onze controles. Ce n'est pas un vert, ce
 *  n'est pas un rouge : c'est une MESURE MANQUANTE, et elle se compte.
 *
 *  `--ohne-tor` en donne la liste. Le fichier de demonstration et le semis
 *  sont ecartes : ils n'ecrivent pas chez le client (lib/storage.js, `sSet`
 *  rend la main avant le reseau quand DEMO).
 */
export function schreibtOhneTor(wurzel = SRC) {
  const MAGASIN = /export\s+const\s+[A-Za-z_$][\w$]*\s*=\s*(seriellesRepository\s*\(|mitWache\s*\(|\{)/;
  const DEMO = /(^|\/)(demo|demoWelt[A-Za-z]*|saat)[^/]*$|\/demo\//;
  const raus = [];
  for (const p of quellDateien(wurzel)) {
    const rel = relSrc(p, wurzel);
    if (DEMO.test(rel)) continue;
    const text = readFileSync(p, "utf8");
    if (!IDIOM.schreibMarke.test(text)) continue;
    if (MAGASIN.test(text)) continue;
    raus.push(rel);
  }
  return raus.sort();
}

/** Les écrans : ils n'ont pas de porte, mais ils en APPELLENT (voir ruferVon). */
function jsxDateien(wurzel, aus = []) {
  if (!existsSync(wurzel)) return aus;
  for (const e of readdirSync(wurzel)) {
    if (e === "__tests__" || e === "node_modules" || e.startsWith(".")) continue;
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) jsxDateien(p, aus);
    else if (e.endsWith(".jsx")) aus.push(p);
  }
  return aus;
}

/** Le module d'une porte : `src/modules/<mod>/…` → `<mod>` ; ailleurs, le
 *  dossier qui la porte (`data` pour src/data/repositories/…). */
export function modulVon(rel) {
  const m = /^src\/modules\/([^/]+)\//.exec(rel);
  if (m) return m[1];
  const d = /^src\/([^/]+)\//.exec(rel);
  return d ? d[1] : "src";
}

/** Les objets littéraux de premier niveau du fichier (`const kv = {`,
 *  `const tables = {` …) : c'est là que vit l'IMPLÉMENTATION derrière une
 *  façade d'une ligne. Sans eux, `return kv.annehmen(x)` donnerait une
 *  porte sans trace, sans cloche et sans verrou — trois rouges faux. */
export function hilfsObjekte(zeilen, nz) {
  const raus = new Map();
  for (let i = 0; i < nz.length; i++) {
    // 15.11.2026 (M6.DIAG, gel 41) — la ligne d'ouverture peut déjà porter
    // une méthode (GF-21, ee0ba7a072) : on n'exige plus qu'elle finisse par `{`.
    // Un objet d'une ligne sans méthode (`{ a, b }`) reste dehors : sans
    // méthode, il n'entre pas dans la table.
    const m = /^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\{/.exec(nz[i]);
    if (!m) continue;
    const methoden = new Map();
    for (const me of methodenVonObjekt(zeilen, nz, i)) methoden.set(me.name, me);
    if (methoden.size) raus.set(m[1], methoden);
  }
  return raus;
}

/** LES FONCTIONS LOCALES DU FICHIER. Une façade délègue aussi à une simple
 *  fonction du module (`chatRepository.senden` → `fassadeSenden`,
 *  `notation.*` → `spure`, `verwaltung.*` → ses helpers). Sans elles, ces
 *  portes paraîtraient muettes, sans cloche et sans verrou : trois rouges
 *  qui n'accuseraient que l'outil. Un seul niveau, comme pour les objets. */
export function hilfsFunktionen(zeilen, nz) {
  const raus = new Map();
  for (let i = 0; i < nz.length; i++) {
    const m = /^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(nz[i])
      || /^(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(/.exec(nz[i]);
    if (!m) continue;
    let tiefe = 0, begonnen = false, bis = i;
    for (let j = i; j < zeilen.length && j < i + 220; j++) {
      const auf = (nz[j].match(/\{/g) || []).length;
      const zu = (nz[j].match(/\}/g) || []).length;
      tiefe += auf - zu;
      if (auf) begonnen = true;
      bis = j;
      if (begonnen && tiefe <= 0) break;
      if (!begonnen && /;\s*$/.test(nz[j]) && j >= i) break;   // une constante d'une ligne — 04.11.2026 · AUD-GATE-SWEEP (`einzeilerEigen`, voir KRITERIEN) : `j > i` la laissait courir 220 lignes dans le corps du VOISIN
    }
    if (bis >= i) raus.set(m[1], { zeile: i + 1, bis: bis + 1 });
  }
  return raus;
}

/** Les lignes d'une méthode, avec leur NUMÉRO réel dans le fichier, leur
 *  texte brut (pour la preuve) et leur texte nu (pour la mesure). */
function zeilenVon(methode, zeilen, nz) {
  const von = methode.zeile - 1;
  const anzahl = methode.koerper.split("\n").length;
  const raus = [];
  for (let i = von; i < Math.min(von + anzahl, zeilen.length); i++)
    raus.push({ nr: i + 1, txt: zeilen[i], code: nz[i] });
  return raus;
}

/** Le corps COMPLET d'une porte : sa façade, plus l'implémentation des
 *  objets locaux qu'elle appelle (un seul niveau — au delà, on mesurerait
 *  la maison entière à travers une porte). */
/** Le motif « cet objet appelle-t-il cette methode ? », construit une fois.
 *  (Ecrit sans echappement dans une chaine : c'est la forme qui s'est cassee
 *  deux fois en une heure a la relecture d'un patch.) */
function rufMuster(objName, mName) {
  return new RegExp(BS + "b" + objName + BS + "s*" + BS + "." + BS + "s*" + mName + BS + "s*" + BS + "(");
}

/** LES TABLES DE BACKENDS DU FICHIER : `const backends = { demo, kv, tables };`
 *  Rend { nomDeLaTable: Set(objets) }. Seuls les objets que le fichier y range
 *  lui-meme sont suivis par un appel `table[…].methode(`. */
function backendTabellen(zeilen) {
  const raus = new Map();
  for (const z of zeilen) {
    const m = /^\s*const\s+([A-Za-z_$][\w$]*)\s*=\s*\{\s*([A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*)+)\s*,?\s*\}\s*;/
      .exec(z || "");
    // LA FRONTIERE DU BALAYAGE. Le membre `tables` est le client Supabase :
    // ses methodes remettent l'acte au SERVEUR (`supabase.rpc`, `.from()`),
    // ou le droit (RLS, security definer), l'unicite et le journal vivent en
    // SQL — hors de portee d'une lecture de ce code, et audites a part. On
    // suit donc la table vers les backends dont la logique est ICI (kv, demo).
    if (m) raus.set(m[1], new Set(m[2].split(",").map((x) => x.trim()).filter((x) => x !== "tables")));
  }
  return raus;
}

/*  ------------------------------------------------------------
 *  16.10.2026 · BUGS-947 L09 — UN RANG DE DECLARATION NE DECIDE PAS D'UN
 *  VERDICT.
 *
 *  Le plafond des fonctions d'appui etait un COMPTE — `geholt >= 6` —
 *  applique a des fonctions prises dans l'ordre ou le FICHIER les declare
 *  (`hilfsFunktionen` balaie de haut en bas). La sixieme entrait dans le
 *  corpus, la septieme non : le rang d'admission ETAIT le rang de
 *  declaration.
 *
 *  MESURE, sur l'arbre d'integration (1c0908036) :
 *  `lnManagementRepository.ablehnen` appelle six aides de son fichier.
 *  `lnIdFuer`, declaree ligne 130, prenait la sixieme place et poussait
 *  `lnMonatVerriegelt` (ligne 202) au septieme rang : son CORPS sortait du
 *  corpus, et ④ ne citait plus que l'APPEL (`:491`) au lieu du verrou
 *  (`:205`). Aucune ligne de la porte n'avait bouge. Sur la porte voisine
 *  `lnManagementRepository.akzeptieren` le meme deplacement coutait le
 *  verdict lui-meme : `ohne` M2, verrou intact, surveillance tombee.
 *  N'importe quel lot peut donc faire tomber ce controle chez un autre sans
 *  le savoir, en declarant une fonction SANS RAPPORT plus haut dans le meme
 *  fichier.
 *
 *  (Le lot L09, qui a porte ce constat, a ensuite RETIRE ses quatre portes
 *  comme demonstration : l'ancien instrument les jugeait hors sujet pour une
 *  autre raison. Il MAINTIENT la classe de risque — « un rang de
 *  DECLARATION qui decide d'un verdict » — et le temoin du banc, lui, est
 *  ecrit ici et echoue sur l'ancien instrument : le defaut ne depend pas de
 *  l'exemple qui l'a fait trouver.)
 *
 *  LE PERIMETRE N'EST PAS UN NOMBRE, C'EST LE CODE : les fonctions du MEME
 *  fichier que la facade APPELLE vraiment. Cet ensemble est ferme et petit —
 *  mesure sur les 672 portes, 1344 corpus : ONZE au plus, mediane UNE, et le plus gros
 *  corpus reste a 562 lignes. On les prend donc toutes : « on ne remonte pas
 *  la maison entiere » reste vrai parce que le CODE ferme l'ensemble, pas
 *  parce qu'un chiffre le coupe.
 *
 *  MESURE DES VERDICTS, les deux arbres, avant/apres :
 *   · ma base : 2 HORS SUJET -> VERT ;
 *   · l'arbre des seize lots : 3 HORS SUJET -> VERT, dont
 *     `lnManagementRepository.akzeptieren` ④ (`ohne` M2 -> `gruen` 205), dont
 *     le verrou etait intact et la surveillance tombee.
 *   · AUCUN vert perdu, AUCUN rouge neuf, sur aucun des deux arbres.
 *
 *  CE QUI N'EST PAS FAIT ICI, et qui est au rapport : la preuve peut encore
 *  s'arreter sur un RELAIS — `rechnungRepository.ablehnen` cite
 *  `rechnungRepository.js:115` (`rechnungKeyVerriegelt`, qui ne fait que
 *  transmettre) au lieu de `:85`, la ligne du verrou. Traverser le relais a
 *  ete ECRIT, MESURE et RETIRE : il fabriquait un FAUX VERT
 *  (`durchfuehrungRepository.setzen` ⑦ passait de `ohne` D2 — la bonne
 *  reponse, « cette porte POSE une valeur et nomme le second clic » — a un
 *  vert citant :248, qui est le refus du mois clos et pas une garde de
 *  second clic). Un faux vert coute plus cher qu'une preuve imprecise.
 *
 *  MONTER 6 A 10 AURAIT DEPLACE LA FALAISE SANS L'ENLEVER — le verdict
 *  serait reste suspendu a un rang. La borne ci-dessous est posee tres
 *  au-dessus du maximum mesure pour qu'un fichier pathologique ne fasse
 *  pas remonter la maison entiere, et elle ne doit JAMAIS trancher : le
 *  balayage publie le point le plus haut atteint (`helferGipfel`) et le
 *  banc echoue si une porte l'approche. Le jour ou cela arrive, on le LIT
 *  au lieu de tronquer en silence.
 *  ------------------------------------------------------------ */
export const PLAFOND_HELFER = 24;

/** Le point le plus haut atteint par le balayage en cours — remis a zero par
 *  `balayen`, lu par le banc. Une borne qui tranche est une borne qui decide
 *  d'un verdict, et c'est exactement ce qu'on vient d'enlever. */
export const helferGipfel = { hoehe: 0, tor: null, zeile: 0 };

/* ------------------------------------------------------------
 *  14.11.2026 · train 41 · P1 P25 — UNE PREUVE QUI NE TOURNE PAS N'EST PAS
 *  UNE PREUVE : LE MIROIR « best-effort » DES TABLES.
 *
 *  MESURE (M4 …upei, banc P25 @ce7065b35f, couloir app37/M5). Le registre
 *  declarait `lohnRepository.konfigSetzen · IDEMPOTENCE gruen` en citant
 *  `lohn/repository.js:104` — `.upsert({ key: "lohn_konfig", … }, { onConflict:
 *  "key" })`. Cette ligne vit dans `tUpsertConfig`, le miroir best-effort vers
 *  `app_config`, et la facade ne l'appelle QUE sous `if (dualSchreiben())` —
 *  faux par defaut (storage.js:1810 : DEMO, pas de window.storage, ou
 *  `v2:write_to !== "tables"`). Le mot `upsert` de `IDIOM.kennungStabil`
 *  venait donc d'un chemin qui ne tourne pas : le vert etait appuye sur rien.
 *
 *  CE QUI EST VRAI DU COMPORTEMENT, et c'est le banc P25 qui le mesure (deux
 *  appels du meme patch, `dualSchreiben: () => false`) : le magasin ne change
 *  pas, aucune seconde ligne `lohn_konfig_geaendert`, une seule clef. La porte
 *  ecrit la clef ENTIERE (`kv.konfigSetzen` → `sSet(LOHN_KONFIG_KEY, neu)`) :
 *  le juste verdict est donc `ohne` I0 — « eine Wiederholung ersetzt, sie
 *  haeuft nichts an » —, pas un vert cite a la mauvaise ligne.
 *
 *  LA REGLE, ET SA PORTEE EXACTE. Les lignes d'une fonction d'appui que la
 *  facade n'appelle QUE sous `dualSchreiben()` sont marquees `spiegel`, et
 *  ⑧ seul les ecarte de sa recherche d'ADRESSE STABLE. Les autres controles
 *  les lisent encore : ce n'est pas un oubli, c'est la portee de la mesure —
 *  P25 n'a mesure que ⑧. Deux cellules changent, les deux portes nommees ici.
 *
 *  CE QUE JE NE SAIS PAS, ET QUI EST AU RAPPORT : ⑦ (DOUBLE CLICK) de ces
 *  deux memes portes est vert en citant la ligne de GARDE du miroir
 *  (lohn:680, fuhrpark:1726 — `if (dualSchreiben())`). Le fait est mesure ;
 *  savoir si ce vert-la est faux demande sa propre mesure, que personne n'a
 *  faite. Je ne l'ai donc pas touche, et je le NOMME plutot que de l'eteindre.
 * ------------------------------------------------------------ */
/** Chaque appel de `fnName` dans la facade est-il garde par `dualSchreiben()` ?
 *  Un seul appel nu suffit a dire non : le chemin tourne alors vraiment. */
export function nurUnterSpiegel(eigen, fnName) {
  const ruft = new RegExp("\\b" + fnName + "\\s*\\(");
  let gesehen = 0;
  for (let i = 0; i < eigen.length; i++) {
    const c = eigen[i].code || "";
    if (!ruft.test(c)) continue;
    gesehen++;
    // la garde est sur la ligne meme, ou juste au-dessus (`if (dualSchreiben())`
    // puis l'appel a la ligne suivante, forme du fuhrpark).
    const umfeld = [c, (eigen[i - 1] || {}).code || "", (eigen[i - 2] || {}).code || ""].join("\n");
    if (!/\bdualSchreiben\s*\(/.test(umfeld)) return false;
  }
  return gesehen > 0;
}

export function korpusVon(methode, zeilen, nz, objekte, funktionen) {
  const eigen = zeilenVon(methode, zeilen, nz);
  const tabellen = backendTabellen(zeilen);
  const raus = [...eigen];
  const fassade = eigen.map((z) => z.code).join("\n");
  const eigeneParams = parameterVon(eigen);
  let segment = 1;                                   // 0 = la façade elle-même
  const schonGesehen = new Set([methode.name]);
  for (const [objName, methoden] of objekte) {
    for (const [mName, me] of methoden) {
      if (schonGesehen.has(objName + "." + mName)) continue;
      // L'appel direct (`kv.sende(`), ou l'appel PAR LA TABLE des backends
      // (`backends[…].sende(`) quand cette table range bien cet objet.
      const tische = [...tabellen].filter(([, mitglieder]) => mitglieder.has(objName)).map(([t]) => t);
      const ruft = new RegExp("\\b" + objName + "\\s*\\.\\s*" + mName + "\\s*\\("
        + tische.map((t) => "|\\b" + t + "\\s*\\[[^\\]]*\\]\\s*\\.\\s*" + mName + "\\s*\\(").join(""));
      if (!ruft.test(fassade)) continue;
      if (me.zeile === methode.zeile) continue;         // la porte elle-même
      schonGesehen.add(objName + "." + mName);
      const zeilenDerTiefe = zeilenVon(me, zeilen, nz);
      // La façade passe-t-elle SES arguments à cette implémentation ? Si oui,
      // la signature de l'implémentation EST le contrat de la porte (voir
      // `signaturVon`) ; sinon on ne prend que le corps.
      if (zeilenDerTiefe.length && reichtDurch(fassade, ruft, eigeneParams))
        zeilenDerTiefe[0] = { ...zeilenDerTiefe[0], kopf: true };
      raus.push(...zeilenDerTiefe.map((z) => ({ ...z, seg: segment })));
      segment++;
    }
  }
  // UN SECOND NIVEAU, ET UN SEUL : une méthode de l'objet interne qui en
  // appelle une AUTRE du même objet (`kv.pflichtUmschalten` → `kv.speichern`).
  // Sans lui, la porte paraît écrire hors du magasin versionné et ne rien
  // tracer — deux rouges qui n'accusent que l'outil. On reste dans le MÊME
  // objet : au delà, on mesurerait la maison entière à travers une porte.
  const zweiteRunde = raus.map((z) => z.code).join(String.fromCharCode(10));
  for (const [objName, methoden] of objekte) {
    for (const [mName, me] of methoden) {
      if (schonGesehen.has(objName + "." + mName)) continue;
      const ruft = rufMuster(objName, mName);
      if (!ruft.test(zweiteRunde)) continue;
      if (me.zeile === methode.zeile) continue;
      schonGesehen.add(objName + "." + mName);
      raus.push(...zeilenVon(me, zeilen, nz).map((z) => ({ ...z, seg: segment })));
      segment++;
    }
  }
  let geholt = 0;
  for (const [fnName, fn] of funktionen || []) {
    // LA BORNE DE SECURITE, QUI NE DOIT JAMAIS TRANCHER (voir PLAFOND_HELFER).
    if (geholt >= PLAFOND_HELFER) break;
    if (fnName === methode.name || schonGesehen.has(fnName)) continue;
    if (!new RegExp("\\b" + fnName + "\\s*\\(").test(fassade)) continue;
    if (fn.zeile >= methode.zeile && fn.zeile <= methode.zeile + eigen.length) continue;
    schonGesehen.add(fnName);
    geholt++;
    const durch = reichtDurch(fassade, new RegExp("\\b" + fnName + "\\s*\\("), eigeneParams);
    const spiegel = nurUnterSpiegel(eigen, fnName);
    for (let i = fn.zeile - 1; i < fn.bis && i < zeilen.length; i++)
      raus.push({ nr: i + 1, txt: zeilen[i], code: nz[i], seg: segment,
        ...(spiegel ? { spiegel: true } : {}),
        ...(durch && i === fn.zeile - 1 ? { kopf: true } : {}) });
    segment++;
  }
  // LE POINT LE PLUS HAUT ATTEINT, pour que la borne se lise au lieu de
  // trancher en silence : le banc echoue si une porte l'approche.
  if (geholt > helferGipfel.hoehe)
    Object.assign(helferGipfel, { hoehe: geholt, tor: methode.name, zeile: methode.zeile });
  return raus;
}

/* ============================================================
 *  05.11.2026 · lot L1 (constat S1) — LA COQUE D'ÉCRITURE : CE QU'UNE
 *  PORTE ATTEINT, ET QUI ÉCRIT.
 *
 *  Le classement `schreibend` exigeait une marque d'écriture DANS le corpus
 *  de la porte, et ce corpus ne descend que d'un niveau, dans le même
 *  fichier, et jamais dans le membre `tables` d'une table de backends. Joué
 *  au banc, VINGT ET UNE portes rangées « lecture » écrivaient (231 FAIL) :
 *   · `backends[x()].ablehnen(…)` → `kv.ablehnen` → `this._setStatus` →
 *     `sSet` : deux niveaux, le second par `this` ;
 *   · `koordinationRepository.todoSpeichern(a)` : l'écriture vit dans un
 *     AUTRE fichier ;
 *   · `this.zurueckziehenAlle(ids)`, `this.einstellungenSpeichern(…)` : une
 *     sœur de la même porte ;
 *   · `backends[pushBackend()].savePushSubscription` : `tables` (`.rpc(`) et
 *     le magasin de démonstration (`demoPush.set(…)`).
 *
 *  LA MESURE : chaque fonction locale, chaque méthode d'objet local et
 *  chaque méthode de magasin exporté est une UNITÉ. Une unité écrit si son
 *  corps porte une marque d'écriture, ou si elle APPELLE une unité qui
 *  écrit (point fixe, à travers les fichiers par le nom exporté du
 *  magasin). Un membre d'une table de backends qui MUTE l'état du module
 *  (`demoStore = …`, `demoPush.set(…)`) écrit aussi : c'est le magasin du
 *  monde de démonstration. Ailleurs, une telle mutation reste un cache, et
 *  n'est pas comptée.
 *
 *  Ce qui n'est PAS suivi, et pourquoi : une porte déclarée `nurLesen` garde
 *  sa règle (①, dans g8) — la maison l'a déclarée hors file ET hors garde,
 *  et la reclasser est une décision de magasin, pas de mesure.
 * ============================================================ */
const HUELLE_DIREKT = new RegExp(IDIOM.schreibMarke.source
  + "|\\bsRemove\\s*\\(|\\bsDel\\s*\\(|\\bsSeriell\\s*\\(|\\bsaveFile\\s*\\(");
const RUF_PUNKT = /([A-Za-z_$][\w$]*)\s*\.\s*([A-Za-z_$][\w$]*)\s*\(/g;
const RUF_TABELLE = /([A-Za-z_$][\w$]*)\s*\[[^\]]*\]\s*\.\s*([A-Za-z_$][\w$]*)\s*\(/g;
const RUF_NACKT = /(^|[^\w$.])([A-Za-z_$][\w$]*)\s*\(/g;

function alleBackendTabellen(zeilen) {
  const raus = new Map();
  for (const z of zeilen) {
    const m = /^\s*const\s+([A-Za-z_$][\w$]*)\s*=\s*\{\s*([A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*)+)\s*,?\s*\}\s*;/
      .exec(z || "");
    if (m) raus.set(m[1], m[2].split(",").map((x) => x.trim()).filter(Boolean));
  }
  return raus;
}

export function schreibHuelleVon(wurzel = SRC) {
  const kontexte = new Map();      // datei -> { funktionen:Set, objekte:Map(obj->Set), tabellen:Map }
  const einheiten = new Map();     // clef -> { direkt, code, datei, obj }
  const exporte = new Map();       // exportName -> { datei, obj }
  for (const p of quellDateien(wurzel)) {
    const text = readFileSync(p, "utf8");
    const zeilen = text.split("\n");
    const nz = nacktAlle(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const funktionen = hilfsFunktionen(zeilen, nz);
    const tabellen = alleBackendTabellen(zeilen);
    const mitglieder = new Set([...tabellen.values()].flat());
    // L'état du module : `let x`, `var x`, `const x = new Map|Set`.
    const zustand = [];
    for (const l of nz) {
      const m = /^(?:let|var)\s+([A-Za-z_$][\w$]*)/.exec(l)
        || /^const\s+([A-Za-z_$][\w$]*)\s*=\s*new\s+(?:Map|Set)\b/.exec(l);
      if (m) zustand.push(m[1]);
    }
    const mutiert = zustand.length ? new RegExp("(?:^|[^\\w$.])(?:" + zustand.join("|")
      + ")\\s*(?:=(?!=)|\\[[^\\]]*\\]\\s*=(?!=)|\\.\\s*(?:set|delete|clear|push|splice|unshift|pop|shift)\\s*\\()") : null;
    const objMethoden = new Map();
    for (const [o, ms] of objekte) objMethoden.set(o, new Map(ms));
    // Les magasins exportés : `seriellesRepository(K, _roh)`, `mitWache(_roh, …)`
    // pointent leur objet brut ; l'objet nu exporté est sa propre unité.
    const reRoh = /export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:seriellesRepository\s*\(\s*[^,]+,|mitWache\s*\()\s*([A-Za-z_$][\w$]*)/g;
    let m;
    while ((m = reRoh.exec(text))) if (objMethoden.has(m[2])) exporte.set(m[1], { datei: p, obj: m[2] });
    for (const repo of repositoriesVon(text, p)) {
      if (exporte.has(repo.exportName) && exporte.get(repo.exportName).datei === p) continue;
      objMethoden.set(repo.exportName, new Map(repo.methoden.map((x) => [x.name, x])));
      exporte.set(repo.exportName, { datei: p, obj: repo.exportName });
    }
    const codeVon = (von, bis) => nz.slice(von, bis).join("\n");
    for (const [fn, f] of funktionen) {
      const code = codeVon(f.zeile - 1, f.bis);
      einheiten.set(p + "|" + fn, { direkt: HUELLE_DIREKT.test(code), code, datei: p, obj: null });
    }
    for (const [o, ms] of objMethoden) {
      for (const [mn, me] of ms) {
        const code = codeVon(me.zeile - 1, me.zeile - 1 + me.koerper.split("\n").length);
        const direkt = HUELLE_DIREKT.test(code) || (mitglieder.has(o) && !!mutiert && mutiert.test(code));
        einheiten.set(p + "|" + o + "." + mn, { direkt, code, datei: p, obj: o });
      }
    }
    // 17.11.2026 · `importNackt` — LES IMPORTS NOMMÉS D'UN FICHIER RELATIF : nom local -> { fichier, nom exporté }.
    // Une porte qui appelle NUE une fonction importée (`bestaetigungAntwortRoh(a)`, bestaetigung/istzeitTor.js)
    // écrit par elle ; sans cette carte la coque ne suivait entre fichiers que `<magasinExporté>.<méthode>(`.
    const importe = new Map();
    for (const im of text.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'](\.{1,2}\/[^"']+)["']/g)) {
      const ziel = join(dirname(p), im[2]);
      for (const teil of im[1].split(",")) {
        const t = /^\s*([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?\s*$/.exec(teil);
        if (t) importe.set(t[2] || t[1], { datei: ziel, name: t[1] });
      }
    }
    kontexte.set(p, { funktionen: new Set(funktionen.keys()), objekte: objMethoden, tabellen, importe });
  }
  /** Les objets bruts des magasins EXPORTÉS par un fichier (`_roh` de `seriellesRepository(K, _roh)` / `mitWache(_roh)`). */
  const rohObjekteVon = (datei) => [...exporte.values()].filter((e) => e.datei === datei).map((e) => e.obj);
  /** Les unités qu'un code APPELLE, lues dans le contexte de son fichier. */
  const kantenVon = (datei, obj, code) => {
    const k = kontexte.get(datei);
    const raus = new Set();
    if (!k) return raus;
    const ziel = (o, mn) => {
      if (k.objekte.has(o) && k.objekte.get(o).has(mn)) return datei + "|" + o + "." + mn;
      const e = exporte.get(o);
      if (e) return e.datei + "|" + e.obj + "." + mn;
      return null;
    };
    // Les alias locaux d'une table : `const backend = backends[x()];`
    const aliase = new Map();
    for (const [t, mit] of k.tabellen) {
      const re = new RegExp("(?:const|let|var)\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*" + t + "\\s*\\[", "g");
      let a;
      while ((a = re.exec(code))) aliase.set(a[1], mit);
    }
    let r;
    RUF_PUNKT.lastIndex = 0;
    while ((r = RUF_PUNKT.exec(code))) {
      const [, o, mn] = r;
      if (o === "this") { if (obj) raus.add(datei + "|" + obj + "." + mn); continue; }
      if (aliase.has(o)) { for (const x of aliase.get(o)) raus.add(datei + "|" + x + "." + mn); continue; }
      const z = ziel(o, mn);
      if (z) raus.add(z);
    }
    RUF_TABELLE.lastIndex = 0;
    while ((r = RUF_TABELLE.exec(code))) {
      const [, t, mn] = r;
      if (k.tabellen.has(t)) for (const x of k.tabellen.get(t)) raus.add(datei + "|" + x + "." + mn);
    }
    RUF_NACKT.lastIndex = 0;
    while ((r = RUF_NACKT.exec(code))) {
      if (k.funktionen.has(r[2])) { raus.add(datei + "|" + r[2]); continue; }
      // `importNackt` : la fonction nue vient d'un autre fichier. Elle n'est suivie que si elle est le PASSE-PLAT
      // d'un magasin : son corps appelle `<objetBrut>.<méthode>(` où l'objet brut est celui d'un magasin EXPORTÉ
      // par ce fichier-là (`export const xRepository = seriellesRepository(K, _roh, …)`). Mesuré avant de borner :
      // suivre TOUTE fonction importée reclassait cinq portes de plus, dont une lecture (`.rpc(` de lecture,
      // `schalterAn` qui relit app_config) — un instrument qui crie au loup ne mesure plus rien.
      const im = k.importe && k.importe.get(r[2]);
      const ziel = im ? einheiten.get(im.datei + "|" + im.name) : null;
      if (ziel && rohObjekteVon(im.datei).some((o) => new RegExp("(^|[^\\w$.])" + o.replace(/[$]/g, "\\$") + "\\s*\\.\\s*[A-Za-z_$][\\w$]*\\s*\\(").test(ziel.code)))
        raus.add(im.datei + "|" + im.name);
    }
    return raus;
  };
  const kanten = new Map();
  for (const [key, e] of einheiten) kanten.set(key, kantenVon(e.datei, e.obj, e.code));
  const schreibt = new Set([...einheiten].filter(([, e]) => e.direkt).map(([key]) => key));
  for (let neu = true; neu;) {
    neu = false;
    for (const [key, ks] of kanten) {
      if (schreibt.has(key)) continue;
      for (const x of ks) if (x !== key && schreibt.has(x)) { schreibt.add(key); neu = true; break; }
    }
  }
  return {
    schreibt,
    /** Le code PROPRE d'une porte écrit-il, directement ou par ce qu'il appelle ?
     *  Rend l'unité atteinte qui écrit (sa clef), ou null. */
    erreicht(datei, exportName, code) {
      if (HUELLE_DIREKT.test(code)) return "direkt";
      const e = exporte.get(exportName);
      const obj = e && e.datei === datei ? e.obj : null;
      for (const x of kantenVon(datei, obj, code)) if (schreibt.has(x)) return x;
      // M9 (01.12) · `einStufe` : la porte qui DÉLÈGUE nue à une fonction importée d'un fichier relatif dont le corps
      // ÉCRIT LUI-MÊME (marque directe : sSet, sRemove, …) écrit par elle — UN niveau, jamais plus : seule la marque
      // directe de la fonction appelée compte, pas ce qu'elle appelle (hier : `importNackt` ne suivait que le
      // passe-plat d'un magasin exporté ; `psaArtikelAusgabeBuchen` → `psaArtikelAusgabeBuchenKv` restait « nur Lesen »).
      const k = kontexte.get(datei);
      if (k && k.importe) {
        let r;
        RUF_NACKT.lastIndex = 0;
        while ((r = RUF_NACKT.exec(code))) {
          if (k.funktionen.has(r[2])) continue;
          const im = k.importe.get(r[2]);
          const ziel = im ? einheiten.get(im.datei + "|" + im.name) : null;
          if (ziel && ziel.direkt) return im.datei + "|" + im.name;
        }
      }
      return null;
    },
  };
}

/** LA GARDE DU REPOSITORY, telle qu'elle est ÉCRITE à l'export :
 *    export const xRepository = seriellesRepository(KEY, _roh,
 *      { nurLesen: [...], wache: torWache("material", { ohneWache: [...] }) });
 *  Rend, par nom de repository : le domaine, la ligne qui le dit, les portes
 *  déclarées CASCADE (`ohneWache`) et les domaines particuliers (`je`).
 *  Ce n'est pas une croyance : la garde est appelée par `seriellesRepository`
 *  (lib/storage.js) et par `mitWache` (lib/torwache.js) AVANT chaque geste
 *  d'écriture de ce magasin — une seule implémentation, lisible d'un bout à
 *  l'autre, et la ligne citée ici est celle qui la branche. */
/** L'index qui suit la parenthèse fermante ouverte en `auf`. */
function klammerEnde(text, auf) {
  let tiefe = 0;
  for (let i = auf; i < text.length; i++) {
    const c = text[i];
    if (c === "(") tiefe++;
    else if (c === ")") { tiefe--; if (tiefe <= 0) return i + 1; }
  }
  return Math.min(text.length, auf + 2000);
}

export function wachenVon(text, zeilen) {
  const raus = new Map();
  // 11.11.2026 (M2.balayage, FAUTE …553w) — LA GARDE SE LIT DANS LE CODE.
  // La déclaration, son domaine, ses `ohneWache` / `je` et la ligne citée se
  // cherchent dans le texte aux commentaires BLANCHIS (mêmes positions, mêmes
  // lignes) : un `torWache("…")` cité en prose n'est ni une garde ni sa ligne.
  // La preuve (`beleg`) reste la ligne d'origine.
  const code = ohneKommentare(text);
  const codeZeilen = code.split(/\r?\n/);
  const nackt = ohneKommentare(text, { chaines: true });
  const re = /export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:seriellesRepository|mitWache)\s*\(/g;
  let m;
  while ((m = re.exec(code))) {
    // La DÉCLARATION VA JUSQU'À SA PARENTHÈSE, pas jusqu'au premier
    // point-virgule : un `;` dans un commentaire français coupait la lecture
    // en deux et faisait disparaître la garde de 27 portes (mesuré le 17.09).
    const stueck = code.slice(m.index, klammerEnde(nackt, m.index + m[0].length - 1));
    const bereich = /wache\s*:\s*torWache\s*\(\s*"([^"]+)"/.exec(stueck)
      || /,\s*torWache\s*\(\s*"([^"]+)"/.exec(stueck);
    if (!bereich) continue;
    const zeileNr = text.slice(0, m.index).split("\n").length;
    const wo = codeZeilen.findIndex((z, i) => i >= zeileNr - 1 && /torWache\s*\(/.test(z));
    const ohne = /ohneWache\s*:\s*\[([^\]]*)\]/.exec(stueck);
    const je = /je\s*:\s*\{([^}]*)\}/.exec(stueck);
    raus.set(m[1], {
      bereich: bereich[1],
      zeile: (wo >= 0 ? wo : zeileNr - 1) + 1,
      beleg: (zeilen[wo >= 0 ? wo : zeileNr - 1] || "").trim().slice(0, 90),
      ohneWache: new Set((ohne ? ohne[1] : "").split(",")
        .map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean)),
      je: Object.fromEntries([...(je ? je[1] : "").matchAll(/([A-Za-z_$][\w$]*)\s*:\s*"([^"]+)"/g)]
        .map((x) => [x[1], x[2]])),
    });
  }
  return raus;
}

/** `@rueckweg <soeur>` écrit au-dessus d'une porte : la paire que le NOM ne
 *  dit pas (`antwort` ↔ `zuruecknehmen`). Elle est VÉRIFIÉE par le contrôle
 *  ⑪ — la sœur doit exister dans le repository.
 *
 *  18.10.2026 · train 4 — LA MARQUE NE DÉBORDE PLUS SUR LA PORTE VOISINE.
 *  La lecture balayait douze lignes SANS BORNE : une pile de transferts d'une
 *  ligne (`async x(a) { return kv.x(a); },`) héritait de la déclaration du
 *  voisin du dessus. Mesuré : `@rueckweg bewertungZuruecknehmen`, écrit pour
 *  `ereignisEntscheiden` (notation/repository.js), peignait AUSSI
 *  `stellungnahmeAntworten` (2 lignes dessous) et `stellungnahmeStatus` ; et
 *  la marque de `markAlleGelesen` (notifications) peignait `bestaetigen`,
 *  `ablehnen` et `erinnern`. La règle, la même que `markeUeber` (Q-B1) en
 *  plus stricte : on remonte depuis la porte, les lignes vides et les
 *  commentaires se traversent, et la PREMIÈRE ligne de code borne la
 *  lecture — la marque au-delà appartient à une autre porte. Cette règle se
 *  nomme `rueckwegGrenze`, et le registre porte ses pertes sous ce mot. */
export function rueckwegErklaert(zeilen, zeile) {
  for (let i = zeile - 2; i >= Math.max(0, zeile - 13); i--) {
    const z = String(zeilen[i] || "").trim();
    const m = /@rueckweg\s+([A-Za-z_$][\w$]*)/.exec(z);
    if (m) return m[1];
    if (!z || z.startsWith("//") || z.startsWith("*") || z.startsWith("/*")) continue;
    return "";
  }
  return "";
}

// ------------------------------------------------------------
//  01.10.2026 · Q-B1 — TROIS MARQUES NEUVES, LUES COMME `@rueckweg`, ET
//  CHACUNE VÉRIFIÉE. Aucune ne nomme une porte dans cet instrument : la porte
//  porte sa marque, l'instrument la lit et la contrôle contre le code. Une
//  marque qui ne passe pas son contrôle ne vaut rien, et le rouge revient.
//
//   · `@feststellung` — la porte CONSTATE un fait sorti de la maison (un
//     écran ouvert, un PDF descendu, partagé, exporté, envoyé). Un fait sorti
//     n'a pas de chemin de retour : c'est R3 (décision Q-B1). Contrôle : le
//     nom ne décide rien (`entscheidet`), et la porte TRACE son constat.
//   · `@leser <symbole> <fichier> [<fichier>…]` — QUI LIT le résultat d'une
//     décision qui ne sonne pas. Contrôle : le symbole est exporté par un
//     module que le fichier de la porte importe (ou par ce fichier), et chaque
//     fichier nommé existe et APPELLE ce symbole dans son code.
//   · `@recht-folgt-tatsache <champ>` — une porte sans domaine dont le droit
//     suit un FAIT du document (Wortlaut 263 ⑥ : « sans signature, la porte
//     refuse »). Contrôle : la porte est déclarée sans domaine à l'export
//     (`ohneWache`), et une ligne de son corps refuse quand ce champ manque.
//
//  LA LECTURE S'ARRÊTE À LA PORTE D'AVANT. `@rueckweg` lit douze lignes vers
//  le haut sans borne ; ces trois-là remontent depuis la porte et s'arrêtent
//  à la fermeture de la méthode précédente (`},` seul sur sa ligne) : une
//  marque ne déborde jamais sur la porte voisine.
// ------------------------------------------------------------
function markeUeber(zeilen, zeile, motif) {
  for (let i = zeile - 2; i >= Math.max(0, zeile - 13); i--) {
    const z = zeilen[i] || "";
    if (/^\s*\}[,;]?\s*$/.test(z)) return null;
    const m = motif.exec(z);
    if (m) return m;
  }
  return null;
}

/** `@feststellung` au-dessus de la porte (contrôlé dans `kontrollenVon`). */
export function feststellungErklaert(zeilen, zeile) {
  return !!markeUeber(zeilen, zeile, /@feststellung\b/);
}

/** `@recht-folgt-tatsache <champ>` : rend le champ, ou "". */
export function tatsacheErklaert(zeilen, zeile) {
  const m = markeUeber(zeilen, zeile, /@recht-folgt-tatsache\s+([A-Za-z_$][\w$]*)/);
  return m ? m[1] : "";
}

const IMPORT_RE = /import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/g;
const textCache = new Map();
function lies(datei) {
  if (!textCache.has(datei)) textCache.set(datei, existsSync(datei) ? readFileSync(datei, "utf8") : null);
  return textCache.get(datei);
}

/** Les liaisons d'import RELATIVES d'un fichier : nom local → { quelle, name }
 *  (`unterschreiben as unterschreibenAufObjekt` → local `unterschreibenAufObjekt`). */
export function importBindungen(text, datei) {
  const raus = new Map();
  for (const m of text.matchAll(IMPORT_RE)) {
    if (!/^\.\.?\//.test(m[2])) continue;
    const quelle = join(dirname(datei), m[2]);
    const liste = m[1].replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
    for (const teil of liste.split(",")) {
      const b = /^([A-Za-z_$][\w$]*)(?:\s+as\s+([A-Za-z_$][\w$]*))?$/.exec(teil.trim());
      if (b) raus.set(b[2] || b[1], { quelle, name: b[1] });
    }
  }
  return raus;
}

/** Le corps NU d'une fonction exportée d'un texte (jusqu'à l'accolade en
 *  colonne 0), ou `null`. */
function exportKoerper(text, name) {
  if (!text) return null;
  const zeilen = text.split("\n");
  const kopf = new RegExp("^export\\s+(?:async\\s+)?function\\s+" + regexSicher(name) + "\\s*\\(");
  const von = zeilen.findIndex((z) => kopf.test(z));
  if (von < 0) return null;
  let bis = von + 1;
  // L'accolade SEULE en colonne 0 : `} = {}) {`, la fin d'une signature
  // déstructurée, n'est pas la fin du corps.
  while (bis < zeilen.length && bis < von + 400 && !/^\}\s*;?\s*$/.test(zeilen[bis])) bis++;
  return nacktAlle(zeilen.slice(von, bis + 1));
}

/** `@leser <symbole> <fichier>…` : rend « symbole ← fichiers » une fois
 *  vérifié, sinon "". */
export function leserErklaert(zeilen, zeile, datei, text, racine = RACINE) {
  const m = markeUeber(zeilen, zeile, /@leser\s+([A-Za-z_$][\w$]*)\s+(.+)$/);
  if (!m) return "";
  const symbol = m[1];
  const pfade = m[2].replace(/\*\/.*$/, "").split(/[\s,]+/).map((s) => s.trim()).filter((s) => /^src\//.test(s));
  if (!pfade.length) return "";
  const exportiert = new RegExp("export\\s+(?:async\\s+)?(?:function\\s+" + regexSicher(symbol)
    + "\\s*\\(|const\\s+" + regexSicher(symbol) + "\\s*=)");
  // ① le lecteur appartient à la maison de la porte : son fichier, ou un
  //    module que ce fichier importe déjà.
  let quelle = exportiert.test(text);
  if (!quelle) {
    const module = new Set([...importBindungen(text, datei).values()].map((b) => b.quelle));
    quelle = [...module].some((q) => exportiert.test(lies(q) || ""));
  }
  if (!quelle) return "";
  // ② chaque lecteur nommé existe, et l'APPELLE dans son code (pas dans un
  //    commentaire, pas dans une chaîne).
  const ruf = new RegExp("\\b" + regexSicher(symbol) + "\\s*\\(");
  for (const p of pfade) {
    const t = lies(join(racine, p));
    if (t === null || !ruf.test(nacktAlle(t.split("\n")).join("\n"))) return "";
  }
  return symbol + " ← " + pfade.join(", ");
}

/** LES ALIAS DE LA GARDE DU FICHIER : `const wache = torWache("dateien", …)`.
 *  Un appel `wache("porte")` est la même garde que celle de l'export : elle
 *  relit la session et la matrice à chaque appel. Rend un motif, ou `null`. */
export function wacheAliasVon(nz) {
  const namen = [];
  for (const z of nz) {
    const m = /^\s*(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*torWache\s*\(/.exec(z || "");
    if (m) namen.push(m[1]);
  }
  return namen.length ? new RegExp("\\b(?:" + namen.map(regexSicher).join("|") + ")\\s*\\(") : null;
}

/** LE DROIT QUI VIT DANS UN AUTRE FICHIER. La porte appelle une fonction
 *  IMPORTÉE (`unterschreiben as unterschreibenAufObjekt`), et c'est la
 *  définition de celle-ci qui juge le droit — un prédicat `darfXxx` de la
 *  carte (`rechtePrueferVon`), dont le refus est rendu sur-le-champ. Un seul
 *  niveau : on lit la définition importée, pas ce qu'elle importe à son tour.
 *  Rend un motif des noms LOCAUX, ou `null`. */
export function fremdRechtVon(text, datei, rechtePruefer) {
  if (!rechtePruefer) return null;
  const namen = [];
  for (const [lokal, b] of importBindungen(text, datei)) {
    const koerper = exportKoerper(lies(b.quelle), b.name);
    if (!koerper) continue;
    if (koerper.some((z, i) => rechtePruefer.test(z)
      && codeZeilen(koerper, i, 3).some((y) => /\bif\s*\(/.test(y) && /\b(?:return|throw)\b/.test(y))))
      namen.push(lokal);
  }
  return namen.length ? new RegExp("\\b(?:" + namen.map(regexSicher).join("|") + ")\\s*\\(") : null;
}

/** UN APPEL QUI JUGE, ET SON REFUS. La ligne qui appelle `motif` range le
 *  verdict (`const nein = …`), et une des quinze lignes suivantes refuse sur
 *  lui (`if (nein) return …`). Cherché avant la première écriture ; en façade
 *  seule si `nurFassade`. Rend { nr, beleg } ou null. */
function rechtMitRefus(korpus, motif, bis, nurFassade) {
  for (let i = 0; i < Math.min(bis, korpus.length); i++) {
    const z = korpus[i];
    if (nurFassade && (z.seg || 0)) continue;
    if (!motif.test(z.code)) continue;
    const v = /\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=/.exec(z.code);
    if (!v) continue;
    const refusiert = new RegExp("\\bif\\s*\\(\\s*" + regexSicher(v[1]) + "\\b[^)]*\\)\\s*(?:\\{\\s*)?(?:return|throw)\\b");
    if (codeZeilen(korpus.slice(0, bis), i + 1, 15, (y) => y.code).some((y) => refusiert.test(y.code)))
      return { nr: z.nr, beleg: z.txt.trim().slice(0, 90) };
  }
  return null;
}

/** LE MOTIF EXIGE A L'ECRAN, ET VERIFIE LA-BAS. Une poignee de portes ne
 *  peuvent PAS refuser sans motif : leur refus est la seule nouvelle que le
 *  sujet recevra (n°237 — « le refus que personne n'apprenait »), et se taire
 *  faute de mot lui reprendrait sa cloche. La maison exige alors le mot a
 *  l'ECRAN. La porte le declare, `@grund-am-schirm <fichier>`, et la
 *  tolerance ne vaut que si ce fichier EXISTE et tient vraiment son bouton
 *  mort tant que le champ est vide. Rend le fichier verifie, sinon "". */
export function grundAmSchirm(zeilen, zeile, wurzel = SRC, name = "") {
  let pfad = "";
  for (let i = Math.max(0, zeile - 16); i < zeile - 1; i++) {
    const m = /@grund-am-schirm\s+(\S+)/.exec(zeilen[i] || "");
    if (m) { pfad = m[1]; break; }
  }
  if (!pfad) return "";
  const datei = join(wurzel, pfad.replace(/^src\//, ""));
  if (!existsSync(datei)) return "";
  const text = readFileSync(datei, "utf8");
  // LE BOUTON MORT : `disabled={busy || !clean(grund)}` — ou le depart refuse.
  const totesteil = /disabled\s*=\s*\{[^}]*!\s*(?:clean|sauber)\s*\(\s*[a-zA-Z]*[Gg]rund/.test(text);
  const kehrtUm = /!\s*(?:clean|sauber)\s*\(\s*[a-zA-Z]*[Gg]rund\s*\)[^;]*\s*return/.test(text);
  // LA BOITE DE LA MAISON : `eingabe: { …, pflicht: true }` — et le fichier
  // appelle bien CETTE porte, sinon le `pflicht` pourrait servir un autre geste.
  const boxPflicht = /eingabe\s*:\s*\{[^}]*pflicht\s*:\s*true/.test(text)
    && !!name && new RegExp("\\." + name + "\\s*\\(").test(text);
  return totesteil || kehrtUm || boxPflicht ? pfad : "";
}

/** LES NOMS LOCAUX DE LA CLOCHE, LUS DANS LE FICHIER. Un module a le droit
 *  d'appeler sa cloche autrement (`materialMelden`, `meldeNiedrigenBestand`)
 *  pourvu que la definition, ICI, appelle `notificationsRepository.sende(`.
 *  Rend un motif qui reconnait ces noms, ou `null`. Rien n'est declare : ce
 *  qui n'est pas branche sur la vraie cloche ne compte pas. */
const DECLARATION_RE = /^\s*(?:export \s*)?(?:const|let|var|(?:async \s*)?function)\s+([A-Za-z_$][\w\$]*)\s*[=(]/;
export function glockenVon(zeilen) {
  const namen = new Set();
  for (let i = 0; i < zeilen.length; i++) {
    const m = DECLARATION_RE.exec(zeilen[i] || "");
    if (!m) continue;
    // LA FENÊTRE S'ARRÊTE À LA PROCHAINE DÉCLARATION (05.11.2026, SWEEP-IRRTUM) :
    // sans cette borne, `invalidiere();` posé juste avant la vraie cloche
    // `melde = (n) => notificationsRepository.sende(n)` héritait de SA preuve —
    // neuf portes « gruen » sur une ligne qui n'envoie rien.
    let fin = Math.min(i + 5, zeilen.length);
    for (let j = i + 1; j < fin; j++) if (DECLARATION_RE.test(zeilen[j] || "")) { fin = j; break; }
    const fenster = zeilen.slice(i, fin).join(" ");
    if (/notificationsRepository\s*\.\s*sende\s*\(/.test(fenster)) namen.add(m[1]);
  }
  if (!namen.size) return null;
  return new RegExp("\\b(?:" + [...namen].join("|") + ")\\s\*\\(");
}

/** Une signature : de la ligne donnee jusqu'a l'accolade ouvrante. */
function signaturAb(korpus, i) {
  let s = "";
  for (const z of korpus.slice(i, i + 6)) {
    s += " " + z.code;
    if (/\)\s*\{/.test(z.code)) break;
  }
  return s;
}

/** Les noms des paramètres d'une signature : ce que la porte REÇOIT. */
function parameterVon(eigen) {
  const s = signaturAb(eigen, 0);
  const klammer = s.indexOf("(");
  if (klammer < 0) return [];
  return (s.slice(klammer).match(/[A-Za-z_$][\w$]*/g) || []);
}

/** UNE FAÇADE PASSE-T-ELLE SA MAIN ? `async antragStellen(a) { return
 *  kv.antragStellen(a); }` ne cache pas son acteur : elle le transmet. Le
 *  contrat de la porte est alors celui de l'implémentation, et lire la
 *  signature de la façade seule ferait rougir GOOD ACTOR sur 122 portes qui
 *  reçoivent bel et bien leur acteur (mesuré le 17.09). On n'hérite QUE si
 *  l'appel porte un argument de la façade — ou un `...` qui les porte tous ;
 *  un appel à arguments fabriqués ne dit rien du contrat. */
function reichtDurch(fassade, ruft, params) {
  const zeile = fassade.split("\n").find((l) => ruft.test(l));
  if (!zeile) return false;
  const auf = zeile.search(ruft);
  const args = zeile.slice(auf).replace(/^[^(]*\(/, "");
  if (/^\s*\)/.test(args)) return false;                 // appel sans argument
  if (args.includes("...")) return true;
  return params.some((p) => p.length > 0 && new RegExp("\\b" + p + "\\b").test(args));
}

/** LA SIGNATURE DE LA PORTE : la sienne, et celles des implémentations
 *  qu'elle nourrit de ses propres arguments (voir `reichtDurch`). */
export function signaturVon(korpus) {
  let s = signaturAb(korpus, 0);
  for (let i = 1; i < korpus.length; i++) if (korpus[i].kopf) s += " " + signaturAb(korpus, i);
  return s;
}

// LE RECIT D'UN ACTE : la ligne de Verlauf, la cloche, le refus consigne.
const ERZAEHLUNG = /\b(?:logEreignis|spure|melde|sende|sendeAlle|zugriffVerweigert)\s*\(/;

/** LE CORPS SANS SON RECIT. Une ligne de Verlauf et une cloche citent
 *  volontiers un montant (`details: { betrag … }`) : c'est le RECIT d'un acte,
 *  pas l'acte. Rend le corps prive de ces appels, en suivant leurs
 *  parentheses — ce qui reste est ce que la porte FAIT. */
function ohneErzaehlung(korpus) {
  const raus = [];
  let tiefe = 0;
  for (const z of korpus) {
    const auf = (z.code.match(/[(]/g) || []).length;
    const zu = (z.code.match(/[)]/g) || []).length;
    if (tiefe > 0) { tiefe = Math.max(0, tiefe + auf - zu); continue; }
    if (ERZAEHLUNG.test(z.code)) { tiefe = Math.max(0, auf - zu); continue; }
    raus.push(z);
  }
  return raus;
}

/** Première ligne dont le CODE (commentaires et chaînes neutralisés)
 *  répond au motif. Rend { nr, beleg } ou null. */
function suche(korpus, motif, bis = korpus.length) {
  for (let i = 0; i < Math.min(bis, korpus.length); i++)
    if (motif.test(korpus[i].code))
      return { nr: korpus[i].nr, beleg: korpus[i].txt.trim().slice(0, 90) };
  return null;
}

/** Même chose sur la ligne BRUTE, pour ce qui vit dans une CHAÎNE (« Grund
 *  ist Pflicht ») : la mesure neutralise les chaînes, donc un message de
 *  refus y est invisible. On n'accepte que les lignes qui portent VRAIMENT
 *  du code — sinon un commentaire qui cite le message ferait une preuve. */
function sucheText(korpus, motif, bis = korpus.length) {
  for (let i = 0; i < Math.min(bis, korpus.length); i++)
    if (korpus[i].code.trim() && motif.test(korpus[i].txt))
      return { nr: korpus[i].nr, beleg: korpus[i].txt.trim().slice(0, 90) };
  return null;
}

const indexVon = (korpus, motif) => korpus.findIndex((z) => motif.test(z.code));

// ------------------------------------------------------------
//  LES MOTIFS, ÉCRITS UNE FOIS. Un rouge et un « sans objet » disent
//  toujours la même phrase ; la recopier cinq mille fois pèserait un demi
//  méga-octet DANS LE BUILD, pour rien. Le registre porte un code, et la
//  légende voyage une seule fois — l'écran la relit.
// ------------------------------------------------------------
//  Les motifs sont RENDUS À L'ÉCRAN : ils parlent donc allemand, comme tout
//  libellé de la maison (REZEPTE §4.7). Les commentaires, eux, restent en
//  français.
// ------------------------------------------------------------
//  22.11.2026 · n°607 (réécriture sur la prod de `refusAmZustand`, l4c-k12) —
//  INTERRUPTEUR DE L'OUTIL `gate-sweep:refus_am_zustand_1122`, AUS par défaut.
//  Allumé par `balayen(…, { refusAmZustand: true })` ou par la variable
//  d'environnement GATE_SWEEP_REFUS_AM_ZUSTAND_1122=an ("an" seul). AUS : la
//  mesure d'avant, cellule pour cellule, et l'empreinte KRITERIEN inchangée.
//  Fiche : docs/schalter/gate-sweep-refus-am-zustand-1122.md.
// ------------------------------------------------------------
export const REFUS_AM_ZUSTAND_SCHALTER = "gate-sweep:refus_am_zustand_1122";
const REFUS_AM_ZUSTAND_ENV = process.env.GATE_SWEEP_REFUS_AM_ZUSTAND_1122 === "an";
const SCHALTER_JETZT = { refusAmZustand: REFUS_AM_ZUSTAND_ENV };

export const GRUENDE = {
  L: "Nur Lesen: dieses Tor schreibt nichts in den Speicher",
  A1: "Kein Akteur und keine Rolle in der Signatur: das Tor weiß nicht, wer handelt",
  W1: "Keine Rechteprüfung vor dem Schreiben (weder darfSchreiben noch rolleFehler noch zugriffVerweigert)",
  W0: "Kaskade: dieses Tor wird von einem anderen Tor gerufen, das das Recht bereits geprüft hat — der Ruf ist geprüft, nicht behauptet",
  W2: "Systemtor oder benannte Kaskade (Migration, Standardwerte, Abgleich, Storno-Kaskade): sie folgt einer Entscheidung, die anderswo getroffen und dort geprüft wurde",
  W3: "Feststellung (@feststellung, im Export ohne Bereich erklärt): das Tor hält fest, was bereits geschehen ist (eine Ansicht wurde geöffnet, ein PDF heruntergeladen). Es entscheidet nichts, läutet nicht und schreibt seine Spur — eine Feststellung zu verweigern hieße, die Akte über das Geschehene schweigen zu lassen",
  W4: "Das Recht folgt einer TATSACHE des Dokuments (@recht-folgt-tatsache, im Export ohne Bereich erklärt): das Tor lehnt ab, solange die benannte Tatsache fehlt — wer handeln darf, bestimmt der Sachverhalt, kein Bereich der Matrix (Wortlaut 263 ⑥)",
  V1: "Keine Rechteprüfung vorhanden: es gibt nichts, was lebendig bleiben müsste (siehe WRONG ACTOR)",
  V2: "Das Recht wird ohne ein Argument dieses Aufrufs gelesen: ein im laufenden Betrieb entzogenes Recht bliebe unbemerkt",
  M0: "Dieses Modul IST die Monatssperre: es setzt sie, es fragt sie nicht ab",
  M1: "Das Tor schreibt ein Datum, einen Monat oder einen Betrag, ohne die Monatssperre abzufragen",
  M2: "Das Tor schreibt weder Datum noch Monat noch Betrag: ein geschlossener Monat friert hier nichts ein",
  M3: "Kaskade oder Systemtor: das Monatsschloss gehört dem Tor, das sie ruft — dort wird es gefragt, hier wäre es ein zweites Nein auf dieselbe Frage",
  G3: "Kaskade oder Systemtor: der Grund ist das Ereignis, das sie auslöst (Austritt, Storno, Abgleich) — er steht in dessen eigener Zeile, nicht hier",
  // 18.10.2026 · train 4 — CE CODE DIT SA PORTÉE, comme N0. Depuis que
  // l'exigence VISIBLE passe devant lui, G0 ne reste que là où le corps de la
  // porte n'en montre aucune. Mais « le corps » s'arrête au fichier : six
  // portes le portent alors que le geste sans motif EST refusé, parce que
  // l'exigence vit dans un validateur d'un AUTRE fichier
  // (`vorschlagEntscheidungFehler`, notation/logic.js:75 — un nom qui ne
  // contient pas « Grund », donc invisible à l'idiome) ou derrière une façade
  // d'une ligne qui délègue à `kv`. La carte des validateurs
  // (`gruendePrueferVon`) en rattrape beaucoup, pas ceux-là. Le code dit donc
  // ce qu'il a mesuré au lieu d'affirmer ce qu'il ignore, et le juge en tire
  // un non statué plutôt qu'une accusation.
  G0: "Das Tor macht nichts rückgängig: ein Grund ist nicht geschuldet — gemessen am Körper "
    + "des Tores in DIESER Datei; eine Prüfung aus einer anderen Datei ist von hier aus nicht sichtbar",
  G1: "Ein Grund wird entgegengenommen, aber nie verlangt: eine Löschung ohne Grund geht durch",
  G2: "Das Tor macht rückgängig oder löscht, ohne einen Grund zu verlangen",
  G5: "Der Grund wird AM BILDSCHIRM verlangt (Knopf tot, solange das Feld leer ist — im Tor nachgeprüft): das Tor schreibt ihn mit, schweigt aber nicht, wenn das Wort fehlt — sonst erführe der Betroffene die Entscheidung nie (n°237)",
  G6: "Es wird ARCHIVIERT, nicht zerstört (Doktrin Nr. 430, dieselbe, die ⑪ als R4 liest): das Stück bleibt lesbar, mit Datum und Hand markiert, und wird aus keiner Liste entfernt — es gibt keine Vernichtung zu begründen",
  G7: "Die EIGENE Lesemarke: das Tor nimmt nur die Lesequittung des Aufrufers selbst zurück (michId) — niemandem sonst wird etwas genommen, keine Entscheidung eines anderen wird rückgängig gemacht (Q8: eine Lesung ist kein Akt)",
  G8: "§11.1 — der ABSENDER zieht seine Glocke zurück, weil der Sachverhalt erledigt ist: die Glocke ist eine abgeleitete Nachricht, keine Fachdaten; den Grund trägt das Tor des Moduls, das den Sachverhalt entschieden hat, in seiner eigenen Zeile",
  G4: "Protokoll-Tor: es macht nichts rückgängig, es SCHREIBT NIEDER, dass der Bildschirm abgelehnt hat — und trägt den berechneten Grund in seine Verlauf-Zeile",
  S1: "Schreiben außerhalb des versionierten Speichers: keine Kollisionserkennung",
  S2: "Kein Schreiben über sSet gefunden: die Version des Schlüssels wird nicht mitgeführt",
  S3: "Das Tor schreibt nicht selbst: es lässt schreiben (Journal, Glocke, anderes Repository). Die Version führt das Tor, das wirklich schreibt",
  D1: "Zwischen dem erneuten Lesen des Zustands und dem Schreiben wird nichts abgelehnt: ein zweiter Klick spielt die Geste erneut",
  D3: "Das Tor behält keinen Zustand: seine EINZIGE Schreibung ist die Verlauf-Zeile, die eine Übergabe (einen Download) festhält — ein zweiter Klick ist eine zweite Übergabe, die ebenfalls ihre Zeile schuldet; ihn abzulehnen hieße, die Datei zu verweigern",
  D4: "Das Tor ersetzt einen GANZEN Schlüssel durch den übergebenen Wert (ohne Verschmelzung mit dem vorigen Zustand, ohne Anhäufung): ein zweiter Klick setzt denselben Wert an dieselbe Stelle — nichts verdoppelt sich, und es gibt keinen Vorzustand zu vergleichen",
  D5: "Ablösung: das Tor legt eine neue Fassung ab und ARCHIVIERT die vorige desselben Schlüssels (`status: archiviert`, `ersetztDurch`) — je Schlüssel bleibt genau eine aktuelle Fassung; ein zweiter Klick ist eine zweite reale Ausgabe (die Datei hat das Haus verlassen) und wird wahrheitsgemäß als solche festgehalten",
  D2: "Das Tor SETZT einen Wert (es häuft nichts an) und BENENNT den zweiten Klick, statt ihn zu verschlucken: es vergleicht mit dem Zustand davor und schreibt „unveraendert“ mit (Hausregel K1690 — benannt, nicht aus der Erzählung gestrichen)",
  I1: "Der Eintrag trägt keine Kennung: eine Wiederholung legt ein Duplikat an",
  I2: "Die Kennung wird beim Schreiben NEU erzeugt (uid(), randomUUID, Date.now()): ein zweiter Aufruf landet nie an derselben Stelle und legt ein Duplikat an",
  I0: "Das Tor schreibt den Schlüssel als Ganzes (Regel, Satz, Woche, ganze Karte): eine Wiederholung ersetzt, sie häuft nichts an",
  I3: "Das Tor hält den Speicher nicht selbst: was es anhäuft, ist eine örtliche Liste (ZIP-Inventar, Bericht), die mit dem Aufruf stirbt. Was geschrieben wird, schreibt eine andere Tür mit ihrer eigenen Wache — gemessen an ihrer eigenen Zeile (dieselbe Lehre wie S3)",
  P1: "Stummes Schreiben: keine Zeile im Verlauf (Regel Nr. 158)",
  P5: "Speicher-Primitiv der Datenschicht: jede Datei, die es ruft, schreibt ihren Akt selbst ins Verlauf (dieselbe Domäne — beim Plan: schicht_zugewiesen, schicht_entfernt, schicht_geaendert, woche_angelegt …). Eine Zeile pro Speichern (alle 400 ms beim Tippen) verdoppelte jede Geste und füllte das Journal mit Nicht-Ereignissen",
  P0: "Die Hausordnung nimmt dieses Tor ausdrücklich aus: es steht in der BEKANNT-Liste der Bank Nr. 158 (dort steht auch, warum — meist eine Lesequittung, die kein Akt ist)",
  P3: "Das Tor schreibt nichts in den Speicher: es LÄUTET nur (Glocken mit fester Kennung). Eine Glocke ist kein Akt fürs Verlauf — und eine Zeile bei jedem Bildschirm-Aufbau wäre genau das stumme Schreiben, das Regel Nr. 158 verbietet",
  P2: "Lesequittung: eine LESUNG geht nicht ins universelle Verlauf (Q8, von Proprietaire entschieden) — sie ist beim Leser datiert, und eine Zeile je geöffnetem Aushang machte das Journal unlesbar",
  N1: "Das Tor entscheidet und benachrichtigt niemanden",
  N6: "Das Tor lehnt einen MASCHINEN-VORSCHLAG ab: nichts wird zugeordnet, niemandes Stand ändert sich (bestaetigt: false) — es gibt keinen Leser, dem eine Nachricht geschuldet wäre (Bank S16 ⑧: „le refus d'un Vorschlag ne sonne PAS — rien n'a été attribué“); der Grund steht im Verlauf",
  N4: "Das Tor ANTWORTET auf eine Glocke: es zieht die zurück, die gefragt hat (§11.1 — der Absender zieht zurück), und stellt keine neue — wer gefragt wurde, liest die Antwort daran, dass die Frage verschwindet",
  // 18.10.2026 · train 4 — CE CODE DIT SA PORTÉE. Il se lisait « aucun avis ne
  // part », une affirmation sur le MONDE ; le balayage ne connaît que CE
  // MODULE (le corps de la porte et les motifs tirés des lignes du fichier,
  // `glockenVon`). Six portes le portaient alors qu'un avis part bel et bien,
  // par une cascade d'un autre module que la carte des liens connaît
  // (checkinBuchen, vorschlagVerwerfen, inventarFeld, inventarSpeichern,
  // aufschieben, durchfuehrungSetzen — chacune a son lien « cloche » vers
  // notifv2). Le balayage ne peut pas lire cette carte sans fermer une boucle
  // (liens.mjs importe balayen), donc il dit ce qu'il sait au lieu d'affirmer
  // ce qu'il ignore. Le juge en tire un NON STATUÉ, plus une accusation.
  N0: "Das Tor entscheidet nichts: kein Empfänger ist geschuldet — gemessen in DIESEM Modul; "
    + "eine Kaskade aus einem anderen Modul ist von hier aus nicht sichtbar",
  N3: "Das Tor schreibt einen ZUGRIFF ins Protokoll (DSGVO): sein Leser ist das Protokoll selbst — eine Glocke würde melden, dass jemand nachgesehen hat, und niemand hat darauf zu warten",
  N7: "Der LESER ist benannt und geprüft (@leser): die genannten Dateien rufen die Lesefunktion dieser Entscheidung auf — wer sie braucht, liest sie dort; eine Glocke wäre Lärm ohne benannten Empfänger",
  R0: "Dieses Tor IST ein Rückweg",
  R2: "Das Tor ersetzt einen Wert an einem bestehenden Eintrag: derselbe Griff setzt den vorigen zurück — ein Zwillingstor wäre dieselbe Zeile zweimal. (Wer etwas ANLEGT, schuldet dagegen ein Tor, das es zurücknimmt.)",
  R5: "Lesemarke: sie entscheidet nichts, sie hält fest, dass gelesen wurde. Nur wo die Lesung eine UNTERSCHRIFT ist (Aushang), gibt es einen Rückweg — und dort existiert er",
  R4: "Ein Archiv gibt nichts zurück (Doktrin Nr. 430: man archiviert, man zerstört nicht) — die abgelegte Kopie datiert einen Zustand, sie entscheidet nichts",
  R3: "Das Tor folgt einem Ereignis (Abgleich, Erinnerung, Migration, Prüfung) oder stellt einen Fakt fest, der das Haus verlassen hat (@feststellung: geöffnet, heruntergeladen, geteilt, exportiert, versendet): es schafft nichts, was zurückzunehmen wäre",
  R1: "Kein symmetrisches Tor in diesem Repository: was das Tor setzt, lässt sich nicht zurücknehmen",
};
/** Le vert du RÜCKWEG ne cite pas une ligne mais une PORTE : c'est la seule
 *  preuve qui ne vive pas dans un fichier. Le mot est allemand, il est rendu. */
export const RUECKWEG_WORT = "Symmetrisches Tor: ";

const gruen = (beleg, wo) => (wo
  ? { stand: "gruen", zeile: wo.nr, beleg: wo.beleg }
  : { stand: "gruen", beleg });
const rot = (code) => ({ stand: "rot", grund: code });
const ohne = (code) => ({ stand: "ohne", grund: code });

// ------------------------------------------------------------
//  LES ONZE CONTRÔLES — un critère LISIBLE dans la source pour chacun.
// ------------------------------------------------------------
export function kontrollenVon(tor) {
  const { korpus, signatur, schreibend, geschwister, name } = tor;
  const k = {};
  const nichtSchreibend = "L";

  // ① GOOD ACTOR — la porte SAIT qui agit. Trois façons de le savoir, et
  //    aucune n'est une devinette : elle le reçoit (signature), elle le lit
  //    à la session (`verlaufAkteur()`), ou elle l'inscrit dans son écrit
  //    (`zugewiesenVon: …`). Ce qu'elle reçoit du SUJET — `maId`,
  //    `mitarbeiterId` — ne compte toujours pas.
  // La garde de la porte (torWache) lit l'acteur de session À CHAQUE APPEL :
  // une porte qu'elle couvre sait qui agit, sans rien changer à sa signature.
  const akteurWo = tor.wache
    ? { nr: tor.wache.zeile, beleg: tor.wache.beleg }
    : (IDIOM.akteur.test(signatur)
      ? { nr: korpus[0].nr, beleg: korpus[0].txt.trim().slice(0, 90) }
      : (suche(korpus, IDIOM.sitzungsAkteur) || suche(korpus, IDIOM.akteurFeld)));
  k["GOOD ACTOR"] = !schreibend ? ohne(nichtSchreibend)
    : (akteurWo ? gruen("", akteurWo) : rot("A1"));

  // ② WRONG ACTOR — un refus de droit est écrit AVANT le magasin.
  const iSchreib = indexVon(korpus, IDIOM.sSet);
  const rechtAlt = tor.wache
    ? { nr: tor.wache.zeile, beleg: tor.wache.beleg }
    : (suche(korpus, IDIOM.recht, iSchreib >= 0 ? iSchreib : korpus.length)
      // …ET LE PREDICAT NOMME QUI LE DEMANDE (carte dressee sur les
      // definitions, 17.09.2026) : `darfBerichteLesen`, `darfAnlageEntfernen`,
      // toute la famille des serrures que la maison range dans `logic.js`.
      || (tor.rechtePruefer
        ? suche(korpus, tor.rechtePruefer, iSchreib >= 0 ? iSchreib : korpus.length)
        : null));
  // 01.10.2026 · Q-B1 ⑤ — DEUX FORMES DE GARDE APPRISES, CONSULTÉES EN DERNIER.
  // Elles ne parlent que là où le vocabulaire d'avant n'a vu ni droit ni
  // tolérance : un vert ou un « sans objet » d'hier ne change jamais de motif.
  //  · l'ALIAS de la garde du fichier (`const wache = torWache(…)`), même
  //    sous une condition — `korrekturAnfordern` ne garde que l'art MANAGER,
  //    les trois autres arts sont libres par conception ; la garde lue est
  //    écrite, son refus aussi ;
  //  · le droit qui suit la ZONE dans un AUTRE fichier : la porte appelle une
  //    fonction importée dont la définition juge par un prédicat `darfXxx`
  //    et refuse sur-le-champ (`darfZoneUnterschreiben` pour `unterschreiben`).
  const bisSchreib = iSchreib >= 0 ? iSchreib : korpus.length;
  let rechtNeu = null;
  let rechtLebtImmer = false;
  if (schreibend && !rechtAlt && !tor.duldung) {
    rechtNeu = tor.wacheAlias ? rechtMitRefus(korpus, tor.wacheAlias, bisSchreib, false) : null;
    if (rechtNeu) rechtLebtImmer = true;   // une garde torWache relit la session à chaque appel
    else if (tor.fremdRecht) rechtNeu = rechtMitRefus(korpus, tor.fremdRecht, bisSchreib, true);
  }
  const rechtWo = rechtAlt || rechtNeu;
  // LES DEUX TOLÉRANCES DÉCLARÉES (Q-B1 ③ et Wortlaut 263 ⑥), chacune
  // vérifiée, et seulement pour une porte que l'export déclare SANS domaine.
  const spurFrueh = suche(korpus, IDIOM.spur);
  const glockeImKorpus = korpus.some((z) => IDIOM.meldung.test(z.code)
    || (tor.glocken ? tor.glocken.test(z.code) : false));
  const feststellt = !!tor.feststellung && !IDIOM.entscheidet.test(name) && !!spurFrueh;
  const feststellungFrei = feststellt && !!tor.ohneDomaene
    && !IDIOM.rueckweg.test(name) && !glockeImKorpus;
  const tatsacheWo = tor.tatsache && tor.ohneDomaene ? (() => {
    const fehlt = new RegExp("!\\s*[A-Za-z_$][\\w$.]*\\b" + tor.tatsache.replace(/[$]/g, BS + "$") + "\\b");
    // Tout le corps : le refus peut vivre dans l'aide locale que la façade
    // appelle AVANT d'écrire (`rueckmeldungVorbereiten`), et dont elle rend
    // le refus tel quel.
    return suche(korpus, { test: (c) => fehlt.test(c) && /\bif\s*\(/.test(c) && /\b(?:return|throw)\b/.test(c) });
  })() : null;
  k["WRONG ACTOR"] = !schreibend ? ohne(nichtSchreibend)
    : (rechtWo ? gruen("", rechtWo) : (tor.duldung ? ohne(tor.duldung)
      : (feststellungFrei ? ohne("W3") : (tatsacheWo ? ohne("W4") : rot("W1")))));

  // ③ LIVE RIGHT REMOVED — le droit est RELU à chaque appel : le contrôle
  //    s'appuie sur un argument de CET appel, jamais sur une valeur gardée
  //    au chargement du module.
  if (!schreibend) k["LIVE RIGHT REMOVED"] = ohne(nichtSchreibend);
  // La garde de la porte relit la session et la matrice à CHAQUE appel : un
  // droit retiré en cours de session est vu au geste suivant, par construction.
  else if (tor.wache) k["LIVE RIGHT REMOVED"] = gruen("", { nr: tor.wache.zeile, beleg: tor.wache.beleg });
  else if (!rechtWo) k["LIVE RIGHT REMOVED"] = ohne("V1");
  else {
    const argumente = (signatur.match(/[A-Za-z_$][\w$]*/g) || []);
    const zeileDesRechts = korpus.find((z) => z.nr === rechtWo.nr);
    const lebt = argumente.some((a) => a.length > 2 && new RegExp("\\b" + a + "\\b").test(zeileDesRechts.code))
      || /\bawait\b/.test(zeileDesRechts.code)
      // L'ALIAS DE LA GARDE (Q-B1 ⑤) : c'est un `torWache`, qui relit la
      // session et la matrice à chaque appel, exactement comme celle de l'export.
      || rechtLebtImmer
      // L'ACCESSEUR VIVANT DE LA MAISON (23.09.2026) : `schreibRechteAktuell()`
      // relit la matrice du jour — surcharges des Stammdaten comprises — à
      // chaque appel. Un droit retiré en cours de session tombe au geste suivant.
      || /\bschreibRechteAktuell\s*\(/.test(zeileDesRechts.code);
    k["LIVE RIGHT REMOVED"] = lebt ? gruen("", rechtWo) : rot("V2");
  }

  // UNE PORTE N'EST « TOLÉRÉE » QUE SI ② A VRAIMENT SERVI SA TOLÉRANCE. Une
  // porte hors garde de domaine qui tient SA PROPRE garde (le plan et sa
  // colonne LN) n'est pas une cascade : elle doit son verrou et son motif
  // comme n'importe quelle autre.
  const geduldet = k["WRONG ACTOR"].stand === "ohne"
    && ["W0", "W2"].includes(k["WRONG ACTOR"].grund);

  // ④ CLOSED MONTH — le verrou du mois de paie clos, là où un mois clos
  //    gèle vraiment quelque chose (une date, un mois, un montant).
  // Le verrou, LA OU IL EST : dans le corps de la porte, ou dans une fonction
  // d'appui qu'elle appelle et dont le corps le consulte (carte dressee sur
  // les definitions, `monatsPrueferVon` — voir son en-tete : factoriser le
  // calcul du mois faisait disparaitre quatre portes de la surveillance).
  const monatWo = suche(korpus, IDIOM.monat)
    || (tor.monatsPruefer ? suche(korpus, tor.monatsPruefer) : null);
  // CE QU'UN MOIS DE PAIE CLOS GÈLE, C'EST DE L'ARGENT ET DES HEURES. Le
  // premier jeu ajoutait « une date, un mois » dès que le module connaissait
  // le verrou : il demandait alors le verrou du mois de paie à une SCHULUNG
  // (un thème et deux dates), à une pièce de documentation, à un rapport de
  // coordination — trois métiers qu'aucune clôture n'a jamais gelés. Ce qui
  // porte une DATE sans porter d'argent se lit ailleurs que dans la paie ; et
  // là où un module gèle quand même ses dates (la Fahrgemeinschaft, dont les
  // trajets nourrissent les coûts), il le fait par sa propre porte — et le
  // contrôle la voit.
  // 17.09.2026 — ET L'ARGENT QU'ELLE POSE, PAS CELUI QU'ELLE CITE. Le refus
  // de TUV (`tuevAbweisen`) n'ecrit qu'un proces-verbal : sa ligne de journal
  // nomme le montant refuse, et le controle lui reclamait le verrou de la
  // paie. Un mois clos gele ce qu'on y POSE.
  const tat = ohneErzaehlung(korpus);
  const geld = tat.some((z) => IDIOM.monatsGeld.test(z.code));
  // …ET ADRESSEE A UN MOIS. Un tarif porte sur la fiche d'un logement ou le
  // loyer inscrit dans un bail sont des PRIX ; la paie d'un mois clos ne les
  // relit pas. Ce qu'elle relit porte un `monat`, ou une date dont la porte
  // tire un mois.
  // L'adresse se lit sur TOUT le corps, journal compris : une porte qui ne
  // renomme pas le mois de la somme qu'elle deplace (`erfassen` ajoute un
  // acompte a une Zahlung deja datee) l'ecrit tout de meme dans sa ligne de
  // Verlauf (`details: { monat: z.monat }`) — la maison dit elle-meme quel
  // mois ce geste touche. Seul l'ARGENT se lit hors du recit : citer un
  // montant n'est pas le poser, mais nommer le mois qu'on touche est vrai
  // des deux cotes.
  const adresse = korpus.some((z) => IDIOM.monatsAdresse.test(z.code));
  const stoff = geld && adresse;
  // Le module `abschluss` EST le verrou : lui demander de se consulter
  // lui-même n'a pas de sens (c'est lui qui ferme et qui rouvre).
  // ------------------------------------------------------------
  //  18.10.2026 · train 4 — M0 SE DONNE AU MÉTIER DE LA PORTE, PAS AU NOM DE
  //  SON MODULE.
  //
  //  La règle d'en dessous dit « le module abschluss EST le verrou ». C'est
  //  vrai, et c'est trop étroit : le Büro a SON propre verrou de mois, dans le
  //  module lohn. `bueroRepository.monatOeffnen` (lohn/buero.js:834) porte
  //  `if (!monatGeschlossen(vorher)) throw … "Büro-Monat … ist nicht
  //  geschlossen"` — un verrou INVERSÉ : elle refuse quand le mois n'est PAS
  //  clos, parce que son métier est de le rouvrir. Lui demander de refuser
  //  d'écrire dans un mois clos, c'est lui demander de ne jamais travailler ;
  //  le banc l'accusait pour ça.
  //
  //  Le discriminant est la NÉGATION, lue dans le relevé du verrou, et il est
  //  dérivé du contenu — pas une liste de noms, qui serait l'ancrage même
  //  qu'on passe la campagne à retirer. Mesuré avant d'écrire : sur les 173
  //  cellules CLOSED MONTH vertes, UNE SEULE porte cette forme aujourd'hui.
  //  La règle ne repeint donc qu'une cellule ; son mérite est de nommer juste,
  //  et de valoir pour la prochaine sans qu'on y pense.
  // ------------------------------------------------------------
  //  PAS ENCORE POSÉ, ET POURQUOI. Cette correction retire UN vert
  //  (`bueroRepository.monatOeffnen`), et la garde des pertes la refuse : sous
  //  une empreinte de critères inchangée, aucune perte ne passe et aucune
  //  déclaration ne l'explique — « une déclaration laissée là ne doit pas
  //  devenir un passe-droit permanent ». La maison a bien un chemin pour un
  //  changement de règle assumé (l'empreinte KRITERIEN, puis le mot dans
  //  REGEL_GEAENDERT), mais toucher l'empreinte pour faire passer une perte
  //  est un geste qui se fait de jour, seul, et mesuré pour lui-même. Il ne
  //  voyage pas avec deux corrections qui, elles, ne perdent rien.
  k["CLOSED MONTH"] = !schreibend ? ohne(nichtSchreibend)
    : (tor.modul === "abschluss" ? ohne("M0")
      : (monatWo ? gruen("", monatWo)
        : (geduldet ? ohne("M3") : (stoff ? rot("M1") : ohne("M2")))));

  // ⑤ MISSING REASON — un motif est exigé quand la porte EFFACE ou ANNULE.
  const defait = IDIOM.machtRueckgaengig.test(name);
  const grundWo = suche(korpus, IDIOM.grundPflicht) || sucheText(korpus, IDIOM.grundText)
    // …ET LE VALIDATEUR NOMME QUI L'EXIGE A SA PLACE (carte dressee sur les
    // definitions, 17.09.2026) : `bewertungKorrekturFehler`, `antragFehler`,
    // toute la famille des regles que la maison range dans `logic.js`.
    || (tor.gruendePruefer ? suche(korpus, tor.gruendePruefer) : null);
  // LA PORTE QUI DRESSE UN PROCES-VERBAL. `tuevAbweisen` ne defait rien : hors
  // de sa ligne de Verlauf et de sa cloche, elle n'ecrit nulle part (`tat` est
  // sans marque d'ecriture) — et elle inscrit la cause qu'elle CALCULE
  // (`grund: tuevAnfrageSperrText(sperre)`). Lui demander un motif SAISI
  // serait demander a un homme d'expliquer une regle de la maison. Etroit :
  // qu'une seule ligne pose quoi que ce soit au magasin, et le rouge revient.
  // LE MOT EXIGE A L'ECRAN — et la porte l'ECRIT quand il vient. Les deux
  // ensemble : une porte qui jetterait le mot recu ne serait pas tolerable
  // sous pretexte que l'ecran le demande.
  const amSchirm = !!tor.grundAmSchirm
    && korpus.some((z) => /\b(?:clean|sauber|String)\s*\(\s*[a-zA-Z]*[Gg]rund\b/.test(z.code));
  // ON ARCHIVE, ON NE DETRUIT PAS (doctrine n°430). La porte pose la marque
  // d'archive, et elle n'ote aucune piece d'une liste : rien n'est detruit.
  // La marque POSEE, pas la question LUE : `archiviert: konvArchiviert(id)`
  // est un droit que la porte consulte (le chat d'une conversation rangee),
  // pas une piece qu'elle range. Seul le `true` litteral compte.
  const archiviert = tat.some((z) => /\barchiviert\s*:\s*true\b/.test(z.code))
    && !tat.some((z) => /\.filter\s*\(|\.splice\s*\(|\bdelete\s+[A-Za-z_\$]/.test(z.code));
  // SA PROPRE MARQUE DE LECTURE. La porte ne touche que des marques de
  // lecture, et seulement celles de l'appelant : personne d'autre n'y perd.
  const eigeneLesung = /(lesung|gelesen|lesemark)/i.test(name)
    && tat.some((z) => /\b(?:michId|leserId)\b/.test(z.code))
    && tat.some((z) => /\bgelesen(?:Von|Am|Durch)?\b/.test(z.code))
    && !tat.some((z) => /\b(?:unterschrift|bestaetigt|signatur)/i.test(z.code));
  // §11.1 — LA CLOCHE RETIREE PAR SON EMETTEUR. Le module des cloches, et le
  // seul geste de retrait : aucune donnee de metier ne part.
  const glockeZurueckgezogen = tor.modul === "notifications" && /zurueckzieh/i.test(name);
  const nurProtokoll = !tat.some((z) => IDIOM.schreibMarke.test(z.code))
    && korpus.some((z) => /\bgrund\s*:\s*(?!null)[A-Za-z_$(]/.test(z.code));
  // ------------------------------------------------------------
  //  18.10.2026 · train 4 — CE QUE LA PORTE EXIGE VISIBLEMENT PASSE DEVANT CE
  //  QU'ON SUPPOSE QU'ELLE DOIT EXIGER.
  //
  //  G0 n'est pas une détection, c'est une PORTÉE : « cette porte ne défait
  //  rien, donc aucun motif ne lui est dû ». La prémisse est plus étroite que
  //  la maison : changer un Aushang, déplacer une photo, corriger un check-in
  //  demandent un motif sans rien défaire. Posé avant `grundWo`, G0 coupait
  //  donc la parole à une exigence ÉCRITE QUATRE LIGNES PLUS BAS dans le corps
  //  de la porte.
  //
  //  MESURÉ : `anschlaegeRepository.aendern` (anschlaege/repository.js:211)
  //  porte `if (!clean(grund)) throw new Error("Ohne Begründung ist keine
  //  Änderung möglich")` à la ligne 215 — dans son propre corps — et le
  //  registre disait pourtant « G0 : la porte ne demande aucun motif ». Le
  //  banc la contredisait sur 48 cellules, en jouant le geste sans motif et en
  //  recevant le refus.
  //
  //  LA RÈGLE DEVIENT : si la porte DEMANDE un motif, le contrôle s'applique
  //  et se juge, qu'elle défasse ou non. G0 garde sa place pour celles qui
  //  n'en demandent pas. C'est la même correction que celle du chemin de
  //  retour le même jour : un fait lu dans le code passe devant une
  //  supposition sur le rôle de la porte.
  // ------------------------------------------------------------
  k["MISSING REASON"] = !schreibend ? ohne(nichtSchreibend)
    : (grundWo ? gruen("", grundWo)
      : (!defait ? ohne("G0")
        : (geduldet ? ohne("G3")
          : (nurProtokoll ? ohne("G4")
            : (amSchirm ? ohne("G5")
              : (archiviert ? ohne("G6")
                : (eigeneLesung ? ohne("G7")
                  : (glockeZurueckgezogen ? ohne("G8")
                    : rot(IDIOM.grundFeld.test(signatur) ? "G1" : "G2")))))))));

  // ⑥ STALE VERSION/CAS — l'écriture passe par sSet, qui porte la version
  //    (lib/storage.js : `versionen`, KOLLISION_MELDUNG, dix reprises).
  const sSetWo = suche(korpus, IDIOM.sSet);
  const fremdWo = suche(korpus, IDIOM.fremdeSchreibung);
  const fremdeKraft = suche(korpus, IDIOM.fremdeSchreibkraft);
  // 10.10.2026 · Wortlaut 532 : LA COMPARAISON-ÉCHANGE D'UNE TABLE. Quand la
  // table fait foi, l'écriture ne passe plus par sSet ; sa garde de version
  // est l'update filtré sur la valeur lue, et le REFUS quand la ligne a bougé.
  // On lit le geste du refus (la phrase de collision de la maison, JETÉE),
  // pas un nom d'aide : sans ce `throw`, une table écrite reste S1.
  const tabellenCasWo = fremdWo ? suche(korpus, IDIOM.tabellenCas) : null;
  k["STALE VERSION/CAS"] = !schreibend ? ohne(nichtSchreibend)
    : (sSetWo ? gruen("", sSetWo)
      : (tabellenCasWo ? gruen("", tabellenCasWo)
        : (fremdWo ? rot("S1") : (fremdeKraft ? ohne("S3") : rot("S2")))));

  // LA PILE (⑧, calculee ici parce que ⑦ s'en sert aussi).
  // Un ensemble LU (`[...weg][0]`, `[...weg].slice(…)`, `[...new Set(x)]`)
  // n'ajoute rien a une liste : on l'ote de la ligne avant de chercher la pile.
  const ohneLesung = (c) => c
    .replace(/\[\s*\.\.\.new\s+Set\b[^\]]*\]/g, "")
    .replace(/\[\s*\.\.\.[A-Za-z_$][\w$]*\s*\]\s*(?=[\[.])/g, "")
    // …et le meme ensemble LU quand il est ecrit defensivement :
    // `[...(x || [])][0]`. Sans cette ligne, `anhaengenGeklammert` (ci-dessous)
    // prendrait une LECTURE pour un empilement — le faux rouge symetrique du
    // faux `ohne` qu'il vient corriger.
    // (les parenthesees s imbriquent — `[...((s && s.items) || [])][0]` —
    //  donc on compte les parentheses au lieu d interdire les crochets.)
    .replace(/\[\s*\.\.\.\s*\((?:[^()]|\([^()]*\))*\)\s*\]\s*(?=[\[.])/g, "");
  // …et elle se cherche dans CE QUI ECRIT LE MAGASIN : la facade (segment 0,
  // ou la porte fabrique ce qu'elle remet) et les segments qui appellent
  // `sSet`. Un helper qui ne tient que son journal d'erreurs local
  // (`localStorage`, borne) n'y entre pas. Sans aucun `sSet`, tout compte.
  const schreibSegmente = new Set(korpus.filter((z) => IDIOM.sSet.test(z.code)).map((z) => z.seg || 0));
  const zaehltFuerStapel = (z) => !schreibSegmente.size || (z.seg || 0) === 0 || schreibSegmente.has(z.seg || 0);
  // UN EMPILEMENT CACHE DERRIERE UNE PARENTHESE (16.10, en cherchant le
  // constat de L11). `anhaengen` demande une LETTRE apres les trois points :
  // `[...((store && store.items) || []), a]` ne mord donc pas, et l'idiome
  // defensif `[...(x || [])]` rend l'empilement INVISIBLE. Quand `haeuftAn`
  // est faux, ⑧ ne peut plus rendre que `ohne` I0 — « eine Wiederholung
  // ersetzt, sie häuft nichts an » — et le registre DECLARE remplacante une
  // porte que le banc de la maison mesure empilante
  // (`didem-19-anschlag-deux-annonces:45` : « sans clef, 2 annonce(s) pour un
  // clic »). Deux cellules etaient dans ce cas : `anschlaegeRepository.erstellen`
  // et `kanalRepository.senden`, toutes deux `ohne` I0, toutes deux empilantes.
  //
  // POURQUOI SEUL ⑧ LE VOIT, ET PAS ⑪. Mesure faite avant d'elargir : porter
  // la meme lecture dans `haeuftAnGanz` fait bouger 25 cellules, dont DIX-SEPT
  // qui passent de `ohne` R2 a VERT — et ces verts sont faux, parce que
  // l'appariement de ⑪ (racine du nom + un champ ecrit en commun) rend alors
  // des soeurs qui ne defont rien : `erstellen` appariee a
  // `lesungZuruecknehmen` (qui defait une QUITTANCE DE LECTURE, pas l'annonce),
  // `fahrzeugAnfrageStellen` appariee a `fahrzeugDokumentLoeschen`. Dix-sept
  // faux verts pour deux faux `ohne` : c'est le meme calcul qui a fait rejeter
  // l'elargissement du motif d'idempotence aux noms en `...Id`. Le fichier
  // tient DEJA les deux lectures separees a dessein (voir `haeuftAnGanz`
  // ci-dessous) ; l'appariement de ⑪ est nomme dans le rapport, pas touche.
  // ============================================================
  //  17.10.2026 · TRAIN 4 — LE TABLEAU-RAPPORT LOCAL NE COMPTE PAS POUR LA
  //  PILE. Quatre portes (demo.globalDemoAktivieren : `kopien` ; chat.
  //  bloeckeVerschieben : `moves` ; statistik.zuordnungenZuruecksetzen :
  //  `zurueck`/`gesperrt`/`offen` ; unterkunft.mitarbeiterEntfernt : `offen`)
  //  poussent dans un tableau ne PLUS declare `const x = []` qui meurt avec
  //  l appel : il nourrit le retour et la ligne de journal, jamais le
  //  magasin. Un nom qui apparait dans une ECRITURE de magasin (l instruction
  //  jointe jusqu a son point-virgule, huit lignes au plus) reste une pile :
  //  devant le doute, une garde accuse — une liste fraiche POSEE au magasin
  //  garde son rouge, le temoin du banc le tient.
  // ============================================================
  //  `dualSchreiben()` n y figure PAS : malgre son nom, c est un PREDICAT
  //  (storage.js:1610 — il lit le drapeau v2:write_to et ne touche rien).
  //  Le laisser ici prenait la garde de mode de statistik pour une ecriture.
  const eigenesSchreiben = /\bsSet\s*\(|\.setItem\s*\(|\.rpc\s*\(|\.from\s*\([^)]*\)\s*\.\s*(?:insert|update|upsert|delete)|\bschreibungVormerken\s*\(|\bschreiben\s*\(/;
  const lokaleBerichte = (() => {
    const namen = new Set();
    for (const z of korpus)
      for (const m of (z.code || "").matchAll(/\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*\[\s*\]/g))
        namen.add(m[1]);
    if (!namen.size) return namen;
    for (let i = 0; i < korpus.length && namen.size; i++) {
      const c = korpus[i].code || "";
      if (!eigenesSchreiben.test(c)) continue;
      let satz = c; let j = i;
      while (!/;/.test(satz) && j - i < 8 && j + 1 < korpus.length) { j++; satz += "\n" + (korpus[j].code || ""); }
      // seule la CHARGE de l ecriture disqualifie — pas sa garde d a cote :
      // `if (zurueck.length) await sSet(KEY, { ...S, zuordnungen });` cite le
      // rapport pour DECIDER d ecrire, il ne l ecrit pas (statistik).
      const ladung = satz.slice(satz.search(eigenesSchreiben));
      for (const n of [...namen])
        if (new RegExp("\\b" + n.replace(/\$/g, "\\$") + "\\b").test(ladung)) namen.delete(n);
    }
    return namen;
  })();
  const ohneBericht = (c) => {
    let r = c;
    for (const n of lokaleBerichte)
      r = r.replace(new RegExp("\\b" + n.replace(/\$/g, "\\$") + "\\s*\\.\\s*(?:push|concat)\\s*\\(", "g"), "__bericht(");
    return r;
  };
  const stapelZeile = (z) => zaehltFuerStapel(z)
    && (IDIOM.anhaengen.test(ohneLesung(ohneBericht(z.code)))
      || IDIOM.anhaengenGeklammert.test(ohneLesung(ohneBericht(z.code))));
  const haeuftAn = korpus.some(stapelZeile);
  // …et la pile BRUTE, sans le decompte des rapports : elle sert au seul
  // verdict I3 (une porte sans ecriture propre dont les pousses sont locales).
  const haeuftAnRoh = korpus.some((z) => zaehltFuerStapel(z)
    && (IDIOM.anhaengen.test(ohneLesung(z.code)) || IDIOM.anhaengenGeklammert.test(ohneLesung(z.code))));
  // ⑪ garde sa lecture d'avant, sur TOUT le corps : sa question (« ce qui est
  // AJOUTE doit pouvoir se reprendre ») n'est pas celle de l'idempotence, et
  // la precision de ⑧ ne doit pas y changer un verdict.
  const haeuftAnGanz = korpus.some((z) => IDIOM.anhaengen.test(ohneLesung(z.code)));
  // T44 · K3 (17.11.2026, M6.DIAG) — L'ANGLE MORT T50 DE ⑪. `haeuftAnGanz` exige une lettre apres `...` :
  // `[...(x || []), neu]` EMPILE sans etre vu, et ⑪ disait « ohne R2 » (elle remplace). Mesure au gel
  // (docs/t50/mesure.mjs) : 16 portes ; 15 ont une soeur au nom, dont 7 fausses (T50-38) — les passer
  // VERT cacherait des defauts. Donc : la porte qui n'empile QUE entre parentheses est vue ; SANS soeur
  // elle est R1 (chatSenden, vrai rouge depuis juillet) ; AVEC soeur elle GARDE « ohne R2 » jusqu'au
  // resserrage de l'appariement (T50-38 « Conseil pour la fonte »). Banc : src/__tests__/t44-k3/.
  const nurGeklammert = !haeuftAnGanz && korpus.some((z) => IDIOM.anhaengenGeklammert.test(ohneLesung(z.code)));
  // LE REMPLACEMENT D'UNE CLE ENTIERE PAR LA VALEUR RECUE (⑦, D4).
  const eigeneParameter = parameterVon(korpus).filter((p) => p.length > 1 && !/^(async|await|function)$/.test(p));
  const schreibZeilen = korpus.filter((z) => /\b(?:sSet|schreibungVormerken)\s*\(/.test(z.code));
  const ganzerWert = schreibZeilen.length > 0 && !haeuftAn && schreibZeilen.every((z) => {
    const m = /\b(?:sSet|schreibungVormerken)\s*\([^,]*,(.*)$/.exec(z.code);
    if (!m || /\.\.\./.test(m[1])) return false;               // pas de fusion avec l'etat d'avant
    return eigeneParameter.some((p) => new RegExp("\\b" + p + "\\b").test(m[1]));
  });

  // ⑦ DOUBLE CLICK — le deuxième clic trouve l'état déjà posé. Le refus
  //    compté est celui qui vient APRÈS la relecture de l'état et AVANT
  //    l'écriture : un refus de DROIT, posé avant la lecture, ne dit rien
  //    d'un second clic du même homme.
  // LE REFUS SE CHERCHE DANS LE MORCEAU QUI ÉCRIT. Une façade délègue :
  // sa relecture et son écriture ne sont pas les mêmes lignes que celles de
  // l'implémentation, et les mesurer ensemble faisait disparaître 56 refus
  // parfaitement placés (mesuré le 17.09).
  // 01.10.2026 · clause 301 ④ — LE LECTEUR LOCAL, RECONNU PAR SA DÉFINITION.
  // `dokumentAblage` relit son magasin par `await lies()`, un helper du
  // fichier dont le corps est `await sGet(DOKUMENTE_KEY, [])`. Le vocabulaire
  // ci-dessus ne connaît que `sGet`, `kv.`, `_roh.`… : la relecture passait
  // inaperçue, et `schon_angenommen`, refus de second clic posé exactement où
  // il faut, ressortait en D1. Aucun nom n'est écrit ici : un helper du corpus
  // compte comme lecteur si SA définition relit l'état (le même motif) et
  // n'écrit rien (aucune marque d'écriture) — la définition est la preuve.
  const lokaleLeser = [];
  for (const seg of new Set(korpus.map((z) => z.seg || 0))) {
    if (!seg) continue;
    const stueck = korpus.filter((z) => (z.seg || 0) === seg);
    const kopf = /^\s*(?:export\s+)?(?:const|let|var|(?:async\s+)?function)\s+([A-Za-z_$][\w$]*)/
      .exec(stueck[0].code);
    // 16.10.2026 · BUGS-947 (L09, meme passe) — UN VERROU N'EST PAS UNE
    // RELECTURE, ET CETTE REGLE N'EST PAS POSEE ICI. En elargissant le corpus
    // (voir `korpusVon`), les fonctions d'appui qui portent le verrou du mois
    // y entrent toutes : elles LISENT un etat et n'ecrivent rien, donc elles
    // passent pour des lecteurs locaux. L'appel du verrou devient le debut de
    // la fenetre, et le refus du MOIS CLOS juste dessous passe pour une garde
    // de SECOND CLIC — l'erreur exacte que la note ci-dessus a mesuree le
    // 01.10. Deux portes la portent, et les DEUX sont au rapport comme FAUX
    // VERTS : `durchfuehrungRepository.setzen` ⑦ (:248, le refus du mois) et
    // `zeitbefundRepository.abrechnungSetzen` ⑦ (:686, idem) — la seconde est
    // fausse DEJA DANS LA BASE, sans rien de ce lot.
    //
    // LE REMEDE EST ECRIT ET MESURE, PAS POSE : ecarter d'ici les noms de la
    // carte `monatsPrueferVon` (dressee sur les definitions) retire les deux
    // faux verts — et fait passer `abrechnungSetzen` ⑦ a `rot` D1, verdict
    // que j'ai relu et qui est JUSTE (la porte EMPILE un `korrekturen` avec
    // une identite fabriquee a l'ecriture, et ne compare rien entre sa
    // relecture et son ecriture). Publier ce rouge change la regle d'un
    // controle et accuse un module d'un autre lot : cela demande son propre
    // mot declare dans `REGEL_GEAENDERT`, pas l'excuse de `zweiterKlickZustand`
    // qui decrit autre chose. C'est un lot a soi — voir RAPPORT-L15.
    if (kopf && stueck.some((z) => IDIOM.liestZustand.test(z.code))
      && !stueck.some((z) => IDIOM.schreibMarke.test(z.code))) lokaleLeser.push(kopf[1]);
  }
  const lokalerLeser = lokaleLeser.length
    ? new RegExp("\\bawait\\s+(?:" + lokaleLeser.map((n) => n.replace(/[$]/g, BS + "$")).join("|") + ")\\s*\\(")
    : null;
  // LE LECTEUR LOCAL N'EST CONSULTÉ QU'EN SECOND. Essayé d'emblée, il avançait
  // la fenêtre de recherche dans seize portes déjà vertes, qui citaient alors
  // un verrou de mois ou un refus de droit au lieu de leur vrai refus de
  // second clic (mesuré contre le balayage d'avant, 01.10). Le vocabulaire de
  // la maison juge donc d'abord, seul et inchangé ; le lecteur local ne parle
  // que là où il n'a vu aucune relecture suivie d'un refus.
  const strengLiest = (c) => IDIOM.liestZustand.test(c);
  const mitLokalem = (c) => IDIOM.liestZustand.test(c) || lokalerLeser.test(c);
  let iRefus = refusNachRelektuere(strengLiest);
  if (iRefus < 0 && lokalerLeser) iRefus = refusNachRelektuere(mitLokalem);
  function refusNachRelektuere(liestZustand) {
  let iRefus = -1;
  for (const seg of [...new Set(korpus.map((z) => z.seg || 0))]) {
    const von = korpus.findIndex((z) => (z.seg || 0) === seg);
    const bis = korpus.findLastIndex((z) => (z.seg || 0) === seg);
    let lies = -1, schreib = -1;
    for (let i = von; i <= bis; i++) {
      if (lies < 0 && liestZustand(korpus[i].code)) lies = i;
      if (schreib < 0 && IDIOM.sSet.test(korpus[i].code)) schreib = i;
    }
    if (lies < 0 || (schreib >= 0 && schreib < lies)) continue;
    // ============================================================
    //  16.10.2026 · BUGS-947 · L15 — MESURE FAITE, REGLE NON ECRITE.
    //
    //  `bueroRepository.eintragen` (buero.js:208) est VERTE ici en citant
    //  `if (sperre) throw new Error(sperre)` (:222). `sperre` vient de
    //  `lohnRepository.freigabeSperre` : c'est le verrou de la paie liberee,
    //  qui rend la MEME chose au premier et au second clic et ne dit donc rien
    //  d'un rejeu. Pendant ce temps le banc du doublon (banc-doublon, D-IDEM
    //  ⑬) mesure que deux saisies de la matinee posent DEUX lignes et huit
    //  heures payables. La vraie garde de cette porte vit trente lignes plus
    //  bas (`if (gleicherRuf) return gleicherRuf`, :251) : le vert est pose au
    //  bon endroit par accident, avec une preuve FAUSSE — et une preuve fausse
    //  qui se verifie ligne par ligne est la pire sorte.
    //
    //  TROIS REGLES ESSAYEES, TROIS REGLES REJETEES SUR MESURE. (a) « le refus
    //  doit interroger un nom qui vient de la relecture arrivant a l'ecriture »
    //  : 41 verts DOUBLE CLICK perdus, dont des gardes bien reelles
    //  (`if (schonAbgelehnt) return`, `if (gleicherRuf) return`). (b) « la
    //  fenetre commence a cette relecture-la » : perd
    //  `notificationsRepository.markAlleGelesen`, dont le `if (!offen.length)
    //  return` (:465) est la garde que la maison a posee le 23.09 POUR ce
    //  controle — son ecriture relit `raw` plus bas, dans la file. (c) « une
    //  relecture d'un AUTRE magasin ne commence pas la fenetre » : perd
    //  `dokumentationRepository.senden`, dont la garde (`if (schon) return`,
    //  :1213) interroge justement le magasin des cloches pour savoir si CET
    //  envoi est deja parti.
    //
    //  Ce qui separe `sperre` de `schon`, c'est que l'un demande un VERROU et
    //  l'autre demande « ce que je vais ecrire est-il deja la ». Mesurer cette
    //  difference demande de savoir que la valeur comparee est la clef que la
    //  porte ecrit — on ne sait pas le faire ici sans refaire du neuf a chaque
    //  porte. Une regle qui punit le bon geste ne vaut pas mieux qu'une regle
    //  qui le rate : rien n'est donc change, la mesure est au rapport
    //  (RAPPORT-L15, JOSAN-V2-004 bis) et le faux vert y est NOMME.
    // ============================================================
    // n°607 · `refusAmZustand` (AN seulement) : les NOMS QUI VIENNENT DE LA
    // RELECTURE — semés par la ligne qui lit, puis fermés de proche en proche
    // (`const vorher = S.inventar[id]` en vient aussi). Un `throw` ne compte
    // comme refus de SECOND clic que si la condition qui le tient (sa ligne,
    // ou une des quatre au-dessus) parle de l'état relu : `if (!clean(maName))
    // throw` ou `if (fehler) throw` refusent le PREMIER clic autant que le
    // second, ils ne disent rien de l'état déjà posé.
    const zustandsNamen = new Set();
    if (SCHALTER_JETZT.refusAmZustand) {
      const bindet = (code) => {
        const d = /^\s*(?:const|let|var)\s+(\{[^}]*\}|\[[^\]]*\]|[A-Za-z_$][\w$]*)\s*=/.exec(code);
        return d ? (d[1].match(/[A-Za-z_$][\w$]*/g) || []) : [];
      };
      for (let i = lies; i <= bis; i++) {
        const code = korpus[i].code;
        const neu = bindet(code);
        if (liestZustand(code)) { for (const n of neu) zustandsNamen.add(n); continue; }
        if (!neu.length) continue;
        const rechts = code.slice(code.indexOf("=") + 1).match(/[A-Za-z_$][\w$]*/g) || [];
        if (rechts.some((c) => zustandsNamen.has(c))) for (const n of neu) zustandsNamen.add(n);
      }
    }
    const amZustand = (i) => {
      for (let j = i; j >= von && j >= i - 4; j--) {
        const k = korpus[j].code.search(/\bif\s*\(/);
        if (k < 0) continue;
        let txt = korpus[j].code.slice(k);
        if ((txt.match(/\(/g) || []).length > (txt.match(/\)/g) || []).length && j + 1 <= bis)
          txt += " " + korpus[j + 1].code;
        if (liestZustand(txt)) return true;
        return (txt.match(/[A-Za-z_$][\w$]*/g) || []).some((c) => zustandsNamen.has(c));
      }
      return false;
    };
    for (let i = lies + 1; i <= bis; i++) {
      if (schreib >= 0 && i >= schreib) break;
      if (SCHALTER_JETZT.refusAmZustand && IDIOM.refus.test(korpus[i].code)) {
        // Refusé ici, le jet ne retombe PAS sur la voie du retour conditionnel :
        // ce serait le même faux vert par une autre porte.
        if (zweiterKlick(korpus, i, von) && amZustand(i)) { iRefus = i; break; }
        continue;
      }
      if (IDIOM.refus.test(korpus[i].code) && zweiterKlick(korpus, i, von)) { iRefus = i; break; }
      // Le retour conditionnel : `if (…)` suivi d'un `return` sur la même
      // ligne ou dans les deux suivantes, toujours avant l'écriture.
      if (!IDIOM.bedingterAusstieg.test(korpus[i].code)) continue;
      for (const kz of codeZeilen(korpus.slice(0, bis + 1), i, 5, (y) => y.code)) {
        const j = korpus.indexOf(kz);
        // `return` ferme la porte, `continue` saute la piece deja traitee,
        // et une ECRITURE tenue par ce `if` est la meme garde ecrite
        // autrement (`if (betroffen.length) { … await sSet(…) }`). La ligne
        // d'ecriture est donc LUE avant qu'on s'arrete : c'est elle la
        // preuve, et sortir juste avant l'aurait manquee a chaque fois.
        const cible = korpus[j].code;
        if (/[^A-Za-z](return|continue)[^A-Za-z]/.test(" " + cible + " ")
          || IDIOM.schreibMarke.test(cible)) {
          // BUGS-947 · JOSAN-V2-004 — la POLARITE decide. Une garde qui ne
          // refuse qu'une ABSENCE est sautee, et la recherche CONTINUE :
          // c'est le correctif du correctif, mesure sur `dokumentAblage`
          // (quinze portes rouges a tort, parce qu'un `if (!dok) return` en
          // tete de porte masquait la vraie garde de rejeu quinze lignes
          // plus bas — `if (schon) return { unveraendert: true }`).
          if (zweiterKlick(korpus, i, von)) { iRefus = i; }
          break;
        }
        if (schreib >= 0 && j >= schreib) break;
      }
      if (iRefus >= 0) break;
    }
    if (iRefus >= 0) break;
    // ET L'ÉCRITURE ELLE-MÊME PEUT ÊTRE LE REFUS. `if (geaendert) await
    // sSet(…)` : le second clic ne trouve rien de changé et n'écrit pas. La
    // garde n'est pas avant la ligne, elle EST la ligne.
    if (schreib >= 0 && /^\s*if\s*\(.*\)\s*(?:await\s+)?sSet\s*\(/.test(korpus[schreib].code)) {
      iRefus = schreib;
      break;
    }
  }
  // ============================================================
  //  BUGS-947 · JOSAN-V2-004 — LA GARDE TROUVEE REFUSE-T-ELLE UN SECOND CLIC,
  //  OU SEULEMENT UNE PIECE ABSENTE ?
  //
  //  `IDIOM.refus` reconnait `throw new Error(` et `return { ok: false`. Un
  //  `if (!alt) throw new Error("Eintrag nicht gefunden")` les porte donc, et
  //  comptait pour une garde de second clic — alors qu'au second clic la
  //  piece EXISTE et que cette garde laisse passer. L'audit en a compte cent
  //  quarante-et-un verts appuyes sur cette seule forme.
  //
  //  LA DISTINCTION SE LIT DANS CE QUE LA CONDITION INTERROGE, et c'est une
  //  question de comportement, pas de vocabulaire : un second clic ne se
  //  refuse que sur ce qui a CHANGE au premier — un champ de la piece relue
  //  (son statut, son drapeau, son horodatage) ou une comparaison de valeurs.
  //  Une condition qui ne teste que la PRESENCE (`if (!x)`, `if (i < 0)`,
  //  `if (x === null)`) n'a rien mesure du premier clic.
  //
  //  On remonte donc du refus vers le haut de son segment et on ne garde le
  //  refus que si la condition qui le tient interroge un etat. Une condition
  //  qui fait les DEUX (`if (!alt || alt.erledigt)`) compte, parce qu'elle
  //  porte bien la garde du second clic. L'ecriture-garde ci-dessus
  //  (`if (geaendert) await sSet(…)`) compte aussi : sa condition compare.
  // ============================================================
  return iRefus;
  }
  /** LA GARDE QUI TIENT CE REFUS ARRETE-T-ELLE UN SECOND CLIC ?
   *
   *  Faux quand elle ne teste QU'UNE ABSENCE (`if (!dok) return`,
   *  `if (i < 0) return`) : au second clic la piece EST la, et cette garde
   *  laisse passer. Vrai pour tout le reste — `if (schon) return
   *  { unveraendert: true }`, `if (fuer[leserId]) return`, `if (dok.zustand
   *  === Z_ARCHIVIERT) return` — parce que ces conditions interrogent ce que
   *  le premier clic a laisse derriere lui.
   */
  function zweiterKlick(korpus, i, von) {
    for (let j = i; j >= von && j >= 0; j--) {
      // 04.11.2026 · `frischeLesung` — LA LECTURE TOMBÉE N'EST PAS UN ÉTAT.
      // `if (roh == null && !frischGelesen(KEY)) return …speicher_stumm`
      // (S061-5) refuse un magasin qu'on n'a PAS PU LIRE : au second clic la
      // lecture aboutit, et cette garde laisse passer. Le second terme ne dit
      // rien du premier clic — il qualifie l'absence. On le retire avant de
      // juger : reste `if (roh == null)`, une garde d'absence. Mesure : les
      // trois portes de `lehren` citaient cette ligne comme preuve ⑦ ; elles
      // citent desormais leur vraie garde (`if (da) return`,
      // `schon_geschlossen`, `nicht_geschlossen`).
      const c = korpus[j].code.replace(/\s*&&\s*!\s*frischGelesen\s*\([^()]*\)/g, "");
      if (!/\bif\s*\(/.test(c)) continue;
      if (!(IDIOM.abwesenheitsGarde.test(c) && !IDIOM.zustandsGarde.test(c))) return true;
      // ============================================================
      //  L'EXEMPTION DE LA SUPPRESSION DURE (constat de L07, 16.10, mesure
      //  par EXECUTION : il a envoye le second clic pour de vrai).
      //
      //  La regle du dessus dit « une condition qui ne teste que la PRESENCE
      //  n'a rien mesure du premier clic ». C'est VRAI d'une transition de
      //  statut, et FAUX d'une suppression DURE : quand le premier clic
      //  RETIRE la piece du magasin, l'absence EST ce qu'il a change, et la
      //  garde d'existence n'est pas un substitut affaibli de la garde
      //  d'etat — ELLE EST la garde d'etat. Trois des portes concernees
      //  rendent meme leur acte (`{ schon: true }`, `{ geloescht: false }`) :
      //  la regle les accusait de ne pas faire ce qu'elles font.
      //
      //  MESURE AVANT D'EXEMPTER, parce qu'une exemption trop large fabrique
      //  des verts : 32 rouges de ⑦ sont tenus par une garde d'absence
      //  seule, NEUF retirent quelque chose, et la forme DIRECTE de
      //  l'exemption en relachait TROIS DE TROP — les trois portes de
      //  `zeitbefund`, dont la garde valide un PARAMETRE (`if (!id) throw`)
      //  et dont le « retrait » est l'effacement CONDITIONNEL d'un champ
      //  (`if (wert == null) delete neu[s]; else neu[s] = wert`). D'ou les
      //  deux conditions de `harteLoeschung`.
      //
      //  MESURE FINALE : SIX cellules de ⑦, `rot` D1 -> `gruen`, et les deux
      //  vrais rouges du meme constat (`fgProblemRepository.geklaert`,
      //  `fuhrparkRepository.fahrzeugAnfrageErledigen`) RESTENT rouges.
      //  C'est le test d'une exemption : perdre les faux sans perdre les
      //  vrais. Posee sur l'accord de Proprietaire, parce qu'elle ABAISSE un
      //  compte de rouges — la seule direction dont l'erreur se paie en
      //  defaut vivant.
      // ============================================================
      return harteLoeschung(korpus, c);
    }
    return true;                        // pas de `if` au-dessus : rien a recuser
  }
  /** LA PORTE RETIRE-T-ELLE LA PIECE QUE SA GARDE N'A PAS TROUVEE ?
   *
   *  (a) la garde interroge la PIECE TROUVEE PAR LA CLEF — une variable liee
   *      par une recherche (`const alt = …find(…)`) ou par une lecture de
   *      membre (`const wann = fuer[leserId]`) — et NON un parametre d'entree ;
   *  (b) le retrait est INCONDITIONNEL dans ce chemin : une ligne qui porte
   *      un `else` repose une valeur juste a cote, et ce n'est pas une
   *      suppression.
   */
  function harteLoeschung(korpus, garde) {
    const m = /\bif\s*\(\s*!\s*([A-Za-z_$][\w$]*)/.exec(garde)
      || /\bif\s*\(\s*([A-Za-z_$][\w$]*)\s*===?\s*null/.exec(garde);
    if (!m) return false;
    const nom = regexSicher(m[1]);
    // (a) la variable vient d'une RECHERCHE dans une liste, ou d'une LECTURE
    //     DE MEMBRE par une clef — et non d'un parametre d'entree.
    const inListe = new RegExp("\\b(?:const|let)\\s+" + nom
      + "\\s*=[^\\n]*?([A-Za-z_$][\\w$]*)\\s*(?:\\|\\|[^\\n]*?)?\\)?\\s*\\.\\s*(?:find|findIndex|findLast)\\s*\\(");
    const imFeld = new RegExp("\\b(?:const|let)\\s+" + nom
      + "\\s*=[^\\n]*\\[\\s*([A-Za-z_$][\\w$]*)\\s*\\]");
    let liste = null, schluessel = null;
    for (const z of korpus) {
      const a = inListe.exec(z.code); if (a && !liste) liste = a[1];
      const b = imFeld.exec(z.code); if (b && !schluessel) schluessel = b[1];
    }
    if (!liste && !schluessel) return false;
    // (c) LE RETRAIT PORTE SUR LA PIECE QUE LA GARDE A CHERCHEE, et non sur
    //     autre chose. C'est la condition qui manquait a ma premiere pose, et
    //     c'est mon propre diff des 7392 cellules qui l'a trouvee : deux
    //     portes de `fahrgemeinschaft` passaient au vert parce qu'elles
    //     cherchent la FAHRGEMEINSCHAFT (`if (!fg) throw`) et retirent la
    //     confirmation d'un MEMBRE (`delete empfangen[wer]`) — deux pieces
    //     differentes. Au second clic la fahrgemeinschaft est toujours la, et
    //     `mitfahrtAbsagen` re-ecrit son absage, son journal et sa cloche.
    //     La garde doit donc retirer CE QU'ELLE N'A PAS TROUVE.
    // (b) …et le retrait doit etre INCONDITIONNEL : une ligne qui porte un
    //     `else` repose une valeur juste a cote.
    return korpus.some((z) => {
      const c = z.code;
      if (/\belse\b/.test(c)) return false;
      //  16.10.2026 (la fenetre, au point de fusion ; loi de L10) — LA
      //  NEGATION A DEUX ORTHOGRAPHES. S144-1 a recrit le retrait en egalite
      //  niee garde-nulle (`!(x && clean(x.id) === kennung)`), meme sens que
      //  `!==`, et le detecteur ne voyait que la seconde : la cellule
      //  `koordinationRepository.entscheidungZuruecknehmen · DOUBLE CLICK`
      //  passait gruen → rot sur une porte factuellement gardee (mesure :
      //  diff des 7392 contre la memoire de L15, une seule perte, regle
      //  inchangee). L'instrument apprend l'orthographe ; le code ne se
      //  recrit pas pour le compteur.
      if (liste && new RegExp("\\b" + regexSicher(liste)
        + "\\s*(?:\\|\\|[^\\n]*?)?\\)?\\s*\\.\\s*(?:filter|splice)\\s*\\(").test(c)
        && (/!==|!=/.test(c) || /!\s*\([^\n]*===/.test(c))) return true;
      // la lecture de membre : meme CLEF, le conteneur pouvant etre une copie
      // (`const rest = { ...les }` puis `delete rest[leserId]`).
      return !!schluessel && new RegExp("\\bdelete\\s+[A-Za-z_$][\\w$]*\\s*\\[\\s*"
        + regexSicher(schluessel) + "\\s*\\]").test(c);
    });
  }
  // LE SECOND CLIC QUE LA PORTE NOMME AU LIEU DE LE REFUSER. Doctrine K1690 :
  // une ecriture qui ne change rien se NOMME (`unveraendert`), elle ne
  // disparait pas du recit. Verifie : le mot ET la comparaison qui le calcule,
  // sur la meme ligne — le mot seul ne suffirait pas.
  // 01.10.2026 · clause 301 ④ — LE MOT PEUT ÊTRE UNE VALEUR. `nachfuehren`
  // rend `{ art: "unveraendert" }` quand le contenu est le même : la ligne
  // nue efface les chaînes, et le mot disparaissait avec elles. La chaîne
  // EXACTE se lit donc sur la ligne brute, comme D5 lit `"archiviert"` ; la
  // comparaison, elle, reste exigée sur la ligne nue.
  const benanntGleich = korpus.some((z) =>
    (/\bunveraendert\b/.test(z.code) || /(["'`])unveraendert\1/.test(z.txt || ""))
    && /[=!]==/.test(z.code));
  k["DOUBLE CLICK"] = !schreibend ? ohne(nichtSchreibend)
    : (iRefus >= 0
      ? gruen("", { nr: korpus[iRefus].nr, beleg: korpus[iRefus].txt.trim().slice(0, 90) })
      : (benanntGleich ? ohne("D2")
        // LA SEULE ECRITURE EST LE RECIT : aucun etat a relire, rien a refuser.
        : (!ohneErzaehlung(korpus).some((z) => IDIOM.schreibMarke.test(z.code)) ? ohne("D3")
          : (ganzerWert ? ohne("D4")
            // L'ABLOSUNG : la fois d'avant du meme schluessel est ARCHIVEE et
            // nomme celle qui la remplace. Une seule version courante par cle.
            : (korpus.some((z) => /\bersetztDurch\s*:/.test(z.code))
              && korpus.some((z) => /status\s*:\s*"archiviert"/.test(z.txt || ""))
              ? ohne("D5") : rot("D1"))))));

  // ⑧ IDEMPOTENCE — l'écrit est adressé par un identifiant stable, donc un
  //    rejeu remplace au lieu d'empiler.
  // BUGS-947 · JOSAN-V2-004 — L'ADRESSE, PAS LA SIGNATURE. Le vert ne
  // s'appuie plus que sur une adresse STABLE ; une identite fabriquee a
  // l'ecriture, sur une porte qui EMPILE, est le contraire d'un rejeu sans
  // effet, et elle est desormais rouge (I2) au lieu d'etre verte.
  // 14.11.2026 · P25 — l'adresse stable se lit sur un chemin QUI TOURNE :
  // les lignes du miroir best-effort (voir `nurUnterSpiegel`) sont ecartees.
  const kennStabilWo = suche(korpus.filter((z) => !z.spiegel), IDIOM.kennungStabil);
  const frischWo = suche(korpus, IDIOM.kennungFrisch);
  // UNE IDENTITE CALCULEE DEPUIS L'APPEL EST UNE ADRESSE, et c'est le mot de
  // la maison : « l'ecrit est ADRESSE par un identifiant stable ».
  // `id: \`essai-${a.satzId}\`` ou `id: a.satzId` retombent au meme endroit a
  // chaque rejeu ; `id: uid()` jamais. C'est cette difference que le controle
  // mesure, et non la presence du mot `id:` — mesure du 16.10 sur le temoin du
  // banc (fixtures/falsche-tore.js), dont la porte COMPLETE porte une
  // identite deterministe et doit rester verte.
  const idStabilWo = (() => {
    for (const z of korpus) {
      const m = /\bid\s*:\s*([^,}]+)/.exec(z.code || "");
      if (!m) continue;
      const wert = m[1];
      if (IDIOM.kennungFrisch.test(wert)) continue;        // uid(), randomUUID, Date.now()
      // une interpolation, un acces a un champ de l'appel, ou un parametre nu
      if (/\$\{|[A-Za-z_$][\w$]*\s*\./.test(wert) || /^[A-Za-z_$][\w$]*\s*$/.test(wert))
        return { nr: z.nr, beleg: (z.txt || "").trim().slice(0, 90) };
    }
    return null;
  })();
  // ============================================================
  //  17.10.2026 · TRAIN 4 — LA GARDE DE CONTENU MESUREE (didem-13 ② et ⑦).
  //
  //  La forme que la maison a posee sur buero le 14-16.10 et que les bancs
  //  D-IDEM mesurent VERTE : avant d ajouter, la porte RELIT le magasin et
  //  cherche l ecrit au CONTENU ENTIER (`const gleicherInhalt = … .find(`),
  //  puis REND la piece deja ecrite (`if (gleicherInhalt) return …`). Le
  //  rejeu sans clef retombe donc sur la meme piece : c est une adresse par
  //  le contenu, inconditionnelle — exactement ce que didem-19 exigeait
  //  (« une clef que l appelant peut omettre ne garde rien »).
  //
  //  Le MOT seul ne prouve rien : il faut LA RECHERCHE (gleicherInhalt =
  //  … .find() sur la meme ligne) ET LE RETOUR conditionnel — le temoin
  //  du banc porte le piege (gleicherInhalt pose sans find reste rouge).
  // ============================================================
  const inhaltSucheWo = suche(korpus, /\bgleicherInhalt\s*=[^;]*\.find\s*\(/);
  const inhaltRueckWo = suche(korpus, /\bif\s*\(\s*gleicherInhalt\s*\)\s*return\b/);
  const inhaltsGardeWo = inhaltSucheWo && inhaltRueckWo ? inhaltRueckWo : null;
  // ============================================================
  //  17.10.2026 · TRAIN 4, seconde forme — LA GARDE « SCHON » (Q-B1).
  //
  //  « if (schon) return { dokument: schon, wiederholung: true } » : la porte
  //  RELIT le magasin, cherche LA PIECE qu elle s apprete a ecrire, et sort
  //  sur sa PRESENCE (ou sur l etat de la derniere decision) avant d ajouter.
  //  Le rejeu retombe sur la piece ou sur le refus motive : rien n empile.
  //  C est la forme des quatre portes du LN-Postfach, de unterkunft.anlegen,
  //  lohnKlaerung.anlegen, barem.wechseln — mesurees par leurs bancs.
  //
  //  TROIS PIEGES, tenus par le temoin du banc :
  //   · le MOT sans la RECHERCHE (schon pose sans .find) ne prouve rien ;
  //   · une recherche par clef d ENVOI (clientRequestId) reste une clef que
  //     l appelant peut omettre (didem-19) : elle ne compte pas ici ;
  //   · la sortie doit etre de PRESENCE ou d ETAT (if (schon)…, if (zuletzt
  //     && zuletzt.art === …)), jamais d absence pure.
  // ============================================================
  const schonGardeWo = (() => {
    //  LA RECHERCHE PEUT S ETALER (material.nichtErhaltenMelden : `const
    //  schon = liste` puis `.map(...)` puis `.find(...)`) : on lit donc
    //  l INSTRUCTION entiere, jointe jusqu a son point-virgule (six lignes
    //  au plus), pas la ligne seule. L exclusion de la clef d envoi porte
    //  sur l instruction jointe, et elle vise la RECHERCHE PAR la clef
    //  (`.clientRequestId ===`), jamais le SAUT des pieces a clef
    //  (`!m.clientRequestId`) : sauter les envois a clef est le propre d une
    //  garde de contenu (la clef tranche plus haut, deux clefs sont deux
    //  gestes voulus), chercher PAR la clef reste une clef omissible
    //  (didem-19). `gleicherInhalt` entre dans le groupe de mots : c est la
    //  meme garde quand la recherche s etale (anschlaege.erstellen).
    const suchAnfang = /\b(?:schon|zuletzt|zwilling|doppelt|gleicherInhalt)\w*\s*=\s*/;
    const suchKern = /\.(?:find|findLast|some)\s*\(|\bletzte\w*\s*\(/;
    const exitPraesenz = /\bif\s*\(\s*(?:schon|zuletzt|zwilling|doppelt|gleicherInhalt)\w*\s*(?:\)|&&|\.|\?)/;
    const exitZustand = /\bif\s*\(\s*!\s*(?:schon|zuletzt|zwilling|doppelt|gleicherInhalt)\w*\s*\|\|[^)]*[!=]==/;
    let suchIdx = -1;
    for (let i = 0; i < korpus.length; i++) {
      const c = korpus[i].code || "";
      if (suchIdx < 0 && suchAnfang.test(c)) {
        let satz = c; let j = i;
        while (!/;/.test(satz) && j - i < 6 && j + 1 < korpus.length) { j++; satz += "\n" + (korpus[j].code || ""); }
        if (suchKern.test(satz) && !/\.clientRequestId\s*===|===\s*clientRequestId\b/.test(satz)) { suchIdx = j; i = j; continue; }
      }
      if (suchIdx < 0) continue;
      if (exitPraesenz.test(c) || exitZustand.test(c)) {
        const sortie = [c, (korpus[i + 1] || {}).code || "", (korpus[i + 2] || {}).code || ""]
          .some((x) => /\breturn\b|\bthrow\b/.test(x));
        if (sortie) return { nr: korpus[i].nr, beleg: (korpus[i].txt || "").trim().slice(0, 90) };
      }
    }
    return null;
  })();
  // ============================================================
  //  17.10.2026 · TRAIN 4 — LA GARDE DE VACUITE DEVANT UNE REMISE A ZERO
  //  (material.bewegungenLeeren). La porte VIDE des collections entieres
  //  (son ecriture pose `: []` ou `: {}`) et SORT quand ce qu elle viderait
  //  est deja vide — « un tableau deja vide ne se vide pas deux fois »
  //  (17.09, Gate Sweep ⑦). Le rejeu ne reecrit rien et n empile rien, pas
  //  meme sa ligne d audit. Elle ne vaut que si la sortie PRECEDE la pile :
  //  une ligne d audit ajoutee AVANT la garde doublerait quand meme, et le
  //  temoin du banc tient ce piege. La vacuite testee est celle d un champ
  //  LU (`!S.bewegungen.length`), jamais d un parametre nu (`!ids.length`).
  // ============================================================
  const leerungsGardeWo = (() => {
    let leert = false;
    for (let i = 0; i < korpus.length && !leert; i++) {
      const c = korpus[i].code || "";
      if (!eigenesSchreiben.test(c)) continue;
      let satz = c; let j = i;
      while (!/;/.test(satz) && j - i < 8 && j + 1 < korpus.length) { j++; satz += "\n" + (korpus[j].code || ""); }
      if (/:\s*\[\s*\]|:\s*\{\s*\}/.test(satz)) leert = true;
    }
    if (!leert) return null;
    const ersteStapel = korpus.findIndex(stapelZeile);
    for (let i = 0; i < korpus.length; i++) {
      if (ersteStapel >= 0 && i >= ersteStapel) return null;
      const c = korpus[i].code || "";
      if (!/\bif\s*\(\s*!\s*[A-Za-z_$][\w$]*\s*\.\s*[\w$.\s()|&![\]]*length\b|\bif\s*\(\s*!\s*Object\s*\.\s*keys\s*\(/.test(c)) continue;
      const sortie = [c, (korpus[i + 1] || {}).code || "", (korpus[i + 2] || {}).code || "", (korpus[i + 3] || {}).code || ""]
        .some((x) => /\breturn\b/.test(x));
      if (sortie) return { nr: korpus[i].nr, beleg: (korpus[i].txt || "").trim().slice(0, 90) };
    }
    return null;
  })();
  k["IDEMPOTENCE"] = !schreibend ? ohne(nichtSchreibend)
    : (kennStabilWo ? gruen("", kennStabilWo)
      : (idStabilWo ? gruen("", idStabilWo)
        : (inhaltsGardeWo ? gruen("", inhaltsGardeWo)
          : (schonGardeWo ? gruen("", schonGardeWo)
            : (leerungsGardeWo ? gruen("", leerungsGardeWo)
              //  17.10.2026 · TRAIN 4 — L EMPILEMENT LOCAL D UNE PORTE QUI NE
              //  TIENT PAS LE MAGASIN. Trois portes de la dokumentation
              //  (archivMitBelegen, postfachArchiv : l inventaire d un ZIP a
              //  telecharger ; monatArchivieren : le rapport de cloture)
              //  poussent dans des TABLEAUX LOCAUX qui meurent avec l appel.
              //  Rien n y persiste par leur main : AUCUNE ecriture de magasin
              //  dans leur corps (ni sSet, ni setItem, ni table, ni
              //  schreibungVormerken) — ce qui s ecrit passe par une AUTRE
              //  porte (this.archivieren, empreinte, verte a sa propre ligne)
              //  ou n est que la trace au Verlauf, qui NOMME chaque geste a
              //  dessein (K1690). C est la lehre de S3, portee a ⑧ : la
              //  mesure vit chez la porte qui ecrit vraiment. On lit la pile
              //  BRUTE expres : dire d une porte qui n ecrit rien qu elle
              //  « remplace la clef entiere » (I0) serait une fausse phrase.
              //  LE PIEGE tient au banc : une porte qui empile PUIS pose la
              //  liste par sSet garde son rouge — elle a une ecriture propre.
              : (!suche(korpus, eigenesSchreiben) && haeuftAnRoh ? ohne("I3")
                : (haeuftAn ? (frischWo ? rot("I2") : rot("I1"))
                  : ohne("I0"))))))));

  // ⑨ AUDIT — une entrée de Verlauf.
  const spurWo = suche(korpus, IDIOM.spur);
  // UNE QUITTANCE DE LECTURE N'EST PAS UN ACTE. La maison l'a tranché deux
  // fois (Q8, 03.09 : anschlaege puis chat) : doubler au Verlauf chaque Aushang
  // ouvert par chacun rendrait le journal illisible, donc inutile — exactement
  // ce que le n°158 protège. La règle vaut pour la maison entière, pas porte
  // par porte : ce qui s'appelle « als gelesen » se date chez son lecteur.
  // 05.11.2026 · `gelesenQuittung` — la porte qui ne s'appelle QUE `gelesen`
  // (dispoNachrichtenRepository.gelesen : poser MON « lu » sur des ids) est la
  // meme quittance que `alsGelesen` ; le nom exact, rien de plus large
  // (mesure : c'est la seule porte de ce nom ; `berichtGelesen` et
  // `korrekturAlsGelesen` restent comme ils sont).
  const lesequittung = /(alsgelesen|markgelesen|markungelesen|lesequittung|lesung)/i.test(name) || /^gelesen$/i.test(name);
  // LA PORTE QUI NE FAIT QUE SONNER. `dokumentAblaufMelden` pose des cloches
  // à identifiant déterministe et n'écrit RIEN dans un magasin : le module le
  // dit en toutes lettres (« l'idempotence se lit chez le destinataire, elle
  // ne s'écrit pas ici … il n'y a rien à raconter au Verlauf quand rien ne
  // change »). Lui demander une ligne de Verlauf, ce serait lui demander
  // d'écrire à chaque ouverture d'écran — l'écriture muette que le n°158
  // interdit.
  // LA CLOCHE, SOUS SON NOM DE MAISON AUSSI (17.09.2026). Le module peut
  // l'appeler `materialMelden` : ce qui compte est qu'elle sonne vraiment.
  const klingelt = (z) => IDIOM.meldung.test(z.code)
    || (tor.glocken ? tor.glocken.test(z.code) : false);
  const nurGlocke = !korpus.some((z) => IDIOM.sSet.test(z.code) || IDIOM.fremdeSchreibung.test(z.code))
    && korpus.some(klingelt);
  k["AUDIT"] = !schreibend ? ohne(nichtSchreibend)
    : (spurWo ? gruen("", spurWo)
      : (tor.ohneSpur ? ohne("P0")
        : (lesequittung ? ohne("P2") : (nurGlocke ? ohne("P3")
          : (tor.primitivBelegt ? ohne("P5") : rot("P1"))))));

  // ⑩ NOTIFICATION — la cloche, là où une DÉCISION attend un lecteur.
  const meldWo = suche(korpus, IDIOM.meldung)
    || (tor.glocken ? suche(korpus, tor.glocken) : null);
  // LE JOURNAL D'ACCÈS. Ouvrir un document médical n'est pas une décision :
  // c'est un accès, et il s'écrit dans le registre que la DSGVO impose
  // (`medizinischZugriffe`). Le lecteur de cet écrit, c'est le registre.
  const zugriffsProtokoll = korpus.some((z) => /\bzugriff(e|s)?\b/i.test(z.code));
  // LA PORTE QUI REPOND A UNE CLOCHE. Elle en retire une et n'en pose aucune :
  // la reponse arrive au lecteur par la disparition de la question.
  const antwortetGlocke = !meldWo && korpus.some((z) => IDIOM.glockeZurueck.test(z.code));
  // LE REFUS D'UNE PROPOSITION DE LA MACHINE. Rien n'est attribue : le
  // Vorschlag est marque `abgelehnt: true` et reste `bestaetigt: false`.
  const vorschlagAbgelehnt = !meldWo
    && korpus.some((z) => /\babgelehnt\s*:\s*true\b/.test(z.code))
    && korpus.some((z) => /\bbestaetigt\s*:\s*false\b/.test(z.code))
    && korpus.some((z) => /Vorschlag/.test(z.txt || ""));
  k["NOTIFICATION"] = !schreibend ? ohne(nichtSchreibend)
    : (meldWo ? gruen("", meldWo)
      : (!IDIOM.entscheidet.test(name) ? ohne("N0")
        : (zugriffsProtokoll ? ohne("N3")
          : (antwortetGlocke ? ohne("N4")
            : (vorschlagAbgelehnt ? ohne("N6")
              // Q-B1 ④ — LE LECTEUR DÉCLARÉ ET VÉRIFIÉ (`@leser`), en dernier.
              : (tor.leser ? ohne("N7") : rot("N1")))))));

  // ⑪ RÜCKWEG — ce que la porte pose doit pouvoir se reprendre. Quatre
  //    questions dans l'ordre, et la dernière seule accuse :
  //      · la porte EST un retour (R0) ;
  //      · elle POSE UNE VALEUR, donc elle se défait d'elle-même (R2) ;
  //      · elle SUIT un fait au lieu d'en créer un (R3) ;
  //      · sinon, une sœur du même repository la défait — nommée par la
  //        racine du nom, ou déclarée à la main par `@rueckweg <soeur>`
  //        au-dessus de la porte, et alors VÉRIFIÉE : une déclaration qui
  //        nomme une sœur inexistante est refusée, la porte reste rouge.
  if (!schreibend) k["RÜCKWEG"] = ohne(nichtSchreibend);
  else if (IDIOM.rueckweg.test(name)) k["RÜCKWEG"] = ohne("R0");
  // Q-B1 ① — LE CONSTAT VAUT R3. Un fait sorti de la maison n'a pas de chemin
  // de retour. Lu avant la forme de l'écriture : la marque dit ce que la porte
  // EST, et seule une porte qui la porte (vérifiée) passe par ici.
  else if (feststellt) k["RÜCKWEG"] = ohne("R3");
  // ------------------------------------------------------------
  //  18.10.2026 · train 4 — UNE DÉCLARATION ÉCRITE À LA MAIN PASSE DEVANT UNE
  //  DEVINETTE DE FORME.
  //
  //  Le commentaire de cette chaîne promet depuis toujours que la paire peut
  //  être « déclarée à la main par `@rueckweg <soeur>` au-dessus de la porte,
  //  et alors VÉRIFIÉE ». Elle ne l'était pas : la marque n'était consultée
  //  que dans le DERNIER `else`, après R2, R3 et R4. Une porte qui REMPLACE
  //  une valeur au lieu d'empiler tombait donc sur R2 (`!haeuftAnGanz`) et sa
  //  déclaration n'était jamais lue.
  //
  //  MESURÉ AVANT D'ÉCRIRE : 89 portes de la maison déclarent `@rueckweg`, et
  //  39 de ces déclarations étaient écrasées. La plupart le sont à juste titre
  //  par R0 — une porte qui EST elle-même un retour garde R0, et sa marque ne
  //  fait que nommer son aller. Ce sont les autres que cette branche répare.
  //
  //  CE QUI L'A FAIT VOIR : en retirant un helper de rechnungRepository, deux
  //  verts sont tombés. Le helper contenait un `push`, qui faisait lire la
  //  porte comme « empile », ce qui la faisait TOMBER DANS LE DERNIER ELSE, là
  //  où la déclaration est lue. Le vert ne venait donc pas d'une mesure mais
  //  d'un accident de forme. La déclaration, elle, était écrite depuis
  //  toujours et personne ne la lisait.
  //
  //  LA MARQUE RESTE VÉRIFIÉE : la sœur nommée doit exister dans le
  //  repository. Une déclaration qui nomme une sœur absente ne vaut rien, et
  //  la chaîne continue sans elle — un mot ne fabrique pas un vert.
  // ------------------------------------------------------------
  else if (tor.rueckwegErklaert && tor.rueckwegErklaert !== name
    && [...(tor.geschwister || [])].includes(tor.rueckwegErklaert))
    k["RÜCKWEG"] = gruen(RUECKWEG_WORT + tor.rueckwegErklaert);
  // R2 SE LIT AUSSI DANS LA FORME DE L'ÉCRITURE, pas seulement dans le nom.
  // Une porte qui REMPLACE un champ d'une pièce existante (`map`, une clé
  // réécrite) se défait par le même geste : marquer « reçu », trancher une
  // faute, lever une retenue, constater qu'un acompte manque — le geste
  // suivant repose l'autre valeur. Une porte qui AJOUTE une pièce à une liste,
  // elle, doit une porte pour la reprendre : c'est exactement ce que ⑪ demande.
  else if (IDIOM.selbstUmkehr.test(name) || (!haeuftAnGanz && !nurGeklammert)) k["RÜCKWEG"] = ohne("R2");   // T44 K3 : `[...(` n'est plus « remplace » d'office
  else if (IDIOM.nachlaufend.test(name)) k["RÜCKWEG"] = ohne("R3");
  // UN ARCHIVE NE REND RIEN : « on archive, on ne détruit pas » (doctrine
  // n°430). La pièce déposée aux archives n'est pas une décision qu'on
  // reprend — c'est une copie qui date un état, et c'est sa raison d'être.
  else if (/archiv/i.test(name)) k["RÜCKWEG"] = ohne("R4");
  else {
    const stamm = name.replace(TAT_SUFFIX, "");
    const einWort = TAT_WORT.test(name);
    // La RACINE du nom : les six premières lettres du premier mot. C'est
    // ainsi que la maison apparie `ablehnen` / `ablehnungAufheben`,
    // `empfangBestaetigen` / `empfangZurueckziehen` — une paire que le
    // préfixe entier manquait d'une lettre.
    const wurzel = (name.match(/^[a-z]+/) || [name])[0].slice(0, 6);
    const erklaert = tor.rueckwegErklaert || "";
    // BUGS-947 · JOSAN-V2-007 — l'appariement se MESURE. Le nom propose, les
    // champs ecrits confirment : la soeur doit toucher au moins un champ que
    // cette porte ecrit, sinon elle ne defait pas ce que cette porte a pose.
    // ET QUAND LA CARTE DES CHAMPS MANQUE, ON NE L'INVENTE PAS. Un appelant
    // qui construit la porte a la main (le temoin du banc) ne passe pas
    // `geschwisterFelder` : refuser faute de donnee fabriquerait un rouge que
    // rien ne mesure, ce qui est le defaut symetrique du vert sur le nom
    // seul. Sans la carte, l'appariement retombe donc sur le nom — et dans le
    // balayage reel la carte est toujours la, donc la mesure tient ou elle
    // compte.
    const felderKarte = tor.geschwisterFelder instanceof Map ? tor.geschwisterFelder : null;
    const meineFelder = (felderKarte && felderKarte.get(name)) || new Set();
    const beruehrtDasselbe = (g) => {
      if (!felderKarte) return true;                    // carte absente : pas de mesure
      const seine = felderKarte.get(g) || new Set();
      for (const f of meineFelder) if (seine.has(f)) return true;
      return false;
    };
    const bruder = [...geschwister].find((g) => {
      if (g === name) return false;
      if (erklaert && g === erklaert) return true;            // la paire déclarée, vérifiée ici
      if (!IDIOM.rueckweg.test(g)) return false;
      // 23.12.2026 (C4-GARDES) — UN RETOUR QUI NOMME SON ALLER NE DÉFAIT QUE LUI. `mehrleistungWiederOeffnen` défait
      // `mehrleistungUebernehmen` ; le nom et un champ commun l'appariaient aussi à `mehrleistungMelden` et à
      // `mehrleistungBestaetigen`, qu'il ne défait pas : deux faux verts. Sans déclaration, rien ne change.
      const seinHin = tor.geschwisterHin instanceof Map ? tor.geschwisterHin.get(g) : null;
      if (seinHin && seinHin !== name && geschwister.has(seinHin)) return false;
      // Le nom seul ne fait plus la paire : « même repository, un nom qui
      // ressemble à un retour » appariait `zuweisen` au premier
      // `…Zuruecknehmen` venu. On demande la racine OU le radical, et dans
      // les deux cas un champ écrit en commun.
      const nameNah = einWort
        || (stamm.length >= 3 && g.startsWith(stamm))
        || (wurzel.length >= 4 && g.toLowerCase().startsWith(wurzel));
      return nameNah && beruehrtDasselbe(g);
    });
    // UNE MARQUE DE LECTURE N'A PAS DE RETOUR, et n'en a pas besoin : elle ne
    // décide rien, elle date ce qui est déjà arrivé. La maison n'ouvre un
    // chemin de retour que là où la lecture vaut SIGNATURE (« gelesen und
    // verstanden » d'un Aushang : `anschlaege.lesungZuruecknehmen`, R7) — et
    // là, la sœur existe, donc la recherche ci-dessus la trouve d'abord.
    // 01.10.2026 · Q-B1 — LA PILE QUI N'EST QU'UN REPLI. Une aide d'écriture
    // « remplace la fiche par son id, ou l'ajoute » (`findIndex`, puis
    // `if (i < 0) return [...liste, x]`) EMPILE en apparence ; mais quand la
    // porte a déjà REFUSÉ l'id inconnu (`const alt = liste.find(…)`, puis
    // `if (!alt) return …`), la branche qui ajoute ne peut plus être prise :
    // la porte remplace une fiche existante, et le même geste repose l'autre
    // valeur (R2). Consulté en dernier, à la place du seul rouge.
    const stapel = korpus.filter((z) => IDIOM.anhaengen.test(ohneLesung(z.code)));
    const nurRepli = stapel.length > 0 && stapel.every((z) => (z.seg || 0) > 0
      && /\bif\s*\(\s*[A-Za-z_$][\w$]*\s*<\s*0\s*\)/.test(z.code)
      && korpus.some((y) => (y.seg || 0) === z.seg && /\bfindIndex\s*\(/.test(y.code)));
    // …et la porte ne fabrique pas d'identifiant NEUF pour la fiche
    // (`id: "dok-" + uid()`) : celle-là ajoute bel et bien une fiche.
    const neueKennung = korpus.some((z) => !(z.seg || 0)
      && /\bid\s*:\s*[^,}]*(?:\buid\s*\(|randomUUID)/.test(z.code));
    let unbekanntAbgewiesen = false;
    const gefunden = new Set();
    for (const z of neueKennung ? [] : korpus) {
      if (z.seg || 0) continue;
      const f = /\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*[^;]*\.find\s*\(/.exec(z.code);
      if (f) gefunden.add(f[1]);
      const a = /\bif\s*\(\s*!\s*([A-Za-z_$][\w$]*)\s*\)\s*(?:return|throw)\b/.exec(z.code);
      if (a && gefunden.has(a[1])) unbekanntAbgewiesen = true;
    }
    k["RÜCKWEG"] = bruder ? (nurGeklammert ? ohne("R2") : gruen(RUECKWEG_WORT + bruder))   // T44 K3 : soeur au nom seul + `[...(` → pas de vert (T50-38)
      : (/(alsgelesen|markgelesen|lesemark|lesung)/i.test(name) ? ohne("R5")
        : (nurRepli && unbekanntAbgewiesen ? ohne("R2") : rot("R1")));
  }
  return k;
}

/** LES CHAMPS QU'UNE PORTE ECRIT — `st: "bestaetigt"`, `erledigt: true`,
 *  `piece.status = …`, `[leserId]: …`. On ne retient que les lignes de CODE
 *  (le recit est deja retire) et on laisse de cote les mots de structure qui
 *  ne disent rien du metier : sans cela, deux portes quelconques partageraient
 *  `id`, `ts` ou `am` et tout s'apparierait a tout. */
const FELD_BANAL = new Set(["id", "ts", "am", "von", "wann", "zeit", "stand", "art",
  "typ", "key", "schluessel", "store", "ok", "anzahl", "details", "ref", "akteur",
  "aktion", "nachher", "vorher", "grund", "quelle", "snap", "v"]);
export function felderVon(korpus) {
  const raus = new Set();
  for (const z of korpus || []) {
    const code = z.code || "";
    for (const m of code.matchAll(/\b([A-Za-z_$][\w$]*)\s*:\s*(?![:=])/g)) {
      const f = m[1];
      if (!FELD_BANAL.has(f) && f.length > 2) raus.add(f);
    }
    for (const m of code.matchAll(/\.\s*([A-Za-z_$][\w$]*)\s*=(?!=)/g)) {
      const f = m[1];
      if (!FELD_BANAL.has(f) && f.length > 2) raus.add(f);
    }
  }
  return raus;
}

/** LES PORTES QUE LA MAISON DISPENSE DE TRACE, telles que la BANQUE n°158
 *  les nomme (src/__tests__/n158-kein-akt-ohne-spur.test.js, `BEKANNT`). Ce
 *  balayage ne s'invente pas de dispense : il LIT celle qui existe, écrite,
 *  motivée et gardée par un autre banc — une quittance de lecture (Q8,
 *  tranchée par Proprietaire), une normalisation qui se répare elle-même, un faux
 *  positif déclaré. Deux listes auraient divergé au premier correctif.
 *  Rend un jeu de « modul.methode ». */
export function ohneSpurBekannt(wurzel = SRC) {
  const datei = join(wurzel, "__tests__", "n158-kein-akt-ohne-spur.test.js");
  const raus = new Set();
  if (!existsSync(datei)) return raus;
  const text = readFileSync(datei, "utf8");
  const anfang = text.indexOf("const BEKANNT = {");
  if (anfang < 0) return raus;
  const stueck = text.slice(anfang, text.indexOf("\n};", anfang));
  // les listes littérales : `modul: ["a", "b"]` et `modul: CONST`
  const konstanten = {};
  for (const m of text.matchAll(/const (BEKANNT_[A-Z]+) = \[([^\]]*)\]/g))
    konstanten[m[1]] = m[2];
  for (const m of stueck.matchAll(/^\s{2}([a-z_]+)\s*:\s*(?:\[([^\]]*)\]|(BEKANNT_[A-Z]+))/gm)) {
    const roh = m[2] != null ? m[2] : (konstanten[m[3]] || "");
    for (const n of roh.split(",").map((s) => s.trim().replace(/^["']|["']$/g, "")).filter(Boolean))
      raus.add(m[1] + "." + n);
  }
  return raus;
}

/** LES MODULES QUE LA CLÔTURE DU MOIS GOUVERNE — ceux dont la source
 *  INTERROGE le verrou quelque part. Un module qui ne l'a jamais demandé
 *  n'est pas gelé par un mois de paie clos : lui reprocher de ne pas le
 *  faire serait inventer une règle que la maison n'a pas. */
export function monatsModuleVon(wurzel = SRC) {
  const raus = new Set();
  for (const p of quellDateien(wurzel)) {
    const text = readFileSync(p, "utf8");
    if (!/istGeschlossen\s*\(|monatSperrePruefen\s*\(|monats?(?:Tor|Wache|Sperre)[a-zA-Z]*\s*\(/.test(text)) continue;
    raus.add(modulVon(relSrc(p, wurzel)));
  }
  return raus;
}

/** LES PREDICATS DE DROIT, lus dans leur definition. La maison les nomme
 *  `darfXxx(...)` et les range dans `logic.js` ; trois seulement etaient
 *  ecrits a la main dans IDIOM.recht. Ne comptent que ceux dont le corps
 *  consulte un ROLE ou la matrice des droits — un `darfXxx` qui ne regarde
 *  qu'une date n'est pas une serrure. Rend un motif, ou `null`. */
// ============================================================
//  16.10.2026 · BUGS-947 · L15 — UNE FENETRE DE N LIGNES N EST PAS UNE
//  FONCTION, ET UN COMMENTAIRE N EST PAS DU CODE.
//
//  Les deux cartes ci-dessous (`rechtePrueferVon`, `gruendePrueferVon`)
//  lisaient le corps d une definition sur une fenetre de 40 et de 60 LIGNES
//  BRUTES. MESURE QUI L A SORTI, sur l arbre d integration des seize lots :
//  `darfZoneUnterschreiben` (src/lib/dokument/unterschrift.js:304) portait son
//  marqueur de droit a +39 lignes de son en-tete — DANS la fenetre de 40, a
//  une ligne pres. Le lot L05 a corrige S057-5 en inserant onze lignes de
//  commentaire et une ligne de code au milieu de la fonction : le marqueur est
//  passe a +50, hors fenetre, le nom est sorti de la carte, et
//  `dokumentAblage.unterschreiben` a perdu WRONG ACTOR (vert -> rouge) et
//  LIVE RIGHT REMOVED (vert -> « ohne »). La fonction fait 71 lignes : elle
//  n a jamais ete tronquee par sa taille, seulement par un chiffre.
//
//  C EST LE MEME MAL QUE LE VERROU DU MOIS DU LOT L09, par un troisieme bout :
//  un geste legitime — ici EXPLIQUER son correctif — fait disparaitre une porte
//  de la surveillance, et le registre dit « ohne », qui se lit « rien a
//  surveiller ici ». Un instrument qui punit le bon geste pousse a ne pas le
//  faire, et personne n ecrira plus de commentaire dans une fonction gardee.
//
//  LE REMEDE EST CELUI QUE `monatsPrueferVon` EMPLOIE DEJA : on borne la
//  fonction par le COMPTE DE SES ACCOLADES, sur les lignes deshabillees, et on
//  lit tout son corps. Une fleche d une ligne (`const darfX = (a) => b`) se
//  ferme sur son point-virgule. Plus aucun chiffre a regler, donc plus rien a
//  deregler : la mesure suit la fonction, quelle que soit sa longueur.
// ============================================================
/** LES N PROCHAINES LIGNES QUI PORTENT DU CODE (BUGS-947 · L15).
 *  `nacktAlle` BLANCHIT les commentaires : une ligne de commentaire devient
 *  "" et consomme pourtant une place dans une fenetre de N lignes. Toutes les
 *  fenetres de ce fichier comptaient donc des lignes VIDES comme du code, et
 *  onze lignes d'explication suffisaient a pousser une preuve dehors — ce qui
 *  est arrive a `darfZoneUnterschreiben` par la carte des droits. On compte
 *  donc les lignes QUI DISENT QUELQUE CHOSE, et expliquer son code redevient
 *  gratuit. La fenetre ne s'elargit pas : elle cesse d'etre mangee. */
function codeZeilen(lignes, von, wieviele, lies = (x) => x) {
  const raus = [];
  for (let j = von; j < lignes.length && raus.length < wieviele; j++)
    if (String(lies(lignes[j]) || "").trim()) raus.push(lignes[j]);
  return raus;
}

/** UN EN-TETE DE FONCTION, ET RIEN D AUTRE. `const _roh = {` est un OBJET :
 *  son corps court sur des centaines de lignes et avale toutes ses methodes.
 *  Mesure du 16.10 : en laissant passer `[=(]` comme autrefois, la carte des
 *  validateurs de motif passait de 19 noms a 58, dont `_roh`, `tables`,
 *  `todoRepository`, `PapierkorbKarte` et `ZeiterfassungZeile` — des magasins
 *  et des composants d ecran dont le corps contient un `!clean(grund)`
 *  quelque part. Un appel a `_roh(...)` aurait alors vallu une garde de
 *  motif : c est le vert qui se tient sur une forme, exactement le mal que ce
 *  lot repare. L ancien filtre par suffixe de nom en protegeait par accident ;
 *  ici c est la FORME DE LA DEFINITION qui protege, et elle le fait pour les
 *  deux cartes. Rend le nom, ou null. */
function funktionsKopf(zeile) {
  const f = /^\s*(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(zeile || "");
  if (f) return f[1];
  // `const x = (a) => …`, `const x = async (a) => …`, `const x = function …`
  const c = /^\s*(?:export\s+)?(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s+)?(?:function\b|\(|[A-Za-z_$][\w$]*\s*=>)/
    .exec(zeile || "");
  return c ? c[1] : null;
}

function koerperVonDefinition(nz, i) {
  let tiefe = 0, begonnen = false;
  for (let j = i; j < nz.length && j < i + 400; j++) {
    const auf = (nz[j].match(/\{/g) || []).length;
    const zu = (nz[j].match(/\}/g) || []).length;
    tiefe += auf - zu;
    if (auf) begonnen = true;
    if (begonnen && tiefe <= 0) return nz.slice(i, j + 1);
    // une fleche d une ligne, fermee par son point-virgule
    if (!begonnen && /;\s*$/.test(nz[j])) return nz.slice(i, j + 1);
  }
  return nz.slice(i, Math.min(i + 400, nz.length));
}

export function rechtePrueferVon(wurzel = SRC) {
  const namen = new Set();
  for (const p of quellDateien(wurzel)) {
    const text = readFileSync(p, "utf8");
    if (!/\bdarf[A-Z]/.test(text)) continue;
    const zeilen = text.split(/\r?\n/);
    // Les lignes DESHABILLEES : un droit cite dans un commentaire n'est pas un
    // droit, et les accolades d'une chaine ne bornent rien.
    const nz = nacktAlle(zeilen);
    for (let i = 0; i < nz.length; i++) {
      // L'en-tete d'origine : le prefixe `darf` suffit a ecarter un objet
      // litteral, et le restreindre a une forme de fonction faisait perdre
      // 33 des 65 predicats (mesure du 16.10) — la maison ecrit ses droits
      // sous des formes que je n'enumererai pas mieux que son prefixe.
      // SEULE la fenetre de 40 lignes disparait ici.
      const m = /^\s*(?:export\s+)?(?:const|function)\s+(darf[A-Za-z_\$][\w\$]*)\s*[=(]/
        .exec(nz[i] || "");
      if (!m) continue;
      const MARQUE = /\b(?:drole|rolle|rollen|schreibRechte|DISPO_ALLOW|SCHREIB_BEREICHE|darfSchreiben|istProfil)\b/;
      // L'UNION DES DEUX LECTURES, et c'est voulu : la fenetre d'autrefois
      // s'arretait a 40 lignes mais pouvait aussi DEBORDER sur la fonction
      // voisine (son seul arret est une accolade en colonne 0), et six
      // predicats du depot n'entrent QUE par ce debordement — `darfSehen`,
      // `darfEingeplant`, `darfSchicht`, `darfUrteilen`, `darfAbrechnen`,
      // `darfNachtrag`. Les retirer serait une autre reparation, a faire sur
      // une mesure a elle : je repare ici un faux ROUGE, pas un faux vert, et
      // je ne vais pas en ouvrir un second a la fin d'une campagne. Le
      // debordement est NOMME dans mon rapport. Le corps structurel, lui,
      // n'ajoute que des noms, donc il ne peut rien faire perdre.
      let ende = i + 1;
      while (ende < nz.length && ende < i + 40 && !/^[})]/.test(nz[ende])) ende++;
      if (MARQUE.test(nz.slice(i, ende + 1).join("\n"))
        || MARQUE.test(koerperVonDefinition(nz, i).join("\n"))) namen.add(m[1]);
    }
  }
  return namen.size ? new RegExp("\\b(?:" + [...namen].join("|") + ")\\s\*\\(") : null;
}

/** LES VALIDATEURS QUI EXIGENT UN MOTIF, lus dans leur definition. La maison
 *  ecrit ses regles dans des `xxxFehler({...})` de `logic.js` et les porte
 *  appellent le nom ; le motif obligatoire y vit aussi souvent que dans la
 *  porte. On lit la DEFINITION : ne comptent que ceux qui refusent vraiment
 *  sans le mot. Rend un motif, ou `null`. */
export function gruendePrueferVon(wurzel = SRC) {
  const namen = new Set();
  for (const p of quellDateien(wurzel)) {
    const text = readFileSync(p, "utf8");
    if (!/[Gg]rund|[Bb]egr(?:ue|\u00fc)ndung/.test(text)) continue;
    const zeilen = text.split(/\r?\n/);
    // ============================================================
    //  ① LE NOM QUE LA MAISON DONNE A UN VALIDATEUR — INCHANGE, MOT POUR MOT.
    //  Dix-neuf validateurs entrent par ici, dont sept (`notizMitPruefung`,
    //  `rechtFehler`, `zFehler`, `formFehler`, `rFehler`, `aFehler`,
    //  `nFehler`) n'entrent QUE par cette lecture-la, avec sa fenetre de 60
    //  lignes brutes. Je ne la touche pas : j'ai essaye de l'« ameliorer » en
    //  lisant les lignes deshabillees et en bornant par les accolades, et la
    //  carte perdait ces sept noms pour en gagner onze autres — de la barate,
    //  pas une reparation, et personne ne m'a demande celle-la.
    // ============================================================
    for (let i = 0; i < zeilen.length; i++) {
      const m = /^\s*(?:export\s+)?(?:const|function)\s+([A-Za-z_\$][\w\$]*(?:Fehler|Wache|Pruefung))\s*[=(]/
        .exec(zeilen[i] || "");
      if (!m) continue;
      // La fenetre s'arrete a la fin de la fonction (une accolade en colonne 0).
      let ende = i + 1;
      while (ende < zeilen.length && ende < i + 60 && !/^[})]/.test(zeilen[ende])) ende++;
      const koerper = zeilen.slice(i, ende + 1).join("\n");
      if (/!\s*(?:clean|sauber|String)?\s*\(?\s*[a-zA-Z]*[Gg]rund\b/.test(koerper)
        || /[Gg]rund\s*\?\?\s*""/.test(koerper))
        namen.add(m[1]);
    }
    // ============================================================
    //  ② LA DECISION RENDUE SUR-LE-CHAMP — AJOUT DU 16.10.2026 (BUGS-947, L15).
    //
    //  MESURE QUI L'A SORTI, sur l'arbre d'integration des seize lots : le lot
    //  L11 a sorti la decision du retrait d'un message dans
    //  `zuruecknehmenEntscheid` (src/modules/chat/repository.js:146), une
    //  fonction PURE EXPORTEE dont le corps porte exactement le mot exige —
    //  `if (!clean(grund)) return { verboten: "grund" };` (:154). Elle ne finit
    //  par aucun des trois suffixes de ①, donc elle n'est jamais entree dans la
    //  carte, et `chatRepository.nachrichtZuruecknehmen` a perdu MISSING REASON
    //  (vert -> ROUGE) alors que LA GARDE EST INTACTE : factoriser la decision
    //  etait le bon geste. C'est le meme mal que le verrou du mois du lot L09 et
    //  que le predicat de droit de `darfZoneUnterschreiben` — un idiome qui
    //  quitte le corps de la porte, et une surveillance qui tombe en silence.
    //
    //  CE CHEMIN N'OTE RIEN A ①, IL S'AJOUTE. Et il est etroit, parce qu'un
    //  corps nu ne suffit pas : en acceptant toute definition dont le corps
    //  porte le mot et un `return`, la carte passait de 19 noms a 58, dont
    //  `_roh` et les vingt-six magasins `_…Roh` du depot, `tables`,
    //  `todoRepository`, `BoxCard`, `PapierkorbKarte`, `ZeiterfassungZeile`,
    //  `Zeile` — des OBJETS et des COMPOSANTS D'ECRAN dont le corps contient un
    //  `!clean(grund)` quelque part. Un appel a `Zeile(...)` aurait alors vallu
    //  une garde de motif : le vert qui se tient sur une forme, le mal meme que
    //  ce lot repare. Trois exigences le tiennent dehors :
    //    · un EN-TETE DE FONCTION (`funktionsKopf`), jamais `const x = {` ;
    //    · un nom qui commence en MINUSCULE — un composant de ce depot porte
    //      toujours une capitale ;
    //    · le manque de motif ET son `return`/`throw` sur la meme ligne ou dans
    //      les deux suivantes : la decision est rendue SUR-LE-CHAMP.
    //  MESURE. Sur ma base, ② n'ote rien a ① et ajoute UN nom :
    //  `korrekturEintrag` (src/lib/konsequenzen.js:64), dont le corps porte
    //  `if (!clean(grund)) return { fehler: "Grund ist Pflicht — eine
    //  Korrektur ohne Grund erklaert nichts" };`. C'est un validateur de motif
    //  parfait que ① manquait POUR SON NOM SEUL, et le trouver est la preuve
    //  que la regle vise juste. Sur l'arbre des seize lots, ② ajoute en plus
    //  `zuruecknehmenEntscheid`, celui par qui tout ceci a commence.
    // ============================================================
    const nz = nacktAlle(zeilen);
    const MANQUE = /!\s*(?:clean|sauber|String)?\s*\(?\s*[a-zA-Z]*[Gg]rund\b|[Gg]rund\s*\?\?\s*""/;
    // CE QUE RENDRE UN REFUS VEUT DIRE : un objet de refus de la maison, ou
    // une levee. Rendre `null`, une valeur masquee ou une origine de taux
    // n'est pas refuser. Sans cette exigence, `grundMaskiert` (qui MASQUE un
    // motif), `satzHerkunft` (une origine de taux) et onze autres entraient.
    const REFUS = /\bthrow\b|\breturn\s*\{\s*(?:verboten|refus|fehler|error|ok\s*:\s*false)\b/;
    for (let i = 0; i < nz.length; i++) {
      // TOP-NIVEAU ET EXPORTEE. Les gestionnaires d'un ecran
      // (`const zurueck = async (id) => {` dans un composant, indente) posent
      // un motif, ils ne l'EXIGENT pas : les laisser entrer aurait fait
      // compter `zurueck(...)` comme une garde de motif — un faux vert, le mal
      // meme que ce lot repare. Mesure : onze noms ecartes ainsi.
      if (!/^export\s/.test(nz[i] || "")) continue;
      const nom = funktionsKopf(nz[i]);
      if (!nom || nom.length < 4 || !/^[a-z_$]/.test(nom) || namen.has(nom)) continue;
      const koerper = koerperVonDefinition(nz, i);
      if (koerper.length < 2) continue;         // une fleche d'une ligne ne refuse rien
      if (koerper.some((z, j) =>
        MANQUE.test(z) && koerper.slice(j, j + 3).some((y) => REFUS.test(y))))
        namen.add(nom);
    }
  }
  return namen.size ? new RegExp("\\b(?:" + [...namen].join("|") + ")\\s*\\(") : null;
}

// ============================================================
//  16.10.2026 · BUGS-947 · L15 — FACTORISER NE DOIT PAS FAIRE DISPARAITRE UNE
//  PORTE DE LA SURVEILLANCE.
//
//  MESURE RAPPORTEE PAR LA COORDINATION CETTE NUIT, sur l'arbre
//  d'integration : quatre portes du lot L09 passent de « gruen » a « ohne »
//  sur CLOSED MONTH. Les trois lignes de preuve que le registre citait
//  EXISTENT ENCORE, a l'identique ; l'une des portes a meme gagne deux
//  verrous de plus. La protection n'a pas bouge — elle est plus forte.
//
//  CE QUI A BOUGE, C'EST L'INSTRUMENT. L09 a sorti le calcul du mois dans des
//  fonctions d'appui (`lnMonatVerriegeltFuer`, `lnZeitraumVerriegelt`). Les
//  mots du verrou sont partis avec elles, le corps de la porte ne les montre
//  plus, et le balayage a conclu « sans objet ». Une porte qui etait REGARDEE
//  ne l'est plus, et le registre ne dit pas qu'il a cesse de regarder : il
//  dit « ohne », qui se lit « rien a surveiller ici ».
//
//  C'EST LE MEME MAL QUE LES VERTS DOUBLE CLICK, PAR L'AUTRE BOUT : la-bas
//  une forme PRESENTE faisait conclure a un comportement, ici une forme
//  ABSENTE fait conclure a une absence de sujet. Et le pire est qu'un
//  instrument qui punit le bon geste (factoriser) pousse a ne pas le faire.
//
//  LE REMEDE EST CELUI QUE LA MAISON EMPLOIE DEJA DEUX FOIS — la carte des
//  validateurs de motif (`gruendePrueferVon`) et celle des predicats de droit
//  (`rechtePrueferVon`) : on dresse la carte des fonctions dont LE CORPS
//  porte le verrou du mois, et un appel a l'une d'elles vaut le verrou. Le
//  vert cite alors la ligne de l'APPEL, ce qui est la verite : c'est la que
//  la porte atteint le verrou.
//
//  LA CARTE SE DRESSE SUR LES DEFINITIONS, jamais sur les noms : une fonction
//  qui s'appelle `monatPruefen` sans rien verifier n'entre pas, et
//  `lnZeitraumVerriegelt` entre parce que son corps consulte le verrou.
// ============================================================
//
//  25.12.2026 (A6) — UN NOM NE VAUT QUE LA OU IL S'ATTEINT. `schreiben` est ne le 24.12. dans u-plan-tueren.js et porte le
//  verrou du mois ; auditMappe.js, nachrichtenRepository.js et la regle des documents ont CHACUN leur propre `schreiben`,
//  sans mois : seize cellules CLOSED MONTH passaient de « ohne » a un vert faux (la messagerie du bureau « gelee par la
//  paie »). Une fonction non exportee ne vaut donc que dans SON fichier ; une exportee, partout sauf dans un fichier qui
//  definit lui-meme ce nom sans le verrou. `fuer(datei)` rend l'expression de ce fichier.
// ============================================================
export function monatsPrueferVon(wurzel = SRC) {
  const da = new Map();   // nom → { frei : exportee quelque part, orte : fichiers dont la definition porte le verrou }
  for (const p of quellDateien(wurzel)) {
    const text = readFileSync(p, "utf8");
    if (!IDIOM.monat.test(text)) continue;
    const zeilen = text.split(/\r?\n/);
    // Les lignes DESHABILLEES : un verrou cite dans un commentaire n'est pas
    // un verrou (lecon de legacy/App.jsx, qui parle de sept domaines qu'il ne
    // garde pas).
    const nz = nacktAlle(zeilen);
    // Les bornes de chaque fonction du fichier, par le compte des accolades
    // de la maison — jamais par une fenetre de soixante lignes, qui deborde
    // sur la voisine et ramasse `const q = (` parce qu'un verrou passe plus
    // bas (premier essai du 16.10 : 311 noms, dont `a`, `S` et `ws`).
    // Une seconde definition sur la meme ligne (`export const …; export async function monatZu(…)`, lohn/repository.js) echappe
    // a `hilfsFunktionen` : on la lit ici, corps borne par ses accolades.
    const alles = nz.join("\n");
    for (const m of alles.matchAll(/;[ \t]*export (?:(?:async )?function (\w{4,})\s*\(|const (\w{4,})\s*=\s*(?:async\s*)?\([^()]*\)\s*=>)/g)) {
      const name = m[1] || m[2]; let i = alles.indexOf("{", m[1] ? alles.indexOf(")", m.index) : m.index + m[0].length), n = 0; if (i < 0) continue; const ab = i;
      for (; i < alles.length; i++) { if (alles[i] === "{") n++; else if (alles[i] === "}" && --n === 0) break; }
      if (IDIOM.monat.test(alles.slice(ab, i))) { const x = da.get(name) || { frei: false, orte: new Set() }; da.set(name, x); x.orte.add(p); x.frei = true; }
    }
    for (const [name, fn] of hilfsFunktionen(zeilen, nz)) {
      if (name.length < 4) continue;                  // ni `q`, ni `ab`, ni `st`
      // UN CORPS A ACCOLADES, et la raison est mesuree : `hilfsFunktionen`
      // ferme une constante d'une ligne a la ligne SUIVANTE (`j > i`), donc
      // une flechette d'une ligne (`const gleich = (x) => String(x)…`) se
      // voit preter le corps de sa voisine. Trois faux noms venaient de la :
      // `gleich`, `akteurName`, `WhatsAppExport`.
      if (!/\{/.test(nz[fn.zeile - 1] || "")) continue;
      const koerper = nz.slice(fn.zeile - 1, fn.bis).join("\n");
      if (!IDIOM.monat.test(koerper)) continue;
      const x = da.get(name) || { frei: false, orte: new Set() }; da.set(name, x); x.orte.add(p);
      if (/^\s*export\b/.test(nz[fn.zeile - 1] || "") || new RegExp(`\\bexport\\s*\\{[^}]*\\b${name}\\b`).test(text)) x.frei = true;
    }
  }
  // La porte elle-meme ne s'auto-satisfait pas : `hilfsFunktionen` ne lit que
  // les fonctions de premier niveau, jamais les methodes d'un magasin.
  const je = new Map();
  return { fuer(datei) {
    if (je.has(datei)) return je.get(datei);
    const text = readFileSync(datei, "utf8"), eigen = (n) => new RegExp(`\\b(?:function|const|let|var)\\s+${n}\\b`).test(text);
    const namen = [...da].filter(([n, x]) => x.orte.has(datei) || (x.frei && !eigen(n))).map(([n]) => n);
    const re = namen.length ? new RegExp("\\b(?:" + namen.join("|") + ")\\s*\\(") : null; je.set(datei, re); return re;
  } };
}

/** LES APPELS D'UNE PORTE DEPUIS UN AUTRE FICHIER. Une porte déclarée
 *  CASCADE (`ohneWache`) prétend qu'une autre porte la joue et a déjà jugé le
 *  droit : cette carte le VÉRIFIE. Le fichier qui DÉFINIT le repository ne
 *  compte pas (une porte qui s'appelle elle-même ne prouve rien), et une
 *  déclaration que personne n'appelle retombe en rouge.
 *
 *  01.10.2026 · clause 301 ④ — LES NOMS DES MAGASINS SONT LUS, PAS DEVINÉS.
 *  La carte ne reconnaissait qu'un nom en `…Repository` ou `…Tor` : un magasin
 *  construit par `seriellesRepository` ou `mitWache` sous un autre nom
 *  (`dokumentAblage`) n'avait AUCUN appelant à ses yeux, et chacune de ses
 *  portes CASCADE retombait en rouge alors que dix fichiers l'appellent. Les
 *  noms exportés de ces constructions entrent donc dans la carte, lus dans le
 *  code à chaque balayage : aucune liste à tenir, aucun nom écrit ici. */
const MAGASIN_EXPORT = /export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:seriellesRepository|mitWache)\s*\(/g;
const regexSicher = (s) => s.replace(/[$]/g, BS + "$");
/** Le magasin `name` est-il CONSTRUIT dans ce texte (file ou garde seule) ? */
export function istMagasinKonstruiert(text, name) {
  return new RegExp("export\\s+const\\s+" + regexSicher(name)
    + "\\s*=\\s*(?:seriellesRepository|mitWache)\\s*\\(").test(text);
}
// ------------------------------------------------------------
//  LES SEMIS QUI NE COMPTENT PAS COMME APPELANT « CODE » (tolérance W0).
//
//  08.11.2026 (lot gate-sweep-w0, décidé C bq72) — le filtre était écrit en
//  ligne, sensible à la casse : `demoData` ne reconnaissait pas les fichiers
//  `src/lib/demo/*.demodata.js`, et un semis ainsi nommé était compté comme
//  un appelant de CODE, ce qui ouvre W0 à tort.
//
//  La liste reste FERMÉE : quatre suffixes nommés, aucun joker. Seule la
//  casse est ignorée (`i`) : les fichiers reconnus sont exactement ceux
//  d'avant, plus les variantes de casse de ces mêmes noms. Banc :
//  `src/__tests__/gate-sweep.w0-saat.test.js`.
// ------------------------------------------------------------
export const SAAT_SUFFIXE = Object.freeze(["saat", "demoData", "demoWeltRest", "global"]);
export const SAAT_DATEI = new RegExp("(" + SAAT_SUFFIXE.join("|") + ")\\.js$", "i");
export function istSaatDatei(f) { return SAAT_DATEI.test(f); }
/** Les alias d'import d'un fichier qui renomment un magasin ou une porte :
 *  `import { aRepository as A, dokumentAblage as ablage } from "…"` rend
 *  Map { A → aRepository, ablage → dokumentAblage }. Un nom importé qui
 *  n'est ni en `…Repository|Tor` ni un magasin lu est ignoré. */
export function importAliasVon(text, magasine = new Set()) {
  const raus = new Map();
  for (const b of text.matchAll(/\bimport\s*\{([^}]*)\}\s*from\b/g)) {
    for (const sp of b[1].matchAll(/([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)/g)) {
      if (sp[1] === sp[2]) continue;
      if (/(Repository|Tor)$/.test(sp[1]) || magasine.has(sp[1])) raus.set(sp[2], sp[1]);
    }
  }
  return raus;
}
export function ruferVon(wurzel = SRC) {
  const raus = new Map();
  const dateien = [...jsDateien(wurzel), ...jsxDateien(wurzel)];
  const texte = dateien.map((f) => [f, readFileSync(f, "utf8")]);
  // 13.10.2026 (Wortlaut 541, sur une trouvaille de la session S2) — UNE
  // ABSENCE CONCLUE D'UN NOM EST FAUSSE DÈS QU'IL Y A UN ALIAS.
  //
  // `registerRepository` ÉTALE deux magasins entiers
  // (`src/modules/datencenter/registerRepository.js:560-562` :
  // `{ ...dokumentregisterRepository, ...dokumentregisterZeigerRepository }`).
  // Les appelants écrivent donc `registerRepository.zeigerSetzen(`, et une
  // recherche sur le nom RÉEL de la porte ne trouve rien : mesuré, 2 appelants
  // sous l'alias et AUCUN sous le vrai nom, pour 12 portes du registre. La
  // tolérance W0 d'une porte déclarée sans garde exige un appelant réel : sans
  // l'alias, elle la lui refuse pour une absence qui n'existe pas. C'est la
  // leçon de la maison sur les gardes derrière un alias, appliquée à une
  // RECHERCHE : ce que mon crible conclut d'un nom, il le conclut faux sur
  // tout module aliasé.
  const aliasVon = new Map();
  for (const [f, text] of texte) {
    if (!f.endsWith(".js")) continue;
    for (const b of text.matchAll(/export\s+const\s+([A-Za-z_$][\w$]*)\s*=\s*\{([^}]*)\}/g)) {
      for (const sp of b[2].matchAll(/\.\.\.\s*([A-Za-z_$][\w$]*(?:Repository|Tor))\b/g)) {
        if (!aliasVon.has(sp[1])) aliasVon.set(sp[1], new Set());
        aliasVon.get(sp[1]).add(b[1]);
      }
    }
  }
  // La carte inverse : l'alias écrit par l'appelant rend les noms RÉELS.
  const echteNamen = new Map();
  for (const [echt, alias] of aliasVon) for (const a of alias) {
    if (!echteNamen.has(a)) echteNamen.set(a, new Set());
    echteNamen.get(a).add(echt);
  }
  const magasine = new Set();
  for (const [f, text] of texte) {
    if (!f.endsWith(".js")) continue;
    for (const m of text.matchAll(MAGASIN_EXPORT))
      if (!/(Repository|Tor)$/.test(m[1])) magasine.add(m[1]);
  }
  const andere = magasine.size
    ? new RegExp("\\b(" + [...magasine].map(regexSicher).join("|")
      + ")\\s*\\.\\s*([a-zA-Z_$][\\w$]*)\\s*\\(", "g")
    : null;
  for (const [f, text] of texte) {
    const treffer = [...text.matchAll(/\b([a-zA-Z_$][\w$]*(?:Repository|Tor))\s*\.\s*([a-zA-Z_$][\w$]*)\s*\(/g)];
    if (andere) treffer.push(...text.matchAll(andere));
    // 08.11.2026 (lot gate-sweep-w0, ajout C h3g9) — L'ALIAS D'IMPORT.
    // `import { dokumentAblage as ablage }` puis `ablage.unterschreiben(` :
    // ni le motif en `…Repository|Tor` ni la carte des magasins ne voient
    // `ablage`, et l'appelant disparaît. Le nom LOCAL est lu dans l'import du
    // fichier, et l'appel est rendu au nom IMPORTÉ — seulement quand ce nom
    // est un magasin ou une porte (`…Repository|Tor`, ou un magasin lu plus
    // haut) : un alias de fonction ordinaire ne fabrique aucun appelant.
    const lokal = importAliasVon(text, magasine);
    if (lokal.size) {
      const reAlias = new RegExp("\\b(" + [...lokal.keys()].map(regexSicher).join("|")
        + ")\\s*\\.\\s*([a-zA-Z_$][\\w$]*)\\s*\\(", "g");
      for (const m of text.matchAll(reAlias)) treffer.push([m[0], lokal.get(m[1]), m[2]]);
    }
    for (const m of treffer) {
      if (new RegExp("export\\s+const\\s+" + regexSicher(m[1]) + "\\s*=").test(text)) continue;
      // L'appel est compté sous le nom ÉCRIT, et sous les noms RÉELS que cet
      // objet étale : l'appelant d'un alias est l'appelant de la porte.
      for (const nom of [m[1], ...(echteNamen.get(m[1]) || [])]) {
        const cle = nom + "." + m[2];
        if (!raus.has(cle)) raus.set(cle, new Set());
        raus.get(cle).add(relSrc(f, wurzel));
      }
    }
  }
  return raus;
}

// ------------------------------------------------------------
//  LE BALAYAGE
// ------------------------------------------------------------
export function balayen(wurzel = SRC, opt = {}) {
  const vorher = SCHALTER_JETZT.refusAmZustand;   // n°607 : l'interrupteur vaut pour CE balayage, puis revient
  SCHALTER_JETZT.refusAmZustand = opt.refusAmZustand === undefined ? REFUS_AM_ZUSTAND_ENV : opt.refusAmZustand === true;
  try { return balayenMit(wurzel, opt); } finally { SCHALTER_JETZT.refusAmZustand = vorher; }
}
function balayenMit(wurzel, opt) {
  const tore = [];
  Object.assign(helferGipfel, { hoehe: 0, tor: null, zeile: 0 });
  const rufer = ruferVon(wurzel);
  const monatsModule = monatsModuleVon(wurzel);
  const ohneSpur = ohneSpurBekannt(wurzel);
  // La carte des validateurs qui exigent un motif (dressee sur leurs definitions).
  const gruendePruefer = gruendePrueferVon(wurzel);
  // …et celle des predicats de droit (meme methode, meme prudence).
  const rechtePruefer = rechtePrueferVon(wurzel);
  // …et celle des fonctions d'appui qui consultent le verrou du mois.
  const monatsPruefer = monatsPrueferVon(wurzel);
  // …et la coque d'écriture (lot L1) : ce que chaque unité atteint, et qui écrit.
  const huelle = schreibHuelleVon(wurzel);
  for (const p of quellDateien(wurzel)) {
    const text = readFileSync(p, "utf8");
    // Les trois formes d'un magasin : la file (`seriellesRepository`), la
    // garde seule (`mitWache`, 17.09) et l'objet nu.
    if (!/export\s+const\s+[A-Za-z_$][\w$]*\s*=\s*(seriellesRepository\s*\(|mitWache\s*\(|\{)/.test(text)) continue;
    const zeilen = text.split("\n");
    const nz = nacktAlle(zeilen);
    const wachen = wachenVon(text, zeilen);
    // Les noms que CE fichier donne a sa cloche (verifies sur leur definition).
    const glocken = glockenVon(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const funktionen = hilfsFunktionen(zeilen, nz);
    // Q-B1 ⑤ — l'alias de la garde du fichier, et le droit importé.
    const wacheAlias = wacheAliasVon(nz);
    const fremdRecht = fremdRechtVon(text, p, rechtePruefer);
    const rel = relSrc(p, wurzel);
    for (const repo of repositoriesVon(text, p)) {
      // 01.10.2026 · clause 301 ④ — LE NOM NE FAIT PLUS LE MAGASIN. Le filtre
      // écartait tout ce qui ne finit pas en `Repository`/`Tor`, et avec lui
      // les vingt-cinq portes de `dokumentAblage` (six lectures, dix-neuf
      // écritures, comptées le 01.10 : 588 portes avant, 613 après), gardées
      // mais jamais balayées. Entre désormais tout objet CONSTRUIT par
      // `seriellesRepository` ou `mitWache`, quel que soit son nom ; l'objet
      // nu garde l'exigence du nom (forme (b) de repositoriesVon), parce que
      // rien d'autre ne le distingue d'un objet qui n'est pas un magasin.
      if (!/(Repository|Tor)$/.test(repo.exportName) && !istMagasinKonstruiert(text, repo.exportName) && !repo.domaene) continue;
      tore.push(...portenAusRepo(repo, {
        zeilen, nz, objekte, funktionen, wachen, glocken, wacheAlias, fremdRecht,
        rel, p, text, rufer, monatsModule, ohneSpur, gruendePruefer, rechtePruefer,
        monatsPruefer: monatsPruefer.fuer(p), opt, huelle,
      }));
    }
  }
  // Wortlaut du 12.10 (fenêtre de coordination), constat classe I — les
  // portes de domaine, vérifiées une à une (voir g8-bildschirm-je-tuer.mjs,
  // DOMAENE_GROUPES) : chaque groupe est lu comme un fichier à part, par le
  // MÊME calcul que les repositories ci-dessus, jamais mélangé à leur
  // pré-filtre de fichier (ces fichiers ne contiennent aucun objet Repository).
  const { repos: domaeneRepos } = domaenePortenVon(wurzel);
  for (const repo of domaeneRepos) {
    const text = readFileSync(repo.datei, "utf8");
    const zeilen = text.split("\n");
    const nz = nacktAlle(zeilen);
    const wachen = wachenVon(text, zeilen);
    const glocken = glockenVon(zeilen);
    const objekte = hilfsObjekte(zeilen, nz);
    const funktionen = hilfsFunktionen(zeilen, nz);
    const wacheAlias = wacheAliasVon(nz);
    const fremdRecht = fremdRechtVon(text, repo.datei, rechtePruefer);
    const rel = relSrc(repo.datei, wurzel);
    tore.push(...portenAusRepo(repo, {
      zeilen, nz, objekte, funktionen, wachen, glocken, wacheAlias, fremdRecht,
      rel, p: repo.datei, text, rufer, monatsModule, ohneSpur, gruendePruefer, rechtePruefer,
      monatsPruefer: monatsPruefer.fuer(repo.datei), opt, huelle,
    }));
  }
  tore.sort((a, b) => (a.modul + a.porte).localeCompare(b.modul + b.porte));
  return tore;
}

/** LES PORTES D'UN REPOSITORY (ou d'un groupe de domaine, `repo.domaene`
 *  vrai), une par méthode — extrait de `balayen` le 12.10.2026 pour que
 *  les portes de domaine (fonctions nommées hors d'un objet Repository,
 *  constat classe I du LAUF 4) suivent EXACTEMENT le même calcul, sans
 *  dupliquer onze champs. Rien ne change pour les repositories déjà
 *  balayés : même entrées, même sorties, même ordre. */
function portenAusRepo(repo, ctx) {
  const { zeilen, nz, objekte, funktionen, wachen, glocken, wacheAlias, fremdRecht,
    rel, p, text, rufer, monatsModule, ohneSpur, gruendePruefer, rechtePruefer,
    monatsPruefer, opt, huelle } = ctx;
  const raus = [];
  const namen = new Set(repo.methoden.map((m) => m.name));
  // ============================================================
  //  BUGS-947 · JOSAN-V2-007 — « UNE SOEUR AU NOM QUI DEFAIT » N'EST PAS UNE
  //  PREUVE D'INVERSION.
  //
  //  L'appariement acceptait, pour toute porte dont le nom est un seul verbe
  //  (`TAT_WORT`), N'IMPORTE QUELLE soeur du meme repository dont le nom
  //  ressemble a un retour (`if (einWort) return true;`). Deux portes du meme
  //  magasin qui ne touchent pas la meme chose etaient donc declarees
  //  symetriques : `zuweisen` s'appariait au premier `…Zuruecknehmen` venu.
  //  Le registre portait le vert, et le nom seul le portait.
  //
  //  CE QU'ON MESURE A LA PLACE : les CHAMPS que chaque porte ecrit. Une
  //  porte et son retour touchent forcement la meme chose — l'une la pose,
  //  l'autre la reprend. On exige donc que les deux corps ecrivent au moins
  //  un champ commun. La paire DECLAREE (`@rueckweg <soeur>`) garde sa
  //  priorite : une declaration verifiee vaut mieux qu'une deduction.
  // ============================================================
  const geschwisterFelder = new Map(), geschwisterHin = new Map();   // …Hin : ce que chaque sœur déclare défaire (`@rueckweg`)
  for (const m of repo.methoden) {
    geschwisterHin.set(m.name, rueckwegErklaert(zeilen, m.zeile));
    const kp = korpusVon(m, zeilen, nz, objekte, funktionen);
    geschwisterFelder.set(m.name, felderVon(kp));
  }
  for (const m of repo.methoden) {
    const korpus = korpusVon(m, zeilen, nz, objekte, funktionen);
    if (!korpus.length) continue;
    const code = korpus.map((z) => z.code).join("\n");
    const tor = {
      porte: repo.exportName + "." + m.name,
      name: m.name,
      repository: repo.exportName,
      modul: modulVon(rel),
      datei: rel,
      zeile: m.zeile,
      // `eigenKoerper` = les lignes PROPRES de la porte (segment 0), pour que
      // la règle ① de `schreibt` cède à une mesure et non à une déclaration,
      // sans se laisser tromper par les méthodes sœurs sur-assemblées ici.
      // 05.11.2026 · lot L1 — …OU son corps PROPRE atteint une unité qui
      // écrit (`schreibHuelleVon`), hors des lectures déclarées `nurLesen`.
      schreibend: (schreibt({ name: m.name, koerper: korpus.map((z) => z.txt).join("\n"),
        eigenKoerper: korpus.filter((z) => !z.seg).map((z) => z.txt).join("\n") }, repo.nurLesen)
        && IDIOM.schreibMarke.test(code))
        || (!!huelle && !(repo.nurLesen && repo.nurLesen.has(m.name))
          && !!huelle.erreicht(p, repo.exportName, korpus.filter((z) => !z.seg).map((z) => z.code).join("\n"))),
      korpus,
      signatur: signaturVon(korpus),
      geschwister: namen,
      // BUGS-947 · JOSAN-V2-007 — les CHAMPS que chaque soeur ecrit, pour que
      // l'appariement d'un retour se mesure au lieu de se deviner sur le nom.
      geschwisterFelder, geschwisterHin,
      rueckwegErklaert: rueckwegErklaert(zeilen, m.zeile),
      // La carte des appuis qui consultent le verrou du mois (BUGS-947, L15).
      monatsPruefer,
      // Q-B1 — les trois marques neuves, contrôlées dans `kontrollenVon`.
      feststellung: feststellungErklaert(zeilen, m.zeile),
      leser: leserErklaert(zeilen, m.zeile, p, text),
      tatsache: tatsacheErklaert(zeilen, m.zeile),
      // La porte est-elle déclarée SANS domaine à l'export (`ohneWache`) ?
      ohneDomaene: (() => {
        const w = wachen.get(repo.exportName);
        return !!w && w.ohneWache.has(m.name);
      })(),
      // ============================================================
      //  16.10.2026 · BUGS-947 · L15 — UNE ECRITURE QUE LA PORTE NE JUGE PAS.
      //
      //  `seriellesRepository` et `mitWache` portent DEUX listes d'exclusion,
      //  et une methode qui y figure echappe a la garde du droit :
      //   · `nurLesen` : la methode sort de la file ET de la garde ;
      //   · `ohneWache` (dans `torWache`) : la file la garde, le droit non.
      //  Quand une telle methode ECRIT, son ecriture ne passe par AUCUN
      //  jugement de droit — ni au navigateur, ni (depuis la migration
      //  20261016090000) a la base, puisque sa cle doit alors sortir de la
      //  matrice sous peine de casser l'ecran.
      //
      //  MESURE DU 16.10, REFAITE EN FIN DE JOURNEE : **VINGT-SIX** methodes de
      //  ce genre ecrivent, sur **DOUZE** cles de `app_state`. J'avais ecrit
      //  « vingt-trois sur onze » plus tot dans le lot, et ce chiffre a vieilli
      //  dans ce commentaire sans que personne ne le remesure — y compris moi,
      //  qui l'ai relaye deux fois. Un chiffre dans un commentaire est une
      //  mesure DATEE, et celle-ci porte desormais sa date.
      //
      //  ET LES VINGT-SIX NE SONT PAS UNE SEULE POPULATION — c'est le partage
      //  qui compte pour qui posera les gardes (detail au RAPPORT-L15) :
      //    · 7 ne demandent RIEN : leur WRONG ACTOR est VERT, le droit est deja
      //      demande dans leur propre corps (`darfDateien`, `planRechtFehler`,
      //      `wache("korrekturAnfordern")`, `darfBerichteLesen`).
      //    · 9 sont `W0` : une cascade, appelee par une porte qui a DEJA
      //      verifie le droit (les cinq `mitarbeiterEntfernt` de l'Austritt,
      //      les quatre de `notation`). Leur donner une garde d'acteur
      //      casserait la cascade : le droit s'y demande chez l'appelant.
      //    · 5 sont `W2` : un geste systeme ou une cascade NOMMEE (migration,
      //      valeurs par defaut, storno).
      //    · 3 sont `W3`/`W4` : une FESTSTELLUNG (`geoeffnet`,
      //      `heruntergeladen` — refuser de constater, c'est faire taire le
      //      dossier) et un droit qui suit une TATSACHE du document.
      //    · **2 seulement sont `rot W1`** : aucun droit demande, aucune
      //      tolerance — `materialRepository.uebersicht` et
      //      `chatRepository.abteilungPosteingang`. Ce sont les deux que
      //      `nurLesenGarde` vient de rougir, et les deux seules ou « donner
      //      une garde » n'a pas besoin d'etre discute.
      //
      //  Ce drapeau les NOMME dans le registre, a
      //  cote de `schreibend` : la porte ecrit (c'est vrai, et le balayage
      //  l'a mesure), et personne ne demande son droit (c'est le defaut).
      //
      //  IL VOYAGE JUSQU'AU REGISTRE, a la difference d'`ohneDomaene` : le
      //  generateur de la campagne (scripts/v10/lauf4/kontrollen.mjs) a
      //  besoin de le lire pour ne pas exiger une FICHE DE FAITS d'une porte
      //  qui n'a pas de garde a interroger — les onze controles, eux, parlent
      //  tous du droit et du refus.
      // ============================================================
      ohneGarde: (() => {
        const w = wachen.get(repo.exportName);
        const ohneDomaene = !!w && w.ohneWache.has(m.name);
        const nurLesen = !!repo.nurLesen && repo.nurLesen.has(m.name);
        return ohneDomaene || nurLesen;
      })(),
      wacheAlias,
      fremdRecht,
      grundAmSchirm: grundAmSchirm(zeilen, m.zeile, SRC, m.name),
      glocken,
      gruendePruefer,
      // P5 — le primitif de la couche de donnees : CHAQUE appelant ecrit
      // son acte au Verlauf dans le domaine de ce depot. Lu, pas declare.
      primitivBelegt: (() => {
        if (modulVon(rel) !== "data") return null;
        const ruft = [...(rufer.get(repo.exportName + "." + m.name) || [])];
        if (!ruft.length) return null;
        const stamm = repo.exportName.replace(/Repository$/, "").slice(0, 4);
        if (stamm.length < 4) return null;
        const spur = new RegExp("logEreignis\\s*\\(\\s*\\{\\s*domaene\\s*:\\s*[\"']" + stamm);
        return ruft.every((f) => {
          try { return spur.test(readFileSync(join(RACINE, f), "utf8")); } catch { return false; }
        }) ? ruft.join(", ") : null;
      })(),
      rechtePruefer,
      monatsModul: monatsModule.has(modulVon(rel)),
      ohneSpur: ohneSpur.has(modulVon(rel) + "." + m.name),
      // La garde déclarée à l'export couvre cette porte — sauf si elle est
      // déclarée CASCADE, et alors l'appel est VÉRIFIÉ : un fichier d'un
      // autre module doit vraiment l'appeler, sinon la tolérance tombe.
      // ============================================================
      //  16.10.2026 · BUGS-947 · L15 · JOSAN-V2-016 — LA GARDE NE COUVRAIT
      //  PAS CETTE PORTE, ET TROIS CELLULES S'APPUYAIENT SUR ELLE.
      //
      //  `wache` ecartait deja la methode nommee dans `ohneWache` (la liste
      //  de `torWache`). Elle ne regardait PAS `nurLesen`, l'autre liste
      //  d'exclusion — celle de `seriellesRepository`, qui sort la methode de
      //  la file ET de la garde. Les trois controles de droit lisent
      //  `tor.wache` en premier et rendent vert sur sa seule declaration :
      //  une porte declaree `nurLesen` qui ECRIT recevait donc trois verts de
      //  droit sur une garde qui ne la couvre pas. Le registre portait meme
      //  la contradiction a un champ de distance : `ohneGarde: true` a cote
      //  de `GOOD ACTOR: gruen`.
      //
      //  C'EST LE SENS COUTEUX de l'erreur : un faux rouge coute du temps, un
      //  faux vert coute un defaut vivant. Et il ne s'agit pas de mieux
      //  chiffrer une regex — la declaration qui tranche est DEJA lue par
      //  `ohneGarde` deux champs plus haut ; il suffit que le verdict en
      //  DECOULE.
      //
      //  MESURE DU 16.10, avant / apres, cellule par cellule sur les 7392 :
      //  SIX cellules bougent, sur les DEUX seules portes dont un vert de
      //  droit s'appuyait sur la declaration de garde
      //  (`materialRepository.uebersicht` : `kv.uebersicht` ecrit
      //  `sSet(MATERIAL_KEY, neu)` quand le fond des stammdaten a bouge ;
      //  `chatRepository.abteilungPosteingang` : `chatIndexEintragen` repare
      //  l'index et l'ECRIT). Les 38 autres verts de droit des 26 portes sans
      //  garde ne bougent pas : leur preuve n'est pas la garde, c'est un
      //  predicat de droit DANS leur corps (`darfDateien(drole)`,
      //  `planRechtFehler`, `wache("korrekturAnfordern")`) — et un elargisse-
      //  ment qui les aurait rougies aurait rougi 38 fois a tort.
      //
      //  AUCUNE TOLERANCE ICI, exprès : `duldung` (W0 / W2) ne s'ouvre que
      //  pour `ohneWache`, la liste qui dit « la file garde, le droit non ».
      //  `nurLesen` dit autre chose : « cette methode ne doit rien ecrire ».
      //  Quand elle ecrit, la declaration est FAUSSE, et tolerer le vert
      //  serait cacher exactement ce qu'on cherche.
      // ============================================================
      wache: (() => {
        const w = wachen.get(repo.exportName);
        if (!w) return null;
        if (w.ohneWache.has(m.name)) return null;
        if (repo.nurLesen && repo.nurLesen.has(m.name)) return null;
        return w;
      })(),
      // La TOLÉRANCE, et sa preuve. `W0` : un autre fichier de CODE joue
      // cette porte (jamais un écran — un écran ne juge pas un droit à la
      // place d'une porte). `W2` : un geste système, que son NOM dit.
      duldung: (() => {
        const w = wachen.get(repo.exportName);
        if (!w) return null;
        if (!w.ohneWache.has(m.name)) return null;
        const ruft = [...(rufer.get(repo.exportName + "." + m.name) || [])]
          .filter((f) => /\.js$/.test(f) && !/hooks\.js$/.test(f)
            && !istSaatDatei(f));
        if (ruft.length) return "W0";
        return IDIOM.systemTor.test(m.name) ? "W2" : null;
      })(),
    };
    tor.kontrollen = kontrollenVon(tor);
    delete tor.signatur; delete tor.geschwister; delete tor.geschwisterHin; delete tor.name; delete tor.rueckwegErklaert;
    delete tor.grundAmSchirm; delete tor.glocken; delete tor.gruendePruefer;
    delete tor.rechtePruefer; delete tor.primitivBelegt; delete tor.monatsPruefer;
    delete tor.wache; delete tor.duldung; delete tor.monatsModul; delete tor.ohneSpur;
    delete tor.feststellung; delete tor.leser; delete tor.tatsache; delete tor.ohneDomaene;
    // `ohneGarde` ne dit quelque chose que d'une porte qui ECRIT : sur une
    // lecture, « sans garde » est la normale et n'apprend rien.
    if (!tor.schreibend) delete tor.ohneGarde;
    delete tor.wacheAlias; delete tor.fremdRecht;
    if (!opt.mitKorpus) delete tor.korpus;   // le corps ne va pas au registre : 450 ko deviendraient 12 Mo
    raus.push(tor);
  }
  return raus;
}

export const zaehle = (tore) => {
  const s = { portes: tore.length, gruen: 0, rot: 0, ohne: 0 };
  for (const t of tore) for (const k of KONTROLLEN) {
    const st = (t.kontrollen[k] || {}).stand;
    if (st === "gruen") s.gruen++; else if (st === "rot") s.rot++; else s.ohne++;
  }
  return s;
};
/** L'EMPREINTE DES CRITÈRES. La mémoire du registre ne vaut que pour un jeu
 *  de critères donné : si un idiome change (la maison se dote d'une garde
 *  nommée de plus, un mot de refus change), comparer l'ancien registre au
 *  nouveau accuserait le CODE d'une régression qui n'est que dans la RÈGLE.
 *  Le registre porte donc l'empreinte de la règle qui l'a écrit, et la garde
 *  du banc ne parle que quand elle compare deux mesures comparables. */
export const KRITERIEN = JSON.stringify({
  kontrollen: KONTROLLEN,
  idiome: Object.fromEntries(Object.entries(IDIOM).map(([k, v]) => [k, v.source])),
  tatSuffix: TAT_SUFFIX.source, tatWort: TAT_WORT.source,
  // 01.10.2026 · Q-B1 — les marques lues au-dessus d'une porte, et les deux
  // formes de garde apprises : la règle a changé, l'empreinte le dit.
  marken: ["@rueckweg", "@grund-am-schirm", "@feststellung", "@leser", "@recht-folgt-tatsache"],
  // 15.10.2026 (K12, sur une mesure de K1) — `nurLesenKommentiert` : une
  // déclaration `nurLesen` SÉPARÉE DE SON ACCOLADE PAR UN COMMENTAIRE est
  // désormais lue (g8, forme (a), borne structurelle au lieu d'un motif
  // collé). La règle de lecture a donc changé, et l'empreinte le dit : sans
  // cela, la garde de mémoire refuserait le registre neuf, parce que
  // `chatRepository.abteilungPosteingang` passe d'écriture à LECTURE et que
  // ses onze contrôles passent de « gruen » à « ohne » — une perte de vert
  // VOULUE, et non une régression. Mesuré : portes d'écriture 513 → 512,
  // lectures 159 → 160, et AUCUNE cellule des colonnes banc et écran ne
  // change (PASS 2 099, FAIL 466, BLOCKED 3 042, ohne Objekt 175).
  gelernt: ["wacheAlias", "fremdRecht", "nurRepli", "nurLesenKommentiert",
    // ============================================================
    //  16.10.2026 · BUGS-947 (L15) — LA REGLE DE LECTURE A CHANGE, ET
    //  L'EMPREINTE LE DIT. Sans ces mots, la garde de memoire du banc
    //  refuserait le registre neuf comme une REGRESSION, alors que les verts
    //  perdus sont des verts VOULUS : ils ne prouvaient rien.
    //
    //  · `jsxGesehen` (JOSAN-V2-003) — tout ce que l'outil DEDUIT de la
    //    source lit desormais les .jsx : les modules que la cloture du mois
    //    gouverne (le module `legacy` entre), les predicats de droit, les
    //    validateurs de motif. Aucune porte neuve : mesure faite avant
    //    d'elargir, aucun .jsx n'exporte de magasin.
    //  · `zweiterKlickZustand` (JOSAN-V2-004) — une garde d'EXISTENCE
    //    (`if (!alt) throw`) ne compte plus comme garde de second clic ; la
    //    condition doit interroger ce qui a CHANGE au premier clic. Mesure :
    //    DOUBLE CLICK 0 rouge -> 228.
    //  · `kennungStabil` (JOSAN-V2-004) — l'idempotence ne se lit plus dans
    //    la PRESENCE du mot `id:` mais dans une ADRESSE stable ; une identite
    //    fabriquee a l'ecriture sur une porte qui empile est rouge (I2).
    //    Mesure : IDEMPOTENCE 1 rouge -> 33.
    //  · `rueckwegGemessen` (JOSAN-V2-007) — un retour ne s'apparie plus sur
    //    le NOM seul : la soeur doit ecrire au moins un champ que cette porte
    //    ecrit. Mesure : 2 rouges, inchange — la faille existait, aucun vert
    //    vivant ne s'y appuyait.
    //  · `fassadeSchreibt` (JOSAN-V2-015) — une facade declaree `nurLesen`
    //    dont le corps propre n'est QU'UNE delegation compte comme ecriture
    //    quand le delegue ecrit. Mesure : portes d'ecriture 513 -> 514,
    //    lectures 159 -> 158 (`materialRepository.uebersicht`).
    //  · `monatSoeur` (mesure de L09, cette nuit) — le verrou du mois se lit
    //    aussi dans une fonction d'appui que la porte APPELLE, et dont le
    //    corps consulte le verrou (`monatsPrueferVon`, carte dressee sur les
    //    definitions). Factoriser le calcul du mois ne fait plus disparaitre
    //    une porte de la surveillance. Mesure : 14 noms d'appuis, DEUX
    //    bascules, les deux « ohne » -> « gruen »
    //    (`durchfuehrungRepository.setzen`, `kontrolleRepository.setzen`,
    //    qui atteignent `abschlussRepository.istGeschlossen` par
    //    `korrekturKontext`), verts 4007 -> 4009, rouges inchanges a 61.
    //    AUCUN vert perdu : une regle qui ne fait que VOIR PLUS ne peut pas
    //    en perdre, et la garde ② bis ci-dessous le verifie au lieu de le
    //    croire.
    // ============================================================
    //  · `appuiOhneFenster` (mesure de la coordination sur l'arbre des seize
    //    lots) — les cartes des predicats de droit et des validateurs de motif
    //    ne lisent plus une definition sur une FENETRE DE N LIGNES BRUTES : le
    //    corps se borne aussi par ses accolades. `darfZoneUnterschreiben`
    //    portait son marqueur a +39 lignes, DANS la fenetre de 40 a une ligne
    //    pres ; onze lignes de commentaire ajoutees par L05 l'ont pousse a
    //    +50, et `dokumentAblage.unterschreiben` a perdu WRONG ACTOR et LIVE
    //    RIGHT REMOVED alors que sa garde n'avait pas bouge. Union des deux
    //    lectures : aucun nom perdu, 65 -> 65 sur ma base.
    //  · `nurLesenGarde` (JOSAN-V2-016) — les trois controles de droit ne
    //    rendent plus vert sur la DECLARATION d'une garde qui ne couvre pas
    //    la porte : `wache` ecarte desormais la methode nommee dans
    //    `nurLesen` comme elle ecartait deja celle de `ohneWache`. Mesure
    //    cellule par cellule sur les 7392 : CINQ bougent, sur deux portes.
    //    `materialRepository.uebersicht` GOOD ACTOR gruen -> rot (A1),
    //    WRONG ACTOR gruen -> rot (W1), LIVE RIGHT REMOVED gruen -> ohne
    //    (V1) ; `chatRepository.abteilungPosteingang` WRONG ACTOR gruen ->
    //    rot (W1), LIVE RIGHT REMOVED gruen -> ohne (V1). Son GOOD ACTOR
    //    TIENT, et c'est la preuve que la regle ne rougit pas en bloc : il
    //    recoit `drole` dans sa signature, donc la porte sait qui agit meme
    //    sans la garde. Les 38 autres verts de droit des 26 portes marquees
    //    `ohneGarde` ne bougent pas non plus : leur preuve est un predicat
    //    DANS leur corps, pas la garde.
    //  · `reinerEntscheid` (meme mesure) — un validateur de motif se reconnait
    //    aussi a son CORPS : une fonction exportee, de premier niveau, nommee
    //    en minuscule, dont le manque de motif est refuse sur-le-champ par un
    //    objet de refus ou une levee. `zuruecknehmenEntscheid` (L11) ne finit
    //    par aucun des trois suffixes de la regle d'avant. Mesure : +1 nom sur
    //    ma base (`korrekturEintrag`, un validateur que le nom seul cachait),
    //    +1 de plus sur l'arbre des seize lots, aucun nom perdu.
    //  · `korpusOhneRang` (L09) — le corpus d'une porte ne depend plus du
    //    RANG DE DECLARATION de ses fonctions d'appui, et la preuve ne
    //    s'arrete plus sur un relais. Voir le commentaire de `korpusVon`.
    //  · `harteLoeschung` (constat de L07, 16.10, mesure par EXECUTION) — une
    //    garde d'EXISTENCE devant une suppression DURE compte de nouveau comme
    //    garde de second clic : quand le premier clic RETIRE la piece,
    //    l'absence EST ce qu'il a change. Deux conditions, parce que la forme
    //    directe exemptait trois portes de trop : la garde doit interroger la
    //    piece TROUVEE PAR LA CLEF (pas un parametre d'entree) et le retrait
    //    doit etre INCONDITIONNEL. Mesure : SIX cellules de ⑦, `rot` D1 ->
    //    `gruen` ; les deux vrais rouges du meme constat restent rouges ;
    //    verts 4011 -> 4017, rouges 67 -> 61, `ohne` inchange a 3314. Voir
    //    `harteLoeschung`.
    //  · `anhaengenGeklammert` (16.10, en cherchant le constat de L11) — un
    //    empilement ecrit defensivement, `[...(x || []), neuf]`, n'est plus
    //    invisible a ⑧ : le motif d'avant exigeait une LETTRE apres les trois
    //    points. Deux portes se declaraient remplacantes (`ohne` I0) alors que
    //    le banc de la maison les mesure empilantes. Lu par ⑧ seul, et le
    //    commentaire de `haeuftAn` dit pourquoi (⑪ fabriquerait dix-sept faux
    //    verts). Mesure : SIX cellules, toutes de `ohne` vers `rot` — ⑧ deux
    //    (I0 -> I2), ⑦ quatre (D4 -> D1) ; rouges 61 -> 67, `ohne`
    //    3320 -> 3314, verts INCHANGES a 4011, aucun vert perdu ni gagne.
    // ============================================================
    "jsxGesehen", "zweiterKlickZustand", "kennungStabil", "rueckwegGemessen",
    "fassadeSchreibt", "monatSoeur", "appuiOhneFenster", "reinerEntscheid",
    "korpusOhneRang", "anhaengenGeklammert", "harteLoeschung", "nurLesenGarde",
    //  · `monatErreichbar` (25.12.2026, A6) — le nom d'un appui au verrou du mois ne vaut que la ou il s'atteint
    //    (son fichier, ou une exportation) : `monatsPrueferVon`. Mesure : seize verts faux ecartes avant d'entrer
    //    (messagerie, Audit-Mappe, regle des documents), CINQ verts faux retires (nachtragTerrain, dont `pruefen`
    //    juge le DROIT et portait le nom d'un autre `pruefen`).
    "monatErreichbar",
    //  · `rueckwegGrenze` (18.10, train 4) — la declaration @rueckweg ne
    //    deborde plus sur la porte voisine : la lecture remonte depuis la
    //    porte, traverse vides et commentaires, et la premiere ligne de CODE
    //    la borne. Mesure : SEPT verts RÜCKWEG retires, tous HERITES d'une
    //    pile de transferts d'une ligne (stellungnahmeAntworten et
    //    stellungnahmeStatus sous la marque d'ereignisEntscheiden ;
    //    bestaetigen, ablehnen et erinnern sous celle de markAlleGelesen ;
    //    tauschKollegeAntwort, qrEinzelKategorieSetzen, verbrauchsartSetzen
    //    et rueckgabeNeuEntscheiden sous leurs voisines) ; et « neuEntscheiden »
    //    entre dans selbstUmkehr (R2), une porte qui re-decide se defait
    //    d'elle-meme, comme la Schuldfrage.
    "rueckwegGrenze",
    //  · `einzeilerEigen` (04.11.2026, Business-Audit, AUD-GATE-SWEEP) — une
    //    fonction d'appui d'UNE ligne s'arrete a sa ligne (`hilfsFunktionen`,
    //    `j >= i`) au lieu d'emprunter le corps de la fonction qui la suit :
    //    `j > i` laissait `const laden = async () => …;` courir sur les 220
    //    lignes suivantes et preter a la porte la cloche de `varianteAnnehmen`,
    //    le motif de `lehreSchliessen`, le compteur d'`akteZaehlerSchreiben`.
    //    Elle COMPTE pour une ligne (`bis >= i`) : son texte est sa definition
    //    entiere (`findeL = (l, id) => l.find(…)`, `laden = () => sGet(…)`).
    //    Mesure contre le registre ee62f61fb : TROIS vrais rouges reveles et
    //    corriges dans le code (nachfassen D1, aktenRepository.setzen D1 ;
    //    lehreSchreiben I1 n'en etait un que si la ligne unique ne comptait
    //    pas — `findeL` la porte), puis SEPT verts herites retires, tous
    //    devenus `ohne` : MISSING REASON x5, NOTIFICATION x1, IDEMPOTENCE x1
    //    (DOUBLE CLICK d'akten et de nachfassen : verts sur leur PROPRE garde).
    //    Registre : 714 portes, verts 4432, rouges 14, ohne 3408.
    "einzeilerEigen",
    //  · `frischeLesung` (04.11) — ⑦ retire `&& !frischGelesen(…)` d'une
    //    condition avant de la juger : la garde de la lecture tombee (S061-5)
    //    est une garde d'ABSENCE, pas une garde de second clic. Mesure : trois
    //    preuves ⑦ fausses (lehreSchreiben, lehreSchliessen, lehreWiederoeffnen,
    //    toutes a « speicher_stumm ») remplacees par la vraie garde de chaque
    //    porte ; aucun vert perdu, aucune autre cellule ne bouge.
    "frischeLesung",
    //  · `gelesenQuittung` (05.11) — la porte nommee exactement `gelesen` est
    //    une quittance de lecture (AUDIT ohne P2, Q8). Une seule porte de ce
    //    nom dans le depot : dispoNachrichtenRepository.gelesen.
    "gelesenQuittung",
    //  · `schreibHuelle` (05.11, lot L1, constat S1) — `schreibend` se mesure
    //    aussi à travers les façades : une porte non déclarée `nurLesen` dont
    //    le corps PROPRE atteint une unité qui écrit (point fixe sur les
    //    fonctions, objets locaux, `this.`, tables de backends — `tables`
    //    compris —, magasins exportés d'autres fichiers, état muté par un
    //    backend rangé) ÉCRIT ; et `methodenVonObjekt` (g8) ne ferme plus une
    //    méthode avant la fin de sa liste de paramètres. Mesure contre
    //    fb5a9e030 : portes d'écriture 545 -> 572, les 21 portes du constat S1
    //    et six autres, chacune lue à sa ligne d'écriture ; aucune cellule
    //    d'une porte non reclassée ne bouge ; verts 4469 -> 4559, rouges
    //    0 -> 47, tous sur les 27 reclassées.
    "schreibHuelle",
    //  · `importNackt` (17.11.2026, LOHN, décision CTRL a) — la coque d'écriture suit AUSSI une fonction NUE
    //    importée par son nom d'un fichier relatif, quand cette fonction est le passe-plat d'un magasin exporté
    //    par ce fichier (son corps appelle `<objetBrut>.<méthode>(`). Deux portes de la maison ont cette forme :
    //    `istzeitBestaetigungRepository.antwortDurchIstzeit` (→ `bestaetigungAntwortRoh`) et
    //    `lohnSammelRepository.sammelZuruecknehmen` (→ `freigabeZuruecknehmenRoh`), jusque-là rangée « lecture »
    //    alors qu'elle reprend des Freigaben. Mesure contre c046ac6de7 : portes d'écriture 611 -> 612, cette
    //    seule porte ; la règle NON bornée (toute fonction importée) en reclassait cinq, dont une lecture.
    "importNackt",
    //  · `einStufe` (M9, 01.12.2026, lot g ⑤) — une porte qui DÉLÈGUE nue à une fonction importée d'un fichier
    //    relatif dont le corps porte LUI-MÊME une marque d'écriture (sSet, sRemove, …) écrit par elle. UN niveau :
    //    seule la marque directe de la fonction appelée compte, pas ce qu'elle appelle. Mesure contre
    //    9b4f195738 (m3/train60) : portes d'écriture 614 -> 615, cette seule porte —
    //    `verwaltungRepository.psaArtikelAusgabeBuchen` (→ `psaArtikelAusgabeBuchenKv`, psaAusgabeBestand.js) ;
    //    aucune autre porte ne change de classement.
    "einStufe",
    //  · `spiegelHelfer` (14.11.2026, train 41 · P1 P25, preuve demandee par
    //    M4 …upei) — UNE PREUVE QUI NE TOURNE PAS N'EST PAS UNE PREUVE. Les
    //    lignes d'une fonction d'appui que la facade n'appelle QUE sous
    //    `dualSchreiben()` — le miroir best-effort vers les tables, faux par
    //    defaut (storage.js:1810) — sont ecartees de la recherche d'ADRESSE
    //    STABLE de ⑧, et d'elle seule. Deux portes citaient le mot `upsert`
    //    d'un tel miroir : `lohnRepository.konfigSetzen` (lohn:104, le miroir
    //    `app_config`) et `fuhrparkRepository.einstellungenSpeichern`
    //    (fuhrpark:1677, le meme). Le COMPORTEMENT, lui, ne depend pas du
    //    miroir, et le banc P25 (@ce7065b35f, `dualSchreiben: () => false`)
    //    le mesure : deux fois le meme patch, magasin inchange, aucune
    //    seconde ligne de journal, une seule clef. Les deux portes ecrivent
    //    la clef ENTIERE (sSet(LOHN_KONFIG_KEY, neu) ; sSet(FUHRPARK_KEY,
    //    { ...S, einstellungen })) : le juste verdict est `ohne` I0, pas un
    //    vert cite a une ligne morte. Mesure : DEUX cellules, les deux de
    //    `gruen` vers `ohne` ; verts 4775 -> 4773, `ohne` 3473 -> 3475,
    //    rouges INCHANGES a 68, aucune autre cellule ne bouge.
    //    CE QUE JE NE SAIS PAS, et qui est au rapport : ⑦ de ces deux memes
    //    portes est vert en citant la ligne de GARDE du miroir (lohn:680,
    //    fuhrpark:1726, `if (dualSchreiben())`). Le fait est mesure ; savoir
    //    si ce vert-la est faux demande sa propre mesure, que personne n'a
    //    faite. Il n'est donc pas touche ici — il est NOMME.
    "spiegelHelfer", ...(REFUS_AM_ZUSTAND_ENV ? ["refusAmZustand"] : [])],   // n°607 : nommé seulement sous AN
});

// ------------------------------------------------------------
//  LA LIGNE DE COMMANDE — montrer, jamais écrire. Le registre n'est écrit
//  que par le banc : un outil qui écrit écrase (leçon K-1750).
// ------------------------------------------------------------
function zeigeTor(name) {
  const tore = balayen(SRC, { mitKorpus: true });
  const t = tore.find((x) => x.porte === name)
    || tore.find((x) => x.porte.toLowerCase().includes(name.toLowerCase()));
  if (!t) { console.log("Keine solche Tür: " + name); return; }
  console.log("=== " + t.porte + "  " + t.datei + ":" + t.zeile + "  [" + t.modul + "]"
    + (t.schreibend ? "  SCHREIBT" : "  nur Lesen"));
  for (const k of KONTROLLEN) {
    const c = t.kontrollen[k] || {};
    console.log("  " + k.padEnd(20) + (c.stand || "?").padEnd(6)
      + String(c.zeile || "").padStart(5) + "  " + (c.beleg || GRUENDE[c.grund] || ""));
  }
  console.log("--- Korpus (was das Kehren sieht) ---");
  for (const z of t.korpus) console.log(String(z.nr).padStart(5) + " | " + z.txt);
}

function main(argv) {
  const iTor = argv.indexOf("--tor");
  if (iTor >= 0) return zeigeTor(argv[iTor + 1] || "");
  const tore = balayen();
  const summe = zaehle(tore);
  const iRot = argv.indexOf("--rot");
  if (iRot >= 0) {
    const nur = argv[iRot + 1] || "";
    let gezeigt = 0;
    for (const t of tore) for (const k of KONTROLLEN) {
      const c = t.kontrollen[k] || {};
      if (c.stand !== "rot") continue;
      if (nur && !k.toLowerCase().includes(nur.toLowerCase())) continue;
      gezeigt += 1;
      console.log(k.padEnd(20) + (c.grund || "").padEnd(4) + t.porte.padEnd(52)
        + t.datei + ":" + t.zeile);
    }
    // ------------------------------------------------------------
    //  01.10.2026 · LE CODE DE SORTIE NE JUGEAIT RIEN (mesuré par l'agent S1).
    //
    //  Ce script n'appelait `process.exit` NULLE PART : `--rot` rendait donc 0
    //  en imprimant des rouges, et une consigne qui dit « lis le code de sortie
    //  nu, sans tube » obtenait un vert sur deux portes rouges. Deux agents et
    //  une fenêtre ont lu ce 0 le même matin. Un instrument dont le verdict
    //  n'est pas dans son code de sortie est un faux vert en attente.
    //
    //  Désormais : 0 quand aucune porte ne sort, 1 quand au moins une sort. La
    //  SORTIE reste la même, donc rien de ce qui la lit ne change de sens.
    // ------------------------------------------------------------
    if (gezeigt > 0) {
      console.log(`\n${gezeigt} ligne(s) rouge(s) : code de sortie 1.`);
      process.exitCode = 1;
    }
    return;
  }
  // BUGS-947 · JOSAN-V2-003 — `--ohne-tor` : les fichiers qui ECRIVENT sans
  // porter de porte. Le balayage n'a rien a leur demander, donc ils ne
  // paraissent ni verts ni rouges : c'est pour cela qu'il faut les COMPTER a
  // cote du total, sinon « 3732 verts » se lit comme une couverture.
  if (argv.includes("--ohne-tor")) {
    const liste = schreibtOhneTor(SRC);
    for (const f of liste) console.log(f);
    console.log(`\n${liste.length} fichier(s) ecrivent sans porter de porte : hors des onze controles.`);
    if (liste.length > 0) process.exitCode = 1;
    return;
  }
  const proKontrolle = {}; const proModul = {};
  for (const t of tore) for (const k of KONTROLLEN) {
    if ((t.kontrollen[k] || {}).stand !== "rot") continue;
    proKontrolle[k] = (proKontrolle[k] || 0) + 1;
    proModul[t.modul] = (proModul[t.modul] || 0) + 1;
  }
  // `ohneTor` voyage AVEC le total : un compte de verts qui ne dit pas ce
  // qu'il n'a pas regarde n'est pas une mesure, c'est une impression.
  const ohneTor = schreibtOhneTor(SRC).length;
  console.log(JSON.stringify({ summe: { ...summe, ohneTor }, proKontrolle, proModul }, null, 1));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main(process.argv.slice(2));
