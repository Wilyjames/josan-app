// ============================================================
//  BLOC BE · einsatzleiter · lot 2 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S28  einsatzleiter-plan-semaine-copier  Wochenplan — copier la semaine (+7 jours)
//   S29  einsatzleiter-plan-material-auto  Wochenplan › Kasten — Material posé et colonne « mit Auto »
//   S29  einsatzleiter-plan-stellungnahme-banner  Wochenplan › Kasten — bandeau Stellungnahme ouverte
//   S29  einsatzleiter-plan-fuhrpark-lecture  Fuhrpark — lire véhicules et Führerscheine en planifiant
//   S29  einsatzleiter-quartal-bilanz-lecture  Wochen-Übersicht & Wochenbilanz — lecture, huit blocs sur neuf
//   S30  einsatzleiter-unbest-board-lecture  Bestätigungen › Unbestätigt-Board — qui n'a pas confirmé
//   S30  einsatzleiter-unbest-erinnern  Bestätigungen — relancer tous les non-confirmés (⏰ Alle erinnern)
//   S30  einsatzleiter-unbest-rueckmeldung-erfassen  Bestätigungen — saisir une réponse au nom du Mitarbeiter (stellvertretend)
//   S31  einsatzleiter-unbest-valider  Bestätigungen — Validieren & übernehmen (appliquer une réponse recueillie)
//   S31  einsatzleiter-unbest-verwerfen  Bestätigungen — Verwerfen une réponse (écarter, motif obligatoire)
// ============================================================
//
//  ------------------------------------------------------------
//  LA CHAINE DE CE LOT, ET POURQUOI ELLE EST DANS CET ORDRE.
//
//  Les cinq fonctions « Bestätigungen » n ont d objet que s il reste des
//  hommes QUI N ONT PAS ENCORE CONFIRME, et « mit Auto », le Material et la
//  Stellungnahme n ont de sens que sur un Kasten qui porte un homme. La
//  campagne des quatorze jours a ete jouee jusqu au bout : sur les semaines
//  du 24.09 au 07.10 tout le monde a repondu. La precondition se FABRIQUE
//  donc a l ecran, et c est la regle du 13.09 qui dit comment : le lot pose
//  SON PROPRE OBJET, marque a son nom, et le relit ; il ne touche jamais un
//  objet de la campagne de facon irreversible ; rejoue, il reconnait son
//  fait d hier au lieu de le dupliquer.
//  (24.09.2026 : « tout le monde a repondu » est FAUX sur la semaine du
//  geste. Tour 4, board du 05.10-11.10 : M01 et M02 attendaient encore une
//  Schicht de la campagne. D ou `farbenLesen` : ces hommes ne se posent pas
//  sur notre Kasten, et « ⏰ Alle erinnern » ne se joue pas tant qu ils
//  attendent.)
//
//  LA SEMAINE DE TRAVAIL EST CELLE DU GESTE (`g.tag`, l horloge de test :
//  le 07.10.2026), c est-a-dire la semaine du 05.10 au 11.10 — une semaine
//  que le selecteur OFFRE et qui porte des Schichten VT2609 (lundi 05.10 et
//  mardi 06.10 dans le monde joue ; rien du monde apres le 07.10). Le
//  Kasten du lot, « BE-EL2 Probekasten <jour du geste> », se pose sur le
//  PREMIER JOUR QUI SUIT le jour du geste (jeudi 08.10, colonne 3) : ses
//  Schichten sont A VENIR (la saisie d une reponse n exige alors aucun
//  motif, la relance a un sens), la colonne ne porte aucune carte du monde,
//  et elle n est ni la colonne du lot 1 (le jour du geste) ni son second
//  jour (+2). Les hommes qu on y pose sont des hommes du monde, libres ce
//  jour la ; chacun recoit par la une Schicht « offen », et c est elle que
//  le board des non confirmes montre.
//
//   1. copier la derniere semaine — l ancre 1 telle que sa fiche la decrit,
//      jugee sur SES faits ; la semaine copiee n est PLUS la semaine de
//      travail du lot (voir ci-dessous pourquoi) ;
//   2. mit Auto + Material, sur le Kasten du lot ;
//   3. bandeau Stellungnahme, sur le meme Kasten (l affaire se pose d abord
//      a l ecran « Notation & Stellungnahme », qui est dans son menu) ;
//   4. et 5. deux lectures pures (Fuhrpark, Wochen-Übersicht & Bilanz) ;
//   6. a 10. le board des non confirmes de la semaine du geste, sur les
//      hommes du Kasten du lot et sur eux seuls.
//
//  Chaque fonction est NEANMOINS autonome : `arbeitsWoche()` retrouve la
//  semaine du geste dans le selecteur, `arbeitsKasten()` retrouve le Kasten
//  du lot par son nom et le pose s il manque. Le pupitre peut donc rejouer
//  une ancre seule.
//
//  POURQUOI LA SEMAINE COPIEE NE PORTE PLUS LE LOT (17.09.2026, 2e tour).
//  Le lot copiait la derniere semaine du selecteur et travaillait sur la
//  copie. Au premier tour, la copie de 05.10-11.10 a donne 12.10-18.10 et
//  tout a passe. Au second, la copie de CETTE copie a donne 19.10-25.10
//  (le toast le dit, sept semaines au selecteur) — et des l ancre suivante
//  la semaine n etait plus dans le selecteur : sept BLOCKED d un coup, sur
//  les quantiemes [19..25]. Le selecteur (App.jsx:2021-2038, `WeekPicker`)
//  rend `data.weeks` tel quel ; cette liste est REMPLACEE par l index du
//  serveur a chaque relecture complete (App.jsx:1086-1100 : `tout ||
//  key === "plan:index"`, le filet des 15 s et chaque `visibilitychange`),
//  et une semaine que `persistAll` (App.jsx:1356) n a pas reussi a inscrire
//  dans `plan:index` en sort sans un mot. Travailler sur une semaine qui
//  n existe que par une ecriture de la recette, c est travailler sur un
//  objet que le serveur peut reprendre a tout moment ; et une semaine de
//  plus a chaque tour, apres le cahier, n est de toute facon pas « le fait
//  d hier reconnu ». La semaine du geste, elle, est offerte par le
//  selecteur avant que le lot ne fasse quoi que ce soit.
//
//  ------------------------------------------------------------
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE.
//
//   · la copie : `.plan-toolbar` > bouton « Woche kopieren → +7 Tage » →
//     `copyWeek(wi,tuerFuerName)` (App.jsx:1588-1626, 6761). Le toast rend
//     « Woche kopiert → <tag> » et, s il y a des ecartes, « · ⛔ <nom> … ».
//     LE BOUTON NE SE PREND PLUS PAR SA PLACE : quatre boutons de cette barre
//     portent `btn-ghost` (copie, Drucken, Plan als PDF, Excel) et les deux
//     premiers sont voisins ; « premier btn-ghost » designait « Drucken »
//     des que le libelle traduit echappait au motif, ouvrait la boite
//     d impression du navigateur pilote et rendait un rouge faux. On vise
//     donc le DESSIN de l icone, qu aucune langue ne traduit : `I.copy`
//     (App.jsx:428) est le seul de la barre a porter
//     `<rect x=9 y=9 width=12 height=12>`, et `I.print` (App.jsx:427) est
//     reconnu pour etre ecarte (`<path d="M6 9V3h12v6">`) ;
//   · UN POSTE OUVERT NE SE LIT PAS SUR UN NOM VIDE. La carte de la mosaique
//     rend le poste a pourvoir EN TOUTES LETTRES : `<b>{t.nm||tt("(offen)")}
//     </b>` (App.jsx:3872). Compter les noms vides rendait donc toujours
//     zero, et choisir un Kasten sur « il y a un nom » retenait une carte
//     entierement vide. Le compte juste est celui que la carte affiche
//     elle-meme, en CHIFFRES : `.wm-conf` rend « confirmes / POURVUS »
//     (App.jsx:3875, `names = team.map(t=>t.nm).filter(Boolean)`), et le
//     nombre de `.wm-crow` est le nombre de postes. Postes ouverts =
//     `.wm-crow` moins le denominateur de `.wm-conf` ;
//   · « mit Auto » : `td.k2-auto input[type=checkbox]` de la ligne d equipe
//     → `setP(bi,pi,d,"auto",…)` par la branche `mutAuto` (App.jsx:6594,
//     4670, 5727) ; la carte de la mosaique le redit par `.wm-car` (🚗,
//     App.jsx:3600) ;
//   · le Material : le `button.btn-addp` de la section du jour qui n est PAS
//     dans `.k2-teamwrap` (le premier, lui, est « + Mitarbeiter »,
//     App.jsx:6600) → `addMat` → `mutMat`, refus nomme si le mois est clos
//     (`matSperrt`, App.jsx:4716-4723) ; la ligne vit dans
//     `table.k2-team.k2-mat` (App.jsx:6654) ;
//   · le bandeau : `.wchip.amber` « ✍ Stellungnahme offen (N) »
//     (App.jsx:5823-5834) et `<StellungnahmeBanner>` =
//     `.k2-strip.st-banner` (StellungnahmeBanner.jsx:27-35) ;
//   · le menu Fuhrpark : `DISPO_ALLOW.einsatzleiter` (roles.js:191) porte
//     neuf des onze vues ; « fzversicherung » et « fzkosten » manquent —
//     les deux seuls ecrans du groupe qui portent des euros ;
//   · la Wochenbilanz : `showSec` (App.jsx:7508) filtre sur
//     `bilanzAbschnitte(drole)` ; `BILANZ_SECS.einsatzleiter` (roles.js:600)
//     rend 01,02,03,05,06,07,08,09 — TOUT SAUF le bloc 04, celui des euros ;
//   · le board : `UnbestaetigtBoard.jsx` en entier (lignes `.ub-row`, file
//     de validation `.ub-rk`, historique `.ub-hist-i`).
//
//  LES SELECTEURS AVANT LES LIBELLES. Le compte de l Einsatzleitung peut
//  rendre l ecran dans une autre langue que l allemand ; toutes les cibles
//  de ce lot sont des CLASSES, des `data-view` ou des DESSINS d icone,
//  jamais un mot traduit.
//
//  ET AUCUN VERDICT NE SE PREND PLUS SUR UN TOAST TRADUIT (17.09.2026).
//  Trois ancres de ce lot jugeaient sur le texte d un toast qui passe par
//  `tt()` : « Erinnerung gesendet » (UnbestaetigtBoard.jsx:190), « Rückmeldung
//  erfasst — wartet auf Validierung … » (l.212) et « Schichten übernommen »
//  (l.249). Sous un compte rendu en turc, en polonais ou en roumain, les
//  trois rendaient un rouge faux, et l en-tete de ce fichier promettait le
//  contraire. Ces toasts sont desormais RELEVES dans `lu` et ne pesent plus
//  dans le verdict : le fait est deja relu ailleurs, et mieux — la montee du
//  COMPTEUR de rappels pour la relance, l entree dans `.ub-rk` pour la
//  saisie, la sortie de la file et du board pour la validation.
//  LE SEUL TOAST DONT CE FICHIER FASSE ENCORE UNE PREUVE est celui de la
//  copie de semaine : `toast("Woche kopiert → "+tag…)` (App.jsx:1626) est le
//  seul des quatre a ne PAS passer par `tt()`.
//
//  Les seules chaines allemandes qui restent sont des VALEURS (l option
//  « telefon » du selecteur de canal) et des textes qu on LIT pour les
//  mesurer, jamais pour decider.
// ============================================================
import {
  warten, texte, norm, schreibungenAbwarten, DATENSATZ, maName,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix et joue le geste de cette forme, en le NOMMANT dans son verdict.
import { wocheLesen, wocheSetzen, waehlen, lireWahl } from "../_hauswahl.mjs";
// 24.09.2026 — la fenetre de la sequence finale (chaine S, gestes de masse).
import { fensterPruefen, ketteSLesen, ketteSSchreiben } from "./_schluss-fenster.mjs";
import {
  wochenKopf, kartenLesen, karteOeffnen, tagAbschnitt, kastenLesen,
  kastenSchliessen, feldSetzen, feldVerlassen, toastsHorchen, toastsHolen,
  tagIndex, montagVon, wochenTage,
} from "../_rz-el-gemeinsam.mjs";
// 24.09.2026 (tour 5) — le depart commun du jeudi (Fahrgemeinschaft) : la
// maison d essai du moyeu se pose, se remplit et se retire par les portes du
// lot unterkunft (voir `hubFgUnterkunft`).
import {
  hausTuerMessen, hausReste, hausProbeAnlegen, hausProbeRueckbau,
  einquartieren as ukEinquartieren, karteLesen as ukKarteLesen,
} from "./unterkunft-1.mjs";
// 24.09.2026 — le contrat des boxes de la famille lnb (semoir « lnb-boxen »).
import { lnbBoxenVon, LNB_FAMILIE, LNB_UHRZEIT, LNB_RECHNUNG } from "./_lnb-boxen.mjs";

// ------------------------------------------------------------
//  LE TEMPS QU ON LAISSE A UNE ECRITURE. `schreibFile` repose 400 ms avant
//  de partir, le voyage fait le reste. En dessous, deux ecritures de la
//  meme clef volent ensemble et la seconde est refusee (REZEPTE §6).
// ------------------------------------------------------------
const SCHREIBEN_MS = 2100;

/** L etat partage par les dix fonctions du lot : la semaine du geste telle
 *  que le selecteur l offre, le Kasten du lot, les noms deja employes. Le
 *  montage joue les gestes d un profil dans UNE session : ce qu une ancre
 *  pose, la suivante le retrouve — mais chaque valeur est RELUE a l ecran
 *  avant d etre employee, jamais crue sur parole (un index de selecteur
 *  bouge des qu une semaine s intercale).
 *
 *  `kopie` est ce que l ancre 1 a cree ; elle ne sert qu au rapport. La
 *  semaine copiee n est plus la semaine de travail (voir l en-tete).
 *
 *  `beNamen` : les hommes que CE LOT a poses sur son Kasten. Les cinq
 *  ancres du board ne saisissent, ne valident et n ecartent que pour eux —
 *  un homme de la campagne en attente sur la meme semaine n est jamais
 *  touche, et sa presence se DIT.
 *
 *  `marke` est la MARQUE DE CE LAUF : elle n appartient qu a cette execution
 *  et sert a nommer ce que la recette fabrique elle-meme (la position de
 *  Material). Sans elle, une recette ecrivait le nom d un article DU MONDE,
 *  deja present dans le bloc — et l ancre rendait PASS en retrouvant une
 *  ligne qu elle n avait pas posee.
 *
 *  `fremdOffen` (24.09.2026, contre-verification du tour 4) : les hommes qui
 *  portent, sur une carte de la semaine qui N EST PAS le Kasten du lot, une
 *  Schicht encore non confirmee (nom en `bst-nm-rot` ou `bst-nm-orange`,
 *  App.jsx:3875, couleur de `best.farbeVonId`). Un tel homme pose sur NOTRE
 *  Kasten reste un homme de la campagne pour tout geste qui vaut pour
 *  l homme entier (« ⏰ Alle erinnern »). `beOffen` : les hommes dont le nom
 *  est encore rouge ou orange sur NOTRE carte — ceux dont la Schicht du lot
 *  attend une reponse. `null` : pas encore lu, ou illisible. */
const ZUSTAND = {
  woche: null, kasten: null, kopie: null, zuValidieren: null,
  benutzteNamen: new Set(), beNamen: new Set(), fremdOffen: null, beOffen: null,
  // 24.09.2026 — le moyeu du bloc BE (`beHubSichern`) : son dernier releve,
  // et le verrou qui empeche `arbeitsKasten` de le relancer depuis lui-meme.
  hub: null, hubLaeuft: false,
  marke: new Date().toISOString().replace(/[-:]/g, "").slice(0, 15),
};

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Le jour du geste vient du geste lui-meme
//  (`g.tag`, pose par le joueur avec l horloge de test) ; le repli est le
//  dernier jour du cahier. Le nom du Kasten porte ce jour : deux laufs de
//  jours differents ne se marchent pas dessus, et un rejeu du meme jour
//  retrouve exactement son objet.
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
/** Le meme jour, sept jours plus tard, en date locale « YYYY-MM-DD » (midi
 *  pour qu aucun fuseau ne fasse basculer le jour). */
const tagPlus7 = (t) => {
  const d = new Date(`${t}T12:00:00`);
  d.setDate(d.getDate() + 7);
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const titelVon = (g) => `BE-EL2 Probekasten ${tagVon(g)}`;
/** L horaire du Kasten du lot : `weekEinsaetze` (woche.js:385) ne fait un
 *  Einsatz d une cellule que si le jour porte un horaire, un client, une
 *  A-Nr ou un titre ; l horaire donne en plus au board son « temps qui
 *  reste » (stundenBisNaechste) et a `schichtEnde` sa fin. Le format est
 *  celui du placeholder du champ (App.jsx:6093, « 07:00-15:00 »). */
const UHRZEIT = "08:00-16:00";
/** La colonne du Kasten du lot : le premier jour de la semaine du geste
 *  qui SUIT le jour du geste (ses Schichten sont a venir), ou le jour
 *  lui-meme quand c est un dimanche. Jamais la colonne du lot 1 (le jour du
 *  geste) ni son second jour (+2). */
const spalteVon = (g) => { const d = tagIndex(tagVon(g)); if (d == null) return 3; return d < 6 ? d + 1 : d; };

const gleicheTage = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === 7
  && b.length === 7 && a.every((x, i) => x === b[i]);

// ------------------------------------------------------------
//  LA NAVIGATION PAR L ID DE LA VUE.
//
//  `data-view` (App.jsx:3072) est le seul nom UNIQUE du menu : deux entrees
//  portent le libelle « Bestätigungen », et aucun libelle ne survit a un
//  changement de langue. On ouvre le groupe qui porte l entree (un seul est
//  ouvert a la fois), on clique, puis ON ATTEND LE FAIT : l entree devient
//  active (`.on`). Vingt secondes au plus — la lecon du 13.09 (« deux
//  secondes et demie n etait pas une condition, c etait un pari »).
//  Repli, si le build servi ne portait pas encore l attribut : `naviZu` par
//  le libelle, avec le groupe nomme par l appelante.
// ------------------------------------------------------------
async function zuVue(page, o, vue, { gruppe = "", label = "" } = {}) {
  const geklickt = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp:not(.mvs-grp) .side-grp-items button[data-view="${v}"]`);
    if (!b) return "kein-data-view";
    const grp = b.closest(".side-grp");
    const h = grp ? grp.querySelector(".side-grp-h") : null;
    if (h && !b.getClientRects().length) h.click();
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return "data-view";
  }, vue);
  if (geklickt === "kein-data-view") {
    if (!gruppe || !label) return { ok: false, wie: "kein-data-view", grund: `le menu ne porte aucun bouton data-view="${vue}" et aucun libelle de repli n a ete donne` };
    const r = await naviZu(page, o, gruppe, label, { vue });
    return { ok: !!r.ok, wie: "naviZu (libelle)", aktiv: r.aktiv, grund: r.grund };
  }
  const fin = Date.now() + 20000;
  for (;;) {
    const an = await page.evaluate((v) => {
      const b = document.querySelector(`.side-grp:not(.mvs-grp) .side-grp-items button[data-view="${v}"]`);
      const aktiv = document.querySelector(".side-grp-items button.on");
      return { da: !!b, on: !!(b && b.classList.contains("on")),
        aktiv: aktiv ? (aktiv.getAttribute("data-view") || "") : null };
    }, vue);
    if (an.on) return { ok: true, wie: "data-view", aktiv: vue };
    if (Date.now() > fin) {
      return { ok: false, wie: "data-view", aktiv: an.aktiv,
        grund: an.aktiv === null
          ? `aucune entree n est active dans la barre laterale apres le clic (attendu data-view="${vue}")`
          : `l entree active est data-view="${an.aktiv}", pas "${vue}"` };
    }
    await o.attendre(400);
  }
}

/** Les vues d un groupe du menu, par leur `data-view` : aucun mot traduit.
 *  `welche` est un id qu on sait appartenir au groupe cherche. */
const gruppenVues = (page, welche) => page.evaluate((w) => {
  const grps = [...document.querySelectorAll(".side-grp:not(.mvs-grp)")];
  const g = grps.find((x) => x.querySelector(`.side-grp-items button[data-view="${w}"]`));
  if (!g) return null;
  const h = g.querySelector(".side-grp-h");
  return {
    kopf: h ? (h.innerText || "").replace(/\s+/g, " ").trim() : "",
    vues: [...g.querySelectorAll(".side-grp-items button")].map((b) => b.getAttribute("data-view")).filter(Boolean),
  };
}, welche);

// ------------------------------------------------------------
//  LES TOASTS ET LA BOITE frage().
//
//  Un refus de la maison ne laisse rien dans le champ : il passe par un
//  toast qui vit trois secondes (`[data-testid=toast]`, App.jsx:1892). Et
//  un geste qui passe par une QUESTION (`frage()`, components/
//  Bestaetigen.jsx) ne rend ni erreur ni compte tant que la boite n a pas
//  ete confirmee : mesurer le clic au lieu de l effet donnerait un vert qui
//  ne veut rien dire.
// ------------------------------------------------------------
const toastsJetzt = (page) => page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim() })));

/** Attend qu un toast paraisse (jusqu a `sek`) et rend TOUT ce qui a ete
 *  attrape par l observateur depuis le dernier releve. */
async function toastsAbwarten(page, sek = 10) {
  const fin = Date.now() + sek * 1000;
  let alle = [];
  for (;;) {
    const gefangen = await toastsHolen(page);
    if (gefangen.length) alle = alle.concat(gefangen);
    if (alle.length) {
      // On laisse une courte fenetre au second toast (la maison en emet
      // parfois deux : le succes, puis l echec d ecriture).
      await o_warten(300);
      const nach = await toastsHolen(page);
      return alle.concat(nach);
    }
    if (Date.now() > fin) return alle.concat(await toastsJetzt(page));
    await o_warten(300);
  }
}
const o_warten = (ms) => warten(ms);

// ------------------------------------------------------------
//  23.09.2026 — LE MOTIF DEVIENT OBLIGATOIRE DANS LES BOITES.
//
//  Les gestes destructeurs de la maison ouvrent desormais, en plus du
//  bouton, un CHAMP DE MOTIF (`eingabe: { pflicht: true }`) ; le bouton de
//  confirmation reste ferme tant qu il est vide (`textOk`, Bestaetigen.jsx
//  l.46-47). Une recette qui clique « OK » sans rien ecrire reste plantee.
//
//  DEUX CHAMPS PEUVENT COEXISTER, ET ILS PORTENT LA MEME CLASSE
//  `.frage-voll` : le MOTIF (textarea l.105, ou input l.109) et le MOT
//  d irreversibilite (input l.120). Le discriminateur ne depend d AUCUNE
//  langue : le champ du mot est le seul `input` qui porte
//  `autocapitalize="characters"`, et son `placeholder` EST le mot a taper.
//  Dans le DOM, le bloc du motif precede toujours celui du mot.
//
//  ET CE MOTIF EST UN GAIN, PAS UNE CORVEE. On y ecrit la marque du lot,
//  l ancre et le jour joue : le geste se reconnait ensuite dans le Verlauf
//  et sur les cartes. C est exactement ce dont l idempotence de ces ancres
//  a besoin — au tour suivant, la recette retrouve SON propre geste au lieu
//  d en poser un second.
// ------------------------------------------------------------
const grundMarke = (anker, g) => `VT2609 BE-EL2 · ${anker} · ${tagVon(g)} · Probe ${ZUSTAND.marke}`;

const frageSicht = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box");
  if (!b) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const felder = [...b.querySelectorAll(".frage-blk .frage-voll")];
  const istWort = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const grundFeld = felder.find((e) => !istWort(e)) || null;
  const wortFeld = felder.find(istWort) || null;
  const ok = b.querySelector(".m-actions button.btn-prim");
  return {
    titel: n(b.querySelector(".modal-h b")),
    text: n(b.querySelector(".frage-t")),
    details: n(b.querySelector(".frage-det")),
    eingabe: !!grundFeld,
    eingabe_art: grundFeld ? grundFeld.tagName.toLowerCase() : null,
    eingabe_label: grundFeld ? String(grundFeld.getAttribute("aria-label") || "") : "",
    eingabe_wert: grundFeld ? String(grundFeld.value || "") : null,
    wort_feld: !!wortFeld,
    wort: wortFeld ? String(wortFeld.getAttribute("placeholder") || "") : null,
    wort_wert: wortFeld ? String(wortFeld.value || "") : null,
    ok_label: ok ? n(ok) : null,
    ok_gesperrt: ok ? !!ok.disabled : null,
    ok_titel: ok ? (ok.getAttribute("title") || "") : "",
  };
});

async function frageAbwarten(page, sek = 12) {
  const fin = Date.now() + sek * 1000;
  for (;;) {
    const f = await frageSicht(page);
    if (f) return f;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Ecrit le MOTIF. Ces champs sont CONTROLES par React : poser `.value`
 *  ne suffirait pas, il faut le setter natif du prototype puis un `input`
 *  qui bouillonne (meme geste que `feldSetzen`, _rz-el-gemeinsam.mjs:177).
 *  On vise le champ qui n est PAS celui du mot. */
const frageEingeben = (page, text) => page.evaluate((t) => {
  const b = document.querySelector(".frage-box");
  if (!b) return false;
  const el = [...b.querySelectorAll(".frage-blk .frage-voll")].find((e) => !(e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters"));
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  el.focus();
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(t));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, text);

/** Ecrit le MOT d irreversibilite quand la boite en demande un. Le mot se
 *  lit dans le `placeholder` du champ (Bestaetigen.jsx:124) : on ne devine
 *  aucun mot allemand, on recopie ce que l ecran montre. */
const frageWortEingeben = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box");
  if (!b) return { da: false };
  const el = [...b.querySelectorAll(".frage-blk .frage-voll")].find((e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters");
  if (!el) return { da: false };
  const wort = String(el.getAttribute("placeholder") || "");
  if (!wort) return { da: true, ok: false, grund: "le champ du mot ne porte aucun placeholder : le mot a taper n est lisible nulle part a l ecran" };
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, wort);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { da: true, ok: true, wort };
});

/** REMPLIT TOUT CE QUE LA BOITE DEMANDE — motif, mot, ou les deux — puis
 *  relit la boite. Ne clique rien, ne force rien : c est
 *  `frageAbschliessen` qui decide, et un bouton reste ferme est un FAIT a
 *  dire, jamais a contourner. */
async function frageFuellen(page, o, grundText) {
  const vor = await frageSicht(page);
  if (!vor) return { ok: false, vor: null, nach: null, grund_geschrieben: null, wort_geschrieben: null,
    grund: "la boite a disparu avant d avoir pu etre remplie" };
  const s = { vor, grund_geschrieben: null, wort_geschrieben: null, wort_grund: null };
  if (vor.eingabe) {
    const g = await frageEingeben(page, grundText);
    s.grund_geschrieben = g ? grundText : false;
  }
  if (vor.wort_feld) {
    const w = await frageWortEingeben(page);
    s.wort_geschrieben = w.ok ? w.wort : false;
    if (w.da && !w.ok) s.wort_grund = w.grund;
  }
  if (vor.eingabe || vor.wort_feld) await o.attendre(500);
  s.nach = await frageSicht(page);
  s.ok = s.grund_geschrieben !== false && s.wort_geschrieben !== false;
  return s;
}

/** Remplir, valider, attendre la fermeture. Rend ce qui a ete ecrit et la
 *  liste des faits qui manquent — l ancre les verse dans SON verdict. */
async function frageAbschliessen(page, o, box, grundText, { zuSek = 15 } = {}) {
  const gefuellt = await frageFuellen(page, o, grundText);
  const bestaetigt = await frageOk(page);
  const geschlossen = bestaetigt ? await frageWeg(page, zuSek) : null;
  const fehler = [];
  const titel = (box && box.titel) || "(sans titre)";
  if (!gefuellt.vor) fehler.push(`la boite « ${titel} » a disparu de l ecran avant d avoir pu etre remplie : le geste n a ete ni confirme ni annule par la recette`);
  if (gefuellt.grund_geschrieben === false) fehler.push(`le champ de motif de la boite « ${titel} » n a pas pu etre rempli`);
  if (gefuellt.wort_geschrieben === false) {
    fehler.push(`le champ du mot de la boite « ${titel} » n a pas pu etre rempli${gefuellt.wort_grund ? ` : ${gefuellt.wort_grund}` : ""}`);
  }
  if (!bestaetigt && gefuellt.vor) {
    const n = gefuellt.nach || box || {};
    fehler.push(`le bouton de confirmation de la boite « ${titel} » reste FERME apres avoir rempli tout ce qu elle demande — motif : ${n.eingabe ? (n.eingabe_wert ? `« ${n.eingabe_wert} »` : "CHAMP ENCORE VIDE") : "non demande"} ; mot : ${n.wort_feld ? (n.wort_wert ? `« ${n.wort_wert} »` : "CHAMP ENCORE VIDE") : "non demande"} ; titre du bouton ferme : « ${n.ok_titel || "(aucun)"} »`);
  } else if (!geschlossen) {
    fehler.push(`la boite « ${titel} » ne se referme pas apres la confirmation`);
  }
  return { gefuellt, bestaetigt, geschlossen, fehler, motif_ecrit: gefuellt.grund_geschrieben || null };
}

const frageOk = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box .m-actions button.btn-prim");
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return true;
});

const frageWeg = (page, sek = 10) => (async () => {
  const fin = Date.now() + sek * 1000;
  for (;;) {
    const da = await page.evaluate(() => !!document.querySelector(".frage-box"));
    if (!da) return true;
    if (Date.now() > fin) return false;
    await warten(300);
  }
})();

// ------------------------------------------------------------
//  LE WOCHENPLAN ET SA SEMAINE.
// ------------------------------------------------------------
const zumPlan = (page, o) => zuVue(page, o, "plan", { gruppe: "PLANUNG", label: "Wochenplan" });

/** Choisit l option n° `i` du selecteur de semaine (CLAUSE 459 : une
 *  JosanWahl, `.wp` ; le RANG est l ancienne valeur, `value={i}`,
 *  index) et rend l en-tete relu. Les quantiemes des colonnes
 *  (`.wm-dh .wm-n`) sont des CHIFFRES : la seule lecture de la semaine qui
 *  ne depende d aucune langue. */
async function wocheWaehlen(page, o, i) {
  const gesetzt = await wocheSetzen(page, i);
  await o.attendre(1400);
  return { gesetzt, kopf: await wochenKopf(page) };
}

/** LE RANG DE LA SEMAINE AFFICHÉE, sous les deux formes du sélecteur.
 *
 *  AUDIT DU 09.10.2026 (lot 9, reporté du lot 2). `wochenKopf().gewaehlt`
 *  est le `selectedIndex` d'un `<select>` natif ; sur la JosanWahl de `.wp`
 *  (clause 459) il vaut null, et ce lot l'employait comme un NOMBRE : la
 *  semaine retenue devenait `index: null`, et le rang n'était jamais rejoué.
 *  Sur la JosanWahl, le rang se retrouve par le libellé AFFICHÉ
 *  (`gewaehltText`) parmi les lignes de la feuille : c'est ce que fait
 *  `wocheLesen` de _hauswahl.mjs (égalité du texte du bouton et d'une ligne).
 *  Le rang de la feuille est l'ancienne valeur (`value={i}`). */
async function wochenIndex(page, kopf) {
  if (kopf && typeof kopf.gewaehlt === "number" && kopf.gewaehlt >= 0) return kopf.gewaehlt;
  const w = await wocheLesen(page);
  return w.da && typeof w.gewaehlt === "number" ? w.gewaehlt : null;
}

/** Le nombre de semaines du sélecteur, sous les deux formes : `wochenKopf`
 *  ne lit la liste que d'un `<select>` (sur la JosanWahl, les lignes
 *  n'existent que feuille ouverte). */
async function wochenAnzahl(page, kopf) {
  if (kopf && kopf.wahlArt === "select") return (kopf.wochen || []).length;
  const w = await wocheLesen(page);
  return w.da ? w.optionen.length : 0;
}

const kartenZahl = (page) => page.evaluate(() => document.querySelectorAll(".wm .wm-grid .wm-card").length);

// ------------------------------------------------------------
//  LES POSTES D UNE COLONNE, POURVUS ET OUVERTS — EN CHIFFRES.
//
//  17.09.2026, la lecon du lot. On comptait les postes ouverts en cherchant
//  un NOM VIDE dans `.wm-ci b`. Ce `<b>` ne peut pas etre vide : il rend
//  `{t.nm||tt("(offen)")}` (App.jsx:3872). Le compte valait donc zero quoi
//  qu il arrive — et le meme defaut, a l envers, faisait choisir comme
//  « Kasten de travail » une carte ou pas un seul poste n etait pourvu.
//
//  LE COMPTE JUSTE EST CELUI QUE LA CARTE AFFICHE ELLE-MEME. Son pied porte
//  `.wm-conf` = « confirmes / POURVUS » (App.jsx:3875), ou le denominateur
//  est `names.length`, c est-a-dire le nombre de cellules dont `t.nm` n est
//  pas vide (App.jsx:3812, 3822). Le nombre de `.wm-crow` est, lui, le
//  nombre de POSTES du jour. Postes ouverts = les uns moins les autres.
//  Deux chiffres, aucun mot : la mesure survit a toutes les langues.
//
//  Le « 🚗 » (`.wm-car`) est releve au passage : c est la marque que le
//  profil Kraftstoff lira dans sa colonne.
// ------------------------------------------------------------
const karteBesetzung = (page, d) => page.evaluate((d) => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  if (!col) return [];
  return [...col.querySelectorAll(".wm-card")].map((c, i) => {
    const reihen = c.querySelectorAll(".wm-crow").length;
    const konf = n(c.querySelector(".wm-conf"));
    const m = /(\d+)\s*\/\s*(\d+)/.exec(konf);
    const benannt = m ? +m[2] : null;
    return {
      i,
      titel: n(c.querySelector(".wm-name")),
      uhrzeit: n(c.querySelector(".wm-meta b")),
      reihen,
      konf_text: konf,
      bestaetigt: m ? +m[1] : null,
      benannt,
      // null quand le pied n a pas pu etre lu : on ne devine pas un chiffre.
      offen: benannt == null ? null : Math.max(0, reihen - benannt),
      autos: c.querySelectorAll(".wm-car").length,
    };
  });
}, d);

/** Les postes ouverts des sept colonnes de la semaine AFFICHEE. Rend `null`
 *  quand au moins une carte n a pas rendu son pied `.wm-conf` : un compte
 *  partiel se lirait comme un compte nul, et c est exactement le defaut
 *  qu on repare ici. */
async function offenePosten(page) {
  const karten = [];
  for (let d = 0; d < 7; d++) for (const c of await karteBesetzung(page, d)) karten.push({ d, ...c });
  const unlesbar = karten.filter((c) => c.offen == null);
  const summe = unlesbar.length ? null : karten.reduce((s, c) => s + c.offen, 0);
  return {
    karten: karten.length,
    posten: karten.reduce((s, c) => s + c.reihen, 0),
    besetzt: unlesbar.length ? null : karten.reduce((s, c) => s + (c.benannt || 0), 0),
    offen: summe,
    unlesbar: unlesbar.length,
    beispiele: karten.filter((c) => c.offen > 0).slice(0, 6)
      .map((c) => ({ tag: c.d, titel: c.titel, offen: c.offen, von: c.reihen })),
  };
}

/** Toutes les semaines du selecteur, avec leurs quantiemes et le nombre de
 *  cartes qu elles portent. Trois a cinq options sur le staging : la lecture
 *  coute quelques secondes et evite de deviner. */
async function wochenUebersicht(page, o) {
  const k0 = await wochenKopf(page);
  const zurueck = await wochenIndex(page, k0);
  const n = await wochenAnzahl(page, k0);
  const liste = [];
  for (let i = 0; i < n; i++) {
    const w = await wocheWaehlen(page, o, i);
    liste.push({ index: i, tage: w.kopf.tage, kw: w.kopf.kw, karten: await kartenZahl(page) });
  }
  return { anzahl: n, liste, zurueck };
}

// ------------------------------------------------------------
//  LA COPIE DE LA SEMAINE — le geste de l ancre 1, et la precondition des
//  cinq ancres « Bestätigungen ».
//
//  LE CHOIX DE LA SOURCE. `copyWeek` REFUSE si la semaine cible existe deja
//  (« Zielwoche existiert bereits », App.jsx:1592) : on copie donc la
//  DERNIERE semaine du selecteur qui porte des Kästen. Les semaines y sont
//  triees par leur lundi ; le +7 de la derniere ne peut pas exister. Si
//  cette derniere-la n est pas la derniere du selecteur et que la cible
//  existe quand meme, on retombe sur la toute derniere option et on le DIT.
//
//  LE BOUTON, ET POURQUOI SA PLACE NE VAUT RIEN (corrige le 17.09.2026).
//  `.plan-toolbar` rend, dans l ordre, « Baustelle » (btn-dark), « Woche
//  kopieren → +7 Tage », « Drucken », « Plan als PDF », « Excel » — et les
//  QUATRE derniers portent `btn-ghost` (App.jsx:6761-6764). Seuls
//  « Baustelle » et « Woche kopieren » vivent sous `!nurLesen` : des que le
//  libelle traduit echappait au motif, ou que le plan etait en lecture
//  seule, « premier btn-ghost » designait « Drucken »
//  (`onClick={()=>window.print()}`), ouvrait la boite d impression du
//  navigateur pilote — bloquante pour la suite du lauf — et l ancre
//  concluait « aucun toast de copie relu » : un rouge faux.
//
//  ON VISE DONC LE DESSIN, QUE PERSONNE NE TRADUIT. `I.copy` (App.jsx:428)
//  est le seul de la barre a porter `<rect x=9 y=9 width=12 height=12>` ;
//  `I.print` (App.jsx:427) porte `<path d="M6 9V3h12v6">` et se reconnait
//  pour etre ECARTE. A defaut d icone, le motif de libelle sert encore, mais
//  jamais sur le bouton d impression. Et quand ni l un ni l autre ne repond,
//  on ne clique RIEN : on rend le refus avec la liste des boutons offerts,
//  et l ancre rend BLOCKED.
// ------------------------------------------------------------
const kopierKnopf = (page) => page.evaluate(() => {
  const bar = document.querySelector(".plan-toolbar");
  if (!bar) return { ok: false, grund: "la barre d outils du plan (.plan-toolbar) est absente : le plan est-il en lecture seule ?" };
  const btns = [...bar.querySelectorAll(":scope > button")].filter((b) => !b.disabled && b.getClientRects().length > 0);
  if (!btns.length) return { ok: false, grund: "aucun bouton actif dans .plan-toolbar" };
  const n = (e) => (e.innerText || "").replace(/\s+/g, " ").trim();
  const istKopie = (b) => !!b.querySelector('svg rect[x="9"][y="9"][width="12"][height="12"]');
  const istDruck = (b) => !!b.querySelector('svg path[d^="M6 9V3"]');
  const parIkone = btns.find(istKopie);
  const parWort = btns.find((b) => !istDruck(b) && /kopier|copier|copy|kopyala|copia|kopiuj|\+7/i.test(n(b)));
  const b = parIkone || parWort;
  if (!b) {
    return {
      ok: false,
      grund: "aucun bouton de .plan-toolbar ne porte l icone de copie (I.copy, le rect 9/9/12/12) ni un libelle de copie. Le bouton « Woche kopieren → +7 Tage » n existe que sous !nurLesen (App.jsx:6761) : ce plan est-il en lecture seule pour ce profil ? On ne clique aucun voisin par defaut — « Drucken » porte la meme classe et ouvrirait la boite d impression du navigateur.",
      angeboten: btns.map(n).slice(0, 8),
    };
  }
  if (istDruck(b)) return { ok: false, grund: "le seul candidat trouve est le bouton « Drucken » (icone I.print) : on ne le clique pas", angeboten: btns.map(n).slice(0, 8) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, wie: parIkone ? "icone I.copy" : "libelle (hors bouton d impression)", label: n(b), angeboten: btns.map(n).slice(0, 8) };
});

/** Joue la copie et rend TOUT ce que l ecran en dit. Ne rend aucun verdict :
 *  c est l ancre qui juge. */
async function wocheKopieren(page, o, g) {
  const schritte = {};
  const nav = await zumPlan(page, o);
  schritte.navigation = nav;
  if (!nav.ok) return { ok: false, schritte, grund: `le Wochenplan n est pas atteint : ${nav.grund}` };
  await o.attendre(900);

  const ueb = await wochenUebersicht(page, o);
  schritte.wochen_vorher = ueb.liste;
  if (!ueb.anzahl) return { ok: false, schritte, grund: "le selecteur de semaine est vide : aucun plan a copier" };

  // IDEMPOTENCE (17.09). La source est la semaine DU GESTE (05.10-11.10) et
  // la cible la suivante (12.10-18.10). Avant : la derniere semaine a cartes
  // servait de source, et « existe deja » renvoyait sur la derniere option du
  // selecteur — chaque tour fabriquait donc une semaine de plus (12.10, puis
  // 19.10…), que le monde perdait ensuite sans un mot. Desormais, si la cible
  // existe deja avec des cartes, c est la copie d un tour precedent : on la
  // RELIT, on ne copie rien, et on le dit (ausTourVorher).
  const sollTage = wochenTage(tagVon(g));
  const zielTage = wochenTage(tagPlus7(tagVon(g)));
  const mitKarten = ueb.liste.filter((w) => w.karten > 0);
  const gesteWoche = ueb.liste.find((w) => gleicheTage(w.tage, sollTage) && w.karten > 0) || null;
  const kandidaten = gesteWoche ? [gesteWoche] : (mitKarten.length ? [mitKarten[mitKarten.length - 1]] : []);
  if (!kandidaten.length) return { ok: false, schritte, grund: "aucune semaine a cartes dans le selecteur : rien a copier" };

  const relireZiel = async (quelle, wie) => {
    const wq = await wocheWaehlen(page, o, quelle.index);
    const vorher = { index: quelle.index, tage: quelle.tage, kw: wq.kopf.kw, karten: await kartenZahl(page), spalten: [], posten: await offenePosten(page) };
    for (let d = 0; d < 7; d++) vorher.spalten.push(await kartenLesen(page, d));
    const ueb2 = await wochenUebersicht(page, o);
    const ziel = (ueb2.liste || []).find((w) => gleicheTage(w.tage, zielTage)) || null;
    if (!ziel) return { ok: false, schritte, grund: `la cible ${JSON.stringify(zielTage)} devait exister (${wie}) mais le selecteur ne l offre pas` };
    const wz = await wocheWaehlen(page, o, ziel.index);
    if (!gleicheTage(wz.kopf.tage, zielTage)) return { ok: false, schritte, grund: `la cible n° ${ziel.index} ne s affiche pas (lu ${JSON.stringify(wz.kopf.tage)} au lieu de ${JSON.stringify(zielTage)})` };
    const zielSpalten = [];
    for (let d = 0; d < 7; d++) zielSpalten.push(await kartenLesen(page, d));
    return {
      ok: true, schritte, ausTourVorher: true, wie,
      quelle: vorher,
      ziel: { index: ziel.index, tage: wz.kopf.tage, kw: wz.kopf.kw, karten: await kartenZahl(page), spalten: zielSpalten, posten: await offenePosten(page) },
      toasts: [], alleTexte: "",
      wochen_vorher: (ueb.liste || []).length, wochen_nachher: (ueb2.liste || []).length,
    };
  };
  const zielVorhanden = ueb.liste.find((w) => gleicheTage(w.tage, zielTage) && w.karten > 0) || null;
  if (zielVorhanden) return relireZiel(kandidaten[0], "copie d un tour precedent, deja dans le selecteur");

  let letzterGrund = "aucune tentative";
  for (const quelle of kandidaten) {
    const w = await wocheWaehlen(page, o, quelle.index);
    if (!gleicheTage(w.kopf.tage, quelle.tage)) {
      letzterGrund = `la semaine source n° ${quelle.index} ne se reaffiche pas (lu ${JSON.stringify(w.kopf.tage)} au lieu de ${JSON.stringify(quelle.tage)})`;
      continue;
    }
    const vorher = {
      index: quelle.index, tage: quelle.tage, kw: w.kopf.kw,
      karten: await kartenZahl(page),
      spalten: [],
      posten: await offenePosten(page),
    };
    for (let d = 0; d < 7; d++) vorher.spalten.push(await kartenLesen(page, d));

    await toastsHolen(page);                      // la boite part vide : les toasts lus seront CEUX de la copie
    const knopf = await kopierKnopf(page);
    schritte.knopf = knopf;
    if (!knopf.ok) return { ok: false, schritte, grund: knopf.grund };
    await o.attendre(SCHREIBEN_MS);

    const toasts = await toastsAbwarten(page, 12);
    const alleTexte = toasts.map((t) => t.text).join(" · ");
    const kopiert = /kopiert|copi|copied/i.test(alleTexte);
    const schonDa = /existiert bereits|existe d|already exists/i.test(alleTexte);
    const nachher = await wochenKopf(page);
    schritte.versuch = { quelle: vorher.index, toasts, nachher_tage: nachher.tage, wochen: (nachher.wochen || []).length };

    if (schonDa && !kopiert) {
      // La porte dit que la cible existe : c est la copie d un tour precedent
      // que le selecteur n avait pas encore relue. On la relit ; on ne cherche
      // plus une autre semaine a fabriquer.
      return relireZiel(quelle, `la porte dit « ${alleTexte.slice(0, 120)} »`);
    }
    if (gleicheTage(nachher.tage, vorher.tage)) {
      letzterGrund = `apres le clic, le plan affiche encore la semaine source (${JSON.stringify(nachher.tage)}) : la copie n a pas bascule sur la cible. Toasts : « ${alleTexte.slice(0, 160) || "aucun"} »`;
      continue;
    }

    const zielKarten = await kartenZahl(page);
    const zielPosten = await offenePosten(page);
    const zielSpalten = [];
    for (let d = 0; d < 7; d++) zielSpalten.push(await kartenLesen(page, d));
    const zielIndex = await wochenIndex(page, await wochenKopf(page));
    return {
      ok: true, schritte,
      quelle: vorher,
      ziel: { index: zielIndex, tage: nachher.tage, kw: nachher.kw, karten: zielKarten, spalten: zielSpalten, posten: zielPosten },
      toasts, alleTexte,
      // `wochenAnzahl` : sur la JosanWahl, `nachher.wochen` est vide (lot 9).
      wochen_vorher: (ueb.liste || []).length, wochen_nachher: await wochenAnzahl(page, nachher),
    };
  }
  return { ok: false, schritte, grund: letzterGrund };
}

/** LA SEMAINE DE TRAVAIL DU LOT : celle du jour du geste, retrouvee dans
 *  le selecteur par ses SEPT QUANTIEMES (des chiffres, dans toutes les
 *  langues), jamais par un index qu on aurait retenu — une semaine qui
 *  s intercale le decale. Elle n est PAS creee ici : le lot vise une
 *  semaine que le selecteur offre deja et qui porte des Schichten de la
 *  campagne ; si elle n y est pas, c est un fait a dire, pas a reparer
 *  (l app elle-meme cree la semaine courante au demarrage quand elle
 *  manque, décision 25 du 05.09, App.jsx:940). Rend { ok, index, tage, kw,
 *  montag } ou un motif qui nomme les semaines offertes. */
async function arbeitsWoche(page, o, g) {
  const soll = wochenTage(tagVon(g));
  const montag = montagVon(tagVon(g));
  if (soll.length !== 7 || !montag) return { ok: false, grund: `le jour du geste « ${tagVon(g)} » n est pas une date lisible` };
  const nav = await zumPlan(page, o);
  if (!nav.ok) return { ok: false, grund: `le Wochenplan n est pas atteint : ${nav.grund}` };
  await o.attendre(700);
  let kopf = await wochenKopf(page);
  if (gleicheTage(kopf.tage, soll)) {
    ZUSTAND.woche = { index: await wochenIndex(page, kopf), tage: soll, kw: kopf.kw, montag };
    return { ok: true, ...ZUSTAND.woche, wie: "deja affichee" };
  }
  // L index retenu d abord (un seul changement de selecteur), la liste
  // entiere ensuite : c est la seule lecture qui ne devine rien.
  if (ZUSTAND.woche && ZUSTAND.woche.index != null) {
    const w = await wocheWaehlen(page, o, ZUSTAND.woche.index);
    if (gleicheTage(w.kopf.tage, soll)) {
      ZUSTAND.woche = { index: ZUSTAND.woche.index, tage: soll, kw: w.kopf.kw, montag };
      return { ok: true, ...ZUSTAND.woche, wie: "index retenu" };
    }
  }
  const ueb = await wochenUebersicht(page, o);
  const treffer = ueb.liste.find((x) => gleicheTage(x.tage, soll));
  if (!treffer) {
    return {
      ok: false,
      grund: `la semaine du geste (lundi ${montag}, quantiemes ${JSON.stringify(soll)}) n est pas offerte par le selecteur de semaine, qui rend ${ueb.anzahl} option(s) : ${JSON.stringify(ueb.liste.map((x) => x.tage))}. Ce lot ne cree pas de semaine : il vise celle que l app offre au jour de l horloge de test.`,
      angeboten: ueb.liste,
    };
  }
  const w = await wocheWaehlen(page, o, treffer.index);
  if (!gleicheTage(w.kopf.tage, soll)) {
    return { ok: false, grund: `l option n° ${treffer.index} du selecteur rendait ${JSON.stringify(soll)} a la lecture de la liste et ${JSON.stringify(w.kopf.tage)} une fois choisie` };
  }
  ZUSTAND.woche = { index: treffer.index, tage: soll, kw: w.kopf.kw, montag };
  return { ok: true, ...ZUSTAND.woche, wie: `selecteur, option ${treffer.index}` };
}

// ------------------------------------------------------------
//  LE KASTEN DU LOT : « BE-EL2 Probekasten <jour du geste> », sur la
//  colonne qui suit le jour du geste. On le retrouve par son NOM dans la
//  mosaique (`.wm-name`), et apres un rechargement par son nom et ses
//  heures, jamais par un index seul.
//
//  POURQUOI UN KASTEN A NOUS, ET PLUS « une carte de la semaine qui porte
//  un homme » (17.09.2026). Le lot choisissait n importe quelle carte
//  pourvue de la semaine copiee. Sur la semaine du geste, cette carte est
//  une carte DE LA CAMPAGNE : y cocher « mit Auto » (irreversible quand la
//  case etait a false), y poser du Material, poser une Stellungnahme sous
//  son nom, saisir et valider une reponse pour ses hommes — chacun de ces
//  gestes ecrit sur un objet de l oracle VT2609. La regle du 13.09 dit :
//  ses propres objets, marques du lot, relus ; jamais ceux de la campagne.
//
//  LES HOMMES DU KASTEN sont des hommes du monde, libres sur cette colonne
//  (aucune carte du monde ne vit apres le 07.10 dans datensatz.json), poses
//  par la porte du plan comme au lot 1 : un refus de la porte (document
//  Pflicht manquant, conge, fonction non planbar) n est pas un defaut, on
//  essaie le suivant et on garde chaque motif. Chaque homme pose recoit une
//  Schicht « offen » : c est la ligne que le board des non confirmes rend.
//
//  LE REJEU RECONNAIT SON FAIT D HIER. Le Kasten est retrouve par son nom,
//  jamais repose. Ses hommes d hier, une fois valides par l ancre 3 du
//  board, ne sont plus « offen » : le pied de la carte le dit en CHIFFRES
//  (`.wm-conf` = « confirmes / pourvus », App.jsx:3875). Quand il manque
//  des hommes en attente pour jouer la chaine, on en AJOUTE (des hommes du
//  monde qui ne sont pas encore sur la carte) — on ne repose ni la carte ni
//  ceux qui y sont. Quand le monde entier est deja sur la carte, on le dit,
//  et l ancre rend BLOCKED.
//
//  24.09.2026 — CE KASTEN NE SE SUPPRIME PAS, NI PAR LA RECETTE NI PAR LE
//  PUPITRE. Le motif disait « le pupitre peut supprimer le Kasten du lot par
//  sa cascade ». Or `delB` (App.jsx:4984) passe par `baustellenLoeschplan`
//  (baustelleCascade.js:120), qui vise le NOM dans TOUTES les semaines, puis
//  efface ce qui s y rattache (baustelleCascade.js:698-964) : les LN deposes
//  et acceptes par lnb-1/lnb-2 (`state:ln`), les Ist, les reponses (`conf2`),
//  la Durchfuehrung, les Fahrten et Anfragen Kraftstoff qui le nomment, les
//  Tankbeleg-Zuordnungen, la Stellungnahme posee par ce lot. Les profils qui
//  jouent APRES einsatzleiter (lnb, material, kraftstoff, fahrgemeinschaft)
//  y ont pose leurs objets : une cascade detruirait leurs preconditions et
//  leurs preuves. Quand plus aucun homme libre ne reste a ajouter, la suite
//  est une decision du pupitre, pas une suppression.
//
//  LA SEULE SUPPRESSION PREVUE n est pas une ancre : c est le semoir SAAT
//  « be-hub-abbau » (fin de fichier), joue UNE fois par le conducteur, en fin
//  de campagne, sous la condition de BE-SEMOIRE.json (les ancres qui
//  consomment le moyeu sont PASS). Ce que la cascade emporte alors (LN, Ist,
//  reponses, Fahrten, pieces des lots lnb, material, kraftstoff,
//  fahrgemeinschaft) est exactement ce qu on veut retirer : des objets BE
//  dont les preuves sont deja dans BEWEIS-BE-*.jsonl. Le nom porte la date
//  (« … 2026-10-07 ») : la cascade par nom, dans toutes les semaines, ne vise
//  que ce Kasten et sa copie eventuelle par « Woche kopieren ».
// ------------------------------------------------------------

/** LES COULEURS DE CONFIRMATION DE LA SEMAINE AFFICHEE, lues sur les noms de
 *  la mosaique (`bst-nm-gruen|orange|rot`, App.jsx:3875 ; FARBE,
 *  bestaetigung/logic.js:230). Des classes, aucun mot. Rend :
 *   · `fremd` : les hommes non confirmes (rouge ou orange) sur une carte qui
 *     N EST PAS celle qui porte `titel` — une Schicht de la campagne ou d un
 *     autre lot qui attend encore ;
 *   · `eigen` : les hommes non confirmes sur NOTRE carte — ceux dont la
 *     Schicht du lot attend encore une reponse.
 *
 *  TANT QUE LES CONFIRMATIONS NE SONT PAS CHARGEES, TOUT EST ROUGE :
 *  `useBestaetigung` part de `{ conf: {}, conf2: {} }` (bestaetigung/
 *  hooks.js:32) et chaque Schicht y vaut « offen ». Une lecture a cet
 *  instant rendrait tout le monde « en attente ». On attend donc qu au moins
 *  UN nom de la semaine soit VERT (la campagne a des Schichten confirmees
 *  sur 05.10-07.10), 15 s au plus ; sinon on rend `null` : ne pas savoir se
 *  dit, et ne se confond pas avec « personne n attend ».
 *
 *  24.09.2026 — `ohneSpalte` : une colonne dont les cartes ne comptent ni
 *  pour `eigen` ni pour `fremd`. C est le samedi de la Freigabe-Probe : m01 y
 *  passe a l orange (« pendeln ») des que son conge est accorde, et les
 *  ancres du board ne doivent pas le prendre pour un homme du lot en attente
 *  — ce samedi n est pas a elles. */
async function farbenLesen(page, o, titel, { ohneSpalte = null } = {}) {
  const fin = Date.now() + 15000;
  for (;;) {
    const r = await page.evaluate(({ titel, ohneSpalte }) => {
      const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const ziel = String(titel || "").replace(/\s+/g, " ").trim();
      const fremd = new Set();
      const eigen = new Set();
      let gruen = 0;
      [...document.querySelectorAll(".wm .wm-grid > .wm-col")].forEach((col, d) => {
        if (ohneSpalte != null && d === ohneSpalte) return;
        for (const c of col.querySelectorAll(".wm-card")) {
          const unser = n(c.querySelector(".wm-name")) === ziel;
          for (const b of c.querySelectorAll(".wm-crow .wm-ci b")) {
            const m = /\bbst-nm-(gruen|orange|rot)\b/.exec(String(b.className || ""));
            if (!m) continue;
            if (m[1] === "gruen") { gruen++; continue; }
            const nm = n(b);
            if (!nm || /^\(/.test(nm)) continue;
            (unser ? eigen : fremd).add(nm);
          }
        }
      });
      return { gruen, fremd: [...fremd], eigen: [...eigen] };
    }, { titel, ohneSpalte });
    if (r.gruen > 0) return { fremd: r.fremd, eigen: r.eigen };
    if (Date.now() > fin) return null;
    await o.attendre(500);
  }
}
const imSatz = (satz, nom) => !!satz && [...satz].some((b) => norm(b) === norm(nom));
const istFremdOffen = (nom) => imSatz(ZUSTAND.fremdOffen, nom);

/** La couleur du nom `name` sur la carte `titel` de la colonne `d` (plan
 *  affiche). */
const farbeAufKarte = (page, d, titel, name) => page.evaluate(({ d, titel, name }) => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  const c = col ? [...col.querySelectorAll(".wm-card")].find((x) => n(x.querySelector(".wm-name")) === n({ innerText: titel })) : null;
  if (!c) return { karte: false, zeile: false };
  const b = [...c.querySelectorAll(".wm-crow .wm-ci b")].find((x) => n(x) === n({ innerText: name }));
  if (!b) return { karte: true, zeile: false };
  const m = /\bbst-nm-(gruen|orange|rot)\b/.exec(String(b.className || ""));
  return { karte: true, zeile: true, farbe: m ? m[1] : "" };
}, { d, titel, name });

/** Les cartes de la semaine AFFICHEE qui portent le nom donne, avec leur
 *  equipe (noms) et le pied « confirmes / pourvus » en chiffres. */
const eigeneKarten = (page, titel) => page.evaluate((titel) => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const ziel = String(titel || "").replace(/\s+/g, " ").trim();
  const out = [];
  [...document.querySelectorAll(".wm .wm-grid > .wm-col")].forEach((col, d) => {
    [...col.querySelectorAll(".wm-card")].forEach((c, i) => {
      if (n(c.querySelector(".wm-name")) !== ziel) return;
      const m = /(\d+)\s*\/\s*(\d+)/.exec(n(c.querySelector(".wm-conf")));
      out.push({
        d, i, titel: ziel,
        uhrzeit: n(c.querySelector(".wm-meta b")),
        namen: [...c.querySelectorAll(".wm-crow .wm-ci b")].map(n).filter((x) => x && !/^\(/.test(x)),
        reihen: c.querySelectorAll(".wm-crow").length,
        bestaetigt: m ? +m[1] : null,
        benannt: m ? +m[2] : null,
        offen: m ? Math.max(0, +m[2] - +m[1]) : null,
      });
    });
  });
  return out;
}, titel);

/** « + Mitarbeiter » de la section du jour : le `button.btn-addp` qui vit
 *  dans `.k2-teamwrap` (le cadre de la table d equipe, App.jsx:6600). Le
 *  bouton « + Material » porte la meme classe, hors du cadre. */
const zeileAnlegen = (page, ab) => page.evaluate((ab) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  if (!tg) return { ok: false, grund: `la section du jour n° ${ab} manque au Kasten` };
  const tbl = tg.querySelector("table.k2-team:not(.k2-mat)");
  const wrap = tbl ? tbl.closest(".k2-teamwrap") : null;
  const b = (wrap || tg).querySelector("button.btn-addp");
  if (!b || b.disabled || !b.getClientRects().length) return { ok: false, grund: "le bouton « + Mitarbeiter » n est pas offert (droit d ecriture du plan ?)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, ab);

/** Les fonctions offertes par le selecteur de la DERNIERE ligne du jour. */
const funktionenLesen = (page, ab) => page.evaluate((ab) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = zeilen[zeilen.length - 1];
  const sel = tr ? tr.querySelector("select.k2-in.cell") : null;
  return sel ? [...sel.options].map((x) => x.value).filter(Boolean) : [];
}, ab);

/** Ecrit la fonction ou le nom (« gemeldet ») sur la DERNIERE ligne du
 *  jour — celle que « + Mitarbeiter » vient d ouvrir. */
const letzteZeileSetzen = (page, ab, feld, wert) => page.evaluate(({ ab, feld, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  if (!tg) return { ok: false, grund: `la section du jour n° ${ab} manque au Kasten` };
  const zeilen = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")];
  const tr = zeilen[zeilen.length - 1];
  if (!tr) return { ok: false, grund: "aucune ligne de Mitarbeiter dans la section du jour" };
  const el = feld === "funktion" ? tr.querySelector("select.k2-in.cell") : [...tr.querySelectorAll("input.k2-in.cell")][0];
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque a la ligne` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  if (el.tagName === "SELECT") {
    const opt = [...el.options].find((x) => x.value === String(wert) || (x.text || "").trim() === String(wert));
    if (!opt) return { ok: false, grund: `la fonction « ${wert} » n est pas offerte par le selecteur` };
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { ab, feld, wert });

/** Le blur de la case du nom : `StabilesFeld` rend alors la cellule a la
 *  verite du magasin. Un nom REFUSE par la porte disparait ici, et c est ce
 *  silence la qui se lit ensuite. */
const letzteZeileVerlassen = (page, ab) => page.evaluate((ab) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = zeilen[zeilen.length - 1];
  const el = tr ? [...tr.querySelectorAll("input.k2-in.cell")][0] : null;
  if (!el) return false;
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, ab);

/** Pose UN homme du monde sur une ligne neuve du jour `d` (section `ab`
 *  du Kasten OUVERT), en essayant plusieurs candidats et plusieurs
 *  fonctions : la porte `tuerFuerName` refuse un homme dont le document
 *  Pflicht manque, qui est en conge ou malade, ou qui n est pas planbar
 *  pour CETTE fonction. Un refus n est pas un defaut : c est la regle. On
 *  garde le motif exact de chaque refus. `ausser` : les noms deja sur la
 *  carte, qu on ne repose pas.
 *
 *  24.09.2026 — PAS UN HOMME QUI ATTEND ENCORE SUR UNE CARTE DE LA CAMPAGNE.
 *  Tour 4 : le lot a pose M01 puis M02, qui portaient chacun, sur la meme
 *  semaine, une Schicht de la campagne non confirmee (board : M01 « 2
 *  offen », M02 « 1 offen »). Une fois sur NOTRE carte, ils devenaient « des
 *  notres » (`istBeName`) : la garde de « ⏰ Alle erinnern », qui relance
 *  l homme entier, aurait laisse passer au tour suivant un rappel et un cran
 *  d escalade sur leurs Schichten de la campagne. On les ecarte donc ici
 *  (`ZUSTAND.fremdOffen`, lu par `arbeitsKasten`). Et les fonctions essayees
 *  sont d abord CELLES DE L HOMME (`funktionen` du monde) : la porte juge les
 *  papiers de la fonction posee (`darfEingeplantWerden`, einsatzsteuerung/
 *  logic.js:416), et une fonction qu il ne tient pas n est qu un refus de
 *  plus.
 *
 *  `nur` (24.09, moyeu du bloc BE) : la liste FERMEE des hommes a essayer,
 *  dans cet ordre. Le contrat de noms veut m01 et m02 NOMMEMENT sur le
 *  Probekasten : ils ne passent pas par l ecart `fremdOffen`, qui choisit
 *  « un homme libre ». Les poser n ecrit rien sur la campagne ; ce qui vaut
 *  pour l homme entier reste garde ailleurs (« ⏰ Alle erinnern » BLOCKED tant
 *  qu ils attendent une Schicht de la campagne, `naechsterName` limite a
 *  `beOffen`, confirmations du moyeu Schicht par Schicht, jamais « Ganze
 *  Woche »).
 *
 *  `trotzBelegt` (24.09, tour 6c, einsatzleiter-4 fg-fahrer-fehlt) : avec
 *  `nur` SEULEMENT, les hommes nommes restent candidats meme s ils portent
 *  deja une carte de la colonne. La porte du plan ne juge pas la double
 *  affectation d un jour (`zellenEntscheidung` → `darfEingeplantWerden`,
 *  einsatzsteuerung/logic.js:475-500 : absence, formation, disponibilite,
 *  papiers de la fonction) ; c est l appelant qui a verifie AVANT que les
 *  deux Schichten ne se chevauchent pas. Sans cette option : inchange. */
async function personSetzen(page, o, ab, d, { ausser = [], nur = null, bevorzugt = null, ohneSakra = false, trotzBelegt = false } = {}) {
  const spalte = await kartenLesen(page, d);
  const belegtRoh = new Set((spalte && spalte.karten ? spalte.karten : []).flatMap((k) => k.team.map((t) => norm(t.nm))).filter(Boolean));
  const belegt = trotzBelegt && Array.isArray(nur) && nur.length ? new Set() : belegtRoh;
  const draussen = new Set(ausser.map(norm));
  const fremd = ZUSTAND.fremdOffen ? [...ZUSTAND.fremdOffen].map(norm) : [];
  const genannt = Array.isArray(nur) && nur.length;
  const welt = DATENSATZ.mitarbeiter || [];
  const liste = genannt
    ? nur.map((nm) => welt.find((m) => m && norm(m.name) === norm(nm)) || { name: nm })
    : welt.filter((m) => m && m.name && !fremd.includes(norm(m.name)));
  const kandidaten = liste
    .filter((m) => m && m.name && !belegt.has(norm(m.name)) && !draussen.has(norm(m.name)))
    .slice(0, 6);
  if (!kandidaten.length) {
    return { ok: false, grund: genannt
      ? `aucun des hommes demandes (${nur.join(", ")}) n est libre ce jour la dans la mosaique : ils sont deja sur une carte de la colonne, ou exclus`
      : `aucun Mitarbeiter du monde n est libre ce jour la : ils sont deja sur une carte de la colonne, ou ils attendent encore une confirmation sur une carte de la campagne de cette semaine (${JSON.stringify(ZUSTAND.fremdOffen ? [...ZUSTAND.fremdOffen] : [])})` };
  }
  const angelegt = await zeileAnlegen(page, ab);
  if (!angelegt.ok) return { ok: false, grund: angelegt.grund };
  await o.attendre(600);
  const fns = await funktionenLesen(page, ab);
  if (!fns.length) return { ok: false, grund: "le selecteur de fonction de la ligne neuve n offre aucune valeur" };
  await toastsHolen(page);
  const abgewiesen = [];
  for (const ma of kandidaten) {
    const name = ma.name;
    // 24.09 : `bevorzugt` passe devant (le Sakra du moyeu), `ohneSakra` ecarte
    // 150/175 (l autre homme du moyeu). Sans ces options : inchange.
    const alle = (ma.funktionen || []).filter((f) => fns.includes(f));
    let eigene = Array.isArray(bevorzugt) && bevorzugt.length
      ? [...bevorzugt.filter((f) => alle.includes(f)), ...alle.filter((f) => !bevorzugt.includes(f))] : alle;
    if (ohneSakra) eigene = eigene.filter((f) => !istSakraFunktion(f));
    const repli = ohneSakra ? fns.filter((f) => !istSakraFunktion(f)) : fns;
    for (const fn of (eigene.length ? eigene : repli).slice(0, 3)) {
      await letzteZeileSetzen(page, ab, "funktion", fn);
      await o.attendre(300);
      const gesetzt = await letzteZeileSetzen(page, ab, "gemeldet", name);
      if (!gesetzt.ok) return { ok: false, grund: gesetzt.grund, abgewiesen };
      await o.attendre(300);
      await letzteZeileVerlassen(page, ab);
      await o.attendre(1100);
      const zeilen = await teamZeilen(page, ab) || [];
      const letzte = zeilen[zeilen.length - 1] || {};
      const toasts = await toastsHolen(page);
      if (norm(letzte.gemeldet) === norm(name)) {
        return { ok: true, name, funktion: fn, abgewiesen, versuche: abgewiesen.length + 1 };
      }
      abgewiesen.push({ name, funktion: fn, toasts: toasts.map((t) => t.text).slice(0, 3) });
    }
  }
  return { ok: false, grund: "la porte du plan a refuse tous les couples (homme, fonction) essayes", abgewiesen };
}

// ------------------------------------------------------------
//  23.09.2026 — LA POSE DU KASTEN SE PROUVE PAR L ELEMENT, ET SON REFUS SE
//  NOMME.
//
//  Tour 3 du 23.09 : sept ancres de ce lot ont rendu le MEME BLOCKED, « le
//  Kasten neuf ne rend pas le champ Baustellen-Name … il ne s est pas ouvert
//  apres la pose ». La tuile avait bien ete cliquee (`gelegt: { ok: true,
//  wie: "tuile ＋ Baustelle" }`), et c est tout ce que la recette mesurait :
//  le CLIC, pas son effet (10e forme du faux vert).
//
//  CE QUE LE CODE FAIT DE CE CLIC (App.jsx, `PlanEdit`). `button.wm-slot`
//  appelle `onAddDay(d)`, c est-a-dire `addForDay(d)`, dont la PREMIERE
//  instruction est `if(monatSperrt(d))return;`. `monatSperrt` lit
//  `tagGesperrt(d)`, donc `monatZu[<mois du jour>]`, que l ecran demande a
//  `abschlussRepository.istGeschlossen` a chaque changement de semaine ;
//  quand le mois est clos, il pose un toast `err` qui NOMME le mois et rend
//  `true`. Rien d autre n arrive : ni `mut`, ni `kastenAngelegt`, ni
//  `openKasten`. Or `#k2-detail` n est rendu que sous
//  `openBi!=null&&week.blocks[openBi]`. Le jeudi 08.10 est en octobre, et le
//  mois de paie 2026-10 est CLOS depuis le 17.09 (le meme profil le lit le
//  meme soir sur son board Durchführung : « 🔒 … Oktober 2026 »).
//
//  CE QUI N EN EST PAS LA CAUSE :
//   · attendre plus longtemps : quand la pose passe, `addForDay` ouvre le
//     detail DANS LE MEME GESTE (`mut` est local — `updateWeek`, dont
//     l ecriture part plus tard par `saveWeekDebounced` —, puis
//     `openKasten(idx)`), sans attendre aucune ecriture ; `renderKasten`
//     n est pas un morceau `faul(` ;
//   · cliquer la carte neuve : `addForDay` ouvre le Kasten lui-meme ;
//   · le Kasten d hier : `eigeneKarten` n a trouve aucune carte a ce nom sur
//     les sept colonnes de la semaine, d ou la pose ; il n a jamais pu etre
//     pose depuis que le mois est clos ;
//   · le selecteur : `WochenboardGrid`, `addForDay` et `renderKasten` n ont
//     pas change entre le 17.09 et la tete du 23.09.
//
//  CE QUE LA POSE FAIT DESORMAIS (`kastenNeuOeffnen`).
//   1. Elle REFERME d abord tout Kasten deja ouvert. `setTitle` n a aucune
//      garde de mois : sur une pose refusee, l ancien code aurait ecrit
//      « BE-EL2 Probekasten … » dans le nom du Kasten reste ouvert — un objet
//      du monde, et son adresse de Stammdaten avec lui.
//   2. Elle clique la FEUILLE qui porte le `onClick` (le `button.wm-slot`
//      lui-meme), apres avoir mesure son rectangle : dans la fenetre, et ce
//      que `elementFromPoint` rend en son centre.
//   3. Elle ATTEND PAR ELEMENT, 40 s au plus, l un de trois faits : le
//      detail ouvert (`#k2-detail .bcard.k2` et son `input.k2-name`), un
//      toast `data-typ="err"` saisi par le guetteur arme avant le clic, ou
//      une carte neuve dans la colonne. Une carte neuve sans detail est
//      ouverte par son nom (la feuille `.wm-name`), et seulement si elle
//      porte la marque d une pose fraiche (« — », 07:00-15:00, derniere).
//   4. Elle PROUVE que le detail ouvert est le Kasten NEUF : nom vide, puce
//      du jour allumee. Sinon elle n ecrit rien.
//   5. Sinon, BLOCKED — avec ce qu elle voit : le toast (cite, jamais juge :
//      il passe par tt()), la colonne avant et apres, ce que rend
//      #k2-detail, et le point du clic.
// ------------------------------------------------------------

/** Le jour ISO de la colonne `d` de la semaine du geste (midi local : aucun
 *  fuseau ne fait basculer le jour). Il sert au motif, jamais au verdict. */
const spaltenTag = (g, d) => {
  const m = montagVon(tagVon(g));
  if (!m) return null;
  const x = new Date(`${m}T12:00:00`);
  x.setDate(x.getDate() + d);
  const p = (v) => String(v).padStart(2, "0");
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
};

/** Ce que la colonne `d` et le detail rendent : des chiffres, des classes,
 *  des valeurs de champ. Aucun mot traduit n y decide de rien. */
const poseSicht = (page, d) => page.evaluate((d) => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d] || null;
  const det = document.querySelector("#k2-detail");
  const k = det ? det.querySelector(".bcard.k2") : null;
  const nameFeld = det ? det.querySelector("input.k2-name") : null;
  const chips = det ? [...det.querySelectorAll(".k2-days .daychip")] : [];
  const zeit = det ? det.querySelector(".k2-day input.k2-in.t") : null;
  return {
    spalte: col ? {
      quantieme: n(col.querySelector(".wm-dh .wm-n")),
      karten: [...col.querySelectorAll(".wm-card")].map((c) => ({ titel: n(c.querySelector(".wm-name")), uhrzeit: n(c.querySelector(".wm-meta b")) })),
      kacheln: [...col.querySelectorAll("button.wm-slot")].filter((b) => !b.disabled).length,
      plus: col.querySelectorAll("button.wm-add").length,
    } : null,
    detail: det ? {
      id: k ? k.id : "",
      name_feld: !!nameFeld,
      name: nameFeld ? String(nameFeld.value || "") : null,
      puces: chips.length,
      tag_an: chips.length === 7 ? chips[d].classList.contains("on") : null,
      uhrzeit: zeit ? String(zeit.value || "") : null,
    } : null,
  };
}, d);

/** Clique la tuile de pose de la colonne `d` — la FEUILLE qui porte le
 *  `onClick` : `button.wm-slot`, ou `button.wm-add` quand la colonne porte
 *  deja trois cartes — apres avoir mesure son rectangle : dans la fenetre, et
 *  non recouverte (`elementFromPoint` rend le bouton ou l un de ses `span`).
 *  Une tuile que le doigt ne peut pas atteindre n est pas cliquee. */
const kachelKlicken = (page, d) => page.evaluate((d) => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  if (!col) return { ok: false, grund: `la colonne n° ${d} est absente de la mosaique` };
  const offen = (b) => !b.disabled && b.getClientRects().length > 0;
  const slot = [...col.querySelectorAll("button.wm-slot")].find(offen);
  const add = [...col.querySelectorAll("button.wm-add")].find(offen);
  const b = slot || add;
  if (!b) {
    return { ok: false, grund: `ni tuile « ＋ Baustelle » (button.wm-slot) ni bouton « + Schicht » (button.wm-add) actif dans la colonne n° ${d} (${col.querySelectorAll(".wm-card").length} carte(s), ${col.querySelectorAll("button.wm-slot").length} tuile(s) dont ${col.querySelectorAll("button.wm-slot:disabled").length} fermee(s))` };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "la tuile n a aucune surface a l ecran" };
  const cx = Math.round(r.left + r.width / 2);
  const cy = Math.round(r.top + r.height / 2);
  const fenster = `${window.innerWidth}×${window.innerHeight}`;
  if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) {
    return { ok: false, grund: `la tuile tombe hors de la fenetre (${cx},${cy} pour ${fenster})` };
  }
  const dessus = document.elementFromPoint(cx, cy);
  if (!dessus || !(dessus === b || b.contains(dessus))) {
    return { ok: false, grund: `la tuile est recouverte en ${cx},${cy} par « ${dessus ? (String(dessus.className || "") || dessus.tagName) : "rien"} »` };
  }
  b.click();
  return {
    ok: true,
    wie: slot ? "tuile ＋ Baustelle (button.wm-slot)" : "bouton + Schicht (button.wm-add)",
    label: n(b),
    rect: { x: cx, y: cy, w: Math.round(r.width), h: Math.round(r.height), fenster },
    getroffen: dessus === b ? "le bouton lui-meme" : `${dessus.tagName.toLowerCase()}.${String(dessus.className || "")} dans le bouton`,
  };
}, d);

/** Ouvre la carte FRAICHE de la colonne `d` par son nom (`.wm-name`, la
 *  feuille dont le clic remonte au `onClick` de la carte). Fraiche : la
 *  DERNIERE carte de la colonne (un bloc neuf prend le plus grand index), le
 *  titre « — » (le repli de la mosaique quand aucun nom n est pose) et
 *  l horaire 07:00-15:00 (celui que `addForDay` pose). Aucune autre carte
 *  n est touchee. */
const frischeKarteOeffnen = (page, d) => page.evaluate((d) => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  const karten = col ? [...col.querySelectorAll(".wm-card")] : [];
  const c = karten[karten.length - 1];
  if (!c) return { ok: false, grund: "la colonne ne porte aucune carte" };
  const titel = n(c.querySelector(".wm-name"));
  const uhrzeit = n(c.querySelector(".wm-meta b"));
  if (titel !== "—" || uhrzeit !== "07:00-15:00") {
    return { ok: false, grund: `la derniere carte de la colonne n est pas une pose fraiche (« ${titel} », ${uhrzeit || "sans horaire"}) : on ne l ouvre pas` };
  }
  const ziel = c.querySelector(".wm-name");
  ziel.scrollIntoView({ block: "center", behavior: "instant" });
  const r = ziel.getBoundingClientRect();
  const cx = Math.round(r.left + r.width / 2);
  const cy = Math.round(r.top + r.height / 2);
  if (!(r.width > 0 && r.height > 0) || cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) {
    return { ok: false, grund: `le nom de la carte fraiche tombe hors de la fenetre (${cx},${cy})` };
  }
  const dessus = document.elementFromPoint(cx, cy);
  if (!dessus || !(dessus === ziel || ziel.contains(dessus))) {
    return { ok: false, grund: `le nom de la carte fraiche est recouvert en ${cx},${cy} par « ${dessus ? (String(dessus.className || "") || dessus.tagName) : "rien"} »` };
  }
  ziel.click();
  return { ok: true, rect: { x: cx, y: cy } };
}, d);

/** Pose le Kasten neuf sur la colonne `d` et l OUVRE, prouve par l element.
 *  Rend { ok, id, schritte } ou { ok:false, grund, schritte }. N ecrit rien
 *  d autre que le clic de pose : le nom et l horaire restent a l appelante. */
async function kastenNeuOeffnen(page, o, g, d) {
  const s = { spalte: d, tag: spaltenTag(g, d) };
  // 1. Aucun Kasten ouvert : le champ du nom vise ensuite ne pourra etre que
  //    celui du Kasten neuf.
  const vor0 = await poseSicht(page, d);
  if (vor0.detail) {
    s.schon_offen = vor0.detail;
    await kastenSchliessen(page);
    const zu = Date.now() + 15000;
    for (;;) {
      if (!(await poseSicht(page, d)).detail) break;
      if (Date.now() > zu) {
        return { ok: false, schritte: s, grund: `un Kasten etait deja ouvert (${vor0.detail.id || "sans id"}, nom « ${vor0.detail.name || ""} ») et ne se referme pas en 15 s : la recette ne pose rien, le champ « Baustellen-Name » qu elle viserait serait le sien` };
      }
      await o.attendre(300);
    }
  }
  const vor = await poseSicht(page, d);
  s.vorher = vor.spalte;

  // 2. Le clic mesure, le guetteur arme et vide juste avant.
  await toastsHorchen(page);
  await toastsHolen(page);
  const klick = await kachelKlicken(page, d);
  s.klick = klick;
  if (!klick.ok) return { ok: false, schritte: s, grund: `la tuile de pose de la colonne n° ${d} (${s.tag || "jour illisible"}) ne se clique pas : ${klick.grund}` };

  // 3. L attente par element.
  const depart = Date.now();
  const sek = () => Math.round((Date.now() - depart) / 100) / 10;
  const toasts = [];
  let jetzt = vor;
  let neu_s = null;
  let err_s = null;
  for (;;) {
    for (const t of await toastsHolen(page).catch(() => [])) {
      toasts.push({ typ: t.typ || "", text: t.text, s: sek() });
      if (t.typ === "err" && err_s == null) err_s = sek();
    }
    jetzt = await poseSicht(page, d);
    if (jetzt.detail && jetzt.detail.name_feld) break;
    const mehr = !!(jetzt.spalte && vor.spalte && jetzt.spalte.karten.length > vor.spalte.karten.length);
    if (mehr && neu_s == null) neu_s = sek();
    if (mehr && !s.karte_geklickt && sek() - neu_s >= 3) s.karte_geklickt = await frischeKarteOeffnen(page, d);
    // Un refus : deux secondes encore pour un detail qui viendrait quand
    // meme, puis on juge sur ce qu on voit.
    if (err_s != null && !mehr && sek() - err_s >= 2) break;
    if (sek() >= 40) break;
    await o.attendre(300);
  }
  s.toasts = toasts;
  s.nachher = jetzt.spalte;
  s.detail = jetzt.detail;
  s.gewartet_s = sek();

  // 4. La preuve : c est le Kasten NEUF, et aucun autre.
  //    24.09.2026 : « nom vide, puce du jour allumee » ne distingue pas un
  //    Kasten neuf d un Kasten deja la et sans nom (une pose interrompue d un
  //    tour precedent, ou celle d un autre lot sur la meme colonne : le lot
  //    teamleiter pose « BE-S63-TL Probe-Kasten » le meme jeudi 08.10).
  //    `addForDay` ajoute la carte ET ouvre le detail dans le meme geste
  //    (App.jsx:4787) : la colonne doit donc porter une carte de plus.
  const vorN = vor.spalte ? vor.spalte.karten.length : null;
  const nachN = jetzt.spalte ? jetzt.spalte.karten.length : null;
  if (jetzt.detail && jetzt.detail.name_feld) {
    const neueKarte = vorN != null && nachN != null && nachN > vorN;
    if (jetzt.detail.name !== "" || jetzt.detail.tag_an !== true || !neueKarte) {
      const puce = jetzt.detail.tag_an === true ? "allumee" : jetzt.detail.tag_an === false ? "ETEINTE" : `illisible (${jetzt.detail.puces} puce(s))`;
      return { ok: false, schritte: s, grund: `un Kasten s est ouvert apres le clic, mais ce n est pas un Kasten neuf de la colonne n° ${d} : #k2-detail rend ${jetzt.detail.id || "(sans id)"}, nom « ${jetzt.detail.name} », puce du jour ${puce}, ${vorN == null ? "?" : vorN} carte(s) dans la colonne avant le clic et ${nachN == null ? "?" : nachN} apres. La recette n y ecrit rien.` };
    }
    return { ok: true, id: jetzt.detail.id, schritte: s };
  }

  // 5. Rien ne s est ouvert : on dit ce qu on voit.
  const spalte = `colonne n° ${d} (${s.tag || "jour illisible"}, quantieme « ${(jetzt.spalte && jetzt.spalte.quantieme) || "?"} ») : ${vorN == null ? "?" : vorN} carte(s) avant le clic, ${nachN == null ? "?" : nachN} apres, ${jetzt.spalte ? jetzt.spalte.kacheln : "?"} tuile(s) ouverte(s)`;
  const detail = jetzt.detail ? `#k2-detail est la (${jetzt.detail.id || "sans id"}) mais sans input.k2-name` : "#k2-detail est absent";
  const punkt = `clic mesure en ${klick.rect.x},${klick.rect.y} (fenetre ${klick.rect.fenster}), recu par ${klick.getroffen}`;
  const alle = toasts.map((t) => `[${t.typ || "?"} a ${t.s} s] ${t.text}`).join(" · ") || "aucun";
  const err = toasts.filter((t) => t.typ === "err");
  // 24.09.2026 — UN TOAST ROUGE N EST PAS FORCEMENT CELUI DU MOIS. Le refus
  // de `monatSperrt` NOMME le mois : `${monthLabel(m)} — …` (App.jsx:4372),
  // et `monthLabel` rend le mois ET L ANNEE dans toutes les langues
  // (lib/dates.js:196, `year:"numeric"`). D autres toasts `err` peuvent
  // tomber dans la fenetre sans rapport avec la pose (le rapprochement des
  // absences, App.jsx:4391 ; un echec d ecriture). On n accuse le mois clos
  // que sur un toast qui porte l annee du jour ; sinon on cite, sans conclure.
  const jahr = s.tag ? s.tag.slice(0, 4) : "";
  const monatErr = err.filter((t) => jahr && String(t.text || "").includes(jahr));
  if (monatErr.length) {
    return { ok: false, schritte: s, grund: `la porte du plan a REFUSE la pose : toast d erreur ${monatErr[0].s} s apres le clic, « ${monatErr[0].text} ». `
      + "`addForDay` n a qu un refus qui parle, `monatSperrt(d)` : le jour tombe dans un mois CLOS (`monatZu`, lu par `abschlussRepository.istGeschlossen`) ; "
      + "l autre garde, `nurLesen`, se tait et aurait ferme la tuile. "
      + `Rien n a ete ecrit — ${spalte} ; ${detail} ; ${punkt}. Toasts : ${alle}. `
      + `Precondition : rouvrir le mois ${s.tag ? s.tag.slice(0, 7) : "de ce jour"} (Monatsabschluss : « Monat wieder öffnen », motif obligatoire, puis « Öffnen » ; profils master, chefin, lohn). La recette ne rouvre pas un mois.` };
  }
  if (err.length && !(vorN != null && nachN != null && nachN > vorN)) {
    return { ok: false, schritte: s, grund: `aucun Kasten ne s est ouvert en ${s.gewartet_s} s, et un toast d erreur est tombe ${err[0].s} s apres le clic, « ${err[0].text} », qui ne nomme pas l annee ${jahr || "du jour"} : ce n est pas le refus de \`monatSperrt\` (qui nomme le mois et l annee, App.jsx:4372), la recette ne conclut donc pas au mois clos — ${spalte} ; ${detail} ; ${punkt}. Toasts : ${alle}.` };
  }
  if (vorN != null && nachN != null && nachN > vorN) {
    const nachKlick = s.karte_geklickt
      ? ` — meme apres un clic sur son nom (${s.karte_geklickt.ok ? `mesure en ${s.karte_geklickt.rect.x},${s.karte_geklickt.rect.y}` : s.karte_geklickt.grund})`
      : "";
    return { ok: false, schritte: s, grund: `une carte neuve est apparue mais aucun Kasten ne s est ouvert en ${s.gewartet_s} s${nachKlick} — ${spalte} ; ${detail} ; ${punkt}. Toasts : ${alle}.` };
  }
  return { ok: false, schritte: s, grund: `aucun effet en ${s.gewartet_s} s apres le clic sur la tuile : ni Kasten ouvert, ni carte neuve, ni toast d erreur — ${spalte} ; ${detail} ; ${punkt}. Toasts : ${alle}.` };
}

/** LE KASTEN DU LOT, retrouve par son nom ou pose s il manque, avec au
 *  moins UN homme nomme et au moins `offen` hommes encore en attente de
 *  confirmation. Rend { ok, d, i, titel, uhrzeit, namen, benannt,
 *  bestaetigt, offen, neu, hinzugefuegt } ou un motif. `ZUSTAND.beNamen`
 *  recoit tous les noms de la carte : ce sont les seuls hommes que les
 *  ancres du board ont le droit de toucher. */
async function arbeitsKasten(page, o, g, { offen = 0 } = {}) {
  // 24.09.2026 — LE MOYEU, UNE FOIS PAR LAUF, AVANT TOUT GESTE DU BOARD.
  // Il s assure du contrat de noms que les lots en aval lisent (voir
  // `beHubSichern`). Il passe AVANT les ancres « Bestätigungen » : m01 et m02
  // y sont confirmes a leur place, et ne peuvent donc plus etre pris par
  // `naechsterName` pour une reponse saisie puis ecartee. Son resultat ne
  // decide d aucun verdict de CE lot : il est mesure (`be_el2_hub`) et garde
  // dans ZUSTAND.hub pour le rapport.
  if (!ZUSTAND.hub && !ZUSTAND.hubLaeuft) {
    ZUSTAND.hubLaeuft = true;
    try { ZUSTAND.hub = await beHubSichern(page, o, g); }
    catch (e) { ZUSTAND.hub = { ok: false, grund: `le moyeu a rompu : ${String((e && e.message) || e).slice(0, 200)}` }; }
    finally { ZUSTAND.hubLaeuft = false; }
    try { o.mesure("be_el2_hub", ZUSTAND.hub); } catch { /* releve seulement */ }
  }
  const w = await arbeitsWoche(page, o, g);
  if (!w.ok) return { ok: false, grund: w.grund, woche: w };
  const titel = titelVon(g);
  const d = spalteVon(g);
  const schritte = { woche: { tage: w.tage, kw: w.kw, wie: w.wie }, titel, spalte: d };
  // Les hommes qui attendent encore sur une carte de la campagne de cette
  // semaine (voir `farbenLesen`) : lus ICI, sur le plan, avant toute pose ;
  // `personSetzen` les ecarte, « ⏰ Alle erinnern » les tient pour etrangers
  // meme s ils sont aussi sur notre carte. 24.09 : le samedi de la
  // Freigabe-Probe n entre dans aucun des deux comptes (`ohneSpalte`).
  const farben = await farbenLesen(page, o, titel, { ohneSpalte: samstagSpalteVon(g) });
  ZUSTAND.fremdOffen = farben ? new Set(farben.fremd) : null;
  schritte.fremd_offen = farben ? farben.fremd : null;

  let karten = await eigeneKarten(page, titel);
  if (karten.length > 1) schritte.gleichnamige_karten = karten.map((k) => ({ d: k.d, i: k.i, uhrzeit: k.uhrzeit, namen: k.namen }));
  let neu = false;
  if (!karten.length) {
    // Poser : la tuile de la colonne ouvre le Kasten neuf ; on le nomme,
    // on lui donne son horaire, on le referme et on le RELIT dans la
    // mosaique — c est la relecture qui prouve la pose, pas le clic.
    // 23.09 : l OUVERTURE aussi se prouve (`kastenNeuOeffnen`), et un refus
    // de la porte se nomme au lieu de se lire « ne s est pas ouvert ».
    const gelegt = await kastenNeuOeffnen(page, o, g, d);
    schritte.gelegt = gelegt.schritte;
    if (!gelegt.ok) return { ok: false, grund: `le Kasten du lot « ${titel} » manque et ne peut pas etre pose : ${gelegt.grund}`, schritte };
    // Le nom s ecrit DANS le Kasten prouve neuf, vise par son id : si le
    // detail changeait entre la preuve et l ecriture, rien ne s ecrirait.
    const benannt = await neuenKastenBenennen(page, o, d, gelegt, titel);
    if (!benannt.ok) return { ok: false, grund: `le Kasten du lot « ${titel} » : ${benannt.grund}`, schritte };
    if (benannt.wieder_geoeffnet) schritte.wieder_geoeffnet = true;
    const wurzel = benannt.wurzel;
    await o.attendre(250);
    await feldVerlassen(page, "input.k2-name", { wurzel });
    await o.attendre(900);
    // 24.09.2026 : l horaire s ecrit dans le MEME Kasten prouve que le nom
    // (`wurzel`), jamais dans « le premier `input.k2-in.t` de #k2-detail ».
    // L horaire est de la paie (`setDay`, App.jsx:5412-5418) : si le detail
    // avait change entre le nom et l horaire, il serait tombe sur les
    // heures d un Kasten qui n est pas a nous.
    schritte.uhrzeit = await feldSetzen(page, "input.k2-in.t", UHRZEIT, { wurzel });
    if (schritte.uhrzeit === true) { await feldVerlassen(page, "input.k2-in.t", { wurzel }); await o.attendre(600); }
    await kastenSchliessen(page);
    await o.attendre(SCHREIBEN_MS);
    karten = await eigeneKarten(page, titel);
    if (!karten.length) return { ok: false, grund: `le Kasten « ${titel} » vient d etre pose sur la colonne n° ${d} mais ne se relit pas dans la mosaique`, schritte };
    neu = true;
  }
  let karte = karten.find((k) => k.d === d) || karten[0];
  schritte.karte_vorher = karte;

  // Les hommes : un au moins, et `offen` encore en attente. Ce qui manque
  // s ajoute ; rien ne se retire.
  const hinzugefuegt = [];
  const abgewiesen = [];
  // Un pied de carte illisible n est pas un compte : quand la chaine exige
  // des hommes en attente et que la carte ne dit pas combien elle en a, on
  // s arrete et on le dit, au lieu de laisser le board trancher plus loin.
  if (offen > 0 && karte.offen == null) {
    return { ok: false, grund: `le pied de la carte « ${titel} » (.wm-conf, « confirmes / pourvus ») ne se lit pas : impossible de savoir combien d hommes du lot attendent encore (lu : ${JSON.stringify(karte)})`, schritte };
  }
  const fehltName = () => (karte.benannt == null ? karte.namen.length : karte.benannt) < 1;
  const fehltOffen = () => karte.offen == null ? false : karte.offen < offen;
  if (fehltName() || fehltOffen()) {
    const auf = await kastenOeffnen(page, o, karte);
    if (!auf.ok) return { ok: false, grund: `le Kasten du lot ne s ouvre pas pour y poser un homme : ${auf.grund}`, schritte };
    for (let versuch = 0; versuch < 4 && (fehltName() || fehltOffen()); versuch++) {
      const pose = await personSetzen(page, o, auf.abschnitt, karte.d, { ausser: [...karte.namen, ...hinzugefuegt.map((h) => h.name)] });
      if (!pose.ok) { abgewiesen.push(pose); break; }
      hinzugefuegt.push({ name: pose.name, funktion: pose.funktion, versuche: pose.versuche });
      await o.attendre(SCHREIBEN_MS);
      // On relit la carte a travers le Kasten ouvert : le pied de carte ne
      // se met a jour qu a la fermeture, on compte donc les lignes nommees.
      const zeilen = await teamZeilen(page, auf.abschnitt) || [];
      const namen = zeilen.map((z) => z.gemeldet).filter((x) => norm(x));
      karte = { ...karte, namen, benannt: namen.length, offen: (karte.offen || 0) + 1 };
    }
    await kastenSchliessen(page);
    await o.attendre(600);
    const nachher = await eigeneKarten(page, titel);
    karte = nachher.find((k) => k.d === karte.d) || nachher[0] || karte;
  }
  schritte.karte_nachher = karte;
  schritte.hinzugefuegt = hinzugefuegt;
  schritte.abgewiesen = abgewiesen;

  karte.namen.forEach((nm) => ZUSTAND.beNamen.add(nm));
  // Qui, sur NOTRE carte, attend encore : relu APRES les ajouts (les
  // couleurs sont chargees depuis la premiere lecture, la seconde est
  // immediate). `naechsterName` ne choisit que parmi eux.
  const farbenNach = (hinzugefuegt.length || neu) ? await farbenLesen(page, o, titel, { ohneSpalte: samstagSpalteVon(g) }) : farben;
  ZUSTAND.beOffen = farbenNach ? new Set(farbenNach.eigen) : null;
  if (farbenNach) ZUSTAND.fremdOffen = new Set(farbenNach.fremd);
  schritte.be_offen = farbenNach ? farbenNach.eigen : null;
  const ergebnis = { ok: true, d: karte.d, i: karte.i, titel, uhrzeit: karte.uhrzeit,
    namen: karte.namen, benannt: karte.benannt, bestaetigt: karte.bestaetigt, offen: karte.offen,
    neu, hinzugefuegt, abgewiesen, schritte };
  if ((karte.benannt == null ? karte.namen.length : karte.benannt) < 1) {
    return { ...ergebnis, ok: false,
      grund: `le Kasten du lot « ${titel} » ne porte aucun homme nomme et aucun n a pu y etre pose : ${abgewiesen.map((a) => a.grund).join(" ; ") || "aucune tentative"}` };
  }
  if (karte.offen != null && karte.offen < offen) {
    return { ...ergebnis, ok: false,
      grund: `le Kasten du lot « ${titel} » porte ${karte.offen} homme(s) encore en attente de confirmation au lieu des ${offen} qu il faut pour jouer cette chaine (pied de carte « ${karte.bestaetigt}/${karte.benannt} »), et aucun homme de plus n a pu y etre pose : ${abgewiesen.map((a) => a.grund).join(" ; ") || "aucune tentative"}. Ses hommes d hier ont ete valides par un tour precedent. NE PAS supprimer ce Kasten par sa cascade (\`delB\` efface par nom, dans toutes les semaines, les LN, Ist, reponses, Fahrten et pieces que lnb, material, kraftstoff et fahrgemeinschaft y ont poses, baustelleCascade.js:698-964). Quand aucun homme libre ne reste a ajouter, la suite est une decision du pupitre, pas une suppression.` };
  }
  ZUSTAND.kasten = ergebnis;
  return ergebnis;
}

/** Rouvre le Kasten de travail et rend l index de la section du jour. */
async function kastenOeffnen(page, o, k) {
  const s = await kartenLesen(page, k.d);
  // 24.09.2026 : le repli se fait par le NOM, plus par l index. `[k.i]`
  // ouvrait la carte qui occupe cette place quand l horaire relu differait
  // (echo du serveur sur `08:00-16:00`) — et la colonne du jeudi 08.10 porte
  // aussi « BE-S63-TL Probe-Kasten » du lot teamleiter : `personSetzen`,
  // « mit Auto » et le Material auraient ecrit dans le Kasten d un autre.
  const karte = (s.karten || []).find((c) => norm(c.titel) === norm(k.titel) && norm(c.uhrzeit) === norm(k.uhrzeit))
    || (s.karten || []).find((c) => norm(c.titel) === norm(k.titel));
  if (!karte) return { ok: false, grund: `la colonne n° ${k.d} ne porte plus la carte « ${k.titel} » ${k.uhrzeit}` };
  if (!await karteOeffnen(page, k.d, karte.i)) return { ok: false, grund: "la carte ne s ouvre pas au clic sur son nom" };
  await o.attendre(1300);
  const ab = await tagAbschnitt(page, k.d);
  if (!ab.ok) return { ok: false, grund: `la section du jour manque au Kasten ouvert : ${ab.grund}` };
  return { ok: true, i: karte.i, abschnitt: ab.index, karte };
}

// ------------------------------------------------------------
//  LA SECTION DU JOUR : l equipe, sa colonne « mit Auto », le Material.
// ------------------------------------------------------------
const teamZeilen = (page, ab) => page.evaluate((ab) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  if (!tg) return null;
  return [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")].map((tr, i) => {
    const sel = tr.querySelector("select.k2-in.cell");
    const inp = [...tr.querySelectorAll("input.k2-in.cell")];
    const chk = tr.querySelector("td.k2-auto input[type=checkbox]");
    return {
      i,
      funktion: sel ? sel.value : "",
      gemeldet: inp[0] ? inp[0].value : "",
      auto: chk ? !!chk.checked : null,
      auto_gesperrt: chk ? !!chk.disabled : null,
    };
  });
}, ab);

/** Coche (ou decoche) la case « mit Auto » d une ligne. Un `input` de type
 *  checkbox n obeit qu a un VRAI clic : poser `checked` a la main ne
 *  declencherait pas le `onChange` de React. */
const autoSetzen = (page, ab, zeile, wert) => page.evaluate(({ ab, zeile, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  if (!tg) return { ok: false, grund: `la section du jour n° ${ab} manque au Kasten` };
  const tr = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")][zeile];
  if (!tr) return { ok: false, grund: `la ligne d equipe n° ${zeile} manque` };
  const chk = tr.querySelector("td.k2-auto input[type=checkbox]");
  if (!chk) return { ok: false, grund: "la colonne « mit Auto » (td.k2-auto) manque a la ligne" };
  if (chk.disabled) return { ok: false, grund: "la case « mit Auto » est fermee (disabled) : ce profil n ecrit pas le plan" };
  if (!!chk.checked === !!wert) return { ok: true, schon: true };
  chk.scrollIntoView({ block: "center", behavior: "instant" });
  const r = chk.getBoundingClientRect();
  chk.click();
  return { ok: true, schon: false, rechteck: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
}, { ab, zeile, wert });

const matZeilen = (page, ab) => page.evaluate((ab) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  if (!tg) return null;
  const t = tg.querySelector("table.k2-team.k2-mat");
  if (!t) return [];
  return [...t.querySelectorAll("tbody tr")].map((tr, i) => {
    // 01.10.2026 (clause 310) : depuis le 30.09 (W5) le nom et l unite sont
    // des NamensWahl (ancres k2-material / k2-einheit, App.jsx l.9068 et
    // l.9083) et la Menge un GeduldigesFeld (ancre mat-menge). La datalist
    // `k2-matnames` n existe plus. L ancien rang reste en repli.
    const mg = [...tr.querySelectorAll("input.mat-mg")];
    const name = tr.querySelector('input[data-anker="k2-material-feld"]') || tr.querySelector('input[list="k2-matnames"]');
    const menge = tr.querySelector('input[data-anker="mat-menge"]') || mg[0];
    const einheit = tr.querySelector('input[data-anker="k2-einheit-feld"]') || mg[1];
    return {
      i,
      name: name ? name.value : "",
      menge: menge ? menge.value : "",
      einheit: einheit ? einheit.value : "",
      marken: [...tr.querySelectorAll(".wchip")].map((c) => (c.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 3),
    };
  });
}, ab);

/** « + Material » : LE `button.btn-addp` DE LA SECTION QUI N EST PAS DANS
 *  `.k2-teamwrap`. Le premier, lui, est « + Mitarbeiter » et vit dans le
 *  cadre de la table d equipe (App.jsx:6600). Viser la classe seule
 *  ajouterait un homme la ou l on veut une position de materiel. */
const matAnlegen = (page, ab) => page.evaluate((ab) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  if (!tg) return { ok: false, grund: `la section du jour n° ${ab} manque au Kasten` };
  const b = [...tg.querySelectorAll("button.btn-addp")].find((x) => !x.closest(".k2-teamwrap"));
  if (!b) return { ok: false, grund: "le bouton « + Material » n est pas offert (droit d ecriture du domaine material ?)" };
  if (b.disabled) return { ok: false, grund: "le bouton « + Material » est ferme (disabled)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: (b.innerText || "").replace(/\s+/g, " ").trim() };
}, ab);

const matSetzen = (page, ab, zeile, feld, wert) => page.evaluate(({ ab, zeile, feld, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  if (!tg) return { ok: false, grund: "section du jour absente" };
  const t = tg.querySelector("table.k2-team.k2-mat");
  if (!t) return { ok: false, grund: "la table du Material n est pas rendue (aucune position sur ce jour)" };
  const tr = [...t.querySelectorAll("tbody tr")][zeile];
  if (!tr) return { ok: false, grund: `la position de Material n° ${zeile} manque` };
  // 01.10.2026 (clause 310) : par ANCRE (voir `matZeilen`), le rang en repli.
  const mg = [...tr.querySelectorAll("input.mat-mg")];
  const el = feld === "name" ? (tr.querySelector('input[data-anker="k2-material-feld"]') || tr.querySelector('input[list="k2-matnames"]'))
    : feld === "menge" ? (tr.querySelector('input[data-anker="mat-menge"]') || mg[0])
      : (tr.querySelector('input[data-anker="k2-einheit-feld"]') || mg[1]);
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque a la position` };
  if (el.readOnly) return { ok: false, grund: `le champ « ${feld} » est en lecture seule : ce profil n ecrit pas le Material` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  // LE BLUR ECRIT. Une NamensWahl n ecrit rien a la frappe (namenKern.js :
  // « LA FRAPPE N'ÉCRIT PAS »), un GeduldigesFeld ne remet sa valeur qu a la
  // perte du focus ou a Entree (`onCommit`) : sans ce blur, la position
  // restait vide au rechargement.
  el.blur();
  return { ok: true };
}, { ab, zeile, feld, wert });

/** Le jeton et le bandeau de Stellungnahme de l en-tete du Kasten ouvert. */
const stellungnahmeSicht = (page) => page.evaluate(() => {
  const k = document.querySelector("#k2-detail .bcard.k2") || document.querySelector("#k2-detail");
  if (!k) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const chip = [...k.querySelectorAll(".k2-head .wchip")].find((c) => (c.innerText || "").includes("✍"));
  const band = k.querySelector(".k2-strip.st-banner");
  return {
    chip: chip ? n(chip) : null,
    chip_titel: chip ? (chip.getAttribute("title") || "") : null,
    banner: band ? n(band) : null,
    banner_fett: band ? n(band.querySelector("b")) : null,
  };
});

/** La ligne de la carte dans la mosaique : le nom, la fonction, et le 🚗
 *  (`.wm-car`) que la carte pose quand la cellule porte « mit Auto ». */
const karteCrew = (page, d, i) => page.evaluate(({ d, i }) => {
  const col = [...document.querySelectorAll(".wm .wm-grid > .wm-col")][d];
  const c = col ? [...col.querySelectorAll(".wm-card")][i] : null;
  if (!c) return null;
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return {
    titel: n(c.querySelector(".wm-name")),
    uhrzeit: n(c.querySelector(".wm-meta b")),
    crew: [...c.querySelectorAll(".wm-crow")].map((r) => ({
      nm: n(r.querySelector(".wm-ci b")), fn: n(r.querySelector(".wm-ci em")),
      auto: !!r.querySelector(".wm-car"),
    })),
  };
}, { d, i });

// ------------------------------------------------------------
//  LE BOARD « WER HAT NICHT BESTÄTIGT » (UnbestaetigtBoard.jsx).
// ------------------------------------------------------------
const zuBestaetigungen = async (page, o) => {
  const nav = await zuVue(page, o, "unbest", { gruppe: "KOMMUNIKATION", label: "Bestätigungen" });
  if (!nav.ok) return { ok: false, grund: `l ecran Bestätigungen n est pas atteint : ${nav.grund}` };
  // La semaine de ce board est celle du WeekPicker, partagee avec le plan.
  if (ZUSTAND.woche && ZUSTAND.woche.index != null) {
    const jetzt = (await wocheLesen(page)).gewaehlt;
    if (jetzt !== ZUSTAND.woche.index) {
      await wocheSetzen(page, ZUSTAND.woche.index);
      await o.attendre(1600);
    }
  }
  const fin = Date.now() + 20000;
  for (;;) {
    const da = await page.evaluate(() => !!document.querySelector(".ub"));
    if (da) break;
    if (Date.now() > fin) return { ok: false, grund: "le board (.ub) ne se rend pas en 20 s apres l arrivee sur l ecran" };
    await o.attendre(400);
  }
  await o.attendre(600);
  return { ok: true, woche: (await wocheLesen(page)).gewaehlt };
};

const boardLesen = (page) => page.evaluate(() => {
  const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const ub = document.querySelector(".ub");
  if (!ub) return null;
  const zeilen = [...ub.querySelectorAll(".ub-row")].map((r) => {
    const st = r.querySelector(".ub-stufe");
    const btn = r.querySelector(".ub-btns button");
    return {
      name: n(r.querySelector(".ub-name b")),
      spaet: r.classList.contains("late"),
      chips: [...r.querySelectorAll(".ub-name .ub-chip")].map(n),
      // Le nombre d ATTENTES de la ligne, lu par la CLASSE des puces et leur
      // chiffre : `rot` = offen, `orange` = unsicher / neu zu bestätigen
      // (UnbestaetigtBoard.jsx:313-316). `rot2` (abgelehnt) n est pas une
      // attente, `blau` (neu seit Bestätigung) redit une des autres. Le mot
      // est traduit, la classe et le chiffre ne le sont pas.
      wartend: [...r.querySelectorAll(".ub-name .ub-chip")]
        .filter((c) => c.classList.contains("rot") || c.classList.contains("orange"))
        .reduce((s, c) => { const m = /(\d+)/.exec(n(c)); return s + (m ? +m[1] : 0); }, 0),
      // Un statut se lit dans sa PASTILLE, jamais dans le bouton qui propose
      // l action : `.kf-chip` porte l escalade calculee par `relanceStufe`.
      eskalation: [...r.querySelectorAll(".ub-meta .kf-chip")].map((c) => ({ text: n(c), klasse: String(c.className || "") })),
      stufe_text: n(st),
      stufe_klasse: st ? String(st.className || "") : "",
      meta: n(r.querySelector(".ub-meta")).slice(0, 220),
      erfassen_da: !!btn,
      erfassen_gesperrt: btn ? !!btn.disabled : null,
      erfassen_titel: btn ? (btn.getAttribute("title") || "") : "",
      whatsapp_da: !!r.querySelector("a.btn-wa"),
      panel_offen: !!r.querySelector(".ub-erf"),
    };
  });
  const rueck = [...ub.querySelectorAll(".ub-rk")].map((r) => {
    const p = r.querySelector(".bst-pill");
    return {
      name: n(r.querySelector(".ub-rk-main b")),
      kopf: n(r.querySelector(".ub-rk-main > div")),
      pille: p ? n(p) : null,
      pille_klasse: p ? String(p.className || "") : "",
      grund: n(r.querySelector(".bst-grund")),
      meta: n(r.querySelector(".ub-meta")),
      knoepfe: [...r.querySelectorAll(".ub-btns button")].map((b) => ({ text: n(b), klasse: String(b.className || ""), gesperrt: !!b.disabled })),
    };
  });
  return {
    zeilen,
    rueck,
    historie: [...ub.querySelectorAll(".ub-hist-i")].map((h) => ({ text: n(h), klasse: String(h.className || "") })),
    hinweise: [...ub.querySelectorAll(".hint")].map(n).slice(0, 6),
    abschnitte: [...ub.querySelectorAll(".sec .sec-t")].map(n),
    refus_am_schirm: [...ub.querySelectorAll(".hint")].map(n).some((t) => /⛔/.test(t)),
  };
});

/** Relit le board en boucle jusqu a ce que `pruefen(board)` soit vrai, ou
 *  jusqu au plafond. Doctrine B : la saisie reste, la file reessaie, le
 *  serveur converge — une ligne peut n arriver qu apres quelques secondes. */
async function boardAbwarten(page, pruefen, { sekunden = 25, pas = 900 } = {}) {
  const depart = Date.now();
  let board = null;
  for (;;) {
    board = await boardLesen(page);
    if (board && pruefen(board)) return { ok: true, board, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    if (Date.now() - depart > sekunden * 1000) return { ok: false, board, gewartet_s: Math.round((Date.now() - depart) / 100) / 10 };
    await warten(pas);
  }
}

/** Ouvre le panneau « 💬 Rückmeldung erfassen » de la ligne du nom donne. */
const erfassenOeffnen = (page, name) => page.evaluate((name) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const r = [...document.querySelectorAll(".ub .ub-row")].find((x) => n((x.querySelector(".ub-name b") || {}).innerText) === n(name));
  if (!r) return { ok: false, grund: `aucune ligne au nom de « ${name} » sur le board` };
  if (r.querySelector(".ub-erf")) return { ok: true, schon: true };
  const b = r.querySelector(".ub-btns button");
  if (!b) return { ok: false, grund: "la ligne ne porte aucun bouton « Rückmeldung erfassen »" };
  if (b.disabled) return { ok: false, grund: `le bouton « Rückmeldung erfassen » est ferme : « ${b.getAttribute("title") || "sans motif"} »` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, schon: false };
}, name);

const erfassenPanel = (page, name) => page.evaluate((name) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const r = [...document.querySelectorAll(".ub .ub-row")].find((x) => n((x.querySelector(".ub-name b") || {}).innerText) === n(name));
  const p = r ? r.querySelector(".ub-erf") : null;
  if (!p) return null;
  // AUDIT DU 08.10.2026 (lot 1) : la Quelle est une JosanWahl
  // (UnbestaetigtBoard.jsx l.476) ; ses options n existent que feuille
  // ouverte. Sur la forme de la maison on lit le LIBELLE affiche, et la liste
  // des canaux reste `null` (inconnue, pas vide).
  const sel = p.querySelector("select.inp");
  const jw = p.querySelector(".ub-erf-q .jw-wert");
  return {
    kopf: n((p.querySelector(".ub-erf-h") || {}).innerText),
    quellen: sel ? [...sel.options].map((o) => o.value) : null,
    quelle: sel ? sel.value : (jw ? n(jw.innerText) : null),
    quelleArt: sel ? "nativ" : (jw ? "hauswahl" : null),
    grund: (() => { const t = p.querySelector("textarea"); return t ? t.value : null; })(),
    knoepfe: [...p.querySelectorAll(".ub-erf-row button")].map((b) => ({
      text: n(b.innerText), klasse: String(b.className || ""), gesperrt: !!b.disabled, titel: b.getAttribute("title") || "" })),
    schichten: [...p.querySelectorAll(".ub-erf-s")].map((s) => n(s.innerText)).slice(0, 10),
  };
}, name);

/** L ordre des canaux, recopie de src/modules/bestaetigung/versionierung.js
 *  l.183 (BESTAETIGUNG_QUELLEN) : la feuille de la JosanWahl les rend dans cet
 *  ordre (UnbestaetigtBoard.jsx l.478), et leur LIBELLE passe par `tt()`.
 *  Le RANG est donc la seule clef qui vaut dans les six langues. */
const UB_QUELLEN = ["app", "whatsapp", "telefon", "manuell", "tausch"];

// AUDIT DU 08.10.2026 (lot 1) : la Quelle n est plus un <select> natif
// (clause 459). L ancien geste cherchait `select.inp`, ne le trouvait pas,
// rendait { ok:false } que les appelants ne lisaient pas, et la reponse
// partait avec le canal par defaut au lieu de « telefon ». Le canal se pose
// desormais par waehlen(), dans le panneau de LA ligne de l homme, par son
// rang, et se relit sur le bouton.
const panelFeldSetzen = async (page, name, was, wert) => {
  if (was === "quelle") {
    const rang = UB_QUELLEN.indexOf(String(wert));
    if (rang < 0) return { ok: false, grund: `le canal « ${wert} » n est pas un canal de la maison (${UB_QUELLEN.join(", ")})` };
    const r = await waehlen(page, null,
      { innerhalb: { sel: ".ub .ub-row", textSel: ".ub-name b", text: name, innen: ".ub-erf" }, index: 0 },
      rang, { marke: "ub-quelle" });
    return r.ok ? { ok: true, art: r.art, text: r.text, rang } : { ok: false, art: r.art || null, grund: r.grund };
  }
  return panelGrundSetzen(page, name, wert);
};

const panelGrundSetzen = (page, name, wert) => page.evaluate(({ name, wert }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const r = [...document.querySelectorAll(".ub .ub-row")].find((x) => n((x.querySelector(".ub-name b") || {}).innerText) === n(name));
  const p = r ? r.querySelector(".ub-erf") : null;
  if (!p) return { ok: false, grund: "le panneau de saisie n est pas ouvert" };
  const ta = p.querySelector("textarea");
  if (!ta) return { ok: false, grund: "le champ Grund manque au panneau" };
  ta.focus();
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(wert));
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { name, wert });

/** Le « ✓ » d UNE Schicht du panneau : la ligne `.ub-erf-s` dont le
 *  libelle (`schichtLabel` = « Do 08:00-16:00 · <chantier> »,
 *  UnbestaetigtBoard.jsx:41) porte le nom du Kasten du lot, et son
 *  `button.bst-ok.mini` (l.499-501) → `erfasse(name, "schicht", …)`.
 *
 *  POURQUOI LA SCHICHT ET PAS « Ganze Woche » (17.09.2026). Une reponse
 *  « woche » couvre TOUTES les Schichten de l homme sur la semaine qui
 *  comptent — `gedeckteEinsaetze` (rueck.js:152) prend `wirk.zaehlt ||
 *  unbestaetigt`, donc aussi celles que la campagne a DEJA confirmees ; a la
 *  validation, `wendeRueckAn` (rueck.js:159) les reecrit (last-write-wins :
 *  source « telefon », horodatage d aujourd hui) alors qu elles ne sont pas
 *  a nous. La Schicht du Kasten du lot est le seul objet que la regle du
 *  13.09 nous laisse ecrire. La fonction est la meme (« ganze Woche ou
 *  Schicht par Schicht », fiche S30), le fait relu aussi : l entree de la
 *  file, sa pastille, son motif. */
const schichtBestaetigen = (page, name, titel) => page.evaluate(({ name, titel }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const r = [...document.querySelectorAll(".ub .ub-row")].find((x) => n((x.querySelector(".ub-name b") || {}).innerText) === n(name));
  const p = r ? r.querySelector(".ub-erf") : null;
  if (!p) return { ok: false, grund: "le panneau de saisie n est pas ouvert" };
  const zeilen = [...p.querySelectorAll(".ub-erf-s")];
  const meine = zeilen.filter((z) => n(z.innerText).includes(n(titel)));
  if (!meine.length) {
    return { ok: false, grund: `aucune Schicht du panneau ne porte le nom du Kasten du lot « ${titel} »`, angeboten: zeilen.map((z) => n(z.innerText)).slice(0, 8) };
  }
  const b = meine[0].querySelector("button.bst-ok.mini");
  if (!b) return { ok: false, grund: "la ligne de la Schicht ne porte pas de « ✓ » (button.bst-ok.mini)" };
  if (b.disabled) return { ok: false, grund: `le « ✓ » de la Schicht est ferme : « ${b.getAttribute("title") || "sans motif"} »` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, schicht: n(meine[0].innerText).replace(/[✓✕]/g, "").trim(), mehrere: meine.length };
}, { name, titel });

/** Un bouton de la file de validation : `bst-ok` = Validieren, `bst-nein` =
 *  Verwerfen. On vise la CLASSE, jamais le libelle, qui est traduit. */
const rueckKnopf = (page, name, klasse) => page.evaluate(({ name, klasse }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const r = [...document.querySelectorAll(".ub .ub-rk")].find((x) => n((x.querySelector(".ub-rk-main b") || {}).innerText) === n(name));
  if (!r) return { ok: false, grund: `aucune reponse en attente au nom de « ${name} » dans la file de validation` };
  const b = r.querySelector(`.ub-btns button.${klasse}`);
  if (!b) return { ok: false, grund: `la ligne de « ${name} » ne porte pas de bouton .${klasse} (droit d ecriture du domaine bestaetigung ?)` };
  if (b.disabled) return { ok: false, grund: `le bouton .${klasse} est ferme (disabled)` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: n(b.innerText) };
}, { name, klasse });

// ------------------------------------------------------------
//  LE NOM D UN HOMME DU BOARD, pris dans le monde joue quand il y est.
//  `maName` rend le nom d affichage (« M01 Jonas Weber ») ; un nom du board
//  qui ne serait pas du monde reste utilisable tel quel.
// ------------------------------------------------------------
const WELT_NAMEN = new Set((DATENSATZ.mitarbeiter || []).map((m) => m.name));
const istWeltName = (nom) => WELT_NAMEN.has(norm(nom));

/** Un homme DU KASTEN DU LOT, en attente sur le board, que ce lot n a pas
 *  encore employe. Jamais un autre : saisir, valider ou ecarter une reponse
 *  pour un homme de la campagne ecrirait sur ses Schichten a lui (regle du
 *  13.09). Rend null quand aucun des notres n est offert — l ancre le dit. */
function naechsterName(board) {
  // 24.09.2026 : un homme du lot peut rester sur le board pour une Schicht
  // de la campagne alors que la NOTRE est deja confirmee (tour 4 : M01,
  // valide sur notre Kasten, « 1 offen » ailleurs). Saisir pour lui
  // viserait une Schicht deja verte. Quand la couleur de notre carte est
  // lue (`ZUSTAND.beOffen`), on ne prend que ceux qui y attendent encore.
  const kandidaten = (board.zeilen || [])
    .filter((z) => z.name && z.erfassen_da && !z.erfassen_gesperrt && !ZUSTAND.benutzteNamen.has(z.name))
    .filter((z) => istBeName(z.name))
    .filter((z) => !ZUSTAND.beOffen || imSatz(ZUSTAND.beOffen, z.name));
  const ausWelt = kandidaten.find((z) => istWeltName(z.name));
  const z = ausWelt || kandidaten[0];
  if (!z) return null;
  ZUSTAND.benutzteNamen.add(z.name);
  return z.name;
}

/** Les hommes du Kasten du lot se reconnaissent a leur NOM, normalise. */
const istBeName = (nom) => [...ZUSTAND.beNamen].some((b) => norm(b) === norm(nom));
/** Les lignes du board qui ne sont PAS a ce lot : des hommes de la
 *  campagne encore en attente sur cette semaine. */
const fremdeZeilen = (board) => (board && board.zeilen || []).filter((z) => !istBeName(z.name)).map((z) => z.name);

// ============================================================
//  24.09.2026 — LE MOYEU DU BLOC BE : UN CONTRAT DE NOMS, POSE ICI, LU
//  AILLEURS.
//
//  Huit ancres d autres lots attendent un objet que seul un profil qui
//  planifie peut poser, et que la regle du 13.09 interdit de prendre dans la
//  campagne. Ce lot le pose, sous des noms FIXES que chaque lot en aval
//  connait (contrat du pupitre, 24.09) :
//   · « BE-EL2 Probekasten <jour> » (le Kasten de ce lot), jeudi : m01 Jonas
//     Weber (vehicule fz-05) ET m02, tous deux CONFIRMES a leur place par la
//     porte du board (domaine bestaetigung), A-Nummer « BE-EL2-A1 », Kunde
//     « Fwd » (HUB_KUNDE, deja au Kundenstamm — voir plus bas) ; et m01 AUSSI
//     le vendredi, second jour du MEME Kasten
//     (branche Kraftstoff, lnb-neu-zuordnen jour → jour) ;
//   · « BE-EL2 Zielkasten <jour> », vendredi, sans homme (cible de
//     lnb-box-neu-zuordnen) ;
//   · « BE-EL2 Anforderungskasten <jour> », vendredi, avec un homme qui n est
//     PAS m01 (teamleiter-ln-anfordern ; lnb ne le sert jamais) ;
//   · 24.09.2026, decision n°5 (la Freigabe-Probe SANS PAIE) : le SAMEDI 10.10,
//     troisieme jour du MEME Probekasten, m01 SEUL. m01 y pose un Urlaub
//     (semoir SAAT « urlaub-samstag » de mitarbeiter-4), la chefin l accorde
//     (« urlaub-samstag-genehmigen » de gf-2) : un samedi ne decompte aucun
//     jour (`urlaubstage`, verwaltung/logic.js:974-985 ; `urlaubVerbuchen`
//     sort sans ecrire, verwaltung/repository.js:1811), le Nachweis ne compte
//     que les jours ouvres (lohn/nachweis.js:1133-1141), et la Freigabe
//     s ouvre quand meme (App.jsx:8182-8188 → `einsaetzeImZeitraum`,
//     woche.js:535-575, qui ne filtre que par date). Ce samedi-la, seul le
//     rouge (jamais repondu) se confirme ici : l orange est le « pendeln » que
//     `abwesenheitAbgleichen` pose quand le conge est accorde, et c est lui
//     qui fait naitre le Planungs-Fall — le reconfirmer le ferait renaitre.
//
//  LE KUNDE DU JEUDI, ET POURQUOI C EST « Fwd » (24.09, tour 8).
//  Le champ Kunde du jour est le SEUL endroit de l app qui ecrive au
//  Kundenstamm : son `onBlur` appelle `kundeMerken` (App.jsx:6142 → 4080), et
//  pour un nom INCONNU celui-ci repose l objet Stammdaten entier
//  (`setStammdaten({...data.stammdaten,kunden:[...]})`, App.jsx:4081).
//  L ecriture elle-meme n est PAS un clobber : elle passe par `sSet`, donc par
//  le compare-and-swap de la cle `app:stammdaten` (storage.js:468 →
//  supabase.js:239-247, `.eq("version", v)`), et un concurrent la fait REFUSER,
//  jamais ecraser. Ce qui l interdit a une recette est autre chose : elle est
//  SANS RETOUR. `kunden:` n est ecrit qu en App.jsx:4081, aucun ecran ne retire
//  un Kunde, et `mitStandardStammdaten` (lib/stammdaten.js:66-69) ne fait qu en
//  rajouter a chaque lecture. Un nom neuf resterait donc pour toujours dans les
//  Stammdaten du monde, et « pose puis retire » serait faux.
//  On prend donc un nom que le Kundenstamm porte DEJA et TOUJOURS :
//  `KUNDEN_STANDARD` (lib/stammdaten.js:4) est refondu dans `kunden` a chaque
//  lecture, donc present dans la liste `#k2-kunden`. « Fwd » en fait partie et
//  n apparait NULLE PART dans le jeu de donnees de la campagne (verifie ;
//  contrairement a « InfraGo », morceau de « DB InfraGO · RB … », et a
//  « Sonstige ») : le groupe « Fwd » du Baustellen-Register ne contient que le
//  Kasten de ce lot, et il s en va avec lui a `beHubAbbauen`. `kundeMerken`
//  sort a sa premiere ligne, AUCUNE ecriture de Stammdaten ne part, et la
//  decision n°19 du pupitre n a plus d objet.
//  Le Kunde n entre pas dans le fingerprint d une Schicht (woche.js:43-45 :
//  date, horaire, lieu, Treffpunkt, fonction) : l ecrire ne remet en cause
//  aucune confirmation. `hubPruefen` le RELIT sur la carte du jeudi : le moyeu
//  ne se dit vert que si la precondition de pm-baustellen-uebernehmen y est.
//
//  CE QUI NE SE RETIRE PAS EN FIN DE LOT, ET POURQUOI. Ce lot ne portait
//  aucun « × » de fin (verifie : ni `k2-mini danger` ni `LÖSCHEN` ici avant
//  le 24.09 ; l en-tete de `arbeitsKasten` le disait : « le pupitre peut
//  supprimer le Kasten du lot par sa cascade, jamais la recette »). Le moyeu
//  doit survivre au tour : lnb, statistiker, teamleiter et kraftstoff le
//  lisent APRES einsatzleiter, et au tour suivant. Son retrait est la
//  fonction exportee `beHubAbbauen`, a jouer UNE fois, a la toute fin, quand
//  les consommateurs sont PASS (sauvegarde avant, comme l ordre du 23.09 le
//  veut pour les injouables). Elle passe par la seule porte qui purge aussi
//  les magasins lies (× du Kasten, `baustellenLoeschplan`, mot LÖSCHEN).
//
//  RIEN SUR UN OBJET DE LA CAMPAGNE. Toutes les poses visent un Kasten dont
//  le nom porte « BE-EL2 », sur les colonnes d apres le 07.10 (le monde n y a
//  aucune carte) ; les confirmations ne cochent que les Schichten dont le
//  libelle porte l un de ces noms — jamais « Ganze Woche », qui reecrirait
//  les Schichten de la campagne de ces hommes (rueck.js, gedeckteEinsaetze).
// ============================================================
const HUB_M01 = maName("m01");
const HUB_M02 = maName("m02");
const HUB_ANR = "BE-EL2-A1";
// Un nom de `KUNDEN_STANDARD` (src/lib/stammdaten.js:4) : le Kundenstamm le
// porte toujours, donc `kundeMerken` (App.jsx:4080) sort a sa premiere ligne
// et AUCUNE ecriture de Stammdaten ne part. Voir l en-tete du moyeu.
// Banc : src/__tests__/v10.be-hub-kunde.test.js.
const HUB_KUNDE = "Fwd";
const HUB_SEK = 240;
/** 24.09.2026 — M01 EST LE SAKRA DU PROBEKASTEN LE JEUDI. L ancre
 *  mitarbeiter-sakra-team (be/mitarbeiter-1.mjs) joue le bloc « ⭐ Team
 *  melden (Sakra) » sur CETTE carte, a son jour (elle avance l horloge de la
 *  page au jeudi) : le bloc n est rendu que si l homme qui joue est le Sakra
 *  de la Schicht — la PREMIERE ligne du bloc et du jour en 150 SA ou
 *  175 SA W (woche.js `sakraOf`) — et que le Kasten porte un autre homme
 *  (M02). M01 sait « 150 SA » (datensatz.json) ; M02 sait « 175 SA W » et ne
 *  doit JAMAIS la prendre ici (il passerait devant). La fonction se pose a la
 *  pose, et AVANT les confirmations du moyeu (⑤) : changer la fonction d une
 *  Schicht confirmee la remet « geaendert » (le fingerprint de
 *  bestaetigung/logic.js porte la fonction), et ⑤ la reconfirme. */
const HUB_SAKRA = "150 SA";
/** Le CODE juge (lohn.js `isSakraFn` : 150 ou 175) ; la mosaique rend le
 *  sigle d une paire (« SI/SA »), d ou la seconde forme. */
const istSakraFunktion = (f) => {
  const t = String(f || "").trim();
  return /(^|\/)\s*(150|175)\b/.test(t) || /(^|\/)SA( W)?($|\/)/.test(t);
};
const zielTitelVon = (g) => `BE-EL2 Zielkasten ${tagVon(g)}`;
const anfTitelVon = (g) => `BE-EL2 Anforderungskasten ${tagVon(g)}`;
/** Le second jour du moyeu : la colonne qui suit celle du Kasten du lot. */
const zweiteSpalteVon = (g) => Math.min(6, spalteVon(g) + 1);
/** 24.09.2026 — LE SAMEDI DE LA FREIGABE-PROBE : la colonne n° 5 (lundi = 0)
 *  de la semaine du geste, troisieme jour du Probekasten, m01 seul. `null`
 *  quand le samedi ne suit pas le second jour du moyeu (jour du geste un
 *  vendredi ou plus tard) : rien n est pose, et le releve le dit. */
const HUB_SAMSTAG = 5;
const samstagSpalteVon = (g) => (HUB_SAMSTAG > zweiteSpalteVon(g) ? HUB_SAMSTAG : null);
/** Le jour tel que le board l ecrit en tete du libelle d une Schicht
 *  (UnbestaetigtBoard.jsx:40-41, `TAGE[e.tag]`, SANS tt()) : « Do 08:00-16:00
 *  · BE-EL2 Probekasten … ». Aucun de ces sigles ne passe par une traduction. */
const TAG_KURZ = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
/** Les noms des trois Kästen du moyeu. */
const hubTitel = (g) => [titelVon(g), zielTitelVon(g), anfTitelVon(g)];

/** Attend qu un fait soit VRAI (fonction asynchrone qui rend une valeur ou
 *  null), par element, au plus `sekunden` : jamais un temps devine. */
async function bis(pruef, { sekunden = HUB_SEK, pas = 600 } = {}) {
  const t0 = Date.now();
  let wert = null;
  for (;;) {
    try { wert = await pruef(); } catch { wert = null; }
    if (wert) return { ok: true, wert, s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert, s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Un champ de l EN-TETE d un jour du Kasten ouvert (section n° `ab`) :
 *  l heure (`input.k2-in.t`), le Kunde (`input.k2-in[list=k2-kunden]`) ou
 *  l A-Nr (`input.k2-in.s` hors `.k2-rech`). `wert === null` : lecture seule.
 *  L ecriture passe par le setter natif puis `input`, et se termine par le
 *  blur que `StabilesFeld` attend pour rendre la cellule a la verite du
 *  magasin. */
const tagFeld = (page, ab, was, wert) => page.evaluate(({ ab, was, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
  if (!tg) return { ok: false, grund: `la section du jour n° ${ab} manque au Kasten` };
  const kopf = tg.querySelector(".k2-dayh") || tg;
  // 01.10.2026 (clause 310) : le Kunde n est plus un `<input list=k2-kunden>`
  // mais une NamensWahl (W5, 30.09 ; App.jsx l.8341, ancre « k2-kunde ») : son
  // champ porte `data-anker="k2-kunde-feld"`, la frappe n ecrit rien et c est
  // le blur qui resout (namenKern.js `abschliessen`). L ancien selecteur reste
  // en repli pour un paquet d avant.
  const el = was === "anr" ? [...kopf.querySelectorAll("input.k2-in.s")].find((e) => !e.closest(".k2-rech"))
    : was === "kunde" ? (kopf.querySelector('input[data-anker="k2-kunde-feld"]') || kopf.querySelector('input.k2-in[list="k2-kunden"]'))
      : kopf.querySelector("input.k2-in.t");
  if (!el) return { ok: false, grund: `le champ « ${was} » manque a l en-tete du jour` };
  if (wert == null) return { ok: true, wert: String(el.value || "") };
  if (el.readOnly || el.disabled) return { ok: false, grund: `le champ « ${was} » est en lecture seule pour ce profil` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  el.blur();
  return { ok: true, wert: String(el.value || "") };
}, { ab, was, wert });

/** Le Kundenstamm tel que l ecran le PROPOSE dans le champ Kunde du jour n°
 *  `ab`. 01.10.2026 (clause 310) : la datalist `#k2-kunden` n existe plus
 *  depuis le 30.09 (W5) ; la NamensWahl « k2-kunde » ouvre sa liste au focus
 *  (`allesZeigen`, namenKern.js `oeffnen`) et la rend en
 *  `[data-anker="k2-kunde-zeile"] .nwahl-nam`. On ne l ouvre que sur un champ
 *  VIDE : le blur d un champ vide ne pose rien (`abschliessen`, cas `leer`
 *  sans valeur d avant), alors que celui d un champ rempli REECRIRAIT sa
 *  valeur. Rend `{ ok, namen }` ou `{ ok:false, grund }`. */
async function kundenstamm(page, ab) {
  const auf = await page.evaluate((ab) => {
    const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
    const kopf = tg ? (tg.querySelector(".k2-dayh") || tg) : null;
    const el = kopf ? kopf.querySelector('input[data-anker="k2-kunde-feld"]') : null;
    if (!el) return { ok: false, grund: "le champ Kunde (NamensWahl, data-anker=k2-kunde-feld) manque a l en-tete du jour" };
    if (String(el.value || "").trim()) return { ok: false, grund: `le champ Kunde porte deja « ${el.value} » : sa liste ne s ouvre pas ici (le blur reecrirait la valeur)` };
    if (el.readOnly || el.disabled) return { ok: false, grund: "le champ Kunde est en lecture seule pour ce profil" };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    return { ok: true };
  }, ab);
  if (!auf.ok) return auf;
  const liste = await bis(async () => {
    const n = await page.evaluate(() => [...document.querySelectorAll('[data-anker="k2-kunde-liste"] [data-anker="k2-kunde-zeile"] .nwahl-nam')]
      .map((x) => String(x.textContent || "").replace(/\s+/g, " ").trim()).filter(Boolean));
    return n.length ? n : null;
  }, { sekunden: 10, pas: 300 });
  // Fermer sans rien poser : Echap, puis le blur d un champ resté vide.
  await page.evaluate((ab) => {
    const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
    const el = tg ? tg.querySelector('input[data-anker="k2-kunde-feld"]') : null;
    if (!el) return;
    el.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    el.blur();
  }, ab).catch(() => {});
  return liste.ok ? { ok: true, namen: liste.wert } : { ok: false, grund: `la liste du champ Kunde (data-anker=k2-kunde-liste) ne s est pas ouverte au focus en ${liste.s} s` };
}

/** La puce du jour `d` du Kasten ouvert : lue, et allumee si `klicken`. */
const tagChip = (page, d, klicken) => page.evaluate(({ d, klicken }) => {
  const chips = [...document.querySelectorAll("#k2-detail .k2-days .daychip")];
  if (chips.length !== 7) return { ok: false, grund: `le Kasten rend ${chips.length} puce(s) de jour au lieu de sept` };
  const c = chips[d];
  const an = c.classList.contains("on");
  if (!klicken || an) return { ok: true, an };
  c.scrollIntoView({ block: "center", behavior: "instant" });
  c.click();
  return { ok: true, an: false, geklickt: true };
}, { d, klicken });

/** Ouvre le Kasten qui porte `titel` sur la colonne `d` (par son nom, jamais
 *  par un index retenu) et rend la section du jour. */
async function kastenAufTitel(page, o, titel, d) {
  const karten = (await eigeneKarten(page, titel)).filter((k) => k.d === d);
  if (!karten.length) return { ok: false, grund: `aucune carte « ${titel} » sur la colonne n° ${d}` };
  const auf = await kastenOeffnen(page, o, karten[0]);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  return { ok: true, abschnitt: auf.abschnitt, karte: karten[0] };
}

/** 01.10.2026 (clause 310, semoir lnb-boxen) — NOMMER LE KASTEN NEUF, MEME
 *  SI L APP L A REFERME ENTRE LA PREUVE ET L ECRITURE. Un `setOpenBi(null)`
 *  tardif (la fin d une cascade de suppression, App.jsx l.7019 ; voir
 *  `beKastenLoeschen`) peut refermer le detail apres que `kastenNeuOeffnen` l a
 *  prouve neuf : le tour du 01.10 a laisse ainsi deux Kästen SANS NOM
 *  (« — », 07:00-15:00) dans la colonne du lundi. Le bloc, lui, est pose et
 *  ecrit. On le ROUVRE donc par sa carte fraiche, et on ne le nomme que si le
 *  detail rouvert porte le MEME id (`kasten-<semaine>-<bloc>`) que celui
 *  prouve neuf, un nom encore vide et la puce du jour allumee. Sinon rien
 *  n est ecrit, et le motif dit ce que l ecran rend. */
async function neuenKastenBenennen(page, o, d, gelegt, titel) {
  const wurzelVon = (id) => (id ? `#k2-detail #${id}` : "#k2-detail");
  const erst = await feldSetzen(page, "input.k2-name", titel, { wurzel: wurzelVon(gelegt.id) });
  if (erst === true) return { ok: true, wurzel: wurzelVon(gelegt.id) };
  const zu = await bis(async () => ((await poseSicht(page, d)).detail ? null : true), { sekunden: 15, pas: 300 });
  if (!zu.ok) {
    return { ok: false, grund: `le champ « Baustellen-Name » du Kasten neuf (${gelegt.id || "sans id"}) a disparu avant d etre ecrit, et #k2-detail rend maintenant ${JSON.stringify((await poseSicht(page, d)).detail)} : la recette n ecrit dans aucun autre Kasten` };
  }
  const auf = await frischeKarteOeffnen(page, d);
  if (!auf.ok) return { ok: false, grund: `le Kasten neuf (${gelegt.id || "sans id"}) s est referme avant d etre nomme, et sa carte ne se rouvre pas : ${auf.grund}` };
  const da = await bis(async () => {
    const s = await poseSicht(page, d);
    return s.detail && s.detail.name_feld ? s.detail : null;
  }, { sekunden: 20, pas: 300 });
  const det = da.wert || (await poseSicht(page, d)).detail;
  if (!da.ok || !det || (gelegt.id && det.id !== gelegt.id) || det.name !== "" || det.tag_an !== true) {
    return { ok: false, grund: `le Kasten neuf (${gelegt.id || "sans id"}) s est referme avant d etre nomme ; la carte fraiche rouverte n est pas prouvee etre lui (#k2-detail rend ${JSON.stringify(det)}) : rien n est ecrit` };
  }
  const zweit = await feldSetzen(page, "input.k2-name", titel, { wurzel: wurzelVon(det.id) });
  return zweit === true ? { ok: true, wurzel: wurzelVon(det.id), wieder_geoeffnet: true }
    : { ok: false, grund: `le Kasten neuf (${det.id || "sans id"}), rouvert, a encore perdu son champ « Baustellen-Name » avant d etre ecrit` };
}

/** Pose, s il manque, un Kasten nomme `titel` sur la colonne `d`, avec
 *  l horaire `uhrzeit`, et le relit dans la mosaique. EXPORTE : le lot
 *  einsatzleiter-4 pose ainsi son Kasten d essai du conducteur. */
export async function beKastenPosieren(page, o, g, titel, d, { uhrzeit = UHRZEIT } = {}) {
  const vorhanden = (await eigeneKarten(page, titel)).filter((k) => k.d === d);
  if (vorhanden.length) return { ok: true, neu: false, karte: vorhanden[0] };
  const gelegt = await kastenNeuOeffnen(page, o, g, d);
  if (!gelegt.ok) return { ok: false, grund: `« ${titel} » ne peut pas etre pose : ${gelegt.grund}`, schritte: gelegt.schritte };
  const benannt = await neuenKastenBenennen(page, o, d, gelegt, titel);
  if (!benannt.ok) return { ok: false, grund: `« ${titel} » : ${benannt.grund}` };
  const wurzel = benannt.wurzel;
  await o.attendre(250);
  await feldVerlassen(page, "input.k2-name", { wurzel });
  await o.attendre(900);
  // L horaire dans le MEME Kasten prouve que le nom (`wurzel`), comme
  // `arbeitsKasten` : l horaire est de la paie.
  const zeit = await feldSetzen(page, "input.k2-in.t", uhrzeit, { wurzel });
  if (zeit === true) { await feldVerlassen(page, "input.k2-in.t", { wurzel }); await o.attendre(600); }
  await kastenSchliessen(page);
  const relu = await bis(async () => {
    const k = (await eigeneKarten(page, titel)).filter((x) => x.d === d);
    return k.length ? k[0] : null;
  });
  if (!relu.ok) return { ok: false, grund: `« ${titel} » vient d etre pose sur la colonne n° ${d} mais ne se relit pas dans la mosaique en ${relu.s} s` };
  return { ok: true, neu: true, karte: relu.wert, uhrzeit_gesetzt: zeit === true };
}

/** Pose sur le jour `d` du Kasten OUVERT le premier homme de `namen` qui n y
 *  est pas encore, et relit la ligne par element. Rend l homme pose ou deja
 *  la. EXPORTE pour einsatzleiter-4. */
export async function bePersonImTag(page, o, d, namen, optionen = {}) {
  const ab = await tagAbschnitt(page, d);
  if (!ab.ok) return { ok: false, grund: ab.grund };
  const zeilen = (await teamZeilen(page, ab.index)) || [];
  const schon = namen.find((nm) => zeilen.some((z) => norm(z.gemeldet) === norm(nm)));
  if (schon) return { ok: true, schon: true, name: schon };
  const pose = await personSetzen(page, o, ab.index, d, { nur: namen, ...optionen });
  if (!pose.ok) return { ok: false, grund: pose.grund, abgewiesen: pose.abgewiesen || null };
  const relu = await bis(async () => {
    const z = (await teamZeilen(page, ab.index)) || [];
    return z.some((x) => norm(x.gemeldet) === norm(pose.name)) ? true : null;
  });
  if (!relu.ok) return { ok: false, grund: `« ${pose.name} » a ete tape sur le jour n° ${d} mais la ligne ne le relit pas en ${relu.s} s` };
  return { ok: true, schon: false, name: pose.name, funktion: pose.funktion };
}

/** 24.09.2026 — M01 SAKRA SUR LE JOUR `d` DU KASTEN OUVERT. Pour un moyeu
 *  pose avant cette regle (M01 en « 100 SI » au tour 4) : la ligne de M01
 *  passe a « 150 SA ». Rien n est ecrit si elle l est deja ; rien si une
 *  ligne AVANT M01 porte une fonction Sakra (sakraOf prend la premiere, et
 *  on ne change pas la fonction d un autre homme). La porte de retour se
 *  mesure AVANT : le selecteur est libre et offre la fonction d origine (le
 *  retour est le meme geste). Relu par element. */
async function hubSakraSichern(page, o, d) {
  const ab = await tagAbschnitt(page, d);
  if (!ab.ok) return { ok: false, grund: ab.grund };
  const zeilen = (await teamZeilen(page, ab.index)) || [];
  const i = zeilen.findIndex((z) => norm(z.gemeldet) === norm(HUB_M01));
  if (i < 0) return { ok: false, grund: `${HUB_M01} n est pas sur le jour n° ${d} du Kasten` };
  const davor = zeilen.slice(0, i).find((z) => istSakraFunktion(z.funktion));
  if (davor) return { ok: false, grund: `une ligne AVANT ${HUB_M01} porte une fonction Sakra (« ${davor.gemeldet} », ${davor.funktion}) : sakraOf prend la premiere ; la fonction d un autre homme ne se change pas ici` };
  const vorher = zeilen[i].funktion;
  if (istSakraFunktion(vorher)) return { ok: true, schon: true, funktion: vorher };
  const tuer = await page.evaluate(({ ab, i, vorher, soll }) => {
    const tg = [...document.querySelectorAll("#k2-detail .k2-day")][ab];
    const tr = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")][i] : null;
    const sel = tr ? tr.querySelector("select.k2-in.cell") : null;
    if (!sel) return { ok: false, grund: "le selecteur de fonction de la ligne manque" };
    if (sel.disabled) return { ok: false, grund: "le selecteur de fonction est ferme (droit d ecriture du plan ?)" };
    const werte = [...sel.options].map((x) => x.value);
    if (!werte.includes(vorher)) return { ok: false, grund: `la fonction d origine « ${vorher} » n est pas offerte : le retour ne serait pas le meme geste` };
    if (!werte.includes(soll)) return { ok: false, grund: `« ${soll} » n est pas offert par le selecteur` };
    sel.scrollIntoView({ block: "center", behavior: "instant" });
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, soll);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { ab: ab.index, i, vorher, soll: HUB_SAKRA });
  if (!tuer.ok) return { ok: false, vorher, grund: tuer.grund };
  const relu = await bis(async () => {
    const z = ((await teamZeilen(page, ab.index)) || [])[i];
    return z && norm(z.gemeldet) === norm(HUB_M01) && z.funktion === HUB_SAKRA ? z : null;
  }, { sekunden: 30 });
  if (!relu.ok) {
    const toasts = await toastsHolen(page);
    return { ok: false, vorher, toasts, grund: `la ligne de ${HUB_M01} ne relit pas « ${HUB_SAKRA} » en ${relu.s} s${toasts.length ? ` ; l ecran dit : ${toasts.map((t) => t.text).join(" · ")}` : ""} (la porte du plan juge les papiers de la fonction)` };
  }
  await o.attendre(SCHREIBEN_MS);
  return { ok: true, schon: false, vorher, funktion: HUB_SAKRA };
}

/** « ✓ » de LA Schicht du panneau dont le libelle commence par le jour `tag`
 *  (« Fr ») et porte le Kasten `titel` — le libelle de la maison est
 *  `schichtLabel` (« Do 08:00-16:00 · <chantier> », UnbestaetigtBoard.jsx:41) :
 *  le jour y est ecrit sans tt(). Jour ET Kasten : un homme porte plusieurs
 *  Schichten du meme Kasten dans la semaine (m01 le jeudi et le vendredi). */
const schichtBestaetigenTag = (page, name, tag, titel) => page.evaluate(({ name, tag, titel }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const r = [...document.querySelectorAll(".ub .ub-row")].find((x) => n((x.querySelector(".ub-name b") || {}).innerText) === n(name));
  const p = r ? r.querySelector(".ub-erf") : null;
  if (!p) return { ok: false, grund: "le panneau de saisie n est pas ouvert" };
  const zeilen = [...p.querySelectorAll(".ub-erf-s")];
  const z = zeilen.find((x) => n(x.innerText).startsWith(`${tag} `) && n(x.innerText).includes(n(titel)));
  if (!z) return { ok: false, grund: `aucune Schicht du panneau ne commence par « ${tag} » en portant « ${titel} »`, angeboten: zeilen.map((x) => n(x.innerText)).slice(0, 10) };
  const b = z.querySelector("button.bst-ok.mini");
  if (!b || b.disabled) return { ok: false, grund: `le « ✓ » de la Schicht « ${n(z.innerText)} » est absent ou ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, schicht: n(z.innerText).replace(/[✓✕]/g, "").trim() };
}, { name, tag, titel });

/** Valide UNE entree de la file de validation de `name` dont l en-tete porte
 *  l une des places permises (« · Do » ET le titre du Kasten : jamais une
 *  Schicht de la campagne), et dit combien d entrees portent EXACTEMENT ce
 *  meme en-tete. Tour 5 (24.09, SAAT-BE-einsatzleiter.jsonl) : la meme
 *  Schicht du jeudi saisie quatre fois donnait quatre entrees identiques ;
 *  valider l une laissait les trois autres, et « l entree reste dans la
 *  file 240 s apres la validation » se lisait comme un refus de la porte. */
const rueckPlatzValidieren = (page, name, plaetze) => page.evaluate(({ name, plaetze }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const kopfVon = (x) => n((x.querySelector(".ub-rk-main > div") || {}).innerText);
  const seine = [...document.querySelectorAll(".ub .ub-rk")].filter((x) => n((x.querySelector(".ub-rk-main b") || {}).innerText) === n(name));
  const passt = (kopf) => plaetze.some((p) => kopf.includes(`· ${p.tag} `) && kopf.includes(p.titel));
  const r = seine.find((x) => passt(kopfVon(x)));
  if (!r) return { ok: false, keine: true };
  const kopf = kopfVon(r);
  const gleich = seine.filter((x) => kopfVon(x) === kopf).length;
  const b = r.querySelector(".ub-btns button.bst-ok");
  if (!b || b.disabled) return { ok: false, kopf, grund: `le bouton .bst-ok de l entree « ${kopf} » est absent ou ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, kopf, gleich };
}, { name, plaetze: plaetze.map((p) => ({ tag: p.tag, titel: p.titel })) });

/** Combien d entrees de la file portent exactement cet en-tete pour `name`. */
const rueckZahl = (page, name, kopf) => page.evaluate(({ name, kopf }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".ub .ub-rk")]
    .filter((x) => n((x.querySelector(".ub-rk-main b") || {}).innerText) === n(name)
      && n((x.querySelector(".ub-rk-main > div") || {}).innerText) === kopf).length;
}, { name, kopf });

/** Un bouton de L entree de la file de validation de `name` dont le motif
 *  (`.bst-grund`, « „…“ ») porte `motiv` — la reponse que la recette vient de
 *  saisir, et aucune autre (jamais un doublon d un tour precedent). */
const rueckKnopfMotiv = (page, name, motiv, klasse) => page.evaluate(({ name, motiv, klasse }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const r = [...document.querySelectorAll(".ub .ub-rk")].find((x) => n((x.querySelector(".ub-rk-main b") || {}).innerText) === n(name)
    && n((x.querySelector(".bst-grund") || {}).innerText).includes(motiv));
  if (!r) return { ok: false, grund: `aucune entree de « ${name} » portant le motif « ${motiv} » dans la file de validation` };
  const b = r.querySelector(`.ub-btns button.${klasse}`);
  if (!b) return { ok: false, grund: `l entree de « ${name} » ne porte pas de bouton .${klasse} (droit d ecriture du domaine bestaetigung ?)` };
  if (b.disabled) return { ok: false, grund: `le bouton .${klasse} de l entree est ferme (disabled)` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, kopf: n((r.querySelector(".ub-rk-main > div") || {}).innerText) };
}, { name, motiv, klasse });

// ------------------------------------------------------------
//  24.09.2026 (tour 5) — UNE REPONSE RECUE APRES TOUT CE QUI EST DEJA AU
//  DOSSIER.
//
//  MESURE (BEWEIS-BE-einsatzleiter.jsonl, einsatzleiter-unbest-valider du
//  24.09 01:52 ; SAAT-BE-einsatzleiter.jsonl, be-hub de 01:13 et 03:49). Le
//  tour 4 a valide pour M01, sur le jeudi du Probekasten, une reponse recue
//  le 07.10 a 10:06 — heure de la PAGE. Le tour 5 a passe M01 en « 150 SA »
//  (`hubSakraSichern`) : cette confirmation ne couvre plus la version
//  courante (le fingerprint porte la fonction), le nom est orange. Le moyeu
//  du tour 5 a saisi, et l ancre a valide, des reponses recues a
//  10:03-10:05 — heure de la page, que le lauf remet a 10:00 a CHAQUE
//  chargement (`${TAG}T10:00:00+02:00`). `wendeRueckAn`
//  (bestaetigung/rueck.js:167) garde alors la decision STRICTEMENT plus
//  recente : toast « 0 Schichten übernommen · 1 übersprungen (neuere
//  Entscheidung gilt) », historique « validiert · 07.10., 10:05 · 1
//  übersprungen » puis « 10:10 · 1 übersprungen », M01 reste orange, sa
//  ligne compte 3 attentes avant et apres.
//
//  LA PORTE A RAISON : dans le monde, une reponse recue AVANT une decision
//  ne l ecrase pas (elle parlait d une version que personne n a revue). C est
//  l horloge du BANC qui recule d un lauf a l autre, pas l application.
//
//  LE REMEDE EST DONC COTE BANC, et il ne touche aucune garde : le temps de
//  la saisie ET de la validation, la page avance son horloge au 07.10 apres
//  midi — au-dela de toute heure qu un lauf remis a 10:00 atteint — d un pas
//  qui ne recule jamais d un tour a l autre (une seconde de page par
//  `UHR_TEILER` secondes reelles depuis le 24.09 0 h UTC). Puis elle la REND,
//  decalage et cible de sessionStorage compris (meme geste que
//  mitarbeiter-sakra-team, be/mitarbeiter-1.mjs), et le verifie. Le jour
//  reste le 07.10 : les Schichten du moyeu (jeudi, vendredi) sont a venir,
//  la saisie n est pas retroactive, aucun motif de plus n est exige.
// ------------------------------------------------------------
const UHR_AB = Date.parse("2026-10-07T12:00:00+02:00");
const UHR_EPOCHE = Date.parse("2026-09-24T00:00:00Z");
const UHR_BIS = Date.parse("2026-10-08T06:00:00+02:00");
const UHR_TEILER = 6;

/** L horloge de la page telle qu on la trouve, pour la rendre a l identique. */
const uhrStand = (page) => page.evaluate(() => {
  let ziel = null;
  try { ziel = sessionStorage.getItem("__josanUhrZiel"); } catch { ziel = null; }
  const u = window.__josanUhr;
  return { da: !!u, offset: u ? u.offset() : null, ziel, jetzt: new Date().toISOString() };
}).catch(() => ({ da: false, offset: null, ziel: null, jetzt: null }));

/** La plus tardive des decisions que « Zuletzt entschieden » montre pour le
 *  07.10 (`.ub-hist-i`, « … · 07.10., 10:10 »), en millisecondes calculees
 *  DANS la page (son fuseau), ou null. Seuls des CHIFFRES sont lus : le jour,
 *  le mois, l heure. C est le plancher des saisies avancees d un tour : une
 *  decision prise plus tot dans ce meme tour, sous une horloge deja avancee,
 *  reste en dessous de la reponse d apres. */
const verlaufBoden = (page) => page.evaluate(() => {
  let max = null;
  for (const h of document.querySelectorAll(".ub .ub-hist-i")) {
    const t = String(h.innerText || "").replace(/\s+/g, " ");
    const d = /\b0?7\D{1,3}10\b/.test(t);
    const z = [...t.matchAll(/\b(\d{1,2}):(\d{2})\b/g)].pop();
    if (!d || !z) continue;
    const ms = new Date(2026, 9, 7, Number(z[1]), Number(z[2]), 59, 999).getTime();
    if (max == null || ms > max) max = ms;
  }
  return max;
}).catch(() => null);

/** Avance l horloge de la page a l instant « apres tout le dossier » : le pas
 *  qui ne recule jamais d un tour a l autre, et au moins une minute apres la
 *  derniere decision du 07.10 que le board montre. Rend { ok, alt, ziel,
 *  schon, grund } ; `schon` : la page est deja au-dela, rien n est touche (et
 *  rien ne sera rendu). */
async function uhrNachDemDossier(page) {
  const alt = await uhrStand(page);
  if (!alt.da || typeof alt.offset !== "number") {
    return { ok: false, alt, grund: "l horloge de test n est pas installee dans la page (window.__josanUhr absent, schirm.mjs) : la reponse saisie porterait l heure d un lauf remis a 10:00, et une decision d un tour precedent, plus recente a cette horloge, la ferait sauter (bestaetigung/rueck.js:167)" };
  }
  const boden = await verlaufBoden(page);
  const ziel = Math.max(UHR_AB + Math.floor((Date.now() - UHR_EPOCHE) / UHR_TEILER), boden == null ? 0 : boden + 60000);
  if (!(ziel < UHR_BIS)) {
    return { ok: false, alt, grund: `l instant « apres tout le dossier » (${new Date(ziel).toISOString()}) atteint le 08.10 06:00 : la fenetre de ce banc est epuisee (UHR_AB, UHR_TEILER a revoir au pupitre)` };
  }
  if (Date.parse(alt.jetzt) >= ziel) return { ok: true, alt, ziel: null, schon: true, jetzt: alt.jetzt };
  const jetzt = await page.evaluate((iso) => { window.__josanUhr.setzen(iso); return new Date().toISOString(); }, new Date(ziel).toISOString()).catch(() => null);
  if (!jetzt || Math.abs(Date.parse(jetzt) - ziel) > 60000) {
    return { ok: false, alt, grund: `l horloge de la page n a pas pris ${new Date(ziel).toISOString()} (lu : ${jetzt || "rien"})` };
  }
  return { ok: true, alt, ziel: new Date(ziel).toISOString(), jetzt };
}

/** Rend l horloge avancee par `uhrNachDemDossier` : le MEME decalage, la
 *  MEME cible de sessionStorage (ou son absence) pour les rechargements qui
 *  suivront. Verifie le decalage relu. */
async function uhrZurueck(page, v) {
  if (!v || !v.ok || !v.ziel) return { ok: true, nichts: true };
  const r = await page.evaluate((a) => {
    const u = window.__josanUhr;
    if (!u) return { ok: false, grund: "window.__josanUhr absent" };
    u.setzen(new Date(u.echt() + a.offset).toISOString());
    try {
      if (a.ziel == null) sessionStorage.removeItem("__josanUhrZiel");
      else sessionStorage.setItem("__josanUhrZiel", a.ziel);
    } catch (e) { return { ok: false, grund: `sessionStorage : ${String((e && e.message) || e)}` }; }
    return { ok: true, offset: u.offset(), jetzt: new Date().toISOString() };
  }, { offset: v.alt.offset, ziel: v.alt.ziel }).catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 160) }));
  if (r.ok && Math.abs(r.offset - v.alt.offset) > 2000) return { ...r, ok: false, grund: `decalage relu ${r.offset} ms au lieu de ${v.alt.offset} ms` };
  return r;
}

/** 24.09.2026 — LES PLACES DE `name` DANS LE MOYEU, A LEUR COULEUR.
 *
 *  LE PANNEAU « RÜCKMELDUNG ERFASSEN » N EST PAS LA LISTE DES ATTENTES. Il rend
 *  `alleVon(name)` — TOUTES les Schichten de l homme qui comptent, CONFIRMEES
 *  COMPRISES (UnbestaetigtBoard.jsx:144-145 et 480-492 ; la lecon est deja
 *  ecrite plus bas, a l ancre du board : « LE PANNEAU N EST PAS LA LISTE DES
 *  ATTENTES »). L ancienne boucle saisissait donc `offen[0]` a chaque tour :
 *  toujours le jeudi, deja saisi. Tour 5 : quatre saisies du jeudi pour m01,
 *  quatre pour m02, jamais le vendredi, et une file de doublons que la
 *  validation ne pouvait pas vider.
 *
 *  LE STATUT SE LIT DANS SA CLASSE : `bst-nm-gruen|orange|rot` du nom sur la
 *  carte de la mosaique (App.jsx:3875 ; FARBE, bestaetigung/logic.js:230 :
 *  bestaetigt → gruen, pendeln et geaendert → orange, offen et abgelehnt →
 *  rouge). Une place par carte du moyeu (titre, colonne) qui porte l homme. */
async function hubPlaetze(page, o, g, name) {
  const w = await arbeitsWoche(page, o, g);
  if (!w.ok) return { ok: false, grund: w.grund };
  // Tant que les confirmations ne sont pas chargees, tout est rouge : on
  // attend qu un nom de la semaine soit vert (voir `farbenLesen`).
  const geladen = await farbenLesen(page, o, titelVon(g));
  if (!geladen) return { ok: false, grund: "les couleurs de confirmation de la semaine ne se chargent pas en 15 s (aucun nom vert sur le plan)" };
  const samstag = samstagSpalteVon(g);
  const plaetze = [];
  for (const t of hubTitel(g)) {
    for (const k of await eigeneKarten(page, t)) {
      if (!(k.namen || []).some((x) => norm(x) === norm(name))) continue;
      const f = await farbeAufKarte(page, k.d, t, name);
      plaetze.push({ titel: t, d: k.d, tag: TAG_KURZ[k.d] || "?", farbe: (f && f.farbe) || "",
        samstag: samstag != null && k.d === samstag && t === titelVon(g) });
    }
  }
  return { ok: true, plaetze };
}

/** Une place du moyeu a confirmer : tout ce qui n est pas vert (un
 *  « geaendert » apres un changement de fonction compris). SAUF le samedi de
 *  la Freigabe-Probe, qui ne se confirme que ROUGE (jamais repondu) : son
 *  orange est le « pendeln » que `abwesenheitAbgleichen`
 *  (bestaetigung/repository.js:653-706) pose quand le conge de m01 est
 *  accorde — le reconfirmer ferait renaitre un Planungs-Fall a chaque rejeu
 *  du moyeu. */
const hubFaellig = (p) => (p.samstag ? p.farbe === "rot" : p.farbe !== "gruen");

/** CONFIRME A SA PLACE chaque Schicht du moyeu de `name` qui l attend : saisie
 *  « telefon » Schicht par Schicht, visee par son JOUR et son Kasten, UNE
 *  saisie par place (jamais « Ganze Woche »), puis validation de chaque entree
 *  de la file qui porte une place du moyeu de cet homme — les doublons d un
 *  tour precedent compris, comptes par en-tete. Chaque pas s attend par
 *  element ; la preuve finale est la CLASSE du nom sur chaque carte visee,
 *  relue verte sur le plan (240 s).
 *
 *  `nurSamstag` (24.09, tour 6c) : SEUL le samedi de la Freigabe-Probe, a
 *  confirmer quand il n est pas vert (voir `beSamstagWiederBestaetigen`). Sa
 *  preuve n est PAS le vert : la lecture du plan qui suit le repasse aussitot
 *  en « pendeln » et ouvre le Planungs-Fall (App.jsx:4420-4436 →
 *  `abwesenheitAbgleichen`) ; c est l ancre consommatrice qui relit le cas. */
async function hubBestaetigen(page, o, g, name, { nurSamstag = false } = {}) {
  const grund = grundMarke(nurSamstag ? "be-samstag-wieder" : "be-hub-bestaetigung", g);
  const schritte = [];
  const vor = await hubPlaetze(page, o, g, name);
  if (!vor.ok) return { ok: false, grund: vor.grund, schritte };
  const faellig = nurSamstag ? vor.plaetze.filter((p) => p.samstag && p.farbe !== "gruen") : vor.plaetze.filter(hubFaellig);
  // Les entrees de la file que ce geste a le droit de valider : celles des
  // places du moyeu de cet homme — le samedi de la Freigabe-Probe seulement
  // quand il est lui-meme a confirmer (une vieille saisie du samedi validee
  // apres l accord du conge le remettrait vert, et le Planungs-Fall renaitrait).
  const erlaubt = nurSamstag ? vor.plaetze.filter((p) => p.samstag) : vor.plaetze.filter((p) => !p.samstag || hubFaellig(p));
  schritte.push({ plaetze_vorher: vor.plaetze });
  const nav = await zuBestaetigungen(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund, schritte };
  await toastsHorchen(page);
  // 24.09.2026 (tour 5) — la saisie ET la validation se font APRES tout le
  // dossier (voir `uhrNachDemDossier`) : sans cela, la reponse du jour, recue
  // a 10:0x a l horloge d un lauf remis a 10:00, perd contre la decision
  // perimee d un tour precedent (10:06 du tour 4 pour M01, jeudi), et la
  // place reste orange quoi qu on valide. Seulement quand il y a une place a
  // confirmer ; l horloge est rendue avant la relecture du plan.
  const uhr = faellig.length ? await uhrNachDemDossier(page) : null;
  if (uhr) schritte.push({ uhr: { ok: uhr.ok, ziel: uhr.ziel || null, schon: !!uhr.schon, grund: uhr.grund || null } });
  if (uhr && !uhr.ok) return { ok: false, grund: `« ${name} » : ${uhr.grund}`, schritte };
  let fehler = null;
  try {
    fehler = await (async () => {
      for (const p of faellig) {
        const auf = await erfassenOeffnen(page, name);
        if (!auf.ok) return { ok: false, grund: `« ${name} » : ${auf.grund}`, schritte };
        const panel = await bis(async () => erfassenPanel(page, name), { sekunden: 30, pas: 400 });
        if (!panel.ok) return { ok: false, grund: `le panneau de « ${name} » ne s ouvre pas`, schritte };
        const q = await panelFeldSetzen(page, name, "quelle", "telefon");
        if (!q.ok) return { ok: false, grund: `« ${name} » : le canal « telefon » ne se pose pas : ${q.grund}`, schritte };
        await o.attendre(400);
        await panelFeldSetzen(page, name, "grund", grund);
        await o.attendre(500);
        const vorFile = ((await boardLesen(page)) || { rueck: [] }).rueck.filter((r) => norm(r.name) === norm(name)).length;
        const klick = await schichtBestaetigenTag(page, name, p.tag, p.titel);
        if (!klick.ok) return { ok: false, grund: `« ${name} » · ${p.tag} · ${p.titel} : ${klick.grund}`, schritte, quelle: q };
        const inFile = await bis(async () => {
          const b = await boardLesen(page);
          return b && (b.rueck || []).filter((r) => norm(r.name) === norm(name)).length > vorFile ? true : null;
        });
        schritte.push({ erfasst: klick.schicht, in_file_nach_s: inFile.s, ok: inFile.ok });
        if (!inFile.ok) return { ok: false, grund: `la saisie de « ${name} » · ${klick.schicht} n entre pas dans la file de validation en ${inFile.s} s`, schritte };
      }
      // La validation, entree par entree, jusqu a ce que la file ne porte plus
      // aucune place du moyeu de cet homme ; chaque entree se prouve partie par le
      // COMPTE de son en-tete, qui doit baisser. Les doublons d un tour precedent
      // (recus plus tot) passent « übersprungen » : c est la reponse du jour,
      // recue apres tout le dossier, qui s applique.
      for (let runde = 0; runde < 12; runde++) {
        const k = await rueckPlatzValidieren(page, name, erlaubt);
        if (k.keine) break;
        if (!k.ok) return { ok: false, grund: `« ${name} » : ${k.grund}`, schritte };
        const box = await frageAbwarten(page, 12);
        if (!box) return { ok: false, grund: `« Validieren & übernehmen » de « ${k.kopf} » n ouvre aucune boite`, schritte };
        const antwort = await frageAbschliessen(page, o, box, grund);
        if (antwort.fehler.length) return { ok: false, grund: antwort.fehler.join(" ; "), schritte };
        const weg = await bis(async () => ((await rueckZahl(page, name, k.kopf)) < k.gleich ? true : null));
        schritte.push({ validiert: k.kopf, gleiche_vorher: k.gleich, weg_nach_s: weg.s, ok: weg.ok });
        if (!weg.ok) return { ok: false, grund: `l entree « ${k.kopf} » (${k.gleich} identique(s)) reste dans la file ${weg.s} s apres la validation`, schritte };
      }
      return null;
    })();
  } finally {
    const zurueck = await uhrZurueck(page, uhr);
    schritte.push({ uhr_zurueck: zurueck });
    if (!zurueck.ok && !fehler) {
      fehler = { ok: false, schritte,
        grund: `l horloge de la page n a pas pu etre rendue apres les saisies de « ${name} » (${zurueck.grund}) : les ancres suivantes joueraient a la mauvaise heure` };
    }
  }
  if (fehler) return fehler;
  if (!faellig.length) return { ok: true, schon: true, schritte };
  // Le samedi seul : la file est vide de ses entrees (chaque validation s est
  // prouvee par la baisse de son compte) ; le vert ne se relit pas ici.
  if (nurSamstag) return { ok: true, schritte, samstag: faellig[0] };
  // La preuve : chaque place visee relue VERTE sur le plan, par sa classe.
  let rest = faellig;
  const nach = await bis(async () => {
    const r = await hubPlaetze(page, o, g, name);
    if (!r.ok) return null;
    rest = faellig.filter((p) => {
      const x = r.plaetze.find((y) => y.titel === p.titel && y.d === p.d);
      return !x || x.farbe !== "gruen";
    });
    return rest.length ? null : r;
  }, { sekunden: HUB_SEK, pas: 2000 });
  schritte.push({ plaetze_nachher: nach.ok ? nach.wert.plaetze : null, nach_s: nach.s });
  if (!nach.ok) {
    return { ok: false, schritte,
      grund: `« ${name} » : ${rest.map((p) => `${p.tag} « ${p.titel} »`).join(", ")} ne se relit pas vert (bst-nm-gruen) sur le plan ${nach.s} s apres la validation` };
  }
  return { ok: true, schritte };
}

/** Ce que la mosaique rend du moyeu, carte par carte, en chiffres et en
 *  noms — la relecture qui fait foi. */
async function beHubLesen(page, g) {
  const d1 = spalteVon(g);
  const d2 = zweiteSpalteVon(g);
  const karte = async (titel, d) => {
    const k = (await eigeneKarten(page, titel)).find((x) => x.d === d) || null;
    const s = await kartenLesen(page, d);
    const m = s && s.karten ? s.karten.find((x) => norm(x.titel) === norm(titel)) : null;
    const crew = k ? await karteCrew(page, d, k.i) : null;
    return k ? { namen: k.namen, benannt: k.benannt, bestaetigt: k.bestaetigt, uhrzeit: k.uhrzeit,
      anr: m ? m.anr : null, kunde: m ? m.kunde : null, crew: crew ? crew.crew : null } : null;
  };
  return {
    probe_do: await karte(titelVon(g), d1),
    probe_fr: await karte(titelVon(g), d2),
    ziel_fr: await karte(zielTitelVon(g), d2),
    anf_fr: await karte(anfTitelVon(g), d2),
    // 24.09 : le samedi de la Freigabe-Probe, releve seulement quand il existe
    // dans cette semaine (la cle absente dit « pas de samedi attendu »).
    ...(samstagSpalteVon(g) != null ? { probe_sa: await karte(titelVon(g), samstagSpalteVon(g)) } : {}),
  };
}

/** Juge le releve contre le contrat. Rend la liste de ce qui manque. */
function hubPruefen(l) {
  const f = [];
  const hat = (k, nm) => !!k && (k.namen || []).some((x) => norm(x) === norm(nm));
  if (!l.probe_do) f.push("le Probekasten ne se relit pas le jeudi");
  else {
    if (!hat(l.probe_do, HUB_M01)) f.push(`${HUB_M01} manque au Probekasten le jeudi`);
    if (!hat(l.probe_do, HUB_M02)) f.push(`${HUB_M02} manque au Probekasten le jeudi`);
    if (!String(l.probe_do.anr || "").includes(HUB_ANR)) f.push(`l A-Nummer « ${HUB_ANR} » ne se relit pas sur la carte du jeudi (lu « ${l.probe_do.anr || ""} »)`);
    // 24.09 : le Sakra du jeudi est M01 (mitarbeiter-sakra-team en depend).
    const sakra = (l.probe_do.crew || []).find((x) => istSakraFunktion(x.fn));
    if (!sakra || norm(sakra.nm) !== norm(HUB_M01)) f.push(`${HUB_M01} n est pas le Sakra du Probekasten le jeudi (premiere ligne Sakra de la carte : ${sakra ? `« ${sakra.nm} » ${sakra.fn}` : "aucune"})`);
    // 24.09 (tour 8) : LE KUNDE, lu sur la carte comme l A-Nummer. Il etait
    // releve par `beHubLesen` (l.2471) et jamais juge — un fait mesure qui
    // n influencait pas le verdict. C est la precondition de
    // « pm-baustellen-uebernehmen » : sans lui, le Baustellen-Register ne porte
    // aucun groupe pour le Kunde du Kundenprojekt et la vignette n existe pas.
    //   La comparaison est EXACTE, pas un `includes` comme pour l A-Nummer :
    //   le Kunde du contrat tient en trois lettres, et « contient Fwd » se
    //   dirait vrai pour un tout autre client qui les porterait dans un mot.
    //   Elle ignore la casse parce que `kartenLesen` lit `innerText`, qui rend ce
    //   que la feuille de style PEINT (une capitalisation CSS se lirait comme
    //   un autre nom) ; `norm` mange l espace insecable au passage. Le groupe
    //   du Baustellen-Register, lui, se cherche deja sans casse
    //   (projekte/logic.js:76).
    const kundeDo = norm(l.probe_do.kunde);
    if (kundeDo.toLowerCase() !== norm(HUB_KUNDE).toLowerCase()) f.push(`le Kunde « ${HUB_KUNDE} » ne se relit pas sur la carte du jeudi (lu « ${kundeDo} ») : le Baustellen-Register n aura pas son groupe, et pm-baustellen-uebernehmen restera sans vignette`);
  }
  if (!l.probe_fr) f.push("le Probekasten ne se relit pas le vendredi (second jour)");
  else {
    if (!hat(l.probe_fr, HUB_M01)) f.push(`${HUB_M01} manque au Probekasten le vendredi`);
    // 24.09 (tour 5) : l A-Nummer aussi le vendredi (lnb-zeitraum-multi).
    if (!String(l.probe_fr.anr || "").includes(HUB_ANR)) f.push(`l A-Nummer « ${HUB_ANR} » ne se relit pas sur la carte du vendredi (lu « ${l.probe_fr.anr || ""} »)`);
  }
  if (!l.ziel_fr) f.push("le Zielkasten ne se relit pas le vendredi");
  else if ((l.ziel_fr.namen || []).length) f.push(`le Zielkasten porte des hommes (${l.ziel_fr.namen.join(", ")}) alors qu il doit rester vide`);
  if (!l.anf_fr) f.push("l Anforderungskasten ne se relit pas le vendredi");
  else {
    if (!(l.anf_fr.namen || []).length) f.push("l Anforderungskasten ne porte aucun homme");
    if (hat(l.anf_fr, HUB_M01)) f.push(`l Anforderungskasten porte ${HUB_M01}, que le contrat en exclut`);
  }
  // 24.09 — la Freigabe-Probe : m01 SEUL le samedi, sur le Probekasten. Sa
  // COULEUR n est pas jugee ici : verte avant le conge, orange (« pendeln »)
  // apres l accord ; les deux sont le monde attendu.
  if ("probe_sa" in l) {
    if (!l.probe_sa) f.push("le Probekasten ne se relit pas le samedi (Freigabe-Probe)");
    else {
      if (!hat(l.probe_sa, HUB_M01)) f.push(`${HUB_M01} manque au Probekasten le samedi (Freigabe-Probe)`);
      const andere = (l.probe_sa.namen || []).filter((x) => norm(x) !== norm(HUB_M01));
      if (andere.length) f.push(`le samedi du Probekasten porte d autres hommes que ${HUB_M01} (${andere.join(", ")}) : la Freigabe-Probe le veut seul, et ce semoir ne retire personne`);
    }
  }
  return f;
}

// ------------------------------------------------------------
//  24.09.2026 (tour 5) — LE DEPART COMMUN DU JEUDI (Fahrgemeinschaft).
//
//  MESURE (BEWEIS-BE-fahrgemeinschaft.jsonl, fg-analyse PASS et huit BLOCKED
//  du 24.09 01:57). L analyse du 08.10 sur « BE-EL2 Probekasten » rend :
//  « Nicht vorgeschlagen — und warum · ALLEIN M01 Jonas Weber · niemand aus
//  derselben Gegend zur selben Zeit · ALLEIN M02 Emre Kaya · (idem) ». Ce
//  motif est celui d une grappe d heures qui a DEUX hommes (08:00 tous deux)
//  mais deux « pots » de depart (fahrgemeinschaft/logic.js:790-821) : la cle
//  d un pot est la maison du jour (`uk:<id>`) ou, a defaut, la zone de la
//  Wohnadresse (`plz:<PLZ>`), et deux pots ne fusionnent qu a 30 km au plus
//  (`startDistanzMaxKm`) ou dans la meme region de PLZ. Or le point de depart
//  de M01 au monde du staging n est PAS celui de datensatz.json : la fiche
//  « Meine Daten » relue par mitarbeiter-meine-daten (BEWEIS-BE-mitarbeiter,
//  17.09) porte « Bahnhofstrasse 1, 68159 Mannheim » (datensatz :
//  « Rheinstr. 5, 64293 Darmstadt ») ; M02 part de Darmstadt. 68 contre 64,
//  une cinquantaine de kilometres : deux pots, deux « allein », aucun Vorschlag.
//
//  CE QUI MANQUE N EST PAS UNE REGLE, C EST UN FAIT DU MONDE : un depart
//  commun ce jour-la. L app en connait un sans toucher aux Stammdaten de la
//  campagne (l adresse de M01 nourrit ses Kraftstoff-Anfragen) ni aux Regeln
//  de la Fahrgemeinschaft : la MAISON DU JOUR, priorite 1 de l analyse
//  (`startpunktVon`, logic.js:551-562 ; « §9 : la MEME UNTERKUNFT »). Le moyeu
//  pose donc SA maison d essai (« BE-UK be-hub-fg <jour> #n », 0 € par mois,
//  aucun contrat, par les portes du lot unterkunft — l Einsatzleitung ecrit le
//  domaine unterkunft, roles.js:810) et y loge M01 et M02 pour le SEUL jeudi
//  du Probekasten (von = bis). La porte de retour (le 🗑 d une maison) est
//  mesuree avant de poser ; le retrait est `beHubAbbauen`. Ce qui reste chez
//  les deux hommes : la cloche « Unterkunft zugewiesen » (sans id que la
//  maison retire, unterkunft-1 point 9).
// ------------------------------------------------------------
const HUB_FG_MARKE = "be-hub-fg";
/** Une adresse REELLE : une adresse que le geocodeur ne trouve pas ferait
 *  lever « Adresse prüfen » (cloche Verwaltung, cas fg « adresse_pruefen »)
 *  a chaque analyse (FgVorschlaege.jsx, `ungeo`). */
const HUB_FG_ADRESSE = "Luisenplatz 1, 64283 Darmstadt";
const hubFgPraefix = (g) => `BE-UK ${HUB_FG_MARKE} ${tagVon(g)}`;
/** La date ISO de la colonne `d` (lundi = 0) de la semaine du geste. */
const spaltenIso = (g, d) => {
  const m = montagVon(tagVon(g));
  if (!m) return null;
  const x = new Date(`${m}T12:00:00`);
  x.setDate(x.getDate() + d);
  const p = (v) => String(v).padStart(2, "0");
  return `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
};
const deckt = (b, tag) => !!(b && b.von && b.von <= tag && (!b.bis || b.bis >= tag));

/** La maison du depart commun, posee s il le faut, M01 et M02 loges le jeudi,
 *  RELUE sur sa carte (240 s). Rend { ok, haus, gaeste, grund }. */
async function hubFgUnterkunft(page, o, g) {
  const tag = spaltenIso(g, spalteVon(g));
  const praefix = hubFgPraefix(g);
  const r = { praefix, tag, gaeste: {} };
  if (!tag) return { ...r, ok: false, grund: `le jour du geste « ${tagVon(g)} » n est pas une date lisible` };
  const reste = await hausReste(page, o, praefix);
  if (!reste.ok) return { ...r, ok: false, grund: reste.grund };
  let name = reste.namen[reste.namen.length - 1] || null;
  if (!name) {
    // LA PORTE DE RETOUR AVANT LA POSE : sans 🗑 offert, rien n est pose.
    const tuer = await hausTuerMessen(page, o);
    r.tuer = tuer.ok ? { ok: true } : tuer;
    if (!tuer.ok) return { ...r, ok: false, grund: tuer.grund };
    const neu = await hausProbeAnlegen(page, o, HUB_FG_MARKE, tagVon(g), {
      adresse: HUB_FG_ADRESSE, plaetze: 2, km: 0, kostenMonat: 0,
      notiz: `VT2609 · bloc BE · moyeu BE-EL2 — depart commun du ${tag} (Fahrgemeinschaft), retire par be-hub-abbau`,
    });
    r.angelegt = { ok: neu.ok, name: neu.name, grund: neu.grund || null };
    if (!neu.ok) return { ...r, ok: false, grund: `la maison « ${neu.name} » ne se pose pas : ${neu.grund}` };
    name = neu.name;
  }
  r.haus = name;
  for (const wer of [HUB_M01, HUB_M02]) {
    const k = await ukKarteLesen(page, name);
    const schon = ((k && k.belegungen) || []).find((b) => String(b.wer || "").includes(wer) && deckt(b, tag));
    if (schon) { r.gaeste[wer] = { schon: true, von: schon.von, bis: schon.bis }; continue; }
    const e = await ukEinquartieren(page, name, { wer, von: tag, bis: tag, bettWaehlen: false });
    r.gaeste[wer] = { ok: e.ok, grund: e.grund || null, zeile: e.zeile || null };
    if (!e.ok) return { ...r, ok: false, grund: `« ${wer} » ne se loge pas le ${tag} dans « ${name} » : ${e.grund}` };
  }
  const relu = await bis(async () => {
    const k = await ukKarteLesen(page, name);
    return [HUB_M01, HUB_M02].every((wer) => ((k && k.belegungen) || []).some((b) => String(b.wer || "").includes(wer) && deckt(b, tag))) ? k : null;
  }, { sekunden: HUB_SEK, pas: 1000 });
  r.relu_s = relu.s;
  if (!relu.ok) return { ...r, ok: false, grund: `la carte « ${name} » ne relit pas ${HUB_M01} ET ${HUB_M02} loges le ${tag} en ${relu.s} s` };
  r.schreibungen = await schreibungenAbwarten(page, HUB_SEK);
  return { ...r, ok: true };
}

/** LE MOYEU, pose ou complete, puis RELU apres un seul rechargement. Rend
 *  { ok, lu, fehlen, kunde, bestaetigung } ; ne rend jamais d exception. */
async function beHubSichern(page, o, g) {
  const d1 = spalteVon(g);
  const d2 = zweiteSpalteVon(g);
  const r = { titel: hubTitel(g), spalten: [d1, d2], schritte: {} };
  // ① Le Probekasten (celui du lot), un homme au moins.
  const k = await arbeitsKasten(page, o, g, { offen: 0 });
  r.schritte.probekasten = { ok: k.ok, grund: k.grund || "", namen: k.namen || null };
  if (!k.ok) return { ...r, ok: false, grund: `Probekasten : ${k.grund}` };
  // ② Jeudi : m01, m02, A-Nummer, Kunde (seulement s il est deja connu).
  let auf = await kastenAufTitel(page, o, titelVon(g), d1);
  if (!auf.ok) return { ...r, ok: false, grund: `Probekasten (jeudi) ne s ouvre pas : ${auf.grund}` };
  r.schritte.m01_do = await bePersonImTag(page, o, d1, [HUB_M01], { bevorzugt: [HUB_SAKRA] });
  r.schritte.m02_do = await bePersonImTag(page, o, d1, [HUB_M02], { ohneSakra: true });
  // 24.09 : AVANT les confirmations (⑤) — elles reprennent la Schicht si la
  // fonction vient de changer.
  r.schritte.m01_sakra = await hubSakraSichern(page, o, d1);
  const ab1 = await tagAbschnitt(page, d1);
  if (ab1.ok) {
    const anr = await tagFeld(page, ab1.index, "anr", null);
    r.schritte.anr = anr.ok && anr.wert === HUB_ANR ? { schon: true } : await tagFeld(page, ab1.index, "anr", HUB_ANR);
    // LE KUNDE DU CONTRAT. Il est de `KUNDEN_STANDARD` : la liste `#k2-kunden`
    // le porte toujours, donc le `onBlur` de `tagFeld` trouve `kundeMerken`
    // deja satisfait et n ecrit RIEN aux Stammdaten. On le constate quand meme
    // A L ECRAN avant d ecrire : si la liste ne le portait pas, l ecrire
    // ajouterait un Kunde que plus aucun ecran ne retire — on s en abstient, et
    // `hubPruefen` fera rougir le moyeu au lieu de laisser pm le decouvrir.
    // 01.10.2026 (clause 310) : le champ se LIT d abord (ancre
    // k2-kunde-feld) ; la liste du Kundenstamm ne s ouvre que sur un champ
    // vide (voir `kundenstamm`). Le tour du 01.10 rendait « 0 » Kunde au
    // Kundenstamm parce qu il lisait une datalist qui n existe plus.
    const kunde = await tagFeld(page, ab1.index, "kunde", null);
    if (kunde.ok && norm(kunde.wert) === norm(HUB_KUNDE)) r.kunde = "deja pose";
    else if (kunde.ok && norm(kunde.wert)) r.kunde = `PAS POSE : le jeudi porte deja le Kunde « ${kunde.wert} », que le moyeu ne remplace pas`;
    else {
      const stamm = await kundenstamm(page, ab1.index);
      // Ce que la liste a VRAIMENT rendu, garde dans le releve. `hubPruefen`
      // fait rougir TOUT le moyeu quand le Kunde manque, et neuf profils
      // attendent ce moyeu : ici le tour dit de lui-meme ce qu il a lu.
      const namen = stamm.ok ? stamm.namen : [];
      r.kundenstamm = { anzahl: namen.length, probe: namen.slice(0, 12), ...(stamm.ok ? {} : { grund: stamm.grund }) };
      const bekannt = namen.some((x) => norm(x).toLowerCase() === norm(HUB_KUNDE).toLowerCase());
      if (bekannt) { r.schritte.kunde = await tagFeld(page, ab1.index, "kunde", HUB_KUNDE); r.kunde = "pose (deja au Kundenstamm)"; }
      else r.kunde = `PAS POSE : « ${HUB_KUNDE} » n est pas dans la liste du champ Kunde de cet ecran (${stamm.ok ? `${namen.length} nom(s) proposes` : stamm.grund}), alors qu il est de KUNDEN_STANDARD (src/lib/stammdaten.js:4) — l ecrire l ajouterait au Kundenstamm par kundeMerken, et aucun ecran ne l en retire. Rien n est ecrit`;
    }
  } else r.schritte.anr = { ok: false, grund: ab1.grund };
  // ③ Vendredi : le second jour du meme Kasten, et m01 dessus.
  const chip = await tagChip(page, d2, true);
  r.schritte.freitag_puce = chip;
  if (chip.ok && !chip.an) {
    const an = await bis(async () => { const c = await tagChip(page, d2, false); return c.ok && c.an ? c : null; });
    r.schritte.freitag_puce_an_s = an.s;
  }
  const ab2 = await tagAbschnitt(page, d2);
  if (ab2.ok) {
    const zeit = await tagFeld(page, ab2.index, "zeit", null);
    if (zeit.ok && zeit.wert !== UHRZEIT) r.schritte.freitag_zeit = await tagFeld(page, ab2.index, "zeit", UHRZEIT);
    // 24.09 (tour 5) — l A-Nummer du moyeu AUSSI le vendredi. lnb-zeitraum-multi
    // joue « 🔑 LN nach A-Nummer » : la porte ne coche que les jours qui PORTENT
    // l A-Nummer et ne confirme la box (box rec) que si elle est entierement
    // couverte. Avec « BE-EL2-A1 » sur le seul jeudi, la passe laissait le
    // Probekasten a moitie coche, sans box rec : aucune porte ne le rend « ohne
    // LN » au tour suivant, et le geste ne pourrait plus rien prouver. Sur les
    // deux jours, la passe confirme la box, et `boxZuordnungAufheben` la rend.
    // L A-Nummer n entre pas dans le fingerprint d une Schicht (date, horaire,
    // lieu, Treffpunkt, fonction) : aucune confirmation n est remise en cause.
    const anr2 = await tagFeld(page, ab2.index, "anr", null);
    r.schritte.freitag_anr = anr2.ok && anr2.wert === HUB_ANR ? { schon: true } : await tagFeld(page, ab2.index, "anr", HUB_ANR);
    r.schritte.m01_fr = await bePersonImTag(page, o, d2, [HUB_M01]);
  } else r.schritte.m01_fr = { ok: false, grund: ab2.grund };
  // ③ bis 24.09 — Samedi (decision n°5, Freigabe-Probe sans paie) : le
  //    troisieme jour du MEME Kasten, et m01 SEUL dessus. `tagChip` ne clique
  //    jamais une puce deja allumee (il n eteint rien). TOUR 5 : le vendredi a
  //    ecrit son horaire puis « la section du jour n° 1 manque au Kasten » au
  //    moment de poser m01 — la section se relit donc PAR ELEMENT (60 s) avant
  //    l horaire ET avant l homme ; si le correctif du vendredi en cours
  //    choisit une autre voie (rouvrir le Kasten, relire la puce), ce bloc la
  //    reprend a l identique. Un autre homme deja pose ce jour-la n est pas
  //    retire : `hubPruefen` le dit.
  const d3 = samstagSpalteVon(g);
  if (d3 != null) {
    const abschnitt3 = () => bis(async () => { const a = await tagAbschnitt(page, d3); return a.ok ? a : null; }, { sekunden: 60, pas: 500 });
    const chip3 = await tagChip(page, d3, true);
    r.schritte.samstag_puce = chip3;
    if (chip3.ok && !chip3.an) {
      const an3 = await bis(async () => { const c = await tagChip(page, d3, false); return c.ok && c.an ? c : null; });
      r.schritte.samstag_puce_an_s = an3.s;
    }
    let ab3 = await abschnitt3();
    if (ab3.ok) {
      const zeit3 = await tagFeld(page, ab3.wert.index, "zeit", null);
      if (zeit3.ok && zeit3.wert !== UHRZEIT) {
        r.schritte.samstag_zeit = await tagFeld(page, ab3.wert.index, "zeit", UHRZEIT);
        await o.attendre(SCHREIBEN_MS);
        ab3 = await abschnitt3();
      }
    }
    r.schritte.m01_sa = ab3.ok ? await bePersonImTag(page, o, d3, [HUB_M01])
      : { ok: false, grund: `la section du samedi ne se rend pas au Kasten en ${ab3.s} s (${(ab3.wert && ab3.wert.grund) || "tagAbschnitt"})` };
  } else {
    r.schritte.m01_sa = { ok: false, grund: `le samedi (colonne ${HUB_SAMSTAG}) ne suit pas le second jour du moyeu (colonne ${d2}) pour le jour du geste ${tagVon(g)} : rien n est pose` };
  }
  await kastenSchliessen(page);
  await o.attendre(SCHREIBEN_MS);
  // ④ Zielkasten (vide) et Anforderungskasten (un homme, jamais m01).
  r.schritte.zielkasten = await beKastenPosieren(page, o, g, zielTitelVon(g), d2);
  r.schritte.anforderungskasten = await beKastenPosieren(page, o, g, anfTitelVon(g), d2);
  if (r.schritte.anforderungskasten.ok) {
    auf = await kastenAufTitel(page, o, anfTitelVon(g), d2);
    if (auf.ok) {
      const andere = (DATENSATZ.mitarbeiter || []).map((m) => m.name).filter((nm) => nm && norm(nm) !== norm(HUB_M01) && norm(nm) !== norm(HUB_M02));
      r.schritte.anf_mann = await bePersonImTag(page, o, d2, [HUB_M02, ...andere]);
      await kastenSchliessen(page);
      await o.attendre(SCHREIBEN_MS);
    } else r.schritte.anf_mann = { ok: false, grund: auf.grund };
  }
  // ④ bis 24.09 (tour 5) — le depart commun du jeudi (voir `hubFgUnterkunft`).
  //    Une maison ne change pas le fingerprint d une Schicht (date, horaire,
  //    lieu, Treffpunkt, fonction) : aucune confirmation n est remise en cause.
  try { r.schritte.fg_unterkunft = await hubFgUnterkunft(page, o, g); }
  catch (e) { r.schritte.fg_unterkunft = { ok: false, grund: `exception : ${String((e && e.message) || e).slice(0, 200)}` }; }
  // ⑤ Les confirmations, par la porte du board : m01, m02, et l homme de
  //    l Anforderungskasten (sinon il resterait « offen » et les ancres du
  //    board pourraient le prendre).
  const zuBestaetigen = [HUB_M01, HUB_M02];
  const anfMann = r.schritte.anf_mann && r.schritte.anf_mann.ok ? r.schritte.anf_mann.name : null;
  if (anfMann && !zuBestaetigen.some((x) => norm(x) === norm(anfMann))) zuBestaetigen.push(anfMann);
  r.bestaetigung = {};
  for (const nm of zuBestaetigen) r.bestaetigung[nm] = await hubBestaetigen(page, o, g, nm);
  // ⑥ UN seul rechargement, apres que les ecritures sont parties, puis la
  //    relecture qui fait foi.
  r.schreibungen = await schreibungenAbwarten(page, HUB_SEK);
  await page.reload({ waitUntil: "networkidle2" });
  const seite = await bis(async () => (await page.evaluate(() => !!document.querySelector(".side-nav"))) || null, { sekunden: 60, pas: 500 });
  if (!seite.ok) return { ...r, ok: false, grund: "aucune barre laterale apres le rechargement du moyeu" };
  const w = await arbeitsWoche(page, o, g);
  if (!w.ok) return { ...r, ok: false, grund: `semaine du geste non retrouvee apres le rechargement : ${w.grund}` };
  const lu = await bis(async () => {
    const l = await beHubLesen(page, g);
    return hubPruefen(l).length ? null : l;
  }, { sekunden: 60 });
  r.lu = lu.ok ? lu.wert : await beHubLesen(page, g);
  r.fehlen = hubPruefen(r.lu);
  const nichtBestaetigt = Object.entries(r.bestaetigung).filter(([, v]) => !v.ok).map(([nm, v]) => `${nm} : ${v.grund}`);
  const fgFehlt = r.schritte.fg_unterkunft && !r.schritte.fg_unterkunft.ok
    ? [`depart commun du jeudi (Fahrgemeinschaft) : ${r.schritte.fg_unterkunft.grund}`] : [];
  r.ok = !r.fehlen.length && !nichtBestaetigt.length && !fgFehlt.length;
  r.grund = r.ok ? "" : [...r.fehlen, ...nichtBestaetigt, ...fgFehlt].join(" ; ");
  // ⑦ Ce que le moyeu laisse dans le monde, dit une fois pour toutes.
  r.laesst_im_monde = "trois Kästen « BE-EL2 … » (jeudi et vendredi de la semaine du geste ; le Probekasten aussi le samedi, m01 seul, pour la Freigabe-Probe), m01/m02 confirmes a leur place sur leurs Schichten du moyeu (source « telefon », motif " + grundMarke("be-hub-bestaetigung", g) + "), l A-Nummer " + HUB_ANR + " (elle entre dans les « unbekannte Nummern » des Projekte tant que le Kasten vit), le Kunde « " + HUB_KUNDE + " » sur le jeudi (un nom de KUNDEN_STANDARD : il fait naitre le groupe du Baustellen-Register que pm-baustellen-uebernehmen consomme, il s en va avec le Kasten, et il n ajoute RIEN au Kundenstamm), les cloches de nouvelle Schicht et de confirmation chez ces hommes. Retrait : `beHubAbbauen`, a la toute fin.";
  // 24.09 (tour 5) : et la maison du depart commun du jeudi.
  r.laesst_im_monde += ` Et la maison d essai « ${hubFgPraefix(g)} #n » (0 € par mois, aucun contrat, adresse ${HUB_FG_ADRESSE}) ou m01 et m02 sont loges le seul jeudi du Probekasten (depart commun de la Fahrgemeinschaft), avec la cloche « Unterkunft zugewiesen » chez chacun ; retiree par \`beHubAbbauen\` (🗑 de la maison, qui emporte ses sejours).`;
  return r;
}

/** LE RETRAIT DU MOYEU — a jouer UNE fois, a la toute fin, quand ses
 *  consommateurs sont PASS. Chaque Kasten part par le « × » de son en-tete
 *  (`.k2-hbtns .k2-mini.danger`) et sa boite (mot LÖSCHEN lu dans le
 *  placeholder, motif marque), c est-a-dire par `baustellenLoeschplan`, qui
 *  purge aussi les magasins lies a ces lignes (Ist, presences, chats…).
 *  Chaque retrait se relit par element dans la mosaique, puis UN seul
 *  rechargement confirme que le serveur a garde. EXPORTE. */
export async function beKastenLoeschen(page, o, g, titel, grundText) {
  const w = await arbeitsWoche(page, o, g);
  if (!w.ok) return { ok: false, grund: w.grund };
  const karten = await eigeneKarten(page, titel);
  if (!karten.length) return { ok: true, schon_weg: true };
  const auf = await kastenOeffnen(page, o, karten[0]);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  // 01.10.2026 (clause 310) : le guetteur est ARME avant le « × » ; c est lui
  // qui entend la fin de la cascade (voir plus bas).
  await toastsHorchen(page);
  await toastsHolen(page);
  const geklickt = await page.evaluate(() => {
    const k = document.querySelector("#k2-detail");
    const b = k ? k.querySelector(".k2-hbtns button.k2-mini.danger") : null;
    if (!b) return { ok: false, grund: "l en-tete du Kasten ne porte pas le « × » (.k2-mini.danger)" };
    if (b.disabled) return { ok: false, grund: "le « × » est desactive (une cascade est deja en cours)" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  });
  if (!geklickt.ok) return { ok: false, grund: geklickt.grund };
  const box = await frageAbwarten(page, 15);
  if (!box) return { ok: false, grund: "le « × » n ouvre aucune boite" };
  if (!box.wort_feld) return { ok: false, grund: `la boite « ${box.titel} » ne demande aucun mot : ce n est pas la suppression de Baustelle, rien n est confirme` };
  const antwort = await frageAbschliessen(page, o, box, grundText, { zuSek: 60 });
  if (antwort.fehler.length) return { ok: false, grund: antwort.fehler.join(" ; ") };
  const weg = await bis(async () => ((await eigeneKarten(page, titel)).length ? null : true));
  if (!weg.ok) return { ok: false, grund: `« ${titel} » est encore dans la mosaique ${weg.s} s apres la confirmation` };
  // 01.10.2026 (clause 310, semoir lnb-boxen) — LA CARTE PART AVANT LA FIN DE
  // LA CASCADE. `delB` (src/legacy/App.jsx l.6955-7029) retire les blocs
  // (`updateWeek`, l.7014) puis ATTEND encore deux lectures (`sGet`
  // state:hinweise et state:ln, l.7015-7016) et les cloches (l.7017-7018)
  // avant `setOpenBi(null)` (l.7019) et le toast « ✓ <titel> · … » (l.7020).
  // Rendre la main des que la carte quitte la mosaique laissait la pose
  // suivante ouvrir son Kasten neuf PENDANT ce reste : le `setOpenBi(null)`
  // tardif le refermait, et le nom « disparaissait avant d etre ecrit » (tour
  // du 01.10, deux boxes sur dix). On attend donc le FAIT de la fin : le toast
  // qui porte le titre (litteral, hors tt()), ou le toast d erreur du `catch`
  // (l.7025). Jamais une duree.
  const ende = await bis(async () => {
    const t = (await toastsHolen(page).catch(() => [])) || [];
    const fehler = t.find((x) => x.typ === "err");
    if (fehler) return { fehler: fehler.text };
    const fertig = t.find((x) => x.typ !== "err" && norm(x.text).includes(norm(titel)) && !String(x.text || "").trim().startsWith("⏳"));
    return fertig ? { fertig: fertig.text } : null;
  }, { sekunden: 120, pas: 400 });
  if (!ende.ok) return { ok: false, weg_nach_s: weg.s, grund: `« ${titel} » a quitte la mosaique, mais la cascade n a annonce ni sa fin (toast « ✓ ${titel} · … ») ni un echec en ${ende.s} s : la pose suivante pourrait etre refermee par son \`setOpenBi(null)\` tardif (App.jsx l.7019) ; rien n est pose apres` };
  if (ende.wert.fehler) return { ok: false, weg_nach_s: weg.s, grund: `la cascade de « ${titel} » a echoue : « ${ende.wert.fehler} »` };
  return { ok: true, weg_nach_s: weg.s, ende_nach_s: ende.s, ende: ende.wert.fertig };
}

export async function beHubAbbauen(page, o, g) {
  const grundText = grundMarke("be-hub-abbau", g);
  const out = {};
  for (const t of hubTitel(g).slice().reverse()) out[t] = await beKastenLoeschen(page, o, g, t, grundText);
  // 24.09 (tour 5) : la maison du depart commun du jeudi, par son 🗑 (il
  // emporte ses sejours), relue absente apres rechargement.
  out.fg_unterkunft = await hausProbeRueckbau(page, o, hubFgPraefix(g), grundText);
  out.schreibungen = await schreibungenAbwarten(page, HUB_SEK);
  await page.reload({ waitUntil: "networkidle2" });
  const seite = await bis(async () => (await page.evaluate(() => !!document.querySelector(".side-nav"))) || null, { sekunden: 60, pas: 500 });
  const w = seite.ok ? await arbeitsWoche(page, o, g) : { ok: false, grund: "aucune barre laterale apres le rechargement" };
  const reste = [];
  if (w.ok) for (const t of hubTitel(g)) if ((await eigeneKarten(page, t)).length) reste.push(t);
  out.ok = w.ok && !reste.length && hubTitel(g).every((t) => out[t] && out[t].ok) && !!(out.fg_unterkunft && out.fg_unterkunft.ok);
  out.reste = reste;
  out.grund = out.ok ? "" : (w.ok ? `restent apres le rechargement : ${reste.join(", ") || "aucun"} ; ${hubTitel(g).filter((t) => !(out[t] && out[t].ok)).map((t) => `${t} : ${out[t] && out[t].grund}`).join(" ; ")}${out.fg_unterkunft && !out.fg_unterkunft.ok ? ` ; maison du depart commun : ${out.fg_unterkunft.grund}` : ""}` : w.grund);
  return out;
}

/** 24.09.2026 (tour 6c) — LE PLANUNGS-FALL DE LA FREIGABE-PROBE SE CONSOMME.
 *
 *  Le cas nait UNE fois : `abwesenheitAbgleichen` (bestaetigung/
 *  repository.js:653-707) ne bascule QUE le vert (`abwesenheitsKonflikte`,
 *  absenz.js:24) et le repasse en « pendeln » en ouvrant le cas. Une fois
 *  « Als entschieden markiert » par einsatzleiter-unbest-fall-erledigt, le
 *  samedi reste orange, et `hubFaellig` ne le reconfirme jamais (c est voulu :
 *  le moyeu ne fait pas renaitre le cas a chaque rejeu). Un rejeu de l ancre
 *  qui n a pas pu relire sa cloture (tour 6c : la barre laterale absente
 *  apres le rechargement) ne trouve donc plus rien a clore.
 *
 *  CE QUI LE FAIT RENAITRE, ET SEULEMENT A LA DEMANDE DE CETTE ANCRE : m01
 *  confirme A NOUVEAU sa place du samedi (saisie « telefon », validation,
 *  horloge d apres le dossier : `hubBestaetigen` en mode `nurSamstag`), la
 *  lecture suivante du plan la rebascule en « pendeln » et ouvre un cas neuf
 *  (« un conflit re-juge apres cloture peut legitimement re-remonter »,
 *  repository.js:661-662). Seul un samedi ORANGE se reconfirme : vert, le cas
 *  va naitre de lui-meme ; rouge, le moyeu ne l a jamais confirme. Rend
 *  { ok, farbe, grund, schritte }. */
export async function beSamstagWiederBestaetigen(page, o, g) {
  const vor = await hubPlaetze(page, o, g, HUB_M01);
  if (!vor.ok) return { ok: false, grund: vor.grund };
  const sa = vor.plaetze.find((p) => p.samstag) || null;
  if (!sa) return { ok: false, plaetze: vor.plaetze, grund: `${HUB_M01} n est pas sur le samedi du Probekasten (moyeu SAAT einsatzleiter:be-hub)` };
  if (sa.farbe !== "orange") {
    return { ok: false, farbe: sa.farbe,
      grund: `le samedi de ${HUB_M01} est « ${sa.farbe || "illisible"} » et non orange : ${sa.farbe === "gruen" ? "le cas naitra de la prochaine lecture du plan" : "le moyeu ne l a pas confirme"} ; rien n est reconfirme` };
  }
  const r = await hubBestaetigen(page, o, g, HUB_M01, { nurSamstag: true });
  return { ...r, farbe: sa.farbe };
}

/** Pour les lots voisins : les noms du contrat, et les portes du plan. */
export const BE_HUB = { m01: HUB_M01, m02: HUB_M02, anr: HUB_ANR, kunde: HUB_KUNDE,
  titel: titelVon, zielTitel: zielTitelVon, anfTitel: anfTitelVon, spalte: spalteVon, zweiteSpalte: zweiteSpalteVon,
  // 24.09 : le samedi de la Freigabe-Probe (null quand il ne suit pas le vendredi).
  samstag: samstagSpalteVon };
// 24.09 : `farbeAufKarte` sert aussi gf-2 (la couleur de m01 le samedi, avant
// et apres l accord du conge de la Freigabe-Probe).
export { arbeitsWoche, eigeneKarten, kastenOeffnen, teamZeilen, spaltenTag, farbeAufKarte };

// ============================================================
//  24.09.2026 — LES BOXES DE LA FAMILLE lnb (semoir SAAT « lnb-boxen »).
//
//  Le contrat de noms vit dans ./_lnb-boxen.mjs (lu aussi par lnb-1, lnb-2 et
//  lnb-3) : une box PAR ANCRE lnb qui consomme une box, plus une seconde pour
//  les deux ancres de deplacement, et deux boxes de la fenetre de la sequence
//  finale (Rechnung, Postfach). Toutes portent « BE-EL2 LNB-<role> <jour> »,
//  aucune ne porte d homme (aucune Schicht, donc ni paie, ni board, ni
//  cloche chez un Mitarbeiter) ; celles du tour vivent le LUNDI de la semaine
//  du geste, la box Rechnung SEULE le DIMANCHE.
//
//  CE QUE LE SEMOIR FAIT, box par box, dans l ordre de la table :
//   · une box « erneuern » deja presente est RETIREE (× du Kasten, boite
//     remplie de son motif et du mot LÖSCHEN, `beKastenLoeschen` — la cascade
//     `baustellenLoeschplan` vise le NOM dans toutes les semaines et emporte
//     ce qui s y rattache : LN, Tankbeleg-Zuordnungen, fichiers, reclamations ;
//     ce ne sont que des objets de la famille, deja prouves au registre), puis
//     REPOSEE neuve : l etat qu un tour a laisse (depot, acceptation,
//     « per WhatsApp erhalten », deplacement) ne se relit jamais au suivant ;
//   · une box de la fenetre (Rechnung, Postfach) n est posee que si elle
//     manque (aucun tour ne la consomme ; la restauration de la photo A la
//     rend neuve apres chaque fenetre) ; une box posee deux fois, ou portant
//     un homme, ou hors de sa colonne, est retiree puis reposee ;
//   · la box Rechnung recoit son A-Nummer (lue avant d etre ecrite).
//  Puis UN rechargement, et la relecture qui fait foi : chaque titre une fois,
//  sur SA colonne, sans homme, l A-Nummer relue.
//
//  LE TEMPS. be-treiben coupe un semoir a 20 min (`lauf(args, 20 * 60)`,
//  demarrage du navigateur et relecture compris) : au-dela de LNB_BUDGET_MS,
//  le semoir ne COMMENCE plus de box, il rend FAIL en nommant celles qui
//  manquent (le tour continue, leurs ancres rendent BLOCKED en nommant la
//  precondition). Les boxes de la fenetre, posees une fois pour toutes,
//  passent EN TETE : un budget epuise par le recyclage ne les prive jamais.
//
//  LE RETRAIT « lnb-boxen-abbau » retire TOUTES les boxes de la famille par
//  la meme porte, puis un rechargement ; le conducteur ne le joue qu en fin
//  de tour complet, quand tous les consommateurs sont PASS (BE-SEMOIRE.json).
// ============================================================
const LNB_BUDGET_MS = 13 * 60 * 1000;

/** L A-Nummer du jour `d` du Kasten `titel` : lue, et posee si `soll` differe. */
async function lnbAnrSichern(page, o, titel, d, soll) {
  const auf = await kastenAufTitel(page, o, titel, d);
  if (!auf.ok) return { ok: false, grund: `« ${titel} » ne s ouvre pas pour son A-Nummer : ${auf.grund}` };
  const ab = await tagAbschnitt(page, d);
  if (!ab.ok) { await kastenSchliessen(page); return { ok: false, grund: ab.grund }; }
  const vor = await tagFeld(page, ab.index, "anr", null);
  let r = { ok: true, schon: true, wert: vor.wert };
  if (!vor.ok || vor.wert !== soll) {
    const w = await tagFeld(page, ab.index, "anr", soll);
    r = w.ok ? { ok: true, schon: false, vorher: vor.wert || "", wert: w.wert } : { ok: false, grund: w.grund };
    await o.attendre(SCHREIBEN_MS);
  }
  await kastenSchliessen(page);
  return r;
}

/** Relit l A-Nummer du jour `d` du Kasten `titel` (apres le rechargement). */
async function lnbAnrLesen(page, o, titel, d) {
  const auf = await kastenAufTitel(page, o, titel, d);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const ab = await tagAbschnitt(page, d);
  const r = ab.ok ? await tagFeld(page, ab.index, "anr", null) : { ok: false, grund: ab.grund };
  await kastenSchliessen(page);
  return r;
}

export async function lnbBoxenSichern(page, o, g) {
  const t0 = Date.now();
  const tag = tagVon(g);
  // Les boxes de la fenetre (jamais recyclees) d abord, puis celles du tour.
  const boxen = lnbBoxenVon(tag).sort((a, b) => Number(!!a.erneuern) - Number(!!b.erneuern));
  const grundText = grundMarke("lnb-boxen", g);
  const r = { tag, boxen: [], budget_s: LNB_BUDGET_MS / 1000 };
  const w = await arbeitsWoche(page, o, g);
  if (!w.ok) return { ...r, ok: false, statut: "BLOCKED", grund: `semaine du geste introuvable au Wochenplan : ${w.grund}` };
  r.woche = { kw: w.kw, montag: w.montag };
  for (const b of boxen) {
    const e = { rolle: b.rolle, titel: b.titel, spalte: b.spalte, anker: b.anker, erneuern: !!b.erneuern };
    r.boxen.push(e);
    if (Date.now() - t0 > LNB_BUDGET_MS) { e.ok = false; e.grund = `non commencee : le budget du semoir (${LNB_BUDGET_MS / 60000} min) est epuise`; continue; }
    const aw = await arbeitsWoche(page, o, g);
    if (!aw.ok) { e.ok = false; e.grund = `semaine perdue : ${aw.grund}`; continue; }
    const vorhanden = await eigeneKarten(page, b.titel);
    e.vorher = vorhanden.map((k) => ({ spalte: k.d, namen: k.namen, uhrzeit: k.uhrzeit }));
    const schief = vorhanden.length > 1 || vorhanden.some((k) => k.d !== b.spalte || (k.namen || []).length > 0);
    if (vorhanden.length && (b.erneuern || schief)) {
      const weg = await beKastenLoeschen(page, o, g, b.titel, grundText);
      e.entfernt = weg;
      if (!weg.ok) { e.ok = false; e.grund = `la box du tour precedent ne se retire pas : ${weg.grund}`; continue; }
    }
    const gelegt = await beKastenPosieren(page, o, g, b.titel, b.spalte, { uhrzeit: LNB_UHRZEIT });
    e.gelegt = { ok: gelegt.ok, neu: !!gelegt.neu, grund: gelegt.grund || null };
    if (!gelegt.ok) { e.ok = false; e.grund = gelegt.grund; continue; }
    if (b.anr) {
      e.anr = await lnbAnrSichern(page, o, b.titel, b.spalte, b.anr);
      if (!e.anr.ok) { e.ok = false; e.grund = `A-Nummer « ${b.anr} » : ${e.anr.grund}`; continue; }
    }
    e.ok = true;
  }
  // UN rechargement, apres que les ecritures sont parties, puis la relecture.
  r.schreibungen = await schreibungenAbwarten(page, HUB_SEK);
  await page.reload({ waitUntil: "networkidle2" });
  const seite = await bis(async () => (await page.evaluate(() => !!document.querySelector(".side-nav"))) || null, { sekunden: 60, pas: 500 });
  if (!seite.ok) return { ...r, ok: false, grund: "aucune barre laterale apres le rechargement du semis lnb" };
  const w2 = await arbeitsWoche(page, o, g);
  if (!w2.ok) return { ...r, ok: false, grund: `semaine du geste non retrouvee apres le rechargement : ${w2.grund}` };
  const fehlen = [];
  for (const b of boxen) {
    const e = r.boxen.find((x) => x.titel === b.titel);
    // Une box qui n a pas pu etre retiree puis reposee n est PAS neuve, meme
    // si elle se relit a sa place : son ancre la trouverait consommee.
    if (e && e.ok === false) { fehlen.push(`« ${b.titel} » : ${e.grund}`); continue; }
    const relu = await bis(async () => {
      const k = await eigeneKarten(page, b.titel);
      return k.length === 1 && k[0].d === b.spalte ? k : null;
    }, { sekunden: 45 });
    const karten = relu.wert || await eigeneKarten(page, b.titel);
    e.relu = karten.map((k) => ({ spalte: k.d, namen: k.namen, uhrzeit: k.uhrzeit }));
    if (!relu.ok) { fehlen.push(`« ${b.titel} » se relit ${karten.length} fois (colonnes ${karten.map((k) => k.d).join(", ") || "aucune"}) au lieu d une fois sur la colonne ${b.spalte}${e.grund ? ` — ${e.grund}` : ""}`); continue; }
    if ((karten[0].namen || []).length) { fehlen.push(`« ${b.titel} » porte des hommes (${karten[0].namen.join(", ")}) : une box de la famille n en porte aucun`); continue; }
    if (b.anr) {
      const a = await lnbAnrLesen(page, o, b.titel, b.spalte);
      e.anr_relu = a.ok ? a.wert : null;
      if (!a.ok || a.wert !== b.anr) fehlen.push(`« ${b.titel} » : l A-Nummer se relit « ${a.ok ? a.wert : a.grund} » au lieu de « ${b.anr} »`);
    }
  }
  r.dauer_s = Math.round((Date.now() - t0) / 1000);
  r.ok = !fehlen.length;
  r.grund = r.ok ? "" : fehlen.join(" ; ");
  r.laesst_im_monde = `${boxen.length} Kästen « ${LNB_FAMILIE}<role> ${tag} » sans homme dans la semaine du geste (horaire ${LNB_UHRZEIT} ; les boxes du tour le lundi, la box Rechnung seule le dimanche avec l A-Nummer ${LNB_RECHNUNG.anr}). `
    + "Ce que les ancres lnb y deposent (temoins PNG « vt2609-be-lnb-* », acceptations, Zeitraum, marquage WhatsApp, deplacement) reste jusqu au semis suivant, qui retire et repose les boxes du tour, ou jusqu au retrait « lnb-boxen-abbau ». "
    + "Aucune Schicht, aucune paie, aucune cloche chez un Mitarbeiter ; l A-Nummer de la box Rechnung entre dans les « unbekannte Nummern » des Projekte tant que la box vit.";
  return r;
}

export async function lnbBoxenAbbauen(page, o, g) {
  const tag = tagVon(g);
  const boxen = lnbBoxenVon(tag);
  const grundText = grundMarke("lnb-boxen-abbau", g);
  const out = { tag, boxen: {} };
  for (const b of boxen) out.boxen[b.titel] = await beKastenLoeschen(page, o, g, b.titel, grundText);
  out.schreibungen = await schreibungenAbwarten(page, HUB_SEK);
  await page.reload({ waitUntil: "networkidle2" });
  const seite = await bis(async () => (await page.evaluate(() => !!document.querySelector(".side-nav"))) || null, { sekunden: 60, pas: 500 });
  const w = seite.ok ? await arbeitsWoche(page, o, g) : { ok: false, grund: "aucune barre laterale apres le rechargement" };
  const reste = [];
  if (w.ok) for (const b of boxen) if ((await eigeneKarten(page, b.titel)).length) reste.push(b.titel);
  const nichtWeg = boxen.filter((b) => !(out.boxen[b.titel] && out.boxen[b.titel].ok)).map((b) => `${b.titel} : ${out.boxen[b.titel] && out.boxen[b.titel].grund}`);
  out.reste = reste;
  out.ok = w.ok && !reste.length && !nichtWeg.length;
  out.grund = out.ok ? "" : (w.ok ? `restent apres le rechargement : ${reste.join(", ") || "aucune"}${nichtWeg.length ? ` ; ${nichtWeg.join(" ; ")}` : ""}` : w.grund);
  return out;
}

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui de la chaine : la creation
//  precede la modification, et la precondition precede le geste.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S28 · Wochenplan — copier la semaine (+7 jours)
  //
  //  LE FAIT A RELIRE : une semaine de plus dans le selecteur, affichee,
  //  aux quantiemes de la source decales de sept jours, portant le MEME
  //  nombre de cartes et les MEMES chantiers. Le toast « Woche kopiert →
  //  <tag> » nomme la cible et, le cas echeant, chaque homme que la porte a
  //  ecarte au jour d arrivee (« ⛔ … kann nicht eingeplant werden — … ») :
  //  son poste reste alors ouvert, la carte le dit « (offen) ».
  //
  //  ET CE POSTE OUVERT SE COMPTE EN CHIFFRES (17.09.2026). Il etait compte
  //  en cherchant un nom VIDE dans l equipe de la carte. Ce nom ne peut pas
  //  etre vide : la carte rend `{t.nm||tt("(offen)")}` (App.jsx:3872). Le
  //  compte valait donc zero quoi qu il arrive, et le rapport affirmait
  //  « zero poste ouvert » meme quand la porte en avait ouvert dix — sur le
  //  fait meme que la fiche met en « Bords ». On compte desormais par le
  //  pied de carte : `.wm-crow` (les postes) moins le denominateur de
  //  `.wm-conf` (les postes POURVUS), et on croise avec les ⛔ du toast.
  //
  //  LA TRACE `woche_kopiert` part au journal (ecran PROTOKOLL), que
  //  l Einsatzleitung ne porte pas dans son menu (DISPO_ALLOW.einsatzleiter,
  //  roles.js:191). On le DIT dans `lu` au lieu de le taire, et le verdict
  //  ne s appuie que sur ce que CET ecran rend.
  // ----------------------------------------------------------
  "einsatzleiter-plan-semaine-copier": async (page, o, g) => {
    await toastsHorchen(page);
    const kop = await wocheKopieren(page, o, g);
    if (!kop.ok) {
      return { statut: "BLOCKED", lu: kop.schritte, grund: kop.grund };
    }
    // La semaine copiee est le fait de CETTE ancre, pas la semaine de
    // travail du lot (voir l en-tete : elle peut sortir du selecteur des
    // que l index du serveur est relu). On la garde pour le rapport.
    ZUSTAND.kopie = { index: kop.ziel.index, tage: kop.ziel.tage, kw: kop.ziel.kw, karten: kop.ziel.karten };

    const titelVon = (spalten) => spalten.flatMap((s) => (s.karten || []).map((c) => `${norm(c.titel)}|${norm(c.uhrzeit)}`));
    const quelleTitel = titelVon(kop.quelle.spalten);
    const zielTitel = titelVon(kop.ziel.spalten);
    const fehlende = quelleTitel.filter((t) => !zielTitel.includes(t));
    // LE POSTE ECARTE PAR LA PORTE RESTE OUVERT, et c est le bord meme de la
    // fiche : « Un poste ecarte a la copie n efface pas le Kasten — il reste
    // ouvert, visible « (offen) », a repourvoir a la main. »
    // On ne le compte PLUS sur un nom vide (`.wm-ci b` rend « (offen) », il
    // n est jamais vide : le compte valait toujours zero, et le rapport
    // affirmait « zero poste ouvert » meme quand la porte en avait ouvert
    // dix). On le compte sur les CHIFFRES du pied de carte — voir
    // `karteBesetzung` — et on croise avec les ecartes que le toast nomme.
    const offeneQuelle = kop.quelle.posten;
    const offeneZiel = kop.ziel.posten;
    const abgewiesene = (kop.alleTexte.match(/⛔[^·]*/g) || []).map((s) => s.trim());
    const neuOffen = (offeneQuelle && offeneZiel && offeneQuelle.offen != null && offeneZiel.offen != null)
      ? offeneZiel.offen - offeneQuelle.offen : null;

    const lu = {
      quelle: { tage: kop.quelle.tage, kw: kop.quelle.kw, karten: kop.quelle.karten, posten: offeneQuelle },
      ziel: { tage: kop.ziel.tage, kw: kop.ziel.kw, karten: kop.ziel.karten, posten: offeneZiel },
      poste_neu_offen: neuOffen,
      aus_tour_vorher: !!kop.ausTourVorher,
      wie: kop.wie || "copie jouee ce tour",
      wochen_im_waehler: kop.wochen_nachher,
      toasts: kop.toasts,
      abgewiesene_im_toast: abgewiesene.slice(0, 8),
      abgewiesene_anzahl: abgewiesene.length,
      kaesten_nicht_mitgekommen: fehlende.slice(0, 10),
      knopf: kop.schritte.knopf,
      verlauf_woche_kopiert: "la ligne part au journal (ecran PROTOKOLL) ; l Einsatzleitung ne porte pas cet ecran dans son menu, elle n est donc pas relisible ici",
    };

    const fehler = [];
    // LE COMPTE DOIT ETRE LISIBLE POUR ETRE UNE PREUVE. Un pied de carte
    // absent rend `offen = null` : on le DIT au lieu de rendre zero.
    if (!offeneZiel || offeneZiel.offen == null) {
      fehler.push(`le compte des postes ouverts de la semaine copiee n a pas pu etre lu : ${offeneZiel ? offeneZiel.unlesbar : "?"} carte(s) sans pied « n/m » (.wm-conf)`);
    } else if (offeneQuelle && offeneQuelle.offen != null) {
      // Le nombre de postes doit etre le MEME des deux cotes : la copie
      // n efface aucune ligne, elle n en vide que le nom.
      if (offeneZiel.posten !== offeneQuelle.posten) {
        fehler.push(`la semaine copiee porte ${offeneZiel.posten} poste(s) d equipe au lieu des ${offeneQuelle.posten} de la source : la copie a perdu des lignes, pas seulement des noms`);
      }
      // LE CROISEMENT AVEC LE TOAST, DANS LA SEULE DIRECTION QUI SOIT SURE.
      //  · un homme ecarte DOIT laisser un poste ouvert : `copyWeek` vide
      //    `pd.gemeldet` et `pd.maId` et garde la ligne (App.jsx:1607-1609),
      //    et la copie a deja vide `pd.abgerechnet` pour toutes les lignes
      //    (l.1595) — le poste ne peut donc pas se retrouver « pourvu » par
      //    un autre champ. Le toast qui nomme un ecarte sans qu aucun poste
      //    ne s ouvre est le defaut que le bord de la fiche interdit.
      //  · L INVERSE N EST PAS UNE FAUTE, et c est pourquoi il n est pas
      //    juge : la copie efface `abgerechnet` sur TOUTES les lignes ; une
      //    ligne de la source qui portait un « abgerechnet » sans
      //    « gemeldet » comptait pourvue a la source et s ouvre a la cible
      //    sans qu aucune porte l ait refusee. On le DIT dans `lu`.
      if (neuOffen <= 0 && abgewiesene.length) {
        fehler.push(`le toast ecarte ${abgewiesene.length} homme(s) (« ${abgewiesene[0]} ») mais la semaine copiee n ouvre aucun poste de plus que la source : le poste ecarte n a pas ete laisse ouvert`);
      }
      if (neuOffen > 0 && !abgewiesene.length) {
        lu.poste_neu_offen_ohne_toast = `${neuOffen} poste(s) de plus sont ouverts sur la semaine copiee sans qu aucun ⛔ soit nomme. Ce n est pas juge : la copie vide « abgerechnet » sur toutes les lignes (App.jsx:1595), et une ligne de la source qui ne portait QUE ce champ comptait pourvue la-bas et s ouvre ici.`;
      }
    }
    if (gleicheTage(kop.ziel.tage, kop.quelle.tage)) fehler.push("la semaine affichee apres la copie est encore la source");
    if (!/kopiert|copi|copied/i.test(kop.alleTexte)) fehler.push(`aucun toast de copie relu (lu : « ${kop.alleTexte.slice(0, 140) || "aucun"} »)`);
    if (kop.ziel.karten !== kop.quelle.karten) {
      fehler.push(`la semaine copiee porte ${kop.ziel.karten} carte(s) au lieu des ${kop.quelle.karten} de la source`);
    }
    if (fehlende.length) fehler.push(`${fehlende.length} Kasten de la source manquent a la cible : ${fehlende.slice(0, 4).join(" ; ")}`);
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S29 · Wochenplan › Kasten — Material pose et colonne « mit Auto »
  //
  //  DEUX ECRITURES, DEUX BRANCHES : la case « mit Auto » passe par
  //  `mutAuto` (App.jsx:4670), la ligne de Material par `mutMat`
  //  (App.jsx:4721), qui refuse en NOMMANT le mois s il est clos. On joue
  //  les deux sur la semaine de travail — en octobre, donc hors du mois que
  //  le Drehbuch ferme le 04.10.
  //
  //  LE VERDICT SE PREND APRES UN RECHARGEMENT : relire un champ qu on
  //  vient de remplir ne prouve que React. La case doit revenir cochee du
  //  serveur, la position de Material doit revenir dans sa table, et la
  //  CARTE de la mosaique doit porter le 🚗 (`.wm-car`) sur la ligne de
  //  l homme — c est ce 🚗 que le profil Kraftstoff lira dans SA colonne.
  //
  //  17.09.2026 — LE VERDICT PORTE SUR LE CHANGEMENT, PLUS SUR L ETAT.
  //  Deux fois, cette ancre pouvait rendre PASS SANS AVOIR RIEN ECRIT.
  //   · « mit Auto » : le repli `vorher.find(z => norm(z.gemeldet))` pouvait
  //     rendre une ligne DEJA cochee — `copyWeek` recopie `pd.auto` tel quel
  //     (App.jsx:1594) — et l ancre « relisait » apres rechargement une case
  //     qui etait vraie avant le geste. Desormais, quand aucune ligne nommee
  //     n est a `false`, on DECOCHE puis on RECOCHE : deux ecritures, dont la
  //     premiere est relue dans le DOM avant la seconde. Le Kasten est celui
  //     que ce lot a pose lui-meme (« BE-EL2 Probekasten … », voir
  //     `arbeitsKasten`), et lui seul : ces deux ecritures ne touchent que ce
  //     que la recette a fabrique, jamais une carte de la campagne. SI LA
  //     SECONDE ECHOUE, la ligne reste decochee et l ancre le DIT dans son
  //     motif — elle ne promet pas une remise en place qu elle ne peut pas
  //     garantir.
  //   · le Material : la position portait le nom d un article DU MONDE, que
  //     la copie de semaine recopie avec le bloc (`JSON.parse(JSON.stringify
  //     (src.blocks))`). Si la source la portait deja, aucun « + Material »
  //     n etait clique, aucun champ rempli, et la relecture apres
  //     rechargement trouvait la ligne : PASS sur zero ecriture. Le nom pose
  //     n appartient donc plus qu a CETTE execution
  //     (`VT2609 BE · Probe <horodatage>`) : le retrouver deja present est
  //     impossible autrement que par un rejeu, et ce cas-la se DIT au lieu de
  //     se taire.
  //
  //  ET L ABSENCE DE MESURE N EST PLUS UNE MESURE REUSSIE. Le 🚗 de la carte
  //  est annonce comme la preuve du cote Kraftstoff : quand la ligne de
  //  l homme est introuvable sur la carte, l ancre echoue au lieu de passer
  //  en silence.
  // ----------------------------------------------------------
  "einsatzleiter-plan-material-auto": async (page, o, g) => {
    await toastsHorchen(page);
    // Le Kasten du lot, sur la semaine du geste : retrouve par son nom,
    // pose s il manque, avec au moins un homme. Rien du monde n est ecrit.
    const gesucht = await arbeitsKasten(page, o, g);
    if (!gesucht.ok) return { statut: "BLOCKED", lu: { woche: gesucht.woche || null, kasten: gesucht.schritte || null }, grund: gesucht.grund };
    const w = ZUSTAND.woche;

    const auf = await kastenOeffnen(page, o, gesucht);
    if (!auf.ok) return { statut: "BLOCKED", lu: { woche: w, kasten: gesucht }, grund: auf.grund };
    const ab = auf.abschnitt;

    const vorher = await teamZeilen(page, ab);
    if (!vorher || !vorher.length) {
      await kastenSchliessen(page);
      return { statut: "BLOCKED", lu: { woche: w, kasten: gesucht }, grund: "le Kasten ouvert ne porte aucune ligne d equipe sur ce jour" };
    }
    const zielFrei = vorher.find((z) => norm(z.gemeldet) && z.auto === false);
    const ziel = zielFrei || vorher.find((z) => norm(z.gemeldet));
    if (!ziel) {
      await kastenSchliessen(page);
      return { statut: "BLOCKED", lu: { woche: w, kasten: gesucht, zeilen: vorher }, grund: "aucune ligne du jour ne porte de nom : « mit Auto » n a personne a qui s appliquer" };
    }
    const schonAuto = ziel.auto === true;

    // 1) LA CASE « mit Auto » — ET UNE ECRITURE QUI SE VOIT.
    //    Un seul clic quand la ligne est a `false` ; deux quand elle est deja
    //    cochee, le premier servant de temoin (on relit `false` dans le DOM
    //    avant de recocher). Sans ce temoin, le `true` relu apres
    //    rechargement ne prouverait rien : il etait la avant le geste.
    const autoSchritte = { wie: zielFrei ? "un clic (la ligne etait a false)" : "deux clics (decocher, relire, recocher)" };
    if (zielFrei) {
      autoSchritte.setzen = await autoSetzen(page, ab, ziel.i, true);
      if (!autoSchritte.setzen.ok) {
        await kastenSchliessen(page);
        return { statut: "BLOCKED", lu: { woche: w, kasten: gesucht, zeile: ziel, mit_auto: autoSchritte }, grund: `« mit Auto » : ${autoSchritte.setzen.grund}` };
      }
      await o.attendre(SCHREIBEN_MS);
    } else {
      autoSchritte.aus = await autoSetzen(page, ab, ziel.i, false);
      if (!autoSchritte.aus.ok) {
        await kastenSchliessen(page);
        return { statut: "BLOCKED", lu: { woche: w, kasten: gesucht, zeile: ziel, mit_auto: autoSchritte }, grund: `« mit Auto » (decochage temoin) : ${autoSchritte.aus.grund}` };
      }
      await o.attendre(SCHREIBEN_MS);
      const zwischen = (await teamZeilen(page, ab) || [])[ziel.i] || null;
      autoSchritte.zwischen = zwischen ? zwischen.auto : null;
      if (!zwischen || zwischen.auto !== false) {
        await kastenSchliessen(page);
        return { statut: "FAIL", lu: { woche: w, kasten: gesucht, zeile: ziel, mit_auto: autoSchritte },
          grund: `le decochage temoin de « mit Auto » sur « ${ziel.gemeldet} » n a pas pris : la case relue rend ${JSON.stringify(zwischen ? zwischen.auto : null)} au lieu de false. Aucune ecriture ne serait mesurable sur cette ligne.` };
      }
      autoSchritte.an = await autoSetzen(page, ab, ziel.i, true);
      if (!autoSchritte.an.ok) {
        await kastenSchliessen(page);
        return { statut: "FAIL", lu: { woche: w, kasten: gesucht, zeile: ziel, mit_auto: autoSchritte },
          grund: `« mit Auto » a ete decoche sur « ${ziel.gemeldet} » (Kasten « ${gesucht.titel} », jour n° ${gesucht.d} de la semaine ${JSON.stringify(w.tage)}, creee par ce lot) et N A PAS PU ETRE RECOCHE : ${autoSchritte.an.grund}. La ligne reste decochee.` };
      }
      await o.attendre(SCHREIBEN_MS);
    }

    // 2) LA LIGNE DE MATERIAL — sous un nom qui n appartient qu a ce lauf.
    const matVorher = await matZeilen(page, ab) || [];
    const artikel = {
      name: `VT2609 BE · Probe ${ZUSTAND.marke}`,
      einheit: ((DATENSATZ.material || {}).artikel || [])[0]?.einheit || "Satz",
    };
    const schonMat = matVorher.find((m) => norm(m.name) === norm(artikel.name));
    let matSchritte = { schon_da: !!schonMat, marke: ZUSTAND.marke };
    if (!schonMat) {
      const neu = await matAnlegen(page, ab);
      matSchritte.angelegt = neu;
      if (!neu.ok) {
        const toasts = await toastsAbwarten(page, 5);
        await kastenSchliessen(page);
        return { statut: "BLOCKED", lu: { woche: w, kasten: gesucht, material: matVorher, toasts }, grund: `Material : ${neu.grund}` };
      }
      await o.attendre(900);
      const nachAdd = await matZeilen(page, ab) || [];
      const mi = nachAdd.length - 1;
      if (mi < 0) {
        const toasts = await toastsAbwarten(page, 6);
        await kastenSchliessen(page);
        // 24.09.2026 : le refus se reconnait a sa CLASSE (`data-typ="err"`) et
        // a l ANNEE que `monthLabel` met dans toutes les langues
        // (`${monthLabel(m)} — …`, App.jsx:4749 ; lib/dates.js:196), plus a
        // un mot allemand qui passe par tt() : sous un compte turc ou
        // polonais, le motif disait « aucune position n est apparue » la ou
        // l app avait nomme le mois clos.
        const jahr = String((w && w.montag) || "").slice(0, 4);
        const monat = toasts.find((t) => t.typ === "err" && jahr && String(t.text || "").includes(jahr))
          || toasts.find((t) => /Monat abgeschlossen|abgeschlossen: keine/i.test(t.text || ""));
        return {
          statut: "BLOCKED",
          lu: { woche: w, kasten: gesucht, toasts },
          grund: monat
            ? `le mois du jour vise est clos, l app le nomme : « ${monat.text} » (matSperrt, App.jsx:4746-4750)`
            : "« + Material » a ete clique mais aucune position n est apparue dans table.k2-mat",
        };
      }
      matSchritte.name = await matSetzen(page, ab, mi, "name", artikel.name);
      matSchritte.menge = await matSetzen(page, ab, mi, "menge", "2");
      matSchritte.einheit = await matSetzen(page, ab, mi, "einheit", artikel.einheit || "Satz");
      await o.attendre(SCHREIBEN_MS);
    }

    const toastsNachSchreiben = await toastsHolen(page);

    // 3) LE RECHARGEMENT : les deux faits reviennent-ils du serveur ?
    await kastenSchliessen(page);
    await o.attendre(600);
    const inFlight = await schreibungenAbwarten(page, 240);
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(3500);
    await toastsHorchen(page);
    const w2 = await arbeitsWoche(page, o, g);
    if (!w2.ok) {
      return { statut: "FAIL", lu: { woche: w, in_flight: inFlight, toasts: toastsNachSchreiben }, grund: `apres rechargement, la semaine de travail n est plus relisible : ${w2.grund}` };
    }
    const auf2 = await kastenOeffnen(page, o, gesucht);
    if (!auf2.ok) {
      return { statut: "FAIL", lu: { woche: w2, in_flight: inFlight }, grund: `apres rechargement : ${auf2.grund}` };
    }
    const nachZeilen = await teamZeilen(page, auf2.abschnitt) || [];
    const nachMat = await matZeilen(page, auf2.abschnitt) || [];
    const nachZeile = nachZeilen.find((z) => norm(z.gemeldet) === norm(ziel.gemeldet)) || null;
    await kastenSchliessen(page);
    await o.attendre(500);
    // LA CARTE SE RETROUVE PAR SON TITRE ET SES HEURES, jamais par l index
    // qu elle avait avant le rechargement : un filtre, un tri ou un Kasten de
    // plus le deplacent, et la mesure du 🚗 tomberait dans le vide.
    const spalteNach = await kartenLesen(page, gesucht.d);
    const karteNach = (spalteNach.karten || [])
      .find((c) => norm(c.titel) === norm(gesucht.titel) && norm(c.uhrzeit) === norm(gesucht.uhrzeit)) || null;
    const crew = karteNach ? await karteCrew(page, gesucht.d, karteNach.i) : null;
    const aufDerKarte = crew && crew.crew
      ? (crew.crew.find((c) => norm(c.nm) === norm(ziel.gemeldet)) || null) : null;

    const lu = {
      woche: { tage: w2.tage, kw: w2.kw },
      kasten: { tag_index: gesucht.d, titel: gesucht.titel, uhrzeit: gesucht.uhrzeit },
      mit_auto: {
        mann: ziel.gemeldet, vorher: ziel.auto, schon_gesetzt: schonAuto,
        schritte: autoSchritte,
        nach_reload: nachZeile ? nachZeile.auto : null,
        karte_gefunden: !!karteNach,
        auf_der_karte: aufDerKarte,
      },
      material: { gewollt: artikel.name, schritte: matSchritte, nach_reload: nachMat },
      toasts: toastsNachSchreiben,
      in_flight: inFlight,
      kraftstoff_seite: "la colonne « mit Auto » se relit chez le profil Kraftstoff (Wochenplan en lecture seule) ; ce lauf ne joue pas ce compte, le fait est prouve ici par le 🚗 de la carte — et son ABSENCE de mesure est desormais une faute, pas un silence",
    };

    const fehler = [];
    if (!nachZeile) fehler.push(`apres rechargement, aucune ligne au nom de « ${ziel.gemeldet} » dans le Kasten`);
    else if (nachZeile.auto !== true) fehler.push(`la case « mit Auto » de « ${ziel.gemeldet} » revient a ${JSON.stringify(nachZeile.auto)} au lieu de true`);
    // L ABSENCE DE MESURE N EST PAS UNE MESURE REUSSIE. `auf_der_karte` a
    // null se lisait comme « pas de contradiction » et l ancre passait sans
    // avoir jamais vu le 🚗 qu elle annonce comme preuve.
    if (!karteNach) {
      fehler.push(`apres rechargement, la carte « ${gesucht.titel} » ${gesucht.uhrzeit} est introuvable dans la colonne n° ${gesucht.d} : le 🚗 n a pas pu etre relu (lu : ${JSON.stringify((spalteNach.karten || []).map((c) => c.titel).slice(0, 6))})`);
    } else if (!aufDerKarte) {
      fehler.push(`la ligne de « ${ziel.gemeldet} » est introuvable sur la carte de la mosaique : le 🚗 (.wm-car) n a pas pu etre relu (equipe lue : ${JSON.stringify((crew && crew.crew || []).map((c) => c.nm).slice(0, 8))})`);
    } else if (aufDerKarte.auto !== true) {
      fehler.push("la carte de la mosaique ne porte pas le 🚗 (.wm-car) sur la ligne de cet homme");
    }
    const matDa = nachMat.some((m) => norm(m.name) === norm(artikel.name));
    if (!matDa) fehler.push(`apres rechargement, la table du Material ne porte pas « ${artikel.name} » (lu : ${JSON.stringify(nachMat.map((m) => m.name))})`);
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    // UN REJEU SE DIT. Le nom pose n appartient qu a cette execution : le
    // retrouver deja present veut dire que rien n a ete ecrit cette fois-ci.
    if (schonMat) {
      return { statut: "FAIL", lu,
        grund: `la position « ${artikel.name} » etait DEJA dans la table du Material avant le geste : aucune ecriture n a ete faite, et le vert qui suivrait ne prouverait rien. Le nom porte pourtant la marque de ce lauf (${ZUSTAND.marke}) — l ancre est-elle rejouee sur le meme Kasten dans la meme session ?` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S29 · Wochenplan › Kasten — bandeau Stellungnahme ouverte
  //
  //  LA FONCTION EST UNE LECTURE, et sa precondition est une affaire
  //  OUVERTE sur le chantier. Le monde joue (datensatz.json) n en porte
  //  aucune : on la pose donc A L ECRAN, par la porte que l Einsatzleitung
  //  a dans son menu (« Notation & Stellungnahme », `notation`, roles.js:191
  //  et App.jsx:2034), puis on revient au Kasten LIRE ce que le plan en dit.
  //
  //  DEUX CHOSES A RELIRE, PAS UNE : le jeton `.wchip.amber` « ✍
  //  Stellungnahme offen (N) » de l en-tete, dont le `title` porte les noms
  //  concernes et la phrase « benannt heißt nicht schuldig », ET le bandeau
  //  `<StellungnahmeBanner>` (`.k2-strip.st-banner`) qui nomme le Betreff et
  //  distingue « Schuldfrage offen » de « Verschulden festgestellt ».
  //
  //  LE NOM SOUS LEQUEL L AFFAIRE SE POSE EST CELUI DU KASTEN, PAS CELUI DE
  //  LA CARTE (17.09.2026). La carte de la mosaique affiche le titre DU JOUR
  //  et retombe sur « — » quand le bloc n en porte aucun :
  //  `clean(b.titles[d])||b.titles.find(Boolean)||"—"` (App.jsx:3814). Le
  //  jeton et le bandeau, eux, se calculent sur le titre DU KASTEN :
  //  `const title=b.titles.find(Boolean)||""` (App.jsx:5827), passe a
  //  `hatOffeneStellungnahme(st,title)` (App.jsx:5848) et a
  //  `<StellungnahmeBanner baustelle={title}/>` (App.jsx:5918), qui comparent
  //  par NOM EXACT (`clean(s.baustelle).toLowerCase() === n`,
  //  notation/logic.js:322-333) et rendent faux d office sur une chaine vide.
  //  Poser l affaire sous le titre de la carte faisait donc diverger les deux
  //  valeurs des qu un bloc portait des titres differents selon le jour, ou
  //  qu il n en portait aucun : la recette relisait bien son affaire dans la
  //  liste des ouvertes, revenait au Kasten, n y trouvait ni jeton ni
  //  bandeau, et rendait FAIL contre une app qui avait raison.
  //  On lit donc `input.k2-name` DANS LE KASTEN OUVERT (`kastenLesen().titel`)
  //  et on emploie CETTE valeur. Un titre vide rend BLOCKED, pas FAIL : la
  //  precondition ne peut pas etre posee, l app n est pas en cause.
  //
  //  RIEN N EST EFFACE. L affaire posee reste ouverte dans le staging : le
  //  rapport la nomme pour que le pupitre la classe s il le veut.
  // ----------------------------------------------------------
  "einsatzleiter-plan-stellungnahme-banner": async (page, o, g) => {
    await toastsHorchen(page);
    // Le Kasten du lot : l affaire se pose sous SON nom, jamais sous celui
    // d un chantier de la campagne.
    const gesucht = await arbeitsKasten(page, o, g);
    if (!gesucht.ok) return { statut: "BLOCKED", lu: { woche: gesucht.woche || null, kasten: gesucht.schritte || null }, grund: gesucht.grund };
    const w = ZUSTAND.woche;

    // 1) l affaire est-elle deja au Kasten ? Et sous QUEL nom le Kasten la
    //    cherchera-t-il ? Les deux se lisent dans le Kasten ouvert.
    const auf0 = await kastenOeffnen(page, o, gesucht);
    if (!auf0.ok) return { statut: "BLOCKED", lu: { woche: w, kasten: gesucht }, grund: auf0.grund };
    const sicht0 = await stellungnahmeSicht(page);
    const kastenName = norm((await kastenLesen(page)).titel || "");
    await kastenSchliessen(page);
    await o.attendre(500);

    const schritte = { vorher: sicht0, karte_titel: gesucht.titel, kasten_titel: kastenName };
    let betreff = null;

    if (!kastenName) {
      return { statut: "BLOCKED", lu: { woche: w, kasten: gesucht, schritte },
        grund: `le Kasten de travail n a pas de nom (input.k2-name est vide ; la carte affiche « ${gesucht.titel} », qui est le repli « — » de la mosaique). Le jeton et le bandeau comparent par nom exact et rendent faux d office sur une chaine vide (notation/logic.js:322-333) : la precondition ne peut pas etre posee sur ce Kasten.` };
    }

    if (!sicht0 || (!sicht0.chip && !sicht0.banner)) {
      // 2) la poser, a l ecran « Notation & Stellungnahme »
      const nav = await zuVue(page, o, "notation", { gruppe: "PLANUNG", label: "Notation & Stellungnahme" });
      schritte.navigation_notation = nav;
      if (!nav.ok) {
        return { statut: "BLOCKED", lu: schritte, grund: `la precondition manque et l ecran qui la pose n est pas atteint : ${nav.grund}` };
      }
      await o.attendre(1500);
      const erfassen = await page.evaluate(() => {
        const b = [...document.querySelectorAll(".sec-h button.btn-ghost")].find((x) => (x.innerText || "").includes("＋"))
          || [...document.querySelectorAll("button.koo-sec-btn")][0];
        if (!b) return { ok: false, grund: "l ecran Notation ne porte pas le bouton « ＋ Erfassen »" };
        b.scrollIntoView({ block: "center", behavior: "instant" });
        b.click();
        return { ok: true, label: (b.innerText || "").replace(/\s+/g, " ").trim() };
      });
      schritte.erfassen_knopf = erfassen;
      if (!erfassen.ok) return { statut: "BLOCKED", lu: schritte, grund: erfassen.grund };
      await o.attendre(900);

      betreff = `VT2609 BE · Vorfall ${kastenName} (Probe)`;
      const form = await page.evaluate(({ baustelle, betreff }) => {
        const f = document.querySelector(".st-formular");
        if (!f) return { ok: false, grund: "le formulaire « Stellungnahme erfassen » (.st-formular) ne s ouvre pas" };
        const setz = (el, v) => {
          // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
          // HTMLInputElement y poserait une propriete "value" que personne ne lit,
          // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
          // avec le motif et le bon outil (_hauswahl.mjs).
          if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
            throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
              + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
              + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
          }
          const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
            : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
          el.focus();
          Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
        };
        const eingaben = [...f.querySelectorAll(".fp-form input.inp")];
        if (eingaben.length < 2) return { ok: false, grund: `le formulaire rend ${eingaben.length} champ(s) texte au lieu de deux (Baustelle, Betreff)` };
        setz(eingaben[0], baustelle);
        setz(eingaben[1], betreff);
        return { ok: true, baustelle, betreff, genannt: null, kandidaten: null };
      }, { baustelle: kastenName, betreff });
      schritte.formular = form;
      if (!form.ok) return { statut: "BLOCKED", lu: schritte, grund: form.grund };
      await o.attendre(600);
      // AUDIT DU 08.10.2026 (lot 1) : la liste des Betroffene est une
      // JosanWahl (StellungnahmeBereich.jsx l.86) dont la valeur reste « »
      // apres le choix : l option AJOUTE une pastille `.st-chips .team-pill`
      // et le bouton revient au libelle d invite. Le premier homme est la
      // ligne de rang 1 (rang 0 = « Mitarbeiter auswählen … ») ; le choix se
      // relit sur la PASTILLE, pas sur le bouton.
      {
        const r = await waehlen(page, null, { innerhalb: ".st-formular .st-verursacher", index: 0 }, 1, { marke: "st-verursacher" });
        const gewollt = r.gewollt || r.text || null;
        await o.attendre(400);
        const pille = gewollt ? await page.evaluate((nm) => {
          const n2 = (s) => String(s || "").replace(/\s+/g, " ").trim();
          return [...document.querySelectorAll(".st-formular .st-chips .team-pill")].some((b) => n2(b.innerText).includes(n2(nm)));
        }, gewollt) : false;
        form.genannt = pille ? gewollt : null;
        form.verursacher_wahl = { ok: r.ok, art: r.art || null, text: gewollt, pille, grund: pille ? null : r.grund };
      }

      await toastsHolen(page);
      const gespeichert = await page.evaluate(() => {
        const b = document.querySelector(".st-formular button.btn-prim");
        if (!b || b.disabled) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" });
        b.click();
        return true;
      });
      schritte.speichern = gespeichert;
      if (!gespeichert) return { statut: "BLOCKED", lu: schritte, grund: "le bouton « Speichern » du formulaire de Stellungnahme est absent ou ferme" };
      await o.attendre(SCHREIBEN_MS);
      schritte.toasts = await toastsAbwarten(page, 12);
      const angelegt = await page.evaluate((betreff) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return [...document.querySelectorAll(".st-liste .kf-item-t")].map((x) => n(x.innerText)).some((t) => t.includes(betreff));
      }, betreff);
      schritte.in_der_liste = angelegt;
      if (!angelegt) {
        return { statut: "BLOCKED", lu: schritte,
          grund: `la Stellungnahme « ${betreff} » ne se relit pas dans la liste des affaires ouvertes : la precondition du bandeau n a pas pu etre posee. Toasts : « ${(schritte.toasts || []).map((t) => t.text).join(" · ").slice(0, 160) || "aucun"} »` };
      }
      await schreibungenAbwarten(page, 60);
    }

    // 3) revenir au Kasten et LIRE le bandeau
    const w2 = await arbeitsWoche(page, o, g);
    if (!w2.ok) return { statut: "BLOCKED", lu: schritte, grund: `retour au plan impossible : ${w2.grund}` };
    const auf = await kastenOeffnen(page, o, gesucht);
    if (!auf.ok) return { statut: "BLOCKED", lu: schritte, grund: auf.grund };
    const sicht = await stellungnahmeSicht(page);
    await kastenSchliessen(page);

    const lu = {
      kasten: { karte_titel: gesucht.titel, kasten_titel: kastenName, uhrzeit: gesucht.uhrzeit, tag_index: gesucht.d },
      baustelle_gesetzt: kastenName,
      chip: sicht ? sicht.chip : null,
      chip_titel: sicht ? sicht.chip_titel : null,
      banner: sicht ? sicht.banner : null,
      banner_betreff: sicht ? sicht.banner_fett : null,
      betreff_gesetzt: betreff,
      schritte,
      nie_beim_mitarbeiter: "decision du 08.08.2026 : la Stellungnahme n est jamais montree au Mitarbeiter ; ce lauf ne la cherche donc pas de son cote",
    };

    if (!sicht || (!sicht.chip && !sicht.banner)) {
      return { statut: "FAIL", lu,
        grund: `le Kasten « ${kastenName} » ne rend ni le jeton « ✍ Stellungnahme offen » (.k2-head .wchip portant « ✍ ») ni le bandeau (.k2-strip.st-banner) alors qu une affaire ouverte porte exactement ce nom de chantier (lu dans input.k2-name, celui-la meme que hatOffeneStellungnahme compare)` };
    }
    const fehler = [];
    if (!sicht.chip) fehler.push("le jeton « ✍ Stellungnahme offen » manque a l en-tete du Kasten (le bandeau, lui, est la)");
    if (!sicht.banner) fehler.push("le bandeau .k2-strip.st-banner manque (le jeton, lui, est la)");
    if (sicht.chip && !/✍/.test(sicht.chip)) fehler.push(`le jeton lu ne porte pas « ✍ » : « ${sicht.chip} »`);
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S29 · Fuhrpark — lire vehicules et Führerscheine en planifiant
  //
  //  UNE LECTURE, et deux faits a relire :
  //   1. le MENU : neuf des onze vues du groupe FUHRPARK, « Versicherung »
  //      (fzversicherung) et « Kfz-Kosten » (fzkosten) absentes — les deux
  //      seuls ecrans du groupe qui portent des euros. On lit les
  //      `data-view`, jamais les libelles : aucune langue ne les traduit.
  //   2. le CONTENU : la Fahrzeugliste rend les immatriculations du monde,
  //      l ecran Führerscheine rend SA TABLE et les noms du monde.
  //  Rien ne s ecrit : FUHRPARK_SCHREIBT (roles.js:685) ne contient pas ce
  //  profil, et c est le fait attendu.
  //
  //  LE MENU N EST PAS LA PAGE (17.09.2026). `zuVue` conclut sur la classe
  //  `.on` de l entree du menu, c est-a-dire sur `view===id` (App.jsx:3072) :
  //  c est l etat du MENU. L ecran Führerscheine n etait prouve QUE par la —
  //  son texte etait lu, ses noms comptes, et aucune de ces deux mesures
  //  n entrait dans le verdict. Un squelette, une erreur ou une page vide
  //  passaient, pendant que la Fahrzeugliste, elle, etait bien contrôlee sur
  //  son contenu : les deux moities du meme fait etaient mesurees a deux
  //  poids. Elles le sont desormais au meme.
  // ----------------------------------------------------------
  "einsatzleiter-plan-fuhrpark-lecture": async (page, o) => {
    const plan = await zumPlan(page, o);
    if (!plan.ok) return { statut: "BLOCKED", lu: { navigation: plan }, grund: `le Wochenplan (d ou elle planifie) n est pas atteint : ${plan.grund}` };
    await o.attendre(700);

    const grp = await gruppenVues(page, "fzliste");
    if (!grp) {
      return { statut: "BLOCKED", lu: { menu: null },
        grund: "aucun groupe du menu lateral ne porte l entree data-view=\"fzliste\" : le groupe FUHRPARK n est pas dans le menu de ce profil (ou le build servi ne pose pas encore data-view)" };
    }

    const navListe = await zuVue(page, o, "fzliste", { gruppe: "FUHRPARK", label: "Fahrzeugliste" });
    if (!navListe.ok) return { statut: "BLOCKED", lu: { menu: grp, navigation: navListe }, grund: `l ecran Fahrzeugliste n est pas atteint : ${navListe.grund}` };
    await o.attendre(1800);
    const textListe = await texte(page);
    const kennzeichen = (DATENSATZ.fahrzeuge || []).map((f) => f.kennzeichen).filter(Boolean);
    const gelesen = kennzeichen.filter((k) => textListe.includes(k));

    const navFs = await zuVue(page, o, "fzfuehrerschein", { gruppe: "FUHRPARK", label: "Führerscheine" });
    let textFs = "";
    let fsAufbau = null;
    if (navFs.ok) {
      await o.attendre(1800);
      textFs = await texte(page);
      // LE MENU N EST PAS LA PAGE. `zuVue` conclut sur la classe `.on` de
      // l entree, c est-a-dire sur `view===id` (App.jsx:3072) : l ecran peut
      // rendre un squelette, une erreur ou rien du tout. On lit donc la
      // STRUCTURE de la Führerschein-Datenbank — sa table et ses lignes
      // (FuhrparkBereich.jsx:852-896) — en plus de son contenu.
      fsAufbau = await page.evaluate(() => {
        const t = [...document.querySelectorAll("table.tbl")][0];
        return { tabelle: !!t, zeilen: t ? t.querySelectorAll("tbody tr").length : 0,
          abschnitte: [...document.querySelectorAll("section.sec")].length };
      });
    }
    const maNamen = (DATENSATZ.mitarbeiter || []).map((m) => m.name);
    const fsNamen = maNamen.filter((n) => textFs.includes(n));

    const lu = {
      menu_fuhrpark: { kopf: grp.kopf, vues: grp.vues, anzahl: grp.vues.length },
      ohne_euro_schirme: {
        fzversicherung: grp.vues.includes("fzversicherung"),
        fzkosten: grp.vues.includes("fzkosten"),
      },
      fahrzeugliste: {
        erreicht: navListe.ok, kennzeichen_der_welt: kennzeichen.length,
        gelesen: gelesen.length, beispiele: gelesen.slice(0, 5),
        seitentext: textListe.slice(0, 400),
      },
      fuehrerscheine: {
        erreicht: navFs.ok, grund: navFs.ok ? "" : navFs.grund,
        aufbau: fsAufbau,
        namen_der_welt: maNamen.length,
        namen_gelesen: fsNamen.length, beispiele: fsNamen.slice(0, 4),
        seitentext: textFs.slice(0, 400),
      },
      schreibrecht: "FUHRPARK_SCHREIBT = master, chefin, fuhrpark (roles.js:685) : ce profil LIT, il n ecrit pas — les commandes d ecriture y sont neutralisees",
    };

    const fehler = [];
    if (grp.vues.length !== 9) fehler.push(`le groupe FUHRPARK rend ${grp.vues.length} entree(s) au lieu de neuf : ${JSON.stringify(grp.vues)}`);
    if (grp.vues.includes("fzversicherung")) fehler.push("« Versicherung » (fzversicherung) est offerte alors que la matrice ne la donne pas a ce profil");
    if (grp.vues.includes("fzkosten")) fehler.push("« Kfz-Kosten » (fzkosten) est offerte alors que la matrice ne la donne pas a ce profil");
    if (!navFs.ok) fehler.push(`l ecran Führerscheine n est pas atteint : ${navFs.grund}`);
    // LES DEUX MOITIES DU MEME FAIT, MESUREES AU MEME POIDS (17.09.2026).
    // La Fahrzeugliste etait contrôlee sur son CONTENU ; l ecran
    // Führerscheine ne l etait que sur la classe `.on` du MENU — son texte
    // etait lu, ses noms comptes, et rien de tout cela n entrait dans le
    // verdict. Un ecran vide passait.
    if (navFs.ok && (!fsAufbau || !fsAufbau.tabelle || !fsAufbau.zeilen)) {
      fehler.push(`l ecran Führerscheine est actif dans le menu mais ne rend aucune ligne de sa table (lu : ${JSON.stringify(fsAufbau)}) : le menu a bascule, la page non`);
    }
    if (navFs.ok && !fsNamen.length) {
      fehler.push(`l ecran Führerscheine ne rend aucun des ${maNamen.length} noms du monde (la Führerschein-Datenbank liste TOUS les Mitarbeiter, FuhrparkBereich.jsx:896)`);
    }
    if (!gelesen.length) fehler.push(`la Fahrzeugliste ne rend aucune des ${kennzeichen.length} immatriculations du monde`);
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S29 · Wochen-Übersicht & Wochenbilanz — lecture, huit blocs sur neuf
  //
  //  LE FAIT QUI TRANCHE : la Wochenbilanz de ce profil rend HUIT sections
  //  numerotees, et le bloc 04 (« AUTO · KRAFTSTOFF », le seul de l ecran
  //  qui porte des euros) n y est PAS. `showSec` (App.jsx:7508) filtre sur
  //  `bilanzAbschnitte(drole)` ; la matrice decide seule (roles.js:600).
  //  On lit les numeros dans `.sec-n` — des chiffres, dans toutes les
  //  langues — jamais les titres.
  //
  //  Et la Wochen-Übersicht : la matrice des KW cliquables (`table.matrix`,
  //  en-tetes `th.kwcol`) avec sa pastille « Übersicht · N MA · M Wochen ».
  // ----------------------------------------------------------
  "einsatzleiter-quartal-bilanz-lecture": async (page, o) => {
    const navQ = await zuVue(page, o, "quartal", { gruppe: "PLANUNG", label: "Wochen-Übersicht" });
    let uebersicht = null;
    if (navQ.ok) {
      await o.attendre(1800);
      uebersicht = await page.evaluate(() => {
        const n = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
        const t = document.querySelector("table.matrix");
        return {
          tabelle: !!t,
          kw_spalten: t ? [...t.querySelectorAll("th.kwcol")].map((x) => n(x)).slice(0, 20) : [],
          zeilen: t ? t.querySelectorAll("tbody tr").length : 0,
          pille: n(document.querySelector(".plan-toolbar .conf-pill")),
          archiv: !!document.querySelector(".plan-toolbar button.btn-ghost.sm"),
        };
      });
    }

    const navB = await zuVue(page, o, "bilanz", { gruppe: "PLANUNG", label: "Wochenbilanz" });
    if (!navB.ok) {
      return { statut: "BLOCKED", lu: { wochen_uebersicht: uebersicht, navigation_quartal: navQ, navigation_bilanz: navB },
        grund: `l ecran Wochenbilanz n est pas atteint : ${navB.grund}` };
    }
    await o.attendre(2000);
    const sektionen = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
      .map((s) => ({
        n: ((s.querySelector(".sec-n") || {}).innerText || "").replace(/\s+/g, " ").trim(),
        t: ((s.querySelector(".sec-t") || {}).innerText || "").replace(/\s+/g, " ").trim(),
      }))
      .filter((x) => /^\d{2}$/.test(x.n)));
    const codes = sektionen.map((s) => s.n);
    const SOLL = ["01", "02", "03", "05", "06", "07", "08", "09"];

    const lu = {
      wochen_uebersicht: uebersicht,
      navigation_quartal: navQ,
      bilanz_abschnitte: sektionen,
      codes,
      soll: SOLL,
      bloc_04_da: codes.includes("04"),
      seitentext: (await texte(page)).slice(0, 400),
    };

    const fehler = [];
    if (!uebersicht || !uebersicht.tabelle) {
      fehler.push(navQ.ok
        ? "l ecran Wochen-Übersicht ne rend aucune matrice (table.matrix) : ni KW cliquables ni lignes"
        : `l ecran Wochen-Übersicht n est pas atteint : ${navQ.grund}`);
    } else if (!uebersicht.kw_spalten.length) {
      fehler.push("la Wochen-Übersicht ne rend aucune colonne KW (th.kwcol)");
    }
    if (!codes.length) fehler.push("la Wochenbilanz ne rend aucune section numerotee (.sec-n)");
    if (codes.includes("04")) fehler.push("le bloc 04 (AUTO · KRAFTSTOFF, le seul en euros) est RENDU alors que la matrice le refuse a ce profil");
    const fehlend = SOLL.filter((c) => !codes.includes(c));
    if (fehlend.length) fehler.push(`la Wochenbilanz ne rend pas les blocs ${fehlend.join(", ")} (lu : ${codes.join(", ") || "aucun"})`);
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S30 · Bestätigungen › Unbestätigt-Board — qui n a pas confirme
  //
  //  UNE LECTURE, et ce que la fiche annonce, ligne par ligne : un homme
  //  par ligne (offen / pendeln / geändert), l anciennete de l envoi, la
  //  deadline, la `stufe` d escalade, et la pastille que
  //  `stundenBisNaechste` commande (elle suit LE TEMPS QUI RESTE avant la
  //  Schicht la plus proche, pas le nombre de rappels).
  //
  //  UN STATUT SE LIT DANS SA PASTILLE. Les jetons d escalade sont des
  //  `.kf-chip` du `.ub-meta` ; le bouton « 💬 Rückmeldung erfassen », lui,
  //  PROPOSE une action et ne dit rien de l etat. On releve les deux
  //  separement, et on note aussi si le refus d ecriture (S38) est affiche
  //  a la place du bouton — ici il ne doit pas l etre.
  // ----------------------------------------------------------
  "einsatzleiter-unbest-board-lecture": async (page, o, g) => {
    // LA PRECONDITION EST LE KASTEN DU LOT, avec au moins un homme encore en
    // attente : c est LUI que le board doit rendre. Le pied de sa carte
    // (« confirmes / pourvus ») dit combien d hommes attendent ; le board
    // doit en rendre au moins autant qui portent un de nos noms.
    const k = await arbeitsKasten(page, o, g, { offen: 1 });
    if (!k.ok) return { statut: "BLOCKED", lu: { woche: k.woche || null, kasten: k.schritte || null }, grund: k.grund };
    const w = ZUSTAND.woche;
    const nav = await zuBestaetigungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { woche: w, navigation: nav }, grund: nav.grund };

    const wart = await boardAbwarten(page, (b) => (b.zeilen || []).some((z) => istBeName(z.name)), { sekunden: 25 });
    const board = wart.board;
    if (!board) return { statut: "BLOCKED", lu: { woche: w }, grund: "le board (.ub) ne se lit pas" };
    const beZeilen = board.zeilen.filter((z) => istBeName(z.name));

    const lu = {
      woche: { tage: w.tage, kw: w.kw, waehler_index: nav.woche },
      kasten: { titel: k.titel, spalte: k.d, namen: k.namen, offen_laut_karte: k.offen, hinzugefuegt: k.hinzugefuegt },
      abschnitte: board.abschnitte,
      zeilen: board.zeilen.slice(0, 12),
      zeilen_anzahl: board.zeilen.length,
      unsere_zeilen: beZeilen.map((z) => z.name),
      fremde_zeilen: fremdeZeilen(board),
      offene_rueckmeldungen: board.rueck.length,
      hinweise: board.hinweise,
      refus_am_schirm: board.refus_am_schirm,
      gewartet_s: wart.gewartet_s,
    };

    // La carte compte des hommes en attente ; un board vide, ou sans un seul
    // des notres, CONTREDIT ce compte : c est un rouge, pas un manque.
    if (!board.zeilen.length) {
      return { statut: "FAIL", lu,
        grund: `le pied de la carte « ${k.titel} » compte ${k.offen} homme(s) non confirme(s) (« ${k.bestaetigt}/${k.benannt} ») et le board de la meme semaine (quantiemes ${JSON.stringify(w.tage)}) ne rend AUCUNE ligne en ${wart.gewartet_s} s : « ${(board.hinweise || [])[0] || "Alle eingeplanten Mitarbeiter haben ihre Woche bestätigt"} »` };
    }
    const fehler = [];
    if (k.offen != null && beZeilen.length < k.offen) {
      fehler.push(`la carte du lot compte ${k.offen} homme(s) en attente et le board n en rend que ${beZeilen.length} parmi les notres (${JSON.stringify(k.namen)} ; lu : ${JSON.stringify(board.zeilen.map((z) => z.name))})`);
    }
    if (board.refus_am_schirm) fehler.push(`le board affiche le refus d ecriture S38 (« ⛔ … ») alors que ce profil detient le domaine bestaetigung : ${JSON.stringify(board.hinweise)}`);
    const ohneStufe = board.zeilen.filter((z) => !z.stufe_text);
    if (ohneStufe.length) fehler.push(`${ohneStufe.length} ligne(s) sans jeton de stufe (.ub-stufe)`);
    const ohneKnopf = board.zeilen.filter((z) => !z.erfassen_da);
    if (ohneKnopf.length) fehler.push(`${ohneKnopf.length} ligne(s) sans bouton « Rückmeldung erfassen »`);
    const gesperrt = board.zeilen.filter((z) => z.erfassen_gesperrt);
    if (gesperrt.length) fehler.push(`${gesperrt.length} bouton(s) « Rückmeldung erfassen » fermes : « ${gesperrt[0].erfassen_titel} »`);
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S30 · Bestätigungen — « ⏰ Alle erinnern »
  //
  //  LE GESTE PASSE PAR UNE QUESTION : `frage()` nomme tous les
  //  destinataires (UnbestaetigtBoard.jsx:176-181). Un clic qui ouvre une
  //  boite ne rend ni erreur ni compte : on CONFIRME, puis on relit.
  //
  //  CE QU ON RELIT, ET POURQUOI C EST LE COMPTE (17.09.2026). La `stufe`
  //  est PLAFONNEE : `stufeFuer = Math.min(3, 1 + rappels)` (rueck.js:34).
  //  Des le troisieme rappel la classe reste `ub-stufe s3` et ne bouge plus.
  //  Le second temoin — la simple presence du mot « erinnert » — ne detectait
  //  que le passage de « aucun rappel » a « au moins un », et ce mot passe
  //  par `tt()` (UnbestaetigtBoard.jsx:339). Sur un board deja relance deux
  //  fois — le cas du rejeu de cette ancre seule sur la meme semaine de
  //  travail, que l en-tete du lot annonce comme permis — un quatrieme
  //  rappel bel et bien enregistre ne changeait ni la classe ni le mot, et
  //  l ancre rendait FAIL « aucune ligne ne voit sa stufe monter ».
  //  ON LIT DONC LE NOMBRE : le jeton rend « Stufe 3 · 4× erinnert »
  //  (UnbestaetigtBoard.jsx:338-340) et le `4` vient de
  //  `z.erinnerungen.length`, qui ne plafonne pas. Le « × » est litteral dans
  //  le gabarit : aucune langue ne le traduit. La classe reste un temoin
  //  valable pour les stufes 1 et 2, et l un OU l autre suffit.
  //
  //  LE TOAST NE JUGE PLUS. « Erinnerung gesendet » passe par `tt()`
  //  (UnbestaetigtBoard.jsx:190) : sous un compte rendu en turc, en polonais
  //  ou en roumain, le motif ecrit en dur rendait un rouge faux. Il est
  //  releve dans `lu`, il ne pese plus dans le verdict.
  //
  //  LES ONGLETS wa.me. Pour chaque homme JOIGNABLE, l app ouvre un lien
  //  wa.me pre-rempli dans un onglet (UnbestaetigtBoard.jsx:192-193). On
  //  remplace `window.open` par un compteur AVANT le clic : on mesure alors
  //  exactement ce que la fonction demande d ouvrir, sans laisser quinze
  //  onglets derriere nous. Le monde VT2609 ne pose aucun telephone sur ses
  //  quinze Mitarbeiter : la mesure attendue est zero, et c est un fait, pas
  //  un contournement.
  // ----------------------------------------------------------
  "einsatzleiter-unbest-erinnern": async (page, o, g) => {
    // Les gens a relancer sont les hommes du Kasten du lot, encore en
    // attente. Le bouton est UN SEUL pour tout le board : s il y a sur cette
    // semaine des hommes de la campagne en attente, le clic les relancerait
    // aussi (cran d escalade, Mitteilung) — un objet de la campagne touche
    // (regle du 13.09). On ne clique alors pas, et on nomme qui bloque.
    //
    // 24.09.2026 — SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen, staging,
    // photo A relue) : le geste se joue POUR DE VRAI sur le board tel qu il
    // est, campagne comprise. Le cran d escalade (`state:conf2`, rueck.js
    // `erinnern`), les App-Mitteilungen (`state:notifv2`) et la ligne de
    // Verlauf (`state:eventlog`) sont dans BACKUP_KEYS : la restauration de la
    // photo A les rend. Aucun Kasten n est pose pour cela : le board de la
    // semaine suffit s il porte au moins une ligne. Ce que la restauration ne
    // rend PAS : les onglets wa.me (aucun, window.open est enregistre et
    // neutralise) et une notification push deja partie vers un appareil.
    const fenster = fensterPruefen(page);
    if (fenster.armiert && !fenster.ok) return { statut: "BLOCKED", lu: { schluss: true }, grund: `einsatzleiter-unbest-erinnern (sequence finale) : ${fenster.grund}` };
    const imFenster = fenster.ok;
    let k = { titel: null, namen: [], offen: null };
    if (!imFenster) {
      k = await arbeitsKasten(page, o, g, { offen: 1 });
      if (!k.ok) return { statut: "BLOCKED", lu: { woche: k.woche || null, kasten: k.schritte || null }, grund: k.grund };
    } else {
      const aw = await arbeitsWoche(page, o, g);
      if (!aw.ok) return { statut: "BLOCKED", lu: { schluss: true }, grund: `sequence finale : ${aw.grund}` };
    }
    const w = ZUSTAND.woche;
    const nav = await zuBestaetigungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { woche: w, navigation: nav }, grund: nav.grund };
    await toastsHorchen(page);

    const wart = await boardAbwarten(page, (b) => (imFenster ? (b.zeilen || []).length > 0 : (b.zeilen || []).some((z) => istBeName(z.name))), { sekunden: 25 });
    const vorher = wart.board;
    if (imFenster && (!vorher || !(vorher.zeilen || []).length)) {
      return { statut: "BLOCKED", lu: { woche: w, board: vorher, schluss: true },
        grund: `sequence finale : le board de la semaine affichee ne porte aucune ligne en attente en ${wart.gewartet_s} s : « ⏰ Alle erinnern » n apparait que s il reste des gens a relancer (zuErinnern.length > 0, UnbestaetigtBoard.jsx:296)` };
    }
    if (!imFenster && (!vorher || !vorher.zeilen.some((z) => istBeName(z.name)))) {
      return { statut: "BLOCKED", lu: { woche: w, kasten: { titel: k.titel, namen: k.namen, offen: k.offen }, board: vorher },
        grund: `aucun homme du Kasten du lot (${JSON.stringify(k.namen)}) n est en attente sur le board de la semaine affichee en ${wart.gewartet_s} s, alors que sa carte en compte ${k.offen} : le bouton « ⏰ Alle erinnern » n apparait que s il reste des gens a relancer (zuErinnern.length > 0, UnbestaetigtBoard.jsx:296)` };
    }
    const fremde = imFenster ? [] : fremdeZeilen(vorher);
    if (fremde.length) {
      return { statut: "BLOCKED", lu: { woche: w, kasten: { titel: k.titel, namen: k.namen }, unsere: vorher.zeilen.filter((z) => istBeName(z.name)).map((z) => z.name), fremde },
        grund: `« ⏰ Alle erinnern » relance TOUT le board d un seul clic (alleErinnern, UnbestaetigtBoard.jsx:167-198) ; sur cette semaine ${fremde.length} homme(s) qui ne sont pas du lot attendent encore (${JSON.stringify(fremde.slice(0, 6))}) et recevraient un cran d escalade et une Mitteilung. Regle du 13.09 : on ne touche pas un objet de la campagne ; le geste n est pas joue.` };
    }
    // 24.09.2026 — UN HOMME DU LOT PEUT ETRE AUSSI UN HOMME DE LA CAMPAGNE.
    // La relance vaut pour l HOMME ENTIER : le message liste toutes ses
    // Schichten ouvertes de la semaine (`erinnerText`, UnbestaetigtBoard.jsx:
    // 164-168) et `rueckRepository.erinnern(week.tag, noms)` monte SON cran
    // (l.224). Tour 4 : M01, pose sur notre Kasten, attendait aussi une
    // Schicht de la campagne (« 2 offen ») ; M02, ajoute ensuite, de meme.
    // Au tour suivant tous deux sont « des notres » par le nom, et la garde
    // ci-dessus ne voyait plus personne d etranger. On lit donc, sur le plan,
    // qui attend encore sur une carte QUI N EST PAS la notre (`fremdOffen`,
    // lu par `arbeitsKasten`) — et on ne relance pas si l un d eux est sur le
    // board. Illisible : on ne relance pas non plus.
    const gemischt = imFenster ? [] : (vorher.zeilen || []).filter((z) => istBeName(z.name) && istFremdOffen(z.name)).map((z) => z.name);
    if (!imFenster && (ZUSTAND.fremdOffen === null || gemischt.length)) {
      return { statut: "BLOCKED", lu: { woche: w, kasten: { titel: k.titel, namen: k.namen }, unsere: vorher.zeilen.filter((z) => istBeName(z.name)).map((z) => z.name), gemischt, fremd_offen: ZUSTAND.fremdOffen ? [...ZUSTAND.fremdOffen] : null },
        grund: ZUSTAND.fremdOffen === null
          ? "« ⏰ Alle erinnern » relance l homme entier ; l etat de confirmation des cartes de la campagne de cette semaine ne se lit pas sur le plan (aucun nom vert bst-nm-gruen en 15 s : les confirmations ne sont pas chargees, tout y est encore rouge) : on ne peut pas prouver qu aucun homme du lot n attend aussi une Schicht de la campagne, le geste n est pas joue"
          : `« ⏰ Alle erinnern » relance l homme entier (erinnerText et rueckRepository.erinnern, UnbestaetigtBoard.jsx:164-168, 224) ; ${JSON.stringify(gemischt)} sont sur le Kasten du lot MAIS attendent aussi une Schicht de la campagne sur cette semaine (nom en rouge ou orange sur une autre carte du plan) : la relance porterait sur cette Schicht-la et monterait leur cran. Regle du 13.09 : le geste n est pas joue.` };
    }

    // Le compteur d onglets wa.me, pose AVANT le clic.
    await page.evaluate(() => {
      window.__beWaLinks = [];
      if (!window.__beOpenOriginal) {
        window.__beOpenOriginal = window.open;
        window.open = function (u) { window.__beWaLinks.push(String(u || "")); return null; };
      }
    });

    const geklickt = await page.evaluate(() => {
      const b = document.querySelector(".ub .sec-h .sec-act button.btn-dark");
      if (!b) return { ok: false, grund: "le bouton « ⏰ Alle erinnern » n est pas offert (personne a relancer, ou domaine bestaetigung refuse)" };
      if (b.disabled) return { ok: false, grund: "le bouton « ⏰ Alle erinnern » est ferme (disabled)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, label: (b.innerText || "").replace(/\s+/g, " ").trim(),
        rechteck: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    });
    if (!geklickt.ok) {
      await page.evaluate(() => { if (window.__beOpenOriginal) { window.open = window.__beOpenOriginal; window.__beOpenOriginal = null; } });
      return { statut: "BLOCKED", lu: { woche: w, board_vorher: vorher.zeilen.slice(0, 8) }, grund: geklickt.grund };
    }

    const box = await frageAbwarten(page, 12);
    if (!box) {
      await page.evaluate(() => { if (window.__beOpenOriginal) { window.open = window.__beOpenOriginal; window.__beOpenOriginal = null; } });
      return { statut: "FAIL", lu: { woche: w, knopf: geklickt },
        grund: "le clic sur « ⏰ Alle erinnern » n ouvre aucune boite frage() : la fonction promet une question qui NOMME les destinataires" };
    }
    // La boite de « Alle erinnern » peut porter un motif obligatoire depuis
    // le 23.09 : on le remplit avec la marque du lot avant de valider.
    const antwort = await frageAbschliessen(page, o, box, grundMarke("unbest-erinnern", g));
    const bestaetigt = antwort.bestaetigt;
    const zu = antwort.geschlossen;
    await o.attendre(SCHREIBEN_MS);
    const toasts = await toastsAbwarten(page, 20);
    const waLinks = await page.evaluate(() => {
      const l = (window.__beWaLinks || []).slice(0, 6);
      const n = (window.__beWaLinks || []).length;
      if (window.__beOpenOriginal) { window.open = window.__beOpenOriginal; window.__beOpenOriginal = null; }
      return { anzahl: n, beispiele: l };
    });

    // LE COMPTE DE RAPPELS D UNE LIGNE : « Stufe 3 · 4× erinnert » → 4. Le
    // « × » est litteral dans le gabarit (UnbestaetigtBoard.jsx:339), le mot
    // qui le suit est traduit — on ne lit donc que le chiffre. Une ligne sans
    // rappel ne porte pas la mention du tout : c est zero, pas « inconnu ».
    const erinnerZahl = (txt) => { const m = /(\d+)\s*×/.exec(String(txt || "")); return m ? +m[1] : 0; };
    const stufeVon = (b, name) => { const z = (b.zeilen || []).find((x) => x.name === name); return z ? z.stufe_klasse : null; };
    const zahlVon = (b, name) => { const z = (b.zeilen || []).find((x) => x.name === name); return z ? erinnerZahl(z.stufe_text) : null; };
    const gestiegen = (b) => (vorher.zeilen || []).some((z) => {
      const neu = (b.zeilen || []).find((x) => x.name === z.name);
      if (!neu) return false;
      // Le COMPTE d abord : il ne plafonne pas. La classe ensuite, qui reste
      // un temoin valable tant que la stufe n a pas atteint son plafond de 3.
      return erinnerZahl(neu.stufe_text) > erinnerZahl(z.stufe_text) || neu.stufe_klasse !== z.stufe_klasse;
    });
    const nach = await boardAbwarten(page, gestiegen, { sekunden: 30 });
    const nachher = nach.board;

    const lu = {
      woche: { tage: w.tage, kw: w.kw },
      kasten: { titel: k.titel, namen: k.namen },
      sequence_finale: imFenster
        ? { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h,
          restauration: "crans d escalade (state:conf2), Mitteilungen (state:notifv2) et Verlauf (state:eventlog) de TOUT le board reviennent a la photo A" }
        : null,
      knopf: geklickt,
      frage: box,
      frage_gefuellt: antwort.gefuellt,
      motif_ecrit: antwort.motif_ecrit,
      bestaetigt,
      frage_geschlossen: zu,
      toasts,
      wa_links: waLinks,
      vorher: vorher.zeilen.map((z) => ({ name: z.name, stufe: z.stufe_text, klasse: z.stufe_klasse, erinnert: erinnerZahl(z.stufe_text) })),
      nachher: nachher ? nachher.zeilen.map((z) => ({ name: z.name, stufe: z.stufe_text, klasse: z.stufe_klasse, erinnert: erinnerZahl(z.stufe_text) })) : null,
      gewartet_s: nach.gewartet_s,
      stichprobe: vorher.zeilen.length ? {
        name: vorher.zeilen[0].name,
        vorher: vorher.zeilen[0].stufe_klasse,
        vorher_erinnert: erinnerZahl(vorher.zeilen[0].stufe_text),
        nachher: nachher ? stufeVon(nachher, vorher.zeilen[0].name) : null,
        nachher_erinnert: nachher ? zahlVon(nachher, vorher.zeilen[0].name) : null,
      } : null,
      toast_nicht_beweiskraeftig: "« Erinnerung gesendet » passe par tt() (UnbestaetigtBoard.jsx:190) : le toast est releve ici, il ne pese pas dans le verdict. La preuve est la montee du COMPTE de rappels, qui ne plafonne pas.",
      andere_seite: "chaque homme recoit une App-Mitteilung dans SA langue (ttFor) ; ce lauf ne joue pas les comptes Mitarbeiter, le fait est prouve ici par la montee du compte de rappels",
    };

    const fehler = [];
    fehler.push(...antwort.fehler);
    if (!nach.ok) {
      fehler.push(`apres la confirmation, aucune ligne du board ne voit son compte de rappels monter (« N× erinnert ») ni sa classe de stufe changer, en ${nach.gewartet_s} s : la relance n est pas enregistree`);
    }
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S30 · Bestätigungen — saisir une reponse au nom du Mitarbeiter
  //
  //  RIEN N EST APPLIQUE AU PLAN a ce stade : c est tout le sens de la file
  //  de validation (befehle.js, `auswirkungen: OHNE`). Le fait a relire
  //  n est donc PAS un statut vert dans le plan, mais une entree neuve dans
  //  la section « WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG EINSATZLEITUNG »
  //  (`.ub-rk`), au nom de l homme, avec sa pastille, son canal et son
  //  « erfasst von ».
  //
  //  ET LE TOAST NE JUGE PAS. « Rückmeldung erfasst — wartet auf Validierung
  //  durch die Einsatzleitung » passe par `tt()` (UnbestaetigtBoard.jsx:212) :
  //  il est releve dans `lu`. Le verdict tient a l entree neuve dans `.ub-rk`,
  //  a sa pastille verte et au motif qui s y relit.
  //
  //  LE CANAL EST UNE VALEUR, PAS UN MOT : on choisit l option `telefon`
  //  par sa `value` (BESTAETIGUNG_QUELLEN, versionierung.js:183), et on
  //  ecrit un motif meme s il n est pas exige — la Schicht visee est a
  //  venir, donc le Mitarbeiter pourrait encore repondre lui-meme.
  //
  //  LA REPONSE PORTE SUR LA SCHICHT DU KASTEN DU LOT, PAS SUR LA SEMAINE
  //  (17.09.2026). L homme est un homme du monde : sur cette semaine il peut
  //  porter des Schichten de la campagne, deja confirmees. « Ganze Woche »
  //  les couvre toutes (`gedeckteEinsaetze`, rueck.js:152) et la validation
  //  les reecrirait. On coche le « ✓ » de la seule Schicht qui est a nous —
  //  c est la meme fonction (« Schicht par Schicht », fiche S30) et le meme
  //  fait relu : l entree de la file, sa pastille, son motif.
  //  Le lot demande DEUX hommes en attente sur son Kasten : celui-ci pour
  //  la validation, l autre pour le Verwerfen qui suit.
  // ----------------------------------------------------------
  "einsatzleiter-unbest-rueckmeldung-erfassen": async (page, o, g) => {
    const k = await arbeitsKasten(page, o, g, { offen: 2 });
    if (!k.ok) return { statut: "BLOCKED", lu: { woche: k.woche || null, kasten: k.schritte || null }, grund: k.grund };
    const w = ZUSTAND.woche;
    const nav = await zuBestaetigungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { woche: w, navigation: nav }, grund: nav.grund };
    await toastsHorchen(page);

    const wart = await boardAbwarten(page, (b) => (b.zeilen || []).some((z) => istBeName(z.name)), { sekunden: 25 });
    const vorher = wart.board;
    if (!vorher || !vorher.zeilen.some((z) => istBeName(z.name))) {
      return { statut: "BLOCKED", lu: { woche: w, kasten: { titel: k.titel, namen: k.namen, offen: k.offen }, board: vorher },
        grund: `aucun homme du Kasten du lot (${JSON.stringify(k.namen)}) n est en attente sur le board de la semaine affichee en ${wart.gewartet_s} s, alors que sa carte en compte ${k.offen} : il n y a personne A NOUS pour qui saisir une reponse` };
    }
    const name = naechsterName(vorher);
    if (!name) {
      return { statut: "BLOCKED", lu: { woche: w, kasten: { titel: k.titel, namen: k.namen }, zeilen: vorher.zeilen.map((z) => z.name), fremde: fremdeZeilen(vorher) },
        grund: "aucune ligne du board n offre un bouton « Rückmeldung erfassen » ouvert pour un homme du Kasten du lot non encore employe par ce lauf (les hommes de la campagne en attente, s il y en a, ne sont pas touches : regle du 13.09)" };
    }

    const auf = await erfassenOeffnen(page, name);
    if (!auf.ok) return { statut: "BLOCKED", lu: { woche: w, name }, grund: auf.grund };
    await o.attendre(900);
    const panel = await erfassenPanel(page, name);
    if (!panel) return { statut: "FAIL", lu: { woche: w, name }, grund: "le clic sur « 💬 Rückmeldung erfassen » n ouvre aucun panneau (.ub-erf)" };

    const quelle = await panelFeldSetzen(page, name, "quelle", "telefon");
    if (!quelle.ok) return { statut: "BLOCKED", lu: { woche: w, name, panel }, grund: `le canal « telefon » ne se pose pas dans le panneau : ${quelle.grund}` };
    await o.attendre(400);
    const grundText = `VT2609 BE · telefonisch bestätigt (Probe ${new Date().toISOString().slice(0, 10)})`;
    const grundGesetzt = await panelFeldSetzen(page, name, "grund", grundText);
    await o.attendre(600);
    const panelNach = await erfassenPanel(page, name);

    const klick = await schichtBestaetigen(page, name, k.titel);
    if (!klick.ok) {
      return { statut: "BLOCKED", lu: { woche: w, name, kasten: { titel: k.titel }, panel: panelNach, quelle, grund_gesetzt: grundGesetzt, angeboten: klick.angeboten || null }, grund: klick.grund };
    }
    await o.attendre(SCHREIBEN_MS);
    const toasts = await toastsAbwarten(page, 20);
    const nach = await boardAbwarten(page, (b) => (b.rueck || []).some((r) => r.name === name), { sekunden: 30 });
    const nachher = nach.board;
    const eintrag = nachher ? (nachher.rueck || []).find((r) => r.name === name) : null;

    ZUSTAND.zuValidieren = name;

    const lu = {
      woche: { tage: w.tage, kw: w.kw },
      kasten: { titel: k.titel, schicht: klick.schicht },
      name,
      panel: { quellen: panel.quellen, kopf: panel.kopf, schichten: panel.schichten,
        knoepfe: panel.knoepfe, nach_eingabe: panelNach ? { quelle: panelNach.quelle, grund: panelNach.grund } : null },
      geklickt: klick,
      toasts,
      wartet_auf_validierung: eintrag || null,
      offene_rueckmeldungen_nachher: nachher ? nachher.rueck.length : null,
      zeile_bleibt_offen: nachher ? (nachher.zeilen || []).some((z) => z.name === name) : null,
      gewartet_s: nach.gewartet_s,
      nichts_angewendet: "l erfassen n applique RIEN au plan : la reponse attend la validation (befehle.js, rueckmeldungErfassen)",
      toast_nicht_beweiskraeftig: "« Rückmeldung erfasst — wartet auf Validierung … » passe par tt() (UnbestaetigtBoard.jsx:212) : le toast est releve ici, il ne pese pas dans le verdict. La preuve est l entree neuve dans la file .ub-rk, sa pastille verte et le motif qui s y relit.",
      verlauf_whatsapp_rueckmeldung_erfasst: "la ligne est ecrite par le repository ; l ecran Verlauf n est pas dans le menu de ce profil",
    };

    const fehler = [];
    if (quelle && quelle.ok === false) fehler.push(`le canal n a pas pu etre pose : ${quelle.grund}`);
    if (!eintrag) {
      fehler.push(`apres la saisie, aucune entree au nom de « ${name} » dans la file de validation en ${nach.gewartet_s} s (lu : ${JSON.stringify((nachher && nachher.rueck || []).map((r) => r.name))})`);
    } else {
      if (!/gruen|gr[üu]n/i.test(eintrag.pille_klasse)) fehler.push(`la pastille de l entree n est pas verte (« ${eintrag.pille} », classes « ${eintrag.pille_klasse} ») alors que la reponse saisie est « bestätigt »`);
      if (!eintrag.grund || !eintrag.grund.includes("VT2609 BE")) {
        fehler.push(`le motif saisi ne se relit pas sur l entree de la file (lu : « ${eintrag.grund || "rien"} »)`);
      }
    }
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S31 · Bestätigungen — « ✓ Validieren & übernehmen »
  //
  //  LE GESTE PASSE PAR UNE QUESTION (frage(), sans mot d irreversibilite :
  //  la reponse reste revisable). On confirme, puis on relit TROIS faits :
  //   1. l entree quitte la file de validation ;
  //   2. elle entre dans « Zuletzt entschieden » avec la classe `validiert` ;
  //   3. l homme QUITTE le board des non confirmes — sa semaine compte
  //      desormais comme confirmee dans l app.
  //  Le troisieme est le seul qui prouve que la reponse a ete APPLIQUEE au
  //  plan ; les deux premiers ne prouveraient qu un changement d etat de la
  //  file. Le toast « N Schichten übernommen » passe par `tt()`
  //  (UnbestaetigtBoard.jsx:249) : il est releve dans `lu`, il ne juge pas —
  //  sinon un compte rendu en turc ou en polonais rendrait un rouge faux.
  // ----------------------------------------------------------
  "einsatzleiter-unbest-valider": async (page, o, g) => {
    // Le Kasten du lot d abord : c est lui qui dit QUELS noms sont a nous.
    // Valider une reponse recueillie pour un homme de la campagne ecrirait
    // sur ses Schichten (regle du 13.09) — on ne prend dans la file que les
    // entrees des notres.
    //
    // 24.09.2026 — L ANCRE FABRIQUE SA PRECONDITION, COMME « Verwerfen ».
    // Elle attendait la reponse saisie par « Rückmeldung erfassen » dans le
    // meme tour. Or `--nur-offen` ne rejoue que ce qui n est pas PASS : au
    // tour 5, « erfassen » (PASS au tour 4) ne joue pas, la file est vide, et
    // cette ancre rendait BLOCKED « la precondition est Rückmeldung erfassen »
    // — la promesse de l en-tete (« chaque fonction est NEANMOINS autonome »)
    // ne tenait pas.
    //
    // 24.09.2026 (tour 5, 01:52) — ET ELLE NE VALIDE QUE CE QU ELLE VIENT DE
    // SAISIR. Elle prenait `meine[0]`, la premiere entree des notres dans la
    // file : un des onze doublons que l ancien moyeu y avait laisses (quatre
    // saisies du jeudi par homme et par tour, `hubOffeneSchichten` lisait le
    // panneau comme une liste d attentes). Deux defauts d instrument en un :
    //  · la preuve « l entree de M01 quitte la file » ne pouvait pas tenir —
    //    ses quatre jumelles, meme en-tete, meme motif, y restaient ;
    //  · l entree choisie etait RECUE a 10:05 du tour 5, et la Schicht portait
    //    la decision du tour 4 (10:06) : « 0 Schichten übernommen · 1
    //    übersprungen (neuere Entscheidung gilt) » — la porte avait raison
    //    (voir `uhrNachDemDossier`).
    // L ancre saisit donc SA reponse, marquee d un motif qui n appartient qu a
    // ce geste, sur la place de l homme qui attend VRAIMENT (sa couleur sur le
    // plan, par sa classe, pas le panneau), recue APRES tout le dossier ; elle
    // valide CETTE entree, la voit quitter la file par son motif, et relit
    // l homme vert sur CETTE place.
    const k = await arbeitsKasten(page, o, g, { offen: 1 });
    if (!k.ok) return { statut: "BLOCKED", lu: { woche: k.woche || null, kasten: k.schritte || null }, grund: k.grund };
    const w = ZUSTAND.woche;
    let nav = await zuBestaetigungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { woche: w, navigation: nav }, grund: nav.grund };

    const wart = await boardAbwarten(page, (b) => (b.zeilen || []).some((z) => istBeName(z.name)), { sekunden: 25 });
    const vorher = wart.board;
    if (!vorher) return { statut: "BLOCKED", lu: { woche: w, kasten: { titel: k.titel, namen: k.namen } }, grund: "le board (.ub) ne se lit pas" };
    // L homme : celui que « erfassen » vient de servir s il attend encore sur
    // NOTRE carte, sinon le suivant des notres qui y attend.
    const offenBeiUns = (nm) => !ZUSTAND.beOffen || imSatz(ZUSTAND.beOffen, nm);
    const frei = (nm) => (vorher.zeilen || []).some((z) => norm(z.name) === norm(nm) && z.erfassen_da && !z.erfassen_gesperrt);
    const name = (ZUSTAND.zuValidieren && offenBeiUns(ZUSTAND.zuValidieren) && frei(ZUSTAND.zuValidieren))
      ? ZUSTAND.zuValidieren : naechsterName(vorher);
    if (!name) {
      return { statut: "BLOCKED", lu: { woche: w, kasten: { titel: k.titel, namen: k.namen }, file: (vorher.rueck || []).map((r) => r.name), zeilen: (vorher.zeilen || []).map((z) => z.name), be_offen: ZUSTAND.beOffen ? [...ZUSTAND.beOffen] : null },
        grund: `aucun homme du Kasten du lot (${JSON.stringify(k.namen)}) dont une Schicht du lot attende encore sur le board : la reponse a valider ne peut pas etre saisie sans toucher un homme de la campagne (regle du 13.09)` };
    }
    // Combien de Schichten cet homme attend-il encore ? Une seule (la notre)
    // : il doit QUITTER le board. Plusieurs : les autres ne sont pas a nous,
    // et la preuve de l application devient « son compte d attentes baisse ».
    const zeileVorher = (vorher.zeilen || []).find((z) => z.name === name) || null;
    const nurUnsere = zeileVorher ? zeileVorher.wartend <= 1 : null;

    // LA PLACE QUI ATTEND, lue sur le plan par sa classe (`hubPlaetze`) : une
    // Schicht de NOTRE Kasten, pas le samedi de la Freigabe-Probe (son orange
    // est le « pendeln » du conge accorde, que rien ici ne doit reconfirmer).
    const plaetze = await hubPlaetze(page, o, g, name);
    const platz = plaetze.ok
      ? (plaetze.plaetze.filter((p) => p.titel === k.titel && !p.samstag && p.farbe !== "gruen")
        .sort((a, b) => (a.d === k.d ? -1 : 0) - (b.d === k.d ? -1 : 0))[0] || null)
      : null;
    if (!platz) {
      return { statut: "BLOCKED", lu: { woche: w, kasten: { titel: k.titel }, name, plaetze },
        grund: plaetze.ok
          ? `« ${name} » ne porte, sur « ${k.titel} », aucune place encore rouge ou orange hors du samedi (places lues : ${JSON.stringify(plaetze.plaetze.map((p) => `${p.tag} ${p.farbe}`))}) : il n y a rien a appliquer`
          : `les places de « ${name} » ne se lisent pas sur le plan : ${plaetze.grund}` };
    }
    nav = await zuBestaetigungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { woche: w, name, platz, navigation: nav }, grund: nav.grund };
    await toastsHorchen(page);

    const motiv = `${grundMarke("unbest-valider", g)} · ${Date.now().toString(36)}`;
    const unsere = (b) => ((b && b.rueck) || []).filter((r) => norm(r.name) === norm(name) && String(r.grund || "").includes(motiv));
    const vorbedingung = { name, platz: { tag: platz.tag, d: platz.d, farbe: platz.farbe }, motiv };
    const uhr = await uhrNachDemDossier(page);
    vorbedingung.uhr = { ok: uhr.ok, ziel: uhr.ziel || null, schon: !!uhr.schon };
    if (!uhr.ok) return { statut: "BLOCKED", lu: { woche: w, vorbedingung }, grund: uhr.grund };
    let geste = null;
    try {
      geste = await (async () => {
        const auf = await erfassenOeffnen(page, name);
        vorbedingung.panel = auf;
        if (!auf.ok) return { statut: "BLOCKED", grund: `la reponse a valider n a pas pu etre saisie : ${auf.grund}` };
        const panel = await bis(async () => erfassenPanel(page, name), { sekunden: 30, pas: 400 });
        if (!panel.ok) return { statut: "BLOCKED", grund: `le panneau « Rückmeldung erfassen » de « ${name} » ne s ouvre pas en ${panel.s} s` };
        vorbedingung.quelle = await panelFeldSetzen(page, name, "quelle", "telefon");
        if (!vorbedingung.quelle.ok) return { statut: "BLOCKED", grund: `le canal « telefon » ne se pose pas dans le panneau de « ${name} » : ${vorbedingung.quelle.grund}` };
        await o.attendre(400);
        vorbedingung.grund = await panelFeldSetzen(page, name, "grund", motiv);
        await o.attendre(600);
        const erf = await schichtBestaetigenTag(page, name, platz.tag, k.titel);
        vorbedingung.erfasst = erf;
        if (!erf.ok) return { statut: "BLOCKED", grund: `la reponse a valider n a pas pu etre saisie : ${erf.grund}` };
        const da = await boardAbwarten(page, (b) => unsere(b).length > 0, { sekunden: HUB_SEK });
        if (!da.ok) {
          return { statut: "BLOCKED", board: da.board ? { rueck: da.board.rueck } : null,
            grund: `la reponse saisie pour « ${name} » (motif « ${motiv} ») n arrive pas dans la file de validation en ${da.gewartet_s} s : rien a valider` };
        }
        vorbedingung.eintrag = unsere(da.board)[0];
        const klick = await rueckKnopfMotiv(page, name, motiv, "bst-ok");
        if (!klick.ok) return { statut: "BLOCKED", grund: klick.grund };
        const box = await frageAbwarten(page, 12);
        if (!box) {
          return { statut: "FAIL", geklickt: klick,
            grund: "le clic sur « ✓ Validieren & übernehmen » n ouvre aucune boite frage() : la decision du 04.09 veut la question, meme sans mot d irreversibilite" };
        }
        // Motif obligatoire possible depuis le 23.09 : rempli avec la marque du
        // lot, il rend cette validation reconnaissable dans « Zuletzt entschieden ».
        const antwort = await frageAbschliessen(page, o, box, grundMarke("unbest-valider", g));
        await o.attendre(SCHREIBEN_MS);
        const toasts = await toastsAbwarten(page, 25);
        const nach = await boardAbwarten(page, (b) => !unsere(b).length, { sekunden: HUB_SEK });
        return { box, antwort, toasts, nach };
      })();
    } finally {
      vorbedingung.uhr_zurueck = await uhrZurueck(page, uhr);
    }
    const uhrGrund = vorbedingung.uhr_zurueck.ok ? ""
      : `l horloge de la page n a pas pu etre rendue apres le geste (${vorbedingung.uhr_zurueck.grund}) : les ancres suivantes de ce lot joueraient a la mauvaise heure`;
    if (geste.statut) {
      return { statut: geste.statut, lu: { woche: w, kasten: { titel: k.titel }, vorbedingung, board: geste.board || null, geklickt: geste.geklickt || null },
        grund: uhrGrund ? `${geste.grund} ; ${uhrGrund}` : geste.grund };
    }
    const { box, antwort, toasts, nach } = geste;
    const bestaetigt = antwort.bestaetigt;
    const zu = antwort.geschlossen;
    const nachher = nach.board;
    const historie = nachher ? (nachher.historie || []).filter((h) => h.text.includes(name)) : [];
    const nochImBoard = nachher ? (nachher.zeilen || []).some((z) => z.name === name) : null;
    // 24.09.2026 — LE PANNEAU N EST PAS LA LISTE DES ATTENTES. Il rend
    // `alleVon(name)` = `weekEinsaetze(week).filter(e => (e.wirk.zaehlt ||
    // e.unbestaetigt) && …)` (UnbestaetigtBoard.jsx:144-145, 480-492) : TOUTES
    // les Schichten qui comptent, CONFIRMEES COMPRISES. On mesure donc en
    // CHIFFRES, comme le reste du board : le nombre d attentes de la ligne
    // (`wartend`, puces rot/orange) doit BAISSER ; et sur le plan, le nom de
    // l homme sur la place visee doit passer au vert (`bst-nm-gruen`,
    // App.jsx:3875) — c est l application au plan elle-meme.
    const zeileNach = nochImBoard ? (nachher.zeilen || []).find((z) => z.name === name) || null : null;
    const gesunken = nochImBoard && zeileVorher && zeileNach ? zeileNach.wartend < zeileVorher.wartend : null;
    let planFarbe = null;
    if (bestaetigt) {
      const w2 = await arbeitsWoche(page, o, g);
      if (w2.ok) {
        const fin = Date.now() + HUB_SEK * 1000;
        for (;;) {
          planFarbe = await farbeAufKarte(page, platz.d, k.titel, name);
          if ((planFarbe && planFarbe.farbe === "gruen") || Date.now() > fin) break;
          await o.attendre(800);
        }
      } else {
        planFarbe = { nicht_gelesen: w2.grund };
      }
    }

    const lu = {
      woche: { tage: w.tage, kw: w.kw },
      kasten: { titel: k.titel },
      name,
      vorbedingung,
      wartend_vorher: zeileVorher ? zeileVorher.wartend : null,
      wartend_nachher: zeileNach ? zeileNach.wartend : (nochImBoard === false ? 0 : null),
      plan_farbe: planFarbe,
      nur_unsere_schicht: nurUnsere,
      frage: box,
      frage_gefuellt: antwort.gefuellt,
      motif_ecrit: antwort.motif_ecrit,
      bestaetigt,
      frage_geschlossen: zu,
      toasts,
      file_nachher: nachher ? nachher.rueck.map((r) => r.name) : null,
      historie,
      noch_unbestaetigt: nochImBoard,
      gewartet_s: nach.gewartet_s,
      andere_seite: "le statut de confirmation de l homme passe vert dans le plan, comme s il avait repondu lui-meme ; la preuve prise ici est sa couleur sur la place visee et sa SORTIE (ou le compte qui baisse) au board des non confirmes",
      letzte_entscheidung_gilt: "un Mitarbeiter peut toujours repondre lui-meme apres coup et ecraser cette validation (UnbestaetigtBoard.jsx:502)",
      toast_nicht_beweiskraeftig: "« N Schichten übernommen » passe par tt() (UnbestaetigtBoard.jsx:249) : le toast est releve ici, il ne pese pas dans le verdict. La preuve de l application au plan est la couleur de la place, la SORTIE de l homme du board des non confirmes (ou son compte qui baisse), celle de l entree hors de la file par son motif, et sa classe « validiert » a l historique.",
    };

    const fehler = [];
    fehler.push(...antwort.fehler);
    if (!nach.ok) fehler.push(`l entree de « ${name} » portant le motif « ${motiv} » est encore dans la file de validation apres ${nach.gewartet_s} s`);
    if (!historie.some((h) => /validiert/.test(h.klasse))) {
      fehler.push(`« Zuletzt entschieden » ne porte pas « ${name} » avec la classe « validiert » (lu : ${JSON.stringify((nachher && nachher.historie || []).map((h) => h.klasse))})`);
    }
    if (nochImBoard && nurUnsere !== false) {
      fehler.push(`« ${name} » est encore sur le board des non confirmes alors que la Schicht du lot etait la seule qu il attendait (${zeileVorher ? zeileVorher.wartend : "?"} attente(s) lue(s) dans ses puces) : la reponse validee n a pas ete appliquee`);
    }
    if (nochImBoard && nurUnsere === false) {
      // Il attendait aussi des Schichten qui ne sont pas a nous : il reste,
      // et c est juste. La preuve est alors que son compte d attentes BAISSE.
      if (gesunken !== true) {
        fehler.push(`« ${name} » attendait ${zeileVorher.wartend} Schicht(en) ; apres la validation sa ligne en compte ${zeileNach ? zeileNach.wartend : "?"} (puces rot/orange) : le compte n a pas baisse, la reponse validee n a pas ete appliquee a la Schicht qu elle visait`);
      }
    }
    // Le plan, quand il se lit : le nom sur la place visee doit etre vert. Une
    // carte ou une ligne introuvable se dit dans `lu` ; une couleur lue qui
    // reste rouge ou orange 240 s est une contradiction.
    if (planFarbe && planFarbe.zeile && planFarbe.farbe !== "gruen") {
      fehler.push(`sur le plan, « ${name} » reste « ${planFarbe.farbe || "sans couleur"} » sur la carte « ${k.titel} » (${platz.tag}) ${HUB_SEK} s apres la validation : la Schicht du lot n est pas confirmee dans le plan`);
    }
    if (fehler.length) return { statut: "FAIL", lu, grund: uhrGrund ? `${fehler.join(" ; ")} ; ${uhrGrund}` : fehler.join(" ; ") };
    if (uhrGrund) return { statut: "BLOCKED", lu, grund: `${uhrGrund} ; le geste lui-meme a abouti (PASS non rendu)` };
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S31 · Bestätigungen — « ✕ Verwerfen » (motif obligatoire)
  //
  //  DEUX FAITS QUI SE PROUVENT ENSEMBLE :
  //   1. le motif est OBLIGATOIRE — la boite ouvre un champ (`eingabe:
  //      { pflicht: true }`) et son bouton reste FERME tant qu il est vide.
  //      On le mesure AVANT de remplir : un refus qu on ne verifie pas est
  //      un refus qu on suppose.
  //   2. rien n a change — la reponse quitte la file sans etre appliquee,
  //      elle entre a l historique en « verworfen », et l homme RESTE sur
  //      le board des non confirmes, comme si rien n avait ete saisi.
  //
  //  LA PRECONDITION est une reponse en attente. La fonction precedente a
  //  vide la sienne en la validant : on en saisit donc une pour un AUTRE
  //  homme, par le meme chemin d ecran, avant de la jeter.
  // ----------------------------------------------------------
  "einsatzleiter-unbest-verwerfen": async (page, o, g) => {
    // Un homme du Kasten du lot, encore en attente, dont on saisit puis
    // ecarte la reponse — sur SA Schicht du lot (voir `schichtBestaetigen`).
    // Une reponse deja en file n est prise que si elle est a un des notres.
    const k = await arbeitsKasten(page, o, g, { offen: 1 });
    if (!k.ok) return { statut: "BLOCKED", lu: { woche: k.woche || null, kasten: k.schritte || null }, grund: k.grund };
    const w = ZUSTAND.woche;
    const nav = await zuBestaetigungen(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: { woche: w, navigation: nav }, grund: nav.grund };
    await toastsHorchen(page);

    const schritte = { kasten: { titel: k.titel, namen: k.namen, offen: k.offen } };
    let board = (await boardAbwarten(page, (b) => (b.zeilen || []).some((z) => istBeName(z.name)) || (b.rueck || []).some((r) => istBeName(r.name)), { sekunden: 25 })).board;
    if (!board) return { statut: "BLOCKED", lu: { woche: w, schritte }, grund: "le board (.ub) ne se lit pas" };

    // La precondition : une reponse en attente dans la file, pour un des notres.
    const schonDa = (board.rueck || []).find((r) => istBeName(r.name));
    let name = schonDa ? schonDa.name : null;
    if (!name) {
      const kandidat = naechsterName(board);
      if (!kandidat) {
        return { statut: "BLOCKED", lu: { woche: w, schritte, zeilen: (board.zeilen || []).map((z) => z.name), file: (board.rueck || []).map((r) => r.name), fremde: fremdeZeilen(board) },
          grund: `ni reponse en attente dans la file pour un homme du Kasten du lot (${JSON.stringify(k.namen)}), ni ligne du board ouverte a la saisie pour l un d eux : la precondition (une reponse recueillie) ne peut pas etre fabriquee sans toucher un homme de la campagne (regle du 13.09)` };
      }
      const auf = await erfassenOeffnen(page, kandidat);
      schritte.panel = auf;
      if (!auf.ok) return { statut: "BLOCKED", lu: { woche: w, name: kandidat, schritte }, grund: `la precondition n a pas pu etre posee : ${auf.grund}` };
      await o.attendre(900);
      schritte.quelle = await panelFeldSetzen(page, kandidat, "quelle", "telefon");
      if (!schritte.quelle.ok) return { statut: "BLOCKED", lu: { woche: w, name: kandidat, schritte }, grund: `le canal « telefon » ne se pose pas dans le panneau : ${schritte.quelle.grund}` };
      await o.attendre(400);
      schritte.grund = await panelFeldSetzen(page, kandidat, "grund", "VT2609 BE · Rückmeldung zum Verwerfen (Probe)");
      await o.attendre(600);
      const klick = await schichtBestaetigen(page, kandidat, k.titel);
      schritte.erfasst = klick;
      if (!klick.ok) return { statut: "BLOCKED", lu: { woche: w, name: kandidat, schritte }, grund: `la precondition n a pas pu etre posee : ${klick.grund}` };
      await o.attendre(SCHREIBEN_MS);
      const nachErf = await boardAbwarten(page, (b) => (b.rueck || []).some((r) => r.name === kandidat), { sekunden: 30 });
      if (!nachErf.ok) {
        return { statut: "BLOCKED", lu: { woche: w, name: kandidat, schritte, board: nachErf.board },
          grund: `la reponse saisie pour « ${kandidat} » n arrive pas dans la file de validation en ${nachErf.gewartet_s} s : rien a ecarter` };
      }
      board = nachErf.board;
      name = kandidat;
    }
    const eintragVorher = (board.rueck || []).find((r) => r.name === name) || null;
    const zeileVorher = (board.zeilen || []).find((z) => z.name === name) || null;

    const klick = await rueckKnopf(page, name, "bst-nein");
    if (!klick.ok) return { statut: "BLOCKED", lu: { woche: w, name, schritte, file: board.rueck }, grund: klick.grund };

    const box = await frageAbwarten(page, 12);
    if (!box) {
      return { statut: "FAIL", lu: { woche: w, name, schritte, geklickt: klick },
        grund: "le clic sur « ✕ Verwerfen » n ouvre aucune boite frage() : la regle du 04.09 (A1-20) veut la question ET le motif" };
    }
    // LE MOTIF EST-IL VRAIMENT OBLIGATOIRE ? On le mesure avant de remplir.
    const gesperrtOhneGrund = box.ok_gesperrt === true;
    const ohneGrundVersuch = await frageOk(page);      // doit echouer : le bouton est ferme
    const grundText = grundMarke("unbest-verwerfen", g);
    const antwort = await frageAbschliessen(page, o, box, grundText);
    const eingegeben = antwort.gefuellt.grund_geschrieben !== false && antwort.gefuellt.grund_geschrieben !== null;
    const boxNach = antwort.gefuellt.nach;
    const bestaetigt = antwort.bestaetigt;
    const zu = antwort.geschlossen;
    await o.attendre(SCHREIBEN_MS);
    const toasts = await toastsAbwarten(page, 25);

    const nach = await boardAbwarten(page, (b) => !(b.rueck || []).some((r) => r.name === name), { sekunden: 35 });
    const nachher = nach.board;
    const historie = nachher ? (nachher.historie || []).filter((h) => h.text.includes(name)) : [];
    const nochImBoard = nachher ? (nachher.zeilen || []).some((z) => z.name === name) : null;

    const lu = {
      woche: { tage: w.tage, kw: w.kw },
      kasten: { titel: k.titel, namen: k.namen },
      name,
      precondition: schritte,
      eintrag_vorher: eintragVorher,
      zeile_vorher: zeileVorher ? { stufe: zeileVorher.stufe_text, chips: zeileVorher.chips, wartend: zeileVorher.wartend } : null,
      frage: box,
      motif_obligatoire: {
        bouton_ferme_sans_motif: gesperrtOhneGrund,
        clic_sans_motif_refuse: ohneGrundVersuch === false,
        titre_du_bouton_ferme: box.ok_titel,
        champ_de_saisie: box.eingabe,
        art_du_champ: box.eingabe_art,
        mot_aussi_demande: box.wort_feld ? box.wort : null,
        bouton_ouvert_avec_motif: boxNach ? boxNach.ok_gesperrt === false : null,
      },
      frage_gefuellt: antwort.gefuellt,
      motif_ecrit: eingegeben ? grundText : null,
      bestaetigt,
      frage_geschlossen: zu,
      toasts,
      file_nachher: nachher ? nachher.rueck.map((r) => r.name) : null,
      historie,
      noch_unbestaetigt: nochImBoard,
      gewartet_s: nach.gewartet_s,
      kein_rueckweg: "aucune porte de retour pour un Verwerfen : la file ne repropose jamais l entree, la reponse doit etre ressaisie (UnbestaetigtBoard.jsx:255-282)",
    };

    const fehler = [];
    if (!box.eingabe) fehler.push("la boite de « Verwerfen » n ouvre aucun champ de motif alors que le motif est annonce obligatoire");
    if (!gesperrtOhneGrund) fehler.push("le bouton de confirmation est OUVERT alors qu aucun motif n est saisi : le motif obligatoire ne l est pas");
    if (ohneGrundVersuch === true) fehler.push("un clic sans motif a ete accepte par le bouton de la boite");
    fehler.push(...antwort.fehler);
    if (!nach.ok) fehler.push(`l entree de « ${name} » est encore dans la file de validation apres ${nach.gewartet_s} s`);
    if (!historie.some((h) => /verworfen/.test(h.klasse))) {
      fehler.push(`« Zuletzt entschieden » ne porte pas « ${name} » avec la classe « verworfen » (lu : ${JSON.stringify((nachher && nachher.historie || []).map((h) => h.klasse))})`);
    }
    if (nochImBoard === false) {
      fehler.push(`« ${name} » a QUITTE le board des non confirmes : un Verwerfen ne doit RIEN appliquer au plan`);
    }
    if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  LES SEMOIRS DU LOT (24.09.2026) — table SAAT, jamais comptee dans les 469.
//
//  « be-hub » pose ou complete le moyeu du bloc BE (`beHubSichern`) et le
//  RELIT apres un seul rechargement. Le conducteur le joue en tete de tour,
//  sous le compte einsatzleiter, APRES le Vorspiel du mois et AVANT tout
//  autre semoir ou lot qui lit le contrat de noms (lnb, statistiker,
//  teamleiter-3, einsatzleiter-4, fahrgemeinschaft). Rejoue, il relit et ne
//  repose que ce qui manque : chaque piece se retrouve par son nom (titre du
//  Kasten, homme dans le jour, A-Nummer lue avant d etre ecrite, Schicht
//  deja confirmee sautee). L accroche d `arbeitsKasten` reste en place pour
//  un lauf qui n aurait pas joue le semoir ; le semoir la rend muette pour
//  le reste du lauf (ZUSTAND.hub rempli).
//
//  « be-hub-abbau » retire les trois Kästen du moyeu par le « × » de leur
//  en-tete (mot LÖSCHEN, motif marque), relit chaque retrait par element,
//  puis UN rechargement. A jouer UNE fois, a la toute fin, quand les ancres
//  qui consomment le moyeu sont PASS ; ce semoir ne le verifie pas lui-meme,
//  c est au conducteur d en decider (il porte la liste des BEWEIS).
// ============================================================
// ============================================================
//  24.09.2026 · « material-stornokasten » — LE JOUR STORNIERT QUE LE PROFIL
//  MATERIAL NE PEUT PAS POSER.
//
//  material-kaskade-storno (material-1) cherche dans la mosaique une Schicht
//  STORNIERT (`st-x`) pour y poser SA position materielle et relire la
//  cascade (`stornoMaterial`, `niemandVorOrt`). Le monde n en porte aucune
//  (tour 5 : BLOCKED sur les sept semaines du selecteur), et le statut d un
//  jour appartient au Kasten (DISPO_PLAN_SCHREIBT) : ce semoir le pose sous le
//  compte einsatzleiter, en tete de tour.
//
//  CE QU IL POSE, ET RIEN D AUTRE : un Kasten VIDE « BE-MAT1 Stornokasten
//  <jour> » (jamais « BE-EL2 … » : les lots lnb prennent pour leur tout Kasten
//  dont le nom porte « BE-EL2 ») sur le second jour du moyeu (le vendredi de la
//  semaine du geste, comme le Zielkasten), avec son horaire, et le statut de ce
//  jour passe a « Storniert » par le selecteur du jour (`.k2-foot
//  select.st-sel`, App.jsx `setDay`) ; la boite « Grund für diesen Status? »
//  recoit son motif OBLIGATOIRE (S29), marque du lot. SANS AUCUN HOMME : ni
//  cloche de Storno (`meldeStorno` n a personne a prevenir), ni cascade sur
//  des Tausch ou des Vorschuss (`schichtStorniert` ne trouve aucune Schicht
//  d homme), ni paie (Storniert = 0 sur une case vide). Le mois 2026-10 doit
//  etre ouvert (`monatSperrt`) : le Vorspiel du conducteur s en charge.
//  IDEMPOTENT : le Kasten se retrouve par son nom, un jour deja « Storniert »
//  se relit sans question. PASS : le selecteur du jour se relit « Storniert »
//  apres UN rechargement.
//
//  « material-stornokasten-abbau » le retire en fin de tour, quand
//  material-kaskade-storno est PASS : le « × » de son en-tete (mot LÖSCHEN,
//  motif marque) — `beKastenLoeschen`, la porte deja prouvee du moyeu. La
//  cascade `baustellenLoeschplan` n y trouve rien d autre que ce Kasten : la
//  position materielle posee par la cascade a ete retiree par
//  material-kaskade-storno lui-meme (« Position entfernen » puis menage).
// ============================================================
// AUDIT DU 08.10.2026 (lot 1) · LE STATUT DU JOUR EST UNE JOSANWAHL.
// `.k2-foot select.st-sel` n existe plus (App.jsx l.10717 :
// `<JosanWahl className="k2-in st-sel">`, clause 459) : les deux gestes du
// Storno sortaient BLOCKED « le selecteur manque » sur un Kasten sain. La
// VALEUR « Storniert » n est plus lisible dans le DOM ; son libelle est
// `tt("Storniert")`, egal a la valeur en allemand, et « — Status — » dit la
// valeur vide. Le choix exige l EGALITE (opts.genau), et se relit sur le
// bouton. Un poste dans une autre langue sort BLOCKED en le disant.
const STATUS_LEER_TEXT = "— Status —";
async function tagStatusWahl(page, ab, setzen) {
  const cible = { innerhalb: { sel: "#k2-detail .k2-day", index: ab, innen: ".k2-foot" }, index: 0 };
  const lu = await lireWahl(page, cible);
  if (!lu.ok) return { ok: false, grund: `le selecteur de statut du jour n° ${ab} (.k2-foot .st-sel) ne se lit pas : ${lu.grund}` };
  const wertVon = (t) => (lu.art === "nativ" ? String(lu.wert || "") : (norm(t) === STATUS_LEER_TEXT ? "" : norm(t)));
  const vorher = wertVon(lu.text);
  if (!setzen) return { ok: true, wert: vorher, aus: !!lu.gesperrt, art: lu.art };
  if (lu.gesperrt) return { ok: false, wert: vorher, grund: "le selecteur de statut est ferme (lecture seule : nurLesen)" };
  const r = await waehlen(page, null, cible, lu.art === "nativ" ? { wert: "Storniert", text: "Storniert" } : "Storniert",
    { genau: true, marke: "k2-tag-status" });
  if (!r.ok) return { ok: false, wert: vorher, art: r.art || null, grund: `« Storniert » ne se choisit pas : ${r.grund}` };
  return { ok: true, vorher, wert: lu.art === "nativ" ? String(r.wert || "") : norm(r.text), art: r.art };
}

const STORNO_KASTEN = "BE-MAT1 Stornokasten";
const stornoKastenTitel = (g) => `${STORNO_KASTEN} ${tagVon(g)}`;

async function stornoKastenSichern(page, o, g) {
  const d = zweiteSpalteVon(g);
  const titel = stornoKastenTitel(g);
  const r = { titel, spalte: d };
  const aw = await arbeitsWoche(page, o, g);
  if (!aw.ok) return { ...r, ok: false, grund: aw.grund };
  r.pose = await beKastenPosieren(page, o, g, titel, d);
  if (!r.pose.ok) return { ...r, ok: false, grund: r.pose.grund };
  const statusWahl = (ab, setzen) => tagStatusWahl(page, ab, setzen);
  const oeffnen = async () => {
    const auf = await kastenAufTitel(page, o, titel, d);
    if (!auf.ok) return { ok: false, grund: auf.grund };
    const ab = await tagAbschnitt(page, d);
    if (!ab.ok) { await kastenSchliessen(page); return { ok: false, grund: ab.grund }; }
    return { ok: true, ab: ab.index };
  };
  const w1 = await oeffnen();
  if (!w1.ok) return { ...r, ok: false, grund: `le Kasten « ${titel} » ne s ouvre pas : ${w1.grund}` };
  // Un Kasten qui porterait deja un homme n est plus « le Kasten vide » : on ne
  // storne pas la Schicht de quelqu un.
  const team = (await teamZeilen(page, w1.ab)) || [];
  r.team = team.map((z) => z.gemeldet).filter(Boolean);
  if (r.team.length) {
    await kastenSchliessen(page);
    return { ...r, ok: false, grund: `le Kasten « ${titel} » porte des hommes (${r.team.join(", ")}) : ce semoir ne storne que son Kasten VIDE` };
  }
  const vor = await statusWahl(w1.ab, false);
  if (!vor.ok) { await kastenSchliessen(page); return { ...r, ok: false, grund: vor.grund }; }
  r.status_vorher = vor.wert;
  if (vor.wert !== "Storniert") {
    await toastsHorchen(page);
    const s = await statusWahl(w1.ab, true);
    r.gesetzt = s;
    if (!s.ok) { await kastenSchliessen(page); return { ...r, ok: false, grund: `« Storniert » ne se pose pas : ${s.grund}` }; }
    // LA SAISIE PART AVANT LA QUESTION (setDay : `mut()` puis `frage()`).
    const box = await frageAbwarten(page, 20);
    if (!box) {
      await kastenSchliessen(page);
      return { ...r, ok: false, grund: "« Storniert » a ete choisi et AUCUNE boite « Grund für diesen Status? » ne s est ouverte : le statut est ecrit sans motif (S29)" };
    }
    const antwort = await frageAbschliessen(page, o, box, grundMarke("material-stornokasten", g), { zuSek: 60 });
    r.frage = { titel: box.titel, motif_ecrit: antwort.motif_ecrit };
    if (antwort.fehler.length) {
      await kastenSchliessen(page);
      return { ...r, ok: false, grund: `le Storno est ecrit (setDay ecrit avant la question) mais sa boite de motif : ${antwort.fehler.join(" ; ")}` };
    }
    const relu = await bis(async () => { const x = await statusWahl(w1.ab, false); return x.ok && x.wert === "Storniert" ? x : null; }, { sekunden: 60 });
    if (!relu.ok) { await kastenSchliessen(page); return { ...r, ok: false, grund: "le selecteur du jour ne se relit pas « Storniert » 60 s apres la confirmation du motif" }; }
  } else r.wiedergelesen = true;
  await kastenSchliessen(page);
  await o.attendre(SCHREIBEN_MS);
  r.schreibungen = await schreibungenAbwarten(page, HUB_SEK);
  if (!r.schreibungen.ok) {
    return { ...r, ok: false, blockiert: true,
      grund: `le Storno se relit a l ecran, mais ${r.schreibungen.inFlight} ecriture(s) restent en vol apres ${HUB_SEK} s : pas de rechargement par-dessus` };
  }
  try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { r.neuladen_fehler = String((e && e.message) || e).slice(0, 160); }
  const seite = await bis(async () => (await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false)) || null, { sekunden: 60, pas: 500 });
  if (!seite.ok) return { ...r, ok: false, grund: "aucune barre laterale apres le rechargement : le Storno ne se relit pas" };
  const aw2 = await arbeitsWoche(page, o, g);
  if (!aw2.ok) return { ...r, ok: false, grund: `semaine du geste non retrouvee apres le rechargement : ${aw2.grund}` };
  const w2 = await oeffnen();
  if (!w2.ok) return { ...r, ok: false, grund: `apres le rechargement, le Kasten ne se rouvre pas : ${w2.grund}` };
  const nach = await bis(async () => { const x = await statusWahl(w2.ab, false); return x.ok && x.wert ? x : null; }, { sekunden: 60 });
  await kastenSchliessen(page);
  r.status_nach_neuladen = nach.wert ? nach.wert.wert : null;
  if (!nach.ok || nach.wert.wert !== "Storniert") {
    return { ...r, ok: false, grund: `apres le rechargement le jour du Kasten se relit « ${r.status_nach_neuladen || "rien"} » et non « Storniert »` };
  }
  r.laesst_im_monde = `le Kasten vide « ${titel} » (colonne ${d} de la semaine du geste, horaire ${UHRZEIT}), jour « Storniert » avec le motif du lot ; retire par material-stornokasten-abbau`;
  return { ...r, ok: true };
}

export const SAAT = {
  "be-hub": async (page, o, g) => {
    if (ZUSTAND.hubLaeuft) return { statut: "BLOCKED", lu: null, grund: "le moyeu est deja en cours de pose dans ce lauf" };
    ZUSTAND.hubLaeuft = true;
    let r;
    try { r = await beHubSichern(page, o, g); }
    catch (e) { r = { ok: false, grund: `le moyeu a rompu : ${String((e && e.message) || e).slice(0, 200)}` }; }
    finally { ZUSTAND.hubLaeuft = false; }
    ZUSTAND.hub = r;
    return r.ok ? { statut: "PASS", lu: r } : { statut: "FAIL", lu: r, grund: r.grund || "le moyeu ne se relit pas selon le contrat" };
  },
  "be-hub-abbau": async (page, o, g) => {
    let r;
    try { r = await beHubAbbauen(page, o, g); }
    catch (e) { r = { ok: false, grund: `le retrait du moyeu a rompu : ${String((e && e.message) || e).slice(0, 200)}` }; }
    // Jamais null : l accroche d `arbeitsKasten` reposerait le moyeu si un
    // geste le suivait dans le meme lauf.
    ZUSTAND.hub = { ok: false, abgebaut: true, abbau: r };
    return r.ok ? { statut: "PASS", lu: r } : { statut: "FAIL", lu: r, grund: r.grund || "le moyeu se relit encore apres son retrait" };
  },

  // 24.09.2026 — le Kasten vide au jour Storniert de material-kaskade-storno
  // (voir `stornoKastenSichern`), et son retrait de fin de tour.
  "material-stornokasten": async (page, o, g) => {
    let r;
    try { r = await stornoKastenSichern(page, o, g); }
    catch (e) { r = { ok: false, grund: `le Kasten de Storno a rompu : ${String((e && e.message) || e).slice(0, 200)}` }; }
    return r.ok ? { statut: "PASS", lu: r } : { statut: r.blockiert ? "BLOCKED" : "FAIL", lu: r, grund: r.grund || "le Kasten de Storno ne se relit pas" };
  },
  "material-stornokasten-abbau": async (page, o, g) => {
    let r;
    try {
      r = await beKastenLoeschen(page, o, g, stornoKastenTitel(g), grundMarke("material-stornokasten-abbau", g));
      if (r.ok && !r.schon_weg) {
        r.schreibungen = await schreibungenAbwarten(page, HUB_SEK);
        await page.reload({ waitUntil: "networkidle2" });
        const seite = await bis(async () => (await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false)) || null, { sekunden: 60, pas: 500 });
        const w = seite.ok ? await arbeitsWoche(page, o, g) : { ok: false, grund: "aucune barre laterale apres le rechargement" };
        const rest = w.ok ? (await eigeneKarten(page, stornoKastenTitel(g))).length : null;
        r.nach_neuladen = { woche: w.ok, reste: rest };
        if (!w.ok || rest) r = { ...r, ok: false, grund: w.ok ? `« ${stornoKastenTitel(g)} » se relit encore apres le rechargement` : w.grund };
      }
    } catch (e) { r = { ok: false, grund: `le retrait du Kasten de Storno a rompu : ${String((e && e.message) || e).slice(0, 200)}` }; }
    return r.ok ? { statut: "PASS", lu: r } : { statut: "FAIL", lu: r, grund: r.grund || "le Kasten de Storno se relit encore" };
  },

  // ------------------------------------------------------------
  //  24.09.2026 · « lnb-boxen » — UNE BOX NEUVE PAR ANCRE lnb, A CHAQUE TOUR.
  //  Voir `lnbBoxenSichern` et ./_lnb-boxen.mjs. Joue par be-treiben apres
  //  be-hub, avant tout profil ; le registre est SAAT-BE-einsatzleiter.jsonl.
  //  « lnb-boxen-abbau » retire toute la famille (fin de tour complet, quand
  //  tous les consommateurs sont PASS — BE-SEMOIRE.json).
  // ------------------------------------------------------------
  "lnb-boxen": async (page, o, g) => {
    let r;
    try { r = await lnbBoxenSichern(page, o, g); }
    catch (e) { r = { ok: false, grund: `le semis des boxes lnb a rompu : ${String((e && e.message) || e).slice(0, 200)}` }; }
    if (r.ok) return { statut: "PASS", lu: r };
    return { statut: r.statut || "FAIL", lu: r, grund: r.grund || "les boxes de la famille lnb ne se relisent pas selon le contrat" };
  },
  "lnb-boxen-abbau": async (page, o, g) => {
    let r;
    try { r = await lnbBoxenAbbauen(page, o, g); }
    catch (e) { r = { ok: false, grund: `le retrait des boxes lnb a rompu : ${String((e && e.message) || e).slice(0, 200)}` }; }
    return r.ok ? { statut: "PASS", lu: r } : { statut: "FAIL", lu: r, grund: r.grund || "une box de la famille lnb se relit encore apres son retrait" };
  },

  // ------------------------------------------------------------
  //  24.09.2026 · « kette-s-storno » — LE STORNO QUI FAIT NAITRE LA CREANCE
  //  DE LA CHAINE S, DANS LA FENETRE SEULEMENT.
  //
  //  Le vendredi du Probekasten (second jour du moyeu, m01 dessus) passe
  //  « Storniert » par le selecteur de statut du jour (`.k2-foot
  //  select.st-sel`, App.jsx `setDay(bi,d,"status",…)`), et la boite
  //  « Grund für diesen Status? » recoit son motif OBLIGATOIRE (marque du
  //  lot). `rueckzahlungsFaelle` (kraftstoff/logic.js) lit alors
  //  `status === "Storniert"` sur la Schicht de l Anfrage S deja liberee :
  //  le cas « 🔎 GELD MUSS ZURÜCK » nait au Leitstand du Kraftstoff.
  //
  //  CE QUI S ECRIT, ET QUI LE REND : plan:week:<KW> (le statut du jour),
  //  state:eventlog (schichtStatusSpur), state:notifv2 (meldeStorno a m01),
  //  state:sonstige_antraege (cascade schichtStorniert sur les Tausch et
  //  Vorschuss de CETTE Schicht) — tout est dans la photo A, et c est la
  //  RESTAURATION qui rend le vendredi « geplant ». Aucune porte de l ecran
  //  n est jouee pour le rendre : la fenetre est le retour.
  //
  //  PRECONDITIONS, verifiees avant le geste : la fenetre (fensterPruefen) ;
  //  la Freigabe S liberee (carnet `kette_s.betrag`, ecrit par
  //  kraftstoff-annehmen arme) — sans elle, le Storno ne ferait naitre aucun
  //  cas ET retirerait la Schicht de la liste du stepper, rendant la semence
  //  impossible ; m01 sur le vendredi du Probekasten.
  //  PASS : le selecteur du jour se RELIT « Storniert » apres UN rechargement.
  // ------------------------------------------------------------
  "kette-s-storno": async (page, o, g) => {
    const fenster = fensterPruefen(page);
    if (!fenster.ok) {
      return { statut: "BLOCKED", lu: { armiert: fenster.armiert },
        grund: `Storno de la chaine S non joue : ${fenster.grund}. Il retire une Schicht du plan et ne se defait que par la restauration de la photo A` };
    }
    const kette = ketteSLesen(fenster.sha);
    if (!kette || !(kette.betrag > 0)) {
      return { statut: "BLOCKED", lu: { carnet: kette },
        grund: "la Freigabe de la chaine S n est pas liberee dans cette fenetre (carnet schluss_be.kette_s sans montant) : storner maintenant ne ferait naitre aucun cas au Leitstand, et retirerait la Schicht du stepper (hooks.js, useMeineSchichten exclut Storniert). A jouer d abord : mitarbeiter SAAT « kraftstoff-saat-s » puis kraftstoff-annehmen (arme)" };
    }
    const d2 = zweiteSpalteVon(g);
    const titel = titelVon(g);
    const oeffnen = async () => {
      const aw = await arbeitsWoche(page, o, g);
      if (!aw.ok) return { ok: false, grund: aw.grund };
      const auf = await kastenAufTitel(page, o, titel, d2);
      if (!auf.ok) return { ok: false, grund: auf.grund };
      const ab = await tagAbschnitt(page, d2);
      if (!ab.ok) { await kastenSchliessen(page); return { ok: false, grund: ab.grund }; }
      return { ok: true, ab: ab.index };
    };
    const statusSel = (ab, setzen) => tagStatusWahl(page, ab, setzen);

    const w1 = await oeffnen();
    if (!w1.ok) return { statut: "BLOCKED", lu: { titel, spalte: d2 }, grund: `le vendredi du Probekasten ne s ouvre pas : ${w1.grund}` };
    const team = (await teamZeilen(page, w1.ab)) || [];
    if (!team.some((z) => norm(z.gemeldet) === norm(HUB_M01))) {
      await kastenSchliessen(page);
      return { statut: "BLOCKED", lu: { titel, team },
        grund: `${HUB_M01} n est pas sur le vendredi du Probekasten : la Schicht de la chaine S n existe pas (moyeu « be-hub » a reposer)` };
    }
    const vor = await statusSel(w1.ab, false);
    if (!vor.ok) { await kastenSchliessen(page); return { statut: "BLOCKED", lu: { titel }, grund: vor.grund }; }
    const lu = { titel, spalte: d2, carnet: { betrag: kette.betrag, name: kette.name }, status_vorher: vor.wert };
    let antwort = null;
    if (vor.wert === "Storniert") {
      if (!kette.storniert_am) {
        await kastenSchliessen(page);
        return { statut: "BLOCKED", lu,
          grund: "le vendredi du Probekasten est DEJA « Storniert » sans que le carnet de cette fenetre le dise : ce n est pas ce geste qui l a pose, il ne le reprend pas a son compte" };
      }
      lu.wiedergelesen = true;
    } else {
      await toastsHorchen(page);
      const s = await statusSel(w1.ab, true);
      lu.gesetzt = s;
      if (!s.ok) { await kastenSchliessen(page); return { statut: "BLOCKED", lu, grund: `« Storniert » ne se pose pas : ${s.grund}` }; }
      // LA SAISIE PART AVANT LA QUESTION (setDay : `mut()` puis `frage()`) :
      // la boite demande le motif du Verlauf et de la cloche. On la remplit.
      const box = await frageAbwarten(page, 20);
      if (!box) {
        await kastenSchliessen(page);
        return { statut: "FAIL", lu,
          grund: "« Storniert » a ete choisi et AUCUNE boite « Grund für diesen Status? » ne s est ouverte : le statut est ecrit (setDay ecrit avant la question) mais sans motif — S29 exige le Grund. La restauration de la photo A rend le vendredi" };
      }
      antwort = await frageAbschliessen(page, o, box, grundMarke("kette-s-storno", g), { zuSek: 60 });
      lu.frage = box; lu.motif_ecrit = antwort.motif_ecrit;
      if (antwort.fehler.length) {
        await kastenSchliessen(page);
        return { statut: "FAIL", lu, grund: `le Storno est ecrit (setDay ecrit avant la question) mais sa boite de motif : ${antwort.fehler.join(" ; ")}` };
      }
      const relu = await bis(async () => { const r = await statusSel(w1.ab, false); return r.ok && r.wert === "Storniert" ? r : null; }, { sekunden: 60 });
      lu.relu_ohne_neuladen = relu.ok;
      if (!relu.ok) { await kastenSchliessen(page); return { statut: "FAIL", lu, grund: "le selecteur du vendredi ne se relit pas « Storniert » 60 s apres la confirmation du motif" }; }
    }
    await kastenSchliessen(page);
    await o.attendre(SCHREIBEN_MS);
    lu.schreibungen = await schreibungenAbwarten(page, HUB_SEK);
    if (!lu.schreibungen.ok) {
      return { statut: "BLOCKED", lu,
        grund: `le Storno se relit a l ecran, mais ${lu.schreibungen.inFlight} ecriture(s) restent en vol apres ${HUB_SEK} s : la page n est pas rechargee par-dessus (le Verlauf ou la cloche seraient coupes)` };
    }
    try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { lu.neuladen_fehler = String((e && e.message) || e).slice(0, 160); }
    const seite = await bis(async () => (await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false)) || null, { sekunden: 60, pas: 500 });
    if (!seite.ok) return { statut: "BLOCKED", lu, grund: "aucune barre laterale apres le rechargement : le Storno ne se relit pas" };
    const w2 = await oeffnen();
    if (!w2.ok) return { statut: "BLOCKED", lu, grund: `apres le rechargement, le vendredi du Probekasten ne se rouvre pas : ${w2.grund}` };
    const nach = await bis(async () => { const r = await statusSel(w2.ab, false); return r.ok && r.wert ? r : null; }, { sekunden: 60 });
    await kastenSchliessen(page);
    lu.status_nach_neuladen = nach.wert ? nach.wert.wert : null;
    if (!nach.ok || nach.wert.wert !== "Storniert") {
      return { statut: "FAIL", lu, grund: `apres le rechargement le vendredi du Probekasten se relit « ${lu.status_nach_neuladen || "rien"} » et non « Storniert » : le serveur n a pas garde le Storno` };
    }
    if (!kette.storniert_am) ketteSSchreiben(fenster.sha, { storniert_am: new Date().toISOString(), storno_motif: lu.motif_ecrit || null });
    lu.restauration = "plan:week (statut du jour), state:eventlog, state:notifv2 (meldeStorno a m01) et state:sonstige_antraege reviennent a la photo A ; aucune porte de l ecran n est jouee pour defaire le Storno";
    return { statut: "PASS", lu };
  },
};
