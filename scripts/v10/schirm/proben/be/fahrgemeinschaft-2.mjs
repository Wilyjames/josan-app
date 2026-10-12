// ============================================================
//  BLOC BE · fahrgemeinschaft · lot 2 — 8 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S146  fg-fahrt-loeschen  Fahrten › 🗑 Fahrt löschen
//   S146  fg-fahrt-wiederherstellen  Fahrten › Papierkorb › ↩ Wiederherstellen
//   S146  fg-einsteigen  Fahrten › Einsteigen
//   S146  fg-aussteigen  Fahrten › Aussteigen
//   S147  fg-nicht-optimiert  Nicht optimiert › doublons, voitures vides, conflit Kraftstoff (lecture + relance)
//   S147  fg-problem-klaeren  Probleme › Klären
//   S147  fg-problem-wieder-oeffnen  Probleme › ↺ Wieder öffnen
//   S147  fg-regeln  Statistik › Regeln einstellen
// ============================================================
//
//  LA REGLE QUI COMMANDE TOUT LE RESTE : « NE PAS EFFACER LES DONNEES DE
//  TEST » (ordre du 13.09). Le staging porte la campagne VT2609 jouee sur
//  quatorze jours. Ce lot ne supprime, n annule, ne defait et ne rouvre
//  QUE ce qu il a fabrique lui-meme, sous une marque qui n appartient
//  qu a lui.
//
//  CE QUE CE LOT FABRIQUE, ET POURQUOI IL LE FABRIQUE COMME CA.
//  Quatre des huit fonctions agissent sur une FAHRT manuelle (supprimer,
//  restaurer, faire monter, faire descendre). Une Fahrt du monde joue est
//  une PREUVE au sens du module (repository.js l.199-230 : « une Fahrt EST
//  une preuve ») : on n y touche pas. Ce lot cree donc SES PROPRES Fahrten
//  par la carte « + Neue Fahrt » de l ecran, chacune sur une Baustelle
//  ECRITE A LA MAIN qui porte sa marque — par exemple
//  « BE-FG2 LOESCHEN 2026-10-07 ».
//
//  Pourquoi une Baustelle inventee plutot qu une Baustelle du monde :
//   · le champ « Ziel (Baustelle) » est une saisie libre (un `input` avec
//     `list="fg-baustellen"`, FahrgemeinschaftBereich.jsx l.514), il ne
//     CREE aucune Baustelle : il ecrit un texte sur la Fahrt ;
//   · poser une Fahrt de recette sur une Baustelle du monde melerait ce
//     lot aux Fahrten reelles du jour : la garde du DEUXIEME vehicule
//     (`MEHRFAHRZEUG_PFLICHT`) mordrait sur elles, et surtout l ecran
//     « Nicht optimiert » proposerait de FUSIONNER une Fahrt de la
//     campagne avec une Fahrt de recette. Une marque a soi isole le lot.
//  Conséquence assumee et visible : l app marque ces Fahrten
//  « 🚫 Schicht findet nicht statt » (personne n est planifie sur une
//  Baustelle qui n existe pas dans le plan). C est un CONSTAT de l app, pas
//  un defaut, et il ne supprime rien (FahrgemeinschaftBereich.jsx l.316-326).
//
//  CE QUE CE LOT NE FABRIQUE PAS, ET CE QU IL FAIT A LA PLACE.
//  Les deux fonctions « Probleme » ont besoin d un cas OUVERT. Aucune porte
//  d ecran ne cree un Problem sans toucher un objet du monde :
//   · « ⚠ Problem melden » (FgVorschlaege.jsx l.505-507) appelle
//     `fgProblemRepository.melden` PUIS `statusSetzen(f.id, "Problem")` :
//     il bascule une Fahrgemeinschaft CONFIRMEE du monde ;
//   · « ↩ Durchführung zurücknehmen » (l.417-424) defait un constat du
//     monde, exactement la violation deja relevee en revue ;
//   · l « Analyse aktualisieren » pose des `adresse_pruefen` en silence,
//     mais elle ECRASE au passage les Vorschläge du jour et du chantier
//     (`fgVorschlagRepository.speichern`).
//  Ce lot joue donc ses deux fonctions SUR UN CAS OUVERT DU MONDE et le
//  REMET dans l etat ou il l a trouve, par la porte symetrique :
//   · `fg-problem-klaeren` : on clarifie un cas ouvert, on le relit
//     clarifie, puis on le ROUVRE — il repart « offen », comme trouve ;
//   · `fg-problem-wieder-oeffnen` : on clarifie d abord un cas ouvert (la
//     precondition, marquee a notre nom), puis on joue la reouverture —
//     qui est justement ce qui rend son etat d origine.
//  Ce qui reste : deux lignes de Verlauf et les champs `wiederGeoeffnet*` du
//  cas, tous deux marques « BE-FG2 ». On ne touche JAMAIS un cas deja
//  « geklärt » trouve a l ecran : le rouvrir serait rouvrir un objet du
//  monde. S il n existe aucun cas ouvert, les deux ancres rendent BLOCKED en
//  le nommant.
//
//  ET LA REMISE EN ETAT PORTE LE VERDICT, ELLE N EST PAS UNE LIGNE DE
//  RAPPORT. « L etat final est celui du depart » n est pas une promesse
//  d en-tete : c est une mesure. Les deux ancres relisent la file ouverte
//  apres coup, reessaient la reouverture jusqu a trois fois, et rendent FAIL
//  — jamais PASS — si le cas du monde reste « geklärt ». Elles la tentent
//  aussi quand la clarification a rendu une ERREUR : un `warteAufProbleme`
//  expire ne prouve pas que la porte n a pas mordu. Et elles ne partent que
//  sur un cas dont le LIBELLE est unique a l ecran : deux Fahrgemeinschaften
//  differentes emettent sans effort le meme texte, la liste des clarifies ne
//  rend pas la sous-ligne qui les distingue, et clarifier « le premier texte
//  egal » reviendrait a eteindre un cas pris au hasard. Sans cible sure :
//  BLOCKED.
//  `fg-regeln` suit la meme loi, avec la meme rigueur : un seuil est
//  deplace, relu dans son panneau, puis REMIS a sa valeur d origine par la
//  meme porte — jusqu a trois fois, formulaire referme d abord — et un seuil
//  qui resterait deplace rend FAIL.
//
//  LES ONZE PIEGES DE CET ECRAN, LUS DANS LE CODE, JAMAIS DEVINES.
//   ① DEUX BARRES, ET UNE SEULE EST LA NOTRE. Le territoire est
//     `div.kf-lt.fg-bereich` et sa barre d onglets est son PREMIER enfant
//     `.seg2.wide`. Le volet actif porte la classe `on` — il n y a ni
//     `role=tablist` ni `aria-selected` ici (contrairement au Leitstand
//     Kraftstoff). On vise donc `.fg-bereich > .seg2.wide button`, et
//     jamais `.seg2.wide` tout court.
//   ② AUCUN LIBELLE N EST FIABLE. Tous passent par `tt()` : « Fahrten »,
//     « Probleme », « Einsteigen », « zusammenlegen? », « fährt leer »
//     changent avec la langue du poste (memoire « affichage trois etages »,
//     12.09). Ce lot choisit ses volets, ses sections et ses boutons par
//     leur SIGNE (🚗 🧐 ⚠ 📊 ⚙ · + ↩ 🗑 ✎ ✓ ↺ ✏) ou par leur CLASSE, qui
//     ne se traduisent pas. Un volet n est tenu pour ouvert que si son
//     bouton porte `on` ET que la section de son signe est rendue.
//   ③ LA CARTE DE SAISIE PORTE LA MEME CLASSE QUE LES FAHRTEN. La carte
//     « + Neue Fahrt » est `.uk-karte.no-print` ; une Fahrt est
//     `.uk-karte` SANS `no-print` (l.315 contre l.510). Les deux portent un
//     `button.btn-prim.fp-einst-btn` (« Anlegen » ici, « Einsteigen » la).
//     Tout ce lot lit `.uk-karte:not(.no-print)` et ecrit dans
//     `.uk-karte.no-print` : jamais l inverse.
//   ④ LA CORBEILLE EST UN `<details>` FERME. Ses lignes existent dans le
//     DOM mais `innerText` rend « » tant que le pli n est pas ouvert. On
//     l ouvre (`details.open = true`), on laisse un temps de rendu, et on
//     lit ensuite : une corbeille lue fermee se lit comme une corbeille
//     vide, et c est un faux rouge qui ressemble a un vrai.
//   ⑤ QUATRE GESTES PASSENT PAR LA BOITE DE LA MAISON. Supprimer,
//     restaurer, clarifier et rouvrir ouvrent `frage()` avec un champ
//     OBLIGATOIRE (`Bestaetigen.jsx` : `.modal.frage-box`, `.frage-voll`,
//     `.m-actions .btn-prim` ferme tant que le champ est vide). Un clic qui
//     s arrete sur la boite ne rend ni erreur ni compte : ce lot ecrit dans
//     la boite, attend que son bouton s OUVRE, clique, et attend que la
//     boite SE REFERME avant de relire quoi que ce soit.
//     ET DEUX CHAMPS DIFFERENTS PORTENT LA CLASSE `.frage-voll` : celui du
//     MOTIF (`eingabe`, l.98-114 — un `textarea` si `mehrzeilig`, sinon un
//     `input`) et celui du MOT de securite (`wort`, l.115-126 — toujours un
//     `input`, avec `autocapitalize="characters"` et le mot en
//     `placeholder`). Le bouton n est libre que si les DEUX sont satisfaits
//     (`frei = wortStimmt(...) && textOk`, l.46-47). Ce lot les distingue par
//     leur FORME, jamais par leur etiquette, qui passe par `tt()`, et il les
//     remplit tous les deux avant de cliquer. Aucune des quatre boites de ce
//     lot n exige de mot aujourd hui ; le remplisseur le gere quand meme, et
//     un mot illisible (pas de placeholder) rend BLOCKED au lieu d un clic
//     force.
//   ⑥ LE STATUT D UNE FAHRT N EST PAS UN BOUTON. Les places libres se
//     lisent dans la pastille `.wchip` de l en-tete, dont la classe passe
//     de `green` a `amber` quand il n en reste plus (l.336-337). Les
//     passagers se lisent dans les `span` de `.uk-fakten` qui commencent
//     par « 👷 ». Le bouton « ↩ <nom> » qui PROPOSE la descente n est
//     jamais lu comme une preuve de presence.
//   ⑦ LES SEUILS SE RELISENT DANS LEUR PANNEAU, PAS DANS LEUR FORMULAIRE.
//     Apres « Speichern », `FgStatistik` referme le formulaire
//     (`setForm(null)`) et le panneau de faits se repeint depuis la
//     requete `["fahrgemeinschaft","regeln"]`. Relire la valeur dans le
//     `input` qu on vient de remplir ne prouverait rien : un champ
//     controle par React rend ce qu on y a mis (faux vert n° 9).
//   ⑧ LE JOUR NON PLUS NE SE RELIT PAS DANS SON CHAMP. Meme cause : le
//     champ de date est `value={datum}`, et la sonde y pose la valeur avec
//     le setter natif — `el.value` vaut le bon jour avant meme que React ne
//     voie l evenement. La preuve est le titre de la carte de saisie,
//     « + Neue Fahrt · {datum} » (l.510), que React seul peut ecrire. Un
//     jour non pris ferait travailler tout le lot sur AUJOURD HUI, donc sur
//     les Fahrten reelles de la campagne.
//   ⑨ LE CONDUCTEUR SE LIT DANS SON `<b>`. La puce rend « 👤 {tt("Fahrer")}:
//     <b>{f.fahrerName}</b> » (l.347) : son `innerText` porte le mot TRADUIT
//     avant le nom. Un « nom » de cette forme n est egal a aucun nom du
//     monde — le conducteur ne serait jamais vu comme deja a bord, il
//     pourrait etre choisi comme son propre passager, et la comparaison de
//     fidelite de la restauration dependrait de la langue du poste.
//   ⑩ DEUX CAS OUVERTS PORTENT SANS EFFORT LE MEME LIBELLE. `fgAktualitaet`
//     emet le meme texte pour chaque Fahrgemeinschaft concernee, et la garde
//     anti-doublon de `melden` ne dedoublonne QUE pour un meme `fgId`
//     (repository.js l.1317-1320). Une ligne se vise donc par son texte ET
//     sa sous-ligne « 🚗 <chantier> am <jour> » — que la liste des clarifies
//     ne rend pas (FgProbleme.jsx l.93). Quand deux lignes correspondent,
//     ce lot ne clique RIEN.
//   ⑪ UNE BOITE QUI DISPARAIT SEULE A ETE ANNULEE. Echap, la croix « × » et
//     le clic hors du cadre appellent tous `onAbbrechen` (Bestaetigen.jsx
//     l.58, l.71, l.77) et `frage()` rend alors un resultat sans `ok` :
//     rien n est ecrit. Compter cette sortie comme une confirmation fait
//     ensuite accuser le magasin d un geste qui a ete avale.
//
//  UN FAIT DE L APPLICATION RELEVE EN CHEMIN, NON CORRIGE ICI (il est au
//  rapport) : la fiche de `fg-nicht-optimiert` annonce « un bouton envoie
//  une cloche Kraftstoff-Anfragen prüfen ». Il n y a AUCUN bouton dans
//  `FgNichtOptimiert.jsx` : la cloche part toute seule dans un `useEffect`
//  (l.17-26) des que l ecran se rend avec un conflit. La fonction se joue
//  donc comme une LECTURE et un EFFET AUTOMATIQUE : on atteint l ecran, on
//  relit les quatre familles que la fiche nomme, et on dit ce qu on a lu.
//
//  CHAQUE ANCRE SE REJOUE SEULE. Chacune retrouve sa Fahrt par sa marque ;
//  si elle est a la corbeille (le rejeu de `fg-fahrt-loeschen` l y trouve),
//  elle la restaure d abord — c est son propre objet. Rien n est jamais
//  cree en double : deux laufs du meme jour se reconnaissent a la marque,
//  et deux jours differents ne se marchent pas dessus (la marque porte le
//  jour). Les Fahrten de ce lot RESTENT a l ecran apres le lauf : les
//  effacer serait un geste de menage, et le menage de ce lot se fait en
//  ne fabriquant rien de plus que le strict necessaire.
// ============================================================
import { warten, maName, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT.
// ------------------------------------------------------------
const PRAEFIX = "BE-FG2";
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;

/** La marque d une Fahrt de ce lot : elle sert de Baustelle, donc de titre
 *  de carte, donc de clef de relecture. Elle ne ressemble a aucun texte du
 *  monde joue, et elle porte le jour du lauf. */
const marke = (g, was) => `${PRAEFIX} ${was} ${tagVon(g)}`;
/** Le motif d un geste de ce lot, lisible a l ecran et dans le Verlauf. */
const motiv = (g, was) => `${PRAEFIX} ${was} ${tagVon(g)}`;

/** Les cinq volets, par leur signe (jamais par leur mot). */
const VOLET = { vorschlaege: "🎯", fahrten: "🚗", nichtOptimiert: "🧐", probleme: "⚠", statistik: "📊" };
/** Le signe de la section que chaque volet doit rendre. */
const SEKTION = { fahrten: "🚗", nichtOptimiert: "🧐", probleme: "⚠", auswertung: "📊", regeln: "⚙" };

/** Les conducteurs candidats, dans l ordre de preference : d abord les
 *  quinze du monde par `maName` (jamais un nom ecrit en dur), en commencant
 *  par ceux qui portent une Zuordnung de vehicule dans le monde joue — donc
 *  les plus susceptibles d avoir un permis au dossier, sans quoi la porte
 *  `anlegen` refuse (`fuehrerscheinPruefen`, logic.js l.605-640). */
const FAHRER_IDS = ["m03", "m09", "m11", "m13", "m01", "m14", "m05", "m07",
  "m02", "m04", "m06", "m08", "m10", "m12", "m15"];
const fahrerListe = (versatz = 0) => {
  const n = FAHRER_IDS.length;
  const v = ((versatz % n) + n) % n;
  return [...FAHRER_IDS.slice(v), ...FAHRER_IDS.slice(0, v)].map((id) => maName(id));
};

// ============================================================
//  1. ATTEINDRE L ECRAN, ET LE BON VOLET
// ============================================================

/** Le territoire du module est-il rendu ? */
const bereichDa = (page) => page.evaluate(() => !!document.querySelector(".fg-bereich > .seg2.wide button"));

/** L ecran Fahrgemeinschaft, d ou qu on vienne. Rend { ok, wo, grund }. */
async function zumBereich(page, o) {
  if (await bereichDa(page)) return { ok: true, wo: "deja sur l ecran" };
  const nav = (await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft")).ok
    || (await naviZu(page, o, "FAHRGEMEINSCHAFT", "Fahrgemeinschaft")).ok;
  if (!nav)
    return { ok: false, grund: "l entree « Fahrgemeinschaft » du menu lateral n a pas ete atteinte (groupes « UNTERKUNFT & FAHRTEN » et « FAHRGEMEINSCHAFT » essayes)" };
  for (let i = 0; i < 40; i++) {
    if (await bereichDa(page)) return { ok: true, wo: "menu lateral" };
    await warten(500);
  }
  return { ok: false, grund: "l entree du menu est active mais le territoire du module (.fg-bereich > .seg2.wide) ne s est pas rendu en 20 s" };
}

/** L etat de la barre d onglets du module. */
const voletsLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bar = document.querySelector(".fg-bereich > .seg2.wide");
  if (!bar) return null;
  const bs = [...bar.querySelectorAll("button")];
  const aktiv = bs.find((b) => b.classList.contains("on"));
  return { alle: bs.map((b) => n(b.innerText)), aktiv: aktiv ? n(aktiv.innerText) : null };
});

/** La section dont l en-tete porte ce signe est-elle rendue ? */
const sektionDa = (page, zeichen) => page.evaluate((z) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll("section.sec")]
    .some((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === z);
}, zeichen);

/** Choisit un volet par son SIGNE et attend le FAIT : le bouton porte `on`
 *  ET la section attendue est rendue. Un clic d onglet n est pas une
 *  bascule — React refait la vue apres. */
async function volet(page, zeichen, sektionZeichen, sekunden = 15) {
  const cliquer = () => page.evaluate((z) => {
    const b = [...document.querySelectorAll(".fg-bereich > .seg2.wide button")]
      .find((x) => String(x.innerText || "").trim().startsWith(z));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, zeichen);

  let etat = await voletsLesen(page);
  if (!etat) return { ok: false, grund: "la barre d onglets du module (.fg-bereich > .seg2.wide) est absente" };
  const bon = async () => {
    const e = await voletsLesen(page);
    if (!e || !e.aktiv || !e.aktiv.startsWith(zeichen)) return { ok: false, etat: e };
    if (sektionZeichen && !(await sektionDa(page, sektionZeichen))) return { ok: false, etat: e, sek: false };
    return { ok: true, etat: e };
  };
  let r = await bon();
  if (r.ok) return { ok: true, ...r.etat };
  if (!(await cliquer()))
    return { ok: false, ...etat, grund: `aucun onglet dont le libelle commence par « ${zeichen} » (onglets vus : ${JSON.stringify(etat.alle)})` };
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    r = await bon();
    if (r.ok) { await warten(700); return { ok: true, ...r.etat }; }
    if (Date.now() >= fin) break;
    await warten(400);
    await cliquer();
  }
  etat = r.etat || etat;
  return { ok: false, ...etat,
    grund: `l onglet « ${zeichen} » n est pas devenu actif avec sa section « ${sektionZeichen || "?"} » en ${sekunden} s (actif : « ${etat && etat.aktiv ? etat.aktiv : "aucun"} »)` };
}

/** Le titre de la carte de saisie : « + Neue Fahrt · {datum} »
 *  (FahrgemeinschaftBereich.jsx l.510). Ce texte est peint par React depuis
 *  l ETAT du module — c est la seule chose qui prouve que `setDatum` a ete
 *  appele. Il est rendu sans condition de droit dans le volet Fahrten. */
const saisieTitelLesen = (page) => page.evaluate(() => {
  const el = document.querySelector(".uk-karte.no-print .uk-name");
  return el ? String(el.innerText || "").replace(/\s+/g, " ").trim() : null;
});

/** Le jour du tableau des Fahrten. La rangee d actions du module porte un
 *  seul champ de date (`DatumFeld`, l.281-284) : il est vise par sa POSITION
 *  dans le territoire, jamais par son etiquette « Tag », qui est traduite.
 *
 *  LA PREUVE N EST PAS LE CHAMP. Ce champ est un `input` CONTROLE par React
 *  (`value={datum}`) et la sonde vient d y poser la valeur avec le setter
 *  natif : `el.value` vaut deja le jour demande avant meme que React n ait vu
 *  passer un evenement, et c est le faux vert n° 9 mot pour mot. Un jour non
 *  pris ferait travailler TOUT le lot sur la journee d aujourd hui — les
 *  Fahrten de recette tomberaient dans le jour reel de la campagne, ce que
 *  l en-tete de ce lot dit vouloir eviter. On attend donc le titre de la carte
 *  de saisie, que React seul peut ecrire. */
async function tagSetzen(page, iso) {
  const bestaetigt = async (sekunden) => {
    const fin = Date.now() + sekunden * 1000;
    for (;;) {
      const t = await saisieTitelLesen(page);
      if (t !== null && t.endsWith(iso)) return { ok: true, titel: t };
      if (Date.now() >= fin) return { ok: false, titel: t };
      await warten(400);
    }
  };

  const schon = await bestaetigt(0);
  if (schon.ok) return { ok: true, tag: iso, schon: true, titel: schon.titel };

  const pose = await page.evaluate((v) => {
    const el = document.querySelector(".fg-bereich > .kf-lt-akt input[type=date]");
    if (!el) return { ok: false, grund: "le champ du jour (.fg-bereich > .kf-lt-akt input[type=date]) est absent de la rangee d actions" };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus(); setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, iso);
  if (!pose.ok) return pose;

  const vu = await bestaetigt(12);
  if (!vu.ok)
    return { ok: false,
      grund: `le module n a pas bascule sur « ${iso} » en 12 s : le titre de la carte de saisie, ecrit par React depuis l etat du module (« + Neue Fahrt · <jour> »), dit ${vu.titel === null ? "que la carte n est pas rendue du tout" : `« ${vu.titel} »`}. La valeur posee dans le champ de date ne prouve rien : c est un champ controle par React` };
  await warten(500);
  return { ok: true, tag: iso, schon: false, titel: vu.titel };
}

/** Le volet Fahrten, au bon jour. Rend { ok, grund }. */
async function zumTag(page, o, tag) {
  const ecran = await zumBereich(page, o);
  if (!ecran.ok) return ecran;
  const v = await volet(page, VOLET.fahrten, SEKTION.fahrten);
  if (!v.ok) return { ok: false, grund: v.grund };
  const t = await tagSetzen(page, tag);
  if (!t.ok) return { ok: false, grund: t.grund };
  return { ok: true, wo: ecran.wo, tag };
}

// ============================================================
//  2. LIRE L ECRAN
//
//  Chaque lecteur rend une liste plate, lisible dans un rapport. Aucun ne
//  lit un libelle traduit : les signes et les classes, rien d autre.
// ============================================================

/** Les Fahrten du jour affiche. `null` si la section n est pas rendue. */
const fahrtenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const FARBEN = ["green", "amber", "red", "slate", "blue"];
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🚗");
  if (!sek) return null;
  return [...sek.querySelectorAll(".uk-karte:not(.no-print)")].map((c, i) => {
    const kopf = c.querySelector(".uk-kopf");
    const chips = kopf ? [...kopf.querySelectorAll(".wchip")].map((w) => ({
      txt: n(w.innerText), farbe: FARBEN.find((f) => w.classList.contains(f)) || "",
    })) : [];
    // La pastille des places est la seule verte ou orange qui COMMENCE par
    // un chiffre : celle de l heure est `slate`, celle du conducteur absent
    // est `red`. Le mot « Platz/Plätze » qui la suit est traduit.
    const platz = chips.find((w) => (w.farbe === "green" || w.farbe === "amber") && /^\d/.test(w.txt));
    const faktenEl = [...c.querySelectorAll(".uk-fakten span")];
    const fakten = faktenEl.map((s) => n(s.innerText));
    // LE NOM DU CONDUCTEUR SE LIT DANS SON `<b>`, JAMAIS DANS LE TEXTE DE LA
    // PUCE. Le JSX rend « 👤 {tt("Fahrer")}: <b>{f.fahrerName}</b> »
    // (FahrgemeinschaftBereich.jsx l.347) : l innerText de la puce vaut donc
    // « 👤 Fahrer: Jonas Weber », et retirer le seul « 👤 » laisserait le mot
    // TRADUIT colle au nom. Un tel « nom » n est egal a aucun nom du monde —
    // le conducteur ne serait jamais reconnu comme deja a bord, il pourrait
    // etre choisi comme son propre passager, et la comparaison de fidelite de
    // la restauration porterait sur la langue du poste. Le `<b>` ne porte que
    // `f.fahrerName`, il ne passe pas par `tt()`.
    const fahrerEl = faktenEl.find((s) => n(s.innerText).startsWith("👤"));
    const akt = c.querySelector(".uk-akt");
    const knoepfe = akt ? [...akt.querySelectorAll(":scope > button")].map((b) => ({
      txt: n(b.innerText), zu: !!b.disabled })) : [];
    return {
      i,
      name: n((c.querySelector(".uk-name") || {}).innerText),
      zeit: (chips.find((w) => w.txt.startsWith("🕓")) || {}).txt || "",
      freiePlaetze: platz ? Number((platz.txt.match(/^(\d+)/) || [])[1]) : null,
      platzFarbe: platz ? platz.farbe : "",
      fahrer: fahrerEl ? n((fahrerEl.querySelector("b") || {}).innerText) : "",
      mitfahrer: fakten.filter((t) => t.startsWith("👷")).map((t) => t.replace(/^👷\s*/, "")),
      niemand: fakten.some((t) => t.startsWith("🧑")),
      ort: (fakten.find((t) => t.startsWith("📍")) || ""),
      warnung: n((c.querySelector(".warn-gross") || {}).innerText).slice(0, 220),
      // Audit lot 1 : la liste de montee est une JosanWahl (l.371).
      zustiegOffen: !!(akt && akt.querySelector("select.inp, .jw-knopf")),
      knoepfe: knoepfe.map((k) => k.txt),
      knopfZeichen: knoepfe.map((k) => k.txt.slice(0, 1)),
      txt: n(c.innerText).slice(0, 700),
    };
  });
});

/** Ouvre le pli de la corbeille. Un `<details>` ferme rend « » a
 *  `innerText` : une corbeille lue fermee se lit comme une corbeille vide. */
const papierkorbOeffnen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🚗");
  if (!sek) return { da: false, grund: "section des Fahrten absente" };
  const det = [...sek.querySelectorAll("details")]
    .find((d) => n((d.querySelector("summary") || {}).innerText).startsWith("🗑"));
  if (!det) return { da: false, grund: "aucun pli « 🗑 » : l ecran ne rend la corbeille que si elle contient quelque chose" };
  if (!det.open) det.open = true;
  det.scrollIntoView({ block: "center", behavior: "instant" });
  return { da: true };
});

/** Les lignes de la corbeille, pli ouvert. */
const papierkorbLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🚗");
  if (!sek) return null;
  const det = [...sek.querySelectorAll("details")]
    .find((d) => n((d.querySelector("summary") || {}).innerText).startsWith("🗑"));
  if (!det) return { da: false, zeilen: [] };
  return {
    da: true, offen: !!det.open,
    summary: n((det.querySelector("summary") || {}).innerText),
    zeilen: [...det.querySelectorAll(".drow")].map((z) => {
      const haupt = n((z.querySelector(".grow") || {}).innerText);
      const spur = n((z.querySelector(".drow-sub") || {}).innerText);
      // LA LIGNE DE LA CORBEILLE PORTE LA PREUVE DE FIDELITE.
      // « {baustelle} · {fahrerName} · {n} 👥 » puis sa sous-ligne grise
      // (FahrgemeinschaftBereich.jsx l.497-498). On retire la sous-ligne, on
      // lit le conducteur juste avant le compte de passagers, et ce compte
      // lui-meme : c est ce que la fiche promet de retrouver apres le retour
      // (« mit Fahrer und Mitfahrern »), et c est la SEULE facon de le
      // mesurer quand la Fahrt dormait deja la en arrivant.
      const kern = spur && haupt.endsWith(spur) ? n(haupt.slice(0, haupt.length - spur.length)) : haupt;
      const teile = kern.split("·").map((x) => n(x)).filter(Boolean);
      const mz = kern.match(/(\d+)\s*👥\s*$/);
      return {
        datum: n((z.querySelector(".wchip") || {}).innerText),
        haupt, spur, kern,
        fahrer: teile.length >= 3 ? teile[teile.length - 2] : "",
        mitfahrerZahl: mz ? Number(mz[1]) : null,
        hatKnopf: !!z.querySelector("button.linkbtn"),
        txt: n(z.innerText).slice(0, 400),
      };
    }),
  };
});

/** Le volet « Nicht optimiert », range par la FORME de ses lignes : les
 *  quatre familles portent des mots traduits, mais la couleur de leur
 *  pastille, la presence d une valeur a droite et celle d une sous-ligne,
 *  non (FgNichtOptimiert.jsx l.51-68). */
const nichtOptimiertLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const FARBEN = ["red", "blue", "amber", "green", "slate"];
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🧐");
  if (!sek) return null;
  const kopf = n((sek.querySelector(".sec-t") || {}).innerText);
  const zeilen = [...sek.querySelectorAll(".drow")].map((z) => {
    const chip = z.querySelector(".w150 .wchip");
    const wert = z.querySelector(".dwert");
    const sub = z.querySelector(".drow-sub");
    const farbe = chip ? (FARBEN.find((f) => chip.classList.contains(f)) || "") : "";
    const chipTxt = chip ? n(chip.innerText) : "";
    const art = chipTxt.startsWith("⛽") ? "kraftstoff"
      : farbe === "blue" ? "zusammenlegen"
        : farbe === "amber" ? "leerfahrt"
          : (farbe === "red" && sub) ? "doppelt" : "unbekannt";
    return { art, farbe, chip: chipTxt,
      text: n((z.querySelector(".grow") || {}).innerText),
      wert: wert ? n(wert.innerText) : "" };
  });
  return {
    kopf,
    zahl: Number((kopf.match(/\((\d+)\)/) || [])[1]),
    zeilen,
    karten: [...sek.querySelectorAll(".uk-karte")].map((c) => ({
      name: n((c.querySelector(".uk-name") || {}).innerText),
      txt: n(c.innerText).slice(0, 300) })),
    leer: !!sek.querySelector(".empty"),
  };
});

/** Les cas du volet Probleme. Une ligne ouverte est `.drow` sans `dim`,
 *  une ligne clarifiee est `.drow.dim` (FgProbleme.jsx l.68 et l.93). Le
 *  texte du cas est le contenu de `.grow` MOINS sa sous-ligne grise, qui
 *  porte le chantier et la date de la Fahrgemeinschaft. */
const problemeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "⚠");
  if (!sek) return null;
  const lies = (z) => {
    const grow = z.querySelector(".grow");
    const sub = grow ? grow.querySelector(".drow-sub") : null;
    const voll = n(grow && grow.innerText);
    const subTxt = n(sub && sub.innerText);
    const text = subTxt && voll.endsWith(subTxt) ? n(voll.slice(0, voll.length - subTxt.length)) : voll;
    const chip = z.querySelector(".w150 .wchip");
    return {
      text, sub: subTxt,
      chip: chip ? n(chip.innerText) : "",
      chipFarbe: chip ? (chip.classList.contains("green") ? "green" : chip.classList.contains("red") ? "red" : "") : "",
      hatKnopf: !!z.querySelector("button.linkbtn"),
      knopf: n((z.querySelector("button.linkbtn") || {}).innerText),
    };
  };
  const kopf = n((sek.querySelector(".sec-t") || {}).innerText);
  const alle = [...sek.querySelectorAll(".drow")];
  return {
    kopf,
    offenZahl: Number((kopf.match(/\((\d+)/) || [])[1]),
    offen: alle.filter((z) => !z.classList.contains("dim")).map(lies),
    geklaert: alle.filter((z) => z.classList.contains("dim")).map(lies),
    // La liste des cas clarifies ne rend QUE les huit derniers
    // (FgProbleme.jsx l.92, `.slice(-8).reverse()`) : une absence n y est
    // donc jamais une preuve, et ce lot ne l utilise jamais comme telle.
    geklaertPanelDa: !!sek.querySelector(".ln-panel-t"),
    leer: !!sek.querySelector(".empty"),
  };
});

/** Les seuils du module, lus dans leur PANNEAU de faits (jamais dans le
 *  formulaire). Chaque fait est « <signe> <mot traduit>: <valeur> » : on
 *  range par le signe, on lit la valeur apres les deux-points. */
const regelnLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "⚙");
  if (!sek) return null;
  const fakten = [...sek.querySelectorAll(".uk-fakten span")].map((s) => n(s.innerText));
  const wert = (zeichen) => {
    const f = fakten.find((t) => t.startsWith(zeichen));
    if (!f) return { roh: null, zahl: null };
    const m = f.match(/:\s*(-?[\d.]*[\d](?:,\d+)?)/);
    return { roh: f, zahl: m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : null };
  };
  const form = sek.querySelector(".fgrid");
  return {
    fakten,
    zeitToleranz: wert("🕓"), umweg: wert("↩"), startDistanz: wert("📍"),
    verbrauch: wert("⛽"), preis: wert("💶"),
    formOffen: !!form,
    zahlFelder: form ? [...form.querySelectorAll("input.inp[type=number]")].map((x) => x.value) : [],
    aendernKnopf: n(((sek.querySelector(".kf-lt-akt button.btn-ghost.sm")) || {}).innerText),
  };
});

// ============================================================
//  3. AGIR
//
//  Trois primitives : cliquer DANS une carte de Fahrt, ecrire DANS elle, et
//  repondre a la boite de la maison. Le clic vise la FEUILLE (un element qui
//  n en contient aucun autre du meme lot) et ecarte les boutons fermes : un
//  bouton ferme « clique » sans effet est le faux vert n° 1 de la maison, et
//  un `div` parent au meme texte en est le n° 3.
// ============================================================

/** Clique un element de la carte dont le titre contient `marke`.
 *  `zeichen` filtre sur le PREMIER caractere du libelle (« + » monter,
 *  « ↩ » descendre, « 🗑 » supprimer, « ✎ » corriger) : aucun de ces signes
 *  n est traduit. Rend le rectangle du clic — un element hors cadre reste
 *  « clique » sans effet (faux vert n° 5). */
const karteKlick = (page, marke, selektor, { zeichen = null, nth = 0 } = {}) =>
  page.evaluate(({ marke, selektor, zeichen, nth }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🚗");
    if (!sek) return { ok: false, grund: "la section des Fahrten n est pas rendue" };
    const karten = [...sek.querySelectorAll(".uk-karte:not(.no-print)")];
    const c = karten.find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(marke));
    if (!c) return { ok: false, grund: `aucune carte de Fahrt dont le titre porte « ${marke} »`,
      gesehen: karten.map((x) => n((x.querySelector(".uk-name") || {}).innerText)).slice(0, 12) };
    let els = [...c.querySelectorAll(selektor)]
      .filter((e) => e.getClientRects().length > 0 && !e.disabled && e.getAttribute("aria-disabled") !== "true");
    if (zeichen) els = els.filter((e) => n(e.innerText).startsWith(zeichen));
    const feuilles = els.filter((e) => !els.some((o) => o !== e && e.contains(o)));
    const el = (feuilles.length ? feuilles : els)[nth];
    if (!el) return { ok: false,
      grund: `aucun « ${selektor} »${zeichen ? ` commencant par « ${zeichen} »` : ""} ouvert dans la carte « ${marke} »`,
      gesehen: [...c.querySelectorAll(selektor)].map((e) => ({ t: n(e.innerText).slice(0, 50), zu: !!e.disabled })).slice(0, 10) };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const r = el.getBoundingClientRect();
    el.click();
    return { ok: true, libelle: n(el.innerText).slice(0, 80),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  }, { marke, selektor, zeichen, nth });

/** AUDIT DU 08.10.2026 (lot 1) : la carte de Fahrt dont le titre porte
 *  `marke` recoit un repere, pour que la liste de montee (une JosanWahl,
 *  FahrgemeinschaftBereich.jsx l.371, dans `.uk-akt`) se vise dans CETTE
 *  carte et nulle part ailleurs. */
const fgKarteMarkieren = (page, marke) => page.evaluate((m) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🚗");
  document.querySelectorAll("[data-be-ziel=\"fg-karte\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
  const c = sek && [...sek.querySelectorAll(".uk-karte:not(.no-print)")]
    .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(m));
  if (!c) return false;
  c.setAttribute("data-be-ziel", "fg-karte");
  return true;
}, marke);
const FG_ZUSTIEG = { innerhalb: "[data-be-ziel=\"fg-karte\"] .uk-akt", index: 0 };

/** Le passager choisi dans la liste de montee de la carte `marke`, par son
 *  NOM, en egalite (l option « — Mitarbeiter — » est le rang 0). */
async function zustiegWaehlen(page, marke, name) {
  if (!(await fgKarteMarkieren(page, marke))) return { ok: false, grund: `aucune carte de Fahrt dont le titre porte « ${marke} »` };
  const r = await waehlen(page, null, FG_ZUSTIEG, name, { genau: true, marke: "fg-zustieg" });
  return r.ok ? { ok: true, art: r.art, text: r.text } : { ok: false, grund: r.grund, optionen: r.optionen || null };
}

/** Pose une valeur dans un champ controle par React, dans la carte visee. */
const karteSchreiben = (page, marke, selektor, wert) =>
  page.evaluate(({ marke, selektor, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🚗");
    if (!sek) return { ok: false, grund: "la section des Fahrten n est pas rendue" };
    const c = [...sek.querySelectorAll(".uk-karte:not(.no-print)")]
      .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(marke));
    if (!c) return { ok: false, grund: `aucune carte de Fahrt dont le titre porte « ${marke} »` };
    const el = [...c.querySelectorAll(selektor)].filter((e) => e.getClientRects().length > 0)[0];
    if (!el) return { ok: false, grund: `champ « ${selektor} » absent ou invisible dans la carte` };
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
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => n(o.text) === n(wert));
      if (!opt) return { ok: false, grund: `« ${wert} » n est pas une option de ce selecteur`,
        optionen: [...el.options].map((o) => n(o.text)).slice(0, 40) };
      setter.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { marke, selektor, wert });

/** La boite de la maison (Bestaetigen.jsx) : ce qu elle dit, ce qu elle
 *  DEMANDE, et si son bouton d action est ouvert. Le TITRE est traduit : on le
 *  rapporte, on ne juge jamais dessus.
 *
 *  DEUX CHAMPS PORTENT LA MEME CLASSE `.frage-voll`, ET LES CONFONDRE EST UNE
 *  FAUTE SILENCIEUSE.
 *   · le champ du MOTIF (`eingabe`, Bestaetigen.jsx l.98-114) est un
 *     `textarea.inp.frage-voll` quand `eingabe.mehrzeilig`, sinon un
 *     `input.inp.frage-voll` ;
 *   · le champ du MOT (`wort`, l.115-126) est TOUJOURS un `input.inp.frage-voll`
 *     et il porte `autocapitalize="characters"`, `autocomplete="off"`,
 *     `spellcheck="false"` et un `placeholder` egal au mot a taper.
 *  Le discriminateur retenu ne depend d AUCUNE langue (les `aria-label` et les
 *  etiquettes passent tous par `tt()`, et la maison parle six langues) : le
 *  motif est un `textarea`, ou un `input` SANS `autocapitalize="characters"` ;
 *  le mot est l `input` qui le porte. Le bloc du motif vient toujours avant
 *  celui du mot dans le DOM : on le releve (`reihenfolge`) pour le rapport,
 *  mais on ne s appuie pas dessus pour choisir.
 *
 *  Un `querySelector(".frage-voll")` nu rendrait le champ du MOT des qu une
 *  boite n exige pas de motif : la recette y ecrirait sa marque, le mot ne
 *  serait jamais juste, et le bouton resterait ferme sans que rien ne dise
 *  pourquoi. */
const frageLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ok = m.querySelector(".m-actions .btn-prim");
  const felder = [...m.querySelectorAll(".frage-voll")];
  const istWort = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const motivEl = felder.find((e) => !istWort(e)) || null;
  const wortEl = felder.find(istWort) || null;
  return {
    titel: n((m.querySelector(".modal-h b") || {}).innerText),
    txt: n(m.innerText).slice(0, 600),
    felderZahl: felder.length,
    // `hatEingabe` garde son sens d origine — « la boite reclame un motif » —
    // mais il ne compte PLUS le champ du mot.
    hatEingabe: !!motivEl,
    eingabeArt: motivEl ? motivEl.tagName.toLowerCase() : null,
    eingabeLabel: motivEl ? n(motivEl.getAttribute("aria-label")) : null,
    eingabeWert: motivEl ? String(motivEl.value || "") : null,
    hatWort: !!wortEl,
    wortVerlangt: wortEl ? String(wortEl.getAttribute("placeholder") || "") : null,
    wortWert: wortEl ? String(wortEl.value || "") : null,
    reihenfolge: motivEl && wortEl
      ? (felder.indexOf(motivEl) < felder.indexOf(wortEl) ? "motif puis mot" : "mot puis motif")
      : null,
    okOffen: !!ok && !ok.disabled,
    okLabel: ok ? n(ok.innerText) : null,
    // Le titre du bouton ferme NOMME ce qui manque (Bestaetigen.jsx l.146-149,
    // defaut n°55 du test final) : c est le fait a rapporter quand il ne
    // s ouvre pas, et il est traduit — on le cite, on ne juge jamais dessus.
    okTitel: ok ? n(ok.getAttribute("title") || "") : null,
  };
});

/** Remplit TOUT ce que la boite demande, et rien d autre. Les deux champs sont
 *  des champs React CONTROLES : poser `.value` ne suffit pas, il faut le setter
 *  natif du prototype puis un `input` qui bouillonne (le geste de `feldSetzen`,
 *  _rz-el-gemeinsam.mjs l.177-199).
 *
 *  Le mot, quand il y en a un, se lit dans le `placeholder` du champ — c est
 *  `wort` lui-meme (l.124), et `wortStimmt` compare sans la casse ni les
 *  espaces (lib/frage.js l.88-94). Un champ du mot SANS placeholder lisible
 *  n est pas remplissable : on ne devine pas un mot de securite, on le DIT. */
const frageFelderFuellen = (page, text) => page.evaluate((t) => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return { ok: false, grund: "la boite n est plus a l ecran au moment de la remplir" };
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const felder = [...m.querySelectorAll(".frage-voll")];
  const istWort = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const setzen = (el, v) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const gefuellt = [];
  const motivEl = felder.find((e) => !istWort(e)) || null;
  if (motivEl) {
    setzen(motivEl, t || "");
    gefuellt.push({ feld: "motif", art: motivEl.tagName.toLowerCase(),
      label: n(motivEl.getAttribute("aria-label")), wert: String(motivEl.value || "") });
  }
  const wortEl = felder.find(istWort) || null;
  if (wortEl) {
    const w = String(wortEl.getAttribute("placeholder") || "");
    if (!w.trim())
      return { ok: false, nichtFuellbar: true, gefuellt,
        grund: "la boite exige un MOT de securite mais son champ ne porte aucun placeholder : le mot a taper n est pas lisible a l ecran, et une recette ne devine pas un mot de securite" };
    setzen(wortEl, w);
    gefuellt.push({ feld: "mot", wort: w, wert: String(wortEl.value || "") });
  }
  return { ok: true, gefuellt, felderZahl: felder.length };
}, text);

/** Attend la boite, remplit TOUT ce qu elle demande — le motif obligatoire, et
 *  le mot de securite quand elle en exige un —, CONFIRME, et attend que la
 *  boite SE REFERME. On mesure l effet du clic, jamais le clic.
 *
 *  LE MOTIF EST LA MARQUE DU LOT, ET C EST UN GAIN, PAS UNE FORMALITE. Les
 *  appelants passent `motiv(g, …)` = « BE-FG2 <acte> <jour> » : le champ
 *  obligatoire devient une TRACE qui se relit ensuite dans le Verlauf, dans la
 *  sous-ligne de la corbeille (c est deja ce que `fg-fahrt-loeschen` mesure) et
 *  dans les cartes. Un lauf suivant reconnait ainsi SON propre geste au lieu
 *  d en poser un second. Aucune boite n est donc confirmee avec un motif vide :
 *  sans texte, la marque nue du lot est ecrite.
 *
 *  ON NE CONTOURNE JAMAIS LE CHAMP. Si le bouton reste ferme APRES que tout ce
 *  que la boite demande a ete rempli, c est un FAIT qu on rapporte — le
 *  libelle du champ, ce qu il contient apres notre ecriture, le mot attendu, et
 *  le TITRE du bouton ferme, qui nomme lui-meme ce qui manque (Bestaetigen.jsx
 *  l.146-149). On ne clique pas un bouton `disabled`, et on n appelle pas la
 *  porte du magasin par-dessus l ecran. */
async function frageBestaetigen(page, { text = null, sekunden = 20 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  const motivText = String(text == null ? "" : text).trim() ? text : `${PRAEFIX} ${STANDARD_TAG}`;
  let boite = null;
  for (;;) {
    boite = await frageLesen(page);
    if (boite) break;
    if (Date.now() >= fin) return { ok: false, grund: "la boite de la maison (.modal.frage-box) ne s est pas ouverte" };
    await warten(300);
  }
  let gefuellt = null;
  if (boite.hatEingabe || boite.hatWort) {
    const pose = await frageFelderFuellen(page, motivText);
    if (!pose.ok) {
      // La boite a pu se refermer entre la lecture et l ecriture : c est une
      // ANNULATION (Echap, la croix, le clic hors du cadre), pas un champ
      // introuvable, et elle se rapporte comme telle.
      if (!pose.nichtFuellbar && !(await frageLesen(page)))
        return { ok: false, abgebrochen: true, boite,
          grund: "la boite s est refermee entre sa lecture et le remplissage de ses champs : le geste a ete annule (onAbbrechen) et rien n a ete ecrit" };
      return { ok: false, boite, nichtFuellbar: !!pose.nichtFuellbar,
        grund: `la boite reclame une saisie qui n a pas pu etre posee : ${pose.grund}` };
    }
    gefuellt = pose.gefuellt;
    await warten(300);
    // React a-t-il PRIS ce qu on a ecrit ? Un champ controle rend ce qu on y
    // met (faux vert n° 9) : ce qu on relit ici ne prouve donc pas que la
    // valeur est partie dans l etat du composant — mais un champ reste VIDE,
    // lui, prouve que l evenement n a pas ete vu, et c est une cause tout
    // autre qu une porte fermee. On la separe des maintenant.
    const relu = await frageLesen(page);
    if (relu && relu.hatEingabe && !String(relu.eingabeWert || "").trim())
      return { ok: false, boite: relu,
        grund: `le champ du motif (« ${relu.eingabeLabel || "?"} », ${relu.eingabeArt}) est reste VIDE apres l ecriture : le setter natif et l evenement « input » n ont pas ete pris par le composant` };
  }
  let dernier = boite;
  for (;;) {
    dernier = await frageLesen(page);
    // UNE BOITE QUI DISPARAIT SANS NOTRE CLIC A ETE ANNULEE, PAS HONOREE.
    // Echap, la croix « × » et le clic hors du cadre appellent tous
    // `onAbbrechen` (Bestaetigen.jsx l.58, l.71, l.77) : `frage()` rend alors
    // un resultat sans `ok` et RIEN n est ecrit. Rendre `ok: true` ici faisait
    // rapporter la boite comme une preuve que le motif avait ete pose, et le
    // FAIL qui suivait accusait le magasin d un geste qui avait ete avale.
    if (!dernier) return { ok: false, abgebrochen: true, boite,
      grund: "la boite de la maison s est refermee AVANT le clic de confirmation : Echap, la croix « × » et le clic hors du cadre appellent tous onAbbrechen (Bestaetigen.jsx l.58, l.71, l.77), le geste a donc ete annule et rien n a ete ecrit" };
    if (dernier.okOffen) break;
    if (Date.now() >= fin) {
      // LE FAIT, NOMME CHAMP PAR CHAMP. « frei » exige a la fois le bon mot et
      // un motif non vide (Bestaetigen.jsx l.46-47) : on dit lequel des deux
      // manque encore, ce que le champ porte apres notre ecriture, et ce que
      // le bouton ferme dit lui-meme de ce qui lui manque.
      const manque = [];
      if (dernier.hatEingabe && !String(dernier.eingabeWert || "").trim())
        manque.push(`le champ du motif (« ${dernier.eingabeLabel || "?"} », ${dernier.eingabeArt}) est vide`);
      if (dernier.hatWort && String(dernier.wortWert || "").trim().toUpperCase() !== String(dernier.wortVerlangt || "").trim().toUpperCase())
        manque.push(`le champ du mot porte « ${dernier.wortWert || ""} » la ou la boite exige « ${dernier.wortVerlangt || "?"} »`);
      return { ok: false, boite: dernier,
        grund: `le bouton d action de la boite reste ferme (« ${dernier.okLabel || "?"} », titre « ${dernier.okTitel || "aucun"} ») apres que tout ce qu elle demande a ete rempli${gefuellt ? ` (${gefuellt.map((f) => f.feld).join(" et ")})` : " (elle ne demandait rien)"}${manque.length ? ` — ${manque.join(" ; ")}` : ""}. Ce lot ne force pas un bouton ferme et n appelle pas la porte du magasin par-dessus l ecran` };
    }
    await warten(300);
  }
  const clique = await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!clique) return { ok: false, boite: dernier, grund: "le bouton d action de la boite n a pas pu etre clique" };
  for (let i = 0; i < 60; i++) {
    await warten(300);
    if (!(await frageLesen(page))) return { ok: true, boite: dernier, gefuellt, motiv: motivText };
  }
  return { ok: false, boite: dernier, grund: "la boite est restee ouverte apres le clic de confirmation" };
}

/** Ferme la boite si un chemin l a laissee ouverte : sans cela l ecran
 *  suivant est couvert par un voile et tous les clics tombent dessus. */
const frageSchliessen = (page) => page.evaluate(() => {
  const b = document.querySelector(".modal.frage-box .m-actions .btn-ghost")
    || document.querySelector(".modal.frage-box .m-x");
  if (!b) return false;
  b.click(); return true;
});

/** Les toasts depuis le dernier releve, en une phrase. Un refus du magasin
 *  ne laisse rien dans la page : il ne vit QUE la. */
async function toastsWort(page) {
  const l = await toastsHolen(page);
  return (l || []).map((t) => `${t.typ}: ${t.text}`).join(" | ");
}

/** Relit les Fahrten jusqu a ce que la carte marquee satisfasse `pruefung`,
 *  ou jusqu au cap. Doctrine B : une ecriture met parfois des secondes a se
 *  relire (REZEPTE §7.7 et §7.14).
 *
 *  `pruefung` recoit (karte, liste). ATTENTION : `liste` vaut `null` quand la
 *  section n est pas rendue (un instant de re-rendu suffit) — une preuve
 *  d ABSENCE doit donc exiger `liste !== null`, sinon un ecran qui clignote
 *  se lit comme une Fahrt supprimee. */
async function warteAufKarte(page, marke, pruefung, { sekunden = 40 } = {}) {
  const depart = Date.now();
  let liste = null, karte = null;
  for (;;) {
    liste = await fahrtenLesen(page);
    karte = (liste || []).find((f) => f.name.includes(marke)) || null;
    if (pruefung(karte, liste)) return { ok: true, karte, liste, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
    if (Date.now() - depart > sekunden * 1000) break;
    await warten(700);
  }
  return { ok: false, karte, liste, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
}

/** Un ESSAI de montee, pour les deux bords que la fiche nomme : on pose le
 *  geste et on mesure combien de fois le nom se lit dans la voiture AVANT et
 *  APRES. `einsteigenTun` ne convient pas ici — son critere de succes est
 *  « le nom est parmi les passagers », et il l est deja quand on essaie de
 *  faire remonter le meme homme (faux vert n° 9 : une relecture qui aurait
 *  ete vraie avant le geste). */
async function einsteigenVersuch(page, marke, name, { sekunden = 12 } = {}) {
  const zaehle = (k) => (k ? k.mitfahrer.filter((m) => m === name).length : -1);
  const avant = (await fahrtenLesen(page) || []).find((f) => f.name.includes(marke)) || null;
  if (!avant) return { ok: false, grund: `aucune carte « ${marke} » a l ecran` };
  const vorher = zaehle(avant);

  if (!avant.zustiegOffen) {
    const ouvre = await karteKlick(page, marke, ".uk-akt > button", { zeichen: "+" });
    if (!ouvre.ok) return { ok: false, grund: `le bouton « + Mitfahrer » est introuvable ou ferme (${ouvre.grund})` };
    await warten(700);
  }
  const pose = await zustiegWaehlen(page, marke, name);   // audit lot 1 : JosanWahl
  if (!pose.ok) return { ok: false, grund: `le nom « ${name} » n a pas pu etre choisi (${pose.grund})` };
  await warten(400);
  const envoi = await karteKlick(page, marke, ".uk-akt button.btn-prim");
  if (!envoi.ok) return { ok: false, grund: `le bouton « Einsteigen » est introuvable ou ferme (${envoi.grund})` };

  // On attend le FAIT : le compte change, ou le temps passe. Un refus du
  // magasin ne vit que dans le toast.
  //
  // ET ON N ACCEPTE QUE DES LECTURES REELLES. `fahrtenLesen` rend `null` des
  // que la section 🚗 n est pas rendue — un instant de re-rendu de React
  // suffit. Retomber alors sur la carte d AVANT le geste laisserait le compte
  // inchange jusqu au cap, et `gestiegen: false` est precisement ce qui
  // signifie « le refus a mordu » pour les deux bords de l ancre : une montee
  // en trop reellement acceptee se lirait comme un refus. Tant qu aucune
  // relecture n a abouti, cette fonction ne conclut RIEN.
  const fin = Date.now() + sekunden * 1000;
  let nach = avant, nachher = vorher, gelesen = false;
  for (;;) {
    const liste = await fahrtenLesen(page);
    if (liste !== null) {
      const k = liste.find((f) => f.name.includes(marke)) || null;
      if (k) { nach = k; nachher = zaehle(k); gelesen = true; }
    }
    if ((gelesen && nachher !== vorher) || Date.now() >= fin) break;
    await warten(600);
  }
  if (!gelesen)
    return { ok: false, vorher,
      grund: `la carte « ${marke} » n a pas pu etre RELUE une seule fois dans les ${sekunden} s qui ont suivi le geste (la section 🚗 rendait « null », ou la carte n y etait plus) : ni la montee ni son refus ne sont mesures, et ce lot ne prend pas une absence de lecture pour un refus` };
  return { ok: true, gestiegen: nachher > vorher, vorher, nachher,
    karte: nach, toast: await toastsWort(page) };
}

/** Attend que les ecritures en vol soient parties (REZEPTE §7.16). */
async function ruhe(page) {
  try { return await schreibungenAbwarten(page, 60); } catch { return null; }
}

// ============================================================
//  4. LES PRECONDITIONS, FABRIQUEES A L ECRAN ET A SOI
// ============================================================

/** Remplit la carte « + Neue Fahrt ». Les champs sont vises par leur FORME
 *  (le `list`, le `type`, le rang du `select`), jamais par leur etiquette :
 *  « Ziel (Baustelle) », « Fahrer », « Plätze » sont tous traduits. */
// AUDIT DU 08.10.2026 (lot 1) : le Fahrer est une JosanWahl
// (FahrgemeinschaftBereich.jsx l.522, premiere liste du `.fgrid` de la carte
// « + Neue Fahrt ») : `select.inp` ne la trouvait plus. Les champs libres se
// posent comme avant ; le Fahrer se choisit ensuite par son NOM, en
// egalite, et se relit sur le bouton.
async function neueFahrtFuellen(page, daten) {
  const { fahrer, ...rest } = daten || {};
  const r = await neueFahrtFuellenRoh(page, rest);
  if (!r.ok || fahrer == null) return r;
  await warten(300);
  const w = await waehlen(page, null, { innerhalb: ".uk-karte.no-print .fgrid", index: 0 }, fahrer, { genau: true, marke: "fg-neue-fahrt-fahrer" });
  if (!w.ok) return { ok: false, grund: `« ${fahrer} » n est pas une option du selecteur Fahrer : ${w.grund}`, optionen: w.optionen || null };
  r.gesetzt.push("fahrer");
  return r;
}

const neueFahrtFuellenRoh = (page, daten) => page.evaluate((d) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karte = document.querySelector(".uk-karte.no-print");
  if (!karte) return { ok: false, grund: "la carte « + Neue Fahrt » (.uk-karte.no-print) n est pas rendue" };
  const setV = (el, v) => {
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus(); setter.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const gesetzt = [];
  if (d.baustelle != null) {
    const b = karte.querySelector('input[list="fg-baustellen"]');
    if (!b) return { ok: false, grund: "le champ « Ziel (Baustelle) » (input[list=fg-baustellen]) est absent de la carte de saisie" };
    setV(b, d.baustelle); gesetzt.push("baustelle");
  }
  if (d.fahrer != null) {
    const s = karte.querySelectorAll("select.inp")[0];
    if (!s) return { ok: false, grund: "le selecteur du Fahrer est absent de la carte de saisie" };
    const opt = [...s.options].find((o) => n(o.text) === n(d.fahrer));
    if (!opt) return { ok: false, grund: `« ${d.fahrer} » n est pas une option du selecteur Fahrer`,
      optionen: [...s.options].map((o) => n(o.text)).slice(0, 40) };
    setV(s, opt.value); gesetzt.push("fahrer");
  }
  if (d.plaetze != null) {
    const p = karte.querySelector("input.inp[type=number]");
    if (!p) return { ok: false, grund: "le champ « Plätze » (input[type=number]) est absent de la carte de saisie" };
    setV(p, d.plaetze); gesetzt.push("plaetze");
  }
  // Les champs libres, dans l ordre du JSX : Abfahrt, Abfahrtsort,
  // Ziel-Adresse, puis le motif du deuxieme vehicule s il est exige.
  const frei = [...karte.querySelectorAll("input.inp")]
    .filter((x) => !x.getAttribute("list") && x.type !== "number" && x.type !== "date");
  if (d.abfahrt != null && frei[0]) { setV(frei[0], d.abfahrt); gesetzt.push("abfahrt"); }
  if (d.ort != null && frei[1]) { setV(frei[1], d.ort); gesetzt.push("ort"); }
  return { ok: true, gesetzt, freieFelder: frei.length };
}, daten);

/** Le motif du DEUXIEME vehicule. Le champ n existe que lorsqu une Fahrt du
 *  meme jour vise deja cette Baustelle (l.551-556) : il apparait donc APRES
 *  que le nom du chantier a ete tape, jamais avant. */
const mehrfahrzeugFuellen = (page, text) => page.evaluate((t) => {
  const karte = document.querySelector(".uk-karte.no-print");
  if (!karte) return { da: false, grund: "carte de saisie absente" };
  const frei = [...karte.querySelectorAll("input.inp")]
    .filter((x) => !x.getAttribute("list") && x.type !== "number" && x.type !== "date");
  const el = frei[3];
  if (!el) return { da: false, freieFelder: frei.length };
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus(); setter.call(el, String(t));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { da: true };
}, text);

/** Combien de cartes du jour portent cette marque. Deux Fahrten vers la MEME
 *  Baustelle portent le MEME titre : on compte, on ne cherche pas. */
const markeZaehlen = (liste, marke) => (liste || []).filter((f) => f.name.includes(marke)).length;

/** Cree une Fahrt marquee. Essaie les conducteurs l un apres l autre : la
 *  porte `anlegen` refuse un permis absent ou perime (Wortlaut 170), et le
 *  monde ne dit pas qui en porte un. Avant CHAQUE nouvel essai on RECOMPTE
 *  les cartes : si le compte vise est atteint, l essai precedent a reussi et
 *  on s arrete — sans quoi une ecriture lente ferait poser deux Fahrten.
 *  `zielAnzahl` est le nombre de cartes attendu APRES ce geste (1 pour une
 *  Fahrt seule sur sa marque, 2 pour la seconde du volet Nicht optimiert). */
async function fahrtAnlegen(page, { marke, plaetze, abfahrt, ort, kandidaten, mehrfahrzeugGrund = null, zielAnzahl = 1 }) {
  const versuche = [];
  for (const fahrer of kandidaten) {
    const deja = await fahrtenLesen(page);
    if (markeZaehlen(deja, marke) >= zielAnzahl)
      return { ok: true, fahrer: null, versuche, bemerkung: "le compte de cartes vise etait deja atteint avant ce nouvel essai" };

    const f = await neueFahrtFuellen(page, { baustelle: marke, fahrer, plaetze, abfahrt, ort });
    if (!f.ok) {
      if (f.optionen) { versuche.push({ fahrer, grund: f.grund }); continue; }
      return { ok: false, versuche, grund: f.grund };
    }
    await warten(600);
    if (mehrfahrzeugGrund) {
      const m = await mehrfahrzeugFuellen(page, mehrfahrzeugGrund);
      if (!m.da) versuche.push({ fahrer, bemerkung: `le champ du motif du deuxieme vehicule n est pas apparu (${m.freieFelder} champs libres)` });
      await warten(300);
    }
    const clic = await page.evaluate(() => {
      const b = document.querySelector(".uk-karte.no-print .fakt button.btn-prim");
      if (!b || b.disabled) return { ok: false, grund: "le bouton « Anlegen » est absent ou ferme" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
    });
    if (!clic.ok) return { ok: false, versuche, grund: clic.grund };

    const attendu = await warteAufKarte(page, marke,
      (k, l) => markeZaehlen(l, marke) >= zielAnzahl, { sekunden: 30 });
    const toast = await toastsWort(page);
    if (attendu.ok)
      return { ok: true, fahrer, karte: attendu.karte, versuche, toast,
        dauer_s: attendu.dauer_s, rect: clic.rect };
    versuche.push({ fahrer, grund: toast || `le compte de cartes « ${marke} » n a pas atteint ${zielAnzahl} en 30 s, et aucun toast n a ete releve` });
  }
  return { ok: false, versuche,
    grund: `aucun des ${kandidaten.length} conducteurs essayes n a permis de poser la Fahrt « ${marke} » : ${JSON.stringify(versuche).slice(0, 500)}` };
}

/** Le geste « 🗑 » isole : il sert aussi de precondition a la restauration. */
async function loeschenTun(page, marke, grundText) {
  const clic = await karteKlick(page, marke, ".uk-akt > button", { zeichen: "🗑" });
  if (!clic.ok) return { ok: false, grund: `le bouton « 🗑 » de la carte « ${marke} » est introuvable ou ferme (${clic.grund})`, gesehen: clic.gesehen };
  const boite = await frageBestaetigen(page, { text: grundText });
  if (!boite.ok) { await frageSchliessen(page); return { ok: false, abgebrochen: boite.abgebrochen, blockiert: boite.nichtFuellbar, grund: `la question « Fahrt wirklich löschen? » : ${boite.grund}`, frage: boite.boite }; }
  const parti = await warteAufKarte(page, marke, (k, l) => l !== null && !k, { sekunden: 40 });
  const toast = await toastsWort(page);
  if (!parti.ok)
    return { ok: false, frage: boite.boite, toast, dauer_s: parti.dauer_s,
      grund: `la carte « ${marke} » est toujours dans le tableau du jour ${parti.dauer_s} s apres la confirmation` };
  return { ok: true, frage: boite.boite, toast, dauer_s: parti.dauer_s, rect: clic.rect };
}

/** Le geste « ↩ Wiederherstellen » isole. Le bouton vit dans le pli de la
 *  corbeille et n existe que pour un compte qui a le droit d ecrire
 *  (`darfIchSchreiben`, l.503). */
async function wiederherstellenTun(page, marke, grundText) {
  const pli = await papierkorbOeffnen(page);
  if (!pli.da) return { ok: false, grund: `la corbeille n est pas a l ecran : ${pli.grund}` };
  await warten(500);
  const korb = await papierkorbLesen(page);
  const ligne = (korb && korb.zeilen || []).find((z) => z.haupt.includes(marke));
  if (!ligne) return { ok: false, korb,
    grund: `aucune ligne de la corbeille ne porte « ${marke} » (${korb ? korb.zeilen.length : 0} ligne(s) lue(s))` };
  if (!ligne.hatKnopf) return { ok: false, korb,
    grund: `la ligne « ${marke} » de la corbeille ne porte aucun bouton « ↩ Wiederherstellen » : ce bouton n est rendu qu a un compte qui a le droit d ecrire dans le domaine fahrgemeinschaft (FahrgemeinschaftBereich.jsx l.503)` };

  const clic = await page.evaluate((m) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🚗");
    if (!sek) return { ok: false, grund: "section des Fahrten absente" };
    const det = [...sek.querySelectorAll("details")]
      .find((d) => n((d.querySelector("summary") || {}).innerText).startsWith("🗑"));
    if (!det) return { ok: false, grund: "pli de la corbeille absent" };
    det.open = true;
    const z = [...det.querySelectorAll(".drow")]
      .find((x) => n((x.querySelector(".grow") || {}).innerText).includes(m));
    if (!z) return { ok: false, grund: "ligne absente du pli" };
    const b = z.querySelector("button.linkbtn");
    if (!b || b.disabled) return { ok: false, grund: "bouton « ↩ » absent ou ferme sur la ligne" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    b.click();
    return { ok: true, libelle: n(b.innerText).slice(0, 60),
      rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
  }, marke);
  if (!clic.ok) return { ok: false, korb, grund: clic.grund };

  const boite = await frageBestaetigen(page, { text: grundText });
  if (!boite.ok) { await frageSchliessen(page); return { ok: false, korb, abgebrochen: boite.abgebrochen, blockiert: boite.nichtFuellbar, grund: `la question « Fahrt wiederherstellen — warum? » : ${boite.grund}`, frage: boite.boite }; }
  const revenu = await warteAufKarte(page, marke, (k) => !!k, { sekunden: 40 });
  const toast = await toastsWort(page);
  if (!revenu.ok)
    return { ok: false, korb, frage: boite.boite, toast, dauer_s: revenu.dauer_s,
      grund: `la Fahrt « ${marke} » n est pas revenue dans le tableau du jour ${revenu.dauer_s} s apres la confirmation${toast ? ` ; toasts : ${toast}` : ""}` };
  return { ok: true, korbVorher: korb, karte: revenu.karte, frage: boite.boite, toast,
    dauer_s: revenu.dauer_s, rect: clic.rect };
}

/** Le geste « Einsteigen » isole : il sert aussi de precondition. */
async function einsteigenTun(page, marke, name) {
  const avant = (await fahrtenLesen(page) || []).find((f) => f.name.includes(marke));
  if (!avant) return { ok: false, grund: `aucune carte « ${marke} » a l ecran` };
  if (!avant.zustiegOffen) {
    const ouvre = await karteKlick(page, marke, ".uk-akt > button", { zeichen: "+" });
    if (!ouvre.ok) return { ok: false, grund: `le bouton « + Mitfahrer » est introuvable ou ferme (${ouvre.grund})`, gesehen: ouvre.gesehen };
    await warten(700);
  }
  const pose = await zustiegWaehlen(page, marke, name);   // audit lot 1 : JosanWahl
  if (!pose.ok) return { ok: false, grund: `le nom « ${name} » n a pas pu etre choisi (${pose.grund})`, optionen: pose.optionen };
  await warten(400);
  const envoi = await karteKlick(page, marke, ".uk-akt button.btn-prim");
  if (!envoi.ok) return { ok: false, grund: `le bouton « Einsteigen » (.btn-prim) est introuvable ou ferme (${envoi.grund})` };
  const monte = await warteAufKarte(page, marke,
    (k) => !!k && k.mitfahrer.some((m) => m === name), { sekunden: 35 });
  const toast = await toastsWort(page);
  if (!monte.ok)
    return { ok: false, karte: monte.karte, toast, dauer_s: monte.dauer_s,
      grund: `« ${name} » n apparait pas parmi les passagers de « ${marke} » ${monte.dauer_s} s apres le geste${toast ? ` ; toasts : ${toast}` : ""}` };
  return { ok: true, vorher: avant, karte: monte.karte, toast, dauer_s: monte.dauer_s, rect: envoi.rect };
}

/** Un passager de l ecran qui n est ni le conducteur, ni deja a bord.
 *  Les noms viennent du monde (`maName`) et doivent exister comme option du
 *  selecteur : sans quoi on prendrait un nom qui ne se choisit pas. */
async function passagierWaehlen(page, marke, karte, versatz = 0) {
  // Audit lot 1 : la liste de montee est une JosanWahl ; ses options se
  // lisent feuille ouverte (puis refermee), dans LA carte reperee.
  const lireOptionen = async (m) => {
    const lage = await page.evaluate((mm) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "🚗");
      if (!sek) return null;
      const c = [...sek.querySelectorAll(".uk-karte:not(.no-print)")]
        .find((x) => n((x.querySelector(".uk-name") || {}).innerText).includes(mm));
      const s = c ? c.querySelector(".uk-akt select.inp") : null;
      if (s) return { nativ: [...s.options].map((o) => n(o.text)).filter(Boolean) };
      return c && c.querySelector(".uk-akt .jw-knopf") ? { hauswahl: true } : null;
    }, m);
    if (!lage) return null;
    if (lage.nativ) return lage.nativ;
    if (!(await fgKarteMarkieren(page, m))) return null;
    const o = await wahlOptionenLesen(page, FG_ZUSTIEG);
    return o.ok ? o.optionen.map((x) => x.text).filter(Boolean) : null;
  };

  // Le selecteur n existe que lorsque le panneau de montee est OUVERT : on
  // l ouvre pour LIRE ses options, au lieu de choisir un nom au hasard et de
  // decouvrir au clic qu il ne s y trouve pas.
  let optionen = await lireOptionen(marke);
  if (!optionen) {
    const ouvre = await karteKlick(page, marke, ".uk-akt > button", { zeichen: "+" });
    if (ouvre.ok) {
      for (let i = 0; i < 12 && !optionen; i++) { await warten(400); optionen = await lireOptionen(marke); }
    }
  }
  const aBord = new Set([karte.fahrer, ...(karte.mitfahrer || [])].map((x) => String(x || "").trim()));
  for (const nom of fahrerListe(versatz)) {
    if (aBord.has(nom)) continue;
    if (optionen && !optionen.includes(nom)) continue;
    return { ok: true, name: nom, optionenGelesen: !!optionen };
  }
  if (optionen) {
    const libre = optionen.find((x) => !aBord.has(x) && !/^—/.test(x));
    if (libre) return { ok: true, name: libre, optionenGelesen: true, bemerkung: "aucun des quinze du monde n etait libre : on prend une option du selecteur" };
  }
  return { ok: false, grund: "aucun nom du selecteur n est libre pour cette Fahrt" };
}

/** La Fahrt marquee de cette ancre : trouvee active, sinon remontee de la
 *  corbeille (c est notre objet), sinon creee. Rend `vorbedingung` en
 *  toutes lettres : le rapport doit dire ce qu il a fallu fabriquer. */
async function sorgeFuerFahrt(page, o, g, was, { plaetze = 2, versatz = 0, mehrfahrzeugGrund = null } = {}) {
  const m = marke(g, was);
  const tag = tagVon(g);

  let liste = await fahrtenLesen(page);
  if (liste === null) return { ok: false, marke: m, grund: "la section des Fahrten (🚗) n est pas rendue" };
  let karte = liste.find((f) => f.name.includes(m));
  if (karte) return { ok: true, marke: m, karte, vorbedingung: "aucune : la Fahrt de ce lot etait deja a l ecran (rejeu)" };

  // Notre propre Fahrt peut dormir a la corbeille : c est le cas au rejeu de
  // `fg-fahrt-loeschen`. On la remonte — c est notre objet, jamais celui du
  // monde — au lieu d en fabriquer une seconde.
  const pli = await papierkorbOeffnen(page);
  if (pli.da) {
    await warten(400);
    const korb = await papierkorbLesen(page);
    if ((korb && korb.zeilen || []).some((z) => z.haupt.includes(m))) {
      const r = await wiederherstellenTun(page, m, motiv(g, `Vorbedingung ${was}`));
      if (!r.ok) return { ok: false, marke: m, grund: `la Fahrt de ce lot dort a la corbeille et n a pas pu en revenir : ${r.grund}` };
      return { ok: true, marke: m, karte: r.karte,
        vorbedingung: `la Fahrt de ce lot etait a la corbeille depuis un lauf precedent : elle en a ete remontee par sa propre porte (motif « ${motiv(g, `Vorbedingung ${was}`)} »)` };
    }
  }

  const neu = await fahrtAnlegen(page, {
    marke: m, plaetze, abfahrt: "06:30", ort: `${PRAEFIX} Treffpunkt`,
    kandidaten: fahrerListe(versatz), mehrfahrzeugGrund });
  if (!neu.ok) return { ok: false, marke: m, versuche: neu.versuche, grund: neu.grund };
  liste = await fahrtenLesen(page);
  karte = (liste || []).find((f) => f.name.includes(m));
  if (!karte) return { ok: false, marke: m, grund: "la Fahrt a ete posee mais sa carte n est plus lisible juste apres" };
  return { ok: true, marke: m, karte, angelegt: true, fahrer: neu.fahrer, versuche: neu.versuche,
    vorbedingung: `ce lot a pose SA PROPRE Fahrt « ${m} » le ${tag} (conducteur ${neu.fahrer || karte.fahrer}, ${plaetze} place(s)) : aucune Fahrt du monde n est touchee` };
}

// ============================================================
//  5. LES PRECONDITIONS DU VOLET PROBLEME
// ============================================================

/** Clique le bouton d une ligne de cas. La cible est un DESCRIPTEUR
 *  `{ text, sub }`, jamais un texte seul : deux cas ouverts differents portent
 *  sans effort le meme libelle (`fgAktualitaet` emet « <n> Mitfahrer fuer <p>
 *  Plaetze — Kapazitaet pruefen » pour chaque Fahrgemeinschaft, et la garde
 *  anti-doublon de `melden` ne dedoublonne QUE pour un meme `fgId`,
 *  repository.js l.1317-1320). La sous-ligne « 🚗 <chantier> am <jour> » les
 *  distingue dans la file ouverte ; la liste des clarifies, elle, ne la rend
 *  PAS (FgProbleme.jsx l.93).
 *
 *  ET SURTOUT : SI DEUX LIGNES CORRESPONDENT, RIEN N EST CLIQUE. Trancher au
 *  hasard, ici, veut dire clarifier ou rouvrir un cas du monde que ce lot n a
 *  pas choisi. */
const problemKlick = (page, ziel, dim) => page.evaluate(({ ziel, dim }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "⚠");
  if (!sek) return { ok: false, grund: "la section des Probleme n est pas rendue" };
  const zeilen = [...sek.querySelectorAll(".drow")]
    .filter((z) => (dim ? z.classList.contains("dim") : !z.classList.contains("dim")));
  const lies = (x) => {
    const grow = x.querySelector(".grow");
    const sub = grow ? grow.querySelector(".drow-sub") : null;
    const voll = n(grow && grow.innerText);
    const subTxt = n(sub && sub.innerText);
    return { t: subTxt && voll.endsWith(subTxt) ? n(voll.slice(0, voll.length - subTxt.length)) : voll,
      s: subTxt };
  };
  const treffer = zeilen.filter((x) => {
    const l = lies(x);
    if (l.t !== ziel.text) return false;
    if (!dim && ziel.sub) return l.s === ziel.sub;
    return true;
  });
  if (!treffer.length) return { ok: false, grund: `aucune ligne ${dim ? "clarifiee" : "ouverte"} dont le texte est exactement « ${String(ziel.text).slice(0, 90)} »${!dim && ziel.sub ? ` et la sous-ligne « ${String(ziel.sub).slice(0, 60)} »` : ""}`,
    gesehen: zeilen.map((x) => n((x.querySelector(".grow") || {}).innerText).slice(0, 80)).slice(0, 10) };
  if (treffer.length > 1) return { ok: false, mehrdeutig: treffer.length,
    grund: `${treffer.length} lignes ${dim ? "clarifiees" : "ouvertes"} portent exactement le meme libelle « ${String(ziel.text).slice(0, 90)} »${!dim && ziel.sub ? " et la meme sous-ligne" : ""} : la recette refuse de trancher au hasard et ne clique RIEN — un cas du monde serait eteint ou rouvert a la place du cas vise`,
    gesehen: treffer.map((x) => n((x.querySelector(".grow") || {}).innerText).slice(0, 80)) };
  const z = treffer[0];
  const b = z.querySelector("button.linkbtn");
  if (!b || b.disabled) return { ok: false,
    grund: dim
      ? "la ligne clarifiee ne porte aucun bouton « ↺ wieder öffnen » : il n est rendu qu a un compte qui a le droit d ecrire dans le domaine fahrgemeinschaft (FgProbleme.jsx l.96)"
      : "la ligne ouverte ne porte aucun bouton « ✓ klären » ouvert" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  b.click();
  return { ok: true, libelle: n(b.innerText).slice(0, 60),
    rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
}, { ziel, dim });

/** Relit le volet Probleme jusqu a ce que `pruefung(etat)` soit vrai. */
async function warteAufProbleme(page, pruefung, { sekunden = 40 } = {}) {
  const depart = Date.now();
  let etat = null;
  for (;;) {
    etat = await problemeLesen(page);
    if (etat && pruefung(etat)) return { ok: true, etat, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
    if (Date.now() - depart > sekunden * 1000) break;
    await warten(700);
  }
  return { ok: false, etat, dauer_s: Math.round((Date.now() - depart) / 100) / 10 };
}

/** Une cible SURE dans la file ouverte : un cas dont le libelle ne se lit
 *  nulle part ailleurs a l ecran — ni sur une autre ligne ouverte, ni parmi
 *  les clarifies rendus. Sans cette unicite, le chemin de RETOUR est aveugle :
 *  la liste des clarifies ne rend pas la sous-ligne (FgProbleme.jsx l.93),
 *  donc deux cas de meme libelle y sont indiscernables, et le « ↺ » pourrait
 *  rouvrir un cas du monde a la place du notre. On parcourt depuis la fin : le
 *  cas le plus recent est celui qui a le plus de chances d etre rendu par la
 *  liste des huit derniers clarifies. */
const sicheresZiel = (etat) => {
  const zaehl = (liste, t) => (liste || []).filter((p) => p.text === t).length;
  for (let i = etat.offen.length - 1; i >= 0; i--) {
    const p = etat.offen[i];
    if (zaehl(etat.offen, p.text) === 1 && zaehl(etat.geklaert, p.text) === 0) return p;
  }
  return null;
};

/** Le geste « ✓ klären » isole. `ziel` est le descripteur `{ text, sub }`
 *  d une ligne, jamais un texte seul. La preuve est un COMPTE : le nombre de
 *  cas ouverts portant ce libelle perd exactement une unite. */
async function klaerenTun(page, ziel, loesung) {
  const vor = await problemeLesen(page);
  const vorZahl = vor ? vor.offen.filter((p) => p.text === ziel.text).length : 1;
  const clic = await problemKlick(page, ziel, false);
  if (!clic.ok) return { ok: false, mehrdeutig: clic.mehrdeutig, grund: clic.grund, gesehen: clic.gesehen };
  const boite = await frageBestaetigen(page, { text: loesung });
  if (!boite.ok) { await frageSchliessen(page); return { ok: false, abgebrochen: boite.abgebrochen, blockiert: boite.nichtFuellbar, grund: `la question « Wie wurde es gelöst? » : ${boite.grund}`, frage: boite.boite }; }
  const ziffer = Math.max(0, vorZahl - 1);
  const r = await warteAufProbleme(page,
    (e) => e.offen.filter((p) => p.text === ziel.text).length === ziffer, { sekunden: 40 });
  const toast = await toastsWort(page);
  if (!r.ok)
    return { ok: false, etat: r.etat, toast, dauer_s: r.dauer_s, frage: boite.boite,
      grund: `la file « offen » porte toujours ${r.etat ? r.etat.offen.filter((p) => p.text === ziel.text).length : "?"} cas de ce libelle ${r.dauer_s} s apres la confirmation (attendu : ${ziffer})${toast ? ` ; toasts : ${toast}` : ""}` };
  return { ok: true, etat: r.etat, toast, dauer_s: r.dauer_s, frage: boite.boite, rect: clic.rect };
}

/** Le geste « ↺ wieder öffnen » isole. */
async function wiederOeffnenTun(page, ziel, grundText) {
  const clic = await problemKlick(page, ziel, true);
  if (!clic.ok) return { ok: false, mehrdeutig: clic.mehrdeutig, grund: clic.grund, gesehen: clic.gesehen };
  const boite = await frageBestaetigen(page, { text: grundText });
  if (!boite.ok) { await frageSchliessen(page); return { ok: false, abgebrochen: boite.abgebrochen, blockiert: boite.nichtFuellbar, grund: `la question « Warum ist der Fall wieder offen? » : ${boite.grund}`, frage: boite.boite }; }
  const r = await warteAufProbleme(page, (e) => e.offen.some((p) => p.text === ziel.text), { sekunden: 40 });
  const toast = await toastsWort(page);
  if (!r.ok)
    return { ok: false, etat: r.etat, toast, dauer_s: r.dauer_s, frage: boite.boite,
      grund: `le cas n est pas revenu dans la file « offen » ${r.dauer_s} s apres la confirmation${toast ? ` ; toasts : ${toast}` : ""}` };
  return { ok: true, etat: r.etat, toast, dauer_s: r.dauer_s, frage: boite.boite, rect: clic.rect };
}

/** LA REMISE EN ETAT, QUOI QU IL ARRIVE, ET MESUREE.
 *
 *  Elle s appelle sur TOUS les chemins de sortie d une ancre qui a clarifie un
 *  cas du monde — y compris quand la clarification a rendu une erreur : un
 *  `warteAufProbleme` expire ne prouve PAS que la porte n a pas mordu, il
 *  prouve seulement qu on ne l a pas vu a temps. On relit donc l ecran avant
 *  de conclure quoi que ce soit :
 *   · le cas est dans la file ouverte → il n y a rien a ecrire, on s arrete ;
 *   · il est parmi les clarifies rendus → on le rouvre, et on recommence ;
 *   · il n est ni dans l une ni dans l autre → on ne peut pas le rouvrir
 *     depuis cet ecran, et on le DIT (la liste des clarifies ne rend que les
 *     huit derniers, FgProbleme.jsx l.92).
 *  Elle ne rend `ok` que sur une RELECTURE de la file ouverte. */
async function wiederOeffnenSicherstellen(page, ziel, grundText, { versuche = 3 } = {}) {
  const spuren = [];
  let etat = null;
  for (let i = 0; i < versuche; i++) {
    etat = await problemeLesen(page);
    if (etat && etat.offen.some((p) => p.text === ziel.text))
      return { ok: true, versuche: i, spuren, etat };
    if (!etat) { spuren.push("la section « ⚠ » n etait pas rendue"); await warten(1200); continue; }
    if (!etat.geklaert.some((p) => p.text === ziel.text)) {
      spuren.push("le cas ne se lit ni dans la file ouverte ni parmi les clarifies RENDUS (la liste n en montre que huit)");
      await warten(1200); continue;
    }
    const r = await wiederOeffnenTun(page, ziel, grundText);
    spuren.push(r.ok ? "reouverture confirmee a l ecran" : `essai ${i + 1} : ${r.grund || "?"}`);
    if (!r.ok) await warten(900);
  }
  etat = await problemeLesen(page);
  const offen = !!(etat && etat.offen.some((p) => p.text === ziel.text));
  return { ok: offen, versuche, spuren, etat };
}

// ============================================================
//  6. LA TABLE DES GESTES
//
//  Chaque fonction est AUTONOME : elle atteint son ecran, refabrique sa
//  precondition sous sa propre marque, pose son geste, RELIT l ecran, et
//  rend dans `lu` ce que l ecran a dit. L ordre de la table est celui de la
//  vie du module, pas une dependance.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  S146 · Fahrten › Einsteigen
  //
  //  La preuve est TRIPLE, et aucune des trois n est un bouton : le nom du
  //  passager apparait dans les faits de la carte (« 👷 … »), la pastille
  //  des places libres perd exactement une unite, et sa classe passe de
  //  `green` a `amber` quand il n en reste plus. La Fahrt est posee a UNE
  //  place : les deux bords que la fiche nomme se jouent donc ensuite pour
  //  de vrai — remonter le meme homme (« Sitzt schon in diesem Auto »), en
  //  faire monter un second (« Kein freier Platz — Auto ist voll »), et
  //  dans les deux cas le nombre de passagers ne doit PAS bouger.
  // ------------------------------------------------------------
  "fg-einsteigen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumTag(page, o, tagVon(g));
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };

    const pret = await sorgeFuerFahrt(page, o, g, "EINSTEIGEN", { plaetze: 1, versatz: 0 });
    if (!pret.ok) return { statut: "BLOCKED", lu: { versuche: pret.versuche }, grund: pret.grund };

    // Une Fahrt deja pleine au rejeu : on fait descendre le passager que ce
    // lot y avait mis, pour rejouer la montee sur NOTRE propre objet.
    let depart = pret.karte;
    if (depart.mitfahrer.length) {
      const sortie = await karteKlick(page, pret.marke, ".uk-akt > button", { zeichen: "↩" });
      if (!sortie.ok)
        return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung, karte: depart.txt },
          grund: `la Fahrt de ce lot porte deja ${depart.mitfahrer.length} passager(s) d un lauf precedent et le bouton « ↩ <nom> » qui les fait descendre est introuvable : ${sortie.grund}` };
      const vide = await warteAufKarte(page, pret.marke, (k) => !!k && !k.mitfahrer.length, { sekunden: 30 });
      if (!vide.ok)
        return { statut: "FAIL", lu: { vorbedingung: pret.vorbedingung, karte: vide.karte ? vide.karte.txt : null },
          grund: "le passager pose par un lauf precedent de CE lot n a pas pu descendre : la montee ne peut pas se rejouer sur une voiture pleine" };
      depart = vide.karte;
    }

    const wer = await passagierWaehlen(page, pret.marke, depart, 3);
    if (!wer.ok) return { statut: "BLOCKED", lu: { vorbedingung: pret.vorbedingung }, grund: wer.grund };

    const r = await einsteigenTun(page, pret.marke, wer.name);
    if (!r.ok)
      return { statut: r.karte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung: pret.vorbedingung, karte: r.karte ? r.karte.txt : null, optionen: r.optionen },
        grund: r.grund };

    if (r.karte.freiePlaetze !== depart.freiePlaetze - 1)
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, vorher: depart.freiePlaetze, nachher: r.karte.freiePlaetze, karte: r.karte.txt },
        grund: `« ${wer.name} » est bien dans la voiture mais la pastille des places libres n a pas perdu exactement une unite (${depart.freiePlaetze} avant, ${r.karte.freiePlaetze} apres)` };

    // ---- Le bord n° 1 : remonter le meme homme ----
    const doppelt = await einsteigenVersuch(page, pret.marke, wer.name);
    if (doppelt.ok && doppelt.gestiegen)
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, karte: doppelt.karte ? doppelt.karte.txt : null,
          mitfahrer: doppelt.karte ? doppelt.karte.mitfahrer : null, toast: doppelt.toast },
        grund: `« ${wer.name} » a pu monter DEUX FOIS dans la meme voiture (${doppelt.vorher} fois avant, ${doppelt.nachher} apres) : le refus « Sitzt schon in diesem Auto. » (repository.js l.199-218) n a pas mordu, et la place d un autre homme est mangee` };
    const bordDoppelt = doppelt.ok
      ? { versucht: wer.name, anzahl_vorher: doppelt.vorher, anzahl_nachher: doppelt.nachher, refus: doppelt.toast || "aucun toast releve" }
      : { versucht: wer.name, nicht_spielbar: doppelt.grund };

    // ---- Le bord n° 2 : une place qui n existe pas ----
    const nachDoppelt = (await fahrtenLesen(page) || []).find((f) => f.name.includes(pret.marke));
    let bordVoll = null;
    if (nachDoppelt && nachDoppelt.freiePlaetze === 0) {
      const zweiter = await passagierWaehlen(page, pret.marke, nachDoppelt, 7);
      if (zweiter.ok) {
        const voll = await einsteigenVersuch(page, pret.marke, zweiter.name);
        if (voll.ok && voll.gestiegen)
          return { statut: "FAIL",
            lu: { vorbedingung: pret.vorbedingung, karte: voll.karte ? voll.karte.txt : null, toast: voll.toast },
            grund: `« ${zweiter.name} » a pu monter dans une voiture sans place libre : le seul vrai blocage du module sur la capacite (« Kein freier Platz — Auto ist voll. ») n a pas mordu, et une place promise qui n existe pas laisse un homme au bord de la route` };
        bordVoll = voll.ok
          ? { versucht: zweiter.name, refus: voll.toast || "aucun toast releve", mitfahrer_unveraendert: voll.vorher === voll.nachher }
          : { versucht: zweiter.name, nicht_spielbar: voll.grund };
      }
    }

    const endlich = (await fahrtenLesen(page) || []).find((f) => f.name.includes(pret.marke));
    await ruhe(page);
    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      fahrt: pret.marke, fahrer: r.karte.fahrer,
      eingestiegen: wer.name,
      mitfahrer_vorher: depart.mitfahrer, mitfahrer_nachher: r.karte.mitfahrer,
      plaetze_vorher: `${depart.freiePlaetze} (${depart.platzFarbe})`,
      plaetze_nachher: `${r.karte.freiePlaetze} (${r.karte.platzFarbe})`,
      toast: r.toast, dauer_s: r.dauer_s, klick: r.rect,
      bord_sitzt_schon: bordDoppelt,
      bord_kein_freier_platz: bordVoll || "non joue : la voiture gardait une place libre apres la montee",
      karte: endlich ? endlich.txt : r.karte.txt,
      keine_fremde_daten: "la Fahrt, son conducteur et son passager appartiennent a ce lot ; aucune Fahrt du monde n est lue ni ecrite",
    } };
  },

  // ------------------------------------------------------------
  //  S146 · Fahrten › Aussteigen
  //
  //  Symetrique de la montee, et sa preuve l est aussi : le nom quitte les
  //  faits de la carte et la pastille des places libres gagne une unite. Le
  //  bord que la fiche nomme (« Sitzt nicht in diesem Auto », « pas de fait,
  //  pas d ecriture ») ne se joue PAS depuis cet ecran : le bouton « ↩ <nom> »
  //  n existe que pour les hommes a bord, il disparait avec eux. On le dit
  //  au lieu de le mimer.
  // ------------------------------------------------------------
  "fg-aussteigen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumTag(page, o, tagVon(g));
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };

    const pret = await sorgeFuerFahrt(page, o, g, "AUSSTEIGEN", { plaetze: 2, versatz: 1 });
    if (!pret.ok) return { statut: "BLOCKED", lu: { versuche: pret.versuche }, grund: pret.grund };

    let depart = pret.karte;
    let vorbedingung = pret.vorbedingung;
    if (!depart.mitfahrer.length) {
      const wer = await passagierWaehlen(page, pret.marke, depart, 5);
      if (!wer.ok) return { statut: "BLOCKED", lu: { vorbedingung }, grund: wer.grund };
      const monte = await einsteigenTun(page, pret.marke, wer.name);
      if (!monte.ok)
        return { statut: "BLOCKED", lu: { vorbedingung, karte: monte.karte ? monte.karte.txt : null },
          grund: `impossible de faire monter quelqu un dans la Fahrt de ce lot pour offrir une descente : ${monte.grund}` };
      depart = monte.karte;
      vorbedingung = `${vorbedingung} ; puis « ${wer.name} » y est monte (geste de ce lot) pour offrir une descente`;
    }

    const name = depart.mitfahrer[0];
    const clic = await karteKlick(page, pret.marke, ".uk-akt > button", { zeichen: "↩" });
    if (!clic.ok)
      return { statut: "BLOCKED", lu: { vorbedingung, karte: depart.txt, knoepfe: depart.knoepfe },
        grund: `le bouton « ↩ ${name} » de la carte est introuvable ou ferme (${clic.grund})` };

    const parti = await warteAufKarte(page, pret.marke,
      (k) => !!k && !k.mitfahrer.includes(name), { sekunden: 35 });
    const toast = await toastsWort(page);
    if (!parti.ok)
      return { statut: parti.karte ? "FAIL" : "BLOCKED",
        lu: { vorbedingung, karte: parti.karte ? parti.karte.txt : null, toast, dauer_s: parti.dauer_s },
        grund: `« ${name} » est toujours parmi les passagers de « ${pret.marke} » ${parti.dauer_s} s apres le geste${toast ? ` ; toasts : ${toast}` : ""}` };

    if (parti.karte.freiePlaetze !== depart.freiePlaetze + 1)
      return { statut: "FAIL",
        lu: { vorbedingung, vorher: depart.freiePlaetze, nachher: parti.karte.freiePlaetze, karte: parti.karte.txt },
        grund: `« ${name} » a bien quitte la liste des passagers mais la pastille des places libres n a pas gagne exactement une unite (${depart.freiePlaetze} avant, ${parti.karte.freiePlaetze} apres)` };

    await ruhe(page);
    return { statut: "PASS", lu: {
      vorbedingung,
      fahrt: pret.marke, fahrer: parti.karte.fahrer,
      ausgestiegen: name,
      mitfahrer_vorher: depart.mitfahrer, mitfahrer_nachher: parti.karte.mitfahrer,
      plaetze_vorher: `${depart.freiePlaetze} (${depart.platzFarbe})`,
      plaetze_nachher: `${parti.karte.freiePlaetze} (${parti.karte.platzFarbe})`,
      knopf_verschwunden: !parti.karte.knoepfe.some((t) => t.includes(name)),
      toast, dauer_s: parti.dauer_s, klick: clic.rect,
      bord_sitzt_nicht_im_auto: "non jouable depuis cet ecran : le bouton « ↩ <nom> » n est rendu que pour les hommes effectivement a bord (FahrgemeinschaftBereich.jsx l.383-395), il disparait avec le passager ; le refus « Sitzt nicht in diesem Auto. » ne s atteint donc que par une vue perimee ou un double clic",
      karte: parti.karte.txt,
      keine_fremde_daten: "la Fahrt et son passager appartiennent a ce lot",
    } };
  },

  // ------------------------------------------------------------
  //  S146 · Fahrten › 🗑 Fahrt löschen
  //
  //  La fiche demande deux preuves, et ce lot les prend toutes les deux :
  //  la carte DISPARAIT du tableau du jour, et elle REAPPARAIT dans le pli
  //  « 🗑 Papierkorb » avec le nom de celui qui a supprime et le motif
  //  saisi. Une Fahrt n est jamais effacee sec : c est une preuve. Le motif
  //  est obligatoire et la boite le reclame — on l ecrit, on attend que le
  //  bouton s ouvre, et on ne relit qu apres la fermeture de la boite.
  // ------------------------------------------------------------
  "fg-fahrt-loeschen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumTag(page, o, tagVon(g));
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };

    const pret = await sorgeFuerFahrt(page, o, g, "LOESCHEN", { plaetze: 2, versatz: 2 });
    if (!pret.ok) return { statut: "BLOCKED", lu: { versuche: pret.versuche }, grund: pret.grund };

    const korbVorher = (await papierkorbOeffnen(page)).da ? (await warten(400), await papierkorbLesen(page)) : { da: false, zeilen: [] };
    const grundText = motiv(g, "Loeschung");

    const r = await loeschenTun(page, pret.marke, grundText);
    if (!r.ok)
      return { statut: r.abgebrochen || r.blockiert || !r.frage ? "BLOCKED" : "FAIL",
        lu: { vorbedingung: pret.vorbedingung, frage: r.frage, toast: r.toast, gesehen: r.gesehen },
        grund: r.grund };

    // « Réapparaît dans l onglet Fahrten › Papierkorb » : le pli est ferme
    // par defaut, et un `<details>` ferme rend « » a `innerText`.
    const pli = await papierkorbOeffnen(page);
    if (!pli.da)
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, frage: r.frage, toast: r.toast },
        grund: `la Fahrt a quitte le tableau du jour mais aucun pli « 🗑 Papierkorb » n est rendu : ${pli.grund} — une Fahrt supprimee doit aller dans une VRAIE corbeille (repository.js l.206-232), jamais partir dans un filter sec` };
    await warten(600);
    const korb = await papierkorbLesen(page);
    const ligne = (korb && korb.zeilen || []).find((z) => z.haupt.includes(pret.marke));
    if (!ligne)
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, korb, frage: r.frage, toast: r.toast },
        grund: `la Fahrt « ${pret.marke} » a quitte le tableau du jour mais ne se relit pas dans la corbeille (${korb ? korb.zeilen.length : 0} ligne(s) lue(s))` };
    if (!ligne.spur.includes(grundText))
      return { statut: "FAIL",
        lu: { vorbedingung: pret.vorbedingung, ligne, frage: r.frage },
        grund: `la ligne de la corbeille ne porte pas le motif saisi (« ${grundText} ») : sa sous-ligne dit « ${ligne.spur} »` };

    await ruhe(page);
    return { statut: "PASS", lu: {
      vorbedingung: pret.vorbedingung,
      fahrt: pret.marke, fahrer: pret.karte.fahrer,
      frage: r.frage ? r.frage.txt : null,
      motif_pose: grundText,
      verschwunden_aus_dem_tag: true,
      papierkorb_vorher: (korbVorher && korbVorher.zeilen || []).length,
      papierkorb_nachher: korb.zeilen.length,
      papierkorb_zeile: ligne.txt,
      papierkorb_spur: ligne.spur,
      wiederherstellbar: ligne.hatKnopf,
      toast: r.toast, dauer_s: r.dauer_s, klick: r.rect,
      keine_fremde_daten: "la Fahrt supprimee a ete posee par ce lot sous sa propre marque ; aucune Fahrt de la campagne n est touchee",
      rest: "elle reste a la corbeille apres le lauf ; un rejeu la remonte par sa propre porte au lieu d en fabriquer une seconde",
    } };
  },

  // ------------------------------------------------------------
  //  S146 · Fahrten › Papierkorb › ↩ Wiederherstellen
  //
  //  « La Fahrt revient TELLE QU ELLE ETAIT — conducteur, passagers et
  //  vehicule compris. » On rend cette phrase mesurable : avant de
  //  supprimer, ce lot fait monter un passager dans SA Fahrt, et la preuve
  //  du retour est que le conducteur ET ce passager sont la.
  //  AU REJEU — le mode NORMAL de ce lot — la Fahrt dort deja a la
  //  corbeille : il n y a pas de carte d avant a comparer, et une preuve de
  //  simple PRESENCE serait vraie meme si le magasin rendait une Fahrt vide
  //  de ses passagers. La ligne de la corbeille porte alors la preuve :
  //  « {baustelle} · {fahrerName} · {n} 👥 » (l.497-498), lue AVANT le
  //  geste, et le retour doit rendre exactement ce conducteur et ce compte.
  //  Si cette ligne n est pas lisible, l ancre rend BLOCKED : elle ne rend
  //  pas un vert sur la seule reapparition de la carte.
  //  Le bord de la fiche (« Refus si le mois est clos ») est lu au toast :
  //  octobre est ouvert, mais si le magasin refusait, le motif serait rendu
  //  tel quel en BLOCKED.
  // ------------------------------------------------------------
  "fg-fahrt-wiederherstellen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumTag(page, o, tagVon(g));
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };

    const m = marke(g, "WIEDER");
    const tag = tagVon(g);
    let vorbedingung = "";
    let vorherKarte = null;

    // Si notre Fahrt dort deja a la corbeille (rejeu interrompu), on la
    // prend telle quelle. Sinon on la fabrique et on la supprime : les deux
    // gestes portent sur NOTRE objet.
    const pli0 = await papierkorbOeffnen(page);
    let dansKorb = false;
    if (pli0.da) {
      await warten(400);
      const k0 = await papierkorbLesen(page);
      dansKorb = (k0 && k0.zeilen || []).some((z) => z.haupt.includes(m));
      if (dansKorb) vorbedingung = "la Fahrt de ce lot etait deja a la corbeille (lauf precedent) : elle en est remontee sans rien fabriquer de plus";
    }

    if (!dansKorb) {
      const pret = await sorgeFuerFahrt(page, o, g, "WIEDER", { plaetze: 2, versatz: 4 });
      if (!pret.ok) return { statut: "BLOCKED", lu: { versuche: pret.versuche }, grund: pret.grund };
      vorbedingung = pret.vorbedingung;
      vorherKarte = pret.karte;

      if (!vorherKarte.mitfahrer.length) {
        const wer = await passagierWaehlen(page, m, vorherKarte, 9);
        if (wer.ok) {
          const monte = await einsteigenTun(page, m, wer.name);
          if (monte.ok) {
            vorherKarte = monte.karte;
            vorbedingung = `${vorbedingung} ; « ${wer.name} » y est monte (geste de ce lot) pour que le retour puisse etre mesure sur le conducteur ET un passager`;
          }
        }
      }
      const weg = await loeschenTun(page, m, motiv(g, "Vorbedingung Wiederherstellung"));
      if (!weg.ok)
        return { statut: "BLOCKED", lu: { vorbedingung, frage: weg.frage, toast: weg.toast },
          grund: `impossible de mettre la Fahrt de ce lot a la corbeille pour offrir une restauration : ${weg.grund}` };
      vorbedingung = `${vorbedingung} ; puis elle a ete mise a la corbeille par sa propre porte (motif « ${motiv(g, "Vorbedingung Wiederherstellung")} »)`;
    }

    const grundText = motiv(g, "Wiederherstellung");
    const r = await wiederherstellenTun(page, m, grundText);
    if (!r.ok) {
      const gesperrt = /geschlossen|Monatsabschluss/i.test(String(r.toast || r.grund || ""));
      return { statut: gesperrt || r.abgebrochen || r.blockiert || !r.frage ? "BLOCKED" : "FAIL",
        lu: { vorbedingung, korb: r.korb, frage: r.frage, toast: r.toast },
        grund: gesperrt
          ? `le magasin refuse la restauration parce que le mois du jour de la Fahrt est CLOS : « ${r.toast} » (repository.js l.320-330 : la Statistik a compte ce mois-la sans cette Fahrt)`
          : r.grund };
    }

    const revenu = r.karte;
    if (vorherKarte) {
      if (revenu.fahrer !== vorherKarte.fahrer)
        return { statut: "FAIL",
          lu: { vorbedingung, vorher: vorherKarte.txt, nachher: revenu.txt },
          grund: `la Fahrt est revenue avec un autre conducteur (« ${vorherKarte.fahrer} » avant, « ${revenu.fahrer} » apres) : elle ne revient pas telle qu elle etait` };
      const manquants = vorherKarte.mitfahrer.filter((x) => !revenu.mitfahrer.includes(x));
      if (manquants.length)
        return { statut: "FAIL",
          lu: { vorbedingung, mitfahrer_vorher: vorherKarte.mitfahrer, mitfahrer_nachher: revenu.mitfahrer },
          grund: `la Fahrt est revenue sans ${manquants.length} de ses passagers (${JSON.stringify(manquants)}) : la fiche promet « mit Fahrer und Mitfahrern »` };
    }

    // ============================================================
    //  LA PROMESSE DE LA FICHE SE MESURE AUSSI AU REJEU.
    //
    //  Quand la Fahrt de ce lot dormait DEJA a la corbeille en arrivant — le
    //  mode NORMAL des le deuxieme lauf du meme jour — il n y a pas de carte
    //  d avant a comparer, et les deux assertions ci-dessus sont sautees en
    //  entier : il ne resterait qu une preuve de PRESENCE, vraie meme si le
    //  magasin rendait une Fahrt vide de ses passagers. La ligne de la
    //  corbeille, elle, porte le conducteur et le COMPTE de passagers : c est
    //  la preuve, et elle a ete lue AVANT la restauration.
    // ============================================================
    const korbZeile = ((r.korbVorher && r.korbVorher.zeilen) || []).find((z) => z.haupt.includes(m)) || null;
    const treue = korbZeile && korbZeile.fahrer && Number.isFinite(korbZeile.mitfahrerZahl) ? korbZeile : null;
    if (!vorherKarte && !treue)
      return { statut: "BLOCKED",
        lu: { vorbedingung, karte: revenu.txt, korb_zeile: korbZeile },
        grund: `la Fahrt est bien revenue dans le tableau du jour, mais la ligne de la corbeille lue avant le geste ne rend ni conducteur ni compte de passagers exploitables (« ${korbZeile ? korbZeile.kern : "ligne introuvable"} ») : la phrase de la fiche — « Die Fahrt kehrt genau so zurueck, wie sie war — mit Fahrer und Mitfahrern » — ne peut pas etre mesuree, et ce lot ne rend pas un vert sur la seule presence de la carte` };
    if (treue) {
      if (revenu.fahrer !== treue.fahrer)
        return { statut: "FAIL",
          lu: { vorbedingung, korb_zeile: treue.kern, fahrer_im_papierkorb: treue.fahrer, fahrer_zurueck: revenu.fahrer, karte: revenu.txt },
          grund: `la corbeille annoncait le conducteur « ${treue.fahrer} » et la Fahrt revient avec « ${revenu.fahrer} » : elle ne revient pas telle qu elle etait` };
      if (revenu.mitfahrer.length !== treue.mitfahrerZahl)
        return { statut: "FAIL",
          lu: { vorbedingung, korb_zeile: treue.kern, mitfahrer_zahl_im_papierkorb: treue.mitfahrerZahl,
            mitfahrer_zurueck: revenu.mitfahrer, karte: revenu.txt },
          grund: `la corbeille annoncait ${treue.mitfahrerZahl} passager(s) et la Fahrt revient avec ${revenu.mitfahrer.length} (${JSON.stringify(revenu.mitfahrer)}) : la fiche promet « mit Fahrer und Mitfahrern »` };
    }

    await warten(600);
    const korbNachher = await papierkorbLesen(page);
    const encore = korbNachher && korbNachher.da
      && korbNachher.zeilen.some((z) => z.haupt.includes(m));
    if (encore)
      return { statut: "FAIL",
        lu: { vorbedingung, karte: revenu.txt, korb: korbNachher },
        grund: "la Fahrt est de retour dans le tableau du jour ET toujours a la corbeille : elle existe en double" };

    await ruhe(page);
    return { statut: "PASS", lu: {
      vorbedingung,
      fahrt: m, tag,
      frage: r.frage ? r.frage.txt : null,
      motif_pose: grundText,
      zurueck_im_tag: true,
      fahrer: revenu.fahrer,
      treue_geprueft: treue
        ? `la ligne de la corbeille annoncait « ${treue.fahrer} » et ${treue.mitfahrerZahl} passager(s) : la Fahrt revient avec exactement cela`
        : "mesuree sur la carte d avant la suppression (conducteur et passagers nommes)",
      papierkorb_zeile_vorher: treue ? treue.kern : null,
      mitfahrer_vorher: vorherKarte ? vorherKarte.mitfahrer
        : `la Fahrt etait deja a la corbeille en arrivant : la fidelite est mesuree sur la ligne de la corbeille (${treue ? treue.mitfahrerZahl : "?"} passager(s), conducteur « ${treue ? treue.fahrer : "?"} »)`,
      mitfahrer_nachher: revenu.mitfahrer,
      plaetze: `${revenu.freiePlaetze} (${revenu.platzFarbe})`,
      aus_dem_papierkorb_verschwunden: !encore,
      papierkorb_nachher: korbNachher && korbNachher.da ? korbNachher.zeilen.length : 0,
      toast: r.toast, dauer_s: r.dauer_s, klick: r.rect,
      karte: revenu.txt,
      keine_fremde_daten: "la Fahrt restauree a ete posee, remplie et supprimee par ce lot ; aucune Fahrt de la campagne n est remontee de la corbeille",
    } };
  },

  // ------------------------------------------------------------
  //  S147 · Nicht optimiert › doublons, voitures vides, conflit Kraftstoff
  //
  //  Cette fonction ne pose rien : elle MONTRE (« Purement indicatif —
  //  aucun garde-fou, aucune ecriture sur les Fahrten elles-memes depuis
  //  cet ecran »). Un ecran atteint et relu suffirait donc a un PASS, mais
  //  un ecran vide ne prouverait pas que le module CALCULE. Ce lot lui
  //  donne donc de quoi calculer, avec ses propres donnees : DEUX Fahrten
  //  vers la MEME Baustelle marquee, deux conducteurs differents, aucun
  //  passager. `zusammenlegungsVorschlaege` et `leerfahrten` (logic.js
  //  l.62-111) doivent alors rendre, en toutes lettres et en allemand non
  //  traduit, une proposition de fusion « … 2 Personen in 2 Autos — 1
  //  würde(n) reichen » et deux voitures qui roulent a vide.
  //
  //  La relance carburant, elle, n a PAS de bouton : la cloche
  //  « Kraftstoff-Anfragen prüfen » part toute seule dans un `useEffect`
  //  (FgNichtOptimiert.jsx l.17-26) des que l ecran se rend avec un
  //  conflit. Ce lot ne fabrique aucun conflit — il faudrait une
  //  Fahrgemeinschaft CONFIRMEE du monde et des Anfragen de carburant du
  //  monde — et il rapporte ce que l ecran porte.
  // ------------------------------------------------------------
  "fg-nicht-optimiert": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumTag(page, o, tagVon(g));
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };

    // LES DEUX FAHRTEN PORTENT LE MEME NOM DE CHANTIER, ET C EST LE POINT.
    // `zusammenlegungsVorschlaege` et `leerfahrten` groupent par Baustelle
    // NORMALISEE (logic.js l.64 et l.104) : deux marques differentes ne se
    // rencontreraient jamais. Les deux cartes sont donc indiscernables par
    // leur titre, et ce lot les COMPTE au lieu de les chercher.
    const m = marke(g, "OPTIMIERUNG");

    // L etat de l ecran AVANT que ce lot ne lui donne de quoi calculer.
    const vorher = await (async () => {
      const v = await volet(page, VOLET.nichtOptimiert, SEKTION.nichtOptimiert);
      if (!v.ok) return { ok: false, grund: v.grund };
      return { ok: true, etat: await nichtOptimiertLesen(page) };
    })();
    if (!vorher.ok) return { statut: "BLOCKED", grund: vorher.grund };

    // Les deux Fahrten de ce lot, sur SA Baustelle. La seconde exige le
    // motif du deuxieme vehicule (`MEHRFAHRZEUG_PFLICHT`) : c est la garde
    // du Bloc 25, et le champ n apparait qu une fois le chantier tape.
    const zurueck = await volet(page, VOLET.fahrten, SEKTION.fahrten);
    if (!zurueck.ok) return { statut: "BLOCKED", grund: zurueck.grund };
    const t = await tagSetzen(page, tagVon(g));
    if (!t.ok) return { statut: "BLOCKED", grund: t.grund };

    const liste0 = await fahrtenLesen(page);
    if (liste0 === null) return { statut: "BLOCKED", grund: "la section des Fahrten (🚗) n est pas rendue" };
    const fabrique = [];
    const meine0 = (liste0 || []).filter((f) => f.name.includes(m));
    let fahrerA = meine0[0] ? meine0[0].fahrer : null;
    let fahrerB = meine0[1] ? meine0[1].fahrer : null;

    if (meine0.length < 1) {
      const a = await fahrtAnlegen(page, { marke: m, plaetze: 2, abfahrt: "06:30",
        ort: `${PRAEFIX} Treffpunkt A`, kandidaten: fahrerListe(6), zielAnzahl: 1 });
      if (!a.ok) return { statut: "BLOCKED", lu: { versuche: a.versuche }, grund: `la premiere Fahrt de ce lot n a pas pu etre posee : ${a.grund}` };
      fahrerA = a.fahrer || ((await fahrtenLesen(page) || []).find((f) => f.name.includes(m)) || {}).fahrer || null;
      fabrique.push(`${m} (1)`);
    }
    if (meine0.length < 2) {
      // Deux conducteurs DIFFERENTS : un meme homme dans deux voitures ferait
      // apparaitre un « doppelt » qui n est pas l objet de cette mesure. Ce
      // filtre compare deux NOMS NUS : `fahrerListe` en rend, et `fahrer` en
      // rend aussi depuis que la carte se lit dans son `<b>` et non dans le
      // texte de la puce, ou le mot traduit « Fahrer: » restait colle au nom
      // et rendait ce filtre parfaitement mort.
      // Et la seconde Fahrt vers un chantier deja desservi exige le motif du
      // deuxieme vehicule (Bloc 25, MEHRFAHRZEUG_PFLICHT) : le champ n existe
      // qu une fois le nom du chantier tape, et il est rempli la.
      const kand = fahrerListe(6).filter((x) => x !== fahrerA);
      const b = await fahrtAnlegen(page, { marke: m, plaetze: 2, abfahrt: "06:45",
        ort: `${PRAEFIX} Treffpunkt B`, kandidaten: kand, zielAnzahl: 2,
        mehrfahrzeugGrund: motiv(g, "zweites Fahrzeug fuer die Messung") });
      if (!b.ok) return { statut: "BLOCKED", lu: { versuche: b.versuche }, grund: `la seconde Fahrt de ce lot n a pas pu etre posee : ${b.grund}` };
      const meine1 = (await fahrtenLesen(page) || []).filter((f) => f.name.includes(m));
      fahrerB = b.fahrer || (meine1[1] ? meine1[1].fahrer : null);
      fabrique.push(`${m} (2)`);
    }
    await ruhe(page);

    // LE MONTAGE SE VERIFIE AVANT DE MESURER DESSUS. Si les deux Fahrten de ce
    // lot portent le MEME conducteur — un lauf precedent a pu les poser ainsi —
    // `doppelFahrer` fabrique une ligne rouge « doppelt » qui n est pas un
    // defaut de l application mais un artefact de la recette, et le rapport la
    // ferait lire comme un defaut. On ne mesure pas sur un montage pollue, et
    // on ne supprime rien pour le nettoyer : on le dit.
    const meineEnd = (await fahrtenLesen(page) || []).filter((f) => f.name.includes(m));
    if (meineEnd.length >= 2) { fahrerA = meineEnd[0].fahrer || fahrerA; fahrerB = meineEnd[1].fahrer || fahrerB; }
    if (meineEnd.length >= 2 && meineEnd[0].fahrer && meineEnd[0].fahrer === meineEnd[1].fahrer)
      return { statut: "BLOCKED",
        lu: { fabrique, fahrerA, fahrerB, karten: meineEnd.map((f) => f.txt.slice(0, 160)) },
        grund: `les deux Fahrten de ce lot vers « ${m} » portent le MEME conducteur (« ${meineEnd[0].fahrer} ») : « doppelFahrer » (logic.js l.42-56) rendrait une ligne rouge fabriquee par la recette elle-meme, et la mesure des voitures vides et de la fusion se lirait sur un montage pollue. Ces deux Fahrten appartiennent a ce lot : l une d elles peut etre supprimee au pupitre pour que le prochain lauf la repose avec un autre conducteur` };

    const v2 = await volet(page, VOLET.nichtOptimiert, SEKTION.nichtOptimiert);
    if (!v2.ok) return { statut: "BLOCKED", grund: v2.grund };

    // L ecran recalcule a chaque rendu : on attend le FAIT, pas une duree.
    let nachher = null;
    const fin = Date.now() + 30000;
    for (;;) {
      nachher = await nichtOptimiertLesen(page);
      const z = (nachher && nachher.zeilen || []);
      if (z.some((x) => x.art === "zusammenlegen" && x.text.includes(m))
        && z.filter((x) => x.art === "leerfahrt" && x.text.includes(m)).length >= 2) break;
      if (Date.now() >= fin) break;
      await warten(800);
    }
    if (!nachher) return { statut: "BLOCKED", grund: "la section « 🧐 Nicht optimiert » n est pas rendue" };

    const zeilen = nachher.zeilen || [];
    const fusion = zeilen.find((x) => x.art === "zusammenlegen" && x.text.includes(m));
    const leer = zeilen.filter((x) => x.art === "leerfahrt" && x.text.includes(m));
    const konflikte = zeilen.filter((x) => x.art === "kraftstoff");
    const doppelt = zeilen.filter((x) => x.art === "doppelt");

    if (!fusion)
      return { statut: "FAIL",
        lu: { vorher: vorher.etat, nachher, fabrique, fahrerA, fahrerB },
        grund: `deux Fahrten de ce lot roulent vers « ${m} » le meme jour, chacune avec deux places, et l ecran ne propose AUCUNE fusion : ni ligne bleue portant ce chantier parmi les ${zeilen.length} ligne(s) lues` };
    if (leer.length < 2)
      return { statut: "FAIL",
        lu: { vorher: vorher.etat, nachher, fabrique, leerfahrten: leer },
        grund: `les deux Fahrten de ce lot partent sans passager et l ecran n en signale que ${leer.length} comme roulant a vide (attendu : 2)` };

    return { statut: "PASS", lu: {
      vorbedingung: fabrique.length
        ? `ce lot a pose ses deux propres Fahrten (${fabrique.join(" et ")}), conducteurs « ${fahrerA} » et « ${fahrerB} », pour donner a l ecran de quoi calculer ; aucune Fahrt du monde n est touchee`
        : "aucune : les deux Fahrten de ce lot etaient deja a l ecran (rejeu)",
      kopf_vorher: vorher.etat ? vorher.etat.kopf : null,
      kopf_nachher: nachher.kopf,
      zusammenlegung: { chip: fusion.chip, text: fusion.text, wert: fusion.wert },
      leerfahrten: leer.map((x) => ({ chip: x.chip, text: x.text })),
      doppelfahrer: doppelt.map((x) => x.text),
      kraftstoff_konflikte: konflikte.length
        ? konflikte.map((x) => x.text)
        : "aucun conflit carburant a l ecran ce jour-la : ce lot n en fabrique pas, il faudrait une Fahrgemeinschaft confirmee du monde et ses Anfragen de carburant",
      relance_kraftstoff: "la fiche annonce « un bouton envoie une cloche Kraftstoff-Anfragen prüfen » ; il n existe AUCUN bouton dans FgNichtOptimiert.jsx : la cloche part toute seule dans le useEffect l.17-26 des que l ecran se rend avec un conflit (porte directe notificationsRepository.sendeAlle, id deterministe fg-kstoff:<jour>:<chantier>, destinataire dispo:kraftstoff). Divergence document/ecran portee au rapport",
      karten_der_tagesuebersicht: (nachher.karten || []).length,
      keine_schreibung: "cet ecran n ecrit rien sur les Fahrten : les quatre familles sont des fonctions pures de logic.js",
    } };
  },

  // ------------------------------------------------------------
  //  S147 · Probleme › Klären
  //
  //  Aucune porte d ecran ne fabrique un cas sans toucher un objet du
  //  monde (voir l en-tete de ce lot). Ce geste se joue donc sur un cas
  //  OUVERT trouve a l ecran, et il le REMET ensuite dans l etat ou il l a
  //  trouve par la porte symetrique. La preuve du geste est prise AVANT la
  //  remise : le cas quitte la file « offen », le compteur de l en-tete
  //  perd exactement une unite, et le cas se relit sous le jeton vert
  //  « ✓ Geklärt » quand la liste des clarifies le rend (elle n en montre
  //  que les huit derniers, ce qui n est jamais une preuve d absence).
  //  MAIS LE STATUT, LUI, EST CELUI DE LA REMISE : un cas de la campagne
  //  laisse « geklärt » rend FAIL, quelle qu ait ete la qualite de la
  //  mesure. Et la cible n est jamais « le dernier cas ouvert » : c est le
  //  cas ouvert le plus recent dont le LIBELLE est unique a l ecran, sans
  //  quoi le chemin de retour serait aveugle.
  // ------------------------------------------------------------
  "fg-problem-klaeren": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumBereich(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.probleme, SEKTION.probleme);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const vorher = await problemeLesen(page);
    if (!vorher) return { statut: "BLOCKED", grund: "la section « ⚠ » des Probleme n est pas rendue" };
    if (!vorher.offen.length)
      return { statut: "BLOCKED", lu: { kopf: vorher.kopf, geklaert: vorher.geklaert.length },
        grund: "aucun cas OUVERT a l ecran, et ce lot n a pas le droit d en fabriquer un : les trois portes qui creent un Problem passent toutes par un objet du monde (« ⚠ Problem melden » bascule une Fahrgemeinschaft confirmee en « Problem », « ↩ Durchführung zurücknehmen » defait un constat, « Analyse aktualisieren » ecrase les Vorschläge du jour). Rouvrir un cas deja « geklärt » trouve a l ecran est exclu par la meme regle" };

    // ============================================================
    //  LE CHEMIN DE RETOUR SE VERIFIE AVANT DE PARTIR.
    //
    //  La liste des cas clarifies ne rend QUE les huit derniers
    //  (FgProbleme.jsx l.92, `.slice(-8).reverse()`), et le bouton
    //  « ↺ wieder öffnen » ne vit que sur une ligne RENDUE. Si l ecran en
    //  porte deja huit, rien ne garantit que le cas clarifie par ce lot y
    //  serait rendu — donc rien ne garantit que ce lot pourrait le REMETTRE
    //  dans l etat ou il l a trouve. On n y va pas : un BLOCKED honnete vaut
    //  infiniment mieux qu un cas du monde laisse clarifie.
    //  En dessous de huit lignes rendues, le total des cas clarifies EST ce
    //  nombre : apres le notre ils tiennent tous dans la liste, et le retour
    //  est certain.
    // ============================================================
    if (vorher.geklaert.length >= 8)
      return { statut: "BLOCKED",
        lu: { kopf: vorher.kopf, offen: vorher.offen.length, geklaert_gerendert: vorher.geklaert.length },
        grund: "la liste des cas clarifies rend deja huit lignes (FgProbleme.jsx l.92 n en montre que huit) : un cas clarifie par ce lot pourrait n y pas apparaitre, et son bouton « ↺ wieder öffnen » serait hors d atteinte. Ce lot refuse de clarifier un cas du monde sans chemin de retour certain" };

    // La cible est le cas ouvert le plus recent dont le LIBELLE est unique a
    // l ecran (voir `sicheresZiel`) : sans cette unicite, le chemin de retour
    // est aveugle et le « ↺ » rouvrirait peut-etre un cas du monde. Le choix
    // ne sert qu a prendre une cible, jamais de preuve.
    const cible = sicheresZiel(vorher);
    if (!cible)
      return { statut: "BLOCKED",
        lu: { kopf: vorher.kopf, offen: vorher.offen.length, geklaert_gerendert: vorher.geklaert.length,
          libelles: vorher.offen.map((p) => p.text.slice(0, 80)) },
        grund: "chacun des cas ouverts partage son libelle avec un autre cas rendu a l ecran (autre ligne ouverte, ou ligne deja clarifiee) : deux Fahrgemeinschaften differentes emettent sans effort le meme texte, et la liste des clarifies ne rend pas la sous-ligne qui les distingue (FgProbleme.jsx l.93). Clarifier dans ces conditions reviendrait a risquer d eteindre puis de rouvrir un cas du monde pris au hasard : ce lot refuse" };
    if (!cible.hatKnopf)
      return { statut: "BLOCKED", lu: { cible },
        grund: "le cas ouvert choisi ne porte aucun bouton « ✓ klären » ouvert" };

    const loesung = motiv(g, "Klaerung");
    const rueckMotiv = motiv(g, "Ruecknahme der Testklaerung — Fall wieder wie vorgefunden");
    const r = await klaerenTun(page, cible, loesung);
    if (!r.ok) {
      // La porte a pu mordre SANS que la relecture l ait vu a temps : on ne
      // conclut jamais « rien n a ete ecrit » sans avoir relu l ecran.
      const rettung = await wiederOeffnenSicherstellen(page, cible, rueckMotiv);
      if (!rettung.ok)
        return { statut: "FAIL",
          lu: { cible, etat: r.etat, frage: r.frage, toast: r.toast, gesehen: r.gesehen,
            remise_spuren: rettung.spuren },
          grund: `${r.grund} — ET LE MONDE N EST PAS DANS L ETAT OU CE LOT L A TROUVE : le cas « ${cible.text.slice(0, 120)} » ne se relit pas dans la file « offen » apres ${rettung.versuche} tentative(s) de reouverture (${rettung.spuren.join(" ; ")}). A rouvrir au pupitre` };
      return { statut: r.mehrdeutig || r.abgebrochen || r.blockiert || !r.frage ? "BLOCKED" : "FAIL",
        lu: { cible, etat: r.etat, frage: r.frage, toast: r.toast, gesehen: r.gesehen,
          welt_unveraendert: "le cas a ete relu dans la file « offen » : il est bien dans l etat ou ce lot l a trouve" },
        grund: r.grund };
    }

    // LA MESURE EST PRISE ICI, ELLE N EST JUGEE QU APRES LA REMISE EN ETAT.
    // Rendre FAIL sur un defaut de l ECRAN avant d avoir rouvert le cas
    // laisserait un cas de la campagne eteint pour de bon : le defaut serait
    // dit, et la donnee perdue quand meme.
    const nach = r.etat;
    const zaehlerFalsch = Number.isFinite(vorher.offenZahl) && Number.isFinite(nach.offenZahl)
      && nach.offenZahl !== vorher.offenZahl - 1;
    const imGeklaert = nach.geklaert.find((p) => p.text === cible.text) || null;
    const jetonFalsch = !!(imGeklaert && imGeklaert.chipFarbe !== "green");

    // ---- LA REMISE EN ETAT : le cas repart « offen », comme trouve ----
    //
    //  ELLE PORTE LE VERDICT. Un cas de la campagne laisse « geklärt » est une
    //  donnee du monde eteinte : aucune mesure reussie ne la rachete, et un
    //  PASS qui la signale dans une ligne de `lu` ne serait qu un mensonge de
    //  plus (un lecteur trie sur le statut).
    const retour = await wiederOeffnenSicherstellen(page, cible, rueckMotiv);
    await ruhe(page);
    const endlich = await problemeLesen(page);
    const wiederOffen = !!(endlich && endlich.offen.some((p) => p.text === cible.text));
    if (!wiederOffen)
      return { statut: "FAIL",
        lu: { cible, fall: cible.text.slice(0, 200), loesung_gepostet: loesung,
          kopf_vorher: vorher.kopf, kopf_nachher: nach.kopf,
          gemessen: "le geste lui-meme a ete mesure : le cas a quitte la file « offen » et son jeton est vert",
          remise_versuche: retour.versuche, remise_spuren: retour.spuren,
          etat: endlich },
        grund: `la mesure a reussi mais le cas du monde « ${cible.text.slice(0, 120)} » est reste « geklärt » apres ${retour.versuche} tentative(s) de reouverture (${retour.spuren.join(" ; ")}) : le monde n est pas dans l etat ou ce lot l a trouve. A rouvrir au pupitre avec le motif « ${rueckMotiv} »` };

    // Le cas est rouvert : les defauts de la MESURE peuvent maintenant etre
    // rendus sans laisser une donnee du monde derriere eux.
    if (zaehlerFalsch)
      return { statut: "FAIL",
        lu: { cible, kopf_vorher: vorher.kopf, kopf_nachher: nach.kopf, remise_geprueft: true },
        grund: `le cas a quitte la file « offen » mais le compteur de l en-tete n a pas perdu exactement une unite (${vorher.offenZahl} avant, ${nach.offenZahl} apres)` };
    if (jetonFalsch)
      return { statut: "FAIL",
        lu: { cible, zeile: imGeklaert, remise_geprueft: true },
        grund: `le cas se relit dans la liste des clarifies mais son jeton n est pas vert (« ${imGeklaert.chip} », classe « ${imGeklaert.chipFarbe} »)` };

    return { statut: "PASS", lu: {
      vorbedingung: "aucun cas n a ete fabrique : ce lot n a aucune porte pour creer un Problem sans toucher un objet du monde",
      fall: cible.text.slice(0, 200), typ: cible.chip,
      frage: r.frage ? r.frage.txt : null,
      loesung_gepostet: loesung,
      aus_der_offenen_liste_verschwunden: true,
      kopf_vorher: vorher.kopf, kopf_nachher: nach.kopf,
      offen_vorher: vorher.offenZahl, offen_nachher: nach.offenZahl,
      in_der_geklaert_liste: imGeklaert
        ? { chip: imGeklaert.chip, farbe: imGeklaert.chipFarbe, text: imGeklaert.text.slice(0, 160) }
        : "non rendue : la liste des clarifies ne montre que les huit derniers (FgProbleme.jsx l.92), ce qui n est jamais une preuve d absence",
      keine_glocke: "la fiche le dit : la clarification ne pose aucune cloche (repository.js l.1335-1344)",
      toast: r.toast, dauer_s: r.dauer_s, klick: r.rect,
      wiederhergestellt: `le cas a ete ROUVERT aussitot apres la mesure et il a ete RELU dans la file « offen » : le monde est dans l etat ou ce lot l a trouve (motif « ${rueckMotiv} », ${retour.versuche} tentative(s))`,
      remise_geprueft: true,
      remise_spuren: retour.spuren,
    } };
  },

  // ------------------------------------------------------------
  //  S147 · Probleme › ↺ Wieder öffnen
  //
  //  On ne rouvre JAMAIS un cas deja clarifie trouve a l ecran : ce serait
  //  rouvrir un objet du monde. Ce lot clarifie lui-meme un cas OUVERT
  //  (precondition marquee a son nom), puis joue la reouverture — qui est
  //  justement ce qui rend son etat d origine. La preuve du geste est la
  //  meme que ce que la fiche promet : « Retour dans la file offen ».
  //  LA PRECONDITION EST LE VRAI DANGER DE CETTE ANCRE : entre les deux
  //  gestes il y a une boite a motif obligatoire et un bouton « ↺ » qui
  //  n existe que pour un compte qui ecrit. Tous les chemins de sortie —
  //  succes, echec de la clarification, echec de la reouverture — passent
  //  donc par la meme remise en etat, qui relit l ecran avant de conclure
  //  et reessaie ; et un cas du monde reste « geklärt » rend FAIL.
  //  « Idempotent, sans trace, si deja offen » : la porte rend le cas tel
  //  quel sans rien ecrire, et l ecran ne propose alors plus le bouton — on
  //  le dit au lieu de le mimer.
  // ------------------------------------------------------------
  "fg-problem-wieder-oeffnen": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumBereich(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.probleme, SEKTION.probleme);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const vorher = await problemeLesen(page);
    if (!vorher) return { statut: "BLOCKED", grund: "la section « ⚠ » des Probleme n est pas rendue" };
    if (!vorher.offen.length)
      return { statut: "BLOCKED", lu: { kopf: vorher.kopf, geklaert: vorher.geklaert.length },
        grund: "aucun cas OUVERT a clarifier pour fabriquer la precondition, et les cas deja « geklärt » de l ecran appartiennent au monde : les rouvrir serait rouvrir un objet trouve. Ce lot n a par ailleurs aucune porte pour creer un Problem sans toucher une Fahrgemeinschaft confirmee ou un constat de la campagne" };

    // Le meme garde-fou que pour la clarification, et pour la meme raison :
    // ce lot clarifie un cas du MONDE pour fabriquer sa precondition. Si la
    // liste des clarifies est deja pleine (huit lignes rendues), le cas
    // pourrait n y pas apparaitre — et le geste de cette ancre, qui est
    // justement ce qui rend son etat d origine, serait hors d atteinte.
    if (vorher.geklaert.length >= 8)
      return { statut: "BLOCKED",
        lu: { kopf: vorher.kopf, offen: vorher.offen.length, geklaert_gerendert: vorher.geklaert.length },
        grund: "la liste des cas clarifies rend deja huit lignes (FgProbleme.jsx l.92 n en montre que huit) : le cas clarifie pour fabriquer la precondition pourrait n y pas apparaitre, et son bouton « ↺ wieder öffnen » serait hors d atteinte — le cas du monde resterait clarifie. Ce lot refuse ce risque" };

    const cible = sicheresZiel(vorher);
    if (!cible)
      return { statut: "BLOCKED",
        lu: { kopf: vorher.kopf, offen: vorher.offen.length, geklaert_gerendert: vorher.geklaert.length,
          libelles: vorher.offen.map((p) => p.text.slice(0, 80)) },
        grund: "chacun des cas ouverts partage son libelle avec un autre cas rendu a l ecran : la liste des clarifies ne rend pas la sous-ligne qui distingue deux cas de meme texte (FgProbleme.jsx l.93), donc le « ↺ » de la mesure pourrait tomber sur un cas du monde. Ce lot refuse de fabriquer sa precondition a ce prix" };
    if (!cible.hatKnopf)
      return { statut: "BLOCKED", lu: { cible }, grund: "le cas ouvert choisi ne porte aucun bouton « ✓ klären » ouvert : la precondition ne peut pas etre fabriquee" };

    const vorKlaerung = motiv(g, "Vorbedingung Klaerung");
    const grundText = motiv(g, "Wiedereroeffnung");
    const pre = await klaerenTun(page, cible, vorKlaerung);
    if (!pre.ok) {
      // « Impossible de clarifier » ne se dit pas sans avoir relu l ecran :
      // `klaerenTun` peut echouer APRES avoir clique et confirme.
      const rettung = await wiederOeffnenSicherstellen(page, cible, grundText);
      if (!rettung.ok)
        return { statut: "FAIL",
          lu: { cible, frage: pre.frage, toast: pre.toast, remise_spuren: rettung.spuren },
          grund: `la clarification de precondition a rendu une erreur (${pre.grund}) ET le cas « ${cible.text.slice(0, 120)} » ne se relit pas dans la file « offen » apres ${rettung.versuche} tentative(s) de reouverture (${rettung.spuren.join(" ; ")}) : la porte a pu mordre, le cas du monde est peut-etre reste « geklärt ». A rouvrir au pupitre` };
      return { statut: "BLOCKED",
        lu: { cible, frage: pre.frage, toast: pre.toast,
          welt_unveraendert: "le cas a ete relu dans la file « offen » : il est dans l etat ou ce lot l a trouve" },
        grund: `impossible de clarifier un cas ouvert pour fabriquer la precondition : ${pre.grund}` };
    }
    const nachKlaerung = pre.etat;

    const r = await wiederOeffnenTun(page, cible, grundText);
    if (!r.ok) {
      const rettung = await wiederOeffnenSicherstellen(page, cible, grundText);
      if (!rettung.ok)
        return { statut: "FAIL",
          lu: { vorbedingung: `ce lot a clarifie le cas ouvert « ${cible.text.slice(0, 120)} » (motif « ${vorKlaerung} ») pour offrir une reouverture`,
            etat: r.etat, frage: r.frage, toast: r.toast, gesehen: r.gesehen, remise_spuren: rettung.spuren },
          grund: `${r.grund} — ET LE CAS DU MONDE RESTE « geklärt » apres ${rettung.versuche} tentative(s) de reouverture (${rettung.spuren.join(" ; ")}) : a rouvrir au pupitre avec le motif « ${grundText} »` };
      return { statut: r.mehrdeutig || r.abgebrochen || r.blockiert || !r.frage ? "BLOCKED" : "FAIL",
        lu: { vorbedingung: `ce lot a clarifie le cas ouvert « ${cible.text.slice(0, 120)} » (motif « ${vorKlaerung} ») pour offrir une reouverture`,
          etat: r.etat, frage: r.frage, toast: r.toast, gesehen: r.gesehen,
          welt_unveraendert: `le cas a fini par etre relu dans la file « offen » (${rettung.spuren.join(" ; ")}) : il est dans l etat ou ce lot l a trouve` },
        grund: r.grund };
    }

    const nach = r.etat;
    const zeile = nach.offen.find((p) => p.text === cible.text) || null;
    if (!zeile)
      return { statut: "FAIL", lu: { cible, etat: nach },
        grund: "le cas ne se relit pas dans la file « offen » apres la reouverture" };
    if (zeile.chipFarbe !== "red")
      return { statut: "FAIL", lu: { cible, zeile },
        grund: `le cas est revenu dans la file « offen » mais son jeton n est pas celui d un cas ouvert (« ${zeile.chip} », classe « ${zeile.chipFarbe} »)` };
    if (Number.isFinite(nachKlaerung.offenZahl) && Number.isFinite(nach.offenZahl)
      && nach.offenZahl !== nachKlaerung.offenZahl + 1)
      return { statut: "FAIL",
        lu: { kopf_nach_klaerung: nachKlaerung.kopf, kopf_nachher: nach.kopf },
        grund: `le cas est revenu dans la file mais le compteur de l en-tete n a pas gagne exactement une unite (${nachKlaerung.offenZahl} apres la clarification, ${nach.offenZahl} apres la reouverture)` };

    const nochGeklaert = nach.geklaert.some((p) => p.text === cible.text);
    if (nochGeklaert)
      return { statut: "FAIL", lu: { cible, etat: nach },
        grund: "le cas est a la fois dans la file « offen » et dans la liste des clarifies" };

    await ruhe(page);
    return { statut: "PASS", lu: {
      vorbedingung: `aucun cas n a ete fabrique : ce lot a clarifie le cas OUVERT « ${cible.text.slice(0, 120)} » (motif « ${vorKlaerung} ») pour offrir une reouverture, et la reouverture le rend exactement a l etat ou il a ete trouve`,
      fall: cible.text.slice(0, 200), typ: zeile.chip,
      frage: r.frage ? r.frage.txt : null,
      motif_pose: grundText,
      zurueck_in_der_offenen_liste: true,
      jeton: `${zeile.chip} (classe ${zeile.chipFarbe})`,
      wieder_klaerbar: zeile.hatKnopf,
      kopf_vorher: vorher.kopf, kopf_nach_klaerung: nachKlaerung.kopf, kopf_nachher: nach.kopf,
      offen_vorher: vorher.offenZahl, offen_nach_klaerung: nachKlaerung.offenZahl, offen_nachher: nach.offenZahl,
      nicht_mehr_in_der_geklaert_liste: !nochGeklaert,
      glocke: `la porte envoie une cloche « Fahrgemeinschaft-Problem wieder offen » (warnung) aux deux profils FG_PROBLEM_EMPFAENGER (fahrgemeinschaft et einsatzleiter, repository.js l.1370-1374) ; elle n est pas lisible sur CET ecran, et le toast en porte la promesse : « ${r.toast || "aucun toast releve"} »`,
      idempotenz: "« Idempotent, sans trace, si deja offen » n est pas jouable a l ecran : le bouton « ↺ » n est rendu que sur une ligne clarifiee (FgProbleme.jsx l.96), il disparait des que le cas est ouvert",
      toast: r.toast, dauer_s: r.dauer_s, klick: r.rect,
      welt_unveraendert: "le cas finit « offen », exactement comme il a ete trouve ; ce qui reste est la trace au Verlauf et les champs de reouverture, tous deux marques BE-FG2",
    } };
  },

  // ------------------------------------------------------------
  //  S147 · Statistik › Regeln einstellen
  //
  //  Un seuil n est pas un objet du monde : c est un reglage. Ce lot en
  //  deplace UN (la tolerance horaire, qui ne touche ni argent ni piece),
  //  le relit DANS SON PANNEAU DE FAITS — jamais dans le formulaire qu il
  //  vient de remplir, un champ controle par React rendrait ce qu on y a
  //  mis — puis le REMET a sa valeur d origine par la meme porte.
  //  Le bord de la fiche (« Refus si une valeur positive est ≤0 ») se joue
  //  pour de vrai entre les deux : on tente 0, et le panneau NE DOIT PAS
  //  bouger. Un seuil qui accepterait 0 rendrait l analyse muette.
  // ------------------------------------------------------------
  "fg-regeln": async (page, o, g) => {
    await toastsHorchen(page);
    const ecran = await zumBereich(page, o);
    if (!ecran.ok) return { statut: "BLOCKED", grund: ecran.grund };
    const v = await volet(page, VOLET.statistik, SEKTION.regeln);
    if (!v.ok) return { statut: "BLOCKED", grund: v.grund };

    const vorher = await regelnLesen(page);
    if (!vorher) return { statut: "BLOCKED", grund: "la section « ⚙ REGELN » n est pas rendue dans le volet Statistik" };
    const alt = vorher.zeitToleranz.zahl;
    if (!Number.isFinite(alt))
      return { statut: "BLOCKED", lu: { fakten: vorher.fakten },
        grund: `la tolerance horaire ne se lit pas dans le panneau des faits (ligne lue : « ${vorher.zeitToleranz.roh || "aucune ligne commencant par 🕓"} »)` };

    /** Ouvre le formulaire, pose la valeur dans le PREMIER champ numerique
     *  (« Zeit-Toleranz (min) », FgStatistik.jsx l.173-175 : l ordre des
     *  champs est ecrit dans le JSX, leurs etiquettes sont traduites) et
     *  enregistre. Rend ce que le PANNEAU dit ensuite. */
    const setzen = async (wert, { erwartet = null, sekunden = 30 } = {}) => {
      const etat = await regelnLesen(page);
      if (!etat) return { ok: false, grund: "la section « ⚙ REGELN » n est plus rendue" };
      if (!etat.formOffen) {
        const ouvre = await page.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sek = [...document.querySelectorAll("section.sec")]
            .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "⚙");
          if (!sek) return { ok: false, grund: "section ⚙ absente" };
          const b = [...sek.querySelectorAll(".kf-lt-akt button")]
            .find((x) => n(x.innerText).startsWith("✏") && !x.disabled && x.getClientRects().length > 0);
          if (!b) return { ok: false, grund: "aucun bouton « ✏ Regeln ändern » ouvert dans la rangee d actions de la section ⚙" };
          b.scrollIntoView({ block: "center", behavior: "instant" });
          const r = b.getBoundingClientRect();
          b.click();
          return { ok: true, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
        });
        if (!ouvre.ok) return { ok: false, grund: ouvre.grund };
        for (let i = 0; i < 30; i++) {
          await warten(300);
          const e = await regelnLesen(page);
          if (e && e.formOffen) break;
        }
      }
      const pose = await page.evaluate((w) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "⚙");
        const el = sek ? sek.querySelector(".fgrid input.inp[type=number]") : null;
        if (!el) return { ok: false, grund: "le premier champ numerique du formulaire des Regeln est absent" };
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        el.scrollIntoView({ block: "center", behavior: "instant" });
        el.focus(); setter.call(el, String(w));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, wert);
      if (!pose.ok) return { ok: false, grund: pose.grund };
      await warten(400);
      const clic = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "⚙");
        const b = sek ? sek.querySelector(".fgrid .fakt button.btn-prim") : null;
        if (!b || b.disabled) return { ok: false, grund: "le bouton « Speichern » du formulaire des Regeln est absent ou ferme" };
        b.scrollIntoView({ block: "center", behavior: "instant" });
        const r = b.getBoundingClientRect();
        b.click();
        return { ok: true, rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } };
      });
      if (!clic.ok) return { ok: false, grund: clic.grund };
      const fin = Date.now() + sekunden * 1000;
      let etatN = null;
      for (;;) {
        etatN = await regelnLesen(page);
        if (etatN) {
          if (erwartet == null) { if (!etatN.formOffen) break; }
          else if (etatN.zeitToleranz.zahl === erwartet && !etatN.formOffen) break;
        }
        if (Date.now() >= fin) break;
        await warten(500);
      }
      if (!etatN) return { ok: false, grund: "la section « ⚙ REGELN » n est plus rendue apres l enregistrement" };
      return { ok: true, etat: etatN, toast: await toastsWort(page), rect: clic.rect };
    };

    const neu = alt + 1;
    const pose = await setzen(neu, { erwartet: neu });
    if (!pose.ok) return { statut: "BLOCKED", lu: { fakten: vorher.fakten }, grund: pose.grund };
    if (pose.etat.zeitToleranz.zahl !== neu)
      return { statut: "FAIL",
        lu: { vorher: vorher.zeitToleranz.roh, nachher: pose.etat.zeitToleranz.roh, toast: pose.toast, fakten: pose.etat.fakten },
        grund: `le panneau des faits ne relit pas le nouveau seuil : attendu « ${neu} min », lu « ${pose.etat.zeitToleranz.roh} » (le formulaire ${pose.etat.formOffen ? "est reste ouvert" : "s est bien referme"})` };

    // ---- Le bord : une valeur positive qui tombe a zero doit etre refusee ----
    const null0 = await setzen(0, { erwartet: null, sekunden: 12 });
    const nachNull = (await regelnLesen(page)) || pose.etat;
    if (nachNull.zeitToleranz.zahl === 0)
      return { statut: "FAIL",
        lu: { fakten: nachNull.fakten, toast: null0.toast },
        grund: "une tolerance horaire de 0 minute a ete ENREGISTREE : le refus « Zeit-Toleranz: positive Zahl. » (repository.js l.1160-1164) n a pas morde, et l analyse du module devient muette" };
    const bord = { versucht: 0, refus: null0.toast || "aucun toast releve", panneau_unveraendert: nachNull.zeitToleranz.roh };

    // ---- La remise a la valeur d origine, par la meme porte ----
    //
    //  ELLE PORTE LE VERDICT, comme la reouverture du volet Probleme.
    //  `zeitToleranzMin` n est pas un seuil decoratif : il entre dans
    //  `planVorschlaege` (« zeitfenster: +regeln.zeitToleranzMin || 60 »,
    //  FahrgemeinschaftBereich.jsx l.152) et donc dans TOUTE l analyse du
    //  module. Un staging laisse a 61 min au lieu de 60 fausse silencieusement
    //  tout ce que la campagne calculera ensuite : aucun PASS ne paie cela.
    //  Le formulaire est d abord REFERME s il est reste ouvert sur le 0
    //  refuse — on ne reecrit pas par-dessus une valeur que la porte a rejetee.
    const formSchliessen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((s) => n((s.querySelector(".sec-h .sec-n") || {}).innerText) === "⚙");
      const b = sek ? sek.querySelector(".fgrid .fakt button.btn-ghost") : null;
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
    });

    let retour = null, endlich = null, zurueck = false;
    const remiseSpuren = [];
    for (let i = 0; i < 3 && !zurueck; i++) {
      const e0 = await regelnLesen(page);
      if (e0 && e0.formOffen) { await formSchliessen(); await warten(700); }
      retour = await setzen(alt, { erwartet: alt });
      endlich = await regelnLesen(page);
      zurueck = !!(endlich && endlich.zeitToleranz.zahl === alt);
      remiseSpuren.push(zurueck
        ? `essai ${i + 1} : le panneau relit « ${endlich.zeitToleranz.roh} »`
        : `essai ${i + 1} : ${retour.grund || "panneau lu : " + (endlich ? endlich.zeitToleranz.roh : "illisible")}`);
      if (!zurueck) await warten(900);
    }
    await ruhe(page);

    if (!zurueck)
      return { statut: "FAIL",
        lu: { seuil: "Zeit-Toleranz", wert_vorher: alt, wert_gesetzt: neu,
          panneau_nachher: endlich ? endlich.zeitToleranz.roh : "illisible",
          formular_offen: !!(endlich && endlich.formOffen),
          bord_wert_null_abgelehnt: bord,
          gemessen: "le geste lui-meme a ete mesure : le panneau des faits a bien relu le nouveau seuil, et le 0 a bien ete refuse",
          remise_spuren: remiseSpuren, toast: retour ? retour.toast : null },
        grund: `le seuil du module est reste a ${neu} min au lieu de ${alt} apres trois tentatives de remise (${remiseSpuren.join(" ; ")}) : un reglage du staging a ete deplace et non remis, et il entre dans TOUTE l analyse du module (planVorschlaege, FahrgemeinschaftBereich.jsx l.152). A remettre a ${alt} min au pupitre` };

    return { statut: "PASS", lu: {
      vorbedingung: "aucune : un seuil est un reglage du module, pas une piece du monde joue",
      seuil: "Zeit-Toleranz (le seul des sept seuils qui ne touche ni argent ni piece)",
      panneau_vorher: vorher.zeitToleranz.roh,
      wert_vorher: alt, wert_gesetzt: neu,
      panneau_nachher: pose.etat.zeitToleranz.roh,
      formular_geschlossen: !pose.etat.formOffen,
      relu_dans_le_panneau: "la valeur est relue dans le panneau de faits que FgStatistik repeint depuis la requete [fahrgemeinschaft, regeln], jamais dans le champ du formulaire",
      alle_fakten_nachher: pose.etat.fakten,
      bord_wert_null_abgelehnt: bord,
      toast: pose.toast, klick: pose.rect,
      zurueckgesetzt: `le seuil a ete REMIS a sa valeur d origine (${alt} min) par la meme porte, et RELU dans le panneau des faits : le reglage du staging est celui du depart (« ${endlich.zeitToleranz.roh} »)`,
      remise_geprueft: true,
      remise_spuren: remiseSpuren,
      ce_que_voit_lautre_cote: "le prochain calcul de l Analyse (§ Vorschläge) prend les nouveaux seuils ; ce lot ne relance PAS l analyse, qui ecraserait les Vorschläge du jour et du chantier dans le monde joue",
    } };
  },
};
