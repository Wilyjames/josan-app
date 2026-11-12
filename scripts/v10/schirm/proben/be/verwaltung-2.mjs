// ============================================================
//  BLOC BE · verwaltung · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste —
//  ou quand le jouer detruirait un objet du monde.
//
//   S83  verwaltung-dokument-pruefen  Unterlagenkasten › « ✓ geprüft / ? unklar / ✕ ungültig » — le contrôle
//   S84  verwaltung-dokument-entfernen-retour  Unterlagenkasten › 🗑 retirer et ↩ rendre un document
//   S84  verwaltung-dokument-endgueltig  Archivierte Dokumente › « 🗑 Endgültig löschen » — la purge Art. 17 DSGVO
//   S84  verwaltung-radare-dokumente  Dokumente & Scheine › les deux radars — « Wer ist nicht planbar » / « Läuft demnächst ab »
//   S85  verwaltung-schulung-anlegen  Schulungen › « ＋ Schulung »
//   S85  verwaltung-schulung-bezahlt  Schulungen › « ⏳ offen — bezahlt? » — marquer réglé
//   S85  verwaltung-schulung-loeschen-retour  Schulungen › 🗑 entfernen et ↩ wiederherstellen
//   S86  verwaltung-urlaub-vorlage  Urlaub-Verwaltung › « 📤 Vorlage hochladen » — le formulaire officiel
//   S86  verwaltung-urlaubskonto-bearbeiten  Urlaub-Verwaltung › « ✎ bearbeiten » — corriger le compte de congés
//   S86  verwaltung-verfall-aufheben  Urlaub-Verwaltung › « ↩ Verfall aufheben » — démentir une péremption
// ============================================================
//
//  CE QUE CE LOT S INTERDIT, ET CE QU IL REND A LA PLACE.
//
//  LA REGLE (ordre de le propriétaire du 13.09, « ne pas effacer les donnees de
//  test »). Le staging porte la campagne VT2609 : quinze Mitarbeiter, sept
//  Baustellen, des Schichten, des Nachweise, des decisions de paie. Une
//  recette a le droit de defaire CE QU ELLE A FABRIQUE ELLE-MEME, sous une
//  marque qui n appartient qu a elle. Elle n a PAS le droit de supprimer,
//  ecraser, defaire ou rouvrir un objet TROUVE — ni pour jouer la fonction,
//  ni pour se fabriquer une precondition. Quand la fonction elle-meme
//  detruirait un objet trouve, le geste rend BLOCKED en NOMMANT ce qui
//  manquerait pour le jouer sans degat. Un BLOCKED honnete vaut mieux qu un
//  vert paye par une donnee detruite.
//
//  TROIS GESTES SONT DONC BLOCKED PAR CONSTRUCTION, ET NON PAR ACCIDENT :
//   · `verwaltung-urlaub-vorlage`. La porte `urlaubVorlageSetzen`
//     (`urlaubVorlageSetzen`, repository.js l.2048-2057 le 23.09) garde UN SEUL modele : `{ ...S, urlaubVorlage:
//     neu }`. Televerser le PNG de la recette effacerait le formulaire
//     officiel de demande de conge de TOUTE la maison, et l ecran n expose
//     que le `fname` de l ancien — jamais son `fileId`, donc aucun retour
//     n est possible depuis le navigateur. Le geste lit l ecran et s arrete
//     la. (Avant le 17.09 il televersait pour de bon, et rendait PASS.)
//   · `verwaltung-urlaubskonto-bearbeiten` quand l Anspruch du compte vient
//     du CONTRAT. `start(m)` prerempli le champ avec le droit derive et
//     envoie `basis.anspruch = ""` ; `urlaubSpeichern` (l.1633) fait
//     « `const b = zahlOderNull(basis[name]); if (b == null) return saisie` » :
//     la valeur derivee est alors MATERIALISEE en saisie manuelle, et
//     `urlaubAnspruchAnzeige` (logic.js l.960) cesse pour toujours de dire
//     « (aus Vertrag) ». Le geste ne se joue donc que sur une ligne dont
//     l Anspruch est DEJA saisi a la main — la cellule le dit sans un mot
//     traduit : son attribut `title` est vide dans ce cas, rempli dans
//     l autre (VerwaltungBereich.jsx l.1515).
//
//   · `verwaltung-verfall-aufheben`, DEPUIS LE 23.09.2026. Il retirait la
//     marque `uebertragVerfallGebucht[jahr]` puis la faisait reposer par un
//     aller-retour d ecran, et rendait PASS. Mesure : la marque porte l INSTANT
//     du booking, le bandeau l affiche (`berlinZeit((vw.uebertragVerfallGebucht || {})[now.getFullYear()])`),
//     et la porte qui la repose, `uebertragVerfallBuchen`, ecrit
//     « { ...marken, [j]: new Date().toISOString() } » — elle n accepte aucun
//     horodatage. Le rebooking REMPLACE donc une donnee figee de la campagne
//     par celle du jour : c est une destruction, pas un retour. L ecran protege
//     d ailleurs ce que la recette defaisait (`const verfallAufgehoben = useRef(new Set())`,
//     pose parce que « le bandeau reapparaissait avec un horodatage neuf »), et
//     le retrait envoie en plus une cloche `dispo:verwaltung` que rien ne
//     reprend. Le geste LIT le bandeau et s arrete la.
//
//  CE QUE LE LOT FABRIQUE, ET CE QU IL EN FAIT ENSUITE.
//
//  1) LES PRECONDITIONS SE FABRIQUENT A L ECRAN, ET LE LOT LES REPREND.
//     « Prüfen », « entfernen », « wiederherstellen » et « endgültig löschen »
//     exigent tous un DOCUMENT. Le lot n en emprunte AUCUN au monde joue : il
//     en depose un a lui, sur M15, avec une NOTIZ qui le nomme
//     (`VT2609-BE-DOK`). Le nettoyage du `finally` — archiver, puis
//     « Endgültig löschen » — ne part que sur la piece que CE geste a deposee,
//     il exige UN SEUL identifiant neuf dans la corbeille, et il verifie que la
//     ligne neuve porte bien le TYPE depose ; a la moindre ambiguite il
//     s abstient et le dit dans `lu.aufraeumen`.
//     23.09.2026 — ET IL NE SE DIT PLUS DANS UN COIN. Quand le nettoyage a
//     ARCHIVE la piece sans pouvoir la purger, le geste ne peut plus rendre
//     PASS : `mitAufraeumen` renverse le verdict en FAIL et nomme la piece
//     restee a la corbeille, le mois a rouvrir et le geste qui la purge. Un
//     vert paye par un monde ampute est la faute que ce chantier corrige.
//     ET LA PIECE D UN TOUR PRECEDENT NE SE TOUCHE PLUS SUR UNE DATE SEULE :
//     `typKorroboriert` exige que son TYPE soit un de ceux que la recette a le
//     droit de deposer avant qu un « ↩ » ou un « 🗑 Endgültig löschen » ne
//     soit clique. Une echeance n est pas une identite, et la purge est
//     irreversible.
//
//  1 bis) 17.09.2026 — ET IL N ARCHIVE PLUS CE QU IL NE POURRAIT PAS PURGER.
//     Les deux portes de retour du document, `dokumentWiederherstellen`
//     (repository.js l.900) et `dokumentEndgueltigLoeschen` (l.821), appellent
//     `monatsWache(alt.deletedAt)` — et `deletedAt` est l INSTANT DU RETRAIT,
//     donc le mois COURANT. Le mois 2026-10 a ete ferme par accident sur ce
//     staging (lot gf-3) : le ↩ du second tour a ete refuse, et la piece de la
//     recette est restee a la corbeille, sans chemin de retour. Trois
//     consequences, toutes ecrites dans le code de ce fichier :
//      · `MONAT_OFFEN` retient ce que la premiere porte de retour a repondu
//        dans ce lauf ; tant qu elle a refuse, plus rien n est archive — la
//        piece reste ACTIVE sur le dossier, avec sa Notiz, et le geste suivant
//        la REPREND (`schon_da`) au lieu d en deposer une seconde. Entre deux
//        imperfections on garde celle qui se rattrape. Tant qu AUCUNE porte de
//        retour n a encore repondu dans le lauf, la meme prudence s applique :
//        on n archive pas ce qu on ne sait pas pouvoir purger. En monde sain,
//        c est `verwaltung-dokument-endgueltig` qui emporte la piece a la fin.
//      · `archivUnsere` cherche, AVANT tout depot, la piece qu un tour
//        precedent a laissee a la corbeille. La corbeille n affiche pas la
//        Notiz (VerwaltungBereich.jsx l.956-995) : on la reconnait a son
//        ECHEANCE, `DOK_ABLAUF`, choisie hors de toute fenetre de la campagne
//        exactement pour cela — et comparee sur les CHIFFRES, parce que `tag()`
//        ecrit « 26.11.27 » et non « 26.11.2027 ». UNE SEULE ligne peut
//        correspondre : a deux, aucun bouton n est clique. Ce sont des boutons
//        de purge.
//      · un refus de mois clos rend BLOCKED en NOMMANT le profil et le geste
//        qui le levent : la chefin (ou master, ou lohn — l ancre dans
//        src/lib/roles.js est la ligne `abschluss: { label: "Monatsabschluss"`)
//        rouvre le mois en deux temps sur Lohn > Monatsabschluss, motif
//        obligatoire (l ancre cote porte est `monatOeffnenSicherung`, appele
//        par src/modules/abschluss/repository.js).
//
//  1 ter) 17.09.2026 — UN GESTE REJOUE REPART D UN ETAT CONNU. L ecran n offre
//     que les etats que la piece N A PAS (VerwaltungBereich.jsx l.930-932 :
//     chaque bouton sous `pr !== <son etat>`). Un tour arrete apres « ? unklar »
//     laisse donc la piece « unklar » — et le tour suivant ne trouvait plus le
//     bouton « ? » et rendait BLOCKED sur une porte qui marche.
//     `verwaltung-dokument-pruefen` ramene donc la piece a « ✓ geprüft » avant
//     de jouer (l etat qui offre les deux autres boutons, et le seul qui ne
//     demande pas de motif), et l etape est ecrite dans `lu.etappen`.
//
//  2) LE TYPE DU DOCUMENT NE SE PREND PLUS « AU PREMIER VENU ». Le catalogue
//     porte des types `pflicht` et des types qui sont `Voraussetzung` pour des
//     fonctions : un document non geprüft d un tel type rend l homme NICHT
//     PLANBAR et bloque sa paie (fiche S83 : « un document non geprüft bloque
//     maPlanbar exactement comme un document expire »). Le lot lit donc le
//     registre « 🗂️ » et ne retient qu un type qui ne ferme PERSONNE : ni la
//     bascule Pflicht (`button[aria-pressed="true"]`, non traduit), ni la
//     ligne `[data-testid="dokumenttyp-funktionen-<id>"]`, ni le 🔒 medical.
//     Si le catalogue n en offre aucun, les gestes documentaires rendent
//     BLOCKED — ils ne ferment pas un homme pour se donner un vert.
//
//  3) LA SCHULUNG DE LA RECETTE : une seule, sur M15, du 15 au 16.12.2026 —
//     hors des quatorze jours de la campagne, donc elle ne rend personne
//     « nicht planbar » sur un jour deja joue — et a 0,00 € en cout GENERAL,
//     donc elle ne charge aucun chantier ni aucune rentabilite.
//     `verwaltung-schulung-anlegen` RETIRE la sienne quand elle est deja la et
//     la recree pour de bon : un PASS ne se donne pas a un geste qui n a pas
//     eu lieu. Prix a payer, et il est dit : aucun ecran ne purge une Schulung
//     retiree, donc le « Papierkorb — entfernte Schulungen » gagne une entree
//     de la recette a chaque rejeu (theme `VT2609 BE Probe Schulung`, 0,00 €).
//     Le pupitre peut les laisser ou les vider a la main ; elles ne bloquent
//     ni planning ni paie.
//
//  4) L IDENTITE D UNE PIECE ARCHIVEE SE PREND PAR SON ID, ET SE CORROBORE.
//     La corbeille des documents rend `data-archiv=<id>` et son bouton de
//     retour `data-testid="dok-zurueck-<id>"` ; celle des Schulungen rend
//     `data-papierkorb=<id>` et `schulung-zurueck-<id>`. On releve les ids
//     AVANT le retrait — et l on exige ensuite EXACTEMENT UN id neuf, dont la
//     ligne porte le type (ou le theme) que la recette a depose. « Celui qui
//     n etait pas la avant » ne suffit pas : deux ecritures concurrentes, et
//     le clic partirait sur une piece du monde joue. Une lecture « avant » qui
//     echoue n est pas un monde vide : elle rend BLOCKED, jamais `{ ids: [] }`.
//     Un `<details>` ferme ne rend pas son contenu : on l OUVRE
//     (`details.open = true`) avant de lire et avant de cliquer.
//
//  5) UN STATUT SE LIT DANS SA PASTILLE. Le controle d un document se juge
//     sur la CLASSE du `.kf-chip` de sa ligne de controle (`gruen` pour
//     geprüft, `orange` pour ungeprueft, `rot` pour unklar/ungueltig) et sur
//     la DISPARITION du bouton qui proposait l etat courant — jamais sur le
//     libelle d un bouton qui PROPOSE l action (c est le faux vert du 11.09).
//     Le paiement d une Schulung se juge de meme : la cellule « Bezahlt »
//     doit porter un `span.kf-chip.gruen` et n avoir PLUS de bouton.
//
//  6) UN REFUS DE LA PORTE SE LIT PENDANT L ATTENTE, PAS APRES — ET L ATTENTE
//     DURE CE QUE DURE L ECRITURE. Un toast `err` vit 9 000 ms et un `ok`
//     2 600 ms (TOAST_MS, App.jsx l.2292) : les relever par sondage apres coup
//     ne rend jamais que `[]`. `toastWache` les retient donc a la NAISSANCE de
//     leur element (MutationObserver + WeakSet) et rend une MARQUE ; chaque
//     geste arme la sienne AVANT son clic et ne lit que ce qui vient apres —
//     deux accuses identiques a deux instants comptent pour deux, et le retard
//     d un geste ne peut plus se lire comme la reponse du suivant.
//     17.09.2026 : c est exactement ce qui trompait le lot. Sous le balayage,
//     huit profils ecrivent en meme temps ; le magasin serialise par cle
//     (storage.js, sSeriell l.1233-1265) et chaque commande enchaine sa ligne
//     de Verlauf sur `state:eventlog` que TOUS se disputent. Une attente de 20
//     a 30 s jugeait une ecriture ENCORE EN FILE : quatre des six rouges du
//     second tour n etaient que cela. `abwartenMitToast` attend donc WIRKUNG_S,
//     puis PROLONGE tant que `window.__josanInFlight` n est pas retombe, puis
//     NACHLAUF_S de plus — et quand elle renonce, `stilleWort` dit combien
//     d ecritures volaient encore. Un refus nomme rend BLOCKED ; FAIL reste
//     pour le cas ou rien ne se passe, ou personne n a rien dit, ET ou plus
//     rien n est en vol.
//     `ruheVorGeste` ouvre chaque geste par le meme silence : sans lui, le
//     refus tardif du geste precedent (« Monat 2026-10 ist abgeschlossen »,
//     arrive apres que le ↩ eut renonce) se citait comme le refus du depot du
//     geste suivant. C etait le troisieme rouge du second tour.
//
//  7) UN GESTE QUI PASSE PAR UNE QUESTION NE SE PROUVE PAS SANS ELLE. Sept
//     des dix fonctions ouvrent la boite de la maison (`components/Bestaetigen`),
//     la plupart avec un MOTIF obligatoire. `frageBestaetigen` lit le titre de
//     la boite, REMPLIT CHACUN de ses champs — le motif et, s il existe, le mot
//     a taper, distingues par leur STRUCTURE et non par un libelle traduit —
//     verifie que le bouton n est pas ferme (il dirait pourquoi dans son
//     `title`) et confirme. Un clic qui ouvre une boite et s y arrete ne rend
//     ni erreur ni compte : c est le dixieme faux vert. Et le motif n est pas
//     un remplissage : il porte la marque du lot et l ancre du geste, donc la
//     trace qui permet de retrouver SON propre geste au tour suivant.
//
//  8) AUCUN LIBELLE TRADUIT NE SERT DE CIBLE. Les ecrans se visent par
//     `data-view` (naviZu), les sections par leur pictogramme `.sec-n`
//     (« 🗄️ », « 🗂️ », « 🎓 », « 🏖 », « 🚫 », « ⏳ »), les boutons de controle
//     par leur premier CARACTERE (« ✓ », « ? », « ✕ »), les boutons de ligne
//     par « ✎ » et « 🗑 », le bouton d ajout par « ＋ », les etats par
//     `aria-pressed`, `data-testid` et les classes de pastille. La Verwaltung
//     joue en allemand, l instrument non.
//
//  9) CHAQUE FORMULAIRE SE CHERCHE DANS SA SECTION. L ecran `dokumente` rend
//     DEUX `.kf-item.blau > .fp-form` avec le meme `.kf-lt-akt > button.btn-prim` :
//     le registre des Dokumenttypen (« 🗂️ ») et l Unterlagenkasten (« 🗄️ »).
//     Le registre vient AVANT dans le DOM. Un `document.querySelector` global
//     aurait donc rempli et ENREGISTRE un TYPE du catalogue au lieu du
//     document — et le catalogue commande `maPlanbar` pour les quinze hommes.
//     Tous les selecteurs de formulaire de ce fichier partent de leur section.
//
//  CE QUE CE LOT NE MESURE PAS, ET QU IL NE PRETEND PAS MESURER :
//   · le VERLAUF. Neuf fiches sur dix annoncent une trace nommee et sept une
//     cloche ; aucune recette d ici n ouvre le journal ni la cloche. Le champ
//     `hinweis` de chaque geste concerne le dit. En particulier la promesse
//     Art. 9 de la purge (« le journal dit QU une piece de ce type a disparu,
//     jamais son nom ») n est PAS verifiee ici : elle se verifie a l ecran
//     Verlauf, et c est un geste a ecrire.
//   · le second fait de la fiche des radars (« ne retient QUE l exemplaire le
//     plus favorable par type et par personne ») : il demanderait de semer
//     deux exemplaires d un meme type sur un homme du monde joue.
//
//  10) 24.09.2026 — CE QUE LE TOUR 4 A LAISSE ROUGE, ET CE QUI CHANGE.
//   · Les deux gestes de corbeille rendaient BLOCKED « 2 pieces portent
//     l echeance de la recette ». Ces deux pieces SONT celles de la recette :
//     le registre du 17.09 les nomme par leur `data-archiv` (GESTRANDET_BEKANNT).
//     « entfernen-retour » les laisse ou elles sont et joue son cycle sur la
//     piece active ; « endgueltig » les purge, puis archive et purge la piece
//     active a la Notiz `VT2609-BE-DOK`, et relit un dossier sans rien de la
//     recette.
//   · Le mois courant se LIT avant tout geste qui archive (`monatVorDemAkt`,
//     lecture « Monat & Statistik » du module partage) au lieu de s apprendre
//     par un premier refus : c est la regle « porte de retour mesuree AVANT
//     de poser », et c est ce qui rend son nettoyage au `finally`.
//   · « urlaub-vorlage » se joue par la porte de retour quand l app la rend
//     (DECISION `urlaubVorlageEntfernen`, temoin `data-rueckweg`), ou dans la
//     SEQUENCE FINALE en deux temps ; sinon BLOCKED, motif inchange.
// ============================================================
import { warten, maName, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix, joue le geste de cette forme, et la NOMME dans son verdict.
import { waehlen } from "../_hauswahl.mjs";
// 24.09.2026 — la lecture des mois clos (porte de retour mesuree AVANT de
// poser), le temoin PNG au nom marque, et la sequence finale : le module
// partage des quatre lots de la Verwaltung.
import { monatOffen, pngSchreiben, dateiInFeld, VW_MARKE,
  SCHLUSS_PHASE, schlussNotizSchreiben, schlussNotizLesen } from "./_verwaltung-gemeinsam.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DE CE LOT — ce que la recette depose, et par quoi elle le
//  reconnait ensuite. Rien d ici n existe dans le monde joue.
// ------------------------------------------------------------
const MA = "m15";                                  // le porteur des pieces de la recette
const DOK_MARKE = "VT2609-BE-DOK";                 // la Notiz qui NOMME notre document
const DOK_ABLAUF = "2027-11-26";                   // hors de toute fenetre de la campagne
const SCHULUNG_THEMA = "VT2609 BE Probe Schulung";
const SCHULUNG_VON = "2026-12-15";                 // apres les quatorze jours : ne ferme aucun jour joue
const SCHULUNG_BIS = "2026-12-16";
const GRUND = "VT2609 · bloc BE · Probe der Bildschirm-Rezepte";

// ------------------------------------------------------------
//  17.09.2026 — LE TEMPS QU IL FAUT A UNE ECRITURE, ET POURQUOI IL EST LONG.
//
//  Sous le balayage, huit profils ecrivent en meme temps. Le magasin serialise
//  par cle (src/lib/storage.js, sSeriell l.1233-1265) et chaque commande
//  enchaine ses suites : la ligne de Verlauf va sur `state:eventlog` que TOUS
//  se disputent, les cloches sur `state:notifv2`. Une attente de 20, 25 ou 30 s
//  juge donc une ecriture ENCORE EN FILE, et le rouge accuse l ecran d un fait
//  qui n est pas encore ecrit. Les six rouges du second tour de ce lot
//  (« l ecran offre toujours le bouton ✕ », « la piece ne revient pas »,
//  « la cellule Bezahlt ne porte pas de pastille », « l Übertrag ne relit
//  pas 2 ») ont tous cette forme : pas un mot de la porte, et un cap trop
//  court.
//
//  LA REGLE DE CE FICHIER DESORMAIS : on attend l EFFET jusqu a WIRKUNG_S ; si
//  rien n est venu, on regarde si la page ECRIT ENCORE (`__josanInFlight`,
//  pose par le lanceur) et on prolonge par tranches tant qu elle ecrit,
//  jusqu au plafond dur ; puis NACHLAUF_S de plus, parce que l accuse SUIT la
//  derniere ecriture. Un silence qui survit a tout cela est un fait, et le
//  motif dit combien d ecritures volaient encore.
// ------------------------------------------------------------
const WIRKUNG_S = 120;       // l effet, sous le balayage
const NACHLAUF_S = 30;       // apres que la file est retombee a zero
const HART_S = 330;          // plafond dur d une seule attente
// L ecran de la Verwaltung est un MORCEAU A LA DEMANDE : `VerwaltungBereich`
// est monte par `faul(() => import(...))` (src/legacy/App.jsx l.295). Juste
// apres la navigation la section n existe PAS encore — un squelette
// `.skel-lade` (components/FaulerBildschirm.jsx l.107) tient sa place. Vingt
// secondes suffisent a un poste au repos, pas a un poste qui telecharge son
// morceau pendant que sept autres profils ecrivent.
const SEKTION_S = 45;        // l arrivee d une section portee par un faul()

/** L echeance de NOTRE document, telle que l ECRAN l ecrit — et telle qu il
 *  pourrait l ecrire. `tag()` (VerwaltungBereich.jsx l.77) passe par
 *  `dateLabel` (src/lib/dates.js) qui demande `year:"2-digit"` : la corbeille
 *  affiche « 26.11.27 », jamais « 26.11.2027 ». Un format qui ne colle pas se
 *  lit comme une absence : on compare sur les CHIFFRES et on accepte les trois
 *  graphies possibles. */
const ABLAUF_ZIFFERN = (() => {
  const [j, m, t] = DOK_ABLAUF.split("-");
  return [`${t}${m}${j}`, `${t}${m}${j.slice(2)}`, `${j}${m}${t}`];
})();

// ------------------------------------------------------------
//  17.09.2026 — CE QUE LE LOT APPREND DU MOIS COURANT, ET POURQUOI IL LE
//  RETIENT.
//
//  `dokumentWiederherstellen` (repository.js l.900) et
//  `dokumentEndgueltigLoeschen` (l.821) appellent tous deux
//  `monatsWache(alt.deletedAt)` — et `deletedAt` est l INSTANT DU RETRAIT,
//  donc le mois COURANT. Quand ce mois est clos, les deux portes de retour
//  sont fermees : archiver une piece, c est alors l abandonner a la corbeille
//  sans aucun chemin de retour. La regle du 13.09 l interdit (« verifie que la
//  porte de retour existe et est ACTIVE avant de poser un fait qu il faudra
//  defaire »).
//
//  On ne peut pas le SAVOIR sans essayer : aucun ecran de la Verwaltung ne dit
//  si le mois de paie est clos (le Monatsabschluss appartient a master, chefin
//  et lohn — ancre `abschluss: { label: "Monatsabschluss"` dans src/lib/roles.js).
//  On l APPREND donc au premier essai, et on le
//  retient pour les gestes suivants DU MEME LAUF : `null` = pas encore su,
//  `true` = une porte de retour a repondu, `false` = une porte de retour a
//  refuse en nommant le mois. Un `--anker` isole repart de `null` et reprobe.
// ------------------------------------------------------------
let MONAT_OFFEN = null;
let MONAT_WORT = null;       // le refus de la porte, mot pour mot

// ------------------------------------------------------------
//  24.09.2026 — ON NE L APPREND PLUS PAR UN ESSAI : ON LE LIT AVANT DE POSER.
//
//  La regle absolue du bloc BE (« porte de retour mesuree AVANT de poser »)
//  interdit d archiver pour savoir. L etat des mois se LIT a l ecran « Monat
//  & Statistik » que ce profil a a son menu (STATS_BASE) : `monatOffen`
//  (module partage, meme lecture que S89 du lot 4). Ce qu on lit remplit
//  MONAT_OFFEN pour tout le lauf ; une porte qui refuse plus tard continue
//  de le corriger (MONAT_OFFEN = false), comme avant. Illisible, on reste a
//  `null` — et les gestes qui archiveraient ne posent rien.
// ------------------------------------------------------------
let MONAT_LESUNG = null;
async function monatVorDemAkt(page, o) {
  if (MONAT_OFFEN !== null) return MONAT_LESUNG || { bekannt: true, offen: MONAT_OFFEN, quelle: "une porte de retour de ce lauf" };
  const m = await monatOffen(page, o);
  MONAT_LESUNG = m;
  if (m.bekannt) {
    MONAT_OFFEN = m.offen;
    if (!m.offen) MONAT_WORT = `Monat ${m.monat} ist abgeschlossen (lu a l ecran « Monat & Statistik » avant tout geste)`;
  }
  return m;
}
/** Le motif d un geste qui n a RIEN pose parce que la purge ne serait pas
 *  passee : le mois nomme, ou la lecture qui a manque. */
const monatSperrWort = (m) => (MONAT_OFFEN === false
  ? `RIEN N A ETE POSE : ${MONAT_WORT || "le mois courant est clos"} — une piece archivee maintenant ne se purgerait pas (monatsWache(alt.deletedAt)). La chefin (ou master, ou lohn) rouvre le mois sur Lohn › Monatsabschluss, motif obligatoire (ancre cote porte : monatOeffnenSicherung)`
  : `RIEN N A ETE POSE : l etat du mois courant ne se lit pas avant le geste (${(m && m.grund) || "lecture « Monat & Statistik » manquee"}) — on n archive pas une piece dont on ne sait pas si elle se purgera`);

// ------------------------------------------------------------
//  24.09.2026 — LES DEUX PIECES DE LA RECETTE RESTEES A LA CORBEILLE DEPUIS LE
//  17.09, NOMMEES PAR LEUR IDENTITE.
//
//  Le tour 4 a rendu BLOCKED sur les deux gestes de corbeille : « 2 pieces de
//  la corbeille portent l echeance de la recette (2027-11-26) : on ne sait
//  plus laquelle vient d un tour precedent ». On le SAIT : le registre les
//  nomme par leur `data-archiv`, au jour ou elles y sont entrees, chacune avec
//  le refus de mois qui l y a laissee :
//   · 5f6d5cab… — BEWEIS-BE-verwaltung.jsonl, 17.09.2026 13:21,
//     verwaltung-dokument-pruefen, `lu.aufraeumen` : archivee, purge refusee
//     (« Monat 2026-10 ist abgeschlossen ») ; « ENTFERNT · 07.10.2026, 10:03 » ;
//   · 15522cba… — meme lauf, verwaltung-dokument-entfernen-retour,
//     `lu.archiviert.id` : archivee, « ↩ » refuse ; « ENTFERNT · 07.10.2026,
//     10:04 ».
//  Les deux portent « 🗃 BE-Probe Nachweis » et l echeance 26.11.27 (relu au
//  tour 4, `lu.treffer`). Une IDENTITE nommee au registre, corroboree par
//  l echeance ET par le type, n est plus une date seule : elle designe.
// ------------------------------------------------------------
const GESTRANDET_BEKANNT = new Map([
  ["5f6d5cab-cbed-4693-ba9c-c3a9e377f22b", "BEWEIS-BE-verwaltung 17.09.2026 13:21 · verwaltung-dokument-pruefen · lu.aufraeumen.id (purge refusee, mois clos) · entfernt 07.10.2026, 10:03"],
  ["15522cba-3bcf-496f-a9a3-5acffd28fa37", "BEWEIS-BE-verwaltung 17.09.2026 13:21 · verwaltung-dokument-entfernen-retour · lu.archiviert.id (↩ refuse, mois clos) · entfernt 07.10.2026, 10:04"],
]);

/** Le jeton de CE lauf (noms des temoins). */
const LAUF2 = Date.now().toString(36).slice(-6).toUpperCase();
const ANKER_VORLAGE = "verwaltung-urlaub-vorlage";

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT (locaux expres : un lot ne modifie aucun fichier
//  partage, et n en depend que pour ce qui existe deja).
// ------------------------------------------------------------

/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai, ou jusqu au
 *  cap. Une navigation en cours tue un evaluate (« Execution context was
 *  destroyed ») : ce n est pas un resultat, c est une page qui bouge — on
 *  reessaie au lieu de conclure. */
async function abwarten(page, fn, arg = null, sekunden = 15) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    if (r) return r;
    if (Date.now() > fin) return null;
    await warten(400);
  }
}

/** LA GUETTE DES TOASTS, ARMEE AVANT LE CLIC — et non une photo prise avant.
 *
 *  POURQUOI ELLE REMPLACE `toastsLesen`. L ancienne version photographiait les
 *  toasts presents, puis ECARTAIT tout toast dont le couple (typ|texte) etait
 *  deja sur la photo. Deux gestes de suite qui obtiennent le MEME accuse
 *  (« ✓ Kontrolle gespeichert — im Verlauf dokumentiert », pose par ① puis par
 *  ②) : le second etait raye comme « deja vu », et la recette concluait
 *  « aucune erreur n a ete dite » sur un geste dont la porte avait parle. Pire,
 *  un toast `ok` vit 2 600 ms (TOAST_MS, App.jsx l.2292) : un sondage toutes
 *  les 300 ms le rate des que la page est chargee.
 *
 *  On retient donc chaque toast a la NAISSANCE de son element (MutationObserver
 *  + WeakSet, patron de be/unterkunft-2.mjs l.206 et be/mitarbeiter-4.mjs
 *  l.209) : deux toasts identiques a deux instants comptent pour deux. La
 *  marque rendue est le NOMBRE de toasts deja retenus — l appelant ne lira que
 *  ce qui vient APRES elle, ce qui empeche le retard d un geste de se lire
 *  comme la reponse du suivant. Un rechargement efface la guette : chaque geste
 *  la rearme, et `wache_fehlt` dit quand elle manquait (defaut d INSTRUMENT,
 *  jamais de l app). */
async function toastWache(page) {
  try {
    return await page.evaluate(() => {
      if (window.__vw2Wache) return (window.__vw2Toasts || []).length;
      window.__vw2Toasts = [];
      window.__vw2Gesehen = new WeakSet();
      const sammeln = () => {
        for (const t of document.querySelectorAll("[data-testid=toast]")) {
          if (window.__vw2Gesehen.has(t)) continue;
          const text = String(t.innerText || "").replace(/\s+/g, " ").trim();
          if (!text) continue;           // un noeud encore vide reviendra
          window.__vw2Gesehen.add(t);
          window.__vw2Toasts.push({ typ: t.getAttribute("data-typ") || "", text: text.slice(0, 240) });
        }
      };
      window.__vw2Wache = new MutationObserver(sammeln);
      window.__vw2Wache.observe(document.body, { childList: true, subtree: true, characterData: true });
      sammeln();
      return window.__vw2Toasts.length;
    });
  } catch { return 0; }
}

/** Ce qui vole encore vers le magasin. `-1` = le lanceur n a pas pose le
 *  compteur (`window.__josanInFlight`) : on ne prolonge alors rien, et on le
 *  dit, plutot que de prendre une ignorance pour un zero. */
async function inFlight(page) {
  try { return await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : -1)); }
  catch { return -1; }
}

/** L ATTENTE QUI ENTEND LA PORTE, ET QUI LUI LAISSE LE TEMPS DE REPONDRE.
 *  `marke` vient de `toastWache`, prise JUSTE AVANT le clic.
 *  Rend { r, fehler, toasts, nach_s, schreibungen, wache_fehlt } :
 *   · `r`        ce que `fn` a rendu (l EFFET, jamais le clic) ;
 *   · `fehler`   le texte du premier toast `err` ne apres la marque — un refus
 *                de porte cite mot pour mot, qui vaut BLOCKED ;
 *   · `toasts`   tout ce que la maison a dit pendant le geste ;
 *   · `nach_s`   combien de temps l attente a dure, pour le motif ;
 *   · `schreibungen` ce qui volait encore quand on a renonce. */
async function abwartenMitToast(page, fn, arg = null, sekunden = WIRKUNG_S, marke = 0) {
  const t0 = Date.now();
  let fin = t0 + sekunden * 1000;
  const hart = t0 + HART_S * 1000;
  const gesehen = [];
  let fehler = null, warnung = null, wacheFehlt = false, nachgelaufen = false, flug = null;
  let ab = Number.isFinite(marke) ? marke : 0;
  const fertig = (r) => ({ r: r || null, fehler, warnung, toasts: gesehen,
    nach_s: Math.round((Date.now() - t0) / 1000), schreibungen: flug, wache_fehlt: wacheFehlt });
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    // Les toasts nes DEPUIS la marque, par identite de noeud.
    try {
      const neu = await page.evaluate((m) => (window.__vw2Toasts ? window.__vw2Toasts.slice(m) : null), ab);
      if (neu === null) wacheFehlt = true;
      else {
        ab += neu.length;
        for (const t of neu) {
          gesehen.push(t);
          if (!fehler && t.typ === "err") fehler = t.text;
          if (!warnung && t.typ === "warn") warnung = t.text;
        }
      }
    } catch { /* la page bouge : on reessaie */ }
    if (r) return fertig(r);
    if (fehler) return fertig(null);
    if (Date.now() > fin) {
      // Ni effet ni refus. La page ECRIT-ELLE ENCORE ? Juger ici, c est
      // accuser l ecran d un fait qui n est pas encore ecrit.
      flug = await inFlight(page);
      if (flug > 0 && Date.now() < hart) { fin = Date.now() + 15000; continue; }
      if (!nachgelaufen && Date.now() < hart) { nachgelaufen = true; fin = Date.now() + NACHLAUF_S * 1000; continue; }
      return fertig(null);
    }
    await warten(400);
  }
}

/** Le mot d une attente vide, pour un `grund` : ce qu on a attendu, et ce qui
 *  volait encore. Un rouge sans ce chiffre ne se relit pas. */
const stilleWort = (a) => `apres ${a ? a.nach_s : "?"} s d attente, la porte n a rien dit`
  + (a && a.schreibungen > 0 ? ` et ${a.schreibungen} ecriture(s) volaient encore vers le magasin` : "")
  + (a && a.schreibungen === -1 ? " et le compteur d ecritures (window.__josanInFlight) n est pas pose par ce lanceur" : "")
  + (a && a.wache_fehlt ? " · la guette des toasts n etait pas armee dans la page (defaut d instrument, pas de l app)" : "")
  + (a && a.toasts && a.toasts.length ? ` · dit pendant : ${a.toasts.map((t) => `${t.typ}: ${t.text}`).join(" | ").slice(0, 220)}` : "");

/** LE SILENCE D AVANT LE GESTE — et la raison d etre de ce pas.
 *  Un geste qui commence pendant que le precedent ECRIT ENCORE ramasse SON
 *  accuse et le cite comme le sien : c est ainsi que
 *  `verwaltung-dokument-endgueltig` a rendu « la porte refuse le depot : Monat
 *  2026-10 ist abgeschlossen » alors que ce refus etait celui du
 *  « ↩ Wiederherstellen » du geste d avant, arrive en retard. On arme la guette
 *  AVANT (ce qui tombe maintenant restera SOUS la marque du prochain clic), et
 *  on attend que la file retombe. */
async function ruheVorGeste(page) {
  await toastWache(page);
  const r = await schreibungenAbwarten(page, 180);
  await warten(1200);
  return r;
}

/** Le mois que la PAGE croit vivre — c est lui que `monatsWache` lira, puisque
 *  `deletedAt` est l instant du retrait. Sert a NOMMER le mois dans un motif,
 *  jamais a decider a la place de la porte. */
async function monatDerPage(page) {
  try { return String(await page.evaluate(() => new Date().toISOString().slice(0, 7))); }
  catch { return null; }
}

/** Le squelette du morceau a la demande est-il encore la ? « la section manque »
 *  et « la section n est pas encore arrivee » ne sont pas le meme rouge, et le
 *  motif doit les distinguer. */
async function nochSkelett(page) {
  try { return !!(await page.evaluate(() => !!document.querySelector(".skel-lade"))); }
  catch { return false; }
}

/** Le mot d une section qui n est pas venue. */
const sektionWort = async (page, pikto, s) => `aucune section « ${pikto} » en ${s} s`
  + (await nochSkelett(page)
    ? " — le squelette .skel-lade est ENCORE a l ecran : le morceau a la demande (faul(), App.jsx l.295) n avait pas fini d arriver"
    : " et plus aucun squelette .skel-lade : l ecran est monte sans cette section");

/** La boite de la maison (components/Bestaetigen.jsx) : son titre, ses champs,
 *  et sa validation. On rend ce qu on a LU dans la boite : un geste qui passe
 *  par une question ne se prouve pas sans elle.
 *
 *  23.09.2026 — LA BOITE PEUT PORTER DEUX CHAMPS, ET ILS ONT LA MEME CLASSE.
 *  `.frage-voll` habille l un comme l autre (Bestaetigen.jsx l.104-124). On
 *  remplissait jusqu ici le PREMIER venu : le jour ou une boite ne demande
 *  qu un MOT, notre motif serait parti dans le champ du mot, le bouton serait
 *  reste ferme, et le rouge aurait accuse l ecran. Les deux champs se separent
 *  par leur STRUCTURE, jamais par un libelle — tout texte de la boite passe
 *  par tt() et la maison parle six langues :
 *   · le MOT est toujours un `input` porteur de `autocapitalize="characters"`
 *     (avec `autocomplete="off"`, `spellcheck="false"`), et son `placeholder`
 *     EST le mot a taper (l.120-124) ;
 *   · le MOTIF est un `textarea` quand `eingabe.mehrzeilig`, sinon un `input`
 *     SANS cet attribut ; dans le DOM son bloc vient TOUJOURS avant celui du
 *     mot (l.98-114 avant l.115-126).
 *  Le bouton `.btn-prim` n ouvre que lorsque les DEUX sont satisfaits
 *  (`frei = wortStimmt(wort, wortEingabe) && textOk`, l.47) : on remplit donc
 *  tout ce que la boite demande AVANT de juger, et s il reste ferme on
 *  rapporte son `title` AVEC l etat de chaque champ — la cause est l un des
 *  deux. On ne force jamais un clic sur un bouton ferme, et on n appelle
 *  jamais la porte du magasin par-dessus l ecran.
 *
 *  Et le motif porte la MARQUE du lot (`GRUND`, plus l ancre du geste que
 *  l appelant ajoute) : ce champ obligatoire devient une TRACE. Le geste se
 *  reconnait ensuite dans le Verlauf et sur la carte, et c est exactement ce
 *  dont l idempotence de ces lots a besoin — au tour suivant la recette
 *  retrouve SON propre geste au lieu d en poser un second. */
async function frageBestaetigen(page, grund = null) {
  const marke = String(grund || GRUND);
  const offen = await abwarten(page, () => {
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return null;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const felder = [...b.querySelectorAll("textarea.frage-voll, input.frage-voll")];
    const istWort = (f) => f.tagName === "INPUT"
      && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const wortFeld = felder.find(istWort) || null;
    return {
      titel: n((b.querySelector(".modal-h") || {}).innerText).slice(0, 160),
      text: n((b.querySelector(".frage-t") || {}).innerText).slice(0, 200),
      details: n((b.querySelector(".frage-det") || {}).innerText).slice(0, 220),
      eingabe: felder.some((f) => !istWort(f)),
      wort: wortFeld ? String(wortFeld.getAttribute("placeholder") || "") : null,
    };
  }, null, 8);
  if (!offen) return { boite: null, valide: false, grund: "aucune boite frage() ne s est ouverte" };

  // CHAQUE champ demande recoit ce qui lui revient, et rien d autre. Ces
  // champs sont CONTROLES par React : poser `.value` ne suffit pas, il faut le
  // setter natif du prototype puis un `input` qui bouillonne — le geste de
  // `feldSetzen` (scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs l.177-200).
  let gefuellt = { motiv: null, wort: null };
  if (offen.eingabe || offen.wort !== null) {
    gefuellt = await page.evaluate((g) => {
      const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
      if (!b) return { motiv: null, wort: null, fehler: "la boite a disparu avant le remplissage" };
      const felder = [...b.querySelectorAll("textarea.frage-voll, input.frage-voll")];
      const istWort = (f) => f.tagName === "INPUT"
        && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const setzen = (f, v) => {
        const proto = f.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        f.scrollIntoView({ block: "center", behavior: "instant" });
        f.focus(); setter.call(f, String(v));
        f.dispatchEvent(new Event("input", { bubbles: true }));
        f.dispatchEvent(new Event("change", { bubbles: true }));
        return f.value;
      };
      const motivFeld = felder.find((f) => !istWort(f)) || null;
      const wortFeld = felder.find(istWort) || null;
      const r = { motiv: null, wort: null };
      if (motivFeld) r.motiv = setzen(motivFeld, g);
      if (wortFeld) {
        // Le mot a taper EST le `placeholder` du champ ; a defaut, l aria-label
        // le repete apres sa consigne traduite (l.122), donc son dernier mot.
        const ph = String(wortFeld.getAttribute("placeholder") || "").trim();
        const ari = String(wortFeld.getAttribute("aria-label") || "").trim();
        const wort = ph || (ari ? ari.split(/\s+/).pop() : "");
        r.wort = wort ? setzen(wortFeld, wort) : "";
      }
      return r;
    }, marke);
    await warten(400);
  }

  // Le bouton de droite (`.btn-prim`) porte un libelle traduit ; sa PLACE et
  // sa classe, elles, ne le sont pas. Un bouton ferme n est jamais « clique » :
  // il dit pourquoi dans son `title`, et on le rapporte avec l etat lu de
  // chaque champ APRES remplissage.
  const valide = await page.evaluate(() => {
    const box = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim")
      || document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton .btn-prim dans la boite" };
    if (b.disabled) {
      const felder = box ? [...box.querySelectorAll("textarea.frage-voll, input.frage-voll")] : [];
      const istWort = (f) => f.tagName === "INPUT"
        && String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const motivFeld = felder.find((f) => !istWort(f)) || null;
      const wortFeld = felder.find(istWort) || null;
      const etat = [
        motivFeld
          ? `champ du motif (${motivFeld.tagName.toLowerCase()}.frage-voll) : ${String(motivFeld.value || "").trim() ? "rempli" : "RESTE VIDE apres remplissage"}`
          : "la boite ne demande aucun motif",
        wortFeld
          ? `champ du mot (input.frage-voll[autocapitalize=characters], placeholder « ${wortFeld.getAttribute("placeholder") || ""} ») : ${String(wortFeld.value || "").trim() ? `porte « ${String(wortFeld.value).trim()} »` : "RESTE VIDE apres remplissage"}`
          : "la boite ne demande aucun mot",
      ].join(" ; ");
      return { ok: false,
        grund: `bouton .btn-prim ferme APRES remplissage — son title dit « ${b.getAttribute("title") || "sans motif"} » ; ${etat}. Aucun clic n a ete force, et la porte du magasin n a pas ete appelee par-dessus l ecran.` };
    }
    b.click(); return { ok: true };
  });
  await warten(900);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { boite: offen, valide: !!valide.ok, grund: valide.ok ? "" : valide.grund,
    boite_reste: reste, gefuellt };
}

/** Atteindre un ecran du menu lateral. `naviZu` conclut sur l EGALITE du
 *  libelle actif, qui est traduit ; quand il refuse, on relit `data-view`, le
 *  seul nom unique du menu (App.jsx l.3072) — un rouge d instrument ne doit
 *  pas se lire comme un ecran absent. */
async function zumBereich(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  if (r.ok) return { ok: true, wie: "libelle actif", aktiv: r.aktiv };
  const parVue = await abwarten(page, (v) => {
    const b = document.querySelector(".side-grp-items button.on");
    if (!b) return null;
    return b.getAttribute("data-view") === v ? { view: v } : null;
  }, vue, 8);
  if (parVue) return { ok: true, wie: "data-view", aktiv: r.aktiv, hinweis: r.grund || "" };
  return { ok: false, grund: r.grund || `entree « ${eintrag} » (vue ${vue}) non atteinte`, aktiv: r.aktiv };
}

const zuDokumente = (page, o) => zumBereich(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen", "dokumente");
const zuSchulungen = (page, o) => zumBereich(page, o, "PERSONAL & KOSTEN", "Schulungen", "schulungen");
const zuUrlaub = (page, o) => zumBereich(page, o, "PERSONAL & KOSTEN", "Urlaub", "urlaubverw");

// ------------------------------------------------------------
//  L UNTERLAGENKASTEN (section « 🗄️ ») — choisir l homme, lire ses pieces,
//  lire sa corbeille. TOUT part de la section : l ecran `dokumente` porte un
//  SECOND formulaire, celui du registre « 🗂️ », qui vient avant dans le DOM.
// ------------------------------------------------------------

/** Choisit le Mitarbeiter dans le select de la section 🗄️ (S21 : aucun homme
 *  n y est preselectionne, le choix est un geste). Rend ce que le select
 *  porte apres coup. */
const KASTEN_KOPF_WURZEL = { sel: "section.sec", textSel: ".sec-n", text: "🗄️", innen: ".sec-h" };
const maWaehlen = async (page, name) => {
  // CLAUSE 459 — la liste de l en-tete est une JosanWahl : son nom se cherche
  // par EGALITE (`genau`), jamais par inclusion — deux hommes peuvent porter
  // le meme prenom et l un etre un prefixe de l autre.
  const r = await waehlen(page, null, { innerhalb: KASTEN_KOPF_WURZEL, index: 0 }, name, { genau: true, marke: "vw2_unterlagen_ma" });
  if (!r.ok) {
    return { ok: false, art: r.art || null, grund: r.grund, angeboten: r.optionen || undefined };
  }
  return { ok: true, art: r.art, gewaehlt: r.text, wert: r.wert };
};

/** LE REGISTRE DES TYPES (section « 🗂️ »), lu par IDENTIFIANT et par etats non
 *  traduits. Chaque ligne vivante porte `[data-testid="dokumenttyp-stufen-<id>"]`
 *  (la corbeille des types, elle, n en a pas : elle est donc exclue d office).
 *  `pflicht` se lit sur `aria-pressed` de la bascule, `funktionen` sur la
 *  presence de `[data-testid="dokumenttyp-funktionen-<id>"]`, `medizinisch` sur
 *  le cadenas que le JSX ecrit devant le nom. */
const dokumentTypenRegister = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗂️");
  if (!sec) return null;
  const marke = "dokumenttyp-stufen-";
  return [...sec.querySelectorAll(`[data-testid^="${marke}"]`)].map((td) => {
    const id = (td.getAttribute("data-testid") || "").slice(marke.length);
    const tr = td.closest("tr");
    const namenszelle = tr ? tr.querySelector("td.b") : null;
    const text = namenszelle ? n(namenszelle.innerText) : "";
    const bascule = tr ? tr.querySelector("button[aria-pressed]") : null;
    return {
      id,
      text: text.slice(0, 160),
      medizinisch: text.startsWith("🔒"),
      pflicht: !!(bascule && bascule.getAttribute("aria-pressed") === "true"),
      funktionen: !!(tr && tr.querySelector(`[data-testid="dokumenttyp-funktionen-${id}"]`)),
    };
  });
});

/** Les pieces ACTIVES du dossier ouvert : pour chacune, ses pastilles d en-tete,
 *  sa pastille de CONTROLE (classe + texte), les boutons de controle encore
 *  offerts, et si elle porte notre marque. */
const dokZeilen = (page, marke) => page.evaluate((marke) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return null;
  const items = [...sec.querySelectorAll(".kf-liste .kf-item")]
    // la liste « funktions-lage » porte les memes classes, et la corbeille vit
    // dans un <details> : ni l une ni l autre n est un document actif.
    .filter((it) => !it.closest("[data-testid=funktions-lage]") && !it.closest("details"));
  return {
    leer: !items.length,
    zeilen: items.map((it, i) => {
      const zeilen = [...it.querySelectorAll(".kf-item-z")];
      const pz = zeilen.find((z) => z.querySelector("span.no-print button.linkbtn"));
      const chip = pz ? pz.querySelector(".kf-chip") : null;
      const txt = n(it.innerText);
      return {
        i,
        typ: n((it.querySelector(".kf-item-t") || {}).innerText),
        kopf_chips: [...it.querySelectorAll(".kf-item-h .kf-chip")]
          .map((c) => ({ klasse: c.className, text: n(c.innerText).slice(0, 60) })),
        pruef_klasse: chip ? chip.className : null,
        pruef_text: chip ? n(chip.innerText).slice(0, 120) : null,
        knoepfe: pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [],
        unsere: txt.includes(marke),
        text: txt.slice(0, 300),
      };
    }),
  };
}, marke);

/** La corbeille du dossier (« 🗃 Archivierte Dokumente ») : elle est dans un
 *  <details> qu on OUVRE d abord — un contenu replie ne se lit pas et ne se
 *  clique pas. Rend les identifiants (`data-archiv`), qui sont la seule visee
 *  sure : aucun format de date, aucun mot traduit.
 *  Rend `null` quand la SECTION manque — et `null` n est pas « corbeille
 *  vide » : c est une mesure qu on n a pas, et l appelant rend BLOCKED. */
const archivLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return null;
  const det = sec.querySelector("details.vw-archiv");
  if (!det) return { da: false, ids: [], zeilen: [] };
  det.open = true;
  const items = [...det.querySelectorAll(".kf-item[data-archiv]")];
  return {
    da: true,
    ids: items.map((x) => x.getAttribute("data-archiv")),
    zeilen: items.map((x) => ({
      id: x.getAttribute("data-archiv"),
      typ: n((x.querySelector(".kf-item-t") || {}).innerText),
      zurueck: !!x.querySelector(`[data-testid="dok-zurueck-${x.getAttribute("data-archiv")}"]`),
      endgueltig: !!x.querySelector(`[data-testid="dok-endgueltig-${x.getAttribute("data-archiv")}"]`),
      text: n(x.innerText).slice(0, 220),
    })),
  };
});

/** CE QUI EST NEUF DANS LA CORBEILLE, et ce que la liste active porte encore.
 *  L appelant exige ensuite UN SEUL id neuf et la corroboration par le type :
 *  « celui qui n etait pas la avant » designe la premiere piece du monde joue
 *  le jour ou la lecture « avant » manque ou ou deux ecritures se croisent. */
const archivDiff = (page, altIds, marke) => page.evaluate(({ alt, m }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return null;
  const aktiv = [...sec.querySelectorAll(".kf-liste .kf-item")]
    .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
    .some((x) => n(x.innerText).includes(m));
  const det = sec.querySelector("details.vw-archiv");
  if (det) det.open = true;
  const items = det ? [...det.querySelectorAll(".kf-item[data-archiv]")] : [];
  const neu = items.filter((x) => !alt.includes(x.getAttribute("data-archiv")));
  return {
    aktiv_noch: aktiv,
    neu: neu.map((x) => ({
      id: x.getAttribute("data-archiv"),
      typ: n((x.querySelector(".kf-item-t") || {}).innerText),
      text: n(x.innerText).slice(0, 220),
      zurueck: !!document.querySelector(`[data-testid="dok-zurueck-${x.getAttribute("data-archiv")}"]`),
      endgueltig: !!document.querySelector(`[data-testid="dok-endgueltig-${x.getAttribute("data-archiv")}"]`),
    })),
  };
}, { alt: altIds, m: marke });

/** Le juge de l identite : UN SEUL id neuf, et sa ligne porte le type depose.
 *  Rend { ok, zeile } ou { ok:false, grund } — et le motif est ecrit pour le
 *  pupitre, pas pour la machine. */
function einzigeNeueZeile(neu, erwarteterTyp, was = "la piece") {
  if (!neu || !neu.length) return { ok: false, grund: `${was} n apparait pas dans la corbeille` };
  if (neu.length > 1) return { ok: false,
    grund: `${neu.length} entrees NEUVES dans la corbeille au lieu d une seule : on ne sait plus laquelle est la notre, aucun bouton ne sera clique`,
    neu };
  const z = neu[0];
  if (erwarteterTyp && !String(z.text || "").includes(erwarteterTyp))
    return { ok: false,
      grund: `l entree neuve (id ${z.id}) ne porte pas « ${erwarteterTyp} » : elle ne vient pas de la recette, aucun bouton ne sera clique`,
      zeile: z };
  return { ok: true, zeile: z };
}

// ------------------------------------------------------------
//  17.09.2026 — LA PIECE DE LA RECETTE RESTEE A LA CORBEILLE, ET POURQUOI ON
//  LA CHERCHE AVANT TOUT.
//
//  Les deux portes de retour du document — `dokumentWiederherstellen`
//  (repository.js l.900) et `dokumentEndgueltigLoeschen` (l.821) — appellent
//  `monatsWache(alt.deletedAt)`. `deletedAt` est l INSTANT DU RETRAIT : c est
//  donc le mois COURANT qui decide. Sur ce staging le mois 2026-10 a ete ferme
//  par accident (lot gf-3), et le ↩ du second tour a ete refuse : la piece de
//  la recette est restee a la corbeille. Deposer une SECONDE piece au tour
//  suivant, puis l archiver a son tour, ferait deux orphelines au lieu d une.
//
//  « Rejouer ne duplique pas » : avant de poser un fait, le lot cherche celui
//  qu il a pose au tour d avant. La corbeille n affiche PAS la Notiz (le JSX de
//  la ligne archivee ne rend que le type, la date de retrait et l echeance —
//  VerwaltungBereich.jsx l.956-995) : la marque `VT2609-BE-DOK` ne s y lit
//  jamais. Ce qui s y lit, c est l ECHEANCE, et `DOK_ABLAUF` a ete choisie hors
//  de toute fenetre de la campagne exactement pour cela. On compare sur les
//  CHIFFRES (`tag()` ecrit « 26.11.27 », pas « 26.11.2027 »), et l on exige UNE
//  SEULE ligne : a deux, on ne sait plus laquelle est la notre, et aucun bouton
//  n est clique — ce sont des boutons de PURGE.
// ------------------------------------------------------------
const archivUnsere = (page, ziffern) => page.evaluate((zf) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return null;                       // mesure absente, pas monde vide
  const det = sec.querySelector("details.vw-archiv");
  if (!det) return { da: false, treffer: [] };
  det.open = true;                             // un <details> ferme ne se lit pas
  const treffer = [...det.querySelectorAll(".kf-item[data-archiv]")].map((x) => {
    const id = x.getAttribute("data-archiv");
    // L echeance vit dans la rangee « ⏳ bis: … », pas dans la ligne entiere :
    // la pastille « entfernt · <date/heure> » porte elle aussi des chiffres, et
    // les melanger fabriquerait une fausse concordance.
    const zeilen = [...x.querySelectorAll(".kf-item-z")].map((z) => n(z.innerText));
    const ablauf = zeilen.find((t) => t.includes("⏳")) || "";
    return { id, typ: n((x.querySelector(".kf-item-t") || {}).innerText),
      ablauf, ziffern: ablauf.replace(/[^0-9]/g, ""),
      zurueck: !!x.querySelector(`[data-testid="dok-zurueck-${id}"]`),
      endgueltig: !!x.querySelector(`[data-testid="dok-endgueltig-${id}"]`),
      text: n(x.innerText).slice(0, 220) };
  }).filter((z) => z.ziffern && zf.some((w) => z.ziffern.includes(w)));
  return { da: true, treffer, korb: [...det.querySelectorAll(".kf-item[data-archiv]")].length };
}, ziffern);

/** Le juge de la piece d hier : une seule, ou aucune. Rend { zeile } ou
 *  { grund } — jamais un choix par defaut sur une corbeille ambigue. */
function einzigeUnsere(gefunden) {
  if (!gefunden) return { grund: "la corbeille « 🗃 Archivierte Dokumente » ne se lit pas (section 🗄️ absente) : sans elle on ne sait pas si un tour precedent a laisse une piece, et on n en depose pas une seconde a l aveugle" };
  if (!gefunden.da || !gefunden.treffer.length) return { zeile: null, bekannte: [] };
  // 24.09.2026 — une piece que le REGISTRE nomme par son identite n est plus
  // ambigue (voir GESTRANDET_BEKANNT) : elle est rendue a part, dans
  // `bekannte`. L ambiguite ne porte plus que sur les pieces SANS nom.
  const bekannte = gefunden.treffer.filter((z) => GESTRANDET_BEKANNT.has(z.id))
    .map((z) => ({ ...z, quelle: GESTRANDET_BEKANNT.get(z.id) }));
  const fremde = gefunden.treffer.filter((z) => !GESTRANDET_BEKANNT.has(z.id));
  if (!fremde.length) return { zeile: null, bekannte };
  if (fremde.length === 1 && !bekannte.length) return { zeile: fremde[0], bekannte };
  return {
    grund: `${gefunden.treffer.length} pieces de la corbeille portent l echeance de la recette (${DOK_ABLAUF}), dont ${fremde.length} qu aucune ligne du registre ne nomme (${fremde.map((z) => z.id).join(", ")}) : on ne sait plus laquelle vient d un tour precedent, et aucun bouton de retour ou de purge ne sera clique`,
    treffer: gefunden.treffer, bekannte };
}

/** Ce que l on dit quand la porte de retour bute sur un mois clos. Le refus est
 *  celui de la porte, mot pour mot ; le reste nomme QUI peut le lever. */
const monatGeschlossenWort = (refus, monat, porte) =>
  `la porte refuse : « ${refus} ». ${porte} appelle monatsWache(alt.deletedAt), et deletedAt est l INSTANT DU RETRAIT — c est donc le mois courant${monat ? ` (${monat})` : ""} qui ferme, pas une date du document. `
  + "Ce mois a ete clos sans etre rouvert par le lot gf-3 : la consequence est un accident du monde de test, pas un defaut de l app. "
  + "PRECONDITION A POSER PAR UN AUTRE PROFIL : la chefin (ou master, ou lohn — ancre `abschluss: { label: \"Monatsabschluss\"` dans src/lib/roles.js) rouvre le mois en DEUX temps sur Lohn > Monatsabschluss : le lien de reouverture n ouvre qu un textarea de motif OBLIGATOIRE, puis le bouton de validation reste ferme tant que le motif est vide (ancre cote porte : `monatOeffnenSicherung`, appele par src/modules/abschluss/repository.js — les libelles sont traduits, les ancres non).";

/** Clic sur un bouton de la ligne de controle, vise par son PREMIER caractere
 *  (« ✓ », « ? », « ✕ ») — ces trois signes ne passent pas par `tt()`. */
const pruefKlick = (page, marke, zeichen) => page.evaluate(({ marke, zeichen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return { ok: false, grund: "section 🗄️ absente" };
  const it = [...sec.querySelectorAll(".kf-liste .kf-item")]
    .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
    .find((x) => n(x.innerText).includes(marke));
  if (!it) return { ok: false, grund: `aucune ligne ne porte la marque « ${marke} »` };
  const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
  if (!pz) return { ok: false, grund: "la ligne n a pas de rangee de controle (span.no-print button.linkbtn)" };
  const b = [...pz.querySelectorAll("span.no-print button.linkbtn")].find((x) => n(x.innerText).startsWith(zeichen));
  if (!b) return { ok: false, grund: `aucun bouton « ${zeichen} » sur la ligne`,
    angeboten: [...pz.querySelectorAll("span.no-print button.linkbtn")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const sichtbar = r.width > 0 && r.height > 0 && r.top > -1 && r.bottom < (window.innerHeight + 1);
  b.click();
  return { ok: true, geklickt: n(b.innerText), sichtbar, rect: { top: Math.round(r.top), height: Math.round(r.height) } };
}, { marke, zeichen });

/** Clic sur le 🗑 de l en-tete de NOTRE ligne (le retrait, qui archive). */
const dokEntfernenKlick = (page, marke) => page.evaluate((marke) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
  if (!sec) return { ok: false, grund: "section 🗄️ absente" };
  const it = [...sec.querySelectorAll(".kf-liste .kf-item")]
    .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
    .find((x) => n(x.innerText).includes(marke));
  if (!it) return { ok: false, grund: `aucune ligne active ne porte la marque « ${marke} »` };
  const b = [...it.querySelectorAll(".kf-item-h button.linkbtn")].find((x) => n(x.innerText) === "🗑");
  if (!b) return { ok: false, grund: "aucun bouton 🗑 dans l en-tete de la ligne",
    angeboten: [...it.querySelectorAll(".kf-item-h button")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, marke);

/** Clic sur un bouton de la corbeille, vise par son `data-testid` — donc par
 *  l IDENTIFIANT de la piece, jamais par un mot. */
const archivKnopfKlick = (page, testId) => page.evaluate((testId) => {
  const det = document.querySelector("section.sec details.vw-archiv");
  if (det) det.open = true;
  const b = document.querySelector(`[data-testid="${testId}"]`);
  if (!b) return { ok: false, grund: `aucun bouton [data-testid="${testId}"] — le RueckwegKnopf ne se rend pas sans le droit (VERWALTUNG_RUECKWEG_ROLLEN)` };
  if (b.disabled) return { ok: false, grund: `bouton [data-testid="${testId}"] ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, testId);

/** Referme un formulaire reste ouvert d un geste precedent — il cacherait le
 *  bouton « ＋ » (`{!form && <button …>}`). On vise le « Abbrechen » de la
 *  section NOMMEE : sa place dans `.kf-lt-akt` n est pas traduite, mais un
 *  `document.querySelector` global viserait le formulaire du registre 🗂️. */
const formularSchliessen = (page, pikto) => page.evaluate((p) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === p);
  const b = sec && sec.querySelector(".kf-item.blau .kf-lt-akt button.btn-ghost");
  if (!b) return false;
  b.click();
  return true;
}, pikto);

/** Depose NOTRE document si le dossier ne le porte pas deja. Chaque geste du
 *  lot l appelle : un rejeu partiel (--anker) doit pouvoir se jouer seul, et
 *  un rejeu complet ne doit pas deposer une seconde piece.
 *  LE TYPE EST CHOISI, PAS SUBI : ni Pflicht, ni Voraussetzung de fonction, ni
 *  medical — sinon l homme serait NICHT PLANBAR et sa paie bloquee entre le
 *  depot et le controle. */
/** OUVRIR LE DOSSIER DE L HOMME, et attendre qu il soit vraiment monte.
 *  Extrait de `dokumentSicherstellen` le 17.09 : les gestes documentaires
 *  doivent pouvoir lire la CORBEILLE du dossier AVANT de decider s ils
 *  deposent quoi que ce soit (voir `archivUnsere`). */
async function dossierOeffnen(page) {
  const wahl = await maWaehlen(page, maName(MA));
  if (!wahl.ok) return { ok: false, grund: `le Mitarbeiter ${maName(MA)} ne se choisit pas : ${wahl.grund}` };
  await warten(900);
  await formularSchliessen(page, "🗄️");
  await warten(300);
  const da = await abwarten(page, (m) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    if (!sec) return null;
    // « pret » : le dossier est monte (liste de pieces OU etat vide OU bouton ＋)
    const knopf = [...sec.querySelectorAll("button")].some((b) => n(b.innerText).startsWith("＋"));
    // `unsere` regarde la liste ACTIVE seule : la corbeille vit dans un
    // <details> et n affiche pas la Notiz, donc la marque ne s y lit jamais —
    // une piece archivee ne doit surtout pas passer pour une piece en place.
    return knopf ? { pret: true, unsere: [...sec.querySelectorAll(".kf-item")]
      .filter((x) => !x.closest("details")).some((x) => n(x.innerText).includes(m)) } : null;
  }, DOK_MARKE, SEKTION_S);
  if (!da) return { ok: false, grund: `le dossier du Mitarbeiter ne se monte pas : aucun bouton « ＋ » dans la section 🗄️ en ${SEKTION_S} s`
    + (await nochSkelett(page) ? " — le squelette .skel-lade est encore la (morceau a la demande, App.jsx l.295)" : "") };
  return { ok: true, unsere: !!da.unsere };
}

async function dokumentSicherstellen(page, o) {
  const da = await dossierOeffnen(page);
  if (!da.ok) return { ok: false, grund: da.grund };
  if (da.unsere) {
    // La piece est deja la : on relit son TYPE pour que le nettoyage sache
    // quoi corroborer ensuite.
    const d = await dokZeilen(page, DOK_MARKE);
    const z = d && d.zeilen ? d.zeilen.find((x) => x.unsere) : null;
    const typ = z ? z.typ.replace(/^📄\s*/, "").replace(/^🔒\s*/, "") : null;
    return { ok: true, schon_da: true, typ, zeile: z ? z.text : null };
  }

  // LE TYPE QUI NE FERME PERSONNE. Le registre 🗂️ est sur le meme ecran.
  const register = await dokumentTypenRegister(page);
  if (!register) return { ok: false, grund: "le registre des Dokumenttypen (section « 🗂️ ») ne se lit pas : le type du document ne peut pas etre choisi en connaissance de cause" };
  const harmlos = register.filter((t) => t.id && !t.pflicht && !t.funktionen && !t.medizinisch);
  if (!harmlos.length) return { ok: false,
    grund: "aucun Dokumenttyp du registre ne ferme personne (tous Pflicht, Voraussetzung de fonction, ou medicaux) : deposer une piece fermerait "
      + `${maName(MA)} pour toutes ses fonctions et bloquerait sa paie — la recette ne joue pas ce prix-la`,
    register };

  // ＋ Dokument hinzufügen — le « ＋ » n est pas traduit, le reste du libelle si.
  const auf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    const b = sec && [...sec.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("＋"));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!auf) return { ok: false, grund: "le bouton « ＋ Dokument hinzufügen » est absent de la section 🗄️" };
  await warten(600);

  // Le formulaire, CHERCHE DANS SA SECTION : l ecran `dokumente` en porte un
  // second, celui du registre 🗂️, qui vient avant dans le DOM.
  const gefuellt = await page.evaluate(({ ablauf, marke, ids }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    const form = sec && sec.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, grund: "le formulaire (.kf-item.blau .fp-form de la section 🗄️) ne s est pas ouvert" };
    const poser = (el, v) => {
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    // CLAUSE 459 — la liste « Dokumenttyp » est une JosanWahl : elle se pose
    // hors de ce releve, par `typWahlen` juste apres.
    const daten = [...form.querySelectorAll("input[type=date]")];
    if (daten.length < 2) return { ok: false, grund: `le formulaire n a que ${daten.length} champ(s) de date` };
    poser(daten[1], ablauf);                       // Ablaufdatum (le 1er est « Ausgestellt am »)
    const ta = form.querySelector("textarea");
    if (ta) poser(ta, marke);
    return { ok: true, notiz: !!ta };
  }, { ablauf: DOK_ABLAUF, marke: DOK_MARKE, ids: harmlos.map((t) => t.id) });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund, diag: gefuellt };
  await warten(400);

  // LE TYPE SE DESIGNE PAR SON ID **ET** PAR SON NOM. L id est la clef du
  // registre, et le nom vient du MEME ecran (la cellule `td.b` de la ligne du
  // type) : ce n est donc pas une traduction devinee. Sur un <select> natif
  // c est l id qui sert, sur une JosanWahl le nom — et le verdict dit lequel.
  const DOK_FORM_WURZEL = { sel: "section.sec", textSel: ".sec-n", text: "🗄️", innen: ".kf-item.blau .fp-form" };
  let typWahl = null;
  for (const t of harmlos) {
    const r = await waehlen(page, o, { innerhalb: DOK_FORM_WURZEL, index: 0 }, { wert: t.id, text: t.text }, { genau: true, marke: "vw2_dokumenttyp" });
    if (r.ok) { typWahl = { ...r, id: t.id }; break; }
    typWahl = { ...r, id: t.id };
  }
  if (!typWahl || !typWahl.ok) {
    return { ok: false, grund: `aucun des ${harmlos.length} type(s) inoffensif(s) du registre n est offert au formulaire 🗄️ : ${typWahl ? typWahl.grund : "aucun type a essayer"}`,
      diag: { ...gefuellt, harmlos: harmlos.map((t) => ({ id: t.id, text: t.text })) } };
  }
  gefuellt.typ = typWahl.text;
  gefuellt.typId = typWahl.id;
  gefuellt.typ_art = typWahl.art;
  await warten(300);

  const vorToasts = await toastWache(page);
  const gespeichert = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    const b = sec && sec.querySelector(".kf-item.blau .kf-lt-akt button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton « Speichern » dans le formulaire de la section 🗄️" };
    if (b.disabled) return { ok: false, grund: "le bouton « Speichern » est ferme (garde dokBusy)" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  });
  if (!gespeichert.ok) return { ok: false, grund: gespeichert.grund };

  const erschienen = await abwartenMitToast(page, (m) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
    if (!sec) return null;
    const it = [...sec.querySelectorAll(".kf-liste .kf-item")]
      .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
      .find((x) => n(x.innerText).includes(m));
    return it ? { text: n(it.innerText).slice(0, 220) } : null;
  }, DOK_MARKE, WIRKUNG_S, vorToasts);
  if (!erschienen.r) {
    // La NOTIZ vit dans `state:personalakte` (repository.js l.393, SENSIBEL) :
    // si elle ne se relit pas, la marque ne tient pas, et un second appel
    // deposerait une piece de plus. On s arrete, on le dit.
    return { ok: false,
      grund: erschienen.fehler
        ? `la porte refuse le depot : « ${erschienen.fehler} »`
        : `le document depose ne reparait pas avec sa Notiz dans le dossier (${stilleWort(erschienen)}) — la marque « ` + DOK_MARKE
          + " » ne se relit pas (la Notiz vit dans state:personalakte) : on n en depose pas un second",
      toasts: erschienen.toasts };
  }
  if (o && typeof o.mesure === "function") o.mesure("be_vw2_dokument_gelegt", { typ: gefuellt.typ, zeile: erschienen.r.text });
  return { ok: true, schon_da: false, typ: gefuellt.typ, typId: gefuellt.typId, zeile: erschienen.r.text };
}

/** LE NETTOYAGE DE CE QUE LA RECETTE A DEPOSE — et de RIEN d autre.
 *  Il ne part que si CE geste a depose la piece (`schon_da === false`), il
 *  exige un SEUL identifiant neuf dans la corbeille, et il verifie que la
 *  ligne neuve porte le type depose. A la moindre ambiguite il s abstient :
 *  un doute sur l identifiant, ici, c est une purge Art. 17 irreversible sur
 *  une piece du monde joue. Rend toujours un compte rendu, jamais une
 *  exception : il tourne dans un `finally`. */
async function dokumentAufraeumen(page, gelegt) {
  // 23.09.2026, contre-verification — CE QUE LE `catch` DOIT SAVOIR.
  // `mitAufraeumen` ne renverse le verdict que sur `putz.archiviert === true`.
  // Ces deux variables vivent DONC hors du `try` : entre l archivage relu et
  // la purge, deux appels bruts peuvent jeter (`archivKnopfKlick` et
  // `frageBestaetigen` sont de simples `page.evaluate`, et `kontextUeberleben`
  // ne rattrape ni un protocolTimeout ni « Target closed »). Sans elles,
  // l exception rendait un compte rendu SANS `archiviert`, la piece dormait
  // archivee dans la Personalakte, et les trois gestes documentaires gardaient
  // leur PASS : la faute exacte que ce fichier pretend corriger.
  let archiviert = false;
  let archivId = null;
  // Et un troisieme etat, parce que « pas archivee » et « on ne sait pas » ne
  // sont pas la meme chose : des que la boite de retrait est validee, la piece
  // PEUT etre partie. Tant qu on ne l a pas relue, on ne dit ni l un ni
  // l autre — on dit qu on ne sait pas, et `mitAufraeumen` refuse le vert.
  let bestaetigt = false;
  let unklar = false;
  try {
    if (!gelegt || !gelegt.ok) return { versucht: false, grund: "rien n a ete depose par ce geste" };
    if (gelegt.schon_da !== false) return { versucht: false, grund: "la piece etait deja la avant ce geste : elle ne lui appartient pas" };
    // 17.09.2026 — ON N ARCHIVE PAS CE QU ON NE POURRA PAS PURGER.
    // Le nettoyage fait DEUX gestes : 🗑 (archive) puis « Endgültig löschen »
    // (purge). La purge passe par `monatsWache(alt.deletedAt)` — mois COURANT.
    // Quand ce mois est clos, l archivage part et la purge est refusee : la
    // piece finit ORPHELINE a la corbeille, sans chemin de retour. Une piece
    // laissee ACTIVE, elle, porte sa Notiz : le tour suivant la reconnait
    // (`dokumentSicherstellen` la rend `schon_da`) et n en depose pas une
    // seconde. Entre deux imperfections on garde celle qui se rattrape.
    if (MONAT_OFFEN !== true) return { versucht: false, gereinigt: false,
      grund: (MONAT_OFFEN === false
        ? `nettoyage NON tente : une porte de retour a refuse dans ce lauf en nommant le mois clos (« ${MONAT_WORT || "mois clos"} »). `
        : "nettoyage NON tente : aucune porte de retour n a encore repondu dans ce lauf, donc on ne SAIT pas si la purge est possible. ")
        + "Archiver sans le savoir rendrait la piece impurgeable si le mois courant est clos. Elle reste ACTIVE sur le dossier, avec sa Notiz « "
        + DOK_MARKE + " » et un type qui ne ferme personne : le geste suivant la reprend (`schon_da`) au lieu d en deposer une autre, "
        + "et `verwaltung-dokument-endgueltig` la purge quand la purge marche." };

    const d = await dokZeilen(page, DOK_MARKE);
    if (!d) return { versucht: false, grund: "la section 🗄️ ne se lit plus : nettoyage abandonne" };
    const unsere = d.zeilen ? d.zeilen.find((z) => z.unsere) : null;
    if (!unsere) return { versucht: false, grund: "la piece de la recette n est plus dans la liste active (deja retiree ou purgee par le geste)" };

    const vorher = await archivLesen(page);
    if (!vorher) return { versucht: false, grund: "la corbeille ne se lit pas : sans l etat d avant, aucun bouton de purge ne sera clique" };

    // LE SILENCE D AVANT LE NETTOYAGE, ET POURQUOI IL MANQUAIT.
    // `toastWache` pose sa marque juste avant le 🗑, et `abwartenMitToast`
    // rend `fertig(null)` des le PREMIER toast `err` ne apres elle (voir la
    // branche `if (fehler) return fertig(null)`). Un accuse en retard du flux
    // principal qui vient de s achever se lisait donc comme le refus de NOTRE
    // retrait : `archiviert: false` alors que le retrait avait pu aboutir, une
    // piece orpheline, et un verdict intact. C est le cas meme que
    // `ruheVorGeste` existe pour tuer — le nettoyage n y avait pas droit.
    await ruheVorGeste(page);
    const markeWeg = await toastWache(page);
    const k = await dokEntfernenKlick(page, DOK_MARKE);
    if (!k.ok) return { versucht: true, archiviert: false, grund: k.grund };
    const b1 = await frageBestaetigen(page, `${GRUND} · Aufraeumen der Probe`);
    if (!b1.valide) return { versucht: true, archiviert: false, grund: `la boite de retrait ne s est pas validee : ${b1.grund}` };
    bestaetigt = true;   // a partir d ici la piece PEUT etre partie

    const nachEntfernen = await abwartenMitToast(page, ({ alt, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
      if (!sec) return null;
      const aktiv = [...sec.querySelectorAll(".kf-liste .kf-item")]
        .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
        .some((x) => n(x.innerText).includes(m));
      const det = sec.querySelector("details.vw-archiv");
      if (det) det.open = true;
      const items = det ? [...det.querySelectorAll(".kf-item[data-archiv]")] : [];
      const neu = items.filter((x) => !alt.includes(x.getAttribute("data-archiv")));
      if (aktiv || !neu.length) return null;
      return { neu: neu.map((x) => ({ id: x.getAttribute("data-archiv"), text: n(x.innerText).slice(0, 200) })) };
    }, { alt: vorher.ids, m: DOK_MARKE }, WIRKUNG_S, markeWeg);
    if (!nachEntfernen.r) {
      // 23.09.2026 — ON NE DIT PAS « ELLE EST RESTEE » SANS L AVOIR RELU.
      // L attente rend `null` pour DEUX mondes qui n ont rien a voir : la
      // piece est encore active (elle se rattrape toute seule, le geste
      // suivant la reprend par `schon_da`), ou elle a QUITTE la liste active
      // sans qu un identifiant neuf se lise a la corbeille — et c est une
      // orpheline. Le motif affirmait le premier sans jamais le verifier.
      let nochAktiv = null;
      try {
        const d2 = await dokZeilen(page, DOK_MARKE);
        nochAktiv = d2 && d2.zeilen ? !!d2.zeilen.find((z) => z.unsere) : null;
      } catch { nochAktiv = null; }
      if (nochAktiv === false) archiviert = true;
      if (nochAktiv === null) unklar = true;
      return { versucht: true, archiviert, unklar,
        grund: (nachEntfernen.fehler ? `la porte refuse le retrait : « ${nachEntfernen.fehler} »`
          : `l effet du 🗑 ne se relit pas — ${stilleWort(nachEntfernen)}`)
          + (nochAktiv === true
            ? " · RELU APRES COUP : la piece de la recette est ENCORE ACTIVE sur le dossier avec sa Notiz — rien n est orphelin, le geste suivant la reprend (`schon_da`)"
            : nochAktiv === false
              ? ` · RELU APRES COUP : la piece a QUITTE la liste active sans qu un identifiant neuf se lise dans « 🗃 Archivierte Dokumente » — elle est orpheline dans la Personalakte de ${maName(MA)} (echeance ${DOK_ABLAUF}), a chercher sous « 🗃 Archivierte Dokumente » de l ecran Dokumente & Scheine`
              : " · la liste active ne se relit plus : on ne SAIT pas si la piece est restee sur le dossier ou si elle est partie a la corbeille — a verifier a l ecran") };
    }

    // ICI, ET PAS AVANT : la piece a QUITTE la liste active et un identifiant
    // neuf est apparu dans la corbeille. A partir de cette ligne, toute sortie
    // — y compris par une exception — doit dire que la piece est archivee.
    archiviert = true;

    const juge = einzigeNeueZeile(nachEntfernen.r.neu, gelegt.typ, "la piece de la recette");
    if (!juge.ok) return { versucht: true, archiviert: true, gereinigt: false,
      grund: `${juge.grund} — la piece de la recette reste dans « 🗃 Archivierte Dokumente »` };
    archivId = juge.zeile.id;

    // La guette s arme AVANT le clic : le refus de la porte peut precer
    // l attente, et un toast releve apres coup n est jamais la.
    const markePurge = await toastWache(page);
    const ke = await archivKnopfKlick(page, `dok-endgueltig-${juge.zeile.id}`);
    if (!ke.ok) return { versucht: true, archiviert: true, gereinigt: false, id: juge.zeile.id, grund: ke.grund };
    const b2 = await frageBestaetigen(page, `${GRUND} · Aufraeumen (Art. 17)`);
    if (!b2.valide) return { versucht: true, archiviert: true, gereinigt: false, id: juge.zeile.id,
      grund: `la boite de purge ne s est pas validee : ${b2.grund}` };

    const weg = await abwartenMitToast(page, (id) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
      if (!sec) return null;
      const det = sec.querySelector("details.vw-archiv");
      if (det) det.open = true;
      const da = !!(det && det.querySelector(`.kf-item[data-archiv="${id}"]`));
      return da ? null : { weg: true };
    }, juge.zeile.id, WIRKUNG_S, markePurge);
    if (!weg.r) {
      // Ce que la porte a dit se retient pour les gestes suivants DU MEME
      // LAUF : ils n archiveront plus rien qu ils ne pourraient purger.
      if (weg.fehler) { MONAT_OFFEN = false; MONAT_WORT = weg.fehler; }
      return { versucht: true, archiviert: true, gereinigt: false, id: juge.zeile.id,
        grund: (weg.fehler ? `la porte refuse la purge : « ${weg.fehler} »` : `la piece reste a la corbeille apres la purge confirmee — ${stilleWort(weg)}`)
          + ` — la piece de la recette reste dans « 🗃 Archivierte Dokumente » (id ${juge.zeile.id}, echeance ${DOK_ABLAUF}) : le tour suivant la reconnaitra a cette echeance au lieu d en deposer une seconde` };
    }
    MONAT_OFFEN = true;
    return { versucht: true, archiviert: true, gereinigt: true, id: juge.zeile.id };
  } catch (e) {
    // Le `catch` rend ce qu il SAIT, et surtout le drapeau qui renverse le
    // verdict. Un motif qui raconte l echec pendant que le statut reste vert
    // est precisement la faute qu on traque : quand la piece est archivee, ce
    // compte rendu doit faire tomber le geste en FAIL par `mitAufraeumen`, et
    // nommer au pupitre l objet reste casse et le geste qui le repare.
    return { versucht: true, archiviert, unklar: unklar || (!archiviert && bestaetigt),
      gereinigt: false, ...(archivId ? { id: archivId } : {}),
      grund: `nettoyage interrompu : ${(e && e.message) || e}`
        + (archiviert
          ? ` — la piece de la recette etait DEJA archivee quand l exception est tombee (echeance ${DOK_ABLAUF}${archivId ? `, id ${archivId}` : ", identifiant non releve"}) : elle est restee dans « 🗃 Archivierte Dokumente » de la Personalakte de ${maName(MA)}`
          : bestaetigt
            ? ` — le retrait avait ete CONFIRME mais son effet n avait pas encore ete relu : la piece de la recette (echeance ${DOK_ABLAUF}) est soit encore ACTIVE sur le dossier de ${maName(MA)}, soit deja dans « 🗃 Archivierte Dokumente » — a verifier a l ecran Dokumente & Scheine avant de conclure`
            : " — rien n avait encore ete confirme : la piece est restee ACTIVE sur le dossier avec sa Notiz, et le geste suivant la reprend (`schon_da`)") };
  }
}

// ------------------------------------------------------------
//  23.09.2026, CONTRE-VERIFICATION — LE VERDICT PEUT ETRE RENVERSE PAR LE
//  NETTOYAGE, ET IL DOIT L ETRE.
//
//  CE QUI ETAIT ECRIT. Les trois gestes documentaires rendaient leur statut
//  tel quel et rangeaient le compte rendu du `finally` dans `lu.aufraeumen` :
//    `return { ...r, lu: { ...(r.lu || {}), aufraeumen: putz } };`
//  Un nettoyage qui ARCHIVE la piece puis se voit refuser la purge (les deux
//  portes jugent `alt.deletedAt`, donc le mois COURANT) la laisse dans la
//  corbeille de la Personalakte d un homme reel, sans aucun chemin de retour
//  tant que ce mois est clos — et le geste rendait PASS, le degat range dans
//  un champ que personne ne lit.
//
//  C est mot pour mot la faute de la lecon H : un vert paye par un monde
//  ampute. Un monde qu on n a pas su rendre est un FAIL, et le motif NOMME la
//  piece restee la et les deux gestes qui la reparent a la main.
//
//  CE QUI NE RENVERSE PAS LE VERDICT : le nettoyage non tente, ou interrompu
//  AVANT d archiver. La piece reste alors ACTIVE sur le dossier avec sa Notiz,
//  le geste suivant la reprend (`schon_da`) et `verwaltung-dokument-endgueltig`
//  la purge des que la purge marche. C est une imperfection qui se rattrape
//  toute seule ; l autre, non.
// ------------------------------------------------------------
function mitAufraeumen(r, putz) {
  const lu = { ...((r && r.lu) || {}), aufraeumen: putz };
  if (putz && putz.archiviert === true && putz.gereinigt !== true) {
    return { statut: "FAIL", lu,
      grund: (r && r.grund ? `${r.grund} — ET LE MONDE N EST PAS RENDU : ` : "LE MONDE N EST PAS RENDU : ")
        + "le nettoyage a ARCHIVE la piece de la recette"
        + (putz.id ? ` (id ${putz.id}, echeance ${DOK_ABLAUF})` : "")
        + ` puis n a pas pu la purger — ${putz.grund || "sans motif"}. Elle dort dans « 🗃 Archivierte Dokumente » de la Personalakte de ${maName(MA)}, `
        + "et les deux portes de retour (`dokumentWiederherstellen`, `dokumentEndgueltigLoeschen`) jugent le mois du RETRAIT, c est-a-dire le mois courant : tant qu il est clos, aucune ne l en sort. "
        + "A LA MAIN, DANS CET ORDRE : la chefin (ou master, ou lohn — domaine `abschluss` de src/lib/roles.js) rouvre le mois sur Lohn > Monatsabschluss, motif obligatoire ; "
        + "puis la Verwaltung ouvre « Dokumente & Scheine », choisit " + maName(MA) + ", deplie « 🗃 Archivierte Dokumente » et joue « 🗑 Endgültig löschen » sur cette ligne."
        + (r && r.statut && r.statut !== "FAIL" ? ` (Le geste lui-meme avait mesure « ${r.statut} » ; il ne peut pas rester vert au prix d une piece abandonnee.)` : "") };
  }
  // 23.09.2026 — ET LE DOUTE NE RESTE PAS VERT NON PLUS. Quand le retrait a
  // ete confirme mais que son effet n a pas pu etre relu, on ne SAIT pas si
  // la piece est encore sur le dossier ou deja a la corbeille. Affirmer l un
  // ou l autre serait inventer ; garder le vert serait payer un monde qu on
  // n a pas verifie. Le motif dit exactement ce qu on ignore et ou regarder.
  if (putz && putz.unklar === true && putz.gereinigt !== true) {
    return { statut: "FAIL", lu,
      grund: (r && r.grund ? `${r.grund} — ET LE MONDE N EST PAS VERIFIE : ` : "LE MONDE N EST PAS VERIFIE : ")
        + `le nettoyage a confirme le retrait de la piece de la recette (echeance ${DOK_ABLAUF}) et n a pas pu en relire l effet — ${putz.grund || "sans motif"}. `
        + `Elle est soit encore ACTIVE sur le dossier de ${maName(MA)}, soit dans « 🗃 Archivierte Dokumente » sans avoir ete purgee. `
        + "A LA MAIN : la Verwaltung ouvre « Dokumente & Scheine », choisit " + maName(MA) + `, cherche la ligne d echeance ${DOK_ABLAUF} dans la liste active PUIS dans « 🗃 Archivierte Dokumente », et la purge si elle y dort.`
        + (r && r.statut && r.statut !== "FAIL" ? ` (Le geste lui-meme avait mesure « ${r.statut} » ; un monde non verifie ne se rend pas vert.)` : "") };
  }
  return { ...r, lu };
}

/** Le nom d un type sans son pictogramme : la corbeille ecrit « 🗃 <nom> », la
 *  liste active « 📄 <nom> » ou « 🔒 <nom> », le registre « 📄 <nom> ». Le nom
 *  lui-meme est une donnee de la maison, pas un mot traduit : c est lui qu on
 *  compare. */
const reinTyp = (s) => String(s || "").replace(/^\s*(?:🗃|📄|🔒)\s*/, "").trim();

/** LA CORROBORATION DU TYPE, AVANT DE TOUCHER UNE PIECE D UN TOUR PRECEDENT.
 *
 *  23.09.2026, contre-verification. `archivUnsere` reconnait la piece d hier a
 *  son ECHEANCE SEULE — la corbeille n affiche pas la Notiz. Une echeance
 *  n est pas une identite : le jour ou une piece du monde joue porte la meme,
 *  le « ↩ Wiederherstellen » rendrait a la vie un document qu un humain avait
 *  deliberement retire (et rouvrirait la planifiabilite d un mois dont la paie
 *  est arretee), et le « 🗑 Endgültig löschen » le DETRUIRAIT POUR TOUJOURS
 *  (Art. 17 : le fichier et son nom quittent la Personalakte). Une ligne
 *  unique ne prouve rien de plus qu une date.
 *
 *  On exige donc un SECOND FAIT, lu au registre 🗂️ du meme ecran : le type de
 *  la ligne doit etre un de ceux que la recette a le droit de deposer (ni
 *  Pflicht, ni Voraussetzung de fonction, ni medical — `dokumentSicherstellen`
 *  ne choisit que dans cette liste). Un type hors de cette liste n a pas pu
 *  venir de nous. Un registre illisible vaut un REFUS, jamais un
 *  laissez-passer : ce sont des boutons de retour et de purge. */
async function typKorroboriert(page, zeile) {
  const register = await dokumentTypenRegister(page);
  if (!register) return { ok: false,
    grund: "le registre des Dokumenttypen (section « 🗂️ ») ne se lit pas : le TYPE de la piece archivee ne peut pas etre corrobore, et son echeance seule ne suffit pas pour cliquer un retour ou une purge — aucun bouton ne sera clique" };
  const erlaubt = register.filter((t) => t.id && !t.pflicht && !t.funktionen && !t.medizinisch).map((t) => reinTyp(t.text));
  const typ = reinTyp(zeile && zeile.typ);
  if (!typ) return { ok: false,
    grund: `la ligne archivee (id ${zeile && zeile.id}) ne porte pas de type lisible (.kf-item-t) : rien ne corrobore l echeance, aucun bouton ne sera clique` };
  if (!erlaubt.includes(typ)) return { ok: false,
    grund: `la piece archivee (id ${zeile.id}) porte l echeance de la recette (${DOK_ABLAUF}) mais son type est « ${typ} », qui n est PAS un des types que la recette a le droit de deposer `
      + `(${erlaubt.length ? erlaubt.join(" · ") : "aucun type inoffensif au registre"}) : elle ne vient pas de nous — ou son type est devenu Pflicht depuis. `
      + "On ne rend pas a la vie, et on ne detruit surtout pas, une piece du monde joue sur la foi d une date. Aucun bouton n a ete clique." };
  return { ok: true, typ };
}

// ------------------------------------------------------------
//  LES SCHULUNGEN (section « 🎓 »)
// ------------------------------------------------------------

/** Le tableau des formations : une entree par ligne, cellule par cellule.
 *  L ordre des colonnes vient du JSX (Thema, Mitarbeiter, Zeitraum, Status,
 *  Kosten, Bezahlt, actions) — il ne depend d aucune traduction. */
const schulungZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
  if (!sec) return null;
  const tbl = sec.querySelector("table.tbl");
  if (!tbl) return { kopf: n((sec.querySelector(".sec-t") || {}).innerText), zeilen: null };
  return {
    kopf: n((sec.querySelector(".sec-t") || {}).innerText),
    summen: [...sec.querySelectorAll(".conf-pill")].map((x) => n(x.innerText).slice(0, 160)),
    zeilen: [...tbl.querySelectorAll("tbody tr")].map((tr, i) => {
      const td = [...tr.children];
      const bez = td[5];
      const chip = bez ? bez.querySelector(".kf-chip") : null;
      return {
        i,
        thema: n(td[0] ? td[0].innerText : ""),
        mitarbeiter: n(td[1] ? td[1].innerText : ""),
        zeitraum: n(td[2] ? td[2].innerText : ""),
        status: n(td[3] ? td[3].innerText : ""),
        status_klasse: td[3] && td[3].querySelector(".kf-chip") ? td[3].querySelector(".kf-chip").className : null,
        kosten: n(td[4] ? td[4].innerText : ""),
        bezahlt_text: n(bez ? bez.innerText : ""),
        bezahlt_klasse: chip ? chip.className : null,
        bezahlt_knopf: !!(bez && bez.querySelector("button")),
      };
    }),
  };
});

/** NOTRE ligne au tableau, ou `null` — sans jamais jeter.
 *  23.09.2026 : `schulungZeilen` rend `null` quand la section 🎓 manque et
 *  `{ zeilen: null }` quand le tableau n est pas monte. Deriver
 *  `(await schulungZeilen(page)).zeilen.find(...)` faisait donc remonter un
 *  TypeError — et il le faisait justement dans les branches qui etaient en
 *  train d ECRIRE un motif d echec, si bien que le rouge partait sans sa
 *  raison. Un degat qu on ne nomme pas est pire qu un rouge. */
const unsereSchulung = async (page) => {
  let t = null;
  try { t = await schulungZeilen(page); } catch { t = null; }
  return t && t.zeilen ? t.zeilen.find((z) => z.thema.includes(SCHULUNG_THEMA)) || null : null;
};

/** La corbeille des formations, ouverte et lue par IDENTIFIANT.
 *  `null` = la SECTION manque : une mesure qu on n a pas, pas un monde vide. */
const schulungKorbLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
  if (!sec) return null;
  const det = sec.querySelector("details.vw-archiv");
  if (!det) return { da: false, ids: [], zeilen: [] };
  det.open = true;
  const items = [...det.querySelectorAll(".kf-item[data-papierkorb]")];
  return {
    da: true,
    ids: items.map((x) => x.getAttribute("data-papierkorb")),
    zeilen: items.map((x) => ({
      id: x.getAttribute("data-papierkorb"),
      thema: n((x.querySelector(".kf-item-t") || {}).innerText),
      zurueck: !!x.querySelector(`[data-testid="schulung-zurueck-${x.getAttribute("data-papierkorb")}"]`),
      text: n(x.innerText).slice(0, 240),
    })),
  };
});

/** Clic sur un bouton de la colonne d actions d une formation (« ✎ » ou « 🗑 »). */
const schulungAktion = (page, thema, zeichen) => page.evaluate(({ thema, zeichen }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
  const tbl = sec && sec.querySelector("table.tbl");
  if (!tbl) return { ok: false, grund: "aucun tableau dans la section 🎓" };
  const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
  if (!tr) return { ok: false, grund: `aucune ligne « ${thema} » dans le tableau` };
  const b = [...tr.querySelectorAll("td:last-child button")].find((x) => n(x.innerText) === zeichen);
  if (!b) return { ok: false, grund: `aucun bouton « ${zeichen} » sur la ligne`,
    angeboten: [...tr.querySelectorAll("td:last-child button")].map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true };
}, { thema, zeichen });

/** RETIRE la formation de la recette — la sienne, jamais une autre. Elle part
 *  au Papierkorb (la porte DEMENAGE, elle ne detruit pas) : aucun ecran ne
 *  purge une Schulung, et c est dit dans le rapport de l appelant. */
async function schulungEntfernen(page, grund) {
  const vorToasts = await toastWache(page);
  const k = await schulungAktion(page, SCHULUNG_THEMA, "🗑");
  if (!k.ok) return { ok: false, grund: k.grund };
  const b = await frageBestaetigen(page, grund);
  if (!b.valide) return { ok: false, grund: `la boite « Schulung wirklich entfernen? » ne s est pas validee : ${b.grund}` };
  const weg = await abwartenMitToast(page, (thema) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const tbl = sec && sec.querySelector("table.tbl");
    if (!tbl) return null;
    const da = [...tbl.querySelectorAll("tbody tr")]
      .some((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
    return da ? null : { weg: true };
  }, SCHULUNG_THEMA, WIRKUNG_S, vorToasts);
  if (!weg.r) return { ok: false,
    grund: weg.fehler ? `la porte refuse le retrait : « ${weg.fehler} »`
      : `la formation ne quitte pas le tableau apres le 🗑 confirme — ${stilleWort(weg)}` };
  return { ok: true, boite: b.boite };
}

/** Depose NOTRE formation si le tableau ne la porte pas deja. */
async function schulungSicherstellen(page, o) {
  const vorher = await abwarten(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    return sec ? { pret: true } : null;
  }, null, SEKTION_S);
  if (!vorher) return { ok: false, grund: "aucune section « 🎓 » (Ausbildung & Schulungen) sur l ecran" };
  // Meme precaution qu au dossier, et dans SA section : un formulaire reste
  // ouvert cacherait le bouton « ＋ Schulung » de l en-tete.
  await formularSchliessen(page, "🎓");
  await warten(300);
  const jetzt = await schulungZeilen(page);
  if (jetzt && jetzt.zeilen && jetzt.zeilen.some((z) => z.thema.includes(SCHULUNG_THEMA)))
    return { ok: true, schon_da: true };

  const auf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const b = sec && [...sec.querySelectorAll(".sec-h button")].find((x) => n(x.innerText).startsWith("＋"));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!auf) return { ok: false, grund: "le bouton « ＋ Schulung » est absent de l en-tete de la section 🎓" };
  await warten(600);

  const gefuellt = await page.evaluate(({ thema, ma, von, bis }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const form = sec && sec.querySelector(".kf-item.blau .fp-form");
    if (!form) return { ok: false, grund: "le formulaire (.kf-item.blau .fp-form de la section 🎓) ne s est pas ouvert" };
    const poser = (el, v) => {
      // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
      // HTMLInputElement y poserait une propriete "value" que personne ne lit,
      // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
      // avec le motif et le bon outil (_hauswahl.mjs).
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
          + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
        : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const txt = form.querySelector("input.inp:not([type=number])");
    if (!txt) return { ok: false, grund: "aucun champ « Thema » dans le formulaire" };
    poser(txt, thema);
    // CLAUSE 459 — LES TROIS LISTES DU FORMULAIRE SONT DES JosanWahl
    // (VerwaltungBereich.jsx l.1348, 1363, 1371) : elles se posent HORS de ce
    // relevé, par `schulungWahlen` juste après, puisque leurs options
    // n existent dans le DOM qu une fois la feuille ouverte.
    const daten = [...form.querySelectorAll("input[type=date]")];
    if (daten.length < 2) return { ok: false, grund: `le formulaire n a que ${daten.length} champ(s) de date` };
    poser(daten[0], von); poser(daten[1], bis);
    const kosten = form.querySelector("input[type=number]");
    if (kosten) poser(kosten, "0");
    return { ok: true };
  }, { thema: SCHULUNG_THEMA, ma: maName(MA), von: SCHULUNG_VON, bis: SCHULUNG_BIS });
  if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund, diag: gefuellt };
  await warten(400);

  // ------------------------------------------------------------
  //  LES TROIS LISTES, PAR LE SELECTEUR DE LA MAISON.
  //
  //  DEUX D ENTRE ELLES SE POSENT PAR LEUR RANG, ET C EST UN CHOIX ECRIT :
  //  leur premiere option est la BONNE et son libelle est TRADUIT —
  //  « — allgemeine Kosten — » pour la Baustelle (le cout general : aucun
  //  chantier n est charge) et « offen — noch nicht bezahlt » pour le
  //  paiement (VerwaltungBereich.jsx l.1365 et l.1373, tous deux dans `tt()`).
  //  Les chercher par leur mot ferait rougir le lot des qu un compte de la
  //  campagne rend une autre langue ([[un-mot-se-verifie-chez-celui-qui-le-lit]]).
  //  Le Mitarbeiter, lui, se nomme : son nom vient du cahier, pas de l ecran.
  // ------------------------------------------------------------
  const FORM_WURZEL = { sel: "section.sec", textSel: ".sec-n", text: "🎓", innen: ".kf-item.blau .fp-form" };
  const maWahl = await waehlen(page, o, { innerhalb: FORM_WURZEL, index: 0 }, maName(MA), { genau: true, marke: "schulung_mitarbeiter" });
  if (!maWahl.ok) {
    return { ok: false, grund: `la liste « Mitarbeiter » du formulaire 🎓 : ${maWahl.grund}`,
      diag: { art: maWahl.art, optionen: maWahl.optionen } };
  }
  // La Baustelle se vise par son ANCRE (`data-testid`), la seule des trois qui
  // en porte une ; son option de tete est le cout general.
  const bstWahl = await waehlen(page, o, "schulung-baustelle", 0, { marke: "schulung_baustelle" });
  if (!bstWahl.ok) return { ok: false, grund: `la liste « Baustelle » (schulung-baustelle) : ${bstWahl.grund}` };
  const zahlWahl = await waehlen(page, o, { innerhalb: FORM_WURZEL, index: 2 }, 0, { marke: "schulung_bezahlt" });
  if (!zahlWahl.ok) return { ok: false, grund: `la liste « Bezahlt? » du formulaire 🎓 : ${zahlWahl.grund}` };
  gefuellt.mitarbeiter = maWahl.text;
  gefuellt.baustelle_wahl = bstWahl.text;
  gefuellt.bezahlt_wahl = zahlWahl.text;
  gefuellt.wahl_art = { mitarbeiter: maWahl.art, baustelle: bstWahl.art, bezahlt: zahlWahl.art };
  await warten(300);

  const vorToasts = await toastWache(page);
  const gespeichert = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const b = sec && sec.querySelector(".kf-item.blau .kf-lt-akt button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton « Speichern » dans le formulaire de la section 🎓" };
    if (b.disabled) return { ok: false, grund: "le bouton « Speichern » est ferme" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
  });
  if (!gespeichert.ok) return { ok: false, grund: gespeichert.grund };

  const erschienen = await abwartenMitToast(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
    const tbl = sec && sec.querySelector("table.tbl");
    if (!tbl) return null;
    const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(t));
    return tr ? { text: n(tr.innerText).slice(0, 240) } : null;
  }, SCHULUNG_THEMA, WIRKUNG_S, vorToasts);
  if (!erschienen.r) return { ok: false,
    grund: erschienen.fehler ? `la porte refuse la creation : « ${erschienen.fehler} »`
      : `la formation deposee ne reparait pas dans le tableau — ${stilleWort(erschienen)}`,
    toasts: erschienen.toasts };
  if (o && typeof o.mesure === "function") o.mesure("be_vw2_schulung_gelegt", erschienen.r);
  return { ok: true, schon_da: false, mitarbeiter: gefuellt.mitarbeiter, zeile: erschienen.r.text };
}

// ------------------------------------------------------------
//  L URLAUB-VERWALTUNG (section « 🏖 »)
// ------------------------------------------------------------

/** Le compte de conges de toute l equipe, cellule par cellule, plus l etat de
 *  la Vorlage et celui du bandeau de Verfall.
 *  `anspruch_titel` EST LA CLEF DU LOT : la cellule Anspruch porte
 *  `title={anspr.ausVertrag ? tt("aus Vertrag") : ""}` (VerwaltungBereich.jsx
 *  l.1515). Un titre NON VIDE dit « ce droit est derive du contrat, il n a
 *  jamais ete saisi » — et une seule sauvegarde de la fiche le materialiserait
 *  pour toujours. On ne lit pas le MOT (il est traduit), on lit qu il y en a
 *  un. */
const urlaubLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
  if (!sec) return null;
  const vorlageZeile = sec.querySelector(".sec-b .kf-item-z.no-print");
  const knopf = vorlageZeile ? [...vorlageZeile.querySelectorAll("button.linkbtn")]
    .find((b) => n(b.innerText).startsWith("📎")) : null;
  const verfall = [...sec.querySelectorAll("[data-testid^='verfall-zurueck-']")][0] || null;
  const tbl = sec.querySelector("table.tbl");
  return {
    vorlage_zeile: vorlageZeile ? n(vorlageZeile.innerText).slice(0, 240) : null,
    // 24.09.2026 — le texte du DOM : un nom de fichier se compare sans ce que
    // le CSS peint (une capitale de style ferait lire une absence).
    vorlage_zeile_roh: vorlageZeile ? n(vorlageZeile.textContent).slice(0, 240) : null,
    vorlage_datei: knopf ? n(knopf.innerText) : null,
    datei_feld: !!sec.querySelector("input[type=file]"),
    verfall_knopf: !!verfall,
    verfall_testid: verfall ? verfall.getAttribute("data-testid") : null,
    verfall_bandeau: verfall && verfall.parentElement ? n(verfall.parentElement.innerText).slice(0, 220) : null,
    zeilen: tbl ? [...tbl.querySelectorAll("tbody tr")].map((tr, i) => {
      const td = [...tr.children];
      return {
        i,
        mitarbeiter: n(td[0] ? td[0].innerText : ""),
        anspruch: n(td[1] ? td[1].innerText : ""),
        anspruch_titel: td[1] ? (td[1].getAttribute("title") || "") : "",
        genommen: n(td[2] ? td[2].innerText : ""),
        uebertrag: n(td[3] ? td[3].innerText : ""),
        rest: n(td[4] ? td[4].innerText : ""),
        verfaellt: n(td[5] ? td[5].innerText : ""),
        bearbeitbar: !!(td[6] && td[6].querySelector("button.linkbtn")),
        in_bearbeitung: !!tr.querySelector("input.inp.cell"),
      };
    }) : null,
  };
});

// ------------------------------------------------------------
//  24.09.2026 — LA VORLAGE : le temoin de la porte de retour, le rechargement
//  qui prouve le serveur, et le retrait (quand la porte existe).
// ------------------------------------------------------------

/** Le TEMOIN de la porte de retour, lu AVANT de poser et sans rien ecrire :
 *  l attribut `data-rueckweg` que la ligne « 📄 Urlaubsantrag-Vorlage » porte
 *  quand l ecran rend le retrait pour le droit de ce profil (proposition
 *  DECISION src-verwaltung-urlaubvorlage-entfernen). `null` = pas de porte. */
async function vorlageRueckwegZeuge(page) {
  try {
    return await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
      const z = sec && sec.querySelector(".sec-b .kf-item-z.no-print");
      return z ? (z.getAttribute("data-rueckweg") || null) : null;
    });
  } catch { return null; }
}

/** LE RECHARGEMENT QUI PROUVE LE SERVEUR (doctrine B) : on attend que la page
 *  ait fini d ecrire (240 s), on recharge, on rearme la guette, on revient a
 *  l ecran Urlaub et on attend sa section. */
async function vorlageNeuLaden(page, o) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la section se relit ci-dessous */ }
  await warten(1500);
  await toastWache(page);
  const wo = await zuUrlaub(page, o);
  const da = await abwarten(page, () => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
    return sec && sec.querySelector("input[type=file]") ? { pret: true } : null;
  }, null, SEKTION_S);
  return { schreibungen, wo: wo.ok, da: !!da };
}

/** « 🗑 Vorlage entfernen » (DECISION) : motif obligatoire, puis la ligne
 *  redit « noch keine » — avant ET apres un rechargement. */
async function vorlageEntfernen(page, o, datei) {
  const m = await toastWache(page);
  const klick = await page.evaluate(() => {
    const b = document.querySelector('[data-testid="urlaubvorlage-entfernen"]');
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return true;
  });
  if (!klick) return { ok: false, grund: "le bouton [data-testid=\"urlaubvorlage-entfernen\"] n est pas rendu alors que le temoin data-rueckweg l annoncait" };
  const b = await frageBestaetigen(page, `${GRUND} · ${ANKER_VORLAGE} · Rueckweg des Testmusters ${datei}`);
  if (!b.valide) return { ok: false, boite: b.boite, grund: `la boite « Urlaubsantrag-Vorlage entfernen » ne s est pas validee : ${b.grund}` };
  const weg = await abwartenMitToast(page, (d) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
    const z = sec && sec.querySelector(".sec-b .kf-item-z.no-print");
    if (!z) return null;
    const knopf = [...z.querySelectorAll("button.linkbtn")].some((x) => n(x.textContent).startsWith("📎"));
    return !knopf && !n(z.textContent).includes(d) ? { zeile: n(z.textContent).slice(0, 240) } : null;
  }, datei, WIRKUNG_S, m);
  if (!weg.r) return { ok: false, boite: b.boite, toasts: weg.toasts,
    grund: weg.fehler ? `la porte refuse le retrait : « ${weg.fehler} »` : `le temoin est encore sur la ligne — ${stilleWort(weg)}` };
  await vorlageNeuLaden(page, o);
  const nach = await urlaubLesen(page);
  const leer = !!nach && !nach.vorlage_datei && !String(nach.vorlage_zeile_roh || "").includes(datei);
  return leer
    ? { ok: true, boite: b.boite, zeile_vorher_neuladen: weg.r.zeile, zeile_nachher: nach.vorlage_zeile,
      gesagt: weg.toasts.map((x) => `${x.typ}: ${x.text}`) }
    : { ok: false, boite: b.boite, grund: `apres rechargement, la ligne dit « ${nach && nach.vorlage_zeile} » : le modele n est pas retire cote serveur` };
}

// ============================================================
//  LA TABLE DES GESTES — dans l ORDRE UTILE : ce qui cree vient avant ce qui
//  modifie, ce qui modifie avant ce qui detruit.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S84 · LES DEUX RADARS — une LECTURE, et le clic qui mene au dossier.
  //  La fiche annonce trois faits : le radar rouge « WER IST NICHT PLANBAR »
  //  avec son motif par homme, le radar « LÄUFT DEMNÄCHST AB », et le clic
  //  (souris ou clavier, `klickbar()`) qui ouvre l Unterlagenkasten de la
  //  personne concernee.
  //  LE TROISIEME FAIT EST UNE CONDITION, PAS UNE NOTE. Le clic se juge sur
  //  son EFFET NOMME : le select de la section 🗄️ doit porter, apres coup, le
  //  NOM de la personne de la ligne cliquee. « La valeur a change » ne prouve
  //  rien (elle changerait aussi en ouvrant le dossier de quelqu un d autre).
  //  Le nom se lit dans la ligne : `kf-item-t` = « 👤 <nom> » au radar 🚫 ;
  //  au radar ⏳ le titre est le TYPE, et le nom vit dans le « 👤 » de la
  //  rangee du dessous.
  //  Les lignes du radar 🚫 sont cliquables PAR CONSTRUCTION (le JSX ne pose
  //  aucune condition) : s il en porte et qu aucune ne l est, c est un FAIL.
  //  Celles du radar ⏳ ne le sont pas quand le Mitarbeiter a quitte la maison
  //  (`d.mitarbeiterId && !d.maFehlt`, bord n°218) : le geste est alors
  //  BLOCKED, pas FAIL — l ecran a raison de ne pas offrir une porte vide.
  //  Un radar VIDE a sa forme (`.empty.vw-leer`) : on la DIT, et la lecture
  //  seule reste un PASS.
  // ------------------------------------------------------------
  "verwaltung-radare-dokumente": async (page, o) => {
    await ruheVorGeste(page);
    const wo = await zuDokumente(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Dokumente & Scheine » non atteint : ${wo.grund}` };
    const radare = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = (pikto) => [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === pikto);
      const sperr = sec("🚫"), ablauf = sec("⏳");
      if (!sperr || !ablauf) return null;
      // le nom de la personne : au radar 🚫 il EST le titre ; au radar ⏳ le
      // titre est le type, et le nom vit dans le « 👤 » de la rangee du bas.
      const person = (it) => {
        const t = n((it.querySelector(".kf-item-t") || {}).innerText);
        if (t.startsWith("👤")) return n(t.replace(/^👤\s*/, ""));
        const sp = [...it.querySelectorAll(".kf-item-z span")].find((x) => n(x.innerText).startsWith("👤"));
        return sp ? n(n(sp.innerText).replace(/^👤\s*/, "")) : "";
      };
      const lire = (s) => ({
        titel: n((s.querySelector(".sec-t") || {}).innerText),
        leer: !!s.querySelector(".empty.vw-leer"),
        leer_text: n((s.querySelector(".empty.vw-leer") || {}).innerText).slice(0, 160),
        zeilen: [...s.querySelectorAll(".kf-liste .kf-item")].slice(0, 12).map((it) => ({
          klasse: it.className,
          klickbar: it.classList.contains("klickbar"),
          titel: n((it.querySelector(".kf-item-t") || {}).innerText),
          person: person(it),
          chip: n((it.querySelector(".kf-chip") || {}).innerText).slice(0, 80),
          grund: n((it.querySelector(".kf-item-g") || {}).innerText).slice(0, 200),
          text: n(it.innerText).slice(0, 220),
        })),
      });
      return { nicht_planbar: lire(sperr), laeuft_ab: lire(ablauf) };
    }, null, SEKTION_S);
    if (!radare) return { statut: "BLOCKED",
      grund: `les deux sections de radar (.sec-n « 🚫 » et « ⏳ ») ne se rendent pas en ${SEKTION_S} s sur l ecran Dokumente & Scheine`
        + (await nochSkelett(page) ? " — le squelette .skel-lade est ENCORE la : le morceau a la demande n avait pas fini d arriver" : "") };

    const alle = [...radare.nicht_planbar.zeilen, ...radare.laeuft_ab.zeilen];
    const cible = alle.find((z) => z.klickbar && z.person);

    if (!cible) {
      if (radare.nicht_planbar.zeilen.length)
        return { statut: "FAIL", lu: { ...radare, ecran: wo },
          grund: `le radar « nicht planbar » porte ${radare.nicht_planbar.zeilen.length} ligne(s) et aucune n est cliquable (classe « klickbar ») : le JSX les rend toutes cliquables, le troisieme fait de la fiche est perdu` };
      if (radare.laeuft_ab.zeilen.length)
        return { statut: "BLOCKED", lu: { ...radare, ecran: wo },
          grund: `le radar « läuft demnächst ab » porte ${radare.laeuft_ab.zeilen.length} ligne(s), aucune cliquable : c est le bord n°218 (le Mitarbeiter a quitte la maison, « maFehlt ») — l ecran n offre pas le saut vers un dossier qui n existe plus, le geste ne se joue pas` };
      return { statut: "PASS", lu: { ...radare, ecran: wo,
        sprung_zum_kasten: { versucht: false, grund: "les deux radars sont vides (.empty.vw-leer) : aucune ligne a cliquer, aucune alerte a lire" },
        hinweis: "le Verlauf et la cloche ne sont pas mesures par cette recette ; le second fait de la fiche (un seul exemplaire par type et par personne) non plus" } };
    }

    const vorher = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
      const sel = sec && sec.querySelector(".sec-h select.inp");
      const opt = sel ? (sel.selectedOptions && sel.selectedOptions[0]) : (sec && sec.querySelector(".sec-h .jw-knopf .jw-wert") ? { text: sec.querySelector(".sec-h .jw-knopf .jw-wert").textContent } : null);
      return { wert: sel ? sel.value : null, name: opt ? n(opt.text) : null };
    });
    const geklickt = await page.evaluate((person) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nom = (it) => {
        const t = n((it.querySelector(".kf-item-t") || {}).innerText);
        if (t.startsWith("👤")) return n(t.replace(/^👤\s*/, ""));
        const sp = [...it.querySelectorAll(".kf-item-z span")].find((x) => n(x.innerText).startsWith("👤"));
        return sp ? n(n(sp.innerText).replace(/^👤\s*/, "")) : "";
      };
      const sec = (p) => [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === p);
      for (const p of ["🚫", "⏳"]) {
        const s = sec(p);
        const it = s && [...s.querySelectorAll(".kf-liste .kf-item.klickbar")].find((x) => nom(x) === person);
        if (it) { it.scrollIntoView({ block: "center", behavior: "instant" }); it.click(); return { ok: true, radar: p, person, text: n(it.innerText).slice(0, 160) }; }
      }
      return { ok: false, grund: `la ligne de « ${person} » n est plus cliquable au moment du clic` };
    }, cible.person);
    if (!geklickt.ok) return { statut: "FAIL", lu: { ...radare, ecran: wo, cible },
      grund: geklickt.grund };

    // L EFFET, jamais le clic : le select du dossier porte LE NOM de la ligne.
    // 09.10.2026, audit lot 1 : ce choix est une JosanWahl
    // (`verwaltung.ma-wahl`, VerwaltungBereich.jsx l.395) ; `.sec-h
    // select.inp` rendait null et le saut, pourtant fait, se lisait comme un
    // defaut de l app. Le nom se lit desormais au bouton (`.jw-wert`).
    const nachher = await abwarten(page, (person) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
      const sel = sec && sec.querySelector(".sec-h select.inp");
      const opt = sel ? (sel.selectedOptions && sel.selectedOptions[0]) : (sec && sec.querySelector(".sec-h .jw-knopf .jw-wert") ? { text: sec.querySelector(".sec-h .jw-knopf .jw-wert").textContent } : null);
      const name = opt ? n(opt.text) : null;
      return name === person ? { wert: sel ? sel.value : null, name } : null;
    }, cible.person, 15);
    if (!nachher) {
      const jetzt = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const sel = sec && sec.querySelector(".sec-h select.inp");
        const opt = sel ? (sel.selectedOptions && sel.selectedOptions[0]) : (sec && sec.querySelector(".sec-h .jw-knopf .jw-wert") ? { text: sec.querySelector(".sec-h .jw-knopf .jw-wert").textContent } : null);
        return { wert: sel ? sel.value : null, name: opt ? n(opt.text) : null };
      });
      return { statut: "FAIL", lu: { ...radare, ecran: wo, geklickt, vorher, jetzt },
        grund: `apres le clic sur la ligne de « ${cible.person} », le dossier de la section 🗄️ porte « ${jetzt.name} » : le saut vers l Unterlagenkasten de la personne concernee ne se fait pas` };
    }

    return { statut: "PASS", lu: { ...radare, ecran: wo,
      sprung_zum_kasten: { versucht: true, ...geklickt, vorher, nachher, wirkung: true },
      hinweis: "le Verlauf et la cloche ne sont pas mesures par cette recette ; le second fait de la fiche (un seul exemplaire par type et par personne) non plus" } };
  },

  // ------------------------------------------------------------
  //  S83 · LE CONTROLE D UN DOCUMENT — trois etats, trois relectures.
  //  La fiche : trois boutons selon l etat courant ; « unklar » et « ungültig »
  //  ouvrent une frage() dont le champ Motiv est PFLICHT (le bouton reste
  //  ferme sans lui) ; la porte refuse un statut inconnu et un motif manquant.
  //  CE QU ON RELIT, ET POURQUOI :
  //   · la CLASSE de la pastille de controle (orange = ungeprueft, rot =
  //     unklar/ungueltig, gruen = geprueft) — jamais le libelle d un bouton ;
  //   · la DISPARITION du bouton de l etat courant (un ecran qui n offre plus
  //     que deux boutons dit lequel il porte, sans une syllabe traduite) ;
  //   · le MOTIF lui-meme, que l ecran recopie en « 🔎 … » sous la ligne.
  //  CE QUE LA PIECE NE FAIT PAS : fermer un homme. Le type est choisi au
  //  registre parmi ceux qui ne sont ni Pflicht ni Voraussetzung de fonction
  //  (voir `dokumentSicherstellen`), sans quoi M15 serait NICHT PLANBAR et sa
  //  paie bloquee entre le depot et le controle. Et la piece est PURGEE dans
  //  un `finally` : un echec en cours de route ne laisse rien derriere lui.
  // ------------------------------------------------------------
  "verwaltung-dokument-pruefen": async (page, o) => {
    await ruheVorGeste(page);
    let gelegt = null;
    // 24.09.2026 — le mois se LIT avant le geste : c est lui qui permet au
    // nettoyage du `finally` de reprendre une piece que CE geste depose.
    await monatVorDemAkt(page, o);
    const lauf = async () => {
      const wo = await zuDokumente(page, o);
      if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Dokumente & Scheine » non atteint : ${wo.grund}` };
      gelegt = await dokumentSicherstellen(page, o);
      if (!gelegt.ok) return { statut: "BLOCKED", grund: `precondition : ${gelegt.grund}` };

      const unsere = async () => {
        const d = await dokZeilen(page, DOK_MARKE);
        return d && d.zeilen ? d.zeilen.find((z) => z.unsere) || null : null;
      };
      const anfang = await unsere();
      if (!anfang) return { statut: "FAIL", grund: `le document depose (Notiz « ${DOK_MARKE} ») ne se relit pas dans le dossier de ${maName(MA)}` };

      const etappen = [{ wann: "depose", chip: anfang.pruef_klasse, text: anfang.pruef_text, knoepfe: anfang.knoepfe }];

      // ------------------------------------------------------------
      //  ETAPE 0 — REMETTRE LA PIECE A « ✓ geprüft » AVANT DE JOUER.
      //
      //  17.09.2026, DEFAUT DE REJEU MESURE. Le JSX n offre QUE les etats que
      //  la piece n a pas (VerwaltungBereich.jsx l.930-932 : trois boutons,
      //  chacun sous `pr !== <son etat>`). Quand un tour precedent s est
      //  arrete apres ① — c est exactement ce qui est arrive au second tour,
      //  le « ✕ » n ayant pas eu le temps d etre relu — la piece reste
      //  « unklar », le bouton « ? » n est PLUS offert, et l etape ① du tour
      //  suivant rendait BLOCKED « le bouton « ? unklar » ne se trouve pas ».
      //  Un rouge d instrument, sur une porte qui marche.
      //  On repart donc d un etat CONNU. « ✓ geprüft » ne demande aucun motif
      //  (ancre : `const pruefen = async (d, status)` puis son garde
      //  `if (status !== "geprueft")` — seule la mise en doute ouvre la boite
      //  a motif Pflicht) et c est l etat qui offre
      //  les deux autres boutons. Si « ✓ » n est pas offert, la piece est deja
      //  geprüft : il n y a rien a faire.
      // ------------------------------------------------------------
      let etappe0 = null;
      if ((anfang.knoepfe || []).some((t) => t.startsWith("✓"))) {
        const m0 = await toastWache(page);
        const k0 = await pruefKlick(page, DOK_MARKE, "✓");
        if (!k0.ok) return { statut: "BLOCKED", lu: { etappen },
          grund: `la piece n est pas « geprüft » et le bouton « ✓ geprüft » ne se trouve pas pour l y ramener : ${k0.grund}` };
        const r0 = await abwartenMitToast(page, (m) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sec = [...document.querySelectorAll("section.sec")]
            .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
          const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")]
            .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
            .find((x) => n(x.innerText).includes(m));
          if (!it) return null;
          const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
          const chip = pz ? pz.querySelector(".kf-chip") : null;
          const knoepfe = pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [];
          return chip && /gruen/.test(chip.className) ? { chip: chip.className, knoepfe } : null;
        }, DOK_MARKE, WIRKUNG_S, m0);
        if (!r0.r) return { statut: r0.fehler ? "BLOCKED" : "FAIL", lu: { etappen, toasts: r0.toasts },
          grund: r0.fehler
            ? `la porte refuse de ramener la piece a « geprüft » avant de jouer : « ${r0.fehler} »`
            : `la piece ne revient pas a « ✓ geprüft » : le geste ne peut pas partir d un etat connu — ${stilleWort(r0)}` };
        etappe0 = { wann: "remise a geprueft (etat de depart)", chip: r0.r.chip, knoepfe: r0.r.knoepfe };
        etappen.push(etappe0);
      }

      // ① « ? unklar » — motif obligatoire.
      const v1 = await toastWache(page);
      const k1 = await pruefKlick(page, DOK_MARKE, "?");
      if (!k1.ok) return { statut: "BLOCKED", lu: { etappen }, grund: `le bouton « ? unklar » ne se trouve pas : ${k1.grund}` };
      const b1 = await frageBestaetigen(page, `${GRUND} · unklar`);
      if (!b1.valide) return { statut: "BLOCKED", lu: { etappen, boite: b1 },
        grund: `la boite « unklar » ne s est pas validee : ${b1.grund}` };
      const nach1 = await abwartenMitToast(page, (m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .find((x) => n(x.innerText).includes(m));
        if (!it) return null;
        const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
        const chip = pz ? pz.querySelector(".kf-chip") : null;
        const knoepfe = pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [];
        // l effet attendu : le bouton « ? » n est plus offert (c est l etat courant)
        return knoepfe.length && !knoepfe.some((t) => t.startsWith("?"))
          ? { chip: chip ? chip.className : null, text: chip ? n(chip.innerText).slice(0, 120) : null,
            knoepfe, motiv: n(it.innerText).includes("VT2609 · bloc BE") ? "relu sous la ligne" : "absent" }
          : null;
      }, DOK_MARKE, WIRKUNG_S, v1);
      if (!nach1.r) {
        if (nach1.fehler) return { statut: "BLOCKED", lu: { etappen, toasts: nach1.toasts },
          grund: `la porte refuse le controle « unklar » : « ${nach1.fehler} »` };
        return { statut: "FAIL", lu: { etappen, toasts: nach1.toasts },
          grund: `apres « ? unklar » l ecran offre toujours le bouton « ? » : le controle n a pas ete pose — ${stilleWort(nach1)}` };
      }
      if (!/rot/.test(nach1.r.chip || "")) return { statut: "FAIL", lu: { etappen, nach1: nach1.r },
        grund: `la pastille de controle devrait passer « rot » apres « unklar » ; elle porte « ${nach1.r.chip} »` };
      etappen.push({ wann: "unklar", chip: nach1.r.chip, text: nach1.r.text, knoepfe: nach1.r.knoepfe, motiv: nach1.r.motiv, boite: b1.boite });

      // ② « ✕ ungültig » — motif obligatoire, et le bouton « ? » revient.
      const v2 = await toastWache(page);
      const k2 = await pruefKlick(page, DOK_MARKE, "✕");
      if (!k2.ok) return { statut: "BLOCKED", lu: { etappen }, grund: `le bouton « ✕ ungültig » ne se trouve pas : ${k2.grund}` };
      const b2 = await frageBestaetigen(page, `${GRUND} · ungueltig`);
      if (!b2.valide) return { statut: "BLOCKED", lu: { etappen, boite: b2 },
        grund: `la boite « ungültig » ne s est pas validee : ${b2.grund}` };
      const nach2 = await abwartenMitToast(page, (m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .find((x) => n(x.innerText).includes(m));
        if (!it) return null;
        const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
        const chip = pz ? pz.querySelector(".kf-chip") : null;
        const knoepfe = pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [];
        return knoepfe.length && !knoepfe.some((t) => t.startsWith("✕"))
          ? { chip: chip ? chip.className : null, text: chip ? n(chip.innerText).slice(0, 120) : null, knoepfe }
          : null;
      }, DOK_MARKE, WIRKUNG_S, v2);
      if (!nach2.r) {
        if (nach2.fehler) return { statut: "BLOCKED", lu: { etappen, toasts: nach2.toasts },
          grund: `la porte refuse le controle « ungültig » : « ${nach2.fehler} »` };
        return { statut: "FAIL", lu: { etappen, toasts: nach2.toasts },
          grund: `apres « ✕ ungültig » l ecran offre toujours le bouton « ✕ » : le controle n a pas ete pose — ${stilleWort(nach2)}` };
      }
      if (!/rot/.test(nach2.r.chip || "")) return { statut: "FAIL", lu: { etappen, nach2: nach2.r },
        grund: `la pastille de controle devrait rester « rot » apres « ungültig » ; elle porte « ${nach2.r.chip} »` };
      etappen.push({ wann: "ungueltig", chip: nach2.r.chip, text: nach2.r.text, knoepfe: nach2.r.knoepfe, boite: b2.boite });

      // ③ « ✓ geprüft » — sans boite (la fiche : seul un statut douteux exige un motif).
      const v3 = await toastWache(page);
      const k3 = await pruefKlick(page, DOK_MARKE, "✓");
      if (!k3.ok) return { statut: "BLOCKED", lu: { etappen }, grund: `le bouton « ✓ geprüft » ne se trouve pas : ${k3.grund}` };
      const nach3 = await abwartenMitToast(page, (m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .find((x) => n(x.innerText).includes(m));
        if (!it) return null;
        const pz = [...it.querySelectorAll(".kf-item-z")].find((z) => z.querySelector("span.no-print button.linkbtn"));
        const chip = pz ? pz.querySelector(".kf-chip") : null;
        const knoepfe = pz ? [...pz.querySelectorAll("span.no-print button.linkbtn")].map((b) => n(b.innerText)) : [];
        return chip && /gruen/.test(chip.className)
          ? { chip: chip.className, text: n(chip.innerText).slice(0, 140), knoepfe }
          : null;
      }, DOK_MARKE, WIRKUNG_S, v3);
      if (!nach3.r) {
        if (nach3.fehler) return { statut: "BLOCKED", lu: { etappen, toasts: nach3.toasts },
          grund: `la porte refuse le controle « geprüft » : « ${nach3.fehler} »` };
        const jetzt = await unsere();
        return { statut: "FAIL", lu: { etappen, jetzt, toasts: nach3.toasts },
          grund: `apres « ✓ geprüft » la pastille de controle ne passe pas « gruen » — ${stilleWort(nach3)}` };
      }
      etappen.push({ wann: "geprueft", chip: nach3.r.chip, text: nach3.r.text, knoepfe: nach3.r.knoepfe });

      return { statut: "PASS", lu: {
        mitarbeiter: maName(MA), dokument: gelegt.typ || anfang.typ, marke: DOK_MARKE,
        etappen,
        // la pastille verte porte « ✓ geprüft · <qui> · <quand> » : le Bloc 9
        // exige « personne ayant verifie ; date de verification », et c est la
        // qu on le relit.
        kontrolle_signiert: /·/.test(nach3.r.text || ""),
        hinweis: "les traces dokument_unklar / dokument_ungueltig / dokument_geprueft ne sont pas relues au Verlauf par cette recette",
      } };
    };

    let r, putz = null;
    try { r = await lauf(); }
    finally { putz = await dokumentAufraeumen(page, gelegt); }
    // 23.09.2026 — le verdict passe par `mitAufraeumen` : une piece archivee
    // par le nettoyage et non purgee renverse le statut (lecon H).
    return mitAufraeumen(r, putz);
  },

  // ------------------------------------------------------------
  //  S84 · RETIRER PUIS RENDRE. La fiche : 🗑 ouvre une frage() NOMMEE (type,
  //  porteur, echeance) ; la porte pose un `deletedAt` — elle ARCHIVE, elle ne
  //  detruit pas ; la piece reparait sous « 🗃 Archivierte Dokumente » et
  //  « ↩ Wiederherstellen » la rend, avec un MOTIF obligatoire, un role
  //  habilite et le refus si le mois du retrait est clos.
  //  L IDENTITE se prend par `data-archiv`, et elle se CORROBORE : un seul id
  //  neuf, dont la ligne porte le type que la recette vient de deposer. Sans
  //  cela, « celui qui n etait pas la avant » finirait par designer une piece
  //  de la campagne — et ce sont les boutons de purge qu on lui appliquerait.
  //  17.09.2026 — ET LE GESTE COMMENCE PAR CHERCHER SA PIECE D HIER. Le mois du
  //  retrait est le mois COURANT (`deletedAt`), et il est clos sur ce staging :
  //  le ↩ du second tour a ete refuse, la piece est restee a la corbeille. On
  //  la RECONNAIT (par son echeance, voir `archivUnsere`) et on joue le retour
  //  SUR ELLE, au lieu d en archiver une seconde qu on ne pourrait pas rendre
  //  non plus. Si le retour est encore refuse, le geste rend BLOCKED sans avoir
  //  rien depose ni rien archive, et nomme le profil qui rouvre le mois.
  // ------------------------------------------------------------
  "verwaltung-dokument-entfernen-retour": async (page, o) => {
    await ruheVorGeste(page);
    let gelegt = null, ausTourVorher = null, bekannteReste = null;
    const lauf = async () => {
      // ⓪ 24.09.2026 — LA PORTE DE RETOUR, MESUREE AVANT DE POSER. Le « ↩ »
      //    de ce geste juge `monatsWache(alt.deletedAt)` : le mois COURANT.
      //    Clos ou illisible, on n archive rien — la piece resterait a la
      //    corbeille sans chemin de retour (c est l histoire des deux pieces
      //    du 17.09).
      const monat = await monatVorDemAkt(page, o);
      if (MONAT_OFFEN !== true) return { statut: "BLOCKED", lu: { monat }, grund: monatSperrWort(monat) };
      const wo = await zuDokumente(page, o);
      if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Dokumente & Scheine » non atteint : ${wo.grund}` };
      const dossier = await dossierOeffnen(page);
      if (!dossier.ok) return { statut: "BLOCKED", grund: `precondition : ${dossier.grund}` };

      // ① LA PIECE DU TOUR PRECEDENT, D ABORD. Le second tour a archive notre
      //    document puis s est vu refuser le ↩ : il est reste a la corbeille.
      //    On ne depose PAS une seconde piece par-dessus — on joue le retour
      //    sur celle-la, et c est elle qui nous apprend si le mois est ouvert.
      //    24.09.2026 — les pieces que le REGISTRE nomme (GESTRANDET_BEKANNT)
      //    ne sont plus une ambiguite : elles restent ou elles sont, et
      //    `verwaltung-dokument-endgueltig` les purge. Le cycle de ce geste se
      //    joue sur la piece ACTIVE de la recette (ou une piece deposee ici) ;
      //    son identite dans la corbeille est l UNIQUE id neuf, que les ids
      //    deja la (connus ou non) ne peuvent pas usurper.
      const jugeAlt = einzigeUnsere(await archivUnsere(page, ABLAUF_ZIFFERN));
      if (jugeAlt.grund) return { statut: "BLOCKED", lu: { treffer: jugeAlt.treffer || null }, grund: jugeAlt.grund };
      if (jugeAlt.bekannte && jugeAlt.bekannte.length)
        bekannteReste = jugeAlt.bekannte.map((z) => ({ id: z.id, typ: z.typ, ablauf: z.ablauf, quelle: z.quelle,
          wird: "laissee a la corbeille : verwaltung-dokument-endgueltig la purge" }));
      if (jugeAlt.zeile) {
        const z = jugeAlt.zeile;
        // 23.09.2026 — UNE ECHEANCE N EST PAS UNE IDENTITE. Rendre a la vie une
        // piece qu un humain avait retiree rouvre la planifiabilite du mois de
        // son retrait : on exige le second fait (le type) avant de cliquer.
        const korro = await typKorroboriert(page, z);
        if (!korro.ok) return { statut: "BLOCKED", lu: { gestrandet: z }, grund: korro.grund };
        if (!z.zurueck) return { statut: "BLOCKED", lu: { gestrandet: z },
          grund: `une piece de la recette (echeance ${DOK_ABLAUF}) dort dans « 🗃 Archivierte Dokumente » et aucun bouton [data-testid="dok-zurueck-${z.id}"] ne se rend : le RueckwegKnopf n apparait que pour VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung, lus sur verlaufAkteur().rolle, VerwaltungBereich.jsx l.962). Sans lui, ni retour ni purge : on ne depose rien de plus.` };
        const m0 = await toastWache(page);
        const k0 = await archivKnopfKlick(page, `dok-zurueck-${z.id}`);
        if (!k0.ok) return { statut: "BLOCKED", lu: { gestrandet: z }, grund: k0.grund };
        const b0 = await frageBestaetigen(page, `${GRUND} · Rueckweg der Probe vom Vortag`);
        if (!b0.valide) return { statut: "BLOCKED", lu: { gestrandet: z, boite: b0 },
          grund: `la boite « Dokument wiederherstellen » ne s est pas validee : ${b0.grund}` };
        const heim = await abwartenMitToast(page, (id) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sec = [...document.querySelectorAll("section.sec")]
            .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
          if (!sec) return null;
          const det = sec.querySelector("details.vw-archiv");
          if (det) det.open = true;
          return det && det.querySelector(`.kf-item[data-archiv="${id}"]`) ? null : { zurueck: true };
        }, z.id, WIRKUNG_S, m0);
        if (!heim.r) {
          if (heim.fehler) {
            MONAT_OFFEN = false; MONAT_WORT = heim.fehler;
            return { statut: "BLOCKED", lu: { gestrandet: z, boite: b0.boite, toasts: heim.toasts },
              grund: monatGeschlossenWort(heim.fehler, await monatDerPage(page), "dokumentWiederherstellen (src/modules/verwaltung/repository.js l.892-900)")
                + ` La piece de la recette (id ${z.id}) reste ou elle est ; RIEN de neuf n a ete depose ni archive par ce tour.` };
          }
          return { statut: "FAIL", lu: { gestrandet: z, boite: b0.boite, toasts: heim.toasts },
            grund: `« ↩ Wiederherstellen » confirme sur la piece du tour precedent (id ${z.id}) : elle ne quitte pas la corbeille et la porte n a rien dit — ${stilleWort(heim)}` };
        }
        MONAT_OFFEN = true;
        ausTourVorher = { id: z.id, typ: z.typ, boite: b0.boite,
          wie: "la moitie « retirer » avait ete jouee au tour precedent ; son ↩ y avait ete refuse par le mois clos. Le mois est ouvert : on l a rendue, puis on rejoue le cycle entier sur elle." };
        await warten(800);
      }

      gelegt = await dokumentSicherstellen(page, o);
      if (!gelegt.ok) return { statut: "BLOCKED", grund: `precondition : ${gelegt.grund}` };

      const archivVorher = await archivLesen(page);
      if (!archivVorher) return { statut: "BLOCKED",
        grund: "la corbeille « 🗃 Archivierte Dokumente » ne se lit pas (section 🗄️ absente) : sans l etat d avant, l identifiant neuf n est pas identifiable et aucun bouton ne sera clique" };

      const v1 = await toastWache(page);
      const k = await dokEntfernenKlick(page, DOK_MARKE);
      if (!k.ok) return { statut: "BLOCKED", grund: `le bouton 🗑 de la ligne ne se trouve pas : ${k.grund}` };
      const boite = await frageBestaetigen(page, `${GRUND} · verwaltung-dokument-entfernen-retour · ${DOK_MARKE} · 07.10.2026`);
      if (!boite.valide) return { statut: "BLOCKED", lu: { boite },
        grund: `la boite « Dokument wirklich entfernen? » ne s est pas validee : ${boite.grund}` };

      //  LA FICHE EXIGE UNE QUESTION NOMMEE, PAS UNE QUESTION. « 🗑 sur la
      //  ligne → frage() « Dokument wirklich entfernen? », texte nomme « type ·
      //  nom · echeance » » (ABBILDUNG, ancre
      //  verwaltung-dokument-entfernen-retour, « Avant : confirmation nommee
      //  (type, porteur, echeance) ») ; VerwaltungBereich.jsx l.768-771 le
      //  compose : [d.typName, ma.name, `${tt("bis")} ${tag(d.ablaufAm)}`].
      //  Sans cette relecture, le vert prouvait qu une boite s ouvre — jamais
      //  qu elle DIT sur quoi elle porte.
      //  ON NE LIT NI LE TITRE NI LE MOT « bis » : ils sont traduits. On lit
      //  les deux faits qui ne le sont pas — le PORTEUR, et les chiffres de
      //  l echeance dans leurs trois graphies (ABLAUF_ZIFFERN, meme regle que
      //  la corbeille). Le TYPE est rapporte sans faire verdict : le libelle du
      //  registre peut porter une mention que la ligne de la fiche n a pas.
      //  LE VERDICT, LUI, ATTEND LA FIN DU CYCLE. La boite vient d etre
      //  VALIDEE : la piece part a la corbeille. Rendre FAIL ICI la laisserait
      //  archivee derriere nous — `dokumentAufraeumen` s abstient des qu elle a
      //  quitte la liste active (l.1176), et la recette aurait touche le monde
      //  sans le rendre. On joue donc le cycle entier, la piece revient a sa
      //  place, ET ALORS on dit ce que la boite n a pas nomme.
      const nomme = (() => {
        const t = String((boite.boite || {}).text || "");
        const z = t.replace(/\D+/g, "");
        return { text: t, ma: maName(MA), ma_da: t.includes(maName(MA)),
          ablauf: DOK_ABLAUF, ablauf_da: ABLAUF_ZIFFERN.some((x) => z.includes(x)),
          typ: gelegt.typ, typ_da: !!gelegt.typ && t.includes(gelegt.typ) };
      })();

      // EFFET ①: la piece quitte la liste active ET entre dans la corbeille.
      const nachEntfernen = await abwartenMitToast(page, ({ alt, m }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        if (!sec) return null;
        const aktiv = [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .some((x) => n(x.innerText).includes(m));
        const det = sec.querySelector("details.vw-archiv");
        if (det) det.open = true;
        const items = det ? [...det.querySelectorAll(".kf-item[data-archiv]")] : [];
        const neu = items.filter((x) => !alt.includes(x.getAttribute("data-archiv")));
        if (aktiv || !neu.length) return null;
        return { neu: neu.map((x) => ({
          id: x.getAttribute("data-archiv"),
          text: n(x.innerText).slice(0, 220),
          zurueck: !!document.querySelector(`[data-testid="dok-zurueck-${x.getAttribute("data-archiv")}"]`),
          endgueltig: !!document.querySelector(`[data-testid="dok-endgueltig-${x.getAttribute("data-archiv")}"]`),
        })) };
      }, { alt: archivVorher.ids, m: DOK_MARKE }, WIRKUNG_S, v1);
      if (!nachEntfernen.r) {
        if (nachEntfernen.fehler) return { statut: "BLOCKED", lu: { archiv_vorher: archivVorher.ids, toasts: nachEntfernen.toasts },
          grund: `la porte refuse le retrait : « ${nachEntfernen.fehler} »` };
        return { statut: "FAIL", lu: { archiv_vorher: archivVorher.ids, toasts: nachEntfernen.toasts },
          grund: `apres le 🗑 confirme, la piece ne quitte pas la liste active ou n entre pas dans « 🗃 Archivierte Dokumente » — ${stilleWort(nachEntfernen)}` };
      }
      const juge = einzigeNeueZeile(nachEntfernen.r.neu, gelegt.typ, "la piece retiree");
      if (!juge.ok) return { statut: "BLOCKED", lu: { archiv_vorher: archivVorher.ids, neu: nachEntfernen.r.neu },
        grund: juge.grund };
      const archiviert = juge.zeile;
      if (!archiviert.zurueck) return { statut: "BLOCKED", lu: { archiviert },
        grund: `la piece est bien archivee (id ${archiviert.id}) mais aucun bouton [data-testid="dok-zurueck-${archiviert.id}"] ne se rend : RueckwegKnopf n apparait que pour VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung), lus sur verlaufAkteur().rolle` };

      // EFFET ②: le retour, avec son motif.
      const v2 = await toastWache(page);
      const kz = await archivKnopfKlick(page, `dok-zurueck-${archiviert.id}`);
      if (!kz.ok) return { statut: "BLOCKED", lu: { archiviert }, grund: kz.grund };
      const boite2 = await frageBestaetigen(page, `${GRUND} · Rueckweg Dokument`);
      if (!boite2.valide) return { statut: "BLOCKED", lu: { archiviert, boite: boite2 },
        grund: `la boite « Dokument wiederherstellen » ne s est pas validee : ${boite2.grund}` };
      const zurueck = await abwartenMitToast(page, ({ m, id }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        if (!sec) return null;
        const it = [...sec.querySelectorAll(".kf-liste .kf-item")]
          .filter((x) => !x.closest("[data-testid=funktions-lage]") && !x.closest("details"))
          .find((x) => n(x.innerText).includes(m));
        const det = sec.querySelector("details.vw-archiv");
        if (det) det.open = true;
        const nochImKorb = !!(det && det.querySelector(`.kf-item[data-archiv="${id}"]`));
        return it && !nochImKorb ? { aktiv_text: n(it.innerText).slice(0, 240), noch_im_korb: nochImKorb } : null;
      }, { m: DOK_MARKE, id: archiviert.id }, WIRKUNG_S, v2);
      if (!zurueck.r) {
        // Le mois du RETRAIT — c est-a-dire le mois COURANT — peut etre clos :
        // `dokumentWiederherstellen` (repository.js l.892-900) appelle
        // `monatsWache(alt.deletedAt)`. Refus LEGITIME de la porte : BLOCKED,
        // cite mot pour mot, avec le profil et le geste qui le levent. La piece
        // reste a la corbeille ; le tour suivant la reconnait a son echeance
        // (voir `archivUnsere`) au lieu d en deposer une seconde.
        if (zurueck.fehler) {
          MONAT_OFFEN = false; MONAT_WORT = zurueck.fehler;
          return { statut: "BLOCKED", lu: { archiviert, toasts: zurueck.toasts, bleibt_im_korb: archiviert.id },
            grund: monatGeschlossenWort(zurueck.fehler, await monatDerPage(page), "dokumentWiederherstellen (src/modules/verwaltung/repository.js l.892-900)")
              + ` La piece (id ${archiviert.id}, echeance ${DOK_ABLAUF}) reste dans « 🗃 Archivierte Dokumente » : le prochain tour la rendra au lieu d en deposer une autre.` };
        }
        return { statut: "FAIL", lu: { archiviert, toasts: zurueck.toasts },
          grund: `apres « ↩ Wiederherstellen » confirme, la piece ne revient pas dans la liste active (ou reste dans la corbeille) — ${stilleWort(zurueck)}` };
      }
      MONAT_OFFEN = true;
      //  LE CYCLE EST JOUE ET LA PIECE EST REVENUE A SA PLACE : le monde est
      //  rendu, on peut dire maintenant ce que la boite du retrait ne disait
      //  pas (voir le bloc « LA FICHE EXIGE UNE QUESTION NOMMEE » plus haut).
      const lu = {
        mitarbeiter: maName(MA), dokument_id: archiviert.id, dokument_typ: gelegt.typ,
        ...(ausTourVorher ? { aus_tour_vorher: ausTourVorher } : {}),
        ...(bekannteReste ? { gestrandet_bekannt: bekannteReste } : {}),
        entfernt: { boite: boite.boite, nomme, archiv_text: archiviert.text },
        zurueck: { boite: boite2.boite, aktiv_text: zurueck.r.aktiv_text, nach_s: zurueck.nach_s },
        hinweis: "les traces dokument_entfernt / dokument_wiederhergestellt et la cloche « dispo:verwaltung » ne sont pas relues au Verlauf par cette recette",
      };
      if (!nomme.ma_da || !nomme.ablauf_da) return { statut: "FAIL", lu,
        grund: `le cycle entier est joue et la piece est rendue, mais la boite « Dokument wirklich entfernen? » ne NOMME pas la piece : son texte « ${nomme.text} » ne porte pas `
          + [!nomme.ma_da ? `le porteur « ${nomme.ma} »` : null, !nomme.ablauf_da ? `l echeance ${DOK_ABLAUF}` : null].filter(Boolean).join(" ni ")
          + " (fiche : « texte nomme « type · nom · echeance » » ; VerwaltungBereich.jsx l.768-771)" };
      return { statut: "PASS", lu };
    };

    let r, putz = null;
    try { r = await lauf(); }
    finally { putz = await dokumentAufraeumen(page, gelegt); }
    // 23.09.2026 — le verdict passe par `mitAufraeumen` : une piece archivee
    // par le nettoyage et non purgee renverse le statut (lecon H).
    return mitAufraeumen(r, putz);
  },

  // ------------------------------------------------------------
  //  S84 · LA PURGE ART. 17 DSGVO. La fiche est formelle : le bouton n existe
  //  QUE dans la liste des archives — jamais sur une piece active, donc jamais
  //  en un seul clic. La recette fait donc les DEUX gestes : elle archive
  //  d abord (c est la precondition que la porte exige, « Erst entfernen, dann
  //  endgültig löschen »), puis elle purge avec son motif.
  //  RELECTURE : la ligne quitte la corbeille ET ne revient pas dans la liste
  //  active — et le bouton de purge n existe plus, donc un second clic ne peut
  //  pas emporter la voisine. Le monde ressort sans la piece de la recette.
  //  CE QUE CE GESTE NE PROUVE PAS, ET NE PRETEND PLUS PROUVER : la promesse
  //  Art. 9 de la fiche (« le journal dit QU une piece de ce type a disparu,
  //  par qui et pourquoi — jamais son nom »). Elle se verifie a l ecran
  //  Verlauf, pas ici. Le champ `toasts` ne porte que ce que la maison a dit a
  //  l ecran PENDANT le geste, et il est nomme comme tel.
  // ------------------------------------------------------------
  "verwaltung-dokument-endgueltig": async (page, o) => {
    await ruheVorGeste(page);
    let gelegt = null;
    const gepurgt = [];
    const grundArt17 = `${GRUND} · verwaltung-dokument-endgueltig · Art. 17 DSGVO · ${DOK_MARKE}`;

    // ------------------------------------------------------------
    //  24.09.2026 — LA PURGE REND LE DOSSIER TEL QU IL ETAIT AVANT LE LOT.
    //  Ce geste est le dernier des quatre gestes documentaires de la page 84 :
    //  c est lui qui emporte TOUT ce que la recette a laisse sur M15 — les
    //  pieces que le registre nomme a la corbeille (GESTRANDET_BEKANNT), la
    //  piece ACTIVE a la Notiz `VT2609-BE-DOK` qu un tour precedent a laissee
    //  (le 17.09, un depot de ce geste s est vu imputer le refus tardif du
    //  geste d avant, et sa piece est restee active), ou, s il n y a rien,
    //  une piece qu il depose lui-meme. Chaque purge est jouee par la porte
    //  de la fiche et RELUE ; le PASS exige en plus que le dossier ne porte
    //  plus rien de la recette, ni dans la liste ni a la corbeille.
    // ------------------------------------------------------------

    /** La purge d UNE piece deja a la corbeille, visee par son identite. */
    const purgeEine = async (z, wie, { korroboriert = false } = {}) => {
      if (!korroboriert) {
        const korro = await typKorroboriert(page, z);
        if (!korro.ok) return { ok: false, statut: "BLOCKED", grund: korro.grund };
      }
      if (!z.endgueltig) return { ok: false, statut: "BLOCKED",
        grund: `la piece ${z.id} est bien a la corbeille mais aucun bouton [data-testid="dok-endgueltig-${z.id}"] ne se rend : le RueckwegKnopf de purge n apparait que pour VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung), lus sur verlaufAkteur().rolle` };
      const m0 = await toastWache(page);
      const k0 = await archivKnopfKlick(page, `dok-endgueltig-${z.id}`);
      if (!k0.ok) return { ok: false, statut: "BLOCKED", grund: k0.grund };
      const b0 = await frageBestaetigen(page, `${grundArt17} · ${wie}`);
      if (!b0.valide) return { ok: false, statut: "BLOCKED",
        grund: `la boite « Dokument endgültig löschen » ne s est pas validee : ${b0.grund}` };
      const weg = await abwartenMitToast(page, (id) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        if (!sec) return null;
        const det = sec.querySelector("details.vw-archiv");
        if (det) det.open = true;
        const imKorb = !!(det && det.querySelector(`.kf-item[data-archiv="${id}"]`));
        if (imKorb) return null;
        return { im_korb: false, knopf_weg: !document.querySelector(`[data-testid="dok-endgueltig-${id}"]`),
          archiv_rest: det ? [...det.querySelectorAll(".kf-item[data-archiv]")].length : 0 };
      }, z.id, WIRKUNG_S, m0);
      if (!weg.r) {
        if (weg.fehler) {
          MONAT_OFFEN = false; MONAT_WORT = weg.fehler;
          return { ok: false, statut: "BLOCKED", toasts: weg.toasts,
            grund: monatGeschlossenWort(weg.fehler, await monatDerPage(page), "dokumentEndgueltigLoeschen (src/modules/verwaltung/repository.js)")
              + ` La piece (id ${z.id}) reste a la corbeille.` };
        }
        return { ok: false, statut: "FAIL", toasts: weg.toasts,
          grund: `« 🗑 Endgültig löschen » confirme sur la piece ${z.id} : elle est toujours lisible a la corbeille — ${stilleWort(weg)}` };
      }
      MONAT_OFFEN = true;
      return { ok: true, id: z.id, typ: z.typ || null, wie, boite: b0.boite, nach_der_purge: weg.r,
        gesagt: weg.toasts.map((x) => `${x.typ}: ${x.text}`) };
    };

    /** Les DEUX gestes de la fiche sur la piece ACTIVE de la recette : 🗑
     *  (archive), puis la purge. L identite est l UNIQUE id neuf de la
     *  corbeille, dont la ligne porte le type attendu. */
    const archivierenUndPurgieren = async (typErwartet, wie) => {
      const archivVorher = await archivLesen(page);
      if (!archivVorher) return { ok: false, statut: "BLOCKED",
        grund: "la corbeille « 🗃 Archivierte Dokumente » ne se lit pas (section 🗄️ absente) : sans l etat d avant, aucun bouton de purge ne sera clique" };
      const v1 = await toastWache(page);
      const k = await dokEntfernenKlick(page, DOK_MARKE);
      if (!k.ok) return { ok: false, statut: "BLOCKED", grund: `le 🗑 de la ligne (premier geste, obligatoire avant la purge) ne se trouve pas : ${k.grund}` };
      const boite = await frageBestaetigen(page, `${GRUND} · verwaltung-dokument-endgueltig · Schritt 1/2 entfernen · ${DOK_MARKE} · 07.10.2026`);
      if (!boite.valide) return { ok: false, statut: "BLOCKED", grund: `la boite de retrait ne s est pas validee : ${boite.grund}` };
      const imKorb = await abwartenMitToast(page, ({ alt }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🗄️");
        const det = sec && sec.querySelector("details.vw-archiv");
        if (!det) return null;
        det.open = true;
        const items = [...det.querySelectorAll(".kf-item[data-archiv]")];
        const neu = items.filter((x) => !alt.includes(x.getAttribute("data-archiv")));
        if (!neu.length) return null;
        return { neu: neu.map((x) => ({
          id: x.getAttribute("data-archiv"),
          text: n(x.innerText).slice(0, 220),
          endgueltig: !!document.querySelector(`[data-testid="dok-endgueltig-${x.getAttribute("data-archiv")}"]`),
        })) };
      }, { alt: archivVorher.ids }, WIRKUNG_S, v1);
      if (!imKorb.r) {
        if (imKorb.fehler) return { ok: false, statut: "BLOCKED", toasts: imKorb.toasts,
          grund: `la porte refuse le retrait, la purge ne peut pas etre jouee : « ${imKorb.fehler} »` };
        return { ok: false, statut: "FAIL", toasts: imKorb.toasts,
          grund: `la piece ne rejoint pas « 🗃 Archivierte Dokumente » : la purge ne peut pas etre jouee sans ce premier geste — ${stilleWort(imKorb)}` };
      }
      const juge = einzigeNeueZeile(imKorb.r.neu, typErwartet, "la piece retiree");
      if (!juge.ok) return { ok: false, statut: "FAIL", archiviert: true, neu: imKorb.r.neu,
        grund: `${juge.grund} — une piece de la recette vient d etre ARCHIVEE et n est pas purgee` };
      const p = await purgeEine(juge.zeile, wie, { korroboriert: true });
      if (!p.ok) return { ...p, statut: "FAIL", archiviert: true, id: juge.zeile.id,
        grund: `${p.grund} — la piece ${juge.zeile.id} vient d etre ARCHIVEE par ce geste et n est pas purgee` };
      return { ...p, erst_archiviert: juge.zeile.text };
    };

    const lauf = async () => {
      // ⓪ LA PORTE DE RETOUR, MESUREE AVANT DE POSER.
      const monat = await monatVorDemAkt(page, o);
      if (MONAT_OFFEN !== true) return { statut: "BLOCKED", lu: { monat }, grund: monatSperrWort(monat) };
      const wo = await zuDokumente(page, o);
      if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Dokumente & Scheine » non atteint : ${wo.grund}` };
      const dossier = await dossierOeffnen(page);
      if (!dossier.ok) return { statut: "BLOCKED", grund: `precondition : ${dossier.grund}` };

      // ① LES PIECES DEJA A LA CORBEILLE : la precondition de la fiche
      //    (« Erst entfernen, dann endgültig löschen ») est deja posee — celles
      //    que le registre nomme, ou l UNIQUE piece sans nom a l echeance de la
      //    recette. Chacune est corroboree par son type avant d etre purgee.
      const jugeAlt = einzigeUnsere(await archivUnsere(page, ABLAUF_ZIFFERN));
      if (jugeAlt.grund) return { statut: "BLOCKED", lu: { treffer: jugeAlt.treffer || null }, grund: jugeAlt.grund };
      const alte = [...(jugeAlt.bekannte || []), ...(jugeAlt.zeile ? [jugeAlt.zeile] : [])];
      for (const z of alte) {
        const r = await purgeEine(z, z.quelle ? `Rest des Laufs vom 17.09 (${z.id})` : `Rest eines frueheren Laufs (${z.id})`);
        if (!r.ok) return { statut: r.statut, lu: { gepurgt, gestrandet: z, toasts: r.toasts || null },
          grund: `${r.grund}${gepurgt.length ? ` — ${gepurgt.length} piece(s) deja purgee(s) et relue(s) dans ce geste` : ""}` };
        gepurgt.push({ ...r, quelle: z.quelle || "piece unique a l echeance de la recette" });
      }

      // ② LES PIECES ACTIVES DE LA RECETTE (Notiz `VT2609-BE-DOK`) : les deux
      //    gestes de la fiche, une par une, jusqu a ce qu il n en reste aucune.
      for (let runde = 0; runde < 4; runde++) {
        const d = await dokZeilen(page, DOK_MARKE);
        const aktive = d && d.zeilen ? d.zeilen.filter((z) => z.unsere) : [];
        if (!aktive.length) break;
        const r = await archivierenUndPurgieren(reinTyp(aktive[0].typ), `aktives Probestueck (Notiz ${DOK_MARKE})`);
        if (!r.ok) return { statut: r.statut, lu: { gepurgt, ...(r.archiviert ? { archiviert_nicht_gepurgt: r.id || r.neu || true } : {}) }, grund: r.grund };
        gepurgt.push(r);
      }

      // ③ RIEN N EXISTAIT : la recette depose sa piece, l archive, la purge.
      if (!gepurgt.length) {
        gelegt = await dokumentSicherstellen(page, o);
        if (!gelegt.ok) return { statut: "BLOCKED", grund: `precondition : ${gelegt.grund}` };
        const r = await archivierenUndPurgieren(gelegt.typ, `Probestueck dieses Laufs (${LAUF2})`);
        if (!r.ok) return { statut: r.statut, lu: { gepurgt, ...(r.archiviert ? { archiviert_nicht_gepurgt: r.id || r.neu || true } : {}) }, grund: r.grund };
        gepurgt.push(r);
      }

      // ④ LE MONDE RENDU, RELU : ni piece active a la marque, ni piece a
      //    l echeance de la recette dans la corbeille.
      const dEnd = await dokZeilen(page, DOK_MARKE);
      const aktivRest = dEnd && dEnd.zeilen ? dEnd.zeilen.filter((z) => z.unsere).length : null;
      const korbEnd = await archivUnsere(page, ABLAUF_ZIFFERN);
      const korbRest = korbEnd ? korbEnd.treffer.length : null;
      const lu = { mitarbeiter: maName(MA), gepurgt, rest: { aktiv: aktivRest, korb: korbRest },
        hinweis: "la trace dokument_endgueltig_geloescht et sa promesse Art. 9 (« ni le nom du fichier ni celui du type ») ne sont PAS mesurees ici : elles se lisent a l ecran Verlauf" };
      if (aktivRest !== 0 || korbRest !== 0) return { statut: "FAIL", lu,
        grund: `${gepurgt.length} purge(s) jouee(s) et relue(s), mais le dossier de ${maName(MA)} porte encore ${aktivRest === null ? "(liste illisible)" : `${aktivRest} piece(s) active(s) a la Notiz ${DOK_MARKE}`} et ${korbRest === null ? "(corbeille illisible)" : `${korbRest} piece(s) a l echeance ${DOK_ABLAUF} dans « 🗃 Archivierte Dokumente »`}` };
      return { statut: "PASS", lu };
    };

    let r, putz = null;
    try { r = await lauf(); }
    finally { putz = await dokumentAufraeumen(page, gelegt); }
    // 23.09.2026 — le verdict passe par `mitAufraeumen` : une piece archivee
    // par le nettoyage et non purgee renverse le statut (lecon H).
    return mitAufraeumen(r, putz);
  },

  // ------------------------------------------------------------
  //  S85 · « ＋ Schulung ». La fiche : Thema et Von obligatoires, Bis jamais
  //  avant Von, Mitarbeiter vide = « alle / Gruppenschulung ». On NOMME le
  //  Mitarbeiter (une Gruppenschulung fermerait la periode a TOUT LE MONDE,
  //  bord explicite de la fiche) et on place la periode au 15-16.12.2026, hors
  //  des quatorze jours joues : la recette ne rend personne « nicht planbar »
  //  sur un jour de la campagne. Cout 0,00 €, Baustelle vide = cout general :
  //  aucune rentabilite de chantier ne bouge.
  //  UN PASS NE SE DONNE PAS A UN GESTE QUI N A PAS EU LIEU. Au second tour la
  //  formation est deja au tableau (le geste de retour la restitue) : la
  //  recette relisait alors la ligne d hier et rendait PASS sans avoir clique
  //  « ＋ Schulung » une seule fois. Elle RETIRE donc la sienne — la sienne
  //  seule, sous son theme — et la recree pour de bon.
  //  CE QUE CELA COUTE, ET QUI EST DIT : aucun ecran ne purge une Schulung
  //  retiree (la porte DEMENAGE vers `schulungenPapierkorb`). Le « Papierkorb —
  //  entfernte Schulungen » gagne donc une entree de la recette par rejeu,
  //  theme « VT2609 BE Probe Schulung », 0,00 €, hors campagne. Elle ne bloque
  //  ni planning ni paie ; le pupitre peut la laisser.
  //  RELECTURE : la ligne existe au tableau avec son theme, son homme, sa
  //  periode, sa pastille de phase et son imputation.
  // ------------------------------------------------------------
  "verwaltung-schulung-anlegen": async (page, o) => {
    await ruheVorGeste(page);
    const wo = await zuSchulungen(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Schulungen » non atteint : ${wo.grund}` };
    const vorher = await schulungZeilen(page);
    if (!vorher) return { statut: "BLOCKED", grund: "aucune section « 🎓 » (Ausbildung & Schulungen) sur l ecran" };

    let zurueckgenommen = null;
    if (vorher.zeilen && vorher.zeilen.some((z) => z.thema.includes(SCHULUNG_THEMA))) {
      const weg = await schulungEntfernen(page, `${GRUND} · Platz machen fuer eine echte Anlage`);
      if (!weg.ok) return { statut: "BLOCKED", lu: { vorher },
        grund: `la formation de la recette est deja au tableau et ne se retire pas pour etre recreee : ${weg.grund} — sans ce retrait, le geste « ＋ Schulung » ne serait pas joue et son PASS serait un vert d hier` };
      zurueckgenommen = weg.boite;
    }

    // CE QUE LE RETRAIT PREALABLE LAISSE SI LA SUITE ECHOUE, ET QU IL FAUT
    // DIRE : la formation de la recette est partie au Papierkorb, et aucun
    // ecran ne l en sort sinon le « ↩ » du geste voisin. Elle ne bloque ni
    // planning ni paie (theme de la recette, 0,00 €, 15-16.12.2026 hors des
    // quatorze jours joues), et `schulungSicherstellen` en recreera une au
    // tour suivant — mais le motif ne doit pas laisser le pupitre le deviner.
    const platzWort = zurueckgenommen
      ? ` — RESTE AU MONDE : la formation « ${SCHULUNG_THEMA} » de la recette avait ete RETIREE par ce geste pour faire place a une vraie creation ; elle dort au « Papierkorb — entfernte Schulungen » de l ecran Schulungen, d ou « ↩ Wiederherstellen » la rend`
      : "";
    const angelegt = await schulungSicherstellen(page, o);
    if (!angelegt.ok) return { statut: "BLOCKED", lu: { vorher, vorher_entfernt: zurueckgenommen }, grund: angelegt.grund + platzWort };
    if (angelegt.schon_da !== false) return { statut: "BLOCKED", lu: { vorher, vorher_entfernt: zurueckgenommen },
      grund: "la formation etait encore au tableau apres son retrait : le bouton « ＋ Schulung » n a pas ete joue, et un PASS ne se donne pas a un geste qui n a pas eu lieu" };

    const nachher = await schulungZeilen(page);
    const zeile = nachher && nachher.zeilen
      ? nachher.zeilen.find((z) => z.thema.includes(SCHULUNG_THEMA)) : null;
    if (!zeile) return { statut: "FAIL", lu: { vorher, nachher, vorher_entfernt: zurueckgenommen },
      grund: `la formation « ${SCHULUNG_THEMA} » ne se relit pas au tableau apres l enregistrement${platzWort}` };
    if (!zeile.mitarbeiter.includes(maName(MA)))
      return { statut: "FAIL", lu: { zeile },
        grund: `la ligne porte « ${zeile.mitarbeiter} » au lieu de « ${maName(MA)} » : la formation n est pas sur le bon homme` };
    return { statut: "PASS", lu: {
      wirklich_angelegt: true,
      ...(zurueckgenommen ? { vorher_entfernt: zurueckgenommen } : {}),
      zeile,
      kopf: nachher.kopf, summen: nachher.summen,
      zeitraum_gewollt: `${SCHULUNG_VON} → ${SCHULUNG_BIS}`,
      hinweis: "la trace schulung_angelegt et la cloche « ma:<id> » ne sont pas relues par cette recette ; l entree laissee au Papierkorb par le retrait prealable reste a l ecran",
    } };
  },

  // ------------------------------------------------------------
  //  S85 · « ⏳ offen — bezahlt? ». La fiche : clic DIRECT, sans boite de
  //  confirmation, meme porte que la creation, et une trace dediee
  //  `schulung_bezahlt`. Le chip passe au vert « ✓ bezahlt ».
  //  LE FAUX VERT QU ON EVITE ICI : « bezahlt » est ecrit DANS le bouton qui
  //  propose l action (« ⏳ offen — bezahlt? »). Chercher ce mot dans la
  //  cellule attraperait le bouton, pas le statut. On exige donc un
  //  `span.kf-chip.gruen` ET l absence de tout bouton dans la cellule.
  // ------------------------------------------------------------
  "verwaltung-schulung-bezahlt": async (page, o) => {
    await ruheVorGeste(page);
    const wo = await zuSchulungen(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Schulungen » non atteint : ${wo.grund}` };
    const vor = await schulungSicherstellen(page, o);
    if (!vor.ok) return { statut: "BLOCKED", grund: `precondition : ${vor.grund}` };

    let avant = await unsereSchulung(page);
    if (!avant) return { statut: "FAIL", grund: `la formation « ${SCHULUNG_THEMA} » ne se relit pas au tableau de la section 🎓 alors que sa precondition vient d etre posee` };
    // REJEU : un tour precedent a deja regle cette formation. On ne se contente
    // pas de relire un vert d hier (« rejouer ecrase et duplique ») : on la
    // remet a « offen » par sa fiche, et le geste se joue pour de vrai.
    let ruecksetzung = null;
    if (!avant.bezahlt_knopf && /gruen/.test(avant.bezahlt_klasse || "")) {
      const auf = await schulungAktion(page, SCHULUNG_THEMA, "✎");
      if (!auf.ok) return { statut: "BLOCKED", lu: { avant },
        grund: `la formation est deja « bezahlt » et sa fiche ne s ouvre pas pour la remettre a « offen » : ${auf.grund}` };
      await warten(600);
      // CLAUSE 459 — la liste « Bezahlt? » est la TROISIEME du formulaire
      // (VerwaltungBereich.jsx l.1348, 1363, 1371) et c est une JosanWahl. Ses
      // deux libelles passent par `tt()` : « offen » se prend donc par son
      // RANG (0), qui ne depend d aucune langue. On ne peut plus la
      // reconnaitre a la valeur « bezahlt » de son autre option — cette
      // valeur n existe pas dans la feuille.
      const FICHE_WURZEL = { sel: "section.sec", textSel: ".sec-n", text: "🎓", innen: ".kf-item.blau .fp-form" };
      const offenWahl = await waehlen(page, o, { innerhalb: FICHE_WURZEL, index: 2 }, 0, { marke: "vw2_bezahlt_zurueck" });
      const zurueck = !offenWahl.ok
        ? { ok: false, grund: `la liste « Bezahlt? » de la fiche 🎓 : ${offenWahl.grund}` }
        : await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sec = [...document.querySelectorAll("section.sec")]
            .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
          const b = sec && sec.querySelector(".kf-item.blau .kf-lt-akt button.btn-prim");
          if (!b || b.disabled) return { ok: false, grund: "aucun bouton « Speichern » actif dans la fiche" };
          b.click(); return { ok: true };
        });
      if (!zurueck.ok) return { statut: "BLOCKED", lu: { avant }, grund: zurueck.grund };
      const offen = await abwarten(page, (thema) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
        const zelle = tr && tr.children[5];
        return zelle && zelle.querySelector("button") ? { text: n(zelle.innerText) } : null;
      }, SCHULUNG_THEMA, WIRKUNG_S);
      if (!offen) return { statut: "BLOCKED", lu: { avant, ecritures_en_vol: await inFlight(page) },
        grund: `la formation reste « bezahlt » apres ${WIRKUNG_S} s : impossible de la remettre a « offen » pour rejouer le geste`
          + " (l ecriture passe par la meme porte `schulungSpeichern` que le reglement lui-meme, repository.js l.1506)" };
      ruecksetzung = offen;
      avant = await unsereSchulung(page);
      if (!avant) return { statut: "FAIL", lu: { ruecksetzung },
        grund: `la formation « ${SCHULUNG_THEMA} » vient d etre REMISE a « offen » pour rejouer le geste, et elle ne se relit plus au tableau : elle reste impayee au pupitre (Schulungen > section 🎓 > ✎ sur sa ligne, Bezahlt = bezahlt)` };
    }

    const vorToasts = await toastWache(page);
    const k = await page.evaluate((thema) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
      const tbl = sec && sec.querySelector("table.tbl");
      if (!tbl) return { ok: false, grund: "aucun tableau dans la section 🎓" };
      const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
      if (!tr) return { ok: false, grund: `aucune ligne « ${thema} »` };
      const b = tr.children[5] && tr.children[5].querySelector("button");
      if (!b) return { ok: false, grund: "la cellule « Bezahlt » n offre aucun bouton (deja regle ?)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, libelle: n(b.innerText), sichtbar: r.width > 0 && r.height > 0 };
    }, SCHULUNG_THEMA);
    // LE MOT QUI MANQUAIT : quand la recette vient de remettre SA formation a
    // « offen » pour rejouer le geste, un echec ici la laisse impayee. Ce
    // n est pas un objet de la campagne (theme de la recette, 0,00 €, hors des
    // quatorze jours joues), mais ca se dit.
    const ruecksetzungsWort = ruecksetzung
      ? ` — la formation de la recette avait ete remise a « offen » par ce geste pour etre rejouee : elle y reste, a remettre a « bezahlt » au pupitre (Schulungen > 🎓 > la ligne « ${SCHULUNG_THEMA} »)`
      : "";
    if (!k.ok) return { statut: "BLOCKED", lu: { avant, ruecksetzung }, grund: k.grund + ruecksetzungsWort };

    // L EFFET, jamais le clic : la pastille verte, et plus aucun bouton.
    const apres = await abwartenMitToast(page, (thema) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
      const tbl = sec && sec.querySelector("table.tbl");
      if (!tbl) return null;
      const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
      if (!tr) return null;
      const zelle = tr.children[5];
      const chip = zelle ? zelle.querySelector("span.kf-chip") : null;
      const knopf = zelle ? zelle.querySelector("button") : null;
      return chip && /gruen/.test(chip.className) && !knopf
        ? { klasse: chip.className, text: n(chip.innerText), knopf: false, zeile: n(tr.innerText).slice(0, 240) }
        : null;
    }, SCHULUNG_THEMA, WIRKUNG_S, vorToasts);
    if (!apres.r) {
      const jetzt = await unsereSchulung(page);
      if (apres.fehler) return { statut: "BLOCKED", lu: { avant, jetzt, toasts: apres.toasts, geklickt: k },
        grund: `la porte refuse le reglement : « ${apres.fehler} »` + ruecksetzungsWort };
      return { statut: "FAIL", lu: { avant, jetzt, toasts: apres.toasts, geklickt: k },
        grund: `apres le clic, la cellule « Bezahlt » ne porte pas de span.kf-chip.gruen sans bouton : le reglement n est pas relu a l ecran — ${stilleWort(apres)}${ruecksetzungsWort}`
          + " · le bouton repasse par `vw.schulungSpeichern({...s, bezahlt:\"bezahlt\"})` (VerwaltungBereich.jsx l.1152-1154), donc par TOUTE la porte : Verlauf `schulung_bezahlt` et cloche comprises" };
    }
    return { statut: "PASS", lu: {
      ...(ruecksetzung ? { war_schon_bezahlt_und_zurueckgesetzt: ruecksetzung } : {}),
      avant: { bezahlt: avant.bezahlt_text, klasse: avant.bezahlt_klasse, knopf: avant.bezahlt_knopf },
      geklickt: k.libelle, apres: apres.r,
      hinweis: "la trace schulung_bezahlt n est pas relue au Verlauf par cette recette",
    } };
  },

  // ------------------------------------------------------------
  //  S85 · 🗑 ENTFERNEN ET ↩ WIEDERHERSTELLEN. La fiche : la question demande
  //  un MOTIF (nouveaute du 04.09) et dit ou la piece va (« wandert in den
  //  Papierkorb — Kosten und Zeitraum bleiben lesbar ») ; la porte DEMENAGE
  //  vers `schulungenPapierkorb`, jamais un filter sec sur une piece qui porte
  //  de l argent ; le retour exige role, motif, et le mois du DEBUT de la
  //  formation non clos.
  //  IDENTITE par `data-papierkorb`, CORROBOREE par le theme lu dans la ligne
  //  neuve : rendre a la vie une Schulung que quelqu un avait deliberement
  //  retiree ramenerait ses couts au Statistiker et refermerait la periode
  //  d un homme. Un seul id neuf, et il porte notre theme, sinon rien.
  // ------------------------------------------------------------
  "verwaltung-schulung-loeschen-retour": async (page, o) => {
    await ruheVorGeste(page);
    const wo = await zuSchulungen(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Schulungen » non atteint : ${wo.grund}` };
    const vor = await schulungSicherstellen(page, o);
    if (!vor.ok) return { statut: "BLOCKED", grund: `precondition : ${vor.grund}` };

    const korbVorher = await schulungKorbLesen(page);
    if (!korbVorher) return { statut: "BLOCKED",
      grund: "le « Papierkorb — entfernte Schulungen » ne se lit pas (section 🎓 absente) : sans l etat d avant, l identifiant neuf n est pas identifiable et aucun bouton de retour ne sera clique" };

    // 23.09.2026 — LA PORTE DE RETOUR SE CONSTATE AVANT LE 🗑, PAS APRES.
    // Le ↩ des formations n est rendu que pour VERWALTUNG_RUECKWEG_ROLLEN
    // (master, chefin, verwaltung, lus sur verlaufAkteur().rolle) ; sans lui,
    // une formation retiree reste au Papierkorb et AUCUN ecran ne l en sort.
    // Le code ne le verifiait qu APRES avoir retire la sienne : il constatait
    // le degat au lieu de l eviter. On le constate maintenant sur une entree
    // DEJA presente au Papierkorb — celle que `verwaltung-schulung-anlegen` y
    // laisse en faisant place. Quand le Papierkorb est vide, rien ne peut etre
    // constate d avance : on le DIT dans `lu`, et le risque reste borne a
    // l objet de la recette, que `schulungSicherstellen` recree au tour suivant.
    const korbZeilen = korbVorher.zeilen || [];
    const rueckwegBezeugt = korbZeilen.some((z) => z.zurueck);
    if (korbZeilen.length && !rueckwegBezeugt)
      return { statut: "BLOCKED", lu: { korb: korbZeilen },
        grund: `le « Papierkorb — entfernte Schulungen » porte ${korbZeilen.length} entree(s) et AUCUNE ne rend son bouton [data-testid="schulung-zurueck-<id>"] : la porte de retour n est pas offerte a ce profil (RueckwegKnopf, VERWALTUNG_RUECKWEG_ROLLEN : master, chefin, verwaltung). `
          + "Retirer la formation la laisserait au Papierkorb sans aucun chemin de retour — RIEN n a ete clique." };

    const v1 = await toastWache(page);
    const k = await schulungAktion(page, SCHULUNG_THEMA, "🗑");
    if (!k.ok) return { statut: "BLOCKED", grund: `le bouton 🗑 de la ligne ne se trouve pas : ${k.grund}` };
    const boite = await frageBestaetigen(page, `${GRUND} · Schulung entfernen`);
    if (!boite.valide) return { statut: "BLOCKED", lu: { boite },
      grund: `la boite « Schulung wirklich entfernen? » ne s est pas validee : ${boite.grund}` };

    const imKorb = await abwartenMitToast(page, ({ thema, alt }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
      if (!sec) return null;
      const tbl = sec.querySelector("table.tbl");
      const nochAktiv = tbl && [...tbl.querySelectorAll("tbody tr")]
        .some((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
      const det = sec.querySelector("details.vw-archiv");
      if (det) det.open = true;
      const items = det ? [...det.querySelectorAll(".kf-item[data-papierkorb]")] : [];
      const neu = items.filter((x) => !alt.includes(x.getAttribute("data-papierkorb")));
      if (nochAktiv || !neu.length) return null;
      return { neu: neu.map((x) => ({
        id: x.getAttribute("data-papierkorb"),
        text: n(x.innerText).slice(0, 260),
        zurueck: !!document.querySelector(`[data-testid="schulung-zurueck-${x.getAttribute("data-papierkorb")}"]`),
      })) };
    }, { thema: SCHULUNG_THEMA, alt: korbVorher.ids }, WIRKUNG_S, v1);
    if (!imKorb.r) {
      if (imKorb.fehler) return { statut: "BLOCKED", lu: { korb_vorher: korbVorher.ids, toasts: imKorb.toasts },
        grund: `la porte refuse le retrait : « ${imKorb.fehler} »` };
      return { statut: "FAIL", lu: { korb_vorher: korbVorher.ids, toasts: imKorb.toasts },
        grund: `apres le 🗑 confirme, la formation ne quitte pas le tableau ou n entre pas dans « Papierkorb — entfernte Schulungen » — ${stilleWort(imKorb)}` };
    }
    const juge = einzigeNeueZeile(imKorb.r.neu, SCHULUNG_THEMA, "la formation retiree");
    if (!juge.ok) return { statut: "BLOCKED", lu: { korb_vorher: korbVorher.ids, neu: imKorb.r.neu },
      grund: juge.grund };
    const papierkorb = juge.zeile;
    if (!papierkorb.zurueck) return { statut: "BLOCKED", lu: { papierkorb },
      grund: `la formation est bien en corbeille (id ${papierkorb.id}) mais aucun bouton [data-testid="schulung-zurueck-${papierkorb.id}"] ne se rend : RueckwegKnopf n apparait que pour VERWALTUNG_RUECKWEG_ROLLEN (master, chefin, verwaltung)` };

    const v2 = await toastWache(page);
    const kz = await page.evaluate((testId) => {
      const det = document.querySelector("section.sec details.vw-archiv");
      if (det) det.open = true;
      const b = document.querySelector(`[data-testid="${testId}"]`);
      if (!b) return { ok: false, grund: `aucun bouton [data-testid="${testId}"]` };
      if (b.disabled) return { ok: false, grund: "bouton ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
    }, `schulung-zurueck-${papierkorb.id}`);
    if (!kz.ok) return { statut: "BLOCKED", lu: { papierkorb }, grund: kz.grund };
    const boite2 = await frageBestaetigen(page, `${GRUND} · Rueckweg Schulung`);
    if (!boite2.valide) return { statut: "BLOCKED", lu: { papierkorb, boite: boite2 },
      grund: `la boite « Schulung wiederherstellen » ne s est pas validee : ${boite2.grund}` };

    const zurueck = await abwartenMitToast(page, ({ thema, id }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎓");
      if (!sec) return null;
      const tbl = sec.querySelector("table.tbl");
      const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
        .find((x) => n(x.children[0] ? x.children[0].innerText : "").includes(thema));
      const det = sec.querySelector("details.vw-archiv");
      if (det) det.open = true;
      const nochImKorb = !!(det && det.querySelector(`.kf-item[data-papierkorb="${id}"]`));
      return tr && !nochImKorb
        ? { zeile: n(tr.innerText).slice(0, 260), noch_im_korb: nochImKorb,
          kosten: n(tr.children[4] ? tr.children[4].innerText : "") }
        : null;
    }, { thema: SCHULUNG_THEMA, id: papierkorb.id }, WIRKUNG_S, v2);
    if (!zurueck.r) {
      // Le mois du DEBUT de la formation peut etre clos : la porte refuse, et
      // ce refus est correct — il rend BLOCKED, pas FAIL.
      // Le motif NOMME ce qui reste casse et le geste qui le repare : sans
      // cela le pupitre doit relire le code pour retrouver l objet.
      const restWort = ` — LA FORMATION « ${SCHULUNG_THEMA} » (id ${papierkorb.id}, ${SCHULUNG_VON} → ${SCHULUNG_BIS}, 0,00 €) RESTE AU « Papierkorb — entfernte Schulungen » : a rendre a la main sur l ecran Schulungen, section 🎓, en depliant la corbeille et en jouant « ↩ Wiederherstellen » sur cette ligne`;
      if (zurueck.fehler) return { statut: "BLOCKED", lu: { papierkorb, toasts: zurueck.toasts },
        grund: `la porte refuse le retour : « ${zurueck.fehler} »${restWort}` };
      return { statut: "FAIL", lu: { papierkorb, toasts: zurueck.toasts },
        grund: `apres « ↩ Wiederherstellen » confirme, la formation ne revient pas au tableau (ou reste en corbeille) — ${stilleWort(zurueck)}${restWort}` };
    }
    return { statut: "PASS", lu: {
      schulung_id: papierkorb.id,
      rueckweg_vorher_bezeugt: rueckwegBezeugt
        ? "oui : une entree deja presente au Papierkorb rendait son bouton [data-testid=\"schulung-zurueck-<id>\"] AVANT le 🗑"
        : "non : le Papierkorb etait vide, la porte de retour n a pas pu etre constatee d avance — le risque etait borne a l objet de la recette",
      entfernt: { boite: boite.boite, papierkorb_text: papierkorb.text },
      zurueck: { boite: boite2.boite, zeile: zurueck.r.zeile, kosten: zurueck.r.kosten },
      hinweis: "les traces schulung_entfernt / schulung_wiederhergestellt et la cloche ne sont pas relues par cette recette",
    } };
  },

  // ------------------------------------------------------------
  //  S86 · « 📤 Vorlage hochladen » — le formulaire officiel de demande de
  //  conge.
  //
  //  CE QUE LA PORTE FAIT, ET POURQUOI LE GESTE NE SE JOUE PAS A L AVEUGLE.
  //  `urlaubVorlageSetzen` (src/modules/verwaltung/repository.js, chercher le
  //  nom) garde UN SEUL modele : « { ...S, urlaubVorlage: neu } », l ancien
  //  n est ni archive ni range dans une corbeille. L ecran (UrlaubTab) n offre
  //  que « 📤 Vorlage hochladen » et un bouton « 📎 <fname> » qui ouvre le
  //  fichier ; le `fileId` de l ancien modele n est ecrit nulle part dans le
  //  DOM. Televerser sur une maison qui a un modele l ECRASE sans retour ;
  //  televerser sur une maison qui n en a pas (le staging : « noch keine »)
  //  installe le PNG d un pixel comme formulaire officiel, que CHAQUE
  //  Mitarbeiter telechargerait (App.jsx, chercher `state:verwaltung` et
  //  `setVorlage`), et qu AUCUN ecran ne retire.
  //
  //  24.09.2026 — TROIS CHEMINS, CHOISIS PAR CE QUE L ECRAN MONTRE AVANT DE
  //  POSER, ET JAMAIS UN VERT SANS LA RELECTURE DU RETRAIT.
  //   ① LA PORTE DE RETOUR EXISTE (proposition d app `urlaubVorlageEntfernen`,
  //     marquee DECISION : src-verwaltung-urlaubvorlage-entfernen.diff). Elle
  //     se lit AVANT de poser sur un temoin que l ecran rend pour le droit du
  //     profil, sans rien ecrire : `data-rueckweg="urlaubvorlage-entfernen"`
  //     sur la ligne « 📄 Urlaubsantrag-Vorlage ». Le geste se joue alors sur
  //     une maison SANS modele seulement (l inverse exact de « noch keine »
  //     est « noch keine ») : televerser le temoin au nom marque, relire
  //     « 📎 <nom> » avant ET apres un rechargement, retirer par
  //     « 🗑 Vorlage entfernen » (motif), relire « noch keine » avant ET apres
  //     un rechargement. PASS seulement la.
  //   ② LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ, levee du 23.09 : la
  //     sauvegarde est faite et relue avant, la restauration vient apres).
  //     Phase « spielen » : televerser, relire, noter l etat d avant dans le
  //     carnet — et rendre BLOCKED « en attente de la restauration » (le
  //     retrait n est pas encore relu). Phase « nachlesen », apres la
  //     restauration : relire que la ligne dit exactement ce qu elle disait
  //     avant (« noch keine », ou le meme `fname`), et que le temoin n y est
  //     plus. PASS seulement la. La restauration rend `state:verwaltung`
  //     (STATE_KEYS ⊂ BACKUP_KEYS, src/lib/backup.js) et efface le binaire
  //     `file:urlaubvorlage-…` ne apres la photo (S94, `blobsDerFamilie` sur
  //     `state:fileindex`).
  //   ③ SINON : BLOCKED, motif inchange — aucune porte de retour, hors
  //     sequence finale.
  // ------------------------------------------------------------
  "verwaltung-urlaub-vorlage": async (page, o) => {
    await ruheVorGeste(page);
    const wo = await zuUrlaub(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Urlaub » non atteint : ${wo.grund}` };
    const bereit = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
      return sec && sec.querySelector("input[type=file]") ? { pret: true } : null;
    }, null, SEKTION_S);
    if (!bereit) return { statut: "BLOCKED", grund: await sektionWort(page, "🏖 · ligne « 📄 Urlaubsantrag-Vorlage » (input[type=file])", SEKTION_S) };
    const jetzt = await urlaubLesen(page);
    const zeuge = await vorlageRueckwegZeuge(page);
    const tuer = zeuge === "urlaubvorlage-entfernen";
    const vorher = { vorlage_zeile: jetzt ? jetzt.vorlage_zeile : null, vorlage_datei: jetzt ? jetzt.vorlage_datei : null };
    const lu = { ecran: wo, vorher, rueckweg_zeuge: zeuge, schluss_phase: SCHLUSS_PHASE };

    // ② bis — LA SEQUENCE FINALE, SECOND TEMPS : relire APRES la restauration.
    if (!tuer && SCHLUSS_PHASE === "nachlesen") {
      const notiz = schlussNotizLesen(ANKER_VORLAGE);
      lu.carnet = notiz;
      if (!notiz || !notiz.gespielt) return { statut: "BLOCKED", lu,
        grund: "SEQUENCE FINALE, SECOND TEMPS SANS PREMIER : le carnet scripts/v10/tmp/schluss-verwaltung-urlaub-vorlage.json ne dit pas que le temoin a ete pose et relu pendant la fenetre (phase « spielen ») — rien a relire" };
      await vorlageNeuLaden(page, o);
      const nach = await urlaubLesen(page);
      lu.nach_restauration = nach;
      const gleich = (nach && nach.vorlage_datei || null) === (notiz.vorher && notiz.vorher.vorlage_datei || null);
      const temoinWeg = !String((nach && (nach.vorlage_zeile_roh || nach.vorlage_zeile)) || "").includes(notiz.datei);
      if (gleich && temoinWeg) return { statut: "PASS", lu,
        grund: "" };
      return { statut: "FAIL", lu,
        grund: `SEQUENCE FINALE : apres la restauration, la ligne « 📄 Urlaubsantrag-Vorlage » dit « ${nach && nach.vorlage_zeile} » au lieu de l etat d avant (« ${notiz.vorher && notiz.vorher.vorlage_zeile} ») — ${temoinWeg ? "" : `le temoin « ${notiz.datei} » y est ENCORE : la maison sert un PNG d un pixel comme formulaire officiel. `}A la main : restaurer de nouveau la sauvegarde de la sequence, ou (si la DECISION est deployee) « 🗑 Vorlage entfernen »` };
    }

    const darf = tuer ? !vorher.vorlage_datei : SCHLUSS_PHASE === "spielen";
    if (!darf) {
      const motif = vorher.vorlage_datei
        ? `la maison porte deja un modele officiel (« ${vorher.vorlage_datei} ») et la porte urlaubVorlageSetzen n en garde qu UN SEUL — « { ...S, urlaubVorlage: neu } », sans archive ni corbeille. Televerser ecraserait le formulaire de demande de conge de TOUTE l entreprise, et ${tuer ? "« 🗑 Vorlage entfernen » ramenerait « noch keine », pas ce modele-la" : "l ecran n expose que le NOM de l ancien fichier, jamais son fileId"} : le geste ne se joue pas hors de la sequence finale (sauvegarde → geste → restauration).`
        : "la maison ne porte aucun modele officiel : televerser n ecraserait rien, mais installerait le PNG d un pixel de la recette comme formulaire officiel de demande de conge pour toute la maison, et AUCUN ecran ne permet de le retirer ensuite (aucune porte urlaubVorlageEntfernen n existe dans src/modules/verwaltung/repository.js ; l ecran ne rend pas le temoin data-rueckweg=\"urlaubvorlage-entfernen\"). Le geste ne se joue que dans la SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen puis nachlesen), ou une fois la DECISION src-verwaltung-urlaubvorlage-entfernen deployee.";
      return { statut: "BLOCKED",
        lu: { ...lu, datei_feld: jetzt ? jetzt.datei_feld : null,
          was_fehlt: "une porte de RETRAIT du modele officiel (DECISION `urlaubVorlageEntfernen`), ou la sequence finale : sauvegarde relue, geste, restauration relue",
          wer_koennte_es_posen: "personne : ce n est pas une precondition qu un autre profil poserait, c est une porte de retour qui manque a l application" },
        grund: `geste non joue — ${motif}` };
    }

    // LE GESTE : le temoin au nom marque, servi a l input cache de la ligne.
    const datei = `${VW_MARKE} urlaub-vorlage ${LAUF2}.png`;
    const pfad = pngSchreiben(datei);
    lu.datei = datei;
    const m1 = await toastWache(page);
    const hoch = await dateiInFeld(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
      return sec ? sec.querySelector(".sec-b .kf-item-z.no-print input[type=file]") : null;
    }, null, pfad);
    if (!hoch.ok) return { statut: "BLOCKED", lu, grund: `le fichier ne se sert pas a la ligne « 📄 Urlaubsantrag-Vorlage » : ${hoch.grund}. RIEN n a ete televerse` };
    const gesetzt = await abwartenMitToast(page, (d) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
      const z = sec && sec.querySelector(".sec-b .kf-item-z.no-print");
      const b = z && [...z.querySelectorAll("button.linkbtn")].find((x) => n(x.textContent).startsWith("📎"));
      return b && n(b.textContent).includes(d) ? { knopf: n(b.textContent), zeile: n(z.textContent).slice(0, 240) } : null;
    }, datei, WIRKUNG_S, m1);
    lu.gesetzt = { r: gesetzt.r, toasts: gesetzt.toasts, nach_s: gesetzt.nach_s };
    if (!gesetzt.r) {
      // Le temoin a PEUT-ETRE pris quand meme : on relit apres rechargement
      // avant de dire quoi que ce soit du monde.
      await vorlageNeuLaden(page, o);
      const jetzt2 = await urlaubLesen(page);
      lu.nach_neuladen = jetzt2;
      const drin = !!(jetzt2 && String(jetzt2.vorlage_zeile_roh || jetzt2.vorlage_zeile || "").includes(datei));
      if (!drin) return { statut: gesetzt.fehler ? "BLOCKED" : "FAIL", lu,
        grund: gesetzt.fehler ? `la porte refuse le modele : « ${gesetzt.fehler} ». Rien n a ete pose` : `le temoin ne se relit pas sur la ligne « 📄 Urlaubsantrag-Vorlage » — ${stilleWort(gesetzt)} ; relu apres rechargement : absent, rien n a ete pose` };
    }
    // LA RELECTURE QUI PROUVE LE SERVEUR : apres que la file est retombee,
    // un rechargement, et la ligne redit le temoin.
    await vorlageNeuLaden(page, o);
    const nachLaden = await urlaubLesen(page);
    lu.nach_neuladen = nachLaden;
    const gehalten = !!(nachLaden && String(nachLaden.vorlage_zeile_roh || nachLaden.vorlage_zeile || "").includes(datei));

    if (tuer) {
      // ① LA PORTE DE RETOUR : « 🗑 Vorlage entfernen », motif obligatoire.
      const weg = await vorlageEntfernen(page, o, datei);
      lu.entfernt = weg;
      if (!weg.ok) return { statut: "FAIL", lu,
        grund: `${gehalten ? "le temoin a ete pose et relu apres rechargement, " : "le temoin ne se relisait pas apres rechargement, "}mais LE MONDE N EST PAS RENDU : ${weg.grund}. La maison sert le PNG « ${datei} » comme formulaire officiel ; a la main : Urlaub-Verwaltung › « 🗑 Vorlage entfernen », motif` };
      if (!gehalten) return { statut: "FAIL", lu,
        grund: `le modele ne se relisait pas apres rechargement (l ecran l avait montre avant) ; le retrait, lui, est relu : « noch keine »` };
      return { statut: "PASS", lu };
    }

    // ② LA SEQUENCE FINALE, PREMIER TEMPS : on note, et on attend.
    const carnet = schlussNotizSchreiben(ANKER_VORLAGE, { gespielt: gehalten, datei, vorher, gesetzt: lu.gesetzt, nach_neuladen: nachLaden });
    lu.carnet = carnet;
    if (!gehalten) return { statut: "FAIL", lu,
      grund: `SEQUENCE FINALE, PREMIER TEMPS : le temoin « ${datei} » ne se relit pas apres rechargement — la restauration de la sequence rendra de toute facon l etat d avant (« ${vorher.vorlage_zeile} »)` };
    return { statut: "BLOCKED", lu,
      grund: `SEQUENCE FINALE, PREMIER TEMPS JOUE ET RELU : le temoin « ${datei} » est le modele officiel, relu avant et apres rechargement. Le verdict attend le SECOND TEMPS (JOSAN_V10_SCHLUSSSEQUENZ=nachlesen, apres la restauration de la sauvegarde) : un PASS depend de la relecture de son retrait` };
  },

  // ------------------------------------------------------------
  //  S86 · « ✎ bearbeiten » — corriger le compte de conges. La fiche : quatre
  //  cellules deviennent editables, la porte ecrit la DIFFERENCE entre ce que
  //  l ecran avait lu a l ouverture (`basis`) et la valeur fraiche du magasin.
  //
  //  LE PIEGE QUI FAISAIT DE CE GESTE UN DESTRUCTEUR (n°64). `start(m)`
  //  prerempli l Anspruch avec le droit DERIVE du contrat quand aucun n a ete
  //  saisi, mais envoie `basis.anspruch = ""`. Dans `urlaubSpeichern` :
  //  « `const b = zahlOderNull(basis[name]); if (b == null) return saisie;` ».
  //  Le premier enregistrement MATERIALISE donc le droit derive en valeur
  //  saisie a la main, et `urlaubAnspruchAnzeige` cesse pour toujours de dire
  //  « (aus Vertrag) » : le compte d un salarie reel cesse de suivre son
  //  contrat. Rien dans l ecran ne rend ce champ a l etat « non renseigne »
  //  (le champ est un `input[type=number]`, et un vide s enregistre en 0).
  //
  //  CE QUE LA RECETTE FAIT DONC : elle ne joue QUE sur une ligne dont
  //  l Anspruch est DEJA saisi a la main — la cellule le dit par son attribut
  //  `title`, vide dans ce cas, rempli quand le droit vient du contrat. Sur une
  //  telle ligne la difference vaut zero et la porte reecrit la meme valeur.
  //  Si aucune ligne du tableau n est dans ce cas, le geste rend BLOCKED en
  //  nommant ce qui manque.
  //
  //  CE QU ON TOUCHE, ET CE QU ON REND : l Übertrag seul, de +1, relu dans sa
  //  cellule, puis REMIS a sa valeur d origine et relu encore. Et le verdict
  //  COMPARE : Anspruch, Genommen, Rest et le drapeau « aus Vertrag » doivent
  //  ressortir identiques a ce qu ils etaient. Sinon FAIL, avec le mot.
  //  RESERVE NOMMEE : sur un compte dont le `genommen` n avait jamais ete
  //  saisi, la porte l ecrit a 0 — la valeur affichee ne bouge pas (0 et
  //  « non renseigne » se lisent pareil : `+konto.genommen || 0`), et la
  //  comparaison le prouve ligne a ligne.
  // ------------------------------------------------------------
  "verwaltung-urlaubskonto-bearbeiten": async (page, o) => {
    await ruheVorGeste(page);
    const wo = await zuUrlaub(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Urlaub » non atteint : ${wo.grund}` };
    const bereit = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
      const tbl = sec && sec.querySelector("table.tbl");
      return tbl && tbl.querySelectorAll("tbody tr").length ? { pret: true } : null;
    }, null, SEKTION_S);
    if (!bereit) return { statut: "BLOCKED", grund: await sektionWort(page, "🏖 · tableau du compte de conges", SEKTION_S) };

    const avant = await urlaubLesen(page);
    if (!avant || !avant.zeilen) return { statut: "BLOCKED", grund: "le tableau du compte de conges ne se lit pas" };

    // 17.09.2026 — LA CELLULE « Übertrag » N EST PAS QU UN NOMBRE. Le JSX rend
    // `{+k.uebertrag || 0}` PUIS une pastille « gültig » / « verfallen » quand
    // le report est positif (VerwaltungBereich.jsx l.1546). Raboter TOUS les
    // caracteres non chiffres collait donc les chiffres d une pastille au
    // nombre le jour ou elle en porterait — on lit le PREMIER nombre de la
    // cellule, qui est le report, et rien d autre.
    const zahlAus = (s) => {
      const m = String(s == null ? "" : s).match(/-?\d+/);
      const z = m ? parseInt(m[0], 10) : NaN;
      return Number.isFinite(z) ? z : null;
    };
    // « anspruch_titel » vide = un droit DEJA saisi a la main. Le mot du titre
    // est traduit, sa PRESENCE ne l est pas : c est elle qu on lit.
    const spielbar = avant.zeilen.filter((z) => z.bearbeitbar && !String(z.anspruch_titel || "").trim()
      && zahlAus(z.uebertrag) != null);
    const zeile = spielbar.find((z) => z.mitarbeiter.includes(maName(MA))) || spielbar[0];
    if (!zeile) {
      const derives = avant.zeilen.filter((z) => String(z.anspruch_titel || "").trim()).length;
      return { statut: "BLOCKED",
        lu: { zeilen: avant.zeilen, mit_vertrags_anspruch: derives },
        grund: `aucune ligne du compte de conges ne porte un Anspruch DEJA saisi a la main (${derives} ligne(s) sur ${avant.zeilen.length} le derivent du contrat). `
          + "Enregistrer la fiche d une de ces lignes materialiserait pour toujours son droit derive (n°64 : le formulaire s ouvre prerempli, `basis.anspruch` reste vide, la porte ecrit la saisie) — "
          + "le compte d un salarie de la campagne cesserait de suivre son contrat, et aucun ecran ne le rendrait a son etat. Le geste ne se joue pas." };
    }

    const alt = zahlAus(zeile.uebertrag);
    const neu = alt + 1;
    const wer = zeile.mitarbeiter;

    /** Ouvre la fiche, pose l Übertrag, enregistre, et rend la cellule relue. */
    const setzen = async (wert) => {
      const auf = await page.evaluate((name) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "") === name);
        if (!tr) return { ok: false, grund: "ligne introuvable" };
        const b = tr.children[6] && tr.children[6].querySelector("button.linkbtn");
        if (!b) return { ok: false, grund: "aucun bouton d edition sur la ligne" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true };
      }, wer);
      if (!auf.ok) return { ok: false, grund: auf.grund };
      await warten(500);
      const gefuellt = await page.evaluate(({ name, wert }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "") === name);
        if (!tr) return { ok: false, grund: "ligne introuvable apres le clic" };
        const champs = [...tr.querySelectorAll("input.inp.cell")];
        // Anspruch, Genommen, Übertrag, puis l annee : quatre champs, le
        // troisieme est celui qu on corrige.
        if (champs.length < 3) return { ok: false, grund: `la ligne n est pas passee en edition (${champs.length} champ(s))` };
        const el = champs[2];
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        el.focus(); setter.call(el, String(wert));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true, felder: champs.map((c) => c.value) };
      }, { name: wer, wert });
      if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund };
      await warten(300);
      const vorToasts = await toastWache(page);
      const gespeichert = await page.evaluate((name) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "") === name);
        const b = tr && tr.children[6] && tr.children[6].querySelector("button.linkbtn");
        if (!b) return { ok: false, grund: "aucun bouton « ✓ Speichern » sur la ligne en edition" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true, libelle: n(b.innerText) };
      }, wer);
      if (!gespeichert.ok) return { ok: false, grund: gespeichert.grund };
      const relu = await abwartenMitToast(page, ({ name, wert }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🏖");
        const tbl = sec && sec.querySelector("table.tbl");
        const tr = tbl && [...tbl.querySelectorAll("tbody tr")]
          .find((x) => n(x.children[0] ? x.children[0].innerText : "") === name);
        if (!tr || tr.querySelector("input.inp.cell")) return null;   // encore en edition
        const zelle = n(tr.children[3] ? tr.children[3].innerText : "");
        // le PREMIER nombre : la pastille « gültig / verfallen » suit le report
        const tr3 = zelle.match(/-?\d+/);
        const z = tr3 ? parseInt(tr3[0], 10) : NaN;
        return z === Number(wert)
          ? { uebertrag: zelle, anspruch: n(tr.children[1].innerText),
            anspruch_titel: tr.children[1].getAttribute("title") || "",
            genommen: n(tr.children[2].innerText),
            rest: n(tr.children[4].innerText), zeile: n(tr.innerText).slice(0, 240) }
          : null;
      }, { name: wer, wert }, WIRKUNG_S, vorToasts);
      if (relu.r) return { ok: true, relu: relu.r, geklickt: gespeichert.libelle, nach_s: relu.nach_s };
      return { ok: false, fehler: relu.fehler, warten: { nach_s: relu.nach_s, schreibungen: relu.schreibungen },
        grund: relu.fehler ? `la porte refuse : « ${relu.fehler} »`
          : `la cellule « Übertrag » ne relit pas ${wert} — ${stilleWort(relu)}`
            + " · reserve : tant que la porte n a pas repondu, `speichern` ne fait pas son `setEdit(null)` (VerwaltungBereich.jsx l.1367) et la ligne RESTE en edition ; c est ce que la mesure a vu" };
    };

    const hin = await setzen(neu);
    if (!hin.ok) return { statut: hin.fehler ? "BLOCKED" : "FAIL", lu: { zeile_vorher: zeile, warten: hin.warten || null },
      grund: `la correction de l Übertrag de ${wer} (${alt} → ${neu}) ne se relit pas : ${hin.grund}` };
    // LE RETOUR SE RETENTE. Laisser l Übertrag d un salarie de la campagne a
    // +1 est un degat, pas un rouge : avant de rendre la main on laisse la file
    // d ecritures retomber et on rejoue le retour une seconde fois. Un rejeu
    // n est pas une complaisance — le verdict reste celui de la DERNIERE
    // mesure, et le motif dit qu il y a eu deux essais.
    // 23.09.2026, CONTRE-VERIFICATION — ET SI LE RETOUR JETTE ?
    // `setzen` fait quatre `page.evaluate` qui ne sont proteges par aucun
    // `catch` : une navigation, un rechargement ou un gel du canal (« Execution
    // context was destroyed ») entre l aller et le retour faisait remonter
    // l exception telle quelle. Le geste mourait, et le compte de conges d un
    // salarie de la campagne restait a +1 SANS QU UN SEUL MOTIF LE DISE. Un
    // degat qu on ne nomme pas est pire qu un rouge. On rattrape donc
    // l exception, on retente une fois, et si le compte n est pas rendu on
    // rend FAIL en nommant l homme, la valeur et le geste du pupitre.
    let zurueck = null, zweiterVersuch = null;
    try {
      zurueck = await setzen(alt);
      if (!zurueck.ok) {
        const ruhe = await schreibungenAbwarten(page, 180);
        await warten(1500);
        zweiterVersuch = { nach_erstem: zurueck.grund, ecritures_en_vol: ruhe && ruhe.ok ? 0 : (ruhe ? ruhe.inFlight : null) };
        zurueck = await setzen(alt);
      }
    } catch (e) {
      const wort = String((e && e.message) || e).slice(0, 160);
      try { await warten(2500); zurueck = await setzen(alt); }
      catch (e2) { zurueck = { ok: false, grund: `le retour a jete une seconde fois : ${String((e2 && e2.message) || e2).slice(0, 160)}` }; }
      zweiterVersuch = { nach_erstem: `exception pendant le retour : ${wort}`, ecritures_en_vol: null };
    }
    if (!zurueck.ok) return { statut: "FAIL", lu: { zeile_vorher: zeile, korrigiert: hin.relu, zweiter_versuch: zweiterVersuch },
      grund: `l Übertrag a bien ete corrige a ${neu} et relu, mais le RETOUR a ${alt} ne se relit pas apres DEUX essais : ${zurueck.grund} — le compte de ${wer} reste a ${neu}, a remettre a la main au pupitre (Urlaub > compte de conges > ✎ bearbeiten sur sa ligne)` };

    // LE VERDICT COMPARE, IL NE RANGE PAS. Trois cellules et un drapeau.
    const ecarts = [];
    if (zurueck.relu.anspruch !== zeile.anspruch) ecarts.push(`Anspruch « ${zeile.anspruch} » → « ${zurueck.relu.anspruch} »`);
    if (zurueck.relu.genommen !== zeile.genommen) ecarts.push(`Genommen « ${zeile.genommen} » → « ${zurueck.relu.genommen} »`);
    if (zurueck.relu.rest !== zeile.rest) ecarts.push(`Rest « ${zeile.rest} » → « ${zurueck.relu.rest} »`);
    if (String(zurueck.relu.anspruch_titel || "").trim() !== String(zeile.anspruch_titel || "").trim())
      ecarts.push("le drapeau « aus Vertrag » de la cellule Anspruch a change");
    if (ecarts.length) return { statut: "FAIL",
      lu: { mitarbeiter: wer, vorher: zeile, korrigiert: hin.relu, wieder_hergestellt: zurueck.relu, ecarts },
      grund: `le compte de ${wer} ne ressort pas comme il est entre : ${ecarts.join(" · ")}` };

    return { statut: "PASS", lu: {
      mitarbeiter: wer,
      warum_diese_zeile: "son Anspruch est deja saisi a la main (cellule sans attribut title) : la porte ne materialise donc aucun droit derive du contrat",
      vorher: { uebertrag: zeile.uebertrag, anspruch: zeile.anspruch, genommen: zeile.genommen, rest: zeile.rest },
      korrigiert: hin.relu,
      wieder_hergestellt: zurueck.relu,
      unveraendert: ["anspruch", "genommen", "rest", "aus-Vertrag-Flagge"],
      // CE QUE MEME UN RETOUR REUSSI NE REND PAS, ET QUI SE DIT PLUTOT QUE DE
      // SE TAIRE : `urlaubSpeichern` termine son enregistrement par
      // « ...herkunftFelder(wer) » (src/lib/herkunft.js : zugeordnetVon /
      // zugeordnetAm). L aller et le retour reposent donc ce tampon avec le
      // nom du compte de test et l heure du rejeu, a la place du dernier
      // auteur reel — et aucune porte ne le rend. C est le prix de TOUTE
      // ecriture jouee a l ecran, il est le meme pour tous les gestes de ce
      // lot ; il ne se confond pas avec un objet detruit, parce qu aucun ecran
      // de la Verwaltung ne lit ce tampon sur un compte de conges.
      unvermeidbarer_abdruck: "zugeordnetVon / zugeordnetAm du compte (herkunftFelder, pose par urlaubSpeichern) portent desormais le compte de test et l heure du rejeu ; aucune porte ne les rend, aucun ecran de la Verwaltung ne les affiche",
      hinweis: "la trace urlaubkonto_korrigiert (deux lignes : l aller et le retour) n est pas relue au Verlauf par cette recette",
    } };
  },

  // ------------------------------------------------------------
  //  S86 · « ↩ Verfall aufheben ». La fiche : le bandeau « Der Verfall des
  //  Vorjahres-Übertrags ist für dieses Jahr gebucht » porte le bouton ; la
  //  boite dit qu elle touche TOUS les comptes et exige un motif ; la porte
  //  retire la marque et verifie que mars de l annee suivante n est pas clos.
  //
  //  23.09.2026, DERNIERE MANCHE — CE GESTE NE SE JOUE PLUS, ET VOICI LA
  //  MESURE QUI L A FAIT TOMBER. Il rendait PASS apres avoir retire la marque
  //  puis l avoir fait REPOSER par un aller-retour d ecran (« Schulungen puis
  //  Urlaub », qui remonte UrlaubTab). Ce n etait pas une remise en etat :
  //  c etait une SECONDE ECRITURE, sur un objet de toute la maison, qui
  //  remplace une donnee figee par celle du jour.
  //
  //  ① LA MARQUE N EST PAS UN BOOLEEN, C EST UN INSTANT — ET IL EST A L ECRAN.
  //     `uebertragVerfallGebucht[jahr]` porte l horodatage du booking, et le
  //     bandeau l AFFICHE : l ancre est l appel
  //     `berlinZeit((vw.uebertragVerfallGebucht || {})[now.getFullYear()])`
  //     dans VerwaltungBereich.jsx (le numero de ligne ne vaut rien ici, le
  //     fichier est reecrit en permanence). Or la SEULE porte qui repose la
  //     marque, `uebertragVerfallBuchen`, ecrit
  //     « uebertragVerfallGebucht: { ...marken, [j]: new Date().toISOString() } » :
  //     elle n accepte aucun horodatage. L instant ou le Verfall de l annee a
  //     ete booke sur le monde de la campagne est donc PERDU, remplace par
  //     celui du rejeu. Defaire puis refaire n est pas un retour quand le
  //     refaire ecrit des donnees neuves.
  //
  //  ② L APP PROTEGE EXPRESSEMENT CE QUE LA RECETTE ALLAIT DEFAIRE. L ecran
  //     porte `const verfallAufgehoben = useRef(new Set())` et le garde
  //     `if (verfallAufgehoben.current.has(jahr)) return;` justement parce que,
  //     mot pour mot dans son commentaire, « le bandeau reapparaissait avec un
  //     horodatage neuf, et le geste qui dement une peremption bookee sur la
  //     mauvaise annee ne tenait que le temps d un aller-retour reseau ».
  //     Quitter l ecran et y revenir pour forcer le rebooking, c est recreer a
  //     la main le defaut que l app venait de fermer — pour un vert.
  //
  //  ③ CE QUE LE RETRAIT LAISSE DERRIERE LUI, ET QUE RIEN NE REPREND.
  //     `uebertragVerfallAufheben` envoie une cloche a TOUTE la Verwaltung
  //     (`notificationsRepository.sende({ an: "dispo:verwaltung", ... id: "uebertrag-verfall-zurueck-" + j })`) :
  //     aucun ecran ne la retire. Et le Verlauf de l annee porte ensuite deux
  //     lignes `urlaub_uebertrag_verfallen` la ou la marque anti-double n en
  //     voulait qu une.
  //
  //  ON NE POSE DONC RIEN : on LIT le bandeau et son bouton, et on rend
  //  BLOCKED en nommant la precondition. Ce que la lecture prouve quand meme
  //  et qui est dans `lu` : la marque est posee pour l annee, le RueckwegKnopf
  //  se rend pour ce profil, et il n est pas ferme.
  //  CE QUI DEBLOQUERAIT LE GESTE : une porte qui repose la marque AVEC son
  //  instant d origine (un `uebertragVerfallBuchen({ jahr, gebuchtAm })`), ou
  //  un staging sans campagne. C est exactement la forme de
  //  `verwaltung-urlaub-vorlage` : la porte d aller existe, la porte de retour
  //  n existe pas.
  // ------------------------------------------------------------
  "verwaltung-verfall-aufheben": async (page, o) => {
    await ruheVorGeste(page);
    const wo = await zuUrlaub(page, o);
    if (!wo.ok) return { statut: "BLOCKED", grund: `ecran « Urlaub » non atteint : ${wo.grund}` };
    // La marque se pose au montage de l ecran (elle est automatique) : on lui
    // laisse le temps d aller au magasin et de revenir.
    const bandeau = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector("[data-testid^='verfall-zurueck-']");
      if (!b) return null;
      return { testid: b.getAttribute("data-testid"),
        text: b.parentElement ? n(b.parentElement.innerText).slice(0, 240) : null,
        gesperrt: !!b.disabled };
    }, null, SEKTION_S);
    if (!bandeau) {
      const jetzt = await urlaubLesen(page);
      return { statut: "BLOCKED", lu: { ecran: jetzt },
        grund: `aucun bouton [data-testid^='verfall-zurueck-'] en ${SEKTION_S} s : soit la marque uebertragVerfallGebucht n est pas posee pour cette annee (le bandeau n existe alors pas), soit le RueckwegKnopf ne se rend pas faute de role (VERWALTUNG_RUECKWEG_ROLLEN : master, chefin, verwaltung)`
          + (await nochSkelett(page) ? " — reserve : le squelette .skel-lade est encore a l ecran" : "") };
    }
    const jahr = String(bandeau.testid).replace("verfall-zurueck-", "");

    // AUCUN CLIC. Voir l en-tete : le retrait est reversible en apparence
    // seulement — la porte qui repose la marque lui donne un instant NEUF, et
    // l instant d origine est celui que le bandeau affiche. Ce qui suit est
    // une LECTURE, et le verdict dit ce qui manque a l application.
    return { statut: "BLOCKED",
      lu: {
        ecran: wo,
        jahr,
        bandeau_text: bandeau.text,
        knopf: { testid: bandeau.testid, gerendert: true, gesperrt: bandeau.gesperrt },
        was_gelesen_wurde: "la marque est posee pour l annee et le RueckwegKnopf se rend pour ce profil (VERWALTUNG_RUECKWEG_ROLLEN : master, chefin, verwaltung, lus sur verlaufAkteur().rolle)"
          + (bandeau.gesperrt ? " ; le bouton est FERME (disabled), ce que seule la lecture pouvait dire" : " et il n est pas ferme")
          + " — seul le CLIC n a pas eu lieu",
        was_fehlt: "une porte qui repose la marque AVEC son instant d origine — un `uebertragVerfallBuchen({ jahr, gebuchtAm })`. En l etat la porte ecrit « uebertragVerfallGebucht: { ...marken, [j]: new Date().toISOString() } » et n accepte aucun horodatage.",
        wer_koennte_es_posen: "personne : ce n est pas une precondition qu un autre profil poserait, c est une porte de retour qui manque a l application",
        frueher: "avant le 23.09.2026 ce geste retirait la marque puis la faisait reposer par un aller-retour d ecran (Schulungen puis Urlaub) et rendait PASS ; ce rebooking est une ecriture neuve, pas un retour",
      },
      grund: `geste non joue — retirer la marque de Verfall ${jahr} est irreversible en pratique, et le « retour » qui etait joue jusqu ici etait une DESTRUCTION deguisee. `
        + "1) La marque n est pas un booleen : `uebertragVerfallGebucht[" + jahr + "]` porte l INSTANT du booking, et le bandeau l affiche (ancre : l appel `berlinZeit((vw.uebertragVerfallGebucht || {})[now.getFullYear()])` dans VerwaltungBereich.jsx). "
        + "La seule porte qui la repose, `uebertragVerfallBuchen`, ecrit « { ...marken, [j]: new Date().toISOString() } » : l instant ou la campagne a booke ce Verfall serait remplace par celui du rejeu, sans aucun moyen de le rendre. "
        + "2) L ecran protege expressement ce que la recette defaisait : `const verfallAufgehoben = useRef(new Set())` et son garde `if (verfallAufgehoben.current.has(jahr)) return;` existent parce que « le bandeau reapparaissait avec un horodatage neuf » ; quitter l ecran et y revenir ne fait que contourner ce garde. "
        + "3) Le retrait envoie en plus une cloche a toute la Verwaltung (`notificationsRepository.sende({ an: \"dispo:verwaltung\", ... id: \"uebertrag-verfall-zurueck-\" + j })`) qu aucun ecran ne reprend, et le Verlauf de l annee porterait deux lignes `urlaub_uebertrag_verfallen` la ou la marque anti-double n en voulait qu une. "
        + "PRECONDITION POUR LE JOUER : un `uebertragVerfallBuchen` qui accepte l horodatage d origine, ou un staging SANS campagne. Rien n a ete clique." };
  },
};
