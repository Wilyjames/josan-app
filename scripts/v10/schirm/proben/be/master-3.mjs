// ============================================================
//  BLOC BE · master · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S186  master-rollen-editer  Mein Konto › Team & Rollen › ✎ Rollen (changer les profils d'un compte)
//   S187  master-passwort-reset  Mein Konto › Team & Rollen › Passwort zurücksetzen
//   S187  master-aktivieren-deaktivieren  Mein Konto › Team & Rollen › Aktivieren / Deaktivieren
//   S187  master-compte-supprimer  Mein Konto › Team & Rollen › Löschen (supprimer un accès)
//   S187  master-ma-konto-einladen  Stammdaten › Mitarbeiter › Konto › Einladen (compte du Mitarbeiter)
//   S188  master-schreibrecht-case  Stammdaten › Schreibrechte › cocher/décocher une case
//   S188  master-schreibrecht-standard  Stammdaten › Schreibrechte › Standard (effacer une surcharge)
//   S188  master-sperrregel  Stammdaten › Nachweise › Sperrregel für die Planung
//   S189  master-mitarbeiter-crud  Stammdaten › Mitarbeiter › ajouter / retirer un Mitarbeiter
//   S189  master-speicher-freigeben  Speicher › libérer les fichiers (LN, AU, Lohn)
// ============================================================
//
//  CE LOT TIENT LES TROIS PORTES LES PLUS LOURDES DE LA MAISON : qui entre
//  (Team & Rollen), qui ecrit ou (Schreibrechte, Sperrregel), et qui existe
//  (Mitarbeiter). Trois ecrans, plus le Verlauf pour la preuve durable :
//
//   · « TEAM » › « Mein Konto » (vue `konto`, KontoView) — la section 🔐
//     « TEAM & ROLLEN », son formulaire d invitation et sa table des acces.
//   · « VERWALTUNG » › « Stammdaten » (vue `stamm`) — les sections 📋
//     (Sperrregel), 🔑 (Schreibrechte) et MA (Mitarbeiter, la table
//     `table.tbl.stamm-mitarbeiter` avec sa colonne « Konto »).
//   · « VERWALTUNG » › « Speicher » (vue `speicher`, SpeicherView).
//   · « PROTOKOLL » › « Verlauf (wer hat was getan) » — la seule preuve qui
//     survit au toast, cherchee par le CODE de l action (`input.vlf-such`
//     cherche dans `e.aktion`, lib/konsequenzen.js l.191-195) et jamais par
//     son libelle, qui est traduit.
//
//  ------------------------------------------------------------
//  CE QUE CE LOT S INTERDIT, ET POURQUOI IL S EN INTERDIT AUTANT.
//
//  Ordre de le propriétaire du 13.09 : « ne pas effacer les donnees de test ». Le
//  staging porte la campagne VT2609 jouee sur quatorze jours, et quatorze
//  autres lots du bloc BE la relisent. Or LES DIX FONCTIONS DE CE LOT SONT
//  PRESQUE TOUTES DESTRUCTRICES quand on les pointe sur un objet trouve :
//
//   · « Passwort zurücksetzen » coupe A LA SECONDE MEME l acces du compte
//     vise. Sur `p-rolle-einsatzleiter`, c est le lot einsatzleiter qui ne
//     peut plus se reconnecter ; sur le compte du master, c est ce lauf-ci.
//   · « Deaktivieren » ferme la porte d un profil et lui sonne une cloche
//     « Dein Zugang wurde deaktiviert » qu aucune reactivation n efface.
//   · « Löschen » est sans retour, par conception (la fiche le dit).
//   · « Dateien freigeben » efface le BINAIRE des Leistungsnachweise, des
//     AU et des fiches de paie de la campagne. Les noms restent, la piece
//     est perdue.
//   · La Sperrregel stricte rend d un clic non planifiable tout homme a
//     dossier incomplet, et sonne chez lui.
//
//  LA REGLE QUE CE LOT S EST DONNEE : il ne pose un geste que sur un objet
//  QU IL A FABRIQUE LUI MEME, sous une marque qui n appartient qu a lui (le
//  jour du lauf entre dans le nom et dans l adresse). Quand la precondition
//  ne peut pas se fabriquer sans toucher au monde, il rend BLOCKED en la
//  nommant, et il ecrit quand meme le geste complet derriere un armement du
//  pupitre. Un BLOCKED honnete vaut mieux qu un vert paye par une piece
//  detruite.
//
//  LES OBJETS QUE CE LOT FABRIQUE (et lui seul) :
//   · un acces Disposition `be-master3-zugang-<tag>@josan-test.invalid`,
//     invite par le formulaire de « TEAM & ROLLEN », profil `statistiker` ;
//     il sert de cible aux QUATRE gestes des pages 186 et 187, et c est
//     l ancre `master-compte-supprimer` qui le retire a la fin.
//   · un Mitarbeiter « BE-M3 Konto <tag> » avec son adresse propre, pour
//     l invitation du compte Mitarbeiter ; son compte et sa fiche partent
//     tous les deux a la fin de l ancre.
//   · un Mitarbeiter « BE-M3 Crud <tag> », cree puis retire par l ancre qui
//     porte exactement ces deux gestes.
//   · une surcharge de Schreibrechte sur UN domaine qui n en portait AUCUNE
//     (donc rien d existant n est ecrase), effacee par « Standard » dans la
//     meme fonction, quelques secondes plus tard.
//
//  LE COMPTE DU MASTER N EST TOUCHE PAR AUCUNE ANCRE, ET C EST UNE
//  CORRECTION, PAS UNE PRUDENCE DE DEPART. `master-rollen-editer` visait
//  jusqu ici la ligne « (du) », au nom de la fidelite a la fiche. Le prix
//  etait invisible et lourd : des qu un compte porte DEUX droles et qu aucun
//  choix n est memorise dans `sessionStorage`, l app ouvre sur l ecran de
//  choix du profil (App.jsx, effet de routage : `if(droleList.length>1 &&
//  !(rem && droleList.includes(rem))) setScreen("profilwahl")`). Or
//  `sessionStorage` est VIDE dans toute session neuve et dans tout onglet
//  neuf : avec JOSAN_V10_VOIES=3 sur le meme compte, la moindre voie qui
//  ouvre son navigateur pendant la fenetre entre l ajout et le retrait
//  atterrit sur `profilwahl` — plus de `.side-nav`, plus un selecteur, tout
//  son lot en rouge. Et un lauf coupe entre les deux ecritures laissait le
//  compte multi-profils pour toute la campagne. C est exactement l argument
//  avec lequel ce meme en-tete refuse de jouer la Sperrregel. L ancre porte
//  donc son geste sur l acces `be-master3-zugang-<tag>`, que la recette
//  fabrique et que personne n ouvre : le bouton « ✎ Rollen » est rendu sur
//  CHAQUE ligne de la table, pas seulement sur la sienne.
//
//  CE QU ON NE TENTE PAS, ET CE N EST PAS UNE TIMIDITE : le garde-fou
//  anti-lock-out ne se joue PAS, et il n est meme plus ATTEIGNABLE depuis
//  l acces de test — `saveRollen` ne l applique que sous `mine(rollenEdit)`,
//  donc sur la seule ligne du compte courant. Le prouver demanderait
//  d enregistrer sur son propre compte une selection sans Administrator ni
//  Geschäftsführung ; deux gardes independants la refusent (`saveRollen` et
//  la porte admin-accounts `setDroles`), mais si les deux tombaient, le
//  profil maitre du couloir serait perdu pour toute la campagne. `lu` dit
//  donc en toutes lettres que cette clause « Avant » de la fiche N EST PAS
//  MESUREE, au lieu de la faire passer pour jouee.
//
//  CE QUE CE LOT LAISSE DERRIERE LUI MALGRE TOUT, ET QU IL NOMME. Les deux
//  ancres de Schreibrechte posent puis retirent un droit ; `rechteSpur`
//  envoie a CHAQUE profil touche une cloche `kritisch` avec un `id`
//  DETERMINISTE (`recht-geaendert:<bereich>:<rolle>`), si bien que la
//  seconde ecriture REMPLACE la premiere : il reste, dans la boite de tout
//  porteur du profil vise, une cloche « Schreibrecht entzogen » qui parle
//  d un droit qu il n a jamais eu. Deux cloches « wichtig » restent de meme
//  a `dispo:master` et `dispo:chefin` (`recht-geaendert:<bereich>`). Le
//  troisieme geste (« Standard ») est MUET et n en efface aucune, et aucun
//  ecran du Master ne permet de vider la boite d un autre profil. Ce residu
//  est donc ECRIT dans `lu.glocken` et dans le `hinweis` de ces deux ancres.
//  Aucune phrase de ce fichier ne doit plus affirmer que le monde repart
//  « exactement comme il a ete trouve » : ce n est pas vrai des cloches.
//
//  ------------------------------------------------------------
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE (src/legacy/App.jsx du jour) :
//
//   · TEAM & ROLLEN (l.12364-12421) : `table.tbl` dont le PREMIER en tete est
//     « E-Mail » (le seul libelle de ce tableau qui ne passe pas par tt()).
//     Une ligne = quatre cellules : l adresse (avec « (du) » dans un
//     `span.hint` quand c est la mienne), les profils en `span.wchip` plus le
//     bouton « ✎ Rollen » (`button.linkbtn`), le STATUT en texte
//     (« ⛔ Deaktiviert » / « ✓ Aktiv » / « ⏳ Eingeladen » — seuls les
//     pictogrammes echappent a la traduction), et les actions : « Reset »
//     toujours en premier, puis — seulement si la ligne n est PAS la mienne —
//     la bascule Aktivieren/Deaktivieren et « Löschen » (`button.linkbtn.del`).
//   · L editeur de roles (l.12375-12388) : `div.kf-item.blau` avec une
//     `label` par profil, sa case a cocher, et `.kf-lt-akt` qui porte
//     « Speichern » (`button.btn-prim`) et « Abbrechen ». Les libelles sont
//     `DROLE_IC[d] + " " + tt(DROLE_LABEL[d])` : le PICTOGRAMME nomme le
//     profil dans toutes les langues (roles.js l.38), et c est par lui qu on
//     vise. Les memes pictogrammes se retrouvent dans les `span.wchip` de la
//     ligne, ce qui permet de relire a l ecran ce qui vient d etre coche.
//   · Stammdaten, table des Mitarbeiter (l.13179-13215) : le nom vit dans un
//     `<input>`, donc il n appartient ni a `innerText` ni a `textContent` —
//     c est `tr[data-ma]` qui rend la ligne DESIGNABLE (S75, 06.09). Le champ
//     du nom est le premier `input.inp.cell` de la ligne, l adresse
//     electronique le seul `input.inp.cell[type=email]`, la colonne Konto
//     porte soit `span.konto-st` (compte existant : pictogramme, « Reset »,
//     « Löschen ») soit `button.btn-ghost.sm` (« Einladen »), et le retrait
//     de la fiche est `button.edp-del`. La creation est `button.btn-addp`.
//   · Schreibrechte (l.13119-13145) : `table.tbl` dont chaque ligne porte le
//     domaine, une case par profil et, SEULEMENT si une surcharge existe, le
//     bouton « Standard ». Les libelles de PROFIL sortent NUS
//     (`{DROLE_LABEL[r]||r}`, sans tt) : ils se visent par leur nom allemand.
//     Les libelles de DOMAINE, eux, passent par tt() : le domaine se vise par
//     sa POSITION (l ordre de `Object.keys(SCHREIB_BEREICHE)`, roles.js
//     l.709) et se recoupe par sa signature de cases.
//   · Sperrregel (l.13103-13113) : deux `input[type=radio][name=dokregel]`,
//     dans l ordre de `DOKUMENT_REGELN` (verwaltung/logic.js l.260) —
//     `nur_abgelaufen` puis `auch_fehlend`.
//   · Speicher (l.9618-9660) : la carte 💾, son bouton de mesure dans
//     `.sec-act`, les cinq `.kpi`, les `.drow` d une semaine de LN et les
//     trois `.drow` reservees a `vollzugriff` (master / chefin).
//   · Boite de la maison (components/Bestaetigen.jsx) : `.modal-bg` >
//     `.modal.frage-box`, titre `.modal-h b`, texte `.frage-t`, details
//     `.frage-det`, mot a recopier dans `input.frage-voll[autocapitalize=
//     characters]` dont le PLACEHOLDER porte le mot exige, et deux boutons
//     `.m-actions button.btn-ghost` / `button.btn-prim`. Devant un SECRET
//     (`geheimnis`) la boite n a ni croix, ni bouton d annulation, et ni
//     Echap ni le clic a cote ne la ferment (l.52-62, l.71, l.77, l.132).
//
//  ------------------------------------------------------------
//  LE MOT DE SECURITE NE S ECRIT PAS EN DUR. Toutes les boites lourdes de ce
//  lot exigent `tt("LÖSCHEN")`, et `tt` traduit : un poste laisse en francais
//  attendrait « SUPPRIMER ». Le champ porte le mot dans son `placeholder` ;
//  on le relit a l ecran et on le retape.
//
//  ON NE CONFIRME JAMAIS UNE QUESTION QU ON N A PAS POSEE. `modalBestaetigen`
//  EXIGE desormais un fragment `erwartet` et refuse de cliquer si la boite
//  lue ne le porte ni dans son titre, ni dans son texte, ni dans ses details.
//  La raison est un chemin reel : une boite d une ancre PRECEDENTE peut etre
//  restee a l ecran (la Sperrregel abandonne apres douze secondes alors que
//  `dokRegelWechseln` a deja lance sa `frage()` ; le Speicher peut echouer a
//  annuler la sienne), et la premiere confirmation aveugle venue basculerait
//  le staging entier en regime strict, ou liberait le binaire d une semaine
//  de Leistungsnachweise VT2609. Pour la meme raison, CHAQUE ancre commence
//  par `keineModaleOffen` : une boite qui traine est lue, ANNULEE, et rend
//  BLOCKED en se citant — jamais confirmee.
//
//  UNE FICHE NEUVE SE RECONNAIT A SON NOM, PAS A SA POSITION. `add()` ecrit
//  par `mitarbeiterSchreiben(frisch => ...)`, donc sur l etat FRAIS du
//  serveur : si une autre voie pose une fiche dans le meme intervalle, la
//  table gagne bien exactement une ligne, mais la derniere n est pas la
//  notre — et la baptiser renommerait un M01..M15, que `master-mitarbeiter-
//  crud` enchainerait en le SUPPRIMANT. `maSichern` cherche donc la ligne
//  UNIQUE nommee « Neuer Mitarbeiter » (le nom litteral, non traduit, que
//  `neuerMitarbeiterMitSpur()` pose) et refuse des qu il y en a zero ou
//  plusieurs — avant comme apres le clic.
//
//  LE JOURNAL NE SE COMPTE PAS PAR SOUSTRACTION DE DEUX PLAFONDS. `.vlf-zahl`
//  rend `eintraegeAnzeige(gefiltert.length, voll && !mitArchiv)` : sur la
//  FENETRE VIVE seule, qui est un FIFO de 500 (`EVENTLOG_MAX`), chaque
//  ecriture expulse la plus ancienne vers les archives et le nombre affiche
//  n est qu un PLANCHER, marque d un « + » que la lecture par `/-?\d+/`
//  avalait sans le voir. `verlaufZaehlen` DEPLIE donc l archive avant de
//  compter (bouton 🗄 de `.vlf-filter`, le seul bouton de cette barre) : le
//  « + » tombe et le compte devient entier. Quand l archive ne peut pas etre
//  depliee et que le plafond tient, l ecart n est PAS une preuve : le verdict
//  retombe sur les lignes NEUVES en tete de liste (`verlaufListe` rend le
//  journal a l envers, le plus recent d abord), et `lu` dit lequel des deux
//  a juge.
//
//  CHAQUE ANCRE SE REJOUE SEULE. `--anker master-compte-supprimer` doit
//  marcher sans les precedentes : chaque fonction retrouve son objet par sa
//  marque et le REFABRIQUE s il manque.
// ============================================================
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
import { warten, schreibungenAbwarten, maName } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";
// 24.09.2026 — apres un rechargement : la maison attendue par element, le
// formulaire de connexion releve par la seconde chance d anfang.
import { nachDemNeuladen } from "../_vt2609-gemeinsam.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
// 23.09.2026 — la sequence de fin : garde d hote, photo A, fichier d etat.
import { stagingWache, photoAusStand, standLesen, standSchreiben, standSchritt, STAND_DATEI } from "./_master-gemeinsam.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;

/** Les quatre ecrans du lot, par leur groupe de menu, leur entree et leur vue. */
const SCHIRM = {
  konto: { gruppe: "TEAM", eintrag: "Mein Konto", vue: "konto", wurzel: "table.tbl" },
  stamm: { gruppe: "VERWALTUNG", eintrag: "Stammdaten", vue: "stamm", wurzel: "table.tbl.stamm-mitarbeiter" },
  speicher: { gruppe: "VERWALTUNG", eintrag: "Speicher", vue: "speicher", wurzel: "section.sec .sec-b" },
  verlauf: { gruppe: "PROTOKOLL", eintrag: "Verlauf (wer hat was getan)", vue: "verlauf", wurzel: ".vlf-filter" },
};

/** Le pictogramme de chaque profil (src/lib/roles.js l.38, DROLE_IC). Il ne
 *  se traduit pas : c est par lui qu on reconnait une case a cocher et une
 *  pastille de profil, quelle que soit la langue du poste. */
const ROLLE_IC = {
  master: "👑", chefin: "💼", teamleiter: "🎯", einsatzleiter: "🧭", statistiker: "📊",
  lohn: "💶", kraftstoff: "⛽", fuhrpark: "🚐", verwaltung: "🪪", material: "📦",
  lnb: "✅", projektmanager: "📐", unterkunft: "🏠", fahrgemeinschaft: "🚗",
};
/** Les profils qu on accepte d AJOUTER au compte du master, dans cet ordre.
 *  Aucun des trois ne donne prise sur un objet de la campagne, et l ajout ne
 *  retire jamais rien a personne (seule la PERTE sonne, fiche S186). */
const ZUSATZ_ROLLEN = ["lnb", "statistiker", "projektmanager"];

/** Le libellé allemand NU des profils dans la matrice des Schreibrechte
 *  (App.jsx l.13140 rend `{DROLE_LABEL[r]||r}` sans tt). */
const ROLLE_LABEL = {
  master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter",
  einsatzleiter: "Einsatzleitung", statistiker: "Statistiker", kraftstoff: "Kraftstoff",
  fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung",
  material: "Materialwirtschaft", lnb: "LN-Management", projektmanager: "Projektmanager",
  unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft",
};

/** LE DOMAINE SUR LEQUEL LA MATRICE SE JOUE, ET POURQUOI CELUI-LA.
 *
 *  `Object.keys(SCHREIB_BEREICHE)` (roles.js l.709) donne l ordre des lignes.
 *  L index 21 est `berichte_lesen`, dont le standard est exactement
 *  ["master","chefin","teamleiter"] : les trois seules cases cochees y sont
 *  toutes DESACTIVEES (`unentziehbar`), aucune surcharge n existe, et le
 *  domaine ne commande ni le plan, ni la paie, ni un objet de la campagne.
 *  Le profil ajoute est `fahrgemeinschaft`, qui n a pas la vue « Berichte » :
 *  meme pendant les trois secondes ou la surcharge existe, il ne gagne aucune
 *  prise sur quoi que ce soit.
 *
 *  L index n est qu une PREFERENCE. La ligne est verifiee par sa SIGNATURE
 *  (exactement trois cases cochees, toutes fermees, et aucune surcharge) ; si
 *  l index prefere ne colle pas, on cherche la premiere ligne qui porte cette
 *  meme signature. IL N Y A PAS DE TROISIEME REPLI, et c est une correction :
 *  « la premiere ligne sans surcharge » annulait tout l argument ci-dessus.
 *  Si `berichte_lesen` porte deja une surcharge (le propriétaire, un lauf precedent,
 *  une autre voie), la premiere ligne sans surcharge est l index 0, `plan`, et
 *  la recette accordait alors le droit d ecrire l EINSATZTABELLE au premier
 *  profil libre venu, le temps de deux ecritures — pendant lesquelles une
 *  porte d une autre voie accepte ou refuse ce qu elle n aurait pas du. Sans
 *  ligne a la signature, l ancre rend BLOCKED en nommant ce qu elle a trouve.
 *
 *  LE PROFIL NON PLUS N EST PAS PRIS AU HASARD : c est `fahrgemeinschaft` ou
 *  rien. Il n a pas la vue « Berichte », donc meme pendant les trois secondes
 *  ou la surcharge existe il ne gagne aucune prise. */
/*  01.10.2026 (clause 310, PLAN-42 fiches 37 et 38) : LA LIGNE PAR SON
 *  LIBELLE, PLUS PAR SON RANG. `SCHREIB_BEREICHE` compte 47 domaines
 *  aujourd hui (38 le 25.09) et `berichte_lesen` y est au rang 25 (24 le
 *  25.09) : le rang 21 visait « lohn » le 25.09. Le libelle de domaine passe
 *  par tt() (App.jsx, matrice 🔑 : `<b>{tt(SCHREIB_BEREICHE[b].label)}</b>`),
 *  donc il se cherche dans les six langues de l application ; la liste est
 *  gardee contre roles.js et i18n.auto.js par v10.be-recettes-310. Le rang ne
 *  sert plus que de repli quand aucun libelle ne colle. */
const MATRIX_LABELS = ["Berichte lesen", "Lire les rapports", "Read reports", "Raporları oku", "Czytanie raportów", "Citirea rapoartelor"];
const MATRIX_ZEILE = 25;
const MATRIX_SIGNATUR = ["Administrator", "Geschäftsführung", "Teamleiter"];
const MATRIX_ROLLE = "fahrgemeinschaft";

/** Le nom LITTERAL d une fiche de Mitarbeiter qui vient de naitre
 *  (`neuerMitarbeiterMitSpur()` : `name:"Neuer Mitarbeiter"`). Il ne passe pas
 *  par tt() : c est la seule marque qui distingue notre ligne neuve d un homme
 *  de la campagne, et elle vaut dans toutes les langues du poste. */
const NEUER_MA_NAME = "Neuer Mitarbeiter";

/** Les marques du lot : le jour du lauf entre dans chaque nom, pour que deux
 *  laufs de jours differents ne se marchent pas dessus et qu un rejeu du meme
 *  jour retrouve exactement son objet. */
const ZUGANG_MAIL = (g) => `be-master3-zugang-${tagVon(g)}@josan-test.invalid`;
const ZUGANG_ROLLE = "statistiker";
const MA_KONTO = (g) => ({ name: `BE-M3 Konto ${tagVon(g)}`, mail: `be-master3-ma-${tagVon(g)}@josan-test.invalid` });
const MA_CRUD = (g) => ({ name: `BE-M3 Crud ${tagVon(g)}` });

/** L armement du pupitre pour la Sperrregel (voir l ancre). */
const SCHARF_SPERRREGEL = process.env.JOSAN_BE_SPERRREGEL === "1";

// ------------------------------------------------------------
//  ATTENDRE UN FAIT, JAMAIS UNE DUREE (REZEPTE §7.7)
// ------------------------------------------------------------
/** `lies` rend la mesure, `passt` dit si elle convient. Rend { ok, letzte, gewartet_s }. */
async function warteBis(lies, passt, { sekunden = 30, pas = 600 } = {}) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    try { letzte = await lies(); } catch (e) { letzte = { lesefehler: String((e && e.message) || e).slice(0, 120) }; }
    if (passt(letzte)) return { ok: true, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

// ------------------------------------------------------------
//  NAVIGATION ET RECHARGEMENT
// ------------------------------------------------------------
/** Ouvre un des ecrans du lot. `naviZu` juge sur le LIBELLE actif, qui est
 *  traduit ; quand il refuse, on relit l etat par `data-view`, le seul nom
 *  unique du menu, avant de conclure que l ecran manque. On attend ensuite la
 *  RACINE de l ecran : une entree active ne veut pas encore dire un ecran
 *  rendu (les vues sont chargees paresseusement). */
async function zumSchirm(page, o, wohin) {
  const { gruppe, eintrag, vue, wurzel } = wohin;
  const schon = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return b ? { da: true, on: b.classList.contains("on") } : { da: false };
  }, vue).catch(() => ({ da: false }));
  let wo = null;
  if (schon.da && schon.on) wo = "deja active";
  else {
    const nav = await naviZu(page, o, gruppe, eintrag, { vue });
    if (nav.ok) wo = nav.aktiv;
    else {
      const jetzt = await page.evaluate((v) => {
        const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
        return b ? { da: true, on: b.classList.contains("on") } : { da: false };
      }, vue).catch(() => ({ da: false }));
      if (!(jetzt.da && jetzt.on)) {
        return { ok: false, grund: `ecran « ${eintrag} » (vue ${vue}) non atteint : ${nav.grund || "naviZu a refuse"}` };
      }
      wo = "data-view";
    }
  }
  if (!wurzel) return { ok: true, wo };
  const da = await warteBis(() => page.evaluate((s) => !!document.querySelector(s), wurzel), (x) => x === true,
    { sekunden: 30, pas: 600 });
  if (!da.ok) {
    return { ok: false, grund: `l entree « ${eintrag} » est active mais « ${wurzel} » ne se rend pas en 30 s` };
  }
  return { ok: true, wo, gewartet_s: da.gewartet_s };
}

/** Recharge la page, attend que les ecritures soient parties, et revient a
 *  l ecran demande. C est LUI qui fait la difference entre « React affiche »
 *  et « le serveur a garde » (REZEPTE §7.16). */
//
//  24.09.2026 — CE QUI REVIENT SE LIT (voir master-1, `neuLaden`). Cette
//  attente ne connaissait que la barre laterale (40 s) : ni la porte « Profil
//  wählen », ni le formulaire de connexion, et un `reload` qui jetait
//  (delai de navigation) faisait tomber l ancre entiere sans verdict. Le
//  formulaire se releve desormais par la seconde chance d anfang, et une
//  session qui ne revient pas rend `blockiert` : l ancre rend BLOCKED
//  (`ladeStatut`), jamais un FAIL qui accuserait un ecran qui n a rien dit.
async function neuLaden(page, o, wohin) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" }).catch(() => null);
  const debout = await nachDemNeuladen(page, o);
  if (!debout.ok) return { ok: false, blockiert: !!debout.blockiert, sitzung: debout.nachgeholt || null, grund: debout.grund, schreibungen };
  const auf = await zumSchirm(page, o, wohin);
  return { ok: auf.ok, grund: auf.grund, schreibungen, ...(debout.nachgeholt ? { sitzung_nachgeholt: debout.nachgeholt } : {}) };
}

/** Le statut que vaut un `neuLaden` rate : BLOCKED quand la SESSION est tombee
 *  au rechargement (le formulaire de connexion ne contredit aucun fait), FAIL
 *  quand la page est revenue et que l ecran manque. Meme regle que master-2. */
const ladeStatut = (z) => (z && z.blockiert ? "BLOCKED" : "FAIL");

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`Bestaetigen`). Un clic qui ouvre une question ne
//  rend ni erreur ni compte : tant qu on n a pas repondu, RIEN n est ecrit.
//  C est la dixieme forme du faux vert, et sept ancres de ce lot passent par
//  la.
// ------------------------------------------------------------
const modalLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal-bg");
  if (!m) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const prim = m.querySelector(".m-actions button.btn-prim");
  const wort = m.querySelector("input.frage-voll[autocapitalize=characters]");
  const frei = [...m.querySelectorAll("input.frage-voll, textarea.frage-voll")].filter((e) => e !== wort)[0];
  const geheim = m.querySelector(".frage-geheim input");
  return {
    titel: n(m.querySelector(".modal-h b")),
    text: n(m.querySelector(".frage-t")),
    details: n(m.querySelector(".frage-det")),
    wortVerlangt: wort ? String(wort.placeholder || "") : null,
    freitext: !!frei,
    // On dit seulement QU IL Y A un secret et qu il est en lecture seule.
    // Sa valeur ne sort jamais d ici (REZEPTE §4.3).
    geheimnis: geheim ? { da: true, nurLesen: !!geheim.readOnly, laenge: String(geheim.value || "").length } : null,
    kreuz: !!m.querySelector(".modal-h .m-x"),
    okLabel: n(prim),
    okGesperrt: !!(prim && prim.disabled),
    abbrechenLabel: n(m.querySelector(".m-actions button.btn-ghost")),
  };
});

/** 24.09.2026 — LE SECRET NE QUITTE PLUS LA PAGE (REZEPTE §1.3 : « aucun mot
 *  de passe n est jamais tape, lu ni ecrit par une recette »). `geheimnisWert`
 *  rapatriait la valeur du mot de passe temporaire dans Node pour la chercher
 *  ensuite dans le texte du Verlauf : elle ne partait dans aucun `lu`, mais la
 *  recette l avait LUE. Elle est desormais SCELLEE dans la page : une
 *  fermeture non enumerable, qu on ne peut qu interroger (« ce texte la
 *  porte-t-il ? »), et Node ne recoit que deux booleens — « un secret non vide
 *  est pose », puis « l ecran le montre ». Le sceau est retire des que la
 *  comparaison est faite (ou que l ancre s arrete avant). */
const GEHEIM_SIEGEL = "__beMaster3GeheimSiegel";
const geheimnisVersiegeln = (page) => page.evaluate((k) => {
  const el = document.querySelector(".modal-bg .frage-geheim input");
  const w = el ? String(el.value || "") : "";
  if (!w) return { da: false };
  Object.defineProperty(window, k, { value: (t) => String(t || "").indexOf(w) >= 0, configurable: true, enumerable: false });
  return { da: true };
}, GEHEIM_SIEGEL);
/** L ecran porte-t-il le secret scelle ? `null` si le sceau manque. */
const geheimnisImSchirm = (page) => page.evaluate((k) => {
  const f = window[k];
  return typeof f === "function" ? f((document.body && document.body.innerText) || "") : null;
}, GEHEIM_SIEGEL);
const geheimnisVergessen = (page) => page.evaluate((k) => {
  try { delete window[k]; } catch { /* deja parti */ }
  return !(k in window);
}, GEHEIM_SIEGEL).catch(() => false);

async function modalAbwarten(page, sekunden = 12) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const m = await modalLesen(page);
    if (m) return m;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Le texte entier de la boite, pour reconnaitre DE QUOI elle parle. */
const modalWortlaut = (m) => [m && m.titel, m && m.text, m && m.details]
  .map((s) => String(s || "")).join(" ").toLowerCase();

/** Repond OUI a la boite : remplit le mot exige (relu dans le placeholder) et
 *  le motif libre s il y en a un, puis clique le bouton primaire et attend que
 *  la boite DISPARAISSE. Rend ce que la boite disait, et l etat du bouton
 *  AVANT et APRES la saisie du mot (c est la preuve que le mot debloque).
 *
 *  `erwartet` EST OBLIGATOIRE — dixieme forme du faux vert, prise a l envers :
 *  cette fonction prenait la PREMIERE `.modal-bg` venue, recopiait le mot lu
 *  dans son placeholder et cliquait, sans jamais lire ni le titre ni le texte.
 *  Une boite restee ouverte par une ancre precedente (Sperrregel abandonnee
 *  apres douze secondes, Speicher qui n a pas su annuler la sienne) se faisait
 *  donc confirmer par la suivante : le staging entier en regime strict, ou une
 *  semaine de Leistungsnachweise liberee. On refuse maintenant de cliquer une
 *  boite qui ne nomme pas sa cible, et on essaie de la refermer par Abbrechen
 *  pour qu elle ne piege pas non plus la fonction d apres. */
async function modalBestaetigen(page, { erwartet = null, freitext = null, sekunden = 12 } = {}) {
  if (!erwartet || !String(erwartet).trim()) {
    return { ok: false, grund: "appel fautif de la recette : `modalBestaetigen` sans `erwartet`. Une confirmation"
      + " aveugle est interdite dans ce lot — voir l en-tete." };
  }
  const gelesen = await modalAbwarten(page, sekunden);
  if (!gelesen) return { ok: false, grund: "aucune boite de confirmation ne s est ouverte" };
  if (modalWortlaut(gelesen).indexOf(String(erwartet).toLowerCase()) < 0) {
    const ab = await modalAbbrechen(page);
    return { ok: false, gelesen, fremd: true,
      grund: `la boite ouverte ne parle PAS de « ${erwartet} » — elle dit « ${gelesen.titel} / ${gelesen.text} ».`
        + " La recette ne la confirme pas : elle vient probablement d une fonction precedente."
        + (ab.ok ? " Elle a ete ANNULEE." : ` Elle n a PAS pu etre annulee (${ab.grund}) : A FERMER A LA MAIN.`) };
  }
  const zustand = { vorWort: gelesen.okGesperrt };
  if (gelesen.wortVerlangt) {
    const gesetzt = await page.evaluate((wort) => {
      const el = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      if (!el) return false;
      el.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wort));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, gelesen.wortVerlangt);
    if (!gesetzt) return { ok: false, grund: "le champ du mot de securite n est pas atteignable", gelesen };
    await warten(400);
  }
  if (gelesen.freitext && freitext != null) {
    await page.evaluate((txt) => {
      const wort = document.querySelector(".modal-bg input.frage-voll[autocapitalize=characters]");
      const el = [...document.querySelectorAll(".modal-bg input.frage-voll, .modal-bg textarea.frage-voll")].filter((e) => e !== wort)[0];
      if (!el) return false;
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      el.focus();
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(txt));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, freitext);
    await warten(300);
  }
  const nachSaisie = await modalLesen(page);
  zustand.nachWort = nachSaisie ? nachSaisie.okGesperrt : null;
  if (nachSaisie && nachSaisie.okGesperrt) {
    return { ok: false, grund: `le bouton « ${nachSaisie.okLabel} » reste ferme apres la saisie exigee`, gelesen, zustand };
  }
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton primaire de la boite n est pas cliquable", gelesen, zustand };
  for (let i = 0; i < 60; i++) {
    const nochDa = await page.evaluate(() => !!document.querySelector(".modal-bg"));
    if (!nochDa) return { ok: true, gelesen, zustand };
    await warten(500);
  }
  return { ok: false, grund: "la boite ne se referme pas apres le clic (30 s)", gelesen, zustand };
}

/** Ferme la boite sans RIEN commettre. C est le geste des ancres qui lisent
 *  une porte destructrice sans la franchir. */
async function modalAbbrechen(page) {
  const weg = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-actions button.btn-ghost") || document.querySelector(".modal-bg .m-x");
    if (!b) return false;
    b.click();
    return true;
  });
  if (!weg) return { ok: false, grund: "la boite n offre ni « Abbrechen » ni croix (boite a secret ?)" };
  const zu = await warteBis(() => page.evaluate(() => !!document.querySelector(".modal-bg")), (x) => x === false,
    { sekunden: 10, pas: 400 });
  return { ok: zu.ok, grund: zu.ok ? null : "la boite ne se referme pas apres « Abbrechen »" };
}

/** LE SAS D ENTREE DE CHAQUE ANCRE. Une boite laissee ouverte par la fonction
 *  d avant est une porte armee : on la LIT, on l ANNULE, et on refuse de jouer.
 *  Rend `{ ok:true }` quand l ecran est libre, `{ ok:false, grund, gelesen }`
 *  sinon — jamais un clic sur son bouton primaire. */
async function keineModaleOffen(page) {
  const m = await modalLesen(page);
  if (!m) return { ok: true };
  const ab = await modalAbbrechen(page);
  return { ok: false, gelesen: m,
    grund: `une boite de decision etait DEJA ouverte a l arrivee de cette fonction : « ${m.titel} / ${m.text} »`
      + (m.wortVerlangt ? ` (mot exige : ${m.wortVerlangt})` : "")
      + (m.geheimnis && m.geheimnis.da ? " — et elle porte un SECRET, que personne ne pourra plus relire" : "")
      + `. Elle vient d une fonction precedente de ce lot. ${ab.ok ? "Elle a ete ANNULEE et rien n a ete ecrit."
        : `Elle n a PAS pu etre fermee (${ab.grund}) : A FERMER A LA MAIN avant de rejouer.`}`
      + " Cette fonction ne joue pas : confirmer une question qu on n a pas posee est le chemin par lequel"
      + " ce lot a failli basculer la Sperrregel du staging et liberer des Leistungsnachweise de la campagne." };
}

// ------------------------------------------------------------
//  LE VERLAUF — la preuve qui survit au toast, et qui se COMPTE.
//
//  Neuvieme forme du faux vert : « un PASS pose sur une lecture qui aurait
//  ete vraie AVANT le geste ». Une ligne de journal portant le bon code
//  existe peut-etre depuis hier. On compte donc AVANT et APRES, et c est
//  l ECART qui prouve, jamais la presence.
// ------------------------------------------------------------
/** Deplie l archive du Verlauf. TANT QU ELLE EST REPLIEE, `.vlf-zahl` ne
 *  compte que la fenetre VIVE, un FIFO de 500 : le nombre rendu est un
 *  PLANCHER marque d un « + », et deux planchers ne se soustraient pas.
 *  Depliee, `voll && !mitArchiv` tombe a faux et le compte est entier. Le
 *  bouton 🗄 est le seul `button` ENFANT DIRECT de `.vlf-filter`, et il
 *  n existe que si l archive n est pas vide ; sa classe `on` dit son etat.
 *  AUDIT DU 08.10.2026 (lot 1) : il n est plus le seul `button` du filtre.
 *  Les listes Bereich et Zeitraum sont des JosanWahl (VerlaufView.jsx l.437
 *  et l.450), dont le BOUTON vient avant lui dans le DOM : `.vlf-filter
 *  button` ouvrait la feuille des domaines au lieu de deplier l archive. */
async function archivEntfalten(page) {
  const zustand = () => page.evaluate(() => {
    const b = document.querySelector(".vlf-filter > button");
    return b ? { da: true, an: b.classList.contains("on") } : { da: false, an: false };
  });
  let z = await zustand().catch(() => ({ da: false, an: false }));
  if (!z.da) return { entfaltet: false, knopf: false };
  if (z.an) return { entfaltet: true, knopf: true, schon: true };
  const geklickt = await page.evaluate(() => {
    const b = document.querySelector(".vlf-filter > button");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { entfaltet: false, knopf: true };
  const an = await warteBis(zustand, (x) => x && x.da && x.an === true, { sekunden: 20, pas: 500 });
  return { entfaltet: !!an.ok, knopf: true };
}

async function verlaufZaehlen(page, o, code) {
  const nav = await zumSchirm(page, o, SCHIRM.verlauf);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  const archiv = await archivEntfalten(page);
  const pose = await page.evaluate((q) => {
    const el = document.querySelector("input.vlf-such");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, q);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, code);
  if (!pose) return { ok: false, grund: "le champ de recherche du Verlauf (input.vlf-such) est introuvable" };
  // La periode est deja « alles » par defaut (VerlaufView.jsx l.246) : on ne
  // touche qu au champ de recherche.
  //
  // LE CHAMP SE RELIT DANS LE MEME `evaluate` QUE LE COMPTEUR. Neuvieme forme
  // du faux vert, variante « la sonde rend sa valeur avant que l ecran ait
  // fini d ecrire » : `warteBis` se contentait du premier releve ou
  // `.vlf-zahl` rendait un nombre — n importe lequel, y compris le TOTAL du
  // journal lu avant le re-rendu du filtre. Le compteur n est desormais
  // accepte que lorsque le champ porte encore le code, et il faut DEUX
  // releves consecutifs identiques.
  const lire = () => page.evaluate((q) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const feld = document.querySelector("input.vlf-such");
    const z = nu((document.querySelector(".vlf-zahl") || {}).innerText);
    const m = /-?\d+/.exec(z);
    const arch = document.querySelector(".vlf-filter > button");
    return {
      roh: z,
      feld: feld ? String(feld.value || "") : null,
      passt: !!feld && String(feld.value || "") === q,
      zahl: m ? Number(m[0]) : null,
      // `eintraegeAnzeige` colle un « + » au nombre quand la fenetre vive est
      // PLEINE : ce qui est affiche est alors un PLANCHER, pas un total.
      plafond: /\d\s*\+/.test(z),
      mitArchiv: !!(arch && arch.classList.contains("on")),
      zeilen: [...document.querySelectorAll(".vlf-e")].slice(0, 12).map((e) => ({
        aktion: nu((e.querySelector(".vlf-akt") || {}).innerText),
        zeit: nu((e.querySelector(".vlf-zeit") || {}).innerText),
        bereich: nu((e.querySelector(".vlf-dom") || {}).innerText),
        ganz: nu(e.innerText).slice(0, 240),
      })),
    };
  }, code);
  let vorige = null;
  const stabil = await warteBis(lire, (x) => {
    const gut = !!(x && x.passt && x.zahl !== null);
    const zweimal = gut && vorige && vorige.zahl === x.zahl && vorige.roh === x.roh;
    vorige = gut ? x : null;
    return !!zweimal;
  }, { sekunden: 25, pas: 700 });
  return { ok: stabil.ok, code, archiv, ...stabil.letzte,
    grund: stabil.ok ? null
      : `le compteur « .vlf-zahl » du Verlauf ne se stabilise pas pour « ${code} »`
        + ` (champ lu : ${JSON.stringify(stabil.letzte && stabil.letzte.feld)}, affiche :`
        + ` ${JSON.stringify(stabil.letzte && stabil.letzte.roh)})` };
}

/** L identite d une ligne du journal, telle que l ecran la rend. Elle sert a
 *  reconnaitre les lignes NEUVES quand le compteur est un plafond. */
const zeilenSchluessel = (z) => `${(z && z.zeit) || ""}|${(z && z.aktion) || ""}|${(z && z.ganz) || ""}`;

/** LE VERDICT SUR LA TRACE, ET SES DEUX CHEMINS.
 *
 *  `verlaufListe()` rend le journal A L ENVERS (`.slice().reverse()`) : la
 *  premiere `.vlf-e` est la PLUS RECENTE. Les lignes neuves arrivent donc en
 *  TETE, et il suffit de compter, depuis le haut, celles qui n etaient pas la
 *  avant — jusqu a la premiere deja connue.
 *
 *  · Quand les deux releves sont entiers (archive depliee, pas de « + »),
 *    l ECART des compteurs est exact et c est lui qui juge.
 *  · Quand un plafond tient, l ecart ne prouve RIEN (chaque ecriture expulse
 *    une ancienne ligne, la difference peut valoir 0 ou moins alors que la
 *    trace a bien ete posee) : le verdict retombe sur les lignes de tete.
 *  · Quand ni l un ni l autre ne se lit, `ok` vaut `null` — ce n est plus une
 *    condition, et le rapport le DIT au lieu de rendre un rouge d instrument.
 */
function zuwachsUrteil(vorlauf, nachlauf, mindest = 1) {
  const gelesen = !!(vorlauf && vorlauf.ok && nachlauf && nachlauf.ok);
  const zahlen = gelesen && vorlauf.zahl !== null && nachlauf.zahl !== null;
  const plafond = !!((vorlauf && vorlauf.plafond) || (nachlauf && nachlauf.plafond));
  const zuwachs = zahlen ? nachlauf.zahl - vorlauf.zahl : null;
  let neueKopf = null;
  if (gelesen && Array.isArray(vorlauf.zeilen) && Array.isArray(nachlauf.zeilen)) {
    const alt = new Set(vorlauf.zeilen.map(zeilenSchluessel));
    neueKopf = 0;
    for (const z of nachlauf.zeilen) {
      if (alt.has(zeilenSchluessel(z))) break;
      neueKopf += 1;
    }
  }
  const messbar = zahlen && !plafond;
  let ok = null;
  let wie = "non mesure";
  if (messbar) { ok = zuwachs >= mindest; wie = "ecart des compteurs (archive depliee)"; }
  else if (neueKopf !== null) { ok = neueKopf >= mindest; wie = "lignes neuves en tete (compteur au plafond)"; }
  return {
    ok, wie, mindest, zuwachs, neueKopf, messbar, plafond,
    vorher: vorlauf && vorlauf.zahl, nachher: nachlauf && nachlauf.zahl,
    archivEntfaltet: !!(nachlauf && nachlauf.archiv && nachlauf.archiv.entfaltet),
    grund: ok === false
      ? (messbar
        ? `le journal ne gagne que ${zuwachs} ligne(s) « ${nachlauf.code} » au lieu de ${mindest}`
          + ` (${vorlauf.zahl} avant, ${nachlauf.zahl} apres, archive depliee : le compte est entier)`
        : `aucune ligne « ${nachlauf.code} » neuve en tete du journal (${neueKopf} au lieu de ${mindest}) ;`
          + " le compteur affiche un PLANCHER (« + »), son ecart ne prouve rien et n a pas servi")
      : null,
  };
}

/** 01.10.2026 (clause 310, PLAN-42 fiches 36, 37 a 39) : LE COMPTE QUI MONTE,
 *  ATTENDU COMME UN FAIT.
 *
 *  MESURE : `master-sperrregel` (fenetres du 25 et du 26.09) et
 *  `master-mitarbeiter-crud` (tour du 25.09) ont rendu FAIL « le journal ne
 *  gagne que 0 ligne » sur des gestes dont l effet, lui, etait relu. Deux
 *  faits de l application expliquent un zero lu trop tot :
 *   · la trace s ecrit APRES le travail : `dokumentRegelSetzen` ecrit les
 *     Stammdaten, lit toute la maison, sonne une cloche par homme bloque,
 *     retire les cloches, PUIS trace (verwaltung/repository.js l.3247 a
 *     3311) ; le retrait d un Mitarbeiter trace apres sa cascade (App.jsx
 *     l.16080) ;
 *   · l ecran Verlauf lit le journal UNE fois, a son montage
 *     (VerlaufView.jsx l.262 a 283, `useEffect(..., [nurKey])`) : monte avant
 *     l arrivee de la ligne, il ne la montrera jamais, et deux releves egaux
 *     a 700 ms y sont « stables » pour toujours.
 *  On relit donc le compte jusqu a ce qu il ait gagne `mindest` lignes, borne
 *  a `sekunden` (240 s, la borne des autres attentes du lot), et entre deux
 *  releves on QUITTE le Verlauf pour un autre ecran puis on y revient : c est
 *  le remontage qui relit le journal. Jamais un rechargement de page : il
 *  tuerait une trace encore en vol. Rend { nachlauf, spur } ; `spur` porte
 *  `gewartet_s` et `versuche`, et son `ok` reste celui de `zuwachsUrteil`. */
async function verlaufZuwachsAbwarten(page, o, code, vorlauf, mindest, { sekunden = 240, weg = SCHIRM.stamm } = {}) {
  const t0 = Date.now();
  let versuche = 0, nachlauf = null, spur = null;
  for (;;) {
    versuche++;
    nachlauf = await verlaufZaehlen(page, o, code);
    spur = zuwachsUrteil(vorlauf, nachlauf, mindest);
    if (spur.ok === true || Date.now() - t0 > sekunden * 1000) break;
    await zumSchirm(page, o, weg).catch(() => null);
    await warten(3000);
  }
  return { nachlauf, spur: { ...spur, gewartet_s: Math.round((Date.now() - t0) / 1000), versuche } };
}

/** Une trace que l on ne peut pas compter ne se tait pas derriere un PASS :
 *  `zuwachsUrteil` rend `ok: null` quand aucun des deux releves ne se lit, et
 *  la fiche fait de la trace une etape. Rend le motif, ou null si la trace est
 *  jugee (vraie ou fausse). */
const spurUnlesbar = (spur, code) => (spur && spur.ok === null
  ? `le journal ne se lit pas pour « ${code} » (aucun des deux releves n est un compte ni une liste de tete) : la trace que la fiche exige n est pas jugee`
  : null);

// ============================================================
//  L ECRAN « MEIN KONTO » — TEAM & ROLLEN
// ============================================================
/** Toute la section des acces, lue d un coup : la table, l editeur de roles
 *  s il est ouvert, et le formulaire d invitation. */
const kontenLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // Le SEUL en-tete de ce tableau qui ne passe pas par tt() : « E-Mail ».
  const tbl = [...document.querySelectorAll("table.tbl")]
    .find((t) => nu(((t.querySelector("thead th") || {}).innerText)).toLowerCase() === "e-mail");
  if (!tbl) return { da: false };
  const sek = tbl.closest("section.sec");
  const zeilen = [];
  let hinweis = "";
  for (const tr of tbl.querySelectorAll("tbody tr")) {
    const tds = [...tr.querySelectorAll("td")];
    if (tds.length < 4) { hinweis = nu(tr.innerText); continue; }
    const st = nu(tds[2].innerText);
    zeilen.push({
      mail: nu(tds[0].childNodes[0] ? tds[0].childNodes[0].textContent : tds[0].innerText).toLowerCase(),
      ich: !!tds[0].querySelector("span.hint"),
      rollen: [...tds[1].querySelectorAll(".wchip")].map((c) => nu(c.innerText)),
      rollenKnopf: !!tds[1].querySelector("button.linkbtn"),
      status: st,
      zeichen: /⛔/.test(st) ? "⛔" : /✓/.test(st) ? "✓" : /⏳/.test(st) ? "⏳" : "",
      knoepfe: [...tds[3].querySelectorAll("button.linkbtn")].map((b) => ({
        text: nu(b.innerText), del: b.classList.contains("del"), zu: !!b.disabled,
      })),
    });
  }
  const box = sek ? [...sek.querySelectorAll(".kf-item")].find((d) => d.querySelector("input[type=checkbox]") && d.querySelector(".kf-lt-akt")) : null;
  const editor = box ? {
    offen: true,
    titel: nu((box.querySelector(".kf-item-t") || {}).innerText),
    kaesten: [...box.querySelectorAll("label")].filter((l) => l.querySelector("input[type=checkbox]"))
      .map((l, i) => ({ i, text: nu(l.innerText), an: !!l.querySelector("input[type=checkbox]").checked })),
    speichern: !!box.querySelector(".kf-lt-akt button.btn-prim"),
  } : { offen: false };
  const mailFeld = sek ? sek.querySelector("input.inp[type=email]") : null;
  // Audit lot 1 : la Rolle de l invitation est une JosanWahl (App.jsx l.17490).
  const rolleWahl = sek ? (sek.querySelector("select.inp") || sek.querySelector(".rowbtns .jw-knopf")) : null;
  const einladen = sek ? [...sek.querySelectorAll("button.btn-prim")].find((b) => !b.closest(".kf-item")) : null;
  return {
    da: true,
    zeilen,
    hinweis,
    editor,
    einladung: { feld: !!mailFeld, wahl: !!rolleWahl, knopf: !!einladen, knopfZu: !!(einladen && einladen.disabled) },
  };
});

/** Clique un bouton d une ligne de la table des acces, designee par son
 *  adresse. `art` : "reset" | "aktiv" | "del" | "rollen". Les libelles sont
 *  traduits ; on vise donc la POSITION (« Reset » est toujours le premier) et
 *  la CLASSE (`del` pour la suppression). */
const kontoKnopf = (page, mail, art) => page.evaluate(({ mail, art }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tbl = [...document.querySelectorAll("table.tbl")]
    .find((t) => nu(((t.querySelector("thead th") || {}).innerText)).toLowerCase() === "e-mail");
  if (!tbl) return { ok: false, grund: "la table des acces n est pas rendue" };
  const tr = [...tbl.querySelectorAll("tbody tr")].find((x) => {
    const td = x.querySelector("td");
    return td && nu(td.innerText).toLowerCase().indexOf(String(mail).toLowerCase()) === 0;
  });
  if (!tr) return { ok: false, grund: `aucune ligne pour « ${mail} »` };
  const tds = [...tr.querySelectorAll("td")];
  if (tds.length < 4) return { ok: false, grund: "la ligne trouvee n a pas quatre cellules" };
  const akt = [...tds[3].querySelectorAll("button.linkbtn")];
  let b = null;
  if (art === "reset") b = akt[0];
  else if (art === "del") b = akt.find((x) => x.classList.contains("del"));
  else if (art === "aktiv") b = akt.filter((x, i) => i > 0 && !x.classList.contains("del"))[0];
  else if (art === "rollen") b = tds[1].querySelector("button.linkbtn");
  if (!b) return { ok: false, grund: `le bouton « ${art} » n est pas offert sur cette ligne (compte courant ?)`, knoepfe: akt.map((x) => nu(x.innerText)) };
  if (b.disabled) return { ok: false, grund: `le bouton « ${nu(b.innerText)} » est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: nu(b.innerText) };
}, { mail, art });

/** Coche ou decoche une case de l editeur de roles, par son index. */
const rollenKasten = (page, i) => page.evaluate((i) => {
  const box = [...document.querySelectorAll(".kf-item")].find((d) => d.querySelector("input[type=checkbox]") && d.querySelector(".kf-lt-akt"));
  if (!box) return { ok: false, grund: "l editeur de roles n est pas ouvert" };
  const l = [...box.querySelectorAll("label")].filter((x) => x.querySelector("input[type=checkbox]"))[i];
  if (!l) return { ok: false, grund: `l editeur n a pas de case n° ${i}` };
  const c = l.querySelector("input[type=checkbox]");
  const vorher = !!c.checked;
  l.scrollIntoView({ block: "center", behavior: "instant" });
  c.click();
  return { ok: true, vorher, text: (l.innerText || "").replace(/\s+/g, " ").trim() };
}, i);

const rollenSpeichern = (page) => page.evaluate(() => {
  const box = [...document.querySelectorAll(".kf-item")].find((d) => d.querySelector("input[type=checkbox]") && d.querySelector(".kf-lt-akt"));
  const b = box ? box.querySelector(".kf-lt-akt button.btn-prim") : null;
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return true;
});

/** L acces Disposition QUE CE LOT FABRIQUE. On le retrouve par son adresse
 *  marquee du jour ; s il manque, on l invite par le formulaire de l ecran —
 *  le geste que la fiche S186 decrit, avec la porte `admin-accounts invite`.
 *  Aucun acces trouve dans le monde n est jamais touche. */
async function eigenerZugangSichern(page, o, g) {
  const mail = ZUGANG_MAIL(g);
  const auf = await zumSchirm(page, o, SCHIRM.konto);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  let lu = await kontenLesen(page);
  if (!lu.da) return { ok: false, grund: "la table « TEAM & ROLLEN » n est pas rendue sous ce compte (istAdmin ?)" };
  const schon = lu.zeilen.find((z) => z.mail === mail);
  if (schon) return { ok: true, mail, zeile: schon, neu: false, tabelle: lu };
  if (lu.hinweis && !lu.zeilen.length) {
    return { ok: false, grund: `la liste des acces n a pas pu etre lue : « ${lu.hinweis} » (S32 : echec n est pas absence)` };
  }
  if (!lu.einladung.feld || !lu.einladung.knopf) {
    return { ok: false, grund: "le formulaire d invitation de « TEAM & ROLLEN » n est pas rendu" };
  }
  await toastsHorchen(page);
  await toastsHolen(page);
  const gesetzt = await page.evaluate(({ mail, rolle }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const tbl = [...document.querySelectorAll("table.tbl")]
      .find((t) => nu(((t.querySelector("thead th") || {}).innerText)).toLowerCase() === "e-mail");
    const sek = tbl ? tbl.closest("section.sec") : null;
    if (!sek) return { ok: false, grund: "la section des acces est introuvable" };
    const f = sek.querySelector("input.inp[type=email]");
    if (!f) return { ok: false, grund: "le champ E-Mail de l invitation manque" };
    f.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(f, mail);
    f.dispatchEvent(new Event("input", { bubbles: true }));
    f.dispatchEvent(new Event("change", { bubbles: true }));
    document.querySelectorAll("[data-be-ziel=\"zugang-sek\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    sek.setAttribute("data-be-ziel", "zugang-sek");
    const s = sek.querySelector("select.inp");
    let gewaehlt = null;
    if (s) {
      const opt = [...s.options].find((x) => x.value === rolle);
      if (opt) {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, opt.value);
        s.dispatchEvent(new Event("change", { bubbles: true }));
        gewaehlt = opt.value;
      }
    }
    return { ok: true, gewaehlt, nativ: !!s };
  }, { mail, rolle: ZUGANG_ROLLE });
  if (!gesetzt.ok) return { ok: false, grund: gesetzt.grund };
  // AUDIT DU 08.10.2026 (lot 1) · LA ROLLE EST UNE JOSANWAHL (App.jsx
  // l.17490), sans ancre, premiere liste de la rangee `.rowbtns` de la section
  // « TEAM & ROLLEN ». L ancien geste ne trouvait pas `select.inp`, laissait
  // `gewaehlt` a null, et CLIQUAIT « Einladen » quand meme : le compte serait
  // ne avec la Rolle par defaut (`einsatzleiter`, l.17230) au lieu de
  // « statistiker ». Ses options sont ["master", ...DROLE_ORDER] (roles.js
  // l.13), libelles traduits : la Rolle se pose par son RANG, et sans elle
  // AUCUNE invitation ne part.
  if (!gesetzt.nativ) {
    const rang = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
      "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"].indexOf(ZUGANG_ROLLE);
    const r = rang < 0 ? { ok: false, grund: `la Rolle « ${ZUGANG_ROLLE} » n est pas dans DROLE_ORDER` }
      : await waehlen(page, null, { innerhalb: "[data-be-ziel=\"zugang-sek\"] .rowbtns", index: 0 }, rang, { marke: "zugang-rolle" });
    if (!r.ok) return { ok: false, grund: `la Rolle « ${ZUGANG_ROLLE} » ne se choisit pas : ${r.grund} — aucune invitation n est envoyee` };
    gesetzt.gewaehlt = ZUGANG_ROLLE;
    gesetzt.gewaehlt_text = r.text;
  }
  if (gesetzt.gewaehlt !== ZUGANG_ROLLE) return { ok: false, grund: `la Rolle « ${ZUGANG_ROLLE} » n est pas offerte par la liste de l invitation : aucune invitation n est envoyee` };
  await warten(500);
  const geklickt = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const tbl = [...document.querySelectorAll("table.tbl")]
      .find((t) => nu(((t.querySelector("thead th") || {}).innerText)).toLowerCase() === "e-mail");
    const sek = tbl ? tbl.closest("section.sec") : null;
    const b = sek ? [...sek.querySelectorAll("button.btn-prim")].find((x) => !x.closest(".kf-item")) : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!geklickt) return { ok: false, grund: "le bouton « Einladen » n est pas cliquable" };
  // On mesure l EFFET, jamais le clic : la ligne arrive-t-elle dans la table ?
  const da = await warteBis(() => kontenLesen(page),
    (x) => x && x.da && x.zeilen.some((z) => z.mail === mail), { sekunden: 60, pas: 1500 });
  const toasts = await toastsHolen(page);
  if (!da.ok) {
    return { ok: false,
      grund: "l invitation n a pas abouti : aucune ligne « " + mail + " » dans la table apres 60 s"
        + (toasts.length ? ` — l ecran a dit : ${JSON.stringify(toasts.map((t) => t.text).slice(0, 3))}` : " et aucun toast")
        + ". La porte `admin-accounts invite` passe par l envoi d un courriel (inviteUserByEmail) : une adresse que le"
        + " serveur de courrier refuse fait echouer la creation du compte. Sans compte FABRIQUE PAR CETTE RECETTE, le"
        + " geste n a pas de cible : aucun acces de la campagne VT2609 ne peut servir, remettre son mot de passe ou le"
        + " desactiver fermerait la porte au lot qui le joue.",
      toasts: toasts.map((t) => t.text).slice(0, 3) };
  }
  lu = da.letzte;
  return { ok: true, mail, zeile: lu.zeilen.find((z) => z.mail === mail), neu: true, tabelle: lu,
    toasts: toasts.map((t) => t.text).slice(0, 3), gewartet_s: da.gewartet_s };
}

// ============================================================
//  L ECRAN « STAMMDATEN »
// ============================================================
/** La table des Mitarbeiter : une ligne par fiche, avec l etat de sa colonne
 *  « Konto ». Le nom se lit dans `data-ma` (S75) et jamais dans l `<input>`,
 *  dont la valeur n appartient pas a `innerText`. */
const maZeilenLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tbl = document.querySelector("table.tbl.stamm-mitarbeiter");
  if (!tbl) return { da: false };
  const zeilen = [...tbl.querySelectorAll("tbody tr[data-ma]")].map((tr, i) => {
    const st = tr.querySelector("span.konto-st");
    const lad = tr.querySelector("button.btn-ghost.sm");
    const mail = tr.querySelector("input.inp.cell[type=email]");
    return {
      i,
      name: nu(tr.getAttribute("data-ma")),
      mail: mail ? String(mail.value || "") : null,
      konto: st ? {
        da: true, text: nu(st.innerText),
        zeichen: /⛔/.test(nu(st.innerText)) ? "⛔" : /✓/.test(nu(st.innerText)) ? "✓" : /⏳/.test(nu(st.innerText)) ? "⏳" : "",
        knoepfe: [...st.querySelectorAll("button.linkbtn")].map((b) => ({ text: nu(b.innerText), del: b.classList.contains("del"), zu: !!b.disabled })),
      } : { da: false, einladenKnopf: !!lad, einladenZu: !!(lad && lad.disabled), titel: lad ? String(lad.getAttribute("title") || "") : "" },
      loeschKnopf: !!tr.querySelector("button.edp-del"),
    };
  });
  const sek = tbl.closest("section.sec");
  return {
    da: true, anzahl: zeilen.length, zeilen,
    titel: nu(sek ? (sek.querySelector(".sec-t") || {}).innerText : ""),
    hinweis: nu(sek ? (sek.querySelector(".hint") || {}).innerText : ""),
    anlegenKnopf: !!(sek && sek.querySelector("button.btn-addp")),
  };
});

const maAnlegen = (page) => page.evaluate(() => {
  const tbl = document.querySelector("table.tbl.stamm-mitarbeiter");
  const sek = tbl ? tbl.closest("section.sec") : null;
  const b = sek ? sek.querySelector("button.btn-addp") : null;
  if (!b || b.disabled) return { ok: false, grund: "le bouton « + Mitarbeiter » n est pas offert sous ce profil" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
});

/** Ecrit un champ d une ligne de Mitarbeiter et la QUITTE : `StammTextFeld`
 *  n enregistre qu a la sortie du champ (ou 120 ms apres une ecriture
 *  programmee sans focus). `feld` : "name" | "mail".
 *
 *  LA LIGNE SE DESIGNE PAR SON NOM, SAUF AU BAPTEME. Une fiche neuve
 *  s appelle « Neuer Mitarbeiter » (neuerMitarbeiterMitSpur) ; si le monde en
 *  portait deja une du meme nom, viser le nom renommerait CELLE DU MONDE. Au
 *  bapteme on passe donc l INDEX de la ligne qu on vient de faire naitre. */
const maFeldSetzen = (page, zeileName, feld, wert, index = null) => page.evaluate(({ zeileName, feld, wert, index }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tbl = document.querySelector("table.tbl.stamm-mitarbeiter");
  if (!tbl) return { ok: false, grund: "la table des Mitarbeiter n est pas rendue" };
  const alle = [...tbl.querySelectorAll("tbody tr[data-ma]")];
  const tr = index === null || index === undefined
    ? alle.find((x) => nu(x.getAttribute("data-ma")) === nu(zeileName))
    : alle[index];
  if (!tr) return { ok: false, grund: index === null || index === undefined ? `aucune ligne « ${zeileName} »` : `aucune ligne n° ${index}` };
  const el = feld === "mail"
    ? tr.querySelector("input.inp.cell[type=email]")
    : [...tr.querySelectorAll("input.inp.cell")][0];
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque a la ligne` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return { ok: true, war: nu(tr.getAttribute("data-ma")) };
}, { zeileName, feld, wert, index });

/** Clique un bouton d une ligne de Mitarbeiter. `art` : "einladen" |
 *  "kontoReset" | "kontoDel" | "entfernen". */
const maKnopf = (page, zeileName, art) => page.evaluate(({ zeileName, art }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tbl = document.querySelector("table.tbl.stamm-mitarbeiter");
  if (!tbl) return { ok: false, grund: "la table des Mitarbeiter n est pas rendue" };
  const tr = [...tbl.querySelectorAll("tbody tr[data-ma]")].find((x) => nu(x.getAttribute("data-ma")) === nu(zeileName));
  if (!tr) return { ok: false, grund: `aucune ligne « ${zeileName} »` };
  const st = tr.querySelector("span.konto-st");
  let b = null;
  if (art === "einladen") b = tr.querySelector("button.btn-ghost.sm");
  else if (art === "kontoReset") b = st ? [...st.querySelectorAll("button.linkbtn")][0] : null;
  else if (art === "kontoDel") b = st ? [...st.querySelectorAll("button.linkbtn")].find((x) => x.classList.contains("del")) : null;
  else if (art === "entfernen") b = tr.querySelector("button.edp-del");
  if (!b) return { ok: false, grund: `le bouton « ${art} » n est pas offert sur la ligne « ${zeileName} »` };
  if (b.disabled) return { ok: false, grund: `le bouton « ${nu(b.innerText)} » est ferme (title: « ${b.getAttribute("title") || ""} »)` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: nu(b.innerText) };
}, { zeileName, art });

/** La fiche de Mitarbeiter QUE CETTE RECETTE FABRIQUE, posee si elle manque.
 *  Le nom porte le jour du lauf : aucune fiche du monde VT2609 ne s en
 *  approche, et un rejeu du meme jour retrouve exactement la sienne. */
async function maSichern(page, o, name, mail) {
  let lu = await maZeilenLesen(page);
  if (!lu.da) return { ok: false, grund: "la table des Mitarbeiter (table.tbl.stamm-mitarbeiter) n est pas rendue" };
  let meine = lu.zeilen.find((z) => z.name === name);
  if (!meine) {
    if (!lu.anlegenKnopf) return { ok: false, grund: "le bouton « + Mitarbeiter » n est pas rendu sur cet ecran" };
    // ------------------------------------------------------------
    //  LA LIGNE NEUVE SE RECONNAIT A SON NOM, JAMAIS A SA POSITION.
    //
    //  Ce qui etait ecrit ici : cliquer « + Mitarbeiter », verifier que la
    //  table a gagne UNE ligne, puis baptiser LA DERNIERE. Le garde etait un
    //  COMPTE, pas une identite. Or `add()` ecrit par
    //  `mitarbeiterSchreiben(frisch => ({...frisch, mitarbeiter:[...frisch
    //  .mitarbeiter, m]}))`, donc sur l etat FRAIS du serveur : si une autre
    //  voie (JOSAN_V10_VOIES=3) ou la fenetre de le propriétaire pose une fiche dans
    //  le meme intervalle, la table gagne bien exactement une ligne — mais la
    //  derniere n est pas la notre. La recette renommait alors un M01..M15 de
    //  la campagne, et `master-mitarbeiter-crud` enchainait en le SUPPRIMANT
    //  (taux horaire perdu, `sd.austritte` ecrit, documents archives, cases de
    //  plan futures videes ; la boite dit elle meme « unwiderruflich »).
    //
    //  On exige donc la ligne UNIQUE nommee « Neuer Mitarbeiter » — le nom
    //  litteral que `neuerMitarbeiterMitSpur()` pose, qui ne passe pas par
    //  tt(). Avant le clic : aucune, sinon on ne saurait plus laquelle est la
    //  notre et on ne cree RIEN. Apres le clic : exactement une.
    // ------------------------------------------------------------
    const vorNeue = lu.zeilen.filter((z) => z.name === NEUER_MA_NAME);
    if (vorNeue.length) {
      return { ok: false,
        grund: `la table porte deja ${vorNeue.length} fiche(s) nommee(s) « ${NEUER_MA_NAME} » AVANT que cette recette`
          + " n en pose une : elle ne pourrait plus distinguer la sienne, et baptiser la mauvaise renommerait un homme"
          + " de la campagne VT2609. RIEN N A ETE CREE. A nommer ou a retirer a la main dans Stammdaten." };
    }
    const vorher = lu.anzahl;
    const gelegt = await maAnlegen(page);
    if (!gelegt.ok) return { ok: false, grund: gelegt.grund };
    const neu = await warteBis(() => maZeilenLesen(page),
      (x) => x && x.da && x.anzahl > vorher && x.zeilen.some((z) => z.name === NEUER_MA_NAME),
      { sekunden: 25, pas: 700 });
    if (!neu.ok) {
      return { ok: false,
        grund: `« + Mitarbeiter » ne fait paraitre aucune ligne « ${NEUER_MA_NAME} » (${vorher} lignes avant,`
          + ` ${neu.letzte && neu.letzte.anzahl} apres)` };
    }
    const frisch = neu.letzte.zeilen.filter((z) => z.name === NEUER_MA_NAME);
    if (frisch.length !== 1) {
      return { ok: false,
        grund: `la table porte ${frisch.length} fiches « ${NEUER_MA_NAME} » apres le clic : une autre fenetre ecrit les`
          + " Stammdaten en meme temps. La recette refuse de baptiser une ligne dont elle n est pas sure qu elle est la"
          + " sienne — le nom qu elle poserait serait ensuite SUPPRIME. La fiche vide qu elle vient de creer reste dans"
          + " la table, a retirer a la main." };
    }
    const benannt = await maFeldSetzen(page, null, "name", name, frisch[0].i);
    if (!benannt.ok) return { ok: false, grund: `la fiche est posee mais son nom ne s ecrit pas : ${benannt.grund}` };
    if (benannt.war !== NEUER_MA_NAME) {
      return { ok: false,
        grund: `la ligne n° ${frisch[0].i} ne portait plus « ${NEUER_MA_NAME} » mais « ${benannt.war} » au moment de`
          + " l ecriture : la table a bouge entre la lecture et le clic. Le nom a peut-etre ete pose sur une fiche du"
          + " monde — A VERIFIER A LA MAIN dans Stammdaten avant de rejouer ce lot." };
    }
    const getauft = await warteBis(() => maZeilenLesen(page), (x) => x && x.da && x.zeilen.some((z) => z.name === name),
      { sekunden: 25, pas: 700 });
    if (!getauft.ok) return { ok: false, grund: `la fiche posee ne prend pas le nom « ${name} » (data-ma ne le porte pas)` };
    lu = getauft.letzte;
    meine = lu.zeilen.find((z) => z.name === name);
  }
  if (mail && meine && (meine.mail || "").toLowerCase() !== String(mail).toLowerCase()) {
    const gesetzt = await maFeldSetzen(page, name, "mail", mail);
    if (!gesetzt.ok) return { ok: false, grund: gesetzt.grund };
    const da = await warteBis(() => maZeilenLesen(page),
      (x) => x && x.da && (x.zeilen.find((z) => z.name === name) || {}).mail === mail, { sekunden: 25, pas: 700 });
    if (!da.ok) return { ok: false, grund: `l adresse « ${mail} » ne se pose pas sur la fiche « ${name} »` };
    lu = da.letzte;
    meine = lu.zeilen.find((z) => z.name === name);
  }
  return { ok: true, zeile: meine, tabelle: lu };
}

/** Retire une fiche FABRIQUEE PAR CETTE RECETTE (jamais une autre : le nom
 *  est verifie avant le clic) et relit que la ligne a disparu. */
async function maEntfernen(page, name) {
  const vor = await maZeilenLesen(page);
  if (!vor.da) return { ok: false, grund: "la table des Mitarbeiter n est pas rendue" };
  if (!vor.zeilen.some((z) => z.name === name)) return { ok: true, schonWeg: true, anzahl: vor.anzahl };
  const geklickt = await maKnopf(page, name, "entfernen");
  if (!geklickt.ok) return { ok: false, grund: geklickt.grund };
  // `erwartet: name` — la boite du retrait porte le nom de la fiche dans son
  // `.frage-t` (`frage({titel:"Mitarbeiter entfernen?", text:m.name, …})`).
  // Sans ce fragment, cette fonction confirmait la PREMIERE boite venue.
  const frage = await modalBestaetigen(page, { erwartet: name, sekunden: 12 });
  if (!frage.ok) return { ok: false, grund: frage.grund, frage: frage.gelesen };
  const weg = await warteBis(() => maZeilenLesen(page), (x) => x && x.da && !x.zeilen.some((z) => z.name === name),
    { sekunden: 30, pas: 800 });
  return { ok: weg.ok, frage: frage.gelesen, anzahlVorher: vor.anzahl, anzahlNachher: weg.letzte && weg.letzte.anzahl,
    grund: weg.ok ? null : `la fiche « ${name} » est toujours dans la table apres la confirmation` };
}

/** La matrice des Schreibrechte : une ligne par domaine. Les libelles de
 *  PROFIL sortent nus (`DROLE_LABEL`), donc lisibles ; ceux des DOMAINES
 *  passent par tt() et ne servent qu au rapport. */
const matrixLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "🔑");
  const tbl = sek ? sek.querySelector("table.tbl") : null;
  if (!tbl) return { da: false };
  const zeilen = [...tbl.querySelectorAll("tbody tr")].map((tr, i) => {
    const tds = [...tr.querySelectorAll("td")];
    return {
      i,
      bereich: nu(tds[0] ? tds[0].innerText : ""),
      rollen: [...(tds[1] ? tds[1].querySelectorAll("label.lbl") : [])].map((l) => {
        const c = l.querySelector("input[type=checkbox]");
        return { name: nu(l.innerText), an: !!(c && c.checked), gesperrt: !!(c && c.disabled) };
      }),
      standard: !!(tds[2] && tds[2].querySelector("button.linkbtn")),
    };
  });
  return { da: true, zeilen, titel: nu((sek.querySelector(".sec-t") || {}).innerText) };
});

const matrixKasten = (page, zeile, rollenName) => page.evaluate(({ zeile, rollenName }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "🔑");
  const tbl = sek ? sek.querySelector("table.tbl") : null;
  const tr = tbl ? [...tbl.querySelectorAll("tbody tr")][zeile] : null;
  if (!tr) return { ok: false, grund: `la matrice n a pas de ligne n° ${zeile}` };
  const l = [...tr.querySelectorAll("td")][1];
  const lab = l ? [...l.querySelectorAll("label.lbl")].find((x) => nu(x.innerText) === nu(rollenName)) : null;
  if (!lab) return { ok: false, grund: `le profil « ${rollenName} » n est pas offert sur cette ligne` };
  const c = lab.querySelector("input[type=checkbox]");
  if (!c) return { ok: false, grund: "la case a cocher manque au profil" };
  if (c.disabled) return { ok: false, grund: `la case « ${rollenName} » est fermee (unentziehbar) sur ce domaine` };
  const vorher = !!c.checked;
  lab.scrollIntoView({ block: "center", behavior: "instant" });
  c.click();
  return { ok: true, vorher };
}, { zeile, rollenName });

const matrixStandard = (page, zeile) => page.evaluate((zeile) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "🔑");
  const tbl = sek ? sek.querySelector("table.tbl") : null;
  const tr = tbl ? [...tbl.querySelectorAll("tbody tr")][zeile] : null;
  if (!tr) return { ok: false, grund: `la matrice n a pas de ligne n° ${zeile}` };
  const b = [...tr.querySelectorAll("td")][2];
  const k = b ? b.querySelector("button.linkbtn") : null;
  if (!k) return { ok: false, grund: "le bouton « Standard » n est pas rendu : aucune surcharge sur ce domaine" };
  k.scrollIntoView({ block: "center", behavior: "instant" });
  k.click();
  return { ok: true, text: nu(k.innerText) };
}, zeile);

/** Choisit la ligne et le profil sur lesquels la matrice se joue.
 *
 *  DEUX CHEMINS, PAS TROIS. On exige une ligne sans surcharge ET A LA
 *  SIGNATURE (exactement Administrator / Geschäftsführung / Teamleiter, les
 *  trois fermees) : c est `berichte_lesen`, un domaine qui ne commande ni le
 *  plan, ni la paie, ni un objet de la campagne. Le troisieme repli qui
 *  vivait ici — « la premiere ligne sans surcharge » — annulait tout cet
 *  argument : `berichte_lesen` deja surchargee, et il retombait sur l index 0,
 *  `plan`, c est-a-dire le droit d ecrire l EINSATZTABELLE accorde au premier
 *  profil libre venu, le temps de deux ecritures. Pendant ces secondes, une
 *  porte d une autre voie accepte ou refuse ce qu elle n aurait pas du, et le
 *  rapport ne le disait qu apres coup, dans `gewaehlt`.
 *
 *  LE PROFIL EST LUI AUSSI IMPOSE : `fahrgemeinschaft`, qui n a pas la vue
 *  « Berichte ». Pas de « premier profil libre » non plus. */
/** La ligne `berichte_lesen` telle que l ecran la rend, pour `lu` : son rang,
 *  son libelle, chaque profil coche ou ferme, et le bouton Standard. Elle est
 *  ecrite a CHAQUE verdict de la matrice, pour que le prochain refus se lise
 *  en un regard (le 25.09, `lu` ne gardait que `zeilen: 38`). */
export function berichteZeile(matrix) {
  const z = ((matrix && matrix.zeilen) || []).find((x) => MATRIX_LABELS.includes(x.bereich)) || null;
  if (!z) return { gefunden: false, zeilen: ((matrix && matrix.zeilen) || []).length, labels: MATRIX_LABELS };
  return { gefunden: true, i: z.i, bereich: z.bereich, standard: z.standard,
    an: z.rollen.filter((r) => r.an).map((r) => r.name),
    gesperrt: z.rollen.filter((r) => r.gesperrt).map((r) => r.name),
    frei: z.rollen.filter((r) => !r.an && !r.gesperrt).map((r) => r.name) };
}

export function matrixZielWaehlen(matrix) {
  const passt = (z) => !z.standard
    && z.rollen.filter((r) => r.an).length === MATRIX_SIGNATUR.length
    && MATRIX_SIGNATUR.every((n) => z.rollen.some((r) => r.an && r.gesperrt && r.name === n));
  const bevorzugteRolle = ROLLE_LABEL[MATRIX_ROLLE];
  const frei = (z) => z && z.rollen.some((r) => !r.an && !r.gesperrt && r.name === bevorzugteRolle);
  const nachLabel = matrix.zeilen.find((x) => MATRIX_LABELS.includes(x.bereich)) || null;
  let z = nachLabel && passt(nachLabel) && frei(nachLabel) ? nachLabel : null;
  let wie = z ? "libelle « Berichte lesen » + signature" : null;
  const bevorzugt = matrix.zeilen[MATRIX_ZEILE];
  if (!z && !nachLabel && bevorzugt && passt(bevorzugt) && frei(bevorzugt)) { z = bevorzugt; wie = "rang prefere + signature (aucun libelle connu)"; }
  if (!z) { z = matrix.zeilen.find((x) => passt(x) && frei(x)) || null; wie = z ? "premiere ligne a la signature" : null; }
  if (!z) {
    const ohne = matrix.zeilen.filter((x) => !x.standard).map((x) => x.bereich).slice(0, 6);
    const mit = matrix.zeilen.filter((x) => x.standard).map((x) => x.bereich);
    const b = berichteZeile(matrix);
    return { ok: false, berichte: b,
      grund: (b.gefunden ? `la ligne « ${b.bereich} » (rang ${b.i}) porte coches ${JSON.stringify(b.an)}, fermes ${JSON.stringify(b.gesperrt)}, Standard ${b.standard ? "present" : "absent"} ; ` : `aucune ligne de la matrice ne porte le libelle « Berichte lesen » (${b.zeilen} lignes lues) ; `)
        + `aucune ligne de la matrice ne porte la signature exigee (${MATRIX_SIGNATUR.join(" / ")}, les trois fermees,`
        + ` aucune surcharge, « ${bevorzugteRolle} » libre). La recette ne se rabat PAS sur « la premiere ligne sans`
        + " surcharge » : ce repli accordait le droit d ecrire l Einsatztabelle au hasard, le temps de deux ecritures."
        + ` Lignes deja surchargees : ${mit.length ? JSON.stringify(mit) : "aucune"}. Lignes sans surcharge (debut) :`
        + ` ${JSON.stringify(ohne)}. A rendre jouable en effacant la surcharge de « berichte_lesen » a la main, si elle`
        + " n appartient pas a la maison." };
  }
  return { ok: true, zeile: z, rolle: bevorzugteRolle, wie,
    vorherAn: z.rollen.filter((r) => r.an).map((r) => r.name) };
}

/** La section 📋 « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG ». */
const sperrregelLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "📋" && s.querySelector("input[type=radio][name=dokregel]"));
  if (!sek) return { da: false };
  return {
    da: true,
    titel: nu((sek.querySelector(".sec-t") || {}).innerText),
    sub: nu((sek.querySelector(".sec-sub") || {}).innerText),
    hinweis: nu((sek.querySelector(".hint") || {}).innerText),
    regeln: [...sek.querySelectorAll("label.lbl")].map((l, i) => ({
      i,
      label: nu((l.querySelector("b") || {}).innerText),
      erklaerung: nu((l.querySelector(".fns") || {}).innerText),
      an: !!(l.querySelector("input[type=radio]") || {}).checked,
    })),
  };
});

const sperrregelKlicken = (page, i) => page.evaluate((i) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "📋" && s.querySelector("input[type=radio][name=dokregel]"));
  const l = sek ? [...sek.querySelectorAll("label.lbl")][i] : null;
  const r = l ? l.querySelector("input[type=radio]") : null;
  if (!r) return { ok: false, grund: `la Sperrregel n a pas de choix n° ${i}` };
  l.scrollIntoView({ block: "center", behavior: "instant" });
  r.click();
  return { ok: true };
}, i);

// ============================================================
//  L ECRAN « SPEICHER »
// ============================================================
const speicherLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "💾");
  if (!sek) return { da: false, abschnitte: [...document.querySelectorAll("section.sec .sec-n")].map((x) => nu(x.innerText)) };
  const wartung = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "🧹");
  return {
    da: true,
    titel: nu((sek.querySelector(".sec-t") || {}).innerText),
    messKnopf: !!(sek.querySelector(".sec-act button.linkbtn")),
    messText: nu((sek.querySelector(".sec-act button.linkbtn") || {}).innerText),
    kacheln: [...sek.querySelectorAll(".kpis .kpi")].map((k) => ({
      wert: nu((k.querySelector(".kv") || {}).innerText),
      label: nu((k.querySelector(".kl") || {}).innerText),
      zusatz: nu((k.querySelector(".kic") || {}).innerText),
    })),
    ueberschriften: [...sek.querySelectorAll("h4")].map((h) => nu(h.innerText)),
    zeilen: [...sek.querySelectorAll(".drow")].map((d) => ({
      was: nu((d.querySelector(".b.w150") || {}).innerText),
      menge: nu((d.querySelector(".fns") || {}).innerText),
      knopf: nu((d.querySelector("button.linkbtn") || {}).innerText) || null,
    })),
    leer: nu((sek.querySelector(".empty") || {}).innerText),
    hinweis: nu((sek.querySelector(".hint") || {}).innerText),
    wartung: wartung ? {
      titel: nu((wartung.querySelector(".sec-t") || {}).innerText),
      knoepfe: [...wartung.querySelectorAll("button")].map((b) => nu(b.innerText)),
    } : null,
  };
});

const speicherMessen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "💾");
  const b = sek ? sek.querySelector(".sec-act button.linkbtn") : null;
  if (!b || b.disabled) return { ok: false, grund: "le bouton de mesure de la carte 💾 n est pas offert" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: nu(b.innerText) };
});

/** Ouvre la porte de liberation d une semaine de LN SANS LA FRANCHIR : le
 *  clic n ecrit rien, il pose une question. On la lit, puis on annule. */
const speicherZeileKnopf = (page, nth) => page.evaluate((nth) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => nu((s.querySelector(".sec-n") || {}).innerText) === "💾");
  const d = sek ? [...sek.querySelectorAll(".drow")].filter((x) => x.querySelector("button.linkbtn"))[nth] : null;
  const b = d ? d.querySelector("button.linkbtn") : null;
  if (!b) return { ok: false, grund: "aucune ligne de la carte 💾 ne porte de bouton de liberation" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, zeile: nu(d.innerText).slice(0, 120), text: nu(b.innerText) };
}, nth);

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui des pages du document, et c est
//  aussi l ordre dans lequel be-lauf les joue (tri par `pdf`).
// ============================================================
// ============================================================
//  23.09.2026 — LA LIBERATION ARMEE (JOSAN_BE_SPEICHER_FREIGEBEN=1), POUR
//  LA SEQUENCE DE FIN, SUR LE STAGING SEULEMENT.
//
//  « Le binaire serait perdu pour de bon » etait vrai SANS photo. Le binaire
//  vit sous `file:<id>` dans le magasin ; `sammleBackup` l emporte pour
//  chaque id de `state:fileindex` ; la liberation ne fait que
//  `sSet("file:"+id, null)` et marque `freigegeben` dans `state:ln`
//  (App.jsx, `freigebenWoche`) ; la restauration de la photo A reecrit les
//  deux. La branche ne part donc QUE si la photo A est la (empreinte,
//  fraicheur, sequence couverte) ET porte, pour la semaine choisie, TOUS ses
//  binaires, avec le meme nombre de fichiers qu a l ecran. La semaine n est
//  pas choisie au rang : c est la premiere qui remplit ces conditions.
//
//  Deux boites se suivent quand la semaine porte des LN non « geprüft » :
//  « Nicht geprüfte LN freigeben? » (sans mot), puis « LN-Dateien endgültig
//  löschen? » (mot LÖSCHEN, lu dans le placeholder ; si l ecran ajoute un
//  jour un motif obligatoire, la marque de la recette y est posee — le
//  champ du mot porte `autocapitalize="characters"`, celui du motif non).
//  Les AU et les fiches de paie suivent, chacune seulement si SA ligne a un
//  bouton et si la photo A porte tous leurs binaires. La preuve est relue
//  APRES RECHARGEMENT : la ligne de la semaine a disparu, les tuiles ont
//  baisse d exactement ce qui a ete libere.
// ============================================================
const SCHARF_SPEICHER = process.env.JOSAN_BE_SPEICHER_FREIGEBEN === "1";
const SPEICHER_MARKE = "BE2609 · BE-master-3 · master-speicher-freigeben · Sequenz-Ende · Nachweis der Funktion";
const erstZahl = (t) => { const m = /(\d+)/.exec(String(t || "")); return m ? Number(m[1]) : null; };
// 01.10.2026 (clause 310, PLAN-42 fiche 40) : la ligne d une semaine porte la
// CLEF de semaine du plan telle quelle (SpeicherView, App.jsx : `<span
// className="b w150">{tag}</span>`, tag = `k.split("|")[0]` de state:ln), soit
// « 05.10-11.10.26 » ; c est aussi la clef de `lnWochen` dans la photo A
// (_master-gemeinsam.mjs). Le filtre n acceptait que AAAA-MM-JJ : aucune ligne
// n etait reconnue (`wochen: []` le 26.09), la semaine tombait sous « weitere ».
// Les deux formes sont admises ; les lignes « WEITERE DATEIEN » portent des mots.
const istWoche = (z) => /^(\d{4}-\d{2}-\d{2}|\d{2}\.\d{2}-\d{2}\.\d{2}\.\d{2})$/.test(String((z && z.was) || ""));

/** Ouvre la porte d une ligne (par son rang parmi les lignes a bouton),
 *  confirme ses boites, et attend que la ligne ait change. */
async function speicherZeileFreigeben(page, nth, { erwartet, box1Max = null }) {
  const geklickt = await speicherZeileKnopf(page, nth);
  if (!geklickt.ok) return { ok: false, blockiert: true, grund: geklickt.grund };
  let box = await modalAbwarten(page, 15);
  if (!box) return { ok: false, grund: `« ${geklickt.text} » n ouvre aucune question : un binaire partirait sans confirmation`, geklickt };
  let vorab = null;
  if (!box.wortVerlangt && box1Max != null) {
    // « Nicht geprüfte LN freigeben? » : son texte porte le nombre de LN non
    // verifies, qui ne peut depasser celui de la semaine.
    const n = erstZahl(box.text);
    if (!(n >= 1 && n <= box1Max)) {
      const ab = await modalAbbrechen(page);
      return { ok: false, blockiert: true, geklickt, gelesen: box,
        grund: `la premiere boite ne nomme pas un nombre de LN non verifies compris entre 1 et ${box1Max} (« ${box.titel} / ${box.text} ») : elle n est pas reconnue, rien n est confirme${ab.ok ? "" : " — et elle n a PAS pu etre fermee : A FERMER A LA MAIN"}` };
    }
    vorab = await modalBestaetigen(page, { erwartet: String(n), freitext: SPEICHER_MARKE, sekunden: 12 });
    if (!vorab.ok) return { ok: false, blockiert: true, geklickt, vorab, grund: vorab.grund };
    box = await modalAbwarten(page, 15);
    if (!box) return { ok: false, geklickt, vorab, grund: "apres « Trotzdem freigeben », aucune boite ne demande le mot : la liberation partirait sans mot exige" };
  }
  if (!box.wortVerlangt) {
    const ab = await modalAbbrechen(page);
    return { ok: false, geklickt, gelesen: box, abgebrochen: ab.ok,
      grund: `la boite de liberation n exige aucun mot (« ${box.titel} ») alors que la fiche dit « puis mot LÖSCHEN »` };
  }
  const bestaetigt = await modalBestaetigen(page, { erwartet, freitext: SPEICHER_MARKE, sekunden: 12 });
  if (!bestaetigt.ok) return { ok: false, geklickt, vorab, grund: bestaetigt.grund, bestaetigt };
  return { ok: true, geklickt, vorab: vorab ? { box: vorab.gelesen, zustand: vorab.zustand } : null,
    box: { titel: bestaetigt.gelesen.titel, text: bestaetigt.gelesen.text, details: bestaetigt.gelesen.details, wortVerlangt: bestaetigt.gelesen.wortVerlangt },
    wortTor: bestaetigt.zustand };
}

async function speicherFreigebenScharf(page, o, { vorher, nachher }) {
  const wache = stagingWache(page);
  if (!wache.ok) return { statut: "BLOCKED", lu: { wache }, grund: wache.grund };
  const photo = photoAusStand({ fuerZerstoerung: true });
  if (!photo.ok) return { statut: "BLOCKED", lu: { photo, stand_datei: STAND_DATEI }, grund: `la liberation ne part pas sans filet : ${photo.grund}` };
  const lnA = photo.stand.lnWochen || {};
  const mitKnopf = nachher.zeilen.filter((z) => z.knopf);
  const wochen = mitKnopf.filter(istWoche).map((z) => ({ woche: z.was, am_schirm: erstZahl(z.menge), in_a: lnA[z.was] || null }));
  const ziel = wochen.find((w) => w.in_a && w.in_a.dateien > 0 && w.in_a.mitBlob === w.in_a.dateien && w.am_schirm === w.in_a.dateien);
  if (!ziel) {
    return { statut: "BLOCKED", lu: { wochen, stand_datei: STAND_DATEI },
      grund: "aucune semaine de LN dont la photo A porte TOUS les binaires et le meme nombre de fichiers qu a l ecran : la liberer effacerait une piece que la restauration ne rendrait pas. Rien n a ete libere" };
  }
  // Les deux lignes « WEITERE DATEIEN » (vollzugriff), dans l ordre du DOM :
  // AU-Bescheinigungen, puis Lohnabrechnungen (App.jsx, SpeicherView). La
  // troisieme, Qualis, n a pas de bouton.
  const weitere = nachher.zeilen.filter((z) => !istWoche(z));
  const plan = (zeile, inA, name) => {
    if (!zeile || !zeile.knopf) return { name, gespielt: false, grund: "aucun fichier a liberer (pas de bouton)" };
    const n = erstZahl(zeile.menge);
    if (!(inA && inA.dateien === n && inA.mitBlob === inA.dateien)) {
      return { name, gespielt: false, am_schirm: n, in_a: inA, grund: "la photo A ne porte pas tous ces binaires (ou pas le meme nombre) : non libere" };
    }
    return { name, gespielt: null, am_schirm: n, in_a: inA };
  };
  const au = plan(weitere[0], photo.stand.au, "AU-Bescheinigungen");
  const lohn = plan(weitere[1], photo.stand.lohn, "Lohnabrechnungen");
  const kachel = (l, i) => erstZahl(((l && l.kacheln) || [])[i] && l.kacheln[i].wert);
  const kachelnVorher = { ln: kachel(nachher, 1), au: kachel(nachher, 2), lohn: kachel(nachher, 3) };

  // ① la semaine
  const nthWoche = mitKnopf.findIndex((z) => z.was === ziel.woche);
  const woche = await speicherZeileFreigeben(page, nthWoche, { erwartet: ziel.woche, box1Max: ziel.in_a.dateien });
  if (!woche.ok) return { statut: woche.blockiert ? "BLOCKED" : "FAIL", lu: { ziel, woche }, grund: woche.grund };
  const weg = await warteBis(() => speicherLesen(page), (x) => x && x.da && !x.zeilen.some((z) => z.was === ziel.woche), { sekunden: 60, pas: 1000 });
  if (!weg.ok) return { statut: "FAIL", lu: { ziel, woche }, grund: `la semaine ${ziel.woche} est toujours listee 60 s apres la confirmation : les binaires ne sont pas partis` };

  // ② les AU, puis ③ les fiches de paie, chacune a son rang du moment.
  for (const p of [au, lohn]) {
    if (p.gespielt === false) continue;
    const jetzt = await speicherLesen(page);
    const knoepfe = jetzt.zeilen.filter((z) => z.knopf);
    const zeileJetzt = jetzt.zeilen.filter((z) => !istWoche(z))[p === au ? 0 : 1];
    const nth = zeileJetzt ? knoepfe.findIndex((z) => z === zeileJetzt || (z.was === zeileJetzt.was && z.menge === zeileJetzt.menge)) : -1;
    if (nth < 0) { p.gespielt = false; p.grund = "la ligne n a plus de bouton au moment du geste"; continue; }
    const r = await speicherZeileFreigeben(page, nth, { erwartet: String(p.am_schirm) });
    p.gespielt = r.ok; p.geste = r;
    if (!r.ok) return { statut: r.blockiert ? "BLOCKED" : "FAIL", lu: { ziel, woche, au, lohn }, grund: `${p.name} : ${r.grund}` };
  }

  // LA PREUVE : apres rechargement, la maison le redit.
  const wieder = await neuLaden(page, o, SCHIRM.speicher);
  if (!wieder.ok) return { statut: "BLOCKED", lu: { ziel, woche, au, lohn, schreibungen: wieder.schreibungen }, grund: `relecture apres rechargement impossible : ${wieder.grund}` };
  const gm = await speicherMessen(page);
  const kach = gm.ok ? await warteBis(() => speicherLesen(page), (x) => x && x.da && x.kacheln.length > 0, { sekunden: 90, pas: 1500 }) : { ok: false };
  const nach = kach.letzte || null;
  const kachelnNachher = { ln: kachel(nach, 1), au: kachel(nach, 2), lohn: kachel(nach, 3) };
  const lu = {
    armee: "JOSAN_BE_SPEICHER_FREIGEBEN=1", photo_a: { datei: photo.datei, sha256: photo.sha },
    woche: { ...ziel, geste: woche }, au, lohn, kachelnVorher, kachelnNachher,
    zurueck_durch: "master-backup-restaurer (photo A) : `file:<id>` et `state:ln` / `state:antraege` / `state:lohn` sont dans la photo",
    schreibungen: wieder.schreibungen,
  };
  if (!kach.ok || !nach) return { statut: "BLOCKED", lu, grund: "apres rechargement, « Größen messen » ne rend plus ses tuiles : la relecture ne se fait pas" };
  if (nach.zeilen.some((z) => z.was === ziel.woche)) return { statut: "FAIL", lu, grund: `apres rechargement, la semaine ${ziel.woche} est de nouveau listee : la liberation n a pas ete gardee par le serveur` };
  if (kachelnNachher.ln !== kachelnVorher.ln - ziel.in_a.dateien) {
    return { statut: "FAIL", lu, grund: `la tuile LN-Dateien passe de ${kachelnVorher.ln} a ${kachelnNachher.ln} ; ${ziel.in_a.dateien} fichier(s) ont ete liberes, elle devait valoir ${kachelnVorher.ln - ziel.in_a.dateien}` };
  }
  if (au.gespielt && kachelnNachher.au !== 0) return { statut: "FAIL", lu, grund: `les AU ont ete liberes et la tuile AU-Dateien dit encore ${kachelnNachher.au}` };
  if (lohn.gespielt && kachelnNachher.lohn !== 0) return { statut: "FAIL", lu, grund: `les fiches de paie ont ete liberees et la tuile Lohn-Dateien dit encore ${kachelnNachher.lohn}` };
  standSchreiben({ speicher: { woche: ziel.woche, dateien: ziel.in_a.dateien, au: au.gespielt ? au.am_schirm : 0, lohn: lohn.gespielt ? lohn.am_schirm : 0 } });
  standSchritt({ anker: "master-speicher-freigeben", woche: ziel.woche });
  return { statut: "PASS", lu };
}

export const GESTE = {

  // ----------------------------------------------------------
  //  S186 · Mein Konto › Team & Rollen › ✎ Rollen.
  //
  //  Fiche : cases a cocher, un profil par colonne, porte `admin-accounts
  //  setDroles`, trace `rollen_geaendert` avec la liste COMPLETE avant et
  //  apres, et une cloche `recht_entzogen` par domaine d ecriture REELLEMENT
  //  perdu — un droit AJOUTE ne sonne jamais.
  //
  //  LA CIBLE EST L ACCES QUE CE LOT FABRIQUE, ET C EST UNE CORRECTION.
  //  Cette fonction visait la ligne « (du) », au nom de la fidelite a la
  //  fiche (tout son « Avant » parle du garde-fou anti-lock-out, qui ne vit
  //  que sur SA PROPRE ligne). Le prix etait un objet TROUVE dans le monde,
  //  et pire : pendant toute la fenetre entre l ajout et le retrait, le
  //  compte du couloir portait DEUX droles. `if(droleList.length>1 && !(rem
  //  && droleList.includes(rem))) setScreen("profilwahl")` — et `rem` vit
  //  dans `sessionStorage`, donc il est ABSENT de toute session neuve et de
  //  tout onglet neuf. Avec JOSAN_V10_VOIES=3 sur le meme compte, n importe
  //  quelle voie qui ouvre son navigateur pendant cette fenetre tombait sur
  //  l ecran de choix du profil : plus de `.side-nav`, tout son lot en rouge.
  //  Et un lauf coupe entre les deux ecritures laissait le compte
  //  multi-profils pour le reste de la campagne.
  //
  //  Le bouton « ✎ Rollen » est rendu sur CHAQUE ligne de la table, pas
  //  seulement sur la sienne : le geste se joue donc sur
  //  `be-master3-zugang-<tag>`, que la recette invite et que personne
  //  n ouvre. Le profil ajoute y est relu, puis RETIRE, et la liste finale
  //  doit redevenir exactement celle du depart.
  //
  //  LE GARDE-FOU N EST PAS MESURE, ET `lu` LE DIT. `saveRollen` ne
  //  l applique que sous `mine(rollenEdit)` : il est inatteignable depuis une
  //  autre ligne, et le provoquer sur la sienne mettrait en jeu le profil
  //  maitre du couloir pour toute la campagne. Une clause non jouee se nomme,
  //  elle ne se fait pas passer pour jouee.
  //
  //  LA PREUVE N EST PAS LA CASE COCHEE. `saveRollen` appelle `loadKonten()`
  //  apres l ecriture : les pastilles `span.wchip` de la ligne viennent donc
  //  de la porte `admin-accounts list`, pas de l etat local de l editeur. On
  //  relit la LIGNE, jamais la case qu on vient de cliquer.
  // ----------------------------------------------------------
  "master-rollen-editer": async (page, o, g) => {
    const vorlauf = await verlaufZaehlen(page, o, "rollen_geaendert");
    const auf = await zumSchirm(page, o, SCHIRM.konto);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const rein = await keineModaleOffen(page);
    if (!rein.ok) return { statut: "BLOCKED", lu: rein.gelesen, grund: rein.grund };
    await toastsHorchen(page);
    await toastsHolen(page);
    const zugang = await eigenerZugangSichern(page, o, g);
    if (!zugang.ok) return { statut: "BLOCKED", grund: zugang.grund, lu: { toasts: zugang.toasts || null } };
    if (zugang.zeile.ich || zugang.zeile.mail !== ZUGANG_MAIL(g)) {
      return { statut: "BLOCKED", lu: zugang.zeile,
        grund: "la ligne visee n est pas celle que la recette a fabriquee : on ne change pas les profils d un acces"
          + " trouve. Un compte qui porte soudain deux droles ouvre sur `profilwahl` a la prochaine session neuve,"
          + " et le lot qui s en sert part en rouge." };
    }
    const meine = zugang.zeile;
    if (!meine.rollenKnopf) {
      return { statut: "BLOCKED", lu: meine, grund: "la ligne de l acces fabrique par cette recette ne porte pas le bouton « ✎ Rollen »" };
    }
    const vorherRollen = [...meine.rollen];

    // 1) ouvrir l editeur et choisir un profil ABSENT de ce compte.
    const geoeffnet = await kontoKnopf(page, meine.mail, "rollen");
    if (!geoeffnet.ok) return { statut: "BLOCKED", lu: meine, grund: geoeffnet.grund };
    const ed = await warteBis(() => kontenLesen(page), (x) => x && x.da && x.editor.offen, { sekunden: 15, pas: 500 });
    if (!ed.ok) return { statut: "FAIL", lu: { meine }, grund: "« ✎ Rollen » n ouvre pas l editeur (`div.kf-item` avec ses cases)" };
    // L EDITEUR NOMME SON COMPTE (`🎭 Rollen / Profile — <email>`). On le
    // verifie avant de cocher : cocher dans l editeur d une AUTRE ligne
    // changerait les profils d un acces de la campagne.
    if (String(ed.letzte.editor.titel || "").toLowerCase().indexOf(zugang.mail) < 0) {
      return { statut: "FAIL", lu: { titel: ed.letzte.editor.titel, erwartet: zugang.mail },
        grund: `l editeur de roles ouvert ne nomme pas « ${zugang.mail} » mais « ${ed.letzte.editor.titel} » :`
          + " la recette n y touche pas, une case cochee ici changerait les profils d un autre acces" };
    }
    const kaesten = ed.letzte.editor.kaesten;
    let ziel = null;
    for (const key of ZUSATZ_ROLLEN) {
      const k = kaesten.find((x) => !x.an && x.text.indexOf(ROLLE_IC[key]) === 0);
      if (k) { ziel = { key, ...k }; break; }
    }
    if (!ziel) {
      return { statut: "BLOCKED", lu: { kaesten, vorherRollen },
        grund: `aucun des profils que cette recette accepte d ajouter (${ZUSATZ_ROLLEN.join(", ")}) n est libre sur`
          + " l acces qu elle a fabrique : ils y sont deja tous coches. Ajouter un autre profil sortirait de ce que la"
          + " recette s autorise, et en RETIRER un ne jouerait pas le meme geste." };
    }

    // 2) cocher, enregistrer, et RELIRE LA LIGNE (qui vient du serveur).
    const gehakt = await rollenKasten(page, ziel.i);
    if (!gehakt.ok) return { statut: "FAIL", lu: { ziel }, grund: gehakt.grund };
    if (!(await rollenSpeichern(page))) {
      return { statut: "FAIL", lu: { ziel }, grund: "le bouton « Speichern » de l editeur de roles n est pas cliquable" };
    }
    const dazu = await warteBis(() => kontenLesen(page),
      (x) => x && x.da && !x.editor.offen && (x.zeilen.find((z) => z.mail === meine.mail) || { rollen: [] })
        .rollen.some((r) => r.indexOf(ROLLE_IC[ziel.key]) === 0), { sekunden: 40, pas: 1200 });
    const toastsDazu = await toastsHolen(page);
    if (!dazu.ok) {
      return { statut: "FAIL", lu: { ziel: ziel.text, vorherRollen, nachher: dazu.letzte, toasts: toastsDazu.map((t) => t.text).slice(0, 3) },
        grund: `le profil « ${ziel.text} » ne parait pas dans les pastilles de la ligne apres « Speichern » : la porte`
          + " `setDroles` n a rien rendu de neuf a `loadKonten()`" };
    }
    const mitRolle = dazu.letzte.zeilen.find((z) => z.mail === meine.mail);

    // 3) RETIRER ce qu on vient d ajouter, et exiger la liste EXACTE du depart.
    const wieder = await kontoKnopf(page, meine.mail, "rollen");
    if (!wieder.ok) {
      return { statut: "FAIL", lu: { vorherRollen, mitRolle: mitRolle.rollen },
        grund: `le profil « ${ziel.text} » a ete ajoute et l editeur ne se rouvre pas pour le retirer : ${wieder.grund}` };
    }
    const ed2 = await warteBis(() => kontenLesen(page), (x) => x && x.da && x.editor.offen, { sekunden: 15, pas: 500 });
    if (!ed2.ok) {
      return { statut: "FAIL", lu: { vorherRollen, mitRolle: mitRolle.rollen },
        grund: "l editeur ne se rouvre pas : le profil ajoute par cette recette reste sur le compte" };
    }
    const zurueckKasten = ed2.letzte.editor.kaesten.find((x) => x.an && x.text.indexOf(ROLLE_IC[ziel.key]) === 0);
    if (!zurueckKasten) {
      return { statut: "FAIL", lu: { vorherRollen, mitRolle: mitRolle.rollen, kaesten: ed2.letzte.editor.kaesten },
        grund: "la case du profil ajoute n est plus cochee dans l editeur : impossible de le retirer proprement" };
    }
    const entHakt = await rollenKasten(page, zurueckKasten.i);
    if (!entHakt.ok) return { statut: "FAIL", lu: { vorherRollen }, grund: entHakt.grund };
    if (!(await rollenSpeichern(page))) {
      return { statut: "FAIL", lu: { vorherRollen }, grund: "« Speichern » n est pas cliquable pour le retour a la liste d origine" };
    }
    const zurueck = await warteBis(() => kontenLesen(page),
      (x) => {
        if (!x || !x.da || x.editor.offen) return false;
        const z = x.zeilen.find((y) => y.mail === meine.mail);
        return !!z && JSON.stringify(z.rollen) === JSON.stringify(vorherRollen);
      }, { sekunden: 40, pas: 1200 });
    const toastsZurueck = await toastsHolen(page);
    if (!zurueck.ok) {
      return { statut: "FAIL",
        lu: { vorherRollen, mitRolle: mitRolle.rollen, jetzt: zurueck.letzte, toasts: toastsZurueck.map((t) => t.text).slice(0, 3) },
        grund: `le compte ne retrouve pas sa liste de profils d origine (${vorherRollen.join(" / ")}) : cette recette a`
          + " ajoute un profil et n a pas pu le retirer. A REPARER A LA MAIN par « ✎ Rollen » sur cette ligne." };
    }

    // LA TRACE EST UNE ETAPE DE LA FICHE, DONC UNE CONDITION DU VERDICT. Deux
    // ecritures (l ajout puis le retrait) doivent laisser deux lignes.
    const nachlauf = await verlaufZaehlen(page, o, "rollen_geaendert");
    const spur = zuwachsUrteil(vorlauf, nachlauf, 2);
    if (spur.ok === false) {
      return { statut: "FAIL",
        lu: { konto: zugang.mail, vorher: vorherRollen, dazu: ziel.text, mit: mitRolle.rollen, verlauf: spur },
        grund: `${spur.grund} — la clause « Trace Verlauf rollen_geaendert, vorher/nachher = liste complete » de la fiche`
          + " S186 n est pas tenue. Le geste, lui, a bien eu lieu et a bien ete defait." };
    }
    return { statut: "PASS",
      lu: {
        konto: zugang.mail, warNeu: zugang.neu,
        garde: "NON MESURE, ET C EST VOULU : le garde-fou anti-lock-out (« Du musst Administrator oder"
          + " Geschäftsführung behalten ») ne vit que sous `mine(rollenEdit)`, donc sur la seule ligne du compte"
          + " courant. Le provoquer demanderait d enregistrer sur le profil maitre du couloir une selection sans"
          + " Administrator ni Geschäftsführung : si les deux gardes tombaient, la campagne perdrait son acces.",
        vorher: vorherRollen, dazu: ziel.text, mit: mitRolle.rollen, zurueck: vorherRollen,
        verlauf: { code: "rollen_geaendert", ...spur, zeilen: (nachlauf.zeilen || []).slice(0, 3) },
        glocken: "NON MESUREES : la cloche `recht_entzogen` du retrait part a `konto:<id>` de l acces fabrique par"
          + " cette recette, une boite qu aucun ecran du Master n ouvre. Cet acces est supprime par"
          + " `master-compte-supprimer`, donc rien ne reste dans le monde.",
        hinweis: "deux ecritures, l ajout puis le retrait, sur l acces `be-master3-zugang-<tag>` que cette recette a"
          + " invite : sa liste de profils finit exactement comme elle a ete trouvee. LE COMPTE DU MASTER N EST PAS"
          + " TOUCHE — un compte qui porte deux droles ouvre sur `profilwahl` a la prochaine session neuve, et les"
          + " trois voies du bloc BE partagent ce compte.",
      } };
  },

  // ----------------------------------------------------------
  //  S187 · Mein Konto › Team & Rollen › Passwort zurücksetzen.
  //
  //  Fiche : question « Passwort zurücksetzen? » (gefahr), mot de passe
  //  temporaire "J"+random+2 chiffres pose par la porte `resetPassword`,
  //  trace `passwort_zurueckgesetzt` SANS le mot de passe, et une boite qui
  //  montre le secret en lecture seule et ne se ferme ni par Echap ni par un
  //  clic a cote.
  //
  //  LA CIBLE NE PEUT ETRE QUE L ACCES QUE CETTE RECETTE A INVITE. Le geste
  //  coupe A LA SECONDE MEME l ancien mot de passe : sur un acces de la
  //  campagne, le lot qui le joue ne pourrait plus se reconnecter ; sur le
  //  compte courant, c est ce lauf-ci qui perdrait sa porte au premier jeton
  //  expire. Sans acces fabrique, l ancre rend BLOCKED en le nommant.
  //
  //  LE SECRET NE SORT PAS D ICI. Sa valeur sert a UNE seule verification et
  //  n entre ni dans `lu`, ni dans le rapport, ni dans le registre (REZEPTE
  //  §4.3).
  //
  //  ET CETTE VERIFICATION NE PROUVE QUE LE RENDU, CE QUI EST MAINTENANT DIT.
  //  Ce qui etait ecrit ici cherchait le mot de passe dans `ganz`, c est-a-dire
  //  dans `innerText` des huit premieres `.vlf-e`, TRONQUE A 240 SIGNES. Or
  //  `VerlaufView` ne rend JAMAIS `e.details` : elle rend l heure, le domaine,
  //  l acte, l acteur, vorher/nachher, le motif et le Bezug. Le secret ne
  //  POUVAIT donc pas s y trouver, quoi qu ait ecrit `logEreignis` : c etait un
  //  controle vrai par construction, presente comme la preuve de la promesse
  //  « on trace le geste, pas le secret ». On balaie desormais TOUT le texte de
  //  l ecran du Verlauf, sans troncature — c est une vraie mesure, mais du
  //  RENDU seul — et `lu` dit en toutes lettres que la donnee STOCKEE n est pas
  //  jugee ici : la lire demanderait l export CSV ou la ligne depliee.
  // ----------------------------------------------------------
  "master-passwort-reset": async (page, o, g) => {
    const vorlauf = await verlaufZaehlen(page, o, "passwort_zurueckgesetzt");
    const rein = await keineModaleOffen(page);
    if (!rein.ok) return { statut: "BLOCKED", lu: rein.gelesen, grund: rein.grund };
    const zugang = await eigenerZugangSichern(page, o, g);
    if (!zugang.ok) return { statut: "BLOCKED", grund: zugang.grund, lu: { toasts: zugang.toasts || null } };
    if (zugang.zeile.ich || zugang.zeile.mail !== ZUGANG_MAIL(g)) {
      return { statut: "BLOCKED", lu: zugang.zeile,
        grund: "la ligne visee n est pas celle que la recette a fabriquee : on n arme pas ce geste sur un acces trouve" };
    }
    await toastsHorchen(page);
    await toastsHolen(page);
    const statusVorher = zugang.zeile.zeichen;

    const geklickt = await kontoKnopf(page, zugang.mail, "reset");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: zugang.zeile, grund: geklickt.grund };

    // 1) la question. Elle NOMME le compte : c est la preuve qu on tient bien
    //    notre propre acces avant d ecrire quoi que ce soit.
    const frage = await modalAbwarten(page, 12);
    if (!frage) return { statut: "FAIL", grund: "« Reset » n ouvre aucune question : rien ne protege un geste qui coupe un acces" };
    if (frage.text.toLowerCase().indexOf(zugang.mail) < 0) {
      await modalAbbrechen(page);
      return { statut: "FAIL", lu: { frage, erwartet: zugang.mail },
        grund: `la question ne nomme pas le compte vise (« ${frage.text} ») : la recette annule plutot que d ecrire a l aveugle` };
    }
    const bestaetigt = await page.evaluate(() => {
      const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
      if (!b || b.disabled) return false;
      b.click(); return true;
    });
    if (!bestaetigt) return { statut: "FAIL", lu: { frage }, grund: "le bouton de confirmation de la question n est pas cliquable" };

    // 2) la boite du secret. Elle arrive APRES l ecriture cote serveur.
    const secBox = await warteBis(() => modalLesen(page), (x) => !!(x && x.geheimnis && x.geheimnis.da),
      { sekunden: 40, pas: 700 });
    if (!secBox.ok) {
      const toasts = await toastsHolen(page);
      return { statut: "FAIL", lu: { frage, letzte: secBox.letzte, toasts: toasts.map((t) => t.text).slice(0, 3) },
        grund: "aucune boite « Neues Passwort » ne s ouvre apres la confirmation : la porte `resetPassword` a refuse ou n a rien rendu" };
    }
    const box = secBox.letzte;
    // Le secret est SCELLE dans la page (voir `geheimnisVersiegeln`) : Node ne
    // le lit pas, ne le tape pas, ne l ecrit pas (REZEPTE §1.3).
    const siegel = await geheimnisVersiegeln(page).catch(() => ({ da: false }));
    if (!siegel.da) {
      return { statut: "FAIL", lu: { box }, grund: "la boite du secret est la, mais son champ est vide : aucun mot de passe temporaire n a ete pose" };
    }
    // Toute sortie a partir d ici retire le sceau de la page.
    const ende = async (r) => { await geheimnisVergessen(page); return r; };
    // Le bord de la fiche : ni Echap, ni le clic a cote ne referment cette boite.
    await page.keyboard.press("Escape").catch(() => null);
    await warten(600);
    const nachEscape = await modalLesen(page);
    const escapeHaelt = !!(nachEscape && nachEscape.geheimnis && nachEscape.geheimnis.da);
    if (!escapeHaelt) {
      return ende({ statut: "FAIL", lu: { box, escapeHaelt, nachEscape },
        grund: "LA BOITE DU SECRET S EST FERMEE SUR ECHAP. Le mot de passe temporaire est deja pose cote serveur quand"
          + " elle s ouvre : s il disparait d un geste, personne ne peut plus le retrouver et la personne reste dehors."
          + " La fiche et Bestaetigen.jsx (l.52-62) promettent l inverse. Le compte vise est celui que cette recette a"
          + " invite : aucun acces du monde n est concerne." });
    }

    // `erwartet` : la boite du secret porte l adresse du compte dans son
    // `.frage-t` (`frage({titel:"Neues Passwort", text:acc.email, …})`).
    const notiert = await modalBestaetigen(page, { erwartet: zugang.mail, sekunden: 10 });
    if (!notiert.ok) return ende({ statut: "FAIL", lu: { box, escapeHaelt }, grund: notiert.grund });

    // 3) la preuve durable : une ligne DE PLUS au journal, et le mot de passe
    //    absent de ce que le journal MONTRE.
    const nachlauf = await verlaufZaehlen(page, o, "passwort_zurueckgesetzt");
    if (!nachlauf.ok) return ende({ statut: "FAIL", lu: { box, escapeHaelt }, grund: nachlauf.grund });
    const spur = zuwachsUrteil(vorlauf, nachlauf, 1);
    if (spur.ok === null) {
      return ende({ statut: "FAIL", lu: { box, escapeHaelt, verlauf: spur },
        grund: "le journal ne se lit ni avant ni apres de facon exploitable : impossible de dire si la trace est neuve."
          + " Ni l ecart des compteurs (archive depliee) ni les lignes de tete n ont pu servir." });
    }
    if (spur.ok === false) {
      return ende({ statut: "FAIL", lu: { box, escapeHaelt, verlauf: spur },
        grund: `${spur.grund} : l acte de securite le plus lourd de l app ne laisse pas de trace` });
    }
    // LE SECRET DANS LE RENDU. On balaie tout le texte de l ecran du Verlauf,
    // pas huit lignes tronquees a 240 signes. La comparaison se fait DANS la
    // page, contre le sceau : l `evaluate` rend un booleen (ou null si le sceau
    // a ete perdu), jamais le mot — et Node ne l a jamais tenu.
    const imSchirm = await geheimnisImSchirm(page).catch(() => null);
    const siegelWeg = await geheimnisVergessen(page);
    if (imSchirm === true) {
      return { statut: "FAIL", lu: { box, escapeHaelt, verlauf: spur },
        grund: "LE MOT DE PASSE TEMPORAIRE EST LISIBLE SUR L ECRAN DU VERLAUF : la fiche promet le contraire"
          + " (« on trace le geste, pas le secret »). Sa valeur n est pas recopiee ici." };
    }

    // 4) une mesure de plus, qui n est pas le verdict : `resetPassword` pose
    //    `email_confirm:true`, donc un acces encore « ⏳ Eingeladen » passe a
    //    « ✓ Aktiv ». Il ne bouge pas si le compte etait deja confirme.
    const zurueck = await zumSchirm(page, o, SCHIRM.konto);
    let statusNachher = null;
    if (zurueck.ok) {
      const jetzt = await warteBis(() => kontenLesen(page), (x) => x && x.da && x.zeilen.some((z) => z.mail === zugang.mail),
        { sekunden: 30, pas: 900 });
      if (jetzt.ok) statusNachher = (jetzt.letzte.zeilen.find((z) => z.mail === zugang.mail) || {}).zeichen;
    }

    return { statut: "PASS",
      lu: {
        konto: zugang.mail, neuGeladen: zugang.neu,
        frage: { titel: frage.titel, details: frage.details, okLabel: frage.okLabel },
        geheimBox: { titel: box.titel, nurLesen: box.geheimnis.nurLesen, laenge: box.geheimnis.laenge,
          kreuz: box.kreuz, abbrechen: box.abbrechenLabel, okLabel: box.okLabel },
        escapeHaelt,
        status: { vorher: statusVorher, nachher: statusNachher },
        verlauf: { code: "passwort_zurueckgesetzt", ...spur },
        geheimnisImRendu: {
          gefunden: imSchirm,
          portee: "CE CONTROLE NE JUGE QUE LE RENDU. `VerlaufView` ne rend jamais `e.details` (elle rend l heure, le"
            + " domaine, l acte, l acteur, vorher/nachher, le motif et le Bezug) : l absence du secret a l ecran ne"
            + " prouve RIEN de ce qui dort dans `state:eventlog`. La lire demanderait l export CSV du Verlauf, qui"
            + " sort neuf colonnes dont Bezug — geste non joue ici.",
        },
        hinweis: "la valeur du mot de passe temporaire n a jamais quitte la page : scellee dans la boite du secret,"
          + " comparee DANS la page au texte du Verlauf, puis le sceau retire ; la recette ne l a ni lue, ni tapee,"
          + " ni ecrite (REZEPTE §1.3), et le champ `geheimnisImRendu.portee` dit ce que cette comparaison ne prouve pas",
        sceau_retire: siegelWeg,
      } };
  },

  // ----------------------------------------------------------
  //  S187 · Mein Konto › Team & Rollen › Aktivieren / Deaktivieren.
  //
  //  Fiche : le bouton n apparait PAS sur sa propre ligne (`!mine(p)`), porte
  //  `setActive`, trace `zugang_deaktiviert` / `zugang_aktiviert` avec
  //  « aktiv » / « inaktiv », et une cloche `meldeZugangEntzug` au compte
  //  lui meme quand il est ferme. Reactiver ne sonne pas.
  //
  //  LES DEUX SENS SE JOUENT, sur l acces que cette recette a invite. Une
  //  desactivation ferme la porte a quelqu un et lui laisse une cloche que
  //  rien n efface : sur un acces de la campagne, ce serait une alarme fausse
  //  posee dans la boite d un profil que la recette n a pas ouvert.
  //
  //  UN STATUT SE LIT DANS SA CELLULE, JAMAIS DANS LE LIBELLE DU BOUTON QUI
  //  LE PROPOSE (2e forme du faux vert). Le bouton dit « Aktivieren » quand
  //  l acces est FERME. La cellule, elle, porte ⛔ / ✓ / ⏳, et ces trois
  //  pictogrammes ne se traduisent pas. `toggleActive` appelle `loadKonten()`
  //  apres l ecriture : la cellule relue vient donc de la porte.
  //
  //  ET IL SE LIT PAR UN PICTOGRAMME POSITIF, PAS PAR L ABSENCE DU ROUGE.
  //  `zeichen` vaut la chaine VIDE des que la cellule ne porte aucun des trois
  //  signes : re-rendu en cours, ligne de repli `kontenFehler`, libelle
  //  inattendu. La moitie « rouvrir » se contentait de `zeichen !== "⛔"` et
  //  acceptait donc « je n ai pas su lire le statut » comme « l acces est
  //  rouvert », pendant que la moitie « fermer » exigeait strictement « ⛔ » :
  //  les deux moities d une meme bascule n etaient pas mesurees avec la meme
  //  rigueur, et c est la faible qui fermait le geste. On exige desormais
  //  « ✓ » ou « ⏳ ». Une pastille illisible est une attente, puis un FAIL.
  //
  //  LA TRACE SE COMPTE AVANT ET APRES. La fiche fait des deux lignes
  //  `zugang_deaktiviert` / `zugang_aktiviert` une etape a part entiere. Ce
  //  qui etait ecrit ici ne lisait le journal QU APRES le geste : le nombre
  //  rendu aurait ete tout aussi vrai la veille, et il se lisait dans le
  //  rapport comme une preuve.
  // ----------------------------------------------------------
  "master-aktivieren-deaktivieren": async (page, o, g) => {
    const vorlaufZu = await verlaufZaehlen(page, o, "zugang_deaktiviert");
    const vorlaufAuf = await verlaufZaehlen(page, o, "zugang_aktiviert");
    const rein = await keineModaleOffen(page);
    if (!rein.ok) return { statut: "BLOCKED", lu: rein.gelesen, grund: rein.grund };
    const zugang = await eigenerZugangSichern(page, o, g);
    if (!zugang.ok) return { statut: "BLOCKED", grund: zugang.grund, lu: { toasts: zugang.toasts || null } };
    if (zugang.zeile.ich || zugang.zeile.mail !== ZUGANG_MAIL(g)) {
      return { statut: "BLOCKED", lu: zugang.zeile,
        grund: "la ligne visee n est pas celle que la recette a fabriquee : desactiver un acces trouve fermerait la porte"
          + " du lot qui le joue et lui laisserait une cloche que rien n efface" };
    }
    await toastsHorchen(page);
    await toastsHolen(page);
    let vorher = zugang.zeile;
    // UN LAUF COUPE A MI-CHEMIN A PU LAISSER CET ACCES FERME. On le rouvre
    // d abord, sinon le premier clic jouerait « Aktivieren » et la recette
    // attendrait un « ⛔ » qui ne viendrait pas — un rouge d instrument.
    const vorbereitung = { noetig: vorher.zeichen === "⛔", ok: null };
    if (vorbereitung.noetig) {
      o.mesure("be_m3_zugang_war_zu", { mail: zugang.mail, status: vorher.status });
      const wieder = await kontoKnopf(page, zugang.mail, "aktiv");
      const offen = wieder.ok ? await warteBis(() => kontenLesen(page),
        (x) => {
          const z = x && x.da ? x.zeilen.find((y) => y.mail === zugang.mail) : null;
          // Un pictogramme POSITIF, jamais « pas de ⛔ » : la chaine vide veut
          // dire « statut illisible », pas « acces ouvert ».
          return !!z && (z.zeichen === "✓" || z.zeichen === "⏳");
        },
        { sekunden: 40, pas: 1000 }) : { ok: false };
      vorbereitung.ok = offen.ok;
      if (!offen.ok) {
        return { statut: "FAIL", lu: { vorher, vorbereitung, jetzt: offen.letzte },
          grund: "l acces fabrique par un lauf precedent est ferme et sa cellule ne montre ni « ✓ » ni « ⏳ » apres la"
            + " reouverture : le geste ne peut pas partir d un etat connu" };
      }
      vorher = offen.letzte.zeilen.find((z) => z.mail === zugang.mail);
      await toastsHolen(page);
    }
    const schalter = vorher.knoepfe.filter((b, i) => i > 0 && !b.del)[0];
    if (!schalter) {
      return { statut: "BLOCKED", lu: vorher,
        grund: "la ligne ne porte pas la bascule Aktivieren/Deaktivieren : `!mine(p)` (App.jsx l.10939) l a retiree,"
          + " donc l ecran tient cette ligne pour celle du compte courant" };
    }

    // 1) fermer l acces, et relire la CELLULE du statut.
    const ab = await kontoKnopf(page, zugang.mail, "aktiv");
    if (!ab.ok) return { statut: "BLOCKED", lu: vorher, grund: ab.grund };
    const zu = await warteBis(() => kontenLesen(page),
      (x) => x && x.da && (x.zeilen.find((z) => z.mail === zugang.mail) || {}).zeichen === "⛔",
      { sekunden: 40, pas: 1000 });
    const toastsZu = await toastsHolen(page);
    if (!zu.ok) {
      return { statut: "FAIL", lu: { vorher, knopf: ab.text, jetzt: zu.letzte, toasts: toastsZu.map((t) => t.text).slice(0, 3) },
        grund: `apres « ${ab.text} », la cellule de statut ne passe pas a « ⛔ » : la porte setActive n a rien change` };
    }
    const gesperrt = zu.letzte.zeilen.find((z) => z.mail === zugang.mail);

    // 2) rouvrir, et exiger que le statut quitte « ⛔ ».
    const an = await kontoKnopf(page, zugang.mail, "aktiv");
    if (!an.ok) {
      return { statut: "FAIL", lu: { gesperrt },
        grund: `l acces fabrique par cette recette reste FERME : ${an.grund}. A rouvrir a la main sur cette ligne.` };
    }
    const auf = await warteBis(() => kontenLesen(page),
      (x) => {
        const z = x && x.da ? x.zeilen.find((y) => y.mail === zugang.mail) : null;
        // Pictogramme POSITIF exige. « pas de ⛔ » acceptait une cellule
        // illisible comme un succes, et refermait le geste sur un faux vert.
        return !!z && (z.zeichen === "✓" || z.zeichen === "⏳");
      }, { sekunden: 40, pas: 1000 });
    const toastsAuf = await toastsHolen(page);
    if (!auf.ok) {
      const letzteZeile = auf.letzte && auf.letzte.da
        ? auf.letzte.zeilen.find((z) => z.mail === zugang.mail) : null;
      return { statut: "FAIL", lu: { vorher, gesperrt, jetzt: letzteZeile || auf.letzte, toasts: toastsAuf.map((t) => t.text).slice(0, 3) },
        grund: `apres « ${an.text} », la cellule de statut ne montre ni « ✓ » ni « ⏳ » (lu : «`
          + ` ${(letzteZeile && letzteZeile.status) || "—"} »). Soit l acces ne se rouvre pas, soit son statut ne se lit`
          + " pas — dans les deux cas la recette peut laisser derriere elle un compte desactive qu elle a elle meme"
          + " ferme. A rouvrir a la main par la bascule de cette ligne." };
    }
    const wiederAuf = auf.letzte.zeilen.find((z) => z.mail === zugang.mail);

    const spur = await verlaufZaehlen(page, o, "zugang_deaktiviert");
    const spur2 = await verlaufZaehlen(page, o, "zugang_aktiviert");
    const urteilZu = zuwachsUrteil(vorlaufZu, spur, 1);
    const urteilAuf = zuwachsUrteil(vorlaufAuf, spur2, 1);
    if (urteilZu.ok === false || urteilAuf.ok === false) {
      return { statut: "FAIL",
        lu: { konto: zugang.mail, zu: gesperrt.status, auf: wiederAuf.status,
          verlauf: { deaktiviert: urteilZu, aktiviert: urteilAuf } },
        grund: "la bascule a bien eu lieu des deux cotes a l ecran, mais la clause « Trace Verlauf"
          + " zugang_aktiviert / zugang_deaktiviert, vorher/nachher = aktiv/inaktiv » de la fiche n est pas tenue : "
          + [urteilZu.grund, urteilAuf.grund].filter(Boolean).join(" ; ") };
    }
    return { statut: "PASS",
      lu: {
        konto: zugang.mail,
        vorbereitung,
        vorherZeichen: vorher.zeichen, vorherKnopf: schalter.text,
        zu: { knopf: ab.text, status: gesperrt.status, zeichen: gesperrt.zeichen, naechsterKnopf: (gesperrt.knoepfe.filter((b, i) => i > 0 && !b.del)[0] || {}).text },
        auf: { knopf: an.text, status: wiederAuf.status, zeichen: wiederAuf.zeichen },
        toasts: [...toastsZu, ...toastsAuf].map((t) => t.text).slice(0, 4),
        verlauf: { deaktiviert: { code: "zugang_deaktiviert", ...urteilZu },
          aktiviert: { code: "zugang_aktiviert", ...urteilAuf },
          zeilen: (spur.zeilen || []).slice(0, 2) },
        glocke: "NON MESUREE : la cloche `meldeZugangEntzug` que la fiche nomme part au compte DESACTIVE lui meme"
          + " (`konto:<id>`), c est-a-dire dans la boite de l acces que cette recette a fabrique — aucun ecran du"
          + " Master ne l ouvre. Cet acces est supprime par `master-compte-supprimer` : rien ne reste dans le monde.",
        hinweis: "les deux sens sont joues sur l acces fabrique par cette recette ; le statut est relu dans sa cellule"
          + " (pictogrammes ⛔ / ✓ / ⏳), jamais dans le libelle du bouton qui propose l action",
      } };
  },

  // ----------------------------------------------------------
  //  S187 · Mein Konto › Team & Rollen › Löschen (supprimer un accès).
  //
  //  Fiche : jamais sur son propre compte, question avec le mot LÖSCHEN et
  //  le detail « Die Person kann sich danach nicht mehr anmelden. », porte
  //  `admin-accounts delete`, trace `zugang_geloescht`, cloche
  //  `meldeZugangEntzug`, et SANS RETOUR — aucun bouton ne reactive un
  //  compte supprime.
  //
  //  « Sans retour » est exactement pourquoi cette ancre ne vise que l acces
  //  qu elle a elle meme invite : c est aussi elle qui fait le menage des
  //  trois gestes de la page 187.
  // ----------------------------------------------------------
  "master-compte-supprimer": async (page, o, g) => {
    const vorlauf = await verlaufZaehlen(page, o, "zugang_geloescht");
    const rein = await keineModaleOffen(page);
    if (!rein.ok) return { statut: "BLOCKED", lu: rein.gelesen, grund: rein.grund };
    const zugang = await eigenerZugangSichern(page, o, g);
    if (!zugang.ok) return { statut: "BLOCKED", grund: zugang.grund, lu: { toasts: zugang.toasts || null } };
    if (zugang.zeile.ich || zugang.zeile.mail !== ZUGANG_MAIL(g)) {
      return { statut: "BLOCKED", lu: zugang.zeile,
        grund: "la ligne visee n est pas celle que la recette a fabriquee : une suppression d acces est SANS RETOUR" };
    }
    await toastsHorchen(page);
    await toastsHolen(page);
    const vorherAnzahl = zugang.tabelle.zeilen.length;

    const geklickt = await kontoKnopf(page, zugang.mail, "del");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: zugang.zeile, grund: geklickt.grund };
    const frage = await modalAbwarten(page, 12);
    if (!frage) return { statut: "FAIL", grund: "« Löschen » n ouvre aucune question : un acces partirait d un doigt qui glisse" };
    if (!frage.wortVerlangt) {
      await modalAbbrechen(page);
      return { statut: "FAIL", lu: { frage },
        grund: "la question de suppression n exige aucun mot a recopier : la recette annule plutot que de supprimer un acces sans garde" };
    }
    if (frage.text.toLowerCase().indexOf(zugang.mail) < 0) {
      await modalAbbrechen(page);
      return { statut: "FAIL", lu: { frage, erwartet: zugang.mail },
        grund: `la question ne nomme pas le compte vise (« ${frage.text} ») : la recette annule plutot que de supprimer a l aveugle` };
    }
    const weg = await modalBestaetigen(page, { erwartet: zugang.mail, sekunden: 12 });
    if (!weg.ok) return { statut: "FAIL", lu: { frage }, grund: weg.grund };

    const fort = await warteBis(() => kontenLesen(page),
      (x) => x && x.da && !x.zeilen.some((z) => z.mail === zugang.mail), { sekunden: 45, pas: 1200 });
    const toasts = await toastsHolen(page);
    if (!fort.ok) {
      return { statut: "FAIL", lu: { frage: weg.gelesen, jetzt: fort.letzte, toasts: toasts.map((t) => t.text).slice(0, 3) },
        grund: `la ligne « ${zugang.mail} » est toujours dans la table apres la confirmation : la porte delete n a rien retire` };
    }
    const nachlauf = await verlaufZaehlen(page, o, "zugang_geloescht");
    const spur = zuwachsUrteil(vorlauf, nachlauf, 1);
    if (spur.ok === false) {
      return { statut: "FAIL",
        lu: { konto: zugang.mail, frage: weg.gelesen, verlauf: spur },
        grund: `${spur.grund} — l acces a bien disparu de la table, mais la clause « Trace Verlauf zugang_geloescht »`
          + " de la fiche n est pas tenue, et une suppression d acces est SANS RETOUR : rien ne dira plus qui l a faite." };
    }
    return { statut: "PASS",
      lu: {
        konto: zugang.mail, warNeu: zugang.neu,
        frage: { titel: weg.gelesen.titel, details: weg.gelesen.details, wortVerlangt: weg.gelesen.wortVerlangt },
        wortTor: { vorWort: weg.zustand.vorWort, nachWort: weg.zustand.nachWort },
        zeilenVorher: vorherAnzahl, zeilenNachher: fort.letzte.zeilen.length,
        toasts: toasts.map((t) => t.text).slice(0, 3),
        verlauf: { code: "zugang_geloescht", ...spur, zeilen: (nachlauf.zeilen || []).slice(0, 2) },
        hinweis: "l acces supprime est celui que la recette avait invite pour les trois gestes de la page 187 :"
          + " cette ancre est aussi leur menage",
      } };
  },

  // ----------------------------------------------------------
  //  S187 · Stammdaten › Mitarbeiter › Konto › Einladen.
  //
  //  Fiche : colonne « Konto » visible seulement si isAdmin ; bouton ferme si
  //  le Mitarbeiter n a pas d e-mail OU si la liste des comptes n a pas pu
  //  etre lue (`kontenFehler`, S32 : « echec n est pas absence ») ; porte
  //  `admin-accounts invite`, role `mitarbeiter`, lie a `mitarbeiter_id` ; le
  //  statut passe a « ⏳ Eingel. ».
  //
  //  LA CIBLE EST UNE FICHE QUE CETTE RECETTE POSE. Les quinze M01 a M15 de
  //  la campagne ont deja leur compte, et le leur retirer pour rejouer
  //  l invitation couperait leur lot. On pose donc « BE-M3 Konto <tag> »,
  //  avec son adresse propre, on invite, on relit le statut, puis on efface
  //  le compte ET la fiche — les deux sont a nous.
  // ----------------------------------------------------------
  "master-ma-konto-einladen": async (page, o, g) => {
    const marke = MA_KONTO(g);
    const auf = await zumSchirm(page, o, SCHIRM.stamm);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const rein = await keineModaleOffen(page);
    if (!rein.ok) return { statut: "BLOCKED", lu: rein.gelesen, grund: rein.grund };
    await toastsHorchen(page);
    await toastsHolen(page);
    const vorlauf = await verlaufZaehlen(page, o, "zugang_eingeladen");
    const zurStamm = await zumSchirm(page, o, SCHIRM.stamm);
    if (!zurStamm.ok) return { statut: "BLOCKED", grund: zurStamm.grund };
    const gelegt = await maSichern(page, o, marke.name, marke.mail);
    if (!gelegt.ok) return { statut: "BLOCKED", grund: `la fiche de test ne peut pas etre posee : ${gelegt.grund}` };
    let zeile = gelegt.zeile;

    // Un rejeu du meme jour retrouve SON compte deja invite. On le retire
    // (il est a nous) pour rejouer l invitation elle meme.
    if (zeile.konto.da) {
      const delOk = await maKnopf(page, marke.name, "kontoDel");
      if (!delOk.ok) return { statut: "BLOCKED", lu: zeile, grund: `le compte de la fiche de test existe deja et ne peut pas etre retire : ${delOk.grund}` };
      // `erwartet` : la boite de `deleteAcc` porte l ADRESSE du compte dans
      // son `.frage-t`. Sans ce fragment, cette ligne confirmait n importe
      // quelle boite restee ouverte — dont celle de la Sperrregel.
      const bestaetigt = await modalBestaetigen(page, { erwartet: marke.mail, sekunden: 12 });
      if (!bestaetigt.ok) return { statut: "BLOCKED", lu: zeile, grund: `le compte de la fiche de test ne se retire pas : ${bestaetigt.grund}` };
      const frei = await warteBis(() => maZeilenLesen(page),
        (x) => x && x.da && !((x.zeilen.find((z) => z.name === marke.name) || { konto: {} }).konto.da), { sekunden: 45, pas: 1200 });
      if (!frei.ok) return { statut: "BLOCKED", lu: zeile, grund: "le compte de la fiche de test reste attache : l invitation ne peut pas se rejouer" };
      zeile = frei.letzte.zeilen.find((z) => z.name === marke.name);
    }
    if (!zeile.konto.einladenKnopf) {
      return { statut: "BLOCKED", lu: zeile,
        grund: "la colonne « Konto » ne rend pas le bouton « Einladen » : soit le profil n est pas isAdmin, soit la colonne manque" };
    }
    if (zeile.konto.einladenZu) {
      return { statut: "BLOCKED", lu: zeile,
        grund: `le bouton « Einladen » est ferme (title: « ${zeile.konto.titel} ») : la fiche n a pas d adresse, ou la liste`
          + " des comptes n a pas pu etre lue (kontenFehler, S32 : on ne propose pas d inviter tant qu on ne sait pas)" };
    }

    // 1) inviter, et relire LA CELLULE du statut (inviteMA rappelle loadKonten).
    const geklickt = await maKnopf(page, marke.name, "einladen");
    if (!geklickt.ok) return { statut: "BLOCKED", lu: zeile, grund: geklickt.grund };
    const da = await warteBis(() => maZeilenLesen(page),
      (x) => x && x.da && ((x.zeilen.find((z) => z.name === marke.name) || { konto: {} }).konto.da === true),
      { sekunden: 60, pas: 1500 });
    const toasts = await toastsHolen(page);
    if (!da.ok) {
      // Le menage d abord : la fiche est a nous, elle ne reste pas.
      await maEntfernen(page, marke.name).catch(() => null);
      return { statut: "BLOCKED", lu: { zeile, toasts: toasts.map((t) => t.text).slice(0, 3) },
        grund: "l invitation n aboutit pas : la colonne « Konto » ne passe pas au statut d un compte existant."
          + (toasts.length ? ` L ecran a dit : ${JSON.stringify(toasts.map((t) => t.text).slice(0, 3))}.` : " Aucun toast.")
          + " La porte `admin-accounts invite` passe par inviteUserByEmail : une adresse que le serveur de courrier refuse"
          + " fait echouer la creation. La fiche de test a ete retiree." };
    }
    const mitKonto = da.letzte.zeilen.find((z) => z.name === marke.name);
    const nachlauf = await verlaufZaehlen(page, o, "zugang_eingeladen");
    const spur = zuwachsUrteil(vorlauf, nachlauf, 1);

    // ------------------------------------------------------------
    //  2) LE MENAGE, SUR NOS DEUX OBJETS ET SUR EUX SEULS — ET IL EST UNE
    //     CONDITION DU VERDICT, PAS UN CHAMP DE RAPPORT.
    //
    //  Ce qui etait ecrit ici : aucune des trois branches (retour a l ecran
    //  impossible, kontoWeg faux, ficheWeg faux) ne changeait le statut.
    //  L ancre pouvait donc rendre PASS en laissant derriere elle un compte
    //  Auth vivant (`be-master3-ma-<tag>@josan-test.invalid`, lie par
    //  `mitarbeiter_id`) ET une fiche de Mitarbeiter dans les Stammdaten,
    //  pendant que son propre `hinweis` affirmait le contraire, noir sur
    //  blanc, dans un rapport vert. Le rejeu du lendemain les retrouvait sous
    //  un autre tag et les accumulait.
    // ------------------------------------------------------------
    const zurueck = await zumSchirm(page, o, SCHIRM.stamm);
    const menage = { schirm: zurueck.ok, kontoWeg: null, ficheWeg: null, grund: null };
    if (zurueck.ok) {
      const delKonto = await maKnopf(page, marke.name, "kontoDel");
      if (delKonto.ok) {
        // `erwartet` : la boite de `deleteAcc` porte l ADRESSE dans `.frage-t`.
        const best = await modalBestaetigen(page, { erwartet: marke.mail, sekunden: 12 });
        const frei = best.ok ? await warteBis(() => maZeilenLesen(page),
          (x) => x && x.da && !((x.zeilen.find((z) => z.name === marke.name) || { konto: {} }).konto.da),
          { sekunden: 45, pas: 1200 }) : { ok: false };
        menage.kontoWeg = frei.ok;
        if (!best.ok) menage.grund = best.grund;
      } else { menage.kontoWeg = false; menage.grund = delKonto.grund; }
      const weg = await maEntfernen(page, marke.name);
      menage.ficheWeg = weg.ok;
      if (weg.grund) menage.grund = [menage.grund, weg.grund].filter(Boolean).join(" ; ");
    } else menage.grund = zurueck.grund;
    if (menage.kontoWeg !== true || menage.ficheWeg !== true) {
      const rest = [];
      if (menage.kontoWeg !== true) rest.push(`le COMPTE Auth « ${marke.mail} » (colonne « Konto » de la ligne, bouton « Löschen »)`);
      if (menage.ficheWeg !== true) rest.push(`la FICHE « ${marke.name} » (bouton « × » de sa ligne, Stammdaten › Mitarbeiter)`);
      return { statut: "FAIL",
        lu: { fiche: marke.name, adresse: marke.mail,
          nachher: { kontoText: mitKonto.konto.text, zeichen: mitKonto.konto.zeichen },
          verlauf: { code: "zugang_eingeladen", ...spur }, menage },
        grund: `L INVITATION A BIEN EU LIEU (la colonne « Konto » est passee a « ${mitKonto.konto.text} »), MAIS LA`
          + ` RECETTE A SALI LE MONDE : ${rest.join(" et ")} reste(nt) en place.`
          + (menage.grund ? ` Motif : ${menage.grund}.` : "")
          + " A retirer a la main avant de rejouer ce lot, sinon chaque rejeu en accumulera une paire de plus sous un"
          + " autre tag." };
    }
    if (spur.ok === false) {
      return { statut: "FAIL",
        lu: { fiche: marke.name, adresse: marke.mail, verlauf: { code: "zugang_eingeladen", ...spur }, menage },
        grund: `${spur.grund} — l invitation a bien eu lieu et le menage est fait, mais rien ne la trace.` };
    }

    return { statut: "PASS",
      lu: {
        fiche: marke.name, adresse: marke.mail,
        vorher: { kontoDa: false, einladenOffen: true },
        nachher: { kontoText: mitKonto.konto.text, zeichen: mitKonto.konto.zeichen,
          knoepfe: mitKonto.konto.knoepfe.map((k) => k.text) },
        gewartet_s: da.gewartet_s,
        toasts: toasts.map((t) => t.text).slice(0, 3),
        bindung: gelegt.tabelle.hinweis,
        verlauf: { code: "zugang_eingeladen", ...spur, zeilen: (nachlauf.zeilen || []).slice(0, 2) },
        menage,
        hinweis: "le compte du Mitarbeiter est strictement lie a ce nom (mitarbeiter_id) ; le compte ET la fiche"
          + " fabriques par cette recette ont ete RELUS comme retires — c est une condition de ce PASS, pas une phrase",
      } };
  },

  // ----------------------------------------------------------
  //  S188 · Stammdaten › Schreibrechte › cocher / décocher une case.
  //
  //  Fiche : la case « master » de CHAQUE domaine est toujours fermee
  //  (`unentziehbar`), le refus arrive AVANT l ecriture
  //  (`schreibRechteFehler`), l ecriture va dans
  //  `stammdaten.schreibrechte[bereich]`, la trace est
  //  `schreibrechte_geaendert` avec le libelle traduit, et les cloches
  //  partent a master/chefin plus au profil touche, dans le sens perdu ou
  //  gagne.
  //
  //  LE DOMAINE EST CHOISI SANS SURCHARGE ET A LA SIGNATURE, donc rien de
  //  trouve n est ecrase : la surcharge que ce geste cree est integralement la
  //  sienne. La case est COCHEE (un droit ajoute ne retire rien a personne),
  //  relue, DECOCHEE (l autre moitie du titre), relue, puis « Standard »
  //  efface la surcharge residuelle que les deux clics ont laissee — la
  //  MATRICE repart exactement comme elle a ete trouvee.
  //
  //  LA MATRICE, MAIS PAS LES BOITES. La phrase d avant disait « le monde
  //  repart exactement comme il a ete trouve », et c etait faux. `rechteSpur`
  //  envoie a chaque profil touche une cloche `kritisch` sous un `id`
  //  DETERMINISTE (`recht-geaendert:<bereich>:<rolle>`) : le « erhalten » du
  //  cochage est REMPLACE par le « entzogen » du decochage, et il reste, dans
  //  la boite de tout porteur du profil vise (Fahrgemeinschaft, dont les lots
  //  fahrgemeinschaft-1/-2 du meme bloc BE), une cloche
  //  « Schreibrecht entzogen — Du darfst hier nicht mehr schreiben » qui parle
  //  d un droit qu il n a jamais eu. Deux cloches « wichtig » restent de meme
  //  a `dispo:master` et `dispo:chefin`. Le troisieme geste (« Standard »)
  //  est MUET et n en efface aucune, et aucun ecran du Master n ouvre la boite
  //  d un autre profil. Ce residu est donc ECRIT dans `lu.glocken` : un PASS
  //  ne doit pas taire ce qu il laisse derriere lui.
  //
  //  LA PREUVE DURABLE EST LE JOURNAL, PAS LA CASE. Une case cochee est un
  //  rendu de `sd` ; deux lignes de plus au Verlauf, elles, sont ecrites par
  //  `logEreignis`. Le troisieme geste (« Standard ») est MUET par
  //  conception : `rechteSpur` ne dit pas le rien (vorher === nachher).
  // ----------------------------------------------------------
  "master-schreibrecht-case": async (page, o, g) => {
    const vorlauf = await verlaufZaehlen(page, o, "schreibrechte_geaendert");
    const auf = await zumSchirm(page, o, SCHIRM.stamm);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    await toastsHorchen(page);
    await toastsHolen(page);
    const matrix = await matrixLesen(page);
    if (!matrix.da) {
      return { statut: "BLOCKED",
        grund: "la table « SCHREIBRECHTE » (section 🔑) n est pas rendue : `DARF_RECHTE_AENDERN` ne contient pas ce profil" };
    }
    const wahl = matrixZielWaehlen(matrix);
    if (!wahl.ok) return { statut: "BLOCKED", lu: { zeilen: matrix.zeilen.length, berichte_lesen: wahl.berichte }, grund: wahl.grund };
    const zi = wahl.zeile.i;
    const gesperrte = wahl.zeile.rollen.filter((r) => r.gesperrt).map((r) => r.name);

    // 1) cocher.
    const ein = await matrixKasten(page, zi, wahl.rolle);
    if (!ein.ok) return { statut: "BLOCKED", lu: { wahl: wahl.zeile.bereich, rolle: wahl.rolle }, grund: ein.grund };
    const dazu = await warteBis(() => matrixLesen(page),
      (x) => {
        const z = x && x.da ? x.zeilen[zi] : null;
        return !!z && z.standard && z.rollen.some((r) => r.an && r.name === wahl.rolle);
      }, { sekunden: 20, pas: 600 });
    const toastsEin = await toastsHolen(page);
    if (!dazu.ok) {
      return { statut: "FAIL", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle, jetzt: dazu.letzte && dazu.letzte.zeilen[zi],
        toasts: toastsEin.map((t) => t.text).slice(0, 3) },
        grund: `cocher « ${wahl.rolle} » sur « ${wahl.zeile.bereich} » ne pose ni le droit ni le bouton « Standard » :`
          + " la surcharge n est pas entree dans les Stammdaten" };
    }
    const mitRolle = dazu.letzte.zeilen[zi];

    // 2) decocher — l autre moitie du titre.
    const aus = await matrixKasten(page, zi, wahl.rolle);
    if (!aus.ok) {
      return { statut: "FAIL", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle },
        grund: `le droit a ete ajoute et ne peut pas etre retire : ${aus.grund}. A defaire a la main par « Standard ».` };
    }
    const weg = await warteBis(() => matrixLesen(page),
      (x) => {
        const z = x && x.da ? x.zeilen[zi] : null;
        return !!z && !z.rollen.some((r) => r.an && r.name === wahl.rolle)
          && JSON.stringify(z.rollen.filter((r) => r.an).map((r) => r.name)) === JSON.stringify(wahl.vorherAn);
      }, { sekunden: 20, pas: 600 });
    const toastsAus = await toastsHolen(page);
    if (!weg.ok) {
      return { statut: "FAIL", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle, jetzt: weg.letzte && weg.letzte.zeilen[zi],
        toasts: toastsAus.map((t) => t.text).slice(0, 3) },
        grund: `decocher « ${wahl.rolle} » ne rend pas au domaine sa liste d origine (${wahl.vorherAn.join(", ")}) :`
          + " le droit ajoute par cette recette est toujours la. A defaire a la main par « Standard »." };
    }

    // 3) effacer la surcharge residuelle : elle n existe que parce que ces
    //    deux clics l ont creee. Sans ce geste, le domaine garderait une
    //    surcharge egale au standard, et le monde ne serait pas rendu intact.
    const rein = await matrixStandard(page, zi);
    const sauber = rein.ok ? await warteBis(() => matrixLesen(page),
      (x) => { const z = x && x.da ? x.zeilen[zi] : null; return !!z && !z.standard; }, { sekunden: 20, pas: 600 }) : { ok: false };
    if (!sauber.ok) {
      return { statut: "FAIL", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle },
        grund: "la surcharge creee par cette recette n a pas pu etre effacee par « Standard » : le domaine garde un reglage"
          + " qui n existait pas avant le lauf. A effacer a la main." };
    }

    const { nachlauf, spur } = await verlaufZuwachsAbwarten(page, o, "schreibrechte_geaendert", vorlauf, 2);
    const unlesbar = spurUnlesbar(spur, "schreibrechte_geaendert");
    if (unlesbar) return { statut: "BLOCKED", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle, verlauf: spur, berichte_lesen: berichteZeile(matrix) }, grund: unlesbar };
    if (spur.ok === false) {
      return { statut: "FAIL",
        lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle, verlauf: spur },
        grund: `${spur.grund} : les deux changements de droit (l ajout puis le retrait) doivent laisser deux lignes`
          + " « schreibrechte_geaendert », la trace de la fiche manque" };
    }
    return { statut: "PASS",
      lu: {
        bereich: wahl.zeile.bereich, zeile: zi, gewaehlt: wahl.wie, rolle: wahl.rolle, berichte_lesen: berichteZeile(matrix),
        unentziehbar: gesperrte,
        vorher: wahl.vorherAn,
        mit: mitRolle.rollen.filter((r) => r.an).map((r) => r.name),
        standardKnopf: { vorher: false, nachSurcharge: true, nachStandard: false },
        zurueck: sauber.letzte.zeilen[zi].rollen.filter((r) => r.an).map((r) => r.name),
        toasts: [...toastsEin, ...toastsAus].map((t) => t.text).slice(0, 4),
        verlauf: { code: "schreibrechte_geaendert", ...spur, zeilen: (nachlauf.zeilen || []).slice(0, 3) },
        // CE QUE CE PASS LAISSE DERRIERE LUI, PUISQU IL NE PEUT PAS LE
        // RETIRER. La clause « Ce que voit l autre cote » de la fiche n est
        // pas mesuree — le Master n ouvre la boite de personne d autre — et le
        // residu n est pas nul : voir l en-tete du lot.
        glocken: {
          gemessen: false,
          bleibt: [
            `dispo:${MATRIX_ROLLE} — une cloche « kritisch » sous l id « recht-geaendert:<bereich>:${MATRIX_ROLLE} ».`
              + " Le cochage y a pose « Schreibrecht erhalten », le decochage l a REMPLACEE par « Schreibrecht"
              + ` entzogen — ${wahl.zeile.bereich} — Du darfst hier nicht mehr schreiben » : elle parle d un droit que`
              + " ce profil n a jamais eu.",
            "dispo:master et dispo:chefin — une cloche « wichtig » chacun, sous l id « recht-geaendert:<bereich> ».",
          ],
          warum: "`rechteSpur` donne a ces cloches un id DETERMINISTE : la seconde ecriture remplace la premiere au"
            + " lieu de s y ajouter, et rien ne les efface. Le troisieme geste (« Standard ») est MUET"
            + " (vorher === nachher). Aucun ecran du Master ne vide la boite d un autre profil : a purger a la main"
            + " si le bloc BE doit repartir d une boite vide.",
        },
        hinweis: "la MATRICE repart exactement comme elle a ete trouvee (surcharge posee puis effacee par « Standard »),"
          + " mais PAS les boites de notifications : voir `glocken`. Le troisieme geste est MUET par conception —"
          + " `rechteSpur` ne dit pas le rien quand vorher === nachher.",
      } };
  },

  // ----------------------------------------------------------
  //  S188 · Stammdaten › Schreibrechte › Standard (effacer une surcharge).
  //
  //  Fiche : le bouton n apparait QUE si une surcharge existe reellement
  //  (`eigen`) ; il supprime la cle de `sd.schreibrechte`, et `schreibRollen`
  //  retombe alors sur `SCHREIB_BEREICHE[bereich].standard` ; meme trace et
  //  memes cloches que le decochage (`rechteSpur`).
  //
  //  AUCUNE SURCHARGE DU MONDE N EST EFFACEE. « Standard » est un geste
  //  DESTRUCTEUR pour qui l a posee : il jette le reglage d une maison. La
  //  recette fabrique donc la sienne (une case cochee sur un domaine qui n en
  //  portait aucune), verifie que le bouton PARAIT — c est la moitie « Avant »
  //  de la fiche, et elle ne se prouve qu en le faisant naitre — puis
  //  l efface et exige le retour a la liste standard.
  //
  //  ET ELLE LAISSE LES MEMES CLOCHES QUE SA VOISINE, qu elle ne peut pas
  //  retirer : le cochage pose « Schreibrecht erhalten » chez le profil vise,
  //  « Standard » la REMPLACE par « Schreibrecht entzogen » (meme id
  //  deterministe), et deux cloches « wichtig » restent a `dispo:master` et
  //  `dispo:chefin`. `lu.glocken` le dit. Ce qui repart intact, c est la
  //  MATRICE, pas les boites.
  // ----------------------------------------------------------
  "master-schreibrecht-standard": async (page, o, g) => {
    const vorlauf = await verlaufZaehlen(page, o, "schreibrechte_geaendert");
    const auf = await zumSchirm(page, o, SCHIRM.stamm);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    await toastsHorchen(page);
    await toastsHolen(page);
    const matrix = await matrixLesen(page);
    if (!matrix.da) {
      return { statut: "BLOCKED",
        grund: "la table « SCHREIBRECHTE » (section 🔑) n est pas rendue : `DARF_RECHTE_AENDERN` ne contient pas ce profil" };
    }
    const wahl = matrixZielWaehlen(matrix);
    if (!wahl.ok) return { statut: "BLOCKED", lu: { zeilen: matrix.zeilen.length, berichte_lesen: wahl.berichte }, grund: wahl.grund };
    const zi = wahl.zeile.i;
    if (wahl.zeile.standard) {
      return { statut: "BLOCKED", lu: { bereich: wahl.zeile.bereich },
        grund: "la ligne choisie porte deja une surcharge : la recette ne joue « Standard » que sur celle qu elle vient de poser" };
    }

    // 1) FAIRE NAITRE le bouton : une surcharge, et une seule, la notre.
    const ein = await matrixKasten(page, zi, wahl.rolle);
    if (!ein.ok) return { statut: "BLOCKED", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle }, grund: ein.grund };
    const mit = await warteBis(() => matrixLesen(page),
      (x) => { const z = x && x.da ? x.zeilen[zi] : null; return !!z && z.standard && z.rollen.some((r) => r.an && r.name === wahl.rolle); },
      { sekunden: 20, pas: 600 });
    const toastsEin = await toastsHolen(page);
    if (!mit.ok) {
      return { statut: "FAIL", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle, toasts: toastsEin.map((t) => t.text).slice(0, 3) },
        grund: "la surcharge ne se pose pas : sans elle, le bouton « Standard » n a rien a effacer et la fonction n a pas de cible" };
    }

    // 2) « Standard », et l EFFET : le bouton disparait, la liste redevient
    //    celle du Wortlaut, et le journal porte le changement.
    const rein = await matrixStandard(page, zi);
    if (!rein.ok) {
      return { statut: "FAIL", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle },
        grund: `${rein.grund} — la surcharge posee par cette recette reste en place. A effacer a la main.` };
    }
    const sauber = await warteBis(() => matrixLesen(page),
      (x) => {
        const z = x && x.da ? x.zeilen[zi] : null;
        return !!z && !z.standard
          && JSON.stringify(z.rollen.filter((r) => r.an).map((r) => r.name)) === JSON.stringify(wahl.vorherAn);
      }, { sekunden: 20, pas: 600 });
    const toastsRein = await toastsHolen(page);
    if (!sauber.ok) {
      return { statut: "FAIL", lu: { bereich: wahl.zeile.bereich, rolle: wahl.rolle, jetzt: sauber.letzte && sauber.letzte.zeilen[zi],
        toasts: toastsRein.map((t) => t.text).slice(0, 3) },
        grund: `« Standard » ne rend pas au domaine « ${wahl.zeile.bereich} » sa liste du Wortlaut (${wahl.vorherAn.join(", ")})` };
    }

    const { nachlauf, spur } = await verlaufZuwachsAbwarten(page, o, "schreibrechte_geaendert", vorlauf, 2);
    const unlesbar = spurUnlesbar(spur, "schreibrechte_geaendert");
    if (unlesbar) return { statut: "BLOCKED", lu: { bereich: wahl.zeile.bereich, verlauf: spur, berichte_lesen: berichteZeile(matrix) }, grund: unlesbar };
    if (spur.ok === false) {
      return { statut: "FAIL",
        lu: { bereich: wahl.zeile.bereich, verlauf: spur },
        grund: `${spur.grund} : la pose de la surcharge et son effacement par « Standard » doivent en ecrire deux`
          + " (`rechteSpur`)" };
    }
    return { statut: "PASS",
      lu: {
        bereich: wahl.zeile.bereich, zeile: zi, gewaehlt: wahl.wie, rolle: wahl.rolle, berichte_lesen: berichteZeile(matrix),
        standardKnopf: { ohneSurcharge: false, mitSurcharge: true, nachKlick: false },
        vorher: wahl.vorherAn,
        mitSurcharge: mit.letzte.zeilen[zi].rollen.filter((r) => r.an).map((r) => r.name),
        nachStandard: sauber.letzte.zeilen[zi].rollen.filter((r) => r.an).map((r) => r.name),
        toasts: [...toastsEin, ...toastsRein].map((t) => t.text).slice(0, 4),
        verlauf: { code: "schreibrechte_geaendert", ...spur, zeilen: (nachlauf.zeilen || []).slice(0, 3) },
        glocken: {
          gemessen: false,
          bleibt: [
            `dispo:${MATRIX_ROLLE} — une cloche « kritisch » sous l id « recht-geaendert:<bereich>:${MATRIX_ROLLE} ».`
              + " Le cochage y a pose « Schreibrecht erhalten », « Standard » l a REMPLACEE par « Schreibrecht"
              + ` entzogen — ${wahl.zeile.bereich} » : elle parle d un droit que ce profil n a jamais eu.`,
            "dispo:master et dispo:chefin — une cloche « wichtig » chacun, sous l id « recht-geaendert:<bereich> ».",
          ],
          warum: "l id est DETERMINISTE, la seconde ecriture remplace la premiere, et aucun ecran du Master ne vide la"
            + " boite d un autre profil. A purger a la main si le bloc BE doit repartir d une boite vide.",
        },
        hinweis: "la surcharge effacee est celle que cette fonction vient de poser ; aucune surcharge trouvee dans le"
          + " monde n est jamais touchee (une surcharge vide retombe sur le standard, jamais sur personne). LA MATRICE"
          + " repart intacte ; les boites de notifications, non — voir `glocken`.",
      } };
  },

  // ----------------------------------------------------------
  //  S188 · Stammdaten › Nachweise › Sperrregel für die Planung.
  //
  //  Fiche : `darfDokumentRegel(drole)` (master, chefin, teamleiter ET
  //  verwaltung, S35) ; question `frage()` avec `gefahr:true` au passage au
  //  regime strict et un detail explicite sur ce que chaque regime bloque ;
  //  porte `dokumentRegelSetzen`, toast « N Mitarbeiter neu gesperrt », une
  //  cloche a chaque homme NOUVELLEMENT bloque, et la trace
  //  `dokumentregel_geaendert`.
  //
  //  POURQUOI CE GESTE NE SE POSE PAS DE LUI MEME. Le regime strict rend
  //  NON PLANIFIABLE, en un clic et pour tout le staging, chaque homme dont
  //  le dossier est incomplet, et il lui sonne une cloche. Pendant le bloc
  //  BE, trois voies jouent en parallele : un Kasten refuse pendant les
  //  quelques secondes du basculement peindrait en ROUGE un geste sain d un
  //  autre lot — c est exactement le prix paye le 13.09 par un clic trop tot.
  //  Et un lauf coupe entre l aller et le retour laisserait la maison en
  //  regime strict.
  //
  //  CE QUE L ANCRE FAIT QUAND MEME : elle atteint l ecran, lit les deux
  //  regimes et celui qui est en vigueur, OUVRE la boite de decision (le
  //  clic n ecrit rien, il pose une question), la lit mot pour mot, ANNULE,
  //  et verifie que le regime n a pas bouge. Le geste complet est ecrit juste
  //  en dessous et s arme par `JOSAN_BE_SPERRREGEL=1` : c est au pupitre de
  //  lui donner son creneau, hors des voies paralleles.
  // ----------------------------------------------------------
  "master-sperrregel": async (page, o, g) => {
    const vorlauf = await verlaufZaehlen(page, o, "dokumentregel_geaendert");
    const auf = await zumSchirm(page, o, SCHIRM.stamm);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    await toastsHorchen(page);
    await toastsHolen(page);
    const start = await sperrregelLesen(page);
    if (!start.da) {
      return { statut: "BLOCKED",
        grund: "la section 📋 « NACHWEISE — SPERRREGEL FÜR DIE PLANUNG » n est pas rendue : `darfDokumentRegel(drole)` refuse"
          + " ce profil (master, chefin, teamleiter, verwaltung — S35)" };
    }
    if (start.regeln.length !== 2) {
      return { statut: "FAIL", lu: start, grund: `la Sperrregel rend ${start.regeln.length} choix au lieu des deux de DOKUMENT_REGELN` };
    }
    const jetzt = start.regeln.findIndex((r) => r.an);
    if (jetzt < 0) return { statut: "FAIL", lu: start, grund: "aucun des deux regimes n est coche : l ecran ne dit pas quelle regle s applique" };
    const ziel = jetzt === 0 ? 1 : 0;

    // La porte s ouvre, on la lit, on ne la franchit pas.
    const geklickt = await sperrregelKlicken(page, ziel);
    if (!geklickt.ok) return { statut: "BLOCKED", lu: start, grund: geklickt.grund };
    // TRENTE SECONDES, PAS DOUZE. `dokRegelWechseln` lance sa `frage()` des le
    // clic : abandonner a la douzieme seconde sur un staging lent laissait la
    // boite s ouvrir APRES le depart de cette fonction, et la confirmation
    // aveugle de l ancre suivante basculait alors le staging entier en regime
    // strict. La boite est desormais attendue plus longtemps, et l ancre
    // suivante a de toute facon son sas (`keineModaleOffen`).
    const frage = await modalAbwarten(page, 30);
    if (!frage) {
      // Rien ne s est ouvert : soit l ecran a bascule sans question (defaut),
      // soit le clic n a pas porte. On relit, et on le dit.
      const nach = await sperrregelLesen(page);
      const gleich = JSON.stringify(nach.regeln.map((r) => r.an)) === JSON.stringify(start.regeln.map((r) => r.an));
      if (!gleich) {
        return { statut: "FAIL", lu: { vorher: start, nachher: nach },
          grund: "LE REGIME A BASCULE SANS QUESTION : `dokRegelWechseln` doit poser une frage() avant d ecrire (App.jsx l.11106)."
            + " La recette n a pas pu annuler, le regime doit etre remis a la main." };
      }
      return { statut: "BLOCKED", lu: { start, nachher: nach },
        grund: "le clic sur le second regime n ouvre aucune boite et ne change rien : la porte n a pas ete atteinte" };
    }

    // La boite doit parler du regime VISE — c est la preuve qu on tient bien
    // notre propre question, et non celle d une fonction precedente.
    if (modalWortlaut(frage).indexOf(String(start.regeln[ziel].label).toLowerCase()) < 0) {
      const ab = await modalAbbrechen(page);
      return { statut: "FAIL", lu: { frage, erwartet: start.regeln[ziel].label, abgebrochen: ab.ok },
        grund: `la boite ouverte apres le clic ne nomme pas le regime vise (« ${start.regeln[ziel].label} ») mais dit`
          + ` « ${frage.titel} / ${frage.text} ». La recette ne la confirme ni ne l arme.`
          + (ab.ok ? " Elle a ete annulee." : ` Elle n a PAS pu etre fermee (${ab.grund}) : A FERMER A LA MAIN.`) };
    }

    if (!SCHARF_SPERRREGEL) {
      const ab = await modalAbbrechen(page);
      const nach = await sperrregelLesen(page);
      const unveraendert = JSON.stringify(nach.regeln.map((r) => r.an)) === JSON.stringify(start.regeln.map((r) => r.an));
      if (!unveraendert) {
        return { statut: "FAIL", lu: { vorher: start, nachher: nach, frage },
          grund: "le regime a change alors que la boite a ete ANNULEE : une annulation ne doit rien ecrire. Le regime doit"
            + " etre remis a la main dans Stammdaten." };
      }
      return { statut: "BLOCKED",
        lu: {
          regeln: start.regeln, inKraft: start.regeln[jetzt].label, hinweis: start.hinweis, sub: start.sub,
          frage: { titel: frage.titel, text: frage.text, details: frage.details, okLabel: frage.okLabel,
            abbrechenLabel: frage.abbrechenLabel, wortVerlangt: frage.wortVerlangt },
          abgebrochen: ab.ok, unveraendert,
          verlauf: { code: "dokumentregel_geaendert", zahl: vorlauf.ok ? vorlauf.zahl : null },
        },
        grund: "L ECRAN, LES DEUX REGIMES ET LA BOITE DE DECISION SONT LUS, MAIS LE BASCULEMENT N EST PAS POSE, ET C EST"
          + " VOULU. Le regime « auch_fehlend » rend non planifiable, pour tout le staging et en un clic, chaque Mitarbeiter"
          + " dont un Nachweis requis manque, et il lui sonne une cloche ; pendant le bloc BE, trois voies jouent en"
          + " parallele et un homme refuse au Kasten pendant le basculement peindrait en rouge le geste sain d un autre lot."
          + " Un lauf coupe entre l aller et le retour laisserait de plus la maison en regime strict. Le geste complet"
          + " (basculer, relire le regime et le toast « N Mitarbeiter neu gesperrt », puis revenir au regime d origine et le"
          + " relire) est ecrit dans cette meme fonction et s arme par JOSAN_BE_SPERRREGEL=1 : le pupitre lui donne son"
          + " creneau, seul, apres les autres lots." };
    }

    // ---- LE GESTE COMPLET, ARME PAR LE PUPITRE ----
    // 23.09.2026 : garde d hote avant la confirmation ; la boite est annulee.
    const wacheRegel = stagingWache(page);
    if (!wacheRegel.ok) {
      const ab = await modalAbbrechen(page);
      return { statut: "BLOCKED", lu: { wache: wacheRegel, abgebrochen: ab.ok }, grund: wacheRegel.grund };
    }
    // `erwartet` : le `.frage-t` de la boite porte exactement le libelle du
    // regime vise (`text: tt(dokumentRegelLabel(r))`, le meme mot que le `<b>`
    // de la case radio).
    const hin = await modalBestaetigen(page, { erwartet: start.regeln[ziel].label, sekunden: 30 });
    if (!hin.ok) return { statut: "FAIL", lu: { frage }, grund: hin.grund };
    const umgestellt = await warteBis(() => sperrregelLesen(page),
      (x) => x && x.da && x.regeln[ziel] && x.regeln[ziel].an, { sekunden: 40, pas: 900 });
    const toastsHin = await toastsHolen(page);
    if (!umgestellt.ok) {
      return { statut: "FAIL", lu: { frage, jetzt: umgestellt.letzte, toasts: toastsHin.map((t) => t.text).slice(0, 3) },
        grund: `le regime « ${start.regeln[ziel].label} » n est pas coche apres la confirmation : la porte n a rien ecrit` };
    }
    // Et le retour, tout de suite : la maison ne reste pas dans le regime du test.
    const zurueckKlick = await sperrregelKlicken(page, jetzt);
    if (!zurueckKlick.ok) {
      return { statut: "FAIL", lu: { umgestellt: start.regeln[ziel].label },
        grund: `le regime de test reste en vigueur : ${zurueckKlick.grund}. A remettre a la main.` };
    }
    const zurueck = await modalBestaetigen(page, { erwartet: start.regeln[jetzt].label, sekunden: 30 });
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { umgestellt: start.regeln[ziel].label },
        grund: `le regime de test reste en vigueur : ${zurueck.grund}. A remettre a la main.` };
    }
    const wieder = await warteBis(() => sperrregelLesen(page),
      (x) => x && x.da && x.regeln[jetzt] && x.regeln[jetzt].an, { sekunden: 40, pas: 900 });
    const toastsZurueck = await toastsHolen(page);
    if (!wieder.ok) {
      return { statut: "FAIL", lu: { umgestellt: start.regeln[ziel].label, jetzt: wieder.letzte },
        grund: `la regle d origine (« ${start.regeln[jetzt].label} ») n est pas retablie. A remettre a la main.` };
    }
    const { nachlauf, spur } = await verlaufZuwachsAbwarten(page, o, "dokumentregel_geaendert", vorlauf, 2);
    const unlesbar = spurUnlesbar(spur, "dokumentregel_geaendert");
    if (unlesbar) {
      return { statut: "BLOCKED", lu: { vorher: start.regeln[jetzt].label, getestet: start.regeln[ziel].label, verlauf: spur },
        grund: `${unlesbar}. Le regime d origine, lui, a bien ete retabli et relu a l ecran.` };
    }
    if (spur.ok === false) {
      return { statut: "FAIL",
        lu: { vorher: start.regeln[jetzt].label, getestet: start.regeln[ziel].label, verlauf: spur },
        grund: `${spur.grund} : l aller et le retour doivent laisser deux lignes « dokumentregel_geaendert ». Le regime`
          + " d origine, lui, a bien ete retabli et relu a l ecran." };
    }
    return { statut: "PASS",
      lu: {
        armee: "JOSAN_BE_SPERRREGEL=1",
        vorher: start.regeln[jetzt].label, getestet: start.regeln[ziel].label, zurueck: start.regeln[jetzt].label,
        frage: { titel: frage.titel, text: frage.text, details: frage.details, okLabel: frage.okLabel },
        toasts: [...toastsHin, ...toastsZurueck].map((t) => t.text).slice(0, 4),
        verlauf: { code: "dokumentregel_geaendert", ...spur, zeilen: (nachlauf.zeilen || []).slice(0, 3) },
        hinweis: "aller ET retour dans la meme fonction : le regime d origine est relu a l ecran avant le verdict",
      } };
  },

  // ----------------------------------------------------------
  //  S189 · Stammdaten › Mitarbeiter › ajouter / retirer un Mitarbeiter.
  //
  //  Fiche : « + Mitarbeiter » appelle `neuerMitarbeiterMitSpur()` et trace
  //  `mitarbeiter_angelegt` DES LA CREATION ; « × » pose une question qui dit
  //  ce qui part et ce qui reste, exige le mot LÖSCHEN, puis
  //  `mitarbeiterEntfernen` retire la fiche et le taux horaire, inscrit la
  //  date de sortie dans `sd.austritte`, trace `mitarbeiter_entfernt` avec le
  //  taux, et `verwaltungRepository.mitarbeiterEntfernt` archive les
  //  documents. Toute modification de champ trace `mitarbeiter_geaendert`.
  //
  //  L HOMME RETIRE EST CELUI QUE CETTE FONCTION VIENT DE CREER. Retirer un
  //  des quinze M01 a M15 emporterait son taux horaire, viderait ses cases de
  //  plan futures et archiverait ses papiers : la campagne entiere serait
  //  fausse, et le geste est declare « unwiderruflich » par la boite elle
  //  meme.
  //
  //  ET LA FICHE SURVIT A UN RECHARGEMENT, ce qui fait la difference entre
  //  « React affiche » et « le serveur a garde » (REZEPTE §7.16) : on
  //  recharge apres la creation ET apres le retrait.
  // ----------------------------------------------------------
  "master-mitarbeiter-crud": async (page, o, g) => {
    // 24.09.2026 — LA SEQUENCE FINALE (bloc « master-mitarbeiter-crud JOUE POUR
    // DE VRAI » en fin de fichier) : retirer, puis ajouter, la fiche d un
    // joueur nomme, et relire la fiche d origine apres la restauration de A.
    // Hors sequence, rien ne change : le geste se joue sur la fiche « BE-M3 Crud ».
    const schlussWeg = crudSchlussWeg();
    if (schlussWeg) return CRUD_SCHLUSS[schlussWeg](page, o, g);
    const marke = MA_CRUD(g);
    const vorlaufAn = await verlaufZaehlen(page, o, "mitarbeiter_angelegt");
    const auf = await zumSchirm(page, o, SCHIRM.stamm);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    await toastsHorchen(page);
    await toastsHolen(page);
    let tabelle = await maZeilenLesen(page);
    if (!tabelle.da) return { statut: "BLOCKED", grund: "la table des Mitarbeiter (table.tbl.stamm-mitarbeiter) n est pas rendue" };

    // Un rejeu du meme jour retrouve SA fiche : on la retire d abord, pour
    // que la creation soit vraiment jouee. C est notre objet, pas le monde.
    if (tabelle.zeilen.some((z) => z.name === marke.name)) {
      const alt = await maEntfernen(page, marke.name);
      if (!alt.ok) return { statut: "BLOCKED", lu: { marke: marke.name }, grund: `la fiche d un lauf precedent ne se retire pas : ${alt.grund}` };
      tabelle = await maZeilenLesen(page);
    }
    const anzahlVorher = tabelle.anzahl;

    // 1) « + Mitarbeiter », puis le bapteme sous notre marque.
    const gelegt = await maSichern(page, o, marke.name, null);
    if (!gelegt.ok) return { statut: "BLOCKED", grund: gelegt.grund };
    const toastsAn = await toastsHolen(page);

    // 2) LE SERVEUR A-T-IL GARDE ? On recharge et on relit.
    const wieder = await neuLaden(page, o, SCHIRM.stamm);
    if (!wieder.ok) return { statut: ladeStatut(wieder), lu: { marke: marke.name, sitzung: wieder.sitzung || null }, grund: `le rechargement ne ramene pas aux Stammdaten : ${wieder.grund}` };
    const nachF5 = await warteBis(() => maZeilenLesen(page), (x) => x && x.da, { sekunden: 30, pas: 800 });
    if (!nachF5.ok || !nachF5.letzte.zeilen.some((z) => z.name === marke.name)) {
      return { statut: "FAIL", lu: { marke: marke.name, anzahlVorher, nachF5: nachF5.letzte && nachF5.letzte.anzahl },
        grund: `la fiche « ${marke.name} » a ete posee a l ecran mais ne survit pas au rechargement : l ecriture des`
          + " Stammdaten n est pas arrivee au magasin" };
    }
    const anzahlMit = nachF5.letzte.anzahl;
    const { nachlauf: nachlaufAn, spur: spurAn } = await verlaufZuwachsAbwarten(page, o, "mitarbeiter_angelegt", vorlaufAn, 1);

    // 3) « × » : la question, le mot, et la ligne qui disparait.
    const vorlaufWeg = await verlaufZaehlen(page, o, "mitarbeiter_entfernt");
    const zurueck = await zumSchirm(page, o, SCHIRM.stamm);
    if (!zurueck.ok) return { statut: "FAIL", lu: { marke: marke.name }, grund: `retour aux Stammdaten impossible : ${zurueck.grund}` };
    await toastsHolen(page);
    const geklickt = await maKnopf(page, marke.name, "entfernen");
    if (!geklickt.ok) return { statut: "FAIL", lu: { marke: marke.name }, grund: geklickt.grund };
    const frage = await modalAbwarten(page, 12);
    if (!frage) return { statut: "FAIL", lu: { marke: marke.name }, grund: "« × » n ouvre aucune question : un homme partirait d un doigt qui glisse" };
    if (!frage.wortVerlangt) {
      await modalAbbrechen(page);
      return { statut: "FAIL", lu: { frage },
        grund: "la question du retrait n exige aucun mot a recopier, alors qu elle se dit « unwiderruflich »" };
    }
    if (frage.text.indexOf(marke.name) < 0) {
      await modalAbbrechen(page);
      return { statut: "FAIL", lu: { frage, erwartet: marke.name },
        grund: `la question ne nomme pas la fiche visee (« ${frage.text} ») : la recette annule plutot que de retirer un homme a l aveugle` };
    }
    const weg = await modalBestaetigen(page, { erwartet: marke.name, sekunden: 12 });
    if (!weg.ok) return { statut: "FAIL", lu: { frage }, grund: weg.grund };
    const fort = await warteBis(() => maZeilenLesen(page),
      (x) => x && x.da && !x.zeilen.some((z) => z.name === marke.name), { sekunden: 45, pas: 1200 });
    const toastsWeg = await toastsHolen(page);
    if (!fort.ok) {
      return { statut: "FAIL", lu: { frage: weg.gelesen, jetzt: fort.letzte && fort.letzte.anzahl, toasts: toastsWeg.map((t) => t.text).slice(0, 3) },
        grund: `la fiche « ${marke.name} » est toujours dans la table apres la confirmation` };
    }
    // 01.10.2026 (PLAN-42 fiche 39) : LA TRACE DU RETRAIT, ATTENDUE AVANT LE
    // RECHARGEMENT. Le retrait ecrit `mitarbeiter_entfernt` APRES sa cascade
    // (plan, documents, materiel ; App.jsx l.16080) : recharger des que la
    // ligne a quitte la table pouvait tuer la trace en vol. On l attend par
    // le Verlauf (navigation dans l application, sans rechargement), puis on
    // recharge, puis on la relit : une trace vue avant et perdue apres le
    // rechargement est un defaut de l application, et le motif le dit.
    const vorF5Weg = await verlaufZuwachsAbwarten(page, o, "mitarbeiter_entfernt", vorlaufWeg, 1);

    // 4) et le retrait aussi doit survivre au rechargement.
    const wieder2 = await neuLaden(page, o, SCHIRM.stamm);
    // 24.09.2026 — un rechargement qui ne ramene pas l ecran ne dit pas que la
    // fiche « revient » : il ne dit rien. Le motif du rechargement est rendu.
    if (!wieder2.ok) {
      return { statut: ladeStatut(wieder2), lu: { marke: marke.name, anzahlVorher, anzahlMit, sitzung: wieder2.sitzung || null },
        grund: `le retrait a ete confirme et la ligne a quitte la table, mais le rechargement ne ramene pas aux Stammdaten : ${wieder2.grund}` };
    }
    const nachF5b = wieder2.ok ? await warteBis(() => maZeilenLesen(page), (x) => x && x.da, { sekunden: 30, pas: 800 }) : { ok: false };
    if (!nachF5b.ok || nachF5b.letzte.zeilen.some((z) => z.name === marke.name)) {
      return { statut: "FAIL", lu: { marke: marke.name, anzahlVorher, anzahlMit },
        grund: `la fiche « ${marke.name} » revient apres le rechargement : le retrait n est pas arrive au magasin` };
    }
    const { nachlauf: nachlaufWeg, spur: spurWeg } = await verlaufZuwachsAbwarten(page, o, "mitarbeiter_entfernt", vorlaufWeg, 1,
      { sekunden: vorF5Weg.spur.ok === true ? 60 : 240 });
    const unlesbarCrud = spurUnlesbar(spurAn, "mitarbeiter_angelegt") || spurUnlesbar(spurWeg, "mitarbeiter_entfernt");
    if (unlesbarCrud) {
      return { statut: "BLOCKED", lu: { fiche: marke.name, verlauf: { angelegt: spurAn, entfernt: spurWeg, entfernt_vor_f5: vorF5Weg.spur } }, grund: unlesbarCrud };
    }
    if (vorF5Weg.spur.ok === true && spurWeg.ok === false) {
      return { statut: "FAIL",
        lu: { fiche: marke.name, verlauf: { angelegt: spurAn, entfernt_vor_f5: vorF5Weg.spur, entfernt_nach_f5: spurWeg } },
        grund: "la trace « mitarbeiter_entfernt » etait au Verlauf AVANT le rechargement et n y est plus APRES : le journal n a pas garde"
          + " ce qu il montrait (defaut de l application, pas de la recette)" };
    }
    // LES DEUX ECARTS ETAIENT CALCULES ET JAMAIS JUGES : l ancre rendait PASS
    // en les posant dans `lu`, ou le lecteur les prenait pour une preuve. La
    // fiche fait pourtant de `mitarbeiter_angelegt` (« tracee DES la
    // creation ») et de `mitarbeiter_entfernt` (« avec le taux ») deux etapes.
    if (spurAn.ok === false || spurWeg.ok === false) {
      return { statut: "FAIL",
        lu: { fiche: marke.name, anzahl: { vorher: anzahlVorher, mit: anzahlMit, nachher: nachF5b.letzte.anzahl },
          verlauf: { angelegt: spurAn, entfernt: spurWeg } },
        grund: "la creation et le retrait ont bien eu lieu et survivent tous deux au rechargement, mais le journal ne"
          + ` porte pas leur trace apres ${spurWeg.gewartet_s} s d attente : ` + [spurAn.grund, spurWeg.grund].filter(Boolean).join(" ; ") };
    }

    return { statut: "PASS",
      lu: {
        fiche: marke.name,
        anzahl: { vorher: anzahlVorher, mit: anzahlMit, nachher: nachF5b.letzte.anzahl },
        ueberlebtF5: { angelegt: true, entfernt: true },
        frage: { titel: weg.gelesen.titel, details: weg.gelesen.details, wortVerlangt: weg.gelesen.wortVerlangt },
        wortTor: { vorWort: weg.zustand.vorWort, nachWort: weg.zustand.nachWort },
        toasts: [...toastsAn, ...toastsWeg].map((t) => t.text).slice(0, 4),
        verlauf: {
          angelegt: { code: "mitarbeiter_angelegt", ...spurAn },
          entfernt: { code: "mitarbeiter_entfernt", ...spurWeg, vor_f5: vorF5Weg.spur, zeilen: (nachlaufWeg.zeilen || []).slice(0, 2) },
        },
        hinweis: "l homme cree puis retire est celui de cette recette : la ligne baptisee a ete reconnue par le nom"
          + ` litteral « ${NEUER_MA_NAME} », UNIQUE dans la table, jamais par sa position. Aucun des quinze M01 a M15 de`
          + " la campagne n est approche, leur retrait etant declare unwiderruflich par la boite elle meme.",
      } };
  },

  // ----------------------------------------------------------
  //  S189 · Speicher › libérer les fichiers (LN, AU, Lohn).
  //
  //  Fiche : « Belegt (Dateien gesamt) » est mesure par la reunion de TOUTES
  //  les categories connues avec `state:fileindex` (defaut n°171 corrige) ;
  //  la liberation se fait semaine par semaine pour les LN (question si des LN
  //  ne sont pas « geprüft », puis mot LÖSCHEN) et globalement pour les AU et
  //  les fiches de paie, ces deux dernieres reservees a `vollzugriff`
  //  (master / chefin) ; seul le BINAIRE disparait, « Status & Namen bleiben
  //  erhalten ».
  //
  //  CE QUE L ANCRE JOUE VRAIMENT : la mesure. Le bouton de la carte 💾 est
  //  clique, et les cinq tuiles NAISSENT la ou il n y en avait aucune —
  //  c est un effet pose et relu, la premiere etape de la fiche. On lit
  //  ensuite les semaines de LN, les trois lignes reservees a `vollzugriff`
  //  (la clause « Avant » de la fiche, verifiee par leur PRESENCE sous ce
  //  profil), et on OUVRE la porte de liberation d une semaine — le clic
  //  n ecrit rien, il pose une question — pour la lire et l ANNULER.
  //
  //  CE QUE L ANCRE REFUSE, ET SANS ARMEMENT POSSIBLE : franchir cette porte.
  //  Les fichiers vises sont les Leistungsnachweise, les AU et les fiches de
  //  paie DE LA CAMPAGNE VT2609. Le statut et le nom resteraient, la piece
  //  elle meme serait perdue, et aucun ecran ne la reconstitue. Cette recette
  //  ne peut pas non plus se fabriquer un fichier a liberer : deposer un LN
  //  est un geste du Mitarbeiter ou du LN-Management, pas du Master. Il n y a
  //  donc pas de chemin honnete vers le vert, et on le dit.
  // ----------------------------------------------------------
  "master-speicher-freigeben": async (page, o, g) => {
    const auf = await zumSchirm(page, o, SCHIRM.speicher);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    const start = await warteBis(() => speicherLesen(page), (x) => x && x.da, { sekunden: 30, pas: 700 });
    if (!start.ok) {
      return { statut: "BLOCKED", lu: start.letzte,
        grund: "la carte 💾 « SPEICHER-ÜBERSICHT » n est pas rendue sur l ecran Speicher" };
    }
    const vorher = start.letzte;
    if (!vorher.messKnopf) {
      return { statut: "BLOCKED", lu: vorher, grund: "la carte 💾 n offre pas son bouton de mesure (`.sec-act button.linkbtn`)" };
    }

    // 1) la mesure : un effet pose, et relu la ou il n y avait rien.
    const gemessen = await speicherMessen(page);
    if (!gemessen.ok) return { statut: "BLOCKED", lu: vorher, grund: gemessen.grund };
    const kacheln = await warteBis(() => speicherLesen(page), (x) => x && x.da && x.kacheln.length > 0,
      { sekunden: 90, pas: 1500 });
    if (!kacheln.ok) {
      return { statut: "FAIL", lu: { vorher, jetzt: kacheln.letzte },
        grund: "« Größen messen » ne fait naitre aucune tuile : la reunion de state:fileindex et des categories connues ne rend rien" };
    }
    const nachher = kacheln.letzte;

    // 23.09.2026 — ARME : la liberation pour de bon, derriere la photo A.
    if (SCHARF_SPEICHER) return speicherFreigebenScharf(page, o, { vorher, nachher });

    // 2) la porte de liberation : ouverte, lue, ANNULEE.
    const mitKnopf = nachher.zeilen.filter((z) => z.knopf);
    let tor = null;
    let torOffen = false;
    if (mitKnopf.length) {
      const geklickt = await speicherZeileKnopf(page, 0);
      if (geklickt.ok) {
        const frage = await modalAbwarten(page, 12);
        if (frage) {
          // UNE BOITE QU ON N ARRIVE PAS A FERMER EST UNE PORTE ARMEE POUR LA
          // FONCTION SUIVANTE. `ab.ok` n etait que rapporte ; on insiste
          // maintenant (Abbrechen, puis Echap, qui ferme toute boite sans
          // secret), et on le DIT dans `grund` si la boite tient encore.
          let ab = await modalAbbrechen(page);
          if (!ab.ok) {
            await page.keyboard.press("Escape").catch(() => null);
            const zu = await warteBis(() => page.evaluate(() => !!document.querySelector(".modal-bg")),
              (x) => x === false, { sekunden: 8, pas: 400 });
            ab = { ok: zu.ok, grund: zu.ok ? null : `${ab.grund} — et Echap ne la ferme pas non plus` };
          }
          torOffen = !ab.ok;
          tor = { zeile: geklickt.zeile, knopf: geklickt.text, titel: frage.titel, text: frage.text,
            details: frage.details, wortVerlangt: frage.wortVerlangt, okLabel: frage.okLabel,
            abgebrochen: ab.ok, abbruchGrund: ab.grund || null };
        } else {
          tor = { zeile: geklickt.zeile, knopf: geklickt.text, frage: null,
            warnung: "le bouton de liberation n a ouvert AUCUNE question : un binaire partirait sans confirmation" };
        }
      } else tor = { grund: geklickt.grund };
    }
    const unveraendert = await speicherLesen(page);
    const gleich = JSON.stringify((unveraendert.zeilen || []).map((z) => z.menge))
      === JSON.stringify((nachher.zeilen || []).map((z) => z.menge));

    return { statut: "BLOCKED",
      lu: {
        titel: nachher.titel,
        messung: { knopf: gemessen.text, kachelnVorher: vorher.kacheln.length, kachelnNachher: nachher.kacheln.length,
          kacheln: nachher.kacheln, gewartet_s: kacheln.gewartet_s },
        // 01.10.2026 : le meme filtre que la branche armee (`istWoche`).
        wochen: nachher.zeilen.filter(istWoche),
        weitere: nachher.zeilen.filter((z) => !istWoche(z)),
        ueberschriften: nachher.ueberschriften,
        // « WEITERE DATEIEN » n est rendu que pour `vollzugriff`
        // (["master","chefin"], App.jsx l.9642) : sa presence EST la clause
        // « Avant » de la fiche, verifiee sous ce profil.
        vollzugriff: nachher.ueberschriften.length >= 2,
        leer: nachher.leer, hinweis: nachher.hinweis,
        wartung: nachher.wartung,
        tor,
        torOffen,
        nichtsVeraendert: gleich,
      },
      grund: (torOffen
        ? "⚠ LA BOITE « LN-Dateien endgültig löschen? » EST RESTEE OUVERTE : ni « Abbrechen » ni Echap ne l ont fermee."
          + " RIEN N A ETE ECRIT (tant qu on ne repond pas, la porte n ecrit pas), mais elle doit etre FERMEE A LA MAIN"
          + " avant tout autre geste sur ce poste : une confirmation posee par erreur liberait le binaire d une semaine"
          + " de Leistungsnachweise de la campagne VT2609. — "
        : "")
        + "LA MESURE EST JOUEE ET RELUE (les cinq tuiles de « Belegt (Dateien gesamt) » naissent au clic la ou il n y en"
        + " avait aucune, et les trois lignes reservees a `vollzugriff` sont la sous ce profil), ET LA LIBERATION N EST PAS"
        + " FRANCHIE : la boite de decision est ouverte, lue et annulee. « Dateien freigeben » efface DEFINITIVEMENT le"
        + " binaire des Leistungsnachweise, des AU et des fiches de paie de la campagne VT2609 ; le statut et le nom"
        + " resteraient, et seule une photo prise AVANT rendrait la piece (le binaire vit sous `file:<id>`, que"
        + " sammleBackup emporte et que la restauration reecrit). Le geste complet s arme par"
        + " JOSAN_BE_SPEICHER_FREIGEBEN=1, dans la sequence de fin seulement : il exige la photo A de"
        + " master-backup-herunterladen (fichier d etat, empreinte, fraicheur) et ne libere qu une semaine dont TOUS"
        + " les binaires sont dans cette photo ; master-backup-restaurer les rend ensuite.",
    };
  },
};

// ============================================================
//  24.09.2026 — LA SEQUENCE FINALE : master-mitarbeiter-crud JOUE POUR DE
//  VRAI SUR LA FICHE D UN JOUEUR (be-schluss.mjs, fragment
//  docs/AUTOPILOT/VT2609/BE-SCHLUSS.d/mitarbeiter.json).
//
//  POURQUOI SUR UN JOUEUR. Deux fiches du document ne se jouent que sur un
//  compte dont la FICHE manque ou est NEUVE : mitarbeiter-sans-fiche
//  (« Kein Mitarbeiter-Datensatz », un compte de role mitarbeiter qu aucune
//  fiche ne retrouve) et mitarbeiter-erstlogin (l assistant de bienvenue, qui
//  ne s ouvre que sur une fiche sans `setupOk`). Aucune porte d ecran ne
//  fabrique l un ou l autre sans RETIRER la fiche d un compte invite puis en
//  AJOUTER une neuve : exactement les deux gestes de cette ancre
//  (« + Mitarbeiter », « × »). L ordre du 13.09 est leve pour la SEQUENCE
//  FINALE seulement (photo A, gestes irreversibles, restauration de A,
//  staging seulement) : la fiche d origine revient par la restauration.
//
//  LA CHAINE (rangs du fragment, un be-lauf par etape, --register-nur PASS,FAIL) :
//   ① master · cette ancre, JOSAN_BE_SCHLUSS_FICHE_LOESCHEN=1 : RETIRER
//   ② joueur · mitarbeiter-sans-fiche, JOSAN_V10_SCHLUSSSEQUENZ=spielen
//   ③ master · cette ancre, JOSAN_V10_SCHLUSSSEQUENZ=spielen : AJOUTER
//   ④ joueur · mitarbeiter-erstlogin, spielen
//      … restauration de la photo A (master-backup-restaurer) …
//   ⑤ master · cette ancre, JOSAN_V10_SCHLUSSSEQUENZ=nachlesen : la fiche
//      d origine est-elle revenue ? PASS de l ancre, qui porte ① ET ③.
//   ⑥ joueur · mitarbeiter-sans-fiche puis mitarbeiter-erstlogin (nachlesen)
//  Le joueur est nomme par JOSAN_BE_SCHLUSS_SPIELER (m03 a m15). m01 et m02
//  sont refuses : m01 porte les ancres du profil mitarbeiter, m02 le Tausch
//  et l equipage BE-EL2 que mitarbeiter-fahrgemeinschaft joue dans la MEME
//  fenetre. ① et ③ rendent BLOCKED en disant ce qu ils ont pose et relu (un
//  premier temps) ; be-schluss.mjs (`bilanCode`) ne le compte pas quand ⑤
//  est PASS. Aucune donnee personnelle au fichier d etat : le code du joueur,
//  des comptes, des empreintes courtes, des horodatages, des booleens.
//
//  CE QUE LE RETRAIT EMPORTE, ET POURQUOI LA RESTAURATION LE REND. `del`
//  (App.jsx, `const del=async(i)=>`) retire la fiche de `app:stammdaten`, son
//  taux (registre `sd.austritte`), archive ses Dokumente et Nachweise
//  (`state:verwaltung`, `state:qualis`), fait entfallen ses Freigaben et ses
//  Antraege, rend son vehicule, libere son lit, marque son materiel, et vide
//  les cases de plan STRICTEMENT APRES le jour de la page. Toutes ces cles
//  sont dans la photo A (`sammleBackup` : plan:*, app:*, BACKUP_KEYS). Le
//  compte Supabase (`profiles`) n est PAS touche : son `mitarbeiter_id`
//  designe la fiche d origine, que la restauration rend avec le meme id.
//
//  LA GARDE DE LA PAIE, LUE DANS LA BOITE ET NON SUPPOSEE. La question du
//  retrait ecrit deux comptes : les Schichten futures qui se liberent, et
//  les Schichten gardees sans confirmation. Le retrait n est confirme que si
//  les DEUX valent 0 ; sinon la boite est annulee et le motif dit de choisir
//  un autre joueur. (Mesure du Drehbuch, 24.09 : aucun des quinze n est sans
//  Schicht du 24.09 au 07.10 ; M14 travaille jusqu au 07.10 inclus, M15
//  jusqu au 04.10. Les cases gardees sont PASSEES, la boite l arbitre.)
//
//  LA FICHE NEUVE RETROUVE LE COMPTE PAR SON ADRESSE. Elle nait par
//  « + Mitarbeiter » (`neuerMitarbeiterMitSpur` : id neuf, sans `setupOk`),
//  prend le nom du joueur et l adresse de son compte, lue dans la carte de
//  son profil Chrome (JOSAN-VT2609.json, adresse de test en clair, aucun
//  secret), et `maStartZiel` (src/lib/profil-laden.js) la retrouve par
//  l e-mail puisque l id d origine n existe plus. La colonne « Konto » des
//  Stammdaten (`accOf`, meme regle id OU e-mail) le RELIT cote master.
// ============================================================
const SCHLUSS_PHASE = (() => {
  const v = String(process.env.JOSAN_V10_SCHLUSSSEQUENZ || "").trim().toLowerCase();
  return ["spielen", "nachlesen"].includes(v) ? v : null;
})();
const SCHLUSS_FICHE_LOESCHEN = process.env.JOSAN_BE_SCHLUSS_FICHE_LOESCHEN === "1";
const SCHLUSS_SPIELER = String(process.env.JOSAN_BE_SCHLUSS_SPIELER || "").trim().toLowerCase();
const SCHLUSS_SPIELER_VERBOTEN = ["m01", "m02"];

/** Le chemin que prend l ancre : null hors sequence (le geste ordinaire,
 *  sur la fiche « BE-M3 Crud » de la recette), sinon le maillon arme. */
function crudSchlussWeg() {
  if (SCHLUSS_FICHE_LOESCHEN) return "loeschen";
  if (SCHLUSS_PHASE === "spielen") return "neu";
  if (SCHLUSS_PHASE === "nachlesen") return "nachlesen";
  return null;
}

/** L empreinte de la photo A de CETTE sequence : celle que be-schluss.mjs
 *  inscrit (`schluss.photo_sha`), a defaut celle du fichier d etat. Un carnet
 *  qui en porte une autre vient d une sequence d avant et ne prouve rien. */
const sequenzSha = (stand) => String((stand && stand.schluss && stand.schluss.photo_sha) || (stand && stand.sha256) || "");

/** L heure de la restauration de A inscrite APRES `iso` (par master-2,
 *  `standSchritt({ anker: "master-backup-restaurer" })`, ou par le conducteur,
 *  `schluss.restauriert_am`), ou null. */
function restauriertNach(stand, iso) {
  const l = (Array.isArray(stand && stand.schritte) ? stand.schritte : [])
    .filter((s) => s && s.anker === "master-backup-restaurer" && String(s.am || "") > String(iso || ""))
    .map((s) => String(s.am));
  const s = stand && stand.schluss;
  if (s && s.restauriert === true && String(s.restauriert_am || "") > String(iso || "")) l.push(String(s.restauriert_am));
  return l.length ? l.sort()[l.length - 1] : null;
}

/** Le joueur nomme, sa fiche (nom du monde) et l adresse de son compte (carte
 *  de son profil Chrome). Rien n est devine : sans carte lisible, rien ne part. */
function schlussSpielerPruefen() {
  if (!/^m(0[1-9]|1[0-5])$/.test(SCHLUSS_SPIELER)) {
    return { ok: false, grund: `JOSAN_BE_SCHLUSS_SPIELER vaut « ${SCHLUSS_SPIELER || "(vide)"} » : un joueur de la campagne est attendu (m03 a m15). Rien n a ete touche` };
  }
  if (SCHLUSS_SPIELER_VERBOTEN.includes(SCHLUSS_SPIELER)) {
    return { ok: false, grund: `JOSAN_BE_SCHLUSS_SPIELER vaut « ${SCHLUSS_SPIELER} », refuse : m01 est le joueur par defaut du profil mitarbeiter, m02 celui du Tausch et de l equipage BE-EL2 que mitarbeiter-fahrgemeinschaft joue dans la meme fenetre. Rien n a ete touche` };
  }
  const datei = join(homedir(), "JosanV10", `profil-vt2609-${SCHLUSS_SPIELER}`, "JOSAN-VT2609.json");
  let karte = null;
  try { karte = JSON.parse(readFileSync(datei, "utf8")); } catch (e) {
    return { ok: false, grund: `la carte du profil du joueur (${datei}) ne se lit pas : ${String((e && e.message) || e).slice(0, 120)}. Rien n a ete touche` };
  }
  const konto = String((karte && karte.konto) || "").trim().toLowerCase();
  if (!konto.startsWith(`p-vt2609-${SCHLUSS_SPIELER}@`) || !konto.endsWith("@josan-test.invalid")) {
    return { ok: false, grund: `la carte ${datei} ne porte pas le compte de campagne de ${SCHLUSS_SPIELER} (domaine de test attendu). Rien n a ete touche` };
  }
  const name = maName(SCHLUSS_SPIELER);
  if (!name || name === SCHLUSS_SPIELER) return { ok: false, grund: `le monde VT2609 ne nomme pas ${SCHLUSS_SPIELER}. Rien n a ete touche` };
  return { ok: true, kurz: SCHLUSS_SPIELER, name, konto };
}

/** La porte commune : l hote, et, pour ce qui detruit, la photo A. */
function schlussTor(page, { zerstoerung = false } = {}) {
  const wache = stagingWache(page);
  if (!wache.ok) return { ok: false, grund: wache.grund };
  if (zerstoerung) {
    const photo = photoAusStand({ fuerZerstoerung: true });
    if (!photo.ok) return { ok: false, grund: `la photo A ne couvre pas ce geste : ${photo.grund}. Rien n a ete touche` };
    return { ok: true, photo: { sha: String(photo.sha).slice(0, 16) } };
  }
  return { ok: true };
}

/** LA SIGNATURE D UNE FICHE, SANS UNE DONNEE EN CLAIR. Le nom ne distingue
 *  pas la fiche d origine de la fiche neuve (elles portent le meme) ; son
 *  Startpunkt, si : la fiche du monde en porte un, la fiche neuve nait vide
 *  (`start:""`). On n en garde qu une empreinte courte (sha256, 12 signes),
 *  jamais l adresse. Le champ est le SECOND `input.inp.cell` de la ligne
 *  (App.jsx, table `stamm-mitarbeiter` : Name, Startpunkt, Telefon, …). */
const zeileSignatur = async (page, name) => {
  const roh = await page.evaluate((nom) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const tr = [...document.querySelectorAll("table.tbl.stamm-mitarbeiter tbody tr[data-ma]")]
      .filter((x) => nu(x.getAttribute("data-ma")) === nu(nom));
    if (tr.length !== 1) return { zeilen: tr.length };
    const felder = [...tr[0].querySelectorAll("input.inp.cell")];
    const start = felder[1] ? String(felder[1].value || "") : null;
    return { zeilen: 1, start };
  }, name).catch(() => ({ zeilen: -1 }));
  if (roh.zeilen !== 1 || roh.start === null) return { zeilen: roh.zeilen, start_leer: null, start_sig: null };
  return { zeilen: 1, start_leer: !roh.start.trim(),
    start_sig: createHash("sha256").update(roh.start.trim()).digest("hex").slice(0, 12) };
};

/** 01.10.2026 (clause 310, PLAN-42 fiches 4 et 11) : LA LISTE DES COMPTES EST
 *  UN FAIT A ATTENDRE.
 *
 *  MESURE (fenetre du 26.09, sortie 07-master-master-mitarbeiter-crud.json) :
 *  BLOCKED « la colonne Konto ne relie cette fiche a aucun compte » sur la
 *  ligne « M14 Stefan Huber », `konto.da: false`. La colonne vient de
 *  `loadKonten` (App.jsx l.16146 a 16148), un appel serveur lance au montage
 *  de Stammdaten ; avant sa reponse, `konten` est vide et CHAQUE ligne montre
 *  « Einladen » (bouton ouvert). La recette n attendait que des lignes.
 *  La liste est donc chargee quand une ligne au moins porte son statut
 *  (`span.konto-st`), ou quand l ecran DIT qu elle n a pas pu etre lue (les
 *  boutons « Einladen » fermes avec un motif, `kontenFehler`). Borne 60 s. */
export const kontenGeladen = (x) => !!(x && x.da && x.anzahl > 0
  && (x.zeilen.some((z) => z.konto && z.konto.da) || x.zeilen.some((z) => z.konto && z.konto.einladenZu && z.konto.titel)));

/** L etat de la colonne « Konto » des fiches de campagne m03 a m15, pour `lu` :
 *  le nom de la fiche (nom du monde d essai), le statut lu, l adresse presente
 *  ou non (jamais l adresse). Il dit au pupitre quel joueur est relie. */
export function kontoUebersicht(tab, nameVon = maName) {
  const zeilen = (tab && tab.zeilen) || [];
  const aus = [];
  for (let n = 3; n <= 15; n++) {
    const kurz = `m${String(n).padStart(2, "0")}`;
    const name = nameVon(kurz);
    const z = zeilen.filter((y) => y.name === name);
    aus.push({ kurz, name, zeilen: z.length,
      konto: z.length === 1 ? (z[0].konto && z[0].konto.da ? (z[0].konto.zeichen || "?") : "aucun") : null,
      mail: z.length === 1 ? !!z[0].mail : null });
  }
  return aus;
}

/** La table relue jusqu a ce qu elle porte des lignes ET la liste des
 *  comptes, et les lignes du joueur. */
async function schlussZeilen(page, name) {
  const t = await warteBis(() => maZeilenLesen(page), kontenGeladen, { sekunden: 60, pas: 900 });
  const tab = t.letzte || { da: false, zeilen: [], anzahl: 0 };
  return { tab, konten_geladen: !!t.ok, treffer: (tab.zeilen || []).filter((z) => z.name === name) };
}

const CRUD_SCHLUSS = {
  // ① RETIRER, PAR L ECRAN, LA FICHE DU JOUEUR (premier temps).
  loeschen: async (page, o) => {
    const tor = schlussTor(page, { zerstoerung: true });
    if (!tor.ok) return { statut: "BLOCKED", grund: `SEQUENCE FINALE (retirer) : ${tor.grund}` };
    const sp = schlussSpielerPruefen();
    if (!sp.ok) return { statut: "BLOCKED", grund: `SEQUENCE FINALE (retirer) : ${sp.grund}` };
    const stand = standLesen() || {};
    const sha = sequenzSha(stand);
    const alt = stand.schluss_ma_fiche && stand.schluss_ma_fiche.photo_sha === sha ? stand.schluss_ma_fiche : null;
    const auf = await zumSchirm(page, o, SCHIRM.stamm);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    const { tab, treffer, konten_geladen } = await schlussZeilen(page, sp.name);
    if (!tab.da) return { statut: "BLOCKED", grund: "la table des Mitarbeiter (table.tbl.stamm-mitarbeiter) n est pas rendue" };
    if (!konten_geladen) {
      return { statut: "BLOCKED", lu: { konten: kontoUebersicht(tab) },
        grund: "la liste des comptes (colonne « Konto » de Stammdaten) n est pas venue en 60 s : aucune ligne ne porte de statut, et l ecran ne dit pas d echec de lecture. Rien n a ete touche" };
    }
    if (!treffer.length) {
      if (alt && alt.spieler === sp.kurz && alt.phase === "geloescht") {
        return { statut: "BLOCKED", lu: { spieler: sp.kurz, anzahl: tab.anzahl, geloescht_am: alt.geloescht_am },
          grund: "SEQUENCE FINALE, PREMIER TEMPS (retirer) DEJA JOUE ET RELU dans cette sequence : la fiche est ABSENTE de la table. Le verdict tombe au second temps (nachlesen)" };
      }
      return { statut: "BLOCKED", lu: { spieler: sp.kurz, anzahl: tab.anzahl },
        grund: `SEQUENCE FINALE (retirer) : aucune ligne « ${sp.name} » dans Stammdaten, et le fichier d etat ne dit pas que cette sequence l a retiree : rien a retirer, rien n a ete touche` };
    }
    if (treffer.length > 1) return { statut: "BLOCKED", grund: `${treffer.length} lignes portent le nom « ${sp.name} » : la recette ne choisit pas laquelle retirer` };
    if (alt && alt.spieler === sp.kurz && ["neu_vor_f5", "neu"].includes(alt.phase)) {
      return { statut: "BLOCKED", grund: "le fichier d etat dit que cette sequence a DEJA rendu une fiche neuve a ce joueur : la retirer maintenant defairait le maillon ③, pas le ①. Rien n a ete touche" };
    }
    const zeile = treffer[0];
    if (!zeile.konto || !zeile.konto.da) {
      const konten = kontoUebersicht(tab);
      const verbunden = konten.filter((k) => k.konto && k.konto !== "aucun").map((k) => k.kurz);
      return { statut: "BLOCKED", lu: { zeile, konten },
        grund: "la colonne « Konto » ne relie cette fiche a aucun compte (`accOf`, id ou e-mail), la liste des comptes etant chargee : ce n est pas la fiche d un joueur connecte."
          + ` Joueurs dont la fiche est reliee (m03 a m15) : ${verbunden.length ? verbunden.join(", ") : "aucun"} ; choisir JOSAN_BE_SCHLUSS_SPIELER parmi eux. Rien n a ete touche` };
    }
    const anzahlVorher = tab.anzahl;
    const sig = await zeileSignatur(page, sp.name);
    if (sig.zeilen !== 1 || !sig.start_sig) {
      return { statut: "BLOCKED", lu: { sig },
        grund: "la fiche du joueur ne porte pas de Startpunkt lisible : sans lui, la relecture d apres la restauration ne saurait pas distinguer la fiche d origine de la fiche neuve. Rien n a ete touche" };
    }
    const vorlauf = await verlaufZaehlen(page, o, "mitarbeiter_entfernt");
    const zurueck = await zumSchirm(page, o, SCHIRM.stamm);
    if (!zurueck.ok) return { statut: "BLOCKED", grund: `retour aux Stammdaten impossible : ${zurueck.grund}` };
    const geklickt = await maKnopf(page, sp.name, "entfernen");
    if (!geklickt.ok) return { statut: "BLOCKED", grund: geklickt.grund };
    const frage = await modalAbwarten(page, 12);
    if (!frage) return { statut: "FAIL", grund: "« × » n ouvre aucune question sur la fiche d un homme : un homme partirait d un doigt qui glisse" };
    if (!frage.wortVerlangt || frage.text.indexOf(sp.name) < 0) {
      await modalAbbrechen(page);
      return { statut: frage.wortVerlangt ? "BLOCKED" : "FAIL", lu: { frage },
        grund: frage.wortVerlangt ? `la question ne nomme pas « ${sp.name} » : annulee, rien n a ete touche`
          : "la question du retrait n exige aucun mot a recopier, alors qu elle se dit « unwiderruflich »" };
    }
    // LA GARDE DE LA PAIE : les deux comptes de la boite, et eux seuls, sont
    // des chiffres (la phrase qui les precede n en porte aucun, dans les six
    // langues). Plan futur libere ET Schichten gardees sans confirmation : 0.
    const zahlen = (String(frage.details || "").match(/\d+/g) || []).map(Number);
    if (zahlen.length < 2 || zahlen[0] !== 0 || zahlen[1] !== 0) {
      const ab = await modalAbbrechen(page);
      return { statut: "BLOCKED", lu: { frage, zahlen, annulee: ab.ok },
        grund: `la boite annonce ${zahlen[0] ?? "?"} Schicht(en) de plan futures a liberer et ${zahlen[1] ?? "?"} Schicht(en) gardees sans confirmation : `
          + "ce retrait toucherait le plan ou la paie au-dela de ce que la photo A rend sans bruit. La boite a ete ANNULEE ; choisir un autre joueur (JOSAN_BE_SCHLUSS_SPIELER)" };
    }
    const basis = { photo_sha: sha, spieler: sp.kurz, anzahl_vorher: anzahlVorher, mail_vorher_leer: !zeile.mail, start_sig: sig.start_sig };
    standSchreiben({ schluss_ma_fiche: { ...basis, phase: "vor_klick", am: new Date().toISOString() } });
    const weg = await modalBestaetigen(page, { erwartet: sp.name, sekunden: 12 });
    if (!weg.ok) return { statut: "FAIL", lu: { frage }, grund: `la confirmation du retrait n a pas abouti : ${weg.grund}` };
    const fort = await warteBis(() => maZeilenLesen(page), (x) => x && x.da && !x.zeilen.some((z) => z.name === sp.name),
      { sekunden: 240, pas: 1200 });
    if (!fort.ok) return { statut: "FAIL", lu: { frage: weg.gelesen }, grund: `la fiche « ${sp.name} » est toujours dans la table 240 s apres la confirmation` };
    // 01.10.2026 (PLAN-42 fiche 39) : la trace du retrait attendue AVANT le
    // rechargement (elle s ecrit apres la cascade), puis relue apres lui.
    const vorF5 = await verlaufZuwachsAbwarten(page, o, "mitarbeiter_entfernt", vorlauf, 1);
    const f5 = await neuLaden(page, o, SCHIRM.stamm);
    const nach = f5.ok ? await warteBis(() => maZeilenLesen(page), (x) => x && x.da && x.anzahl > 0, { sekunden: 60, pas: 800 }) : { ok: false };
    if (!nach.ok) return { statut: "BLOCKED", grund: `retour aux Stammdaten apres rechargement impossible : ${f5.grund || "table absente"}` };
    if (nach.letzte.zeilen.some((z) => z.name === sp.name)) {
      return { statut: "FAIL", grund: `la fiche « ${sp.name} » revient apres le rechargement : le retrait n est pas arrive au magasin` };
    }
    const { spur } = await verlaufZuwachsAbwarten(page, o, "mitarbeiter_entfernt", vorlauf, 1, { sekunden: vorF5.spur.ok === true ? 60 : 240 });
    const loeschen = { zahlen, wortVerlangt: weg.gelesen.wortVerlangt, wortTor: weg.zustand,
      anzahl: { vorher: anzahlVorher, nachher: nach.letzte.anzahl }, ueberlebtF5: true,
      verlauf: { code: "mitarbeiter_entfernt", ok: spur.ok, wie: spur.wie, zuwachs: spur.zuwachs, neueKopf: spur.neueKopf,
        gewartet_s: spur.gewartet_s, vor_f5: { ok: vorF5.spur.ok, gewartet_s: vorF5.spur.gewartet_s } } };
    standSchreiben({ schluss_ma_fiche: { ...basis, phase: "geloescht", geloescht_am: new Date().toISOString(), loeschen } });
    standSchritt({ anker: "master-mitarbeiter-crud", schluss: "loeschen", spieler: sp.kurz });
    if (spur.ok === false) {
      return { statut: "FAIL", lu: { spieler: sp.kurz, loeschen },
        grund: `le retrait a eu lieu et survit au rechargement, mais le journal n en porte pas la trace : ${spur.grund}` };
    }
    return { statut: "BLOCKED", lu: { spieler: sp.kurz, fiche: sp.name, photo: tor.photo, loeschen },
      grund: "SEQUENCE FINALE, PREMIER TEMPS (retirer) JOUE ET RELU : la question a nomme la fiche et annonce 0 Schicht future et 0 non confirmee, "
        + "le mot a ete recopie, la fiche est ABSENTE apres rechargement et le journal porte « mitarbeiter_entfernt ». "
        + "Le verdict de l ancre tombe au second temps (nachlesen), avec l ajout (③) et la fiche d origine relue apres la restauration de A" };
  },

  // ③ AJOUTER UNE FICHE NEUVE, POUR LE MEME COMPTE (sans `setupOk`).
  neu: async (page, o) => {
    const tor = schlussTor(page, { zerstoerung: true });
    if (!tor.ok) return { statut: "BLOCKED", grund: `SEQUENCE FINALE (ajouter) : ${tor.grund}` };
    const sp = schlussSpielerPruefen();
    if (!sp.ok) return { statut: "BLOCKED", grund: `SEQUENCE FINALE (ajouter) : ${sp.grund}` };
    const stand = standLesen() || {};
    const sha = sequenzSha(stand);
    const alt = stand.schluss_ma_fiche || null;
    if (!alt || alt.photo_sha !== sha || alt.spieler !== sp.kurz || !["geloescht", "neu_vor_f5", "neu"].includes(alt.phase)) {
      return { statut: "BLOCKED",
        grund: `SEQUENCE FINALE (ajouter) : le retrait de la fiche de ${sp.kurz} (① de cette ancre, JOSAN_BE_SCHLUSS_FICHE_LOESCHEN=1) n est pas inscrit au fichier d etat de CETTE sequence `
          + `(phase lue : « ${(alt && alt.phase) || "aucune"} ») : une fiche neuve ne se pose pas a cote de l ancienne. Rien n a ete touche` };
    }
    if (alt.phase === "neu") {
      return { statut: "BLOCKED", lu: { spieler: sp.kurz, neu_am: alt.neu_am },
        grund: "SEQUENCE FINALE, PREMIER TEMPS (ajouter) DEJA JOUE ET RELU dans cette sequence : le verdict tombe au second temps (nachlesen)" };
    }
    const auf = await zumSchirm(page, o, SCHIRM.stamm);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const frei = await keineModaleOffen(page);
    if (!frei.ok) return { statut: "BLOCKED", lu: frei.gelesen, grund: frei.grund };
    const { tab, treffer } = await schlussZeilen(page, sp.name);
    if (!tab.da) return { statut: "BLOCKED", grund: "la table des Mitarbeiter n est pas rendue" };
    if (treffer.length && alt.phase !== "neu_vor_f5") {
      return { statut: "BLOCKED", lu: { treffer: treffer.length },
        grund: `la table porte deja ${treffer.length} ligne(s) « ${sp.name} » alors que cette sequence a retire la fiche : une autre fenetre ecrit les Stammdaten. Rien n a ete pose` };
    }
    const vorlauf = await verlaufZaehlen(page, o, "mitarbeiter_angelegt");
    const zurueck = await zumSchirm(page, o, SCHIRM.stamm);
    if (!zurueck.ok) return { statut: "BLOCKED", grund: `retour aux Stammdaten impossible : ${zurueck.grund}` };
    let schon = treffer.length === 1;
    if (!schon) {
      const gelegt = await maSichern(page, o, sp.name, sp.konto);
      if (!gelegt.ok) return { statut: "FAIL", grund: `la fiche neuve ne se pose pas : ${gelegt.grund}` };
      standSchreiben({ schluss_ma_fiche: { ...alt, phase: "neu_vor_f5", am: new Date().toISOString() } });
    }
    // LE FAIT : apres rechargement, UNE ligne a ce nom, avec l adresse du
    // compte, et la colonne « Konto » qui la RELIE au compte (`accOf`).
    const f5 = await neuLaden(page, o, SCHIRM.stamm);
    if (!f5.ok) return { statut: "BLOCKED", grund: `retour aux Stammdaten apres rechargement impossible : ${f5.grund}` };
    const rel = await warteBis(() => maZeilenLesen(page), (x) => {
      if (!x || !x.da) return false;
      const t = x.zeilen.filter((z) => z.name === sp.name);
      return t.length === 1 && String(t[0].mail || "").toLowerCase() === sp.konto && !!(t[0].konto && t[0].konto.da);
    }, { sekunden: 240, pas: 1500 });
    const z = rel.letzte && rel.letzte.da ? rel.letzte.zeilen.filter((y) => y.name === sp.name) : [];
    if (!rel.ok) {
      return { statut: "FAIL", lu: { zeilen: z.map((y) => ({ mail_ist_konto: String(y.mail || "").toLowerCase() === sp.konto, konto: y.konto })) },
        grund: `apres rechargement, la fiche neuve « ${sp.name} » n est pas relue avec l adresse de son compte ET la colonne « Konto » renseignee (${z.length} ligne(s)) : le compte ne la retrouverait pas` };
    }
    const { spur } = await verlaufZuwachsAbwarten(page, o, "mitarbeiter_angelegt", vorlauf, schon ? 0 : 1);
    const neu = { schon_da: schon, mail_ist_konto: true, konto: { zeichen: z[0].konto.zeichen, knoepfe: (z[0].konto.knoepfe || []).length },
      anzahl: rel.letzte.anzahl, ueberlebtF5: true,
      verlauf: { code: "mitarbeiter_angelegt", ok: spur.ok, wie: spur.wie, zuwachs: spur.zuwachs, neueKopf: spur.neueKopf } };
    standSchreiben({ schluss_ma_fiche: { ...alt, phase: "neu", neu_am: new Date().toISOString(), neu } });
    standSchritt({ anker: "master-mitarbeiter-crud", schluss: "neu", spieler: sp.kurz });
    if (spur.ok === false) {
      return { statut: "FAIL", lu: { spieler: sp.kurz, neu },
        grund: `la fiche neuve est posee et relue, mais le journal n en porte pas la naissance : ${spur.grund}` };
    }
    return { statut: "BLOCKED", lu: { spieler: sp.kurz, fiche: sp.name, photo: tor.photo, neu,
      setupOk: "absent par construction (`neuerMitarbeiterMitSpur` ne pose que id, name, start, tel, email) : l assistant de bienvenue s ouvrira chez le joueur" },
    grund: "SEQUENCE FINALE, PREMIER TEMPS (ajouter) JOUE ET RELU : « + Mitarbeiter » a pose la fiche, baptisee au nom du joueur et a l adresse de son compte, "
      + "relue apres rechargement avec la colonne « Konto » qui la relie au compte, et le journal porte « mitarbeiter_angelegt ». "
      + "Le verdict de l ancre tombe au second temps (nachlesen)" };
  },

  // ⑤ APRES LA RESTAURATION : LA FICHE D ORIGINE EST-ELLE REVENUE ? PASS de
  //    l ancre, qui porte les deux premiers temps.
  nachlesen: async (page, o) => {
    const tor = schlussTor(page);
    if (!tor.ok) return { statut: "BLOCKED", grund: `SEQUENCE FINALE (relecture) : ${tor.grund}` };
    const sp = schlussSpielerPruefen();
    if (!sp.ok) return { statut: "BLOCKED", grund: `SEQUENCE FINALE (relecture) : ${sp.grund}` };
    const stand = standLesen() || {};
    const alt = stand.schluss_ma_fiche || null;
    if (!alt || alt.photo_sha !== sequenzSha(stand) || alt.spieler !== sp.kurz || !alt.geloescht_am || !alt.loeschen) {
      return { statut: "BLOCKED", grund: "SEQUENCE FINALE (relecture) : le fichier d etat ne porte aucun retrait de fiche joue par CETTE sequence : il n y a rien a relire" };
    }
    if (alt.phase !== "neu" && alt.phase !== "nachgelesen") {
      return { statut: "BLOCKED", lu: { phase: alt.phase },
        grund: "SEQUENCE FINALE (relecture) : l ajout de la fiche neuve (③) n a pas ete relu dans cette sequence : l ancre (ajouter / retirer) n est pas prouvee en entier" };
    }
    const wann = restauriertNach(stand, alt.neu_am || alt.geloescht_am);
    if (!wann) {
      return { statut: "BLOCKED", lu: { geloescht_am: alt.geloescht_am, neu_am: alt.neu_am },
        grund: "SEQUENCE FINALE (relecture) : aucune restauration de la photo A n est inscrite APRES les deux premiers temps : relire maintenant ne prouverait pas le retour" };
    }
    const auf = await zumSchirm(page, o, SCHIRM.stamm);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const rel = await warteBis(() => maZeilenLesen(page), (x) => {
      if (!x || !x.da) return false;
      const t = x.zeilen.filter((z) => z.name === sp.name);
      return t.length === 1 && !!(t[0].konto && t[0].konto.da);
    }, { sekunden: 240, pas: 1500 });
    const tab = rel.letzte || { zeilen: [], anzahl: 0 };
    const t = (tab.zeilen || []).filter((z) => z.name === sp.name);
    const sig = t.length === 1 ? await zeileSignatur(page, sp.name) : { start_sig: null };
    const lu = { spieler: sp.kurz, fiche: sp.name, retirer: alt.loeschen, ajouter: alt.neu,
      restauriert_am: wann, anzahl: { vor_der_sequenz: alt.anzahl_vorher, jetzt: tab.anzahl }, zeilen: t.length,
      konto: t[0] ? t[0].konto : null, mail_leer: t[0] ? !t[0].mail : null, mail_vorher_leer: !!alt.mail_vorher_leer,
      start_sig_gleich: !!(sig.start_sig && sig.start_sig === alt.start_sig) };
    if (!rel.ok) return { statut: "FAIL", lu, grund: `apres la restauration de A, la table ne porte pas UNE fiche « ${sp.name} » reliee a son compte (${t.length} ligne(s)) : la fiche d origine n est pas revenue` };
    if (Number(tab.anzahl) !== Number(alt.anzahl_vorher)) {
      return { statut: "FAIL", lu, grund: `la table compte ${tab.anzahl} fiches apres la restauration, ${alt.anzahl_vorher} avant la sequence : la fiche neuve ou une autre est restee` };
    }
    if (!!alt.mail_vorher_leer !== !t[0].mail || !lu.start_sig_gleich) {
      return { statut: "FAIL", lu, grund: "la fiche relue n a pas la signature de celle d avant la sequence (adresse e-mail vide ou renseignee, empreinte du Startpunkt) : c est la fiche NEUVE qui est restee, pas celle d origine" };
    }
    standSchreiben({ schluss_ma_fiche: { ...alt, phase: "nachgelesen", nachgelesen_am: new Date().toISOString() } });
    standSchritt({ anker: "master-mitarbeiter-crud", schluss: "nachlesen", spieler: sp.kurz });
    lu.hinweis = "retirer (①) et ajouter (③) ont ete poses, relus apres rechargement et traces au journal sur la fiche d un joueur de la campagne, "
      + "pendant la fenetre de la sequence finale ; la restauration de A a rendu la fiche d origine (meme nombre de fiches, meme signature, compte relie)";
    return { statut: "PASS", lu };
  },
};
