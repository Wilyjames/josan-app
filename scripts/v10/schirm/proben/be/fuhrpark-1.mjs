// ============================================================
//  BLOC BE · fuhrpark · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S110  fuhrpark-fahrzeug-anlegen  Fahrzeugliste › ＋ Fahrzeug hinzufügen / ✎ Bearbeiten
//   S110  fuhrpark-fahrzeug-loeschen  Fahrzeugliste › 🗑 Löschen
//   S111  fuhrpark-verbrauch-einstellungen  Fahrzeugliste › EINSTELLUNGEN — Verbrauch (Auto & Bus)
//   S111  fuhrpark-unnoetige-kosten  Fahrzeugliste › WAS DER FUHRPARK UNNÖTIG KOSTET
//   S111  fuhrpark-fuehrerschein-datenbank  Zuordnung › FÜHRERSCHEIN-DATENBANK
//   S112  fuhrpark-welches-fahrzeug  Zuordnung › WELCHES FAHRZEUG (recommandation)
//   S112  fuhrpark-zuordnen-sofort  Zuordnung › Aktueller Fahrer (sofort)
//   S112  fuhrpark-zuordnen-periode  Zuordnung › ➕ Neue Periode (von–bis)
//   S113  fuhrpark-periode-bearbeiten  Zuordnung › Historie › ✎ Periode bearbeiten
//   S113  fuhrpark-periode-loeschen  Zuordnung › Historie › 🗑 Periode löschen
// ============================================================
//
//  DEUX ECRANS, UN SEUL MAGASIN.
//
//  Les dix fonctions vivent dans `FuhrparkBereich.jsx` et ecrivent toutes
//  dans le MEME sidecar, `state:fuhrpark` (repository.js) :
//   · « Fahrzeugliste » (vue `fzliste`, entree de menu « Fahrzeugliste »)
//     porte le radar 💡, le panneau ⚙️ des Verbrauch-Einstellungen et la
//     section 🚙 « FUHRPARK — FAHRZEUGE » avec ses cartes ;
//   · « Auto ↔ Mitarbeiter » (vue `fzzuord`) porte le panneau 🪪
//     FÜHRERSCHEIN-DATENBANK, le panneau 🚐 WELCHES FAHRZEUG, puis la
//     section 🔗 ZUORDNUNG avec une carte par vehicule (Fahrer immediat,
//     Neue Periode, Historie).
//
//  ON VISE LE PICTOGRAMME, JAMAIS LE TITRE. Les titres de section passent
//  tous par `tt()` : un poste laisse en turc ou en roumain (Wortlaut n°208,
//  `josan:anzeige`) rendrait « FÜHRERSCHEIN-DATENBANK » dans une autre
//  langue et la recette chercherait un mot qui n existe plus. Les
//  pictogrammes de `.sec-n` (⚙️ 💡 🚙 🪪 🚐 🔗), eux, ne se traduisent pas,
//  et les NOMS des hommes et des vehicules viennent du monde joue
//  (`datensatz.json`), jamais d un libelle d ecran.
//
//  LE BOUTON QUI ENREGISTRE N EST PAS SEUL SUR L ECRAN (n°145, S73 du
//  05.09). « Fahrzeugliste » porte DEUX boutons `button.btn-prim.fp-einst-btn`
//  : « Verbrauch speichern » (reglage global du parc) et « Fahrzeug
//  speichern » (le formulaire de la carte). Un mesureur a deja saisi son
//  vehicule et clique le premier : la saisie est morte et un reglage de
//  toute la maison a ete reecrit. On ne clique donc JAMAIS par le mot : le
//  bouton des Einstellungen se vise dans `.fp-einst`, celui du formulaire
//  dans `.kf-item.blau .kf-lt-akt`.
//
//  CE QUE CE LOT FABRIQUE, CE QU IL REND, ET CE QU IL LAISSE.
//  Le monde joue (VT2609) porte huit vehicules, tous deja attribues, et le
//  permis de leurs huit conducteurs. Toucher a l un d eux reecrirait le passe
//  du parc pendant que d autres lots le lisent. Le lot fabrique donc SES
//  objets a l ecran, comme le document le demande (« les preconditions se
//  fabriquent a l ecran ») :
//   · `BE-FP1 A` — le vehicule d essai des ancres qui ont besoin d une fiche :
//     cree par la premiere qui ne le trouve pas, reutilise ensuite, et LAISSE
//     en place a la fin du lot (les ancres se rejouent une par une,
//     `--anker …` : chacune le recree si elle ne le trouve pas) ;
//   · `BE-FP1 N<marque du lauf>` — la plaque NEUVE de
//     `fuhrpark-fahrzeug-anlegen`, creee puis retiree par cette ancre-la :
//     c est elle qui porte la clause de CREATION, et elle doit etre neuve a
//     chaque passage, sans quoi le rejeu ne mesure plus rien ;
//   · `BE-FP1 X` — le vehicule jetable de `fuhrpark-fahrzeug-loeschen` : cree,
//     charge d UNE periode du lot (pour que la boite ait quelque chose a
//     compter), puis supprime dans la meme fonction, pour qu aucune fiche du
//     monde ne parte a la corbeille (« Es gibt keinen Papierkorb für
//     Fahrzeuge ») ;
//   · `BE-FP1 K<marque du lauf>` — la voiture du radar 💡
//     (`fuhrpark-unnoetige-kosten`) : plaque NEUVE a chaque lauf, vierge de
//     conducteur et de periode, avec UNE position Kfz-Kosten du mois posee sur
//     elle. C est la seule facon de remplir le motif « kaum genutzt » sans
//     retirer sa voiture a personne — les huit du monde et `BE-FP1 A` portent
//     tous une Zuordnung du mois. Les DEUX semences sont retirees a la sortie,
//     sur tous les chemins ;
//   · le permis du conducteur du lot — choisi au JOUR DU LAUF par
//     `fahrerWaehlen` (sans vehicule du monde, present ce jour-la) et pose
//     UNIQUEMENT si sa ligne est vide. Les quatre ancres de Zuordnung
//     l exigent : sans lui, la porte refuse, avec raison.
//
//  CE QUI EST DEFAIT, ET CE QUI NE L EST PAS — la maison ne finit PAS dans
//  l etat exact ou elle etait, et la recette ne le pretend pas :
//   · defait : le conducteur immediat (repose a « niemand »), la periode
//     posee sur `BE-FP1 A` (effacee par l ancre qui porte cette suppression),
//     les deux Einstellungen de Verbrauch (reposees ET relues APRES un
//     rechargement — sans cette preuve, l ancre est rouge), les fiches
//     `BE-FP1 N…`, `BE-FP1 X` et `BE-FP1 K…` avec sa ligne de cout ;
//   · laisse : `BE-FP1 A`, et le permis pose sur une ligne vide. Un chemin de
//     sortie en FAIL peut aussi laisser une fiche `BE-FP1 N…` : le menage le
//     dit alors dans `lu.aufgeraeumt.rest_im_parc`, il ne se tait pas.
//
//  ET UN MENAGE NE CONCLUT JAMAIS SUR UNE LISTE QU IL N A PAS LUE (relecture
//  du 24.09). `kartenLesen` rend `[]` tant que la section 🚙 charge, et `[]`
//  est VRAI : un garde `if (!alle)` laissait passer « rien a retirer » sur un
//  ecran vide, et le registre ecrivait `aufgeraeumt: {ok:true}` pendant que la
//  fiche restait dans le monde. Les deux menages de `fuhrpark-unnoetige-kosten`
//  attendent donc leur ecran (`fahrzeugListeAbwarten`, `kostenLedgerAbwarten`),
//  refusent de juger sur un parc ou un ledger vides, et FINISSENT par la
//  preuve de LEUR PROPRE OBJET — la plaque et sa ligne — jamais par l absence
//  de cible.
//
//  CE QUE LE LOT NE FAIT JAMAIS. Il ne supprime, n annule, n ecrase et ne
//  rouvre AUCUN objet trouve dans le monde. Les gardes sont dans le code, pas
//  dans une phrase de rapport : `fahrzeugEntfernen` refuse toute plaque non
//  marquee `BE-FP1` ; `formularOeffnen` refuse de remplir un formulaire
//  d EDITION qui ne porte pas une plaque du lot ; `fuehrerscheinDarfSchreiben`
//  refuse d ecrire sur une ligne de permis deja remplie. Quand une
//  precondition ne peut pas etre fabriquee sans toucher au monde, l ancre rend
//  BLOCKED en nommant ce qui manque.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE (FuhrparkBereich.jsx du jour) :
//   · une section : `section.sec`, pictogramme dans `.sec-n`, titre dans
//     `.sec-t`, corps dans `.sec-b` ;
//   · une carte de vehicule : `.kf-item` (le formulaire, lui, est
//     `.kf-item.blau`), titre `.kf-item-t`, pastilles `.kf-chip` (statut,
//     ADAC, TÜV), faits chiffres dans `.kf-item-z` (⛽ et 👤), note
//     `.kf-item-g`, actions `.kf-lt-akt` : [0] = ✎ Bearbeiten, [1] = 🗑
//     Löschen (l ORDRE ne se traduit pas, le libelle si) ;
//   · le formulaire vehicule : `.kf-item.blau .fp-form` — son TITRE dit
//     lequel des deux il est, et il le dit par un pictogramme qui ne se
//     traduit pas : « ＋ » = creation, « ✎ » = EDITION d une fiche existante
//     (dont la carte est alors REMPLACEE par le formulaire, donc illisible
//     comme carte). Remplir un formulaire « ✎ » avec une autre plaque REECRIT
//     la fiche ouverte au lieu d en creer une : on regarde donc toujours ce
//     titre avant d ecrire (`formularLage`). Inputs texte [0]
//     Kennzeichen, [1] Bezeichnung ; `.fp-typ button` [0] Auto, [1] Bus,
//     le choisi porte `fp-typ-on` ; `input[type=number]` Verbrauch ;
//     `input[type=date]` TÜV bis ; `select` Statut ; `input[type=checkbox]`
//     ADAC ; `textarea` Notiz. Le refus reste DANS le formulaire
//     (`.fp-form-fehler`), l attente y a sa voix (`.fp-form-warte`,
//     `.fp-form-stumm`) ;
//   · les Einstellungen : `.fp-einst input[type=number]` [0] Auto, [1] Bus,
//     bouton `.fp-einst > button.btn-prim` ;
//   · le radar : section 💡, une ligne = `.drow` (plaque `.wchip.amber`,
//     phrase, `→ empfehlung` dans `.fns`, economie `.wchip.green`) ;
//   · la FÜHRERSCHEIN-DATENBANK : section 🪪, pastilles de bilan `.kf-chip`,
//     `table.tbl tbody tr` = Mitarbeiter · Nr. · Klasse · Gültig bis ·
//     Status (pastille `.kf-chip`) · Auto · ✎ (`button.linkbtn`) ;
//     le formulaire d edition est `.kf-item.blau` DANS cette section ;
//   · WELCHES FAHRZEUG : section 🚐, bouton d ouverture dans `.sec-act`,
//     deux `input.inp.sm.w-menge` (Personen, Strecke), propositions dans
//     `.kf-liste.ganz` — rang `.wchip` (« ★ 1 » en or), plaque `.kf-item-t`,
//     places et Verbrauch en `.drow > .mono`, raisons en `.fns` ;
//   · la carte de Zuordnung : `.kf-chip.grau` « 👤 … », `.kf-chip` du permis
//     (🪪), bouton d Historie `.kf-item-h .linkbtn`, `select` du Fahrer
//     immediat dans le PREMIER `.kf-lt-form`, « ➕ Neue Periode » =
//     `.linkbtn` du SECOND, formulaire `.fp-periode-form` (select + deux
//     `input[type=date]` + `button.btn-mini.gruen`), Historie `.fp-hist`,
//     une ligne = `.fp-hist-z` (nom, periode, `.kf-chip.gruen` « aktiv »,
//     provenance `.fns`, puis ✎ et 🗑 `button.linkbtn`). TROIS SOURCES DE
//     DATES DANS UNE SEULE LIGNE : la periode, la provenance (« nom ·
//     24.07.2026 », « beendet von … am … ») et, quand la ligne est en
//     edition, les calques `.datum-anzeige` de `DatumFeld`. La periode se lit
//     donc dans SON span (le premier enfant direct qui n est ni `.kf-chip`,
//     ni `.fns`, ni `.grow`), jamais dans le texte de la ligne entiere ;
//   · la boite de la maison : `.modal-bg > .modal.frage-box`, titre
//     `.modal-h b`, texte `.frage-t`, details `.frage-det`, mot a taper dans
//     `.frage-blk input.frage-voll` (le mot lui-meme est en gras dans
//     `.frage-lbl b`), MOTIF obligatoire dans le `.frage-blk` qui vient AVANT
//     celui du mot (`textarea.frage-voll` ou `input.frage-voll` sans
//     `autocapitalize`), et les deux boutons de `.m-actions`
//     (Bestaetigen.jsx). La marque de danger se lit au PICTOGRAMME de
//     `.antrag-ic` (« 🗑 » quand `gefahr:true`, « ? » sinon) — le seul temoin
//     de cette clause qui ne passe pas par `tt()`. Un geste arrete sur cette
//     boite ne rend ni erreur ni compte : on confirme, PUIS on relit la liste.
//
//  UN STATUT SE LIT DANS SA PASTILLE, PAS DANS UN BOUTON. Le 🗑 de la carte
//  PROPOSE la suppression, il ne dit pas que le vehicule est parti ; c est
//  l absence de la carte, apres rechargement, qui le dit. De meme, le
//  Fahrer se lit dans `.kf-chip.grau`, jamais dans les options du select.
//
//  LES DATES. `dateLabel` (lib/dates.js) ecrit l annee sur DEUX chiffres
//  (« 01.10.26 ») sur les cartes et l Historie, `tuevDatumLabel` sur QUATRE
//  (« 31.12.2029 ») dans la colonne « Gültig bis » du permis. On compare
//  donc contre les deux ecritures (`tagLabelsVon`), jamais contre une seule.
// ============================================================
import {
  warten, schreibungenAbwarten, tagLabelsVon, maName, DATENSATZ,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { waehlen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;

/** Les vehicules que ce lot fabrique. Le prefixe les distingue des huit du
 *  monde (F-VT 2601 … AB-VT 2608) : rien de ce que le lot touche ne porte une
 *  plaque du `datensatz.json`. */
const KZ_PRUEF = "BE-FP1 A";
const KZ_WEG = "BE-FP1 X";

/** LA MARQUE DE CE PASSAGE. `fuhrpark-fahrzeug-anlegen` porte la clause de
 *  CREATION : tant qu elle travaillait sur une plaque LAISSEE en place, le
 *  deuxieme lauf retrouvait la fiche, sautait « ＋ Fahrzeug hinzufügen » et
 *  rendait quand meme PASS — une regression de la porte de creation
 *  (Kennzeichen obligatoire, unicite, statut inconnu) serait passee inapercue
 *  a chaque rejeu, c est-a-dire au moment meme ou l on veut mesurer. La plaque
 *  est donc NEUVE a chaque passage du processus, et l ancre la supprime en
 *  sortant : c est un objet fabrique par le lot, sa perte ne coute rien. */
const LAUF_MARKE = Date.now().toString(36).slice(-5).toUpperCase();
const KZ_NEU = `BE-FP1 N${LAUF_MARKE}`;

/** LE VEHICULE DU RADAR (S111, `fuhrpark-unnoetige-kosten`).
 *
 *  Le seul motif que le radar 💡 peut encore rendre demande un vehicule QUI
 *  N A AUCUNE Zuordnung sur le mois courant (voir le bloc de contre-
 *  verification qui precede les outils Kfz-Kosten). Ni les huit vehicules du
 *  monde, ni « BE-FP1 A » ne peuvent l etre : les huit portent une periode
 *  ouverte depuis le 22.09, et « BE-FP1 A » porte les periodes que les ancres
 *  de Zuordnung de ce lot lui ont posees. L ancre amene donc SA voiture, comme
 *  `fuhrpark-fahrzeug-anlegen` amene la sienne : plaque NEUVE a chaque lauf,
 *  jamais une plaque du monde, retiree en sortant. Le prefixe est distinct de
 *  `BE-FP1 N…` (anlegen), `BE-FP1 A` (Pruefwagen) et `BE-FP1 X` (loeschen), de
 *  sorte que le menage de cette ancre ne peut emporter la fiche d une autre. */
const KZ_RADAR_PRAEFIX = "BE-FP1 K";
const KZ_RADAR = `${KZ_RADAR_PRAEFIX}${LAUF_MARKE}`;

/** LA TRACE QUE LE LOT LAISSE DANS LE CHAMP DU MOTIF.
 *
 *  Les boites de confirmation des actes destructeurs exigent desormais un
 *  Grund. Ce n est pas un peage a payer : le texte remonte par `onOk(freitext)`
 *  et se retrouve dans le Verlauf et sur les cartes. En y ecrivant la marque du
 *  lot, l ancre jouee et le jour du lauf, chaque suppression de la recette se
 *  reconnait ensuite a l oeil nu, et le tour suivant distingue SON propre geste
 *  d un geste du monde. C est exactement ce que l idempotence de ces ancres
 *  demande (§7.17) : un residu porte son auteur. */
const spur = (anker, g) => `BE-FP1 · ${anker} · ${tagVon(g)} · Lauf ${LAUF_MARKE}`;

/** Un jour ISO decale de n jours (midi local : une date ISO lue a minuit UTC
 *  recule d un jour a l ouest de Greenwich). */
const tagPlus = (iso, n) => {
  const d = new Date(String(iso) + "T12:00:00");
  if (isNaN(d)) return iso;
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

/** LE CONDUCTEUR DU LOT SE CHOISIT AU JOUR DU LAUF, JAMAIS D AVANCE.
 *
 *  Il etait ecrit en dur (`m15`) sur deux suppositions : qu il ne conduit
 *  aucun vehicule du monde, et qu il n a pas de permis. La premiere tient
 *  (`fahrzeugZuordnung` nomme huit AUTRES hommes) ; la seconde ne tient pas au
 *  07.10 — `datensatz.json` donne a m15 `austritt: 2026-10-05`, deux jours
 *  avant le lauf, et le lot lui delivrait un permis et lui posait une periode.
 *  Le choix se fait donc sur des faits DATES : pas de vehicule du monde, et
 *  present dans la maison le jour du lauf. */
function fahrerWaehlen(g) {
  const tag = tagVon(g);
  const belegt = new Set(((DATENSATZ.fahrzeugZuordnung) || []).map((z) => z.maId));
  const frei = (DATENSATZ.mitarbeiter || []).filter((m) => m && m.id
    && !belegt.has(m.id)
    && !(m.austritt && String(m.austritt) < tag)
    && !(m.eintritt && String(m.eintritt) > tag));
  const gewaehlt = frei[0] || null;
  return {
    id: gewaehlt ? gewaehlt.id : null,
    name: gewaehlt ? maName(gewaehlt.id) : null,
    kandidaten: frei.map((m) => m.id),
    grund: gewaehlt ? null
      : `aucun des ${(DATENSATZ.mitarbeiter || []).length} Mitarbeiter du monde VT2609 n est libre de vehicule ET present le ${tag} : `
        + "le lot ne peut pas se donner un conducteur sans retirer sa voiture a quelqu un",
  };
}
const FS_KLASSE = "B";
const FS_BIS = "2029-12-31";
const fsNummer = (g) => `FS-BE-FP1-${tagVon(g)}`;

/** Les pictogrammes des sections (jamais traduits, contrairement aux titres). */
const SEK = {
  verbrauch: "⚙️", unnoetig: "💡", fahrzeuge: "🚙",
  fuehrerschein: "🪪", vorschlag: "🚐", zuordnung: "🔗",
};

/** La periode que les trois dernieres ancres posent, deplacent puis effacent.
 *  BORNEE a dessein : une periode fermee est de l historique, elle ne retire
 *  la voiture a personne et n envoie aucune cloche (repository.js).
 *
 *  ELLE SE DERIVE DU JOUR DU LAUF, ET ELLE EVITE CE JOUR-LA. La provenance
 *  d une ligne d Historie (`.fns` : « nom · 07.10.26 ») porte la date du
 *  GESTE ; une borne posee au jour du lauf serait donc lisible deux fois dans
 *  la meme ligne, et un releve ne saurait plus dire laquelle il a trouvee. */
const pVon = (g) => tagPlus(tagVon(g), -6);
const pBis = (g) => tagPlus(tagVon(g), -2);
const pBisNeu = (g) => tagPlus(tagVon(g), -1);

/** Les bornes de la piece que `fuhrpark-fahrzeug-loeschen` accroche a sa fiche
 *  jetable pour que la boite ait QUELQUE CHOSE a compter. Distinctes des
 *  precedentes : les deux ne doivent jamais se confondre dans un releve. */
const xVon = (g) => tagPlus(tagVon(g), -12);
const xBis = (g) => tagPlus(tagVon(g), -10);

/** Les ecritures d une date telles que l app peut les rendre (2 et 4 chiffres). */
const datumFormen = (iso) => tagLabelsVon(iso);
const traegtDatum = (txt, iso) => datumFormen(iso).some((f) => String(txt || "").includes(f));

// ------------------------------------------------------------
//  NAVIGATION ET RECHARGEMENT
// ------------------------------------------------------------
/** Ouvre une vue du groupe FUHRPARK. `naviZu` juge sur le LIBELLE actif, qui
 *  est traduit : quand il refuse, on relit l etat par `data-view`, le seul nom
 *  unique du menu (App.jsx l.3072), avant de conclure que l ecran manque. */
async function zumSchirm(page, o, vue, eintrag) {
  const nav = await naviZu(page, o, "FUHRPARK", eintrag, { vue });
  if (nav.ok) { await warten(900); return { ok: true, wo: nav.aktiv }; }
  // Un releve qui echoue n est pas un « non » : on le prend tel quel, mais on ne
  // meurt pas dessus (meme regle que `schreibungenAbwarten`).
  const aktiv = (await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return b ? { da: true, on: b.classList.contains("on"), text: (b.innerText || "").replace(/\s+/g, " ").trim() } : { da: false };
  }, vue).catch(() => null)) || { da: false, unlesbar: true };
  if (aktiv.da && aktiv.on) { await warten(900); return { ok: true, wo: aktiv.text, uebersetzt: true }; }
  return { ok: false,
    grund: `ecran « ${eintrag} » (vue ${vue}) hors d atteinte : ${nav.grund || "entree inactive"}`
      + (aktiv.da ? "" : " ; aucun bouton de menu ne porte cette vue (droit du profil ?)") };
}

/** Attend que la page ait fini d ecrire (REZEPTE §7.16), recharge, et rend la
 *  main quand la barre laterale est revenue. C est LUI qui fait la difference
 *  entre « React affiche » et « le serveur a garde ». */
async function neuLaden(page, o) {
  const schreib = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "domcontentloaded" });
  for (let i = 0; i < 40; i++) {
    await warten(500);
    const da = await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false);
    if (da) return { ok: true, schreibungen: schreib };
  }
  return { ok: false, schreibungen: schreib, grund: "la barre laterale n est pas revenue 20 s apres le rechargement" };
}

// ------------------------------------------------------------
//  LECTURE DES SECTIONS ET DES CARTES
// ------------------------------------------------------------
/** Le texte d une section reperee par son pictogramme, ou null. */
const sektionLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  return { titel: nu((s.querySelector(".sec-t") || {}).innerText), text: nu(s.innerText).slice(0, 1400) };
}, sigel);

/** Les cartes d une section : `.kf-item` sans le formulaire (`.blau`). */
const kartenLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  return [...s.querySelectorAll(".kf-item")].filter((k) => !k.classList.contains("blau")).map((k) => ({
    titel: nu((k.querySelector(".kf-item-t") || {}).innerText),
    text: nu(k.innerText),
    chips: [...k.querySelectorAll(".kf-chip")].map((c) => ({ text: nu(c.innerText), klassen: c.className })),
    zeilen: [...k.querySelectorAll(".kf-item-z span")].map((z) => nu(z.innerText)),
    notiz: nu((k.querySelector(".kf-item-g") || {}).innerText) || null,
  }));
}, sigel);

/** La carte d un vehicule, par sa plaque (le titre porte « 🚗 <plaque> · <nom> »). */
async function karteVon(page, sigel, kz) {
  const alle = await kartenLesen(page, sigel);
  if (!alle) return { sektion: false, karte: null, alle: null };
  return { sektion: true, karte: alle.find((k) => k.titel.includes(kz)) || null, alle };
}

/** Relit la carte EN BOUCLE jusqu a ce qu elle soit la (ou partie). Doctrine B :
 *  une ecriture peut mettre plusieurs secondes a se relire (REZEPTE §7.7). */
async function karteAbwarten(page, sigel, kz, { da = true, sekunden = 45 } = {}) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    letzte = await karteVon(page, sigel, kz);
    const jetzt = !!letzte.karte;
    if (jetzt === da) return { ...letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ...letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10, abgelaufen: true };
    await warten(800);
  }
}

/** L ETAT DE CHARGEMENT DE LA SECTION 🚙, lu DANS la section et non dans la
 *  page : `.kf-liste` existe sur cinq autres ecrans du module, et un releve
 *  fait a la racine du document repondrait « la liste est posee » depuis
 *  n importe lequel d entre eux. */
const fahrzeugListeLage = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === "🚙");
  if (!s) return { sektion: false, laedt: false, liste: false, karten: 0 };
  return { sektion: true,
    laedt: !!s.querySelector(".kf-laden"),
    liste: !!s.querySelector(".kf-liste"),
    karten: [...s.querySelectorAll(".kf-item")].filter((k) => !k.classList.contains("blau")).length };
});

/** ATTEND QUE LA SECTION 🚙 AIT FINI DE CHARGER — le squelette `.kf-laden`
 *  parti ET la liste `.kf-liste` posee (FuhrparkBereich.jsx l.464 et 470).
 *
 *  24.09.2026, RELECTURE — POURQUOI CETTE ATTENTE EST UN OUTIL ET NON UNE
 *  POLITESSE. Entre le moment ou la section est rendue et celui ou ses cartes
 *  arrivent, `fp.laedt` est vrai : la section existe, la liste est VIDE, et
 *  `kartenLesen` rend `[]`. Or `[]` est VRAI au sens de JavaScript : un garde
 *  ecrit `if (!alle)` ne se declenche pas, la boucle de menage ne tourne sur
 *  rien, et la fonction rend « ok, rien a retirer » sur une liste qui n avait
 *  simplement pas encore ete peuplee. C est le meme faux vert que partout
 *  ailleurs : l absence de CIBLE lue comme la preuve que l objet n est plus
 *  la. Le chemin de LECTURE de `fuhrpark-unnoetige-kosten` attendait deja
 *  ainsi ; le chemin de MENAGE, lui, ne le faisait pas. */
async function fahrzeugListeAbwarten(page, sekunden = 30) {
  const t0 = Date.now();
  let lage = null;
  for (;;) {
    lage = (await fahrzeugListeLage(page).catch(() => null)) || { unlesbar: true };
    if (lage.sektion && !lage.laedt && lage.liste) {
      return { ok: true, lage, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    }
    if (Date.now() - t0 > sekunden * 1000) {
      return { ok: false, lage,
        grund: lage.sektion === false
          ? "la section 🚙 (FUHRPARK — FAHRZEUGE) n est pas rendue"
          : `la section 🚙 n a pas fini de charger en ${sekunden} s `
            + `(squelette « Wird geladen … » ${lage.laedt ? "toujours la" : "parti"}, liste ${lage.liste ? "posee" : "absente"})` };
    }
    await warten(700);
  }
}

// ------------------------------------------------------------
//  LE FORMULAIRE VEHICULE
// ------------------------------------------------------------
/** CE QUE PORTE LE FORMULAIRE OUVERT DE LA SECTION 🚙, S IL Y EN A UN.
 *
 *  Le titre de la carte bleue dit LEQUEL des deux formulaires est ouvert, et
 *  il le dit par un pictogramme qui ne se traduit pas (FuhrparkBereich.jsx :
 *  `{f.id ? "✎ " + tt("Fahrzeug bearbeiten") : "＋ " + tt("Fahrzeug hinzufügen")}`).
 *  La distinction n est pas cosmetique : en EDITION, la carte de la fiche
 *  ouverte est REMPLACEE par le formulaire — elle n est plus lisible comme
 *  carte — et remplir ce formulaire-la avec une autre plaque REECRIT la fiche
 *  ouverte au lieu d en creer une. C est par ce trou qu une fiche laissee en
 *  edition changeait d identite, puis partait au 🗑 avec ses six collections
 *  liees, sous un PASS. */
const formularLage = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
  if (!s) return { sektion: false, offen: false };
  const box = s.querySelector(".kf-item.blau");
  if (!box) return { sektion: true, offen: false };
  const titel = nu((box.querySelector(".kf-item-t") || {}).innerText);
  const texte = [...box.querySelectorAll(".fp-form input")].filter((i) => !i.type || i.type === "text");
  const abbrechen = box.querySelector(".kf-lt-akt button.btn-ghost");
  return { sektion: true, offen: true, titel,
    art: titel.startsWith("✎") ? "edit" : titel.startsWith("＋") ? "neu" : "unbekannt",
    kennzeichen: texte[0] ? String(texte[0].value || "") : null,
    abbrechenDa: !!abbrechen, abbrechenAus: abbrechen ? !!abbrechen.disabled : null };
});

/** Ferme le formulaire ouvert par « Abbrechen » — le geste de l app qui
 *  n ecrit RIEN. Reserve aux brouillons du lot (voir `formularOeffnen`). */
async function formularAbbrechen(page, sekunden = 15) {
  const geklickt = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
    const box = s && s.querySelector(".kf-item.blau");
    const b = box && box.querySelector(".kf-lt-akt button.btn-ghost");
    if (!b) return { ok: false, grund: "le bouton « Abbrechen » est absent du formulaire" };
    if (b.disabled) return { ok: false, grund: "le bouton « Abbrechen » est ferme (envoi en cours)" };
    b.click();
    return { ok: true };
  });
  if (!geklickt.ok) return geklickt;
  const t0 = Date.now();
  for (;;) {
    const z = await formularLage(page);
    if (!z.offen) return { ok: true, dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000)
      return { ok: false, grund: `le formulaire reste ouvert ${sekunden} s apres « Abbrechen »` };
    await warten(500);
  }
}

/** Ouvre « ＋ Fahrzeug hinzufügen » : le SEUL bouton de l en-tete de la
 *  section 🚙 (et il disparait des qu un formulaire est ouvert).
 *
 *  UNE CARTE BLEUE N EST PAS FORCEMENT UN FORMULAIRE DE CREATION. Quand la
 *  carte ouverte est une EDITION, on ne la remplit jamais : si son Kennzeichen
 *  appartient au lot (prefixe `BE-FP1`), c est notre propre brouillon d un
 *  chemin de sortie precedent et « Abbrechen » le referme sans rien ecrire ;
 *  sinon la fiche appartient au monde ou a une autre fenetre, et le lot REND
 *  LA MAIN en nommant la plaque plutot que de fermer la saisie d un autre. */
async function formularOeffnen(page) {
  const lage = await formularLage(page);
  if (!lage.sektion) return { ok: false, grund: "section 🚙 (FUHRPARK — FAHRZEUGE) absente de l ecran" };
  if (lage.offen && lage.art === "neu") return { ok: true, schon: true, titel: lage.titel };
  if (lage.offen) {
    const meins = /^BE-FP1/i.test(String(lage.kennzeichen || "").trim());
    if (!meins) {
      return { ok: false,
        grund: `un formulaire d EDITION est ouvert sur la section 🚙 (« ${lage.titel} », Kennzeichen « ${lage.kennzeichen || "?"} ») : `
          + "le remplir REECRIRAIT cette fiche-la. Elle n appartient pas au lot, le lot ne ferme pas la saisie d un autre" };
    }
    const zu = await formularAbbrechen(page);
    if (!zu.ok) {
      return { ok: false,
        grund: `un formulaire d EDITION du lot (« ${lage.kennzeichen} ») est ouvert et ne se referme pas : ${zu.grund}` };
    }
    await warten(400);
  }
  const k = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
    if (!s) return { ok: false, grund: "section 🚙 (FUHRPARK — FAHRZEUGE) absente de l ecran" };
    const b = s.querySelector(".sec-h button");
    if (!b) return { ok: false, grund: "aucun bouton dans l en-tete de la section 🚙 : « ＋ Fahrzeug hinzufügen » absent (droit d ecriture refuse ?)" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, label: nu(b.innerText) };
  });
  if (!k.ok) return k;
  await warten(500);
  const nach = await formularLage(page);
  if (!nach.offen) return { ok: false, grund: "« ＋ Fahrzeug hinzufügen » a ete clique mais aucune carte bleue ne s ouvre" };
  if (nach.art !== "neu") {
    return { ok: false,
      grund: `apres « ＋ Fahrzeug hinzufügen » la carte bleue porte « ${nach.titel} » : ce n est pas le formulaire de CREATION` };
  }
  return { ok: true, label: k.label, titel: nach.titel };
}

/** AUDIT DU 08.10.2026 (lot 1) : le Status du formulaire est une JosanWahl
 *  (FuhrparkBereich.jsx l.324), seule liste de la maison du `.fp-form` ; ses
 *  options suivent FAHRZEUG_STATUS (fuhrpark/logic.js l.19), libelles
 *  traduits. `box.querySelector("select")` ne la trouvait plus, et tout
 *  formulaire qui posait un Status rendait « fehlt: status ». Les champs
 *  ordinaires se posent comme avant ; le Status se choisit ensuite par son
 *  RANG, et se relit sur le bouton. */
const FZ_STATUS = ["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"];
async function formularFuellen(page, d) {
  const { status, ...rest } = d || {};
  const r = await formularFuellenRoh(page, rest);
  if (!status) return r;
  if (r.felder && r.felder.select) {
    // Un <select> natif : l ancien poseur le sert encore.
    const r2 = await formularFuellenRoh(page, { status });
    const getan = { ...(r.getan || {}), ...(r2.getan || {}) };
    const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([k]) => k);
    return { ...r, ok: !fehlt.length, getan, fehlt };
  }
  const markiert = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
    const box = sek && sek.querySelector(".kf-item.blau .fp-form");
    document.querySelectorAll("[data-be-ziel=\"fp-form\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    if (!box) return false;
    box.setAttribute("data-be-ziel", "fp-form");
    return true;
  });
  const rang = FZ_STATUS.indexOf(String(status));
  const w = !markiert ? { ok: false, grund: "formulaire vehicule introuvable" }
    : rang < 0 ? { ok: false, grund: `« ${status} » n est pas un Status de FAHRZEUG_STATUS` }
      : await waehlen(page, null, { innerhalb: "[data-be-ziel=\"fp-form\"]", index: 0 }, rang, { marke: "fp-status" });
  const getan = { ...(r.getan || {}), status: !!w.ok };
  const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([k]) => k);
  return { ...r, ok: !fehlt.length, getan, fehlt, status_wahl: { ok: w.ok, art: w.art || null, text: w.text || null, grund: w.ok ? null : w.grund } };
}

/** Remplit le formulaire ouvert. Les champs sont vises par leur POSITION dans
 *  `.kf-item.blau .fp-form` : un `<label>` se traduit, pas un ordre. */
const formularFuellenRoh = (page, d) => page.evaluate((d) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
  const box = sek && sek.querySelector(".kf-item.blau .fp-form");
  if (!box) return { ok: false, grund: "formulaire vehicule introuvable (.kf-item.blau .fp-form absent de la section 🚙)" };
  // UN INSTRUMENT QUI DIT « FAIT » SANS REGARDER FABRIQUE DES ROUGES D APP.
  // Ce `setzen` rendait `true` des qu il avait pose la valeur. Un `<select>`
  // sans l option cherchee, un `input[type=date]` qui refuse une forme, un
  // champ que React remet a son etat : le formulaire partait amputé, la porte
  // refusait (« Unbekannter Status »), et la recette rapportait ce refus comme
  // une parole de l APP. On rend donc la VERIFICATION, jamais le geste.
  const setzen = (el, wert) => {
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((x) => x.value === String(wert) || nu(x.textContent) === String(wert));
      if (!opt) return false;
      setter.call(el, opt.value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return el.value === opt.value;
    }
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return String(el.value) === String(wert);
  };
  const alle = [...box.querySelectorAll("input")];
  const texte = alle.filter((i) => !i.type || i.type === "text");
  const nummer = alle.find((i) => i.type === "number");
  const datum = alle.find((i) => i.type === "date");
  const wahl = box.querySelector("select");
  const notiz = box.querySelector("textarea");
  const getan = {};
  if (d.kennzeichen != null) getan.kennzeichen = texte[0] ? setzen(texte[0], d.kennzeichen) : false;
  if (d.name != null) getan.name = texte[1] ? setzen(texte[1], d.name) : false;
  if (d.typ) {
    const knoepfe = [...box.querySelectorAll(".fp-typ button")];
    const i = d.typ === "bus" ? 1 : 0;
    if (!knoepfe[i]) getan.typ = false;
    else { if (!knoepfe[i].classList.contains("fp-typ-on")) knoepfe[i].click(); getan.typ = true; }
  }
  if (d.verbrauch != null) getan.verbrauch = nummer ? setzen(nummer, d.verbrauch) : false;
  if (d.tuevBis != null) getan.tuevBis = datum ? setzen(datum, d.tuevBis) : false;
  if (d.status) getan.status = wahl ? setzen(wahl, d.status) : false;
  if (d.notiz != null) getan.notiz = notiz ? setzen(notiz, d.notiz) : false;
  const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([k]) => k);
  return { ok: !fehlt.length, getan, fehlt,
    felder: { texte: texte.length, nummer: !!nummer, datum: !!datum, select: !!wahl, textarea: !!notiz } };
}, d);

/** Clique « Fahrzeug speichern » — celui de `.kf-item.blau`, JAMAIS le
 *  « Verbrauch speichern » des Einstellungen qui porte la meme classe. */
const formularSpeichern = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
  const box = sek && sek.querySelector(".kf-item.blau");
  if (!box) return { ok: false, grund: "le formulaire n est plus ouvert" };
  const b = box.querySelector(".kf-lt-akt button.btn-prim");
  if (!b) return { ok: false, grund: "bouton d enregistrement absent du formulaire" };
  if (b.disabled) return { ok: false, grund: "le bouton d enregistrement est ferme (envoi en cours ?)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
});

/** Ce que le formulaire DIT apres le clic : le refus reste ecrit dedans (S11),
 *  l attente aussi (S46). `offen` dit si la carte bleue est encore la. */
const formularZustand = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
  const box = sek && sek.querySelector(".kf-item.blau");
  if (!box) return { offen: false, fehler: null, wartet: null };
  return {
    offen: true,
    titel: nu((box.querySelector(".kf-item-t") || {}).innerText),
    fehler: nu((box.querySelector(".fp-form-fehler") || {}).innerText) || null,
    wartet: nu((box.querySelector(".fp-form-warte") || {}).innerText)
      || nu((box.querySelector(".fp-form-stumm") || {}).innerText) || null,
  };
});

/** Le formulaire s est-il referme (l app ne le ferme QUE sur succes) ? */
async function formularGeschlossenAbwarten(page, sekunden = 45) {
  const t0 = Date.now();
  for (;;) {
    const z = await formularZustand(page);
    if (!z.offen) return { zu: true, dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (z.fehler) return { zu: false, fehler: z.fehler, dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { zu: false, wartet: z.wartet, dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(700);
  }
}

/** LA PRECONDITION DE SEPT ANCRES : le vehicule d essai existe, et sa fiche
 *  vient du serveur. Cree s il manque, ne touche a rien s il est la. */
async function fahrzeugSichern(page, o, g, kz, d) {
  const auf = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
  if (!auf.ok) return { ok: false, art: "BLOCKED", grund: auf.grund };
  const lage0 = await formularLage(page);
  if (!lage0.sektion) return { ok: false, art: "BLOCKED", grund: "la section 🚙 (FUHRPARK — FAHRZEUGE) n est pas rendue" };
  // UNE FICHE OUVERTE EN EDITION N EST PLUS RENDUE EN CARTE. Sans ce passage,
  // `karteVon` concluait « absente » pour une fiche simplement ouverte, et le
  // chemin de creation partait remplir le formulaire de CETTE fiche-la.
  if (lage0.offen && lage0.art === "edit") {
    const auf0 = await formularOeffnen(page);   // referme le brouillon du lot, ou rend la main
    if (!auf0.ok) return { ok: false, art: "BLOCKED", grund: auf0.grund };
  }
  const da = await karteVon(page, SEK.fahrzeuge, kz);
  if (!da.sektion) return { ok: false, art: "BLOCKED", grund: "la section 🚙 (FUHRPARK — FAHRZEUGE) n est pas rendue" };
  if (da.karte) return { ok: true, schon: true, karte: da.karte };
  const offen = await formularOeffnen(page);
  if (!offen.ok) return { ok: false, art: "BLOCKED", grund: offen.grund };
  await warten(700);
  const gefuellt = await formularFuellen(page, { kennzeichen: kz, ...d });
  if (!gefuellt.ok) return { ok: false, art: "FAIL", lu: gefuellt,
    grund: `formulaire vehicule : champs non poses (${gefuellt.fehlt.join(", ")})` };
  // LE DERNIER REGARD AVANT D ENREGISTRER. Entre l ouverture et le clic, la
  // carte bleue doit toujours etre celle de la CREATION et porter la plaque
  // qu on vient d y ecrire : enregistrer un formulaire qui porte un id
  // renommerait la fiche ouverte au lieu d en creer une.
  const lage = await formularLage(page);
  if (!lage.offen || lage.art !== "neu" || String(lage.kennzeichen || "").trim() !== String(kz).trim()) {
    return { ok: false, art: "BLOCKED", lu: { lage, gefuellt },
      grund: `le formulaire pret a enregistrer n est pas une CREATION de « ${kz} » (titre « ${lage.titel || "—"} », `
        + `Kennzeichen « ${lage.kennzeichen || "—"} ») : rien n est enregistre` };
  }
  const klick = await formularSpeichern(page);
  if (!klick.ok) return { ok: false, art: "BLOCKED", grund: klick.grund };
  const zu = await formularGeschlossenAbwarten(page);
  const karte = await karteAbwarten(page, SEK.fahrzeuge, kz, { da: true });
  if (!karte.karte) {
    const toasts = await toastsHolen(page).catch(() => []);
    return { ok: false, art: "FAIL", lu: { zu, toasts },
      grund: `le vehicule « ${kz} » n apparait pas dans la liste 45 s apres « Fahrzeug speichern »`
        + (zu.fehler ? ` ; le formulaire dit : « ${zu.fehler} »` : "") };
  }
  return { ok: true, schon: false, karte: karte.karte, zu, gewartet_s: karte.gewartet_s };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (frage)
// ------------------------------------------------------------
const frageLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!box) return null;
  const wortEl = box.querySelector(".frage-lbl b");
  return {
    titel: nu((box.querySelector(".modal-h b") || {}).innerText),
    // LA MARQUE DE DANGER SE LIT AU PICTOGRAMME, PAS AU TEXTE. `Bestaetigen.jsx`
    // peint « 🗑 » dans `.antrag-ic` quand `gefahr:true`, « ? » sinon : c est le
    // seul temoin de cette clause qui ne se traduise pas.
    gefahr: nu((box.querySelector(".antrag-ic") || {}).innerText).includes("🗑"),
    text: nu((box.querySelector(".frage-t") || {}).innerText),
    details: nu((box.querySelector(".frage-det") || {}).innerText),
    wort: wortEl ? nu(wortEl.innerText) : null,
    // LE CHAMP DU MOTIF, RECONNU SANS LIRE UNE SEULE ETIQUETTE. La maison
    // parle six langues et tout le texte de la boite passe par `tt()` : un
    // libelle allemand ne prouve rien. La STRUCTURE, elle, ne se traduit pas.
    // `Bestaetigen.jsx` rend le bloc `eingabe` AVANT le bloc `wort` ; le bloc
    // du MOT est le seul dont l etiquette porte un <b> (l.117-119, le mot y est
    // en gras) et son champ est toujours un `input[autocapitalize=characters]`.
    // Le motif est donc le `.frage-blk` qui porte un `.frage-voll` SANS etre
    // celui-la — `textarea` quand `eingabe.mehrzeilig`, `input` sinon.
    grundFeld: (() => {
      const bloecke = [...box.querySelectorAll(".frage-blk")];
      const wortBlk = bloecke.find((b) => b.querySelector(".frage-lbl b") && b.querySelector("input.frage-voll")) || null;
      const blk = bloecke.find((b) => b !== wortBlk && b.querySelector("textarea.frage-voll, input.frage-voll"));
      if (!blk) return null;
      const el = blk.querySelector("textarea.frage-voll") || blk.querySelector("input.frage-voll");
      const lbl = nu((blk.querySelector(".frage-lbl") || {}).innerText);
      return {
        art: el.tagName.toLowerCase(),
        label: nu(el.getAttribute("aria-label")) || lbl,
        // `labelZusatz` ajoute « * » quand le motif est obligatoire et
        // « (optional) » sinon : l etoile est le seul des deux qui ne se
        // traduise pas. On la lit pour le RAPPORT, jamais pour decider —
        // le lot remplit le champ dans les deux cas, c est sa trace.
        pflicht: /\*\s*$/.test(lbl),
        gefuellt: !!String(el.value || "").trim(),
      };
    })(),
    knoepfe: [...box.querySelectorAll(".m-actions button")].map((b) => ({ text: nu(b.innerText), aus: !!b.disabled })),
    // Le titre du bouton ferme dit CE QUI MANQUE (defaut n°55) : on le garde
    // pour pouvoir le citer dans un FAIL au lieu de deviner.
    okTitel: (() => {
      const b = box.querySelector(".m-actions button.btn-prim");
      return b ? (nu(b.getAttribute("title")) || null) : null;
    })(),
  };
});

/** REMPLIT, D UN SEUL GESTE, TOUT CE QUE LA BOITE DEMANDE : le motif et le mot.
 *
 *  Ces champs sont CONTROLES par React : poser `.value` ne suffit pas, le
 *  composant ne le voit jamais et le bouton reste ferme. On passe donc par le
 *  setter natif du prototype (celui que React a instrumente) puis par un
 *  evenement `input` qui bouillonne — le geste de `feldSetzen`
 *  (`_rz-el-gemeinsam.mjs` l.177), ici replie dans la boite parce qu il doit
 *  viser DEUX champs qui portent la meme classe. */
const frageFelderFuellen = (page, wort, grundText) => page.evaluate(({ wort, grundText }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const box = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!box) return { ok: false, grund: "la boite n est plus a l ecran au moment de la remplir" };
  const bloecke = [...box.querySelectorAll(".frage-blk")];
  const wortBlk = bloecke.find((b) => b.querySelector(".frage-lbl b") && b.querySelector("input.frage-voll")) || null;
  const grundBlk = bloecke.find((b) => b !== wortBlk && b.querySelector("textarea.frage-voll, input.frage-voll")) || null;
  const setzen = (el, v) => {
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus();
    setter.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const out = { ok: true, grund_feld: null, grund_gesetzt: false, wort_feld: null, wort_gesetzt: false };
  // LE MOTIF D ABORD : il est rendu en premier, et le remplir ne depend de rien.
  if (grundBlk) {
    const el = grundBlk.querySelector("textarea.frage-voll") || grundBlk.querySelector("input.frage-voll");
    out.grund_feld = { art: el.tagName.toLowerCase(), label: nu(el.getAttribute("aria-label")) };
    setzen(el, grundText);
    out.grund_gesetzt = nu(el.value) === nu(grundText);
  }
  // PUIS LE MOT, s il y en a un. On vise le champ du bloc en gras ; le
  // `autocapitalize` sert de second temoin si le gras venait a disparaitre.
  if (wort) {
    const el = (wortBlk && wortBlk.querySelector("input.frage-voll"))
      || box.querySelector('input.frage-voll[autocapitalize="characters"]');
    if (!el) return { ok: false, grund: `la boite exige le mot « ${wort} » mais ne rend aucun champ de saisie pour lui` };
    out.wort_feld = { label: nu(el.getAttribute("aria-label")) };
    setzen(el, wort);
    out.wort_gesetzt = nu(el.value) === nu(wort);
  }
  return out;
}, { wort, grundText });

/** Confirme la boite : remplit TOUT ce qu elle demande — le motif quand elle
 *  porte un champ de Grund, le mot exige quand elle en exige un (la maison
 *  compare hors casse mais PAS hors accent — on retape celui qu elle affiche) —
 *  puis clique le bouton principal et attend que la boite parte.
 *
 *  `marke` est le texte ecrit dans le motif : la trace du lot (`spur`). Le
 *  champ n est jamais contourne. S il reste ferme APRES avoir ete rempli, on
 *  ne force rien et on ne passe pas par-dessus l ecran : on RAPPORTE le champ
 *  reste vide et ce que le bouton ferme dit de lui-meme. */
async function frageBestaetigen(page, marke = null) {
  const vorher = await frageLesen(page);
  if (!vorher) return { ok: false, grund: "aucune boite de confirmation ouverte" };
  const grundText = String(marke || spur("fuhrpark-1", null));
  let gefuellt = null;
  if (vorher.wort || vorher.grundFeld) {
    gefuellt = await frageFelderFuellen(page, vorher.wort || null, grundText);
    if (!gefuellt.ok) return { ok: false, frage: vorher, grund: gefuellt.grund };
    // React rend a nouveau apres l evenement : on laisse le bouton se rouvrir
    // avant de juger qu il est reste ferme.
    await warten(400);
  }
  const geklickt = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const box = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".modal-bg .frage-box");
    const b = box && box.querySelector(".m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "bouton principal absent de la boite" };
    if (b.disabled) {
      const leer = [...box.querySelectorAll(".frage-blk textarea.frage-voll, .frage-blk input.frage-voll")]
        .filter((e) => !String(e.value || "").trim())
        .map((e) => nu(e.getAttribute("aria-label")) || e.tagName.toLowerCase());
      return { ok: false, grund: "le bouton principal reste FERME apres que tout ce que la boite demande a ete rempli"
        + (leer.length ? ` ; champ(s) reste(s) vide(s) : ${leer.map((x) => `« ${x} »`).join(", ")}`
                       : " ; aucun champ de la boite n est vide")
        + ` ; le bouton ferme dit : « ${nu(b.getAttribute("title")) || "—"} »` };
    }
    b.click();
    return { ok: true };
  });
  if (!geklickt.ok) return { ok: false, frage: vorher, gefuellt, grund: geklickt.grund };
  for (let i = 0; i < 30; i++) {
    await warten(400);
    if (!(await frageLesen(page))) return { ok: true, frage: vorher, gefuellt, grundText: vorher.grundFeld ? grundText : null };
  }
  return { ok: false, frage: vorher, gefuellt, grund: "la boite de confirmation ne se referme pas apres le clic" };
}

/** Referme une boite RESTEE ouverte par le bouton secondaire (« Abbrechen »).
 *  Rien n est confirme, rien n est ecrit : c est le menage d un chemin de
 *  sortie, pour qu une boite oubliee ne poisse pas l ancre suivante. */
async function frageSchliessen(page) {
  if (!(await frageLesen(page))) return { ok: true, nichts: true };
  await page.evaluate(() => {
    const box = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".modal-bg .frage-box");
    const knoepfe = box ? [...box.querySelectorAll(".m-actions button")] : [];
    const b = knoepfe.find((x) => !x.classList.contains("btn-prim") && !x.disabled);
    if (b) b.click();
  }).catch(() => null);
  for (let i = 0; i < 15; i++) {
    await warten(300);
    if (!(await frageLesen(page))) return { ok: true };
  }
  return { ok: false, grund: "une boite de confirmation reste ouverte a l ecran" };
}

/** SUPPRIME UNE FICHE FABRIQUEE PAR LE LOT — et RIEN D AUTRE.
 *
 *  `fuhrparkRepository.loeschen` emporte le vehicule ET ses six collections
 *  liees, sans corbeille. Cette fonction refuse donc de partir sur une plaque
 *  qui ne porte pas la marque du lot : la garde est dans le code, pas dans une
 *  phrase de rapport. */
async function fahrzeugEntfernen(page, kz, marke = null) {
  if (!/^BE-FP1/i.test(String(kz || "").trim())) {
    return { ok: false, grund: `« ${kz} » ne porte pas la marque du lot (BE-FP1) : cette recette ne supprime aucune fiche trouvee dans le monde` };
  }
  const klick = await page.evaluate((k) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
    const c = s && [...s.querySelectorAll(".kf-item")].filter((x) => !x.classList.contains("blau"))
      .find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(k));
    if (!c) return { ok: false, grund: `carte « ${k} » introuvable dans la section 🚙` };
    const knoepfe = [...c.querySelectorAll(".kf-lt-akt button")];
    const b = knoepfe[1];
    if (!b) return { ok: false, grund: `la carte ne porte que ${knoepfe.length} bouton(s) d action : le 🗑 Löschen manque (droit d ecriture refuse ?)` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, label: nu(b.innerText) };
  }, kz);
  if (!klick.ok) return { ok: false, grund: klick.grund };

  let frage = null;
  for (let i = 0; i < 20 && !frage; i++) { await warten(400); frage = await frageLesen(page); }
  if (!frage) {
    return { ok: false, keineFrage: true,
      grund: "aucune boite de confirmation apres le 🗑 : la suppression d un vehicule ne doit jamais partir sans question (n°145, regle 1 du 04.09)" };
  }
  // « Fahrzeug wirklich löschen? » porte DEUX champs : le mot LÖSCHEN et,
  // depuis le 23.09, le Grund obligatoire. `frageBestaetigen` remplit les deux.
  const bestaetigt = await frageBestaetigen(page, marke || spur(`fahrzeugEntfernen ${kz}`, null));
  if (!bestaetigt.ok) { await frageSchliessen(page); return { ok: false, frage, grund: bestaetigt.grund }; }
  const weg = await karteAbwarten(page, SEK.fahrzeuge, kz, { da: false, sekunden: 45 });
  if (weg.karte) {
    return { ok: false, frage, grund: `la carte « ${kz} » est encore dans la liste 45 s apres la confirmation` };
  }
  return { ok: true, frage, gewartet_s: weg.gewartet_s };
}

// ------------------------------------------------------------
//  LA CARTE DE ZUORDNUNG
// ------------------------------------------------------------
/** Lit la carte d un vehicule sur l ecran « Auto ↔ Mitarbeiter » : le Fahrer
 *  dans sa pastille, le permis dans la sienne, le refus de TÜV s il y en a un,
 *  et l Historie si elle est deployee. */
const zuordnungKarte = (page, kz) => page.evaluate((kz) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🔗");
  if (!s) return { sektion: false };
  const k = [...s.querySelectorAll(".kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
  if (!k) return { sektion: true, karte: null,
    plaketten: [...s.querySelectorAll(".kf-item .kf-item-t")].map((t) => nu(t.innerText)) };
  const chips = [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({ text: nu(c.innerText), klassen: c.className }));
  // LA PERIODE SE LIT DANS SON SPAN, PAS DANS LA SOUPE DE LA LIGNE.
  // `[...z.querySelectorAll("span")]` ramassait AUSSI la pastille « aktiv », la
  // provenance `.fns` (« nom · 24.07.2026 », « beendet von … am … ») et, quand
  // la ligne est en edition, les calques `.datum-anzeige` de `DatumFeld`. Trois
  // sources de dates dans un seul texte : un releve pouvait reconnaitre une
  // borne cherchee dans la date d un AUTRE fait. On prend donc le premier
  // `<span>` ENFANT DIRECT qui n est ni la pastille, ni la provenance, ni le
  // ressort `.grow` — c est celui qui porte « von … bis … » / « seit … ».
  const hist = [...k.querySelectorAll(".fp-hist .fp-hist-z")].map((z) => {
    const eigen = [...z.children].find((x) => x.tagName === "SPAN"
      && !x.classList.contains("kf-chip") && !x.classList.contains("fns")
      && !x.classList.contains("grow"));
    return {
      name: nu((z.querySelector("b") || {}).innerText),
      zeitraum: nu(eigen ? eigen.innerText : ""),
      herkunft: nu((z.querySelector(".fns") || {}).innerText) || null,
      // Une ligne EN EDITION n a plus de span de periode : elle porte deux
      // champs de date. Le dire evite de la lire comme une ligne sans periode.
      bearbeitung: !!z.querySelector("input[type=date]"),
      aktiv: !!z.querySelector(".kf-chip.gruen"),
      text: nu(z.innerText),
    };
  });
  return {
    sektion: true,
    karte: {
      titel: nu((k.querySelector(".kf-item-t") || {}).innerText),
      fahrerChip: nu((chips.find((c) => c.text.includes("👤")) || {}).text) || null,
      chips,
      sperre: nu((k.querySelector(".kf-abl") || {}).innerText) || null,
      historieKnopf: nu((k.querySelector(".kf-item-h .linkbtn") || {}).innerText) || null,
      historieOffen: !!k.querySelector(".fp-hist"),
      historie: hist,
      periodeFormular: !!k.querySelector(".fp-periode-form"),
    },
  };
}, kz);

/** Deploie l Historie de la carte (le bouton « 🕓 Historie (n) » n existe que
 *  s il y a au moins une entree). */
const historieOeffnen = (page, kz) => page.evaluate((kz) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🔗");
  const k = s && [...s.querySelectorAll(".kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
  if (!k) return { ok: false, grund: "carte du vehicule absente de la section 🔗" };
  if (k.querySelector(".fp-hist")) return { ok: true, schon: true };
  const b = k.querySelector(".kf-item-h .linkbtn");
  if (!b) return { ok: false, grund: "aucun bouton « 🕓 Historie » sur la carte : ce vehicule n a encore aucune periode" };
  b.click();
  return { ok: true, label: nu(b.innerText) };
}, kz);

/** AUDIT DU 08.10.2026 (lot 1) · LES DEUX LISTES DE LA CARTE DE ZUORDNUNG
 *  SONT DES JOSANWAHL (FuhrparkBereich.jsx l.819 « Aktueller Fahrer
 *  (sofort) », dans le PREMIER `.kf-lt-form` ; l.831 « Fahrer für Periode »,
 *  dans `.fp-periode-form`). Rang 0 de chacune = « — niemand … » /
 *  « — Mitarbeiter wählen — » ; les hommes suivent, libelle
 *  `fahrerOptionLabel(nom, …)`. `select` ne les trouvait plus : le Fahrer ne
 *  se posait ni ne se retirait. La carte du vehicule `kz` recoit un repere,
 *  la liste se choisit par le NOM (ou le rang 0 pour retirer), se relit sur
 *  le bouton ; le FAIT reste la pastille 👤 (fahrerAbwarten). */
const zuordKarteMarkieren = (page, kz) => page.evaluate((kz) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🔗");
  const k = s && [...s.querySelectorAll(".kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
  document.querySelectorAll("[data-be-ziel=\"fp-zuord\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
  if (!k) return { ok: false, grund: "carte du vehicule absente de la section 🔗" };
  k.setAttribute("data-be-ziel", "fp-zuord");
  const jw = k.querySelector(".kf-lt-form .jw-knopf");
  return { ok: true, hauswahl: !!jw, nativ: !!k.querySelector(".kf-lt-form select"),
    gesperrt: !!(jw && jw.disabled), vorher: jw ? nu((jw.querySelector(".jw-wert") || {}).innerText) : null };
}, kz);

async function fahrerSetzen(page, kz, name) {
  const m = await zuordKarteMarkieren(page, kz);
  if (!m.ok) return m;
  if (!m.hauswahl) return fahrerSetzenRoh(page, kz, name);
  if (m.gesperrt) return { ok: false, grund: "la liste du Fahrer est desactivee (droit d ecriture refuse, ou envoi en cours)" };
  // Le choix ECRIT aussitot (`tuZuordnen`), et le bouton ne montre le nouveau
  // Fahrer qu au retour du magasin : la relecture lui laisse 15 s.
  const r = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"fp-zuord\"] .kf-lt-form", index: 0 }, name ? name : 0, { marke: "fp-fahrer-sofort", ms: 15000 }); if (await frageLesen(page)) { const b = await frageBestaetigen(page); if (!b.ok) return { ok: false, grund: `confirmation « Fahrer sofort wechseln? » : ${b.grund}` }; } // audit 10.11 tank m8 : le choix se confirme
  if (r.ok) return { ok: true, option: r.text, wert: null, vorher: m.vorher, art: r.art };
  // Le clic est parti sur la bonne ligne mais le bouton ne la montre pas
  // encore : le FAIT se juge sur la pastille 👤 (fahrerAbwarten), pas ici.
  if (r.gewollt) return { ok: true, option: r.gewollt, wert: null, vorher: m.vorher, art: r.art, bouton_relu: r.text };
  return { ok: false, grund: r.grund, optionen: r.optionen || null };
}

const fahrerSetzenRoh = (page, kz, name) => page.evaluate(({ kz, name }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🔗");
  const k = s && [...s.querySelectorAll(".kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
  if (!k) return { ok: false, grund: "carte du vehicule absente de la section 🔗" };
  const sel = k.querySelector(".kf-lt-form select");
  if (!sel) return { ok: false, grund: "le select « Aktueller Fahrer (sofort) » est absent de la carte" };
  if (sel.disabled) return { ok: false, grund: "le select du Fahrer est desactive (droit d ecriture refuse, ou envoi en cours)" };
  const opts = [...sel.options];
  // Retirer le conducteur : la premiere option (« — niemand … ») porte value "".
  const opt = name ? opts.find((x) => nu(x.textContent).includes(name)) : opts.find((x) => x.value === "");
  if (!opt) return { ok: false, grund: `aucune option du select ne porte « ${name} »`, optionen: opts.map((x) => nu(x.textContent)).slice(0, 20) };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  sel.scrollIntoView({ block: "center", behavior: "instant" });
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, option: nu(opt.textContent), wert: opt.value, vorher: nu((opts.find((x) => x.selected) || {}).textContent || "") };
}, { kz, name });

/** Attend que la pastille « 👤 … » dise (ou cesse de dire) ce nom. Le fait est
 *  la PASTILLE, jamais l option choisie dans le select. */
async function fahrerAbwarten(page, kz, name, { da = true, sekunden = 45 } = {}) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    letzte = await zuordnungKarte(page, kz);
    const chip = (letzte.karte && letzte.karte.fahrerChip) || "";
    // 24.09.2026 — CONTRE-VERIFICATION : « capitales CSS » (piege deja connu,
    // sonde-ecran-montants-casse). La pastille est lue par SON `.innerText`
    // (zuordnungKarte l.823), qui rend le texte APRES mise en forme —
    // `.kf-chip` majuscule tout son contenu par CSS (memes pastilles vues en
    // « NIEMAND ZUGEORDNET », « M07 KAMIL NOWAK », « GÜLTIG » ailleurs dans ce
    // meme lot). Le DOM garde la casse mixte de `FAHRER_NAME » (« M02 Emre
    // Kaya »), et un `chip.includes(name)` sensible a la casse ne mord donc
    // JAMAIS sur une pastille rendue — meme quand l affectation a reussi
    // (toast « ✓ Zuordnung gespeichert » recu, `gesetzt.wert` correct). La
    // fonction retombait alors en FAIL 45 s plus tard sur un ecran qui disait
    // pourtant la verite. La comparaison se fait donc SANS tenir compte de la
    // casse — la PRESENCE du nom est le fait qui compte, pas sa graphie.
    const jetzt = name ? chip.toLowerCase().includes(name.toLowerCase()) : false;
    if (jetzt === da) return { ok: true, chip, dauer_s: Math.round((Date.now() - t0) / 100) / 10, karte: letzte.karte };
    if (Date.now() - t0 > sekunden * 1000)
      return { ok: false, chip, dauer_s: Math.round((Date.now() - t0) / 100) / 10, karte: letzte.karte };
    await warten(800);
  }
}

/** Ouvre « ➕ Neue Periode (von–bis) » et pose ses trois champs. Audit lot 1 :
 *  le Fahrer de la periode est une JosanWahl (l.831) ; les dates se posent
 *  comme avant, le Fahrer ensuite par son NOM (etat local, aucune ecriture
 *  avant « ✓ Periode speichern »). */
async function periodeFormular(page, args) {
  const r = await periodeFormularRoh(page, args);
  if (!r.ok && r.getan && !r.getan.fahrer && args.name) {
    const m = await zuordKarteMarkieren(page, args.kz);
    const hat = m.ok && await page.evaluate(() => !!document.querySelector("[data-be-ziel=\"fp-zuord\"] .fp-periode-form .jw-knopf"));
    if (hat) {
      const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"fp-zuord\"] .fp-periode-form", index: 0 }, args.name, { marke: "fp-periode-fahrer" });
      const getan = { ...r.getan, fahrer: !!w.ok };
      const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([x]) => x);
      return { ...r, ok: !fehlt.length, getan, fehlt, fahrer_wahl: { ok: w.ok, text: w.text || null, grund: w.ok ? null : w.grund } };
    }
  }
  return r;
}

const periodeFormularRoh = (page, { kz, name, von, bis }) => page.evaluate(({ kz, name, von, bis }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🔗");
  const k = s && [...s.querySelectorAll(".kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
  if (!k) return { ok: false, grund: "carte du vehicule absente de la section 🔗" };
  const formen = [...k.querySelectorAll(".kf-lt-form")];
  const zweite = formen[1];
  if (!zweite) return { ok: false, grund: "le second bloc de la carte (Neue Periode) est absent" };
  if (!k.querySelector(".fp-periode-form")) {
    const b = zweite.querySelector("button.linkbtn");
    if (!b) return { ok: false, grund: "le lien « ➕ Neue Periode (von–bis) » est absent de la carte" };
    b.click();
    return { ok: true, geoeffnet: true };
  }
  const form = k.querySelector(".fp-periode-form");
  const sel = form.querySelector("select");
  const daten = [...form.querySelectorAll("input[type=date]")];
  // Les deux rendent la VERIFICATION, jamais le geste (voir `formularFuellen`).
  const setzenS = (el, wert) => {
    const opt = [...el.options].find((x) => nu(x.textContent).includes(wert));
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el.value === opt.value;
  };
  const setzenD = (el, wert) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return String(el.value) === String(wert);
  };
  const getan = {
    fahrer: sel ? setzenS(sel, name) : false,
    von: daten[0] ? setzenD(daten[0], von) : false,
    bis: daten[1] ? setzenD(daten[1], bis == null ? "" : bis) : false,
  };
  const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([x]) => x);
  return { ok: !fehlt.length, getan, fehlt, hinweis: nu((form.querySelector(".fns") || {}).innerText) };
}, { kz, name, von, bis });

/** Clique « ✓ Periode speichern » (le `button.btn-mini.gruen` du formulaire). */
const periodeSpeichern = (page, kz) => page.evaluate((kz) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🔗");
  const k = s && [...s.querySelectorAll(".kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
  const b = k && k.querySelector(".fp-periode-form button.btn-mini");
  if (!b) return { ok: false, grund: "bouton « ✓ Periode speichern » absent du formulaire de periode" };
  if (b.disabled) return { ok: false, grund: "le bouton « ✓ Periode speichern » est ferme (envoi en cours ?)" };
  b.click();
  return { ok: true, label: nu(b.innerText) };
}, kz);

/** Relit l Historie jusqu a ce qu une entree reponde au filtre, ou le cap. */
async function historieAbwarten(page, kz, passt, { sekunden = 45, da = true } = {}) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    await historieOeffnen(page, kz);
    await warten(300);
    letzte = await zuordnungKarte(page, kz);
    const hist = (letzte.karte && letzte.karte.historie) || [];
    const treffer = hist.filter(passt);
    if ((treffer.length > 0) === da)
      return { ok: true, treffer, historie: hist, dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000)
      return { ok: false, treffer, historie: hist, dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(900);
  }
}

/** Les deux boutons d une ligne d Historie : [0] ✎ bearbeiten, [1] 🗑 löschen
 *  (`.linkbtn.del`). L ORDRE ne se traduit pas. */
const historieAktion = (page, { kz, index, was }) => page.evaluate(({ kz, index, was }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🔗");
  const k = s && [...s.querySelectorAll(".kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
  const z = k && [...k.querySelectorAll(".fp-hist .fp-hist-z")][index];
  if (!z) return { ok: false, grund: "ligne d Historie introuvable a cet index" };
  const knoepfe = [...z.querySelectorAll("button.linkbtn")];
  const b = was === "loeschen" ? (z.querySelector("button.linkbtn.del") || knoepfe[1]) : knoepfe[0];
  if (!b) return { ok: false, grund: `bouton « ${was} » absent de la ligne d Historie` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText), zeile: nu(z.innerText) };
}, { kz, index, was });

/** Dans une ligne d Historie EN EDITION : pose les bornes et enregistre. */
const historieEditSpeichern = (page, { kz, index, von, bis }) => page.evaluate(({ kz, index, von, bis }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🔗");
  const k = s && [...s.querySelectorAll(".kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
  const z = k && [...k.querySelectorAll(".fp-hist .fp-hist-z")][index];
  if (!z) return { ok: false, grund: "ligne d Historie introuvable a cet index" };
  const daten = [...z.querySelectorAll("input[type=date]")];
  if (daten.length < 2) return { ok: false, grund: `la ligne n est pas en edition : ${daten.length} champ(s) de date au lieu de deux` };
  const setzen = (el, wert) => {
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return String(el.value) === String(wert);
  };
  const getan = {};
  if (von != null) getan.von = setzen(daten[0], von);
  if (bis != null) getan.bis = setzen(daten[1], bis);
  const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([x]) => x);
  // On n enregistre pas une ligne dont les bornes ne sont pas posees : le
  // refus qui suivrait serait celui de l instrument, pas celui de l app.
  if (fehlt.length) return { ok: false, getan, fehlt,
    grund: `les bornes de la ligne en edition ne se posent pas (${fehlt.join(", ")}) : rien n est enregistre` };
  const b = [...z.querySelectorAll("button.linkbtn")][0];
  if (!b) return { ok: false, grund: "bouton « ✓ Speichern » absent de la ligne en edition" };
  b.click();
  return { ok: true, label: nu(b.innerText), getan };
}, { kz, index, von, bis });

/** ACCROCHE UNE PIECE DU LOT A UNE FICHE DU LOT.
 *
 *  Une periode BORNEE posee par « ➕ Neue Periode » sur le vehicule nomme :
 *  elle donne au decompte de la boite de suppression quelque chose a compter,
 *  et elle part avec la cascade de CETTE fiche-la. La garde du prefixe est
 *  repetee ici : on n accroche rien a un vehicule du monde. */
async function periodeAnhaengen(page, o, g, kz) {
  if (!/^BE-FP1/i.test(String(kz || "").trim())) {
    return { ok: false, grund: `« ${kz} » ne porte pas la marque du lot (BE-FP1) : le lot n ecrit pas sur un vehicule du monde` };
  }
  const FAHRER = fahrerWaehlen(g);
  if (!FAHRER.id) return { ok: false, grund: FAHRER.grund };
  const fs = await fuehrerscheinSichern(page, o, g);
  if (!fs.ok) return { ok: false, grund: `precondition du permis : ${fs.grund}` };
  const auf = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const von = xVon(g), bis = xBis(g);
  const passt = (z) => z.name.includes(FAHRER.name)
    && traegtDatum(z.zeitraum, von) && traegtDatum(z.zeitraum, bis);

  const schon = await historieAbwarten(page, kz, passt, { sekunden: 4 });
  if (schon.treffer.length) return { ok: true, schon: true, zeile: schon.treffer[0], periode: { von, bis } };

  const karte = await zuordnungKarte(page, kz);
  if (!karte.sektion || !karte.karte) {
    return { ok: false, lu: { plaketten: karte.plaketten || null },
      grund: `aucune carte « ${kz} » dans la section 🔗 ZUORDNUNG` };
  }
  const oeffnen = await periodeFormular(page, { kz, name: FAHRER.name, von, bis });
  if (!oeffnen.ok) return { ok: false, grund: oeffnen.grund };
  await warten(700);
  const gefuellt = await periodeFormular(page, { kz, name: FAHRER.name, von, bis });
  if (!gefuellt.ok) {
    return { ok: false, lu: { gefuellt },
      grund: `le formulaire « Neue Periode » ne prend pas ses champs (${(gefuellt.fehlt || []).join(", ")})` };
  }
  const klick = await periodeSpeichern(page, kz);
  if (!klick.ok) return { ok: false, grund: klick.grund };
  const gelesen = await historieAbwarten(page, kz, passt, { sekunden: 45 });
  if (!gelesen.treffer.length) {
    const toasts = await toastsHolen(page).catch(() => []);
    return { ok: false, lu: { historie: gelesen.historie, toasts },
      grund: `la periode ${von} → ${bis} n apparait pas dans l Historie de « ${kz} » 45 s apres « ✓ Periode speichern »`
        + (toasts.length ? ` ; l ecran a dit : « ${toasts.map((t) => t.text).join(" | ").slice(0, 160)} »` : "") };
  }
  return { ok: true, schon: false, zeile: gelesen.treffer[0], periode: { von, bis } };
}

// ------------------------------------------------------------
//  LA FÜHRERSCHEIN-DATENBANK
// ------------------------------------------------------------
/** L en-tete compte (n/total) et les pastilles de bilan, puis la ligne d un
 *  homme nomme. Le nom vient du monde, jamais d un libelle d ecran. */
const fuehrerscheinLesen = (page, name) => page.evaluate((name) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🪪");
  if (!s) return { sektion: false };
  const kopf = nu((s.querySelector(".sec-t") || {}).innerText);
  const bilanz = [...s.querySelectorAll(".sec-b > .kf-lt-akt .kf-chip")].map((c) => nu(c.innerText));
  const t = s.querySelector("table.tbl");
  if (!t) return { sektion: true, kopf, bilanz, tabelle: false };
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
    const td = [...tr.querySelectorAll("td")];
    return {
      name: nu(td[0] && td[0].innerText),
      nummer: nu(td[1] && td[1].innerText),
      klasse: nu(td[2] && td[2].innerText),
      gueltigBis: nu(td[3] && td[3].innerText),
      status: nu(td[4] && td[4].innerText),
      statusKlassen: (td[4] && td[4].querySelector(".kf-chip") || {}).className || "",
      auto: nu(td[5] && td[5].innerText),
    };
  });
  return { sektion: true, kopf, bilanz, tabelle: true, anzahl: zeilen.length,
    zeile: zeilen.find((z) => z.name.includes(name)) || null,
    namen: zeilen.map((z) => z.name).slice(0, 20) };
}, name);

/** Ouvre le ✎ de la ligne d un homme. */
const fuehrerscheinEditOeffnen = (page, name) => page.evaluate((name) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🪪");
  if (!s) return { ok: false, grund: "section 🪪 (FÜHRERSCHEIN-DATENBANK) absente" };
  const tr = [...s.querySelectorAll("table.tbl tbody tr")]
    .find((x) => nu((x.querySelector("td") || {}).innerText).includes(name));
  if (!tr) return { ok: false, grund: `aucune ligne au nom de « ${name} » dans la FÜHRERSCHEIN-DATENBANK` };
  const b = tr.querySelector("button.linkbtn");
  if (!b) return { ok: false, grund: "le bouton ✎ est absent de la ligne (droit d ecriture refuse ?)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, name);

/** Remplit et enregistre le formulaire de permis (dans la section 🪪).
 *  Audit lot 1 (08.10.2026) : la Klasse est une JosanWahl
 *  (FuhrparkBereich.jsx l.912, options FS_KLASSEN dont le libelle EST la
 *  valeur) ; elle se pose apres les champs texte, en egalite. */
async function fuehrerscheinFuellen(page, d) {
  const r = await fuehrerscheinFuellenRoh(page, d);
  if (r.getan && r.getan.klasse) return r;
  const hat = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🪪");
    const box = s && s.querySelector(".kf-item.blau .fp-form");
    document.querySelectorAll("[data-be-ziel=\"fs-form\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    if (!box || !box.querySelector(".jw-knopf")) return false;
    box.setAttribute("data-be-ziel", "fs-form");
    return true;
  });
  if (!hat) return r;
  const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"fs-form\"]", index: 0 }, String(d.klasse), { genau: true, marke: "fs-klasse" });
  const getan = { ...(r.getan || {}), klasse: !!w.ok };
  const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([k]) => k);
  return { ...r, ok: !fehlt.length, getan, fehlt, klasse_wahl: { ok: w.ok, grund: w.ok ? null : w.grund } };
}

const fuehrerscheinFuellenRoh = (page, { nummer, klasse, gueltigBis }) => page.evaluate(({ nummer, klasse, gueltigBis }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🪪");
  const box = s && s.querySelector(".kf-item.blau .fp-form");
  if (!box) return { ok: false, grund: "le formulaire de permis n est pas ouvert (.kf-item.blau .fp-form absent)" };
  const texte = [...box.querySelectorAll("input")].filter((i) => !i.type || i.type === "text");
  const datum = [...box.querySelectorAll("input[type=date]")][0];
  const sel = box.querySelector("select");
  // Ici aussi : on rend la VERIFICATION, jamais le geste (voir `formularFuellen`).
  const setzen = (el, wert, select) => {
    if (select) {
      const opt = [...el.options].find((x) => x.value === String(wert) || nu(x.textContent) === String(wert));
      if (!opt) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return el.value === opt.value;
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return String(el.value) === String(wert);
  };
  const getan = {
    nummer: texte[0] ? setzen(texte[0], nummer) : false,
    klasse: sel ? setzen(sel, klasse, true) : false,
    gueltigBis: datum ? setzen(datum, gueltigBis) : false,
  };
  const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([k]) => k);
  return { ok: !fehlt.length, getan, fehlt };
}, { nummer, klasse, gueltigBis });

const fuehrerscheinSpeichern = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🪪");
  const b = s && s.querySelector(".kf-item.blau button.btn-prim");
  if (!b) return { ok: false, grund: "bouton « Speichern » absent du formulaire de permis" };
  if (b.disabled) return { ok: false, grund: "le bouton « Speichern » du permis est ferme" };
  b.click();
  return { ok: true, label: nu(b.innerText) };
});

/** UNE LIGNE VIDE — le tableau ecrit « — » quand le champ n existe pas. */
const leerFeld = (v) => { const s = String(v == null ? "" : v).replace(/\s+/g, " ").trim(); return s === "" || s === "—" || s === "-"; };

/** LE PAPIER D UN HOMME NE SE REECRIT PAS POUR FAIRE PASSER UNE RECETTE.
 *
 *  Le lot n a le droit d ECRIRE un permis que sur une ligne VIDE : c est alors
 *  un ajout, un objet qu il fabrique. Des que la ligne porte deja un numero ou
 *  une date de validite, la remplir est un ECRASEMENT — et la garde d avant
 *  (`/gruen/`) en faisait justement une cible : tout permis non vert (expire a
 *  dessein pour un scenario de refus, « laeuft bald ab », pose par un autre
 *  lot ou au pupitre) etait reecrit en silence, sans que rien ne soit repose. */
function fuehrerscheinDarfSchreiben(zeile) {
  if (!zeile) return { darf: false, grund: "aucune ligne a ce nom dans la FÜHRERSCHEIN-DATENBANK" };
  if (leerFeld(zeile.nummer) && leerFeld(zeile.gueltigBis)) return { darf: true };
  return { darf: false,
    grund: `${zeile.name} porte DEJA un permis (n° « ${zeile.nummer} », valable jusqu au « ${zeile.gueltigBis} », statut « ${zeile.status} ») : `
      + "le lot n ecrit un permis que sur une ligne vide, il ne reecrit pas le papier d un homme" };
}

/** LA PRECONDITION DES QUATRE ANCRES DE ZUORDNUNG : le conducteur du lot a un
 *  permis valable. Sans lui la porte refuse — et elle a raison (decision de
 *  le propriétaire du 07.08, JOSAN-P1-033).
 *
 *  Le permis pose ici est LAISSE en place : il est le papier d un homme du
 *  monde, pas un brouillon, et le defaire dans un chemin de sortie sur deux
 *  laisserait la maison dans un etat que personne n a choisi. Ce que le lot
 *  s interdit, c est d ECRASER un permis trouve — voir ci-dessus. */
async function fuehrerscheinSichern(page, o, g) {
  const FAHRER = fahrerWaehlen(g);
  if (!FAHRER.id) return { ok: false, grund: FAHRER.grund };
  const FAHRER_NAME = FAHRER.name;
  const auf = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const vorher = await fuehrerscheinLesen(page, FAHRER_NAME);
  if (!vorher.sektion) return { ok: false, grund: "la section 🪪 (FÜHRERSCHEIN-DATENBANK) n est pas rendue" };
  if (vorher.zeile && /gruen/.test(vorher.zeile.statusKlassen)) return { ok: true, schon: true, zeile: vorher.zeile };
  const darf = fuehrerscheinDarfSchreiben(vorher.zeile);
  if (!darf.darf) return { ok: false, zeile: vorher.zeile, grund: darf.grund };
  const offen = await fuehrerscheinEditOeffnen(page, FAHRER_NAME);
  if (!offen.ok) return { ok: false, grund: offen.grund };
  await warten(600);
  const gefuellt = await fuehrerscheinFuellen(page, { nummer: fsNummer(g), klasse: FS_KLASSE, gueltigBis: FS_BIS });
  if (!gefuellt.ok) return { ok: false, grund: `formulaire de permis : champs non poses (${gefuellt.fehlt.join(", ")})` };
  const klick = await fuehrerscheinSpeichern(page);
  if (!klick.ok) return { ok: false, grund: klick.grund };
  for (let i = 0; i < 45; i++) {
    await warten(1000);
    const z = await fuehrerscheinLesen(page, FAHRER_NAME);
    if (z.zeile && /gruen/.test(z.zeile.statusKlassen)) return { ok: true, schon: false, zeile: z.zeile };
  }
  const toasts = await toastsHolen(page).catch(() => []);
  return { ok: false, grund: `le permis de ${FAHRER_NAME} n est pas passe au vert 45 s apres « Speichern »`, toasts };
}

// ------------------------------------------------------------
//  LE DEPART COMMUN D UNE ANCRE
// ------------------------------------------------------------
async function anfangLot(page) {
  await toastsHorchen(page).catch(() => null);
  await toastsHolen(page).catch(() => []);
}

const BASIS_FAHRZEUG = (g) => ({
  name: "BE-FP1 Prüfwagen",
  typ: "auto",
  verbrauch: "",          // vide = herite de l Einstellung, puis du Standard
  tuevBis: "2027-09-30",
  status: "verfuegbar",
  notiz: `BE-Lauf fuhrpark lot 1 · ${tagVon(g)}`,
});

/** La voiture que S111 amene pour le radar : une fiche vierge, sans conducteur
 *  et sans periode, qui ne sert qu a porter la position de cout du mois. */
const BASIS_RADAR = (g) => ({
  ...BASIS_FAHRZEUG(g),
  name: "BE-FP1 Kostenradar",
  notiz: `BE-Lauf fuhrpark lot 1 · S111 · ${tagVon(g)}`,
});

// ------------------------------------------------------------
//  24.09.2026 — CONTRE-VERIFICATION : L ECRAN « Kfz-Kosten », POUR LA SEMENCE
//  DE `fuhrpark-unnoetige-kosten`.
//
//  Le radar 💡 (FuhrparkBereich.jsx#FahrzeuglisteTab) assemble `daten[f.id]`
//  par vehicule a partir des SEULES sources sures du module : Ereignisse et
//  Kfz-Kosten dates du mois courant pour `kostenMonat`, les periodes de
//  Zuordnung pour `einsatzTage` — JAMAIS un kilometrage (« Le kilométrage
//  n'a AUCUNE source sûre dans le Fuhrpark : on ne le déclare donc pas »,
//  meme fichier).
//
//  LE TOUR 5 A CRU QU UNE LIGNE DE COUT SUFFISAIT, ET C ETAIT FAUX. Le
//  raisonnement ecrit ici visait le motif « kosten_ohne_aktivitaet » de
//  `unnoetigeFahrzeuge` (kostenMonat > 0 ET km === 0). Or l ecran RETIRE ce
//  motif-la, a la ligne meme qui appelle la fonction :
//      .filter((u) => u.typ !== "kosten_ohne_aktivitaet")
//  « Le motif “… ohne gefahrene Kilometer” affirmerait une absence de
//  kilomètres que personne ici n'a relevée : il se tait tant que le parc n'en
//  mesure pas. » La semence s appuyait donc sur le SEUL motif que l app avait
//  decide de taire, et la section ne pouvait pas paraitre — quel que soit le
//  vehicule, quelle que soit la duree d attente. C est la cause du BLOCKED du
//  tour 5, et elle est dans la recette, pas dans l app.
//
//  CE QUE L ECRAN PEUT ENCORE RENDRE, ET LUI SEUL. `daten[f.id]` ne pose que
//  `periodeTage`, `einsatzTage`, `kostenMonat` et `pannen` : sans
//  `alleinFahrten`, sans `personenSchnitt` et sans `baustellenTage`, les
//  motifs ②, ③ et ④ se taisent eux aussi. Il reste ① « kaum_genutzt », et il
//  demande DEUX faits sur le MEME vehicule :
//    · `kostenMonat > 0` — une position Kfz-Kosten (ou un Ereignis chiffre)
//      datee du mois que la PAGE croit courant (l horloge de be-lauf, `--uhr`);
//    · `auslastung <= 0.3` — c est-a-dire AUCUNE Zuordnung dont `von` soit au
//      plus ce mois et `bis` au moins ce mois (l ecran met `einsatzTage` a 30
//      des qu il en trouve une, et a 0 sinon : il n y a pas d entre-deux).
//  Aucun des huit vehicules du monde ne peut porter le second fait (tous ont
//  une periode ouverte depuis le 22.09), et « BE-FP1 A » non plus (les ancres
//  de Zuordnung de ce lot lui en posent). La semence amene donc SA voiture,
//  `KZ_RADAR`, vierge de toute periode, et lui pose SA ligne de cout : les
//  deux faits sont alors vrais du meme objet, et la ligne que le radar rend
//  nomme cette plaque-la. Les deux sont retires en sortant.
//
//  CES OUTILS COPIENT, VERBATIM POUR LES SELECTEURS, LE GESTE DEJA PROUVE DE
//  `fuhrpark-kfzkosten-erfassen` / `fuhrpark-kfzkosten-loeschen` (lot 4, PASS
//  au tour 4) : meme formulaire `.kf-item.blau .fp-form` (Kostenart, vehicule
//  vise par la PLAQUE que la semence vient de fabriquer — `fahrzeugAuswahlLabel`
//  ouvre l option par le Kennzeichen, logic.js l.81-87 — et jamais une plaque
//  du monde), meme bouton « ＋ » de `.sec-h`, meme 🗑 de ligne. Le vehicule
//  n est plus « le premier du select » : cette voiture-la est toujours une
//  voiture du monde, qui porte une Zuordnung ouverte, et le radar se tait sur
//  elle. Ils restent LOCAUX a ce
//  lot (aucun fichier partage, aucun import d un autre lot) : seule la
//  CONNAISSANCE du DOM est reprise, pas le code.
// ------------------------------------------------------------
const KOSTEN_MARKE = "BE-FP1 Kostenradar";
const KOSTEN_BETRAG = "77.70";
const KOSTEN_ART = "sonstiges";

// ------------------------------------------------------------
//  24.09.2026 (tour 5, FAIL « la ligne BE-FP1 Kostenradar ne se relit pas au
//  tableau apres Speichern », lu = { semence: { deja_la: false } } et RIEN
//  d autre) — CE QUE LE CODE PROUVE, ET CE QU IL NE PROUVE PAS.
//  Prouve : le formulaire s est referme, et `KfzKostenTab` ne le referme
//  qu APRES le `await fp.kfzKostenSpeichern` (FuhrparkBereich.jsx l.1889-1894 :
//  un refus de la porte — droit, mois clos, montant — le laisse ouvert avec un
//  toast). Le tableau rend TOUTES les positions, sans filtre ni pagination
//  (logic.js#kfzKostenAngereichert l.607-615, FuhrparkBereich.jsx
//  l.1966-1984). Le chemin de l app est donc sain, et `fuhrpark-kfzkosten-
//  erfassen` (lot 4, PASS au tour 4) ecrit et relit la MEME ligne sur la
//  MEME table.
//  Non prouve : pourquoi CETTE relecture-ci n a rien vu pendant 45 s. Le lu
//  du tour 5 ne disait ni combien de lignes portait le tableau, ni s il etait
//  seulement celui de l ecran. La semence s ecartait du chemin prouve du lot 4
//  sur trois gardes, et ce sont elles que ces outils reprennent : (1) l ecran
//  se juge a sa SIGNATURE — bande de totaux ET tableau de SIX colonnes dans
//  `.content` (celui de la Versicherung en a sept) — et non a l entree active
//  du menu, que `zumSchirm` accepte 900 ms apres le clic ; (2) chaque
//  selecteur part de `.content`, jamais du document entier ; (3) la marque se
//  compare par EGALITE sur la colonne Bezeichnung, le formulaire trouve ouvert
//  est desarme et celui de « ＋ » exige VIERGE, la date est posee au jour du
//  lauf (le radar ne lit que le mois courant). Et le lu dit desormais combien
//  de lignes le tableau portait (`lignes_du_ledger`) et combien a la marque
//  (`residus`) : un nouveau rouge nommera ce qu il a vu.
//  ET LE RESIDU POSSIBLE DU TOUR 5 : si la ligne a ete ecrite sans etre relue,
//  elle est restee au ledger (le retrait n etait pas atteint). Toute ligne
//  dont la Bezeichnung EST la marque du lot est a lui : la semence la reprend,
//  et le retrait les efface TOUTES, une par une, par le 🗑 de chacune.
// ------------------------------------------------------------

/** L ecran Kfz-Kosten est pose : bande de totaux ET tableau de six colonnes. */
async function zumKostenSchirm(page, o) {
  const auf = await zumSchirm(page, o, "fzkosten", "Kfz-Kosten");
  if (!auf.ok) return auf;
  for (let i = 0; i < 60; i++) {
    const sig = await page.evaluate(() => {
      const W = document.querySelector(".content") || document;
      const t = W.querySelector("section.sec table.tbl");
      return { totaux: !!W.querySelector(".kf-lt-betraege"), spalten: t ? t.querySelectorAll("thead th").length : 0 };
    }).catch(() => ({ totaux: false, spalten: 0 }));
    if (sig.totaux && sig.spalten === 6) return { ok: true, wo: auf.wo, signatur: sig };
    await warten(500);
  }
  return { ok: false, grund: "ecran « Kfz-Kosten » non pose : ni bande de totaux ni tableau de six colonnes dans `.content` apres 30 s" };
}

/** Les lignes du ledger Kfz-Kosten, filtrees sur la Bezeichnung (colonne 2). */
const kostenZeilenLesen = (page, marke) => page.evaluate((marke) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const W = document.querySelector(".content") || document;
  const t = W.querySelector("section.sec table.tbl");
  if (!t) return null;
  const alle = [...t.querySelectorAll("tbody tr")].map((tr) => {
    const td = [...tr.querySelectorAll("td")];
    // La colonne 1 porte « 🚗 <plaque> · <nom> » (ou « Flotte ») : sans elle,
    // la semence ne savait pas SUR QUELLE voiture sa ligne etait posee.
    return { fahrzeug: nu((td[1] || {}).innerText), bezeichnung: nu((td[2] || {}).innerText),
      datum: nu((td[3] || {}).innerText), betrag: nu((td[4] || {}).innerText) };
  });
  // L EGALITE, pas la sous-chaine : « BE-FP1 Kostenradar » est un nom entier.
  return { alle: alle.length, treffer: marke ? alle.filter((z) => z.bezeichnung === marke) : alle };
}, marke || null);

/** Ouvre le formulaire d AJOUT (le « ＋ » de l en-tete de la section de
 *  l ecran), et JAMAIS un formulaire d edition trouve ouvert : celui de « ✎ »
 *  porte l id d une ligne existante, l enregistrer l ecraserait. */
async function kostenPlusOeffnen(page) {
  const zustand = () => page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const W = document.querySelector(".content") || document;
    const box = W.querySelector(".kf-item.blau");
    if (!box) return { offen: false };
    const inputs = [...box.querySelectorAll(".fp-form input")];
    const txt = inputs.filter((i) => i.type === "text")[0] || null;
    const zahl = inputs.filter((i) => i.type === "number")[0] || null;
    return { offen: true, vierge: (txt ? !nu(txt.value) : true) && (zahl ? !nu(zahl.value) : true) };
  });
  const vor = await zustand();
  if (vor.offen) {
    await page.evaluate(() => {
      const W = document.querySelector(".content") || document;
      const b = W.querySelector(".kf-item.blau .kf-lt-akt button.btn-ghost");
      if (b) b.click();
    });
    await warten(700);
    if ((await zustand()).offen) return { ok: false, grund: "un formulaire Kfz-Kosten etait deja ouvert et « Abbrechen » ne le referme pas : le lot n ecrit pas dans un formulaire qu il n a pas ouvert" };
  }
  const k = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const W = document.querySelector(".content") || document;
    const kopf = W.querySelector("section.sec .sec-h");
    if (!kopf) return { ok: false, grund: "l en-tete de l ecran Kfz-Kosten (.sec-h) n est pas rendu" };
    const b = [...kopf.querySelectorAll("button")].find((el) => nu(el.innerText).startsWith("＋") && !el.disabled);
    if (!b) return { ok: false, grund: "aucun bouton « ＋ Kfz-Kosten » dans l en-tete" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  });
  if (!k.ok) return k;
  await warten(700);
  const nach = await zustand();
  if (!nach.offen) return { ok: false, grund: "« ＋ Kfz-Kosten » a ete clique et aucun formulaire (.kf-item.blau) ne s est ouvert" };
  if (!nach.vierge) return { ok: false, grund: "le formulaire ouvert par « ＋ » n est PAS vierge : c est un formulaire d EDITION, le lot n y ecrit pas" };
  return { ok: true };
}

/** Remplit le formulaire Kfz-Kosten ouvert (racine `.content`). Le vehicule
 *  est vise par SA PLAQUE — celle que la semence vient de fabriquer, jamais
 *  une plaque du monde : le radar ne parle que d un vehicule sans Zuordnung du
 *  mois. La date est celle du jour du lauf (le radar lit le mois courant, tel
 *  que la PAGE le croit : `--uhr` de be-lauf). */
//
//  AUDIT DU 08.10.2026 (lot 1) : Kostenart et Fahrzeug sont des JosanWahl
//  (FuhrparkBereich.jsx l.1965 et l.1969) ; `.fp-form select` rendait « 0
//  select(s) » et le formulaire n etait jamais rempli. La Kostenart se pose
//  par son RANG dans KFZ_KOSTEN_ART (fuhrpark/logic.js l.569, libelles
//  traduits), le Fahrzeug par SA PLAQUE (l option s ecrit
//  `fahrzeugAuswahlLabel`, « <plaque> · <nom> »), et la relecture compare le
//  DEBUT du libelle a la plaque : poser le cout sur une autre voiture rendrait
//  un radar qui ne parle pas de notre objet. Les champs texte suivent.
const KFZ_KOSTEN_ART = ["kfz_steuer", "versicherung", "leasing", "reparatur", "sonstiges"];
async function kostenFormFuellen(page, w) {
  const lage = await page.evaluate(() => {
    const W = document.querySelector(".content") || document;
    const box = W.querySelector(".kf-item.blau");
    document.querySelectorAll("[data-be-ziel=\"kk-form\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    if (!box) return { da: false };
    box.setAttribute("data-be-ziel", "kk-form");
    return { da: true, nativ: box.querySelectorAll(".fp-form select").length, hauswahl: box.querySelectorAll(".fp-form .jw-knopf").length };
  });
  if (!lage.da) return { ok: false, grund: "formulaire Kfz-Kosten introuvable (.kf-item.blau)" };
  if (lage.nativ >= 2 || lage.hauswahl < 2) return kostenFormFuellenRoh(page, w);
  const manque = [];
  const W2 = "[data-be-ziel=\"kk-form\"] .fp-form";
  const rang = KFZ_KOSTEN_ART.indexOf(String(w.art));
  const a = rang < 0 ? { ok: false, grund: `« ${w.art} » n est pas une Kostenart` }
    : await waehlen(page, null, { innerhalb: W2, index: 0 }, rang, { marke: "kk-art" });
  if (!a.ok) manque.push("art");
  const f = await waehlen(page, null, { innerhalb: W2, index: 1 }, w.kennzeichen, { marke: "kk-fahrzeug" });
  const fz = f.ok && String(f.text || "").startsWith(w.kennzeichen) ? { wert: null, text: f.text } : null;
  if (!fz) manque.push(`fahrzeug (aucune option « ${w.kennzeichen} … » dans la liste du formulaire${f.grund ? " : " + f.grund : ""})`);
  const t = await kostenFormFuellenRoh(page, { ...w, ohneListen: true });
  if (!t.ok && t.grund) manque.push(t.grund);
  return { ok: !manque.length, fahrzeug: fz, art: a.ok ? a.text : null,
    grund: manque.length ? `champ(s) manquant(s) : ${manque.join(", ")}` : undefined };
}

const kostenFormFuellenRoh = (page, w) => page.evaluate((w) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const W = document.querySelector(".content") || document;
  const box = W.querySelector(".kf-item.blau");
  if (!box) return { ok: false, grund: "formulaire Kfz-Kosten introuvable (.kf-item.blau)" };
  const setTxt = (el, wert) => {
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };
  const setSel = (sel, pred) => {
    if (!sel) return null;
    const opt = [...sel.options].find(pred);
    if (!opt) return null;
    Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { wert: opt.value, text: nu(opt.textContent) };
  };
  const selects = [...box.querySelectorAll(".fp-form select")];
  if (!w.ohneListen && selects.length < 2) return { ok: false, grund: `${selects.length} select(s) dans le formulaire, 2 attendus (Kostenart, Fahrzeug)` };
  const inputs = [...box.querySelectorAll(".fp-form input")];
  const bezFeld = inputs.filter((i) => i.type === "text")[0] || null;
  const betragFeld = inputs.filter((i) => i.type === "number")[0] || null;
  const datumFeld = inputs.filter((i) => i.type === "date")[0] || null;
  const manque = [];
  let fz = null;
  if (!w.ohneListen) {
    if (!setSel(selects[0], (o) => o.value === w.art)) manque.push("art");
    // L option porte « <plaque> · <nom> » (fahrzeugAuswahlLabel) : on ouvre la
    // NOTRE par sa plaque, et si elle n y est pas on le DIT — poser le cout sur
    // une autre voiture rendrait un radar qui ne parle pas de notre objet.
    fz = setSel(selects[1], (o) => !!o.value && nu(o.textContent).startsWith(w.kennzeichen));
    if (!fz) manque.push(`fahrzeug (aucune option « ${w.kennzeichen} … » dans le select du formulaire)`);
  }
  if (!setTxt(bezFeld, w.bezeichnung)) manque.push("bezeichnung");
  if (!setTxt(betragFeld, w.betrag)) manque.push("betrag");
  if (w.datum && !setTxt(datumFeld, w.datum)) manque.push("datum");
  return { ok: !manque.length, fahrzeug: fz,
    grund: manque.length ? `champ(s) manquant(s) : ${manque.join(", ")}` : undefined };
}, w);

/** « Speichern » du formulaire Kfz-Kosten ouvert. */
const kostenFormSpeichern = (page) => page.evaluate(() => {
  const W = document.querySelector(".content") || document;
  const box = W.querySelector(".kf-item.blau");
  const b = box && box.querySelector(".kf-lt-akt button.btn-prim");
  if (!b) return { ok: false, grund: "bouton d enregistrement absent du formulaire Kfz-Kosten" };
  if (b.disabled) return { ok: false, grund: "le bouton d enregistrement est ferme" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
});

async function kostenFormGeschlossen(page, sekunden = 30) {
  const t0 = Date.now();
  for (;;) {
    const offen = await page.evaluate(() => !!(document.querySelector(".content") || document).querySelector(".kf-item.blau"));
    if (!offen) return true;
    if (Date.now() - t0 > sekunden * 1000) return false;
    await warten(400);
  }
}

/** Clique, DANS la PREMIERE ligne dont la Bezeichnung EST `marke`, le bouton
 *  qui porte `pikto`. Toutes ces lignes sont a ce lot (la marque est un nom
 *  entier que lui seul ecrit) : le retrait les efface une par une. */
const kostenZeileKnopf = (page, marke, pikto) => page.evaluate(({ marke, pikto }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const W = document.querySelector(".content") || document;
  const t = W.querySelector("section.sec table.tbl");
  if (!t) return { ok: false, grund: "aucun tableau sur l ecran Kfz-Kosten" };
  const zeilen = [...t.querySelectorAll("tbody tr")]
    .filter((tr) => nu(([...tr.querySelectorAll("td")][2] || {}).innerText) === marke);
  if (!zeilen.length) return { ok: false, grund: `aucune ligne dont la Bezeichnung est « ${marke} »` };
  const tr = zeilen[0];
  const b = [...tr.querySelectorAll("button")].find((x) => nu(x.innerText).includes(pikto) && !x.disabled);
  if (!b) return { ok: false, grund: `aucun bouton « ${pikto} » sur la ligne « ${marke} »` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, anzahl: zeilen.length };
}, { marke, pikto });

/** ATTEND QUE LE CORPS DU LEDGER Kfz-Kosten SOIT PEUPLE, et rend la lecture
 *  filtree sur la marque du lot.
 *
 *  24.09.2026, RELECTURE — `zumKostenSchirm` attend l EN-TETE (la bande de
 *  totaux et les six colonnes du `thead`), pas le CORPS. Entre les deux,
 *  `kostenZeilenLesen` rend `{ alle: 0, treffer: [] }` : un menage qui lit ce
 *  zero-la conclut « rien a retirer » sur une table qui n a pas fini de se
 *  peupler, exactement comme `kartenLesen` rend `[]` sous le squelette de la
 *  section 🚙. Le ledger du monde VT2609 porte des dizaines de lignes et cette
 *  ancre vient d en poser une : on exige donc AU MOINS UNE ligne avant de
 *  juger quoi que ce soit. Un tableau qui reste vide n est pas un tableau
 *  propre, c est un tableau qu on n a pas lu. */
async function kostenLedgerAbwarten(page, sekunden = 30) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    letzte = await kostenZeilenLesen(page, KOSTEN_MARKE);
    if (letzte && letzte.alle > 0) {
      return { ok: true, alle: letzte.alle, treffer: letzte.treffer, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    }
    if (Date.now() - t0 > sekunden * 1000) {
      return { ok: false, alle: letzte ? letzte.alle : null, treffer: letzte ? letzte.treffer : [],
        grund: letzte
          ? `le tableau Kfz-Kosten n a rendu AUCUNE ligne en ${sekunden} s : le menage ne conclut pas sur un ledger vide`
          : `aucun tableau (section.sec table.tbl) sur l ecran Kfz-Kosten ${sekunden} s apres son ouverture` };
    }
    await warten(700);
  }
}

/** RETIRE DU LEDGER Kfz-Kosten TOUTES les lignes dont la Bezeichnung EST la
 *  marque du lot — celle de ce lauf comme celles qu un lauf interrompu aurait
 *  laissees : la marque est un nom ENTIER que seule cette ancre ecrit. Chaque
 *  🗑 passe par sa boite (motif Pflicht), et l absence se relit en boucle,
 *  30 s par ligne. Au plus six : au-dela, quelque chose d autre ecrit cette
 *  marque, et l ancre le DIT plutot que de le taire.
 *
 *  ET LA FIN PROUVE L ABSENCE DE SON PROPRE OBJET (relecture du 24.09) : la
 *  derniere relecture attend un ledger PEUPLE, puis exige qu aucune ligne a la
 *  marque ne porte encore la plaque `kz` — celle que l ancre a semee. Un
 *  compte a zero sur une table qui n a pas fini de se peupler ne prouve rien ;
 *  la plaque, elle, est l objet que le menage doit avoir fait disparaitre.
 *  L ecran Kfz-Kosten doit etre pose (zumKostenSchirm). */
async function kostenZeilenEntfernen(page, g, kz = KZ_RADAR) {
  let entfernt = 0;
  const bereit = await kostenLedgerAbwarten(page, 30);
  if (!bereit.ok) return { ok: false, entfernt, grund: bereit.grund };
  for (let runde = 0; runde < 6; runde++) {
    const vorher = (await kostenZeilenLesen(page, KOSTEN_MARKE) || { treffer: [] }).treffer.length;
    if (!vorher) break;
    const knopf = await kostenZeileKnopf(page, KOSTEN_MARKE, "🗑");
    if (!knopf.ok) return { ok: false, entfernt, grund: knopf.grund };
    const boite = await frageBestaetigen(page, spur("fuhrpark-unnoetige-kosten · retrait", g));
    if (!boite.ok) { await frageSchliessen(page); return { ok: false, entfernt, grund: boite.grund }; }
    let weniger = false;
    for (let i = 0; i < 30 && !weniger; i++) {
      const jetzt = (await kostenZeilenLesen(page, KOSTEN_MARKE) || { treffer: [] }).treffer.length;
      weniger = jetzt < vorher;
      if (!weniger) await warten(1000);
    }
    if (!weniger) return { ok: false, entfernt, grund: `la ligne « ${KOSTEN_MARKE} » reste au tableau Kfz-Kosten 30 s apres le retrait` };
    entfernt += 1;
  }
  // LA PREUVE, PAS LE COMPTE : on relit un ledger peuple, et on y cherche SA
  // plaque. Une relecture qui retombe sur une table vide n est pas un succes.
  const schluss = await kostenLedgerAbwarten(page, 30);
  if (!schluss.ok) return { ok: false, entfernt, grund: `relecture finale du menage : ${schluss.grund}` };
  const meine = schluss.treffer.filter((z) => String(z.fahrzeug || "").includes(kz));
  if (meine.length) {
    return { ok: false, entfernt, zeilen_im_ledger: schluss.alle,
      grund: `la ligne « ${KOSTEN_MARKE} » posee sur « ${kz} » est ENCORE au tableau Kfz-Kosten apres le menage `
        + `(${meine.length} ligne(s), ledger de ${schluss.alle} lignes)` };
  }
  if (schluss.treffer.length) {
    return { ok: false, entfernt, zeilen_im_ledger: schluss.alle,
      grund: `${schluss.treffer.length} ligne(s) « ${KOSTEN_MARKE} » restent apres six retraits `
        + "(residu d un lauf interrompu, sur une autre plaque)" };
  }
  return { ok: true, entfernt, zeilen_im_ledger: schluss.alle, ohne_plakette: kz };
}

/** RETIRE DU PARC TOUTES les fiches dont la plaque commence par `BE-FP1 K` :
 *  la voiture du radar de ce lauf, et celle qu un lauf interrompu aurait
 *  laissee. Ce prefixe n est ecrit que par cette ancre — `BE-FP1 N…` est a
 *  `fahrzeug-anlegen`, `BE-FP1 A` au Pruefwagen, `BE-FP1 X` a `fahrzeug-
 *  loeschen` — et `fahrzeugEntfernen` refuse de lui-meme toute plaque hors
 *  `BE-FP1`. La suite du nom ne porte que des majuscules et des chiffres
 *  (`LAUF_MARKE`) : « BE-FP1 Kostenradar », qui est le NOM de la fiche et non
 *  sa plaque, ne peut pas etre pris pour une cible.
 *
 *  24.09.2026, RELECTURE — TROIS CHOSES QUE CE MENAGE DOIT FAIRE AVANT DE DIRE
 *  « ok », et qu il ne faisait pas :
 *   (1) ATTENDRE LA LISTE comme le chemin de lecture l attend. `zumSchirm`
 *       rend la main 900 ms apres le clic de menu ; la section 🚙 est alors
 *       rendue mais ses cartes arrivent encore (`fp.laedt`), et `kartenLesen`
 *       rend `[]` — qui est VRAI. Le garde `if (!alle)` ne se declenchait pas,
 *       `ziele` etait vide, et la fonction rendait « ok, rien a retirer » sans
 *       avoir jamais regarde le parc.
 *   (2) REFUSER DE CONCLURE SUR UN PARC VIDE. Le monde VT2609 porte huit
 *       vehicules et le lot en ajoute les siens : zero carte n est pas un parc
 *       propre, c est un ecran qu on n a pas lu.
 *   (3) FINIR PAR LA PREUVE DE SON PROPRE OBJET. L absence de CIBLE ne dit
 *       rien de la fiche que l ancre a posee : la fin exige les trois faits
 *       ensemble — la section a fini de charger, elle rend des cartes, et
 *       AUCUNE ne porte `kz` — et laisse 45 s a une suppression en vol pour
 *       atteindre le serveur (doctrine B). Les trois ensemble, parce que le
 *       parc vide d un rechargement suffirait sinon a « prouver » l absence.
 *  L ecran Fahrzeugliste doit etre pose. */
async function radarWagenEntfernen(page, g, kz = KZ_RADAR) {
  const bereit = await fahrzeugListeAbwarten(page, 30);
  if (!bereit.ok) return { ok: false, entfernt: [], grund: bereit.grund };
  const alle = await kartenLesen(page, SEK.fahrzeuge);
  if (!alle) return { ok: false, entfernt: [], grund: "la section 🚙 (FUHRPARK — FAHRZEUGE) n est pas rendue" };
  if (!alle.length) {
    return { ok: false, entfernt: [],
      grund: "le parc n a rendu AUCUNE carte : le menage ne conclut pas sur une liste vide "
        + `(le monde VT2609 en porte huit, et la fiche « ${kz} » de cette ancre devrait s y ajouter)` };
  }
  const ziele = [...new Set(alle.map((k) => (/BE-FP1 K[A-Z0-9]{3,}/.exec(k.titel) || [])[0]).filter(Boolean))];
  const entfernt = [], geblieben = [];
  for (const ziel of ziele) {
    const fort = await fahrzeugEntfernen(page, ziel, spur("fuhrpark-unnoetige-kosten · Aufraeumen", g));
    if (fort.ok) entfernt.push(ziel);
    else geblieben.push(`« ${ziel} » : ${fort.grund}`);
  }
  if (geblieben.length) {
    return { ok: false, entfernt, geblieben, karten_im_parc: alle.length,
      grund: `fiche(s) du radar restee(s) au parc — ${geblieben.join(" ; ")}` };
  }
  // LA PREUVE DE SON PROPRE OBJET, ET SUR UNE LISTE PEUPLEE. Un
  // `karteAbwarten(da:false)` seul se contenterait du parc vide que la section
  // rend pendant qu elle recharge apres la suppression : « aucune carte ne
  // porte cette plaque » serait alors vrai de TOUTES les plaques du monde. On
  // exige donc les trois faits ensemble — la section a fini de charger, elle
  // rend des cartes, et aucune ne porte `kz` — et on laisse 45 s a une
  // suppression en vol pour atteindre le serveur (doctrine B).
  const t0 = Date.now();
  let letzte = null, lage = null;
  for (;;) {
    lage = await fahrzeugListeAbwarten(page, 20);
    letzte = lage.ok ? await kartenLesen(page, SEK.fahrzeuge) : null;
    const rest = (letzte || []).filter((k) => k.titel.includes(kz));
    if (letzte && letzte.length && !rest.length) {
      return { ok: true, entfernt, karten_im_parc: letzte.length, ohne_plakette: kz,
        gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    }
    if (Date.now() - t0 > 45 * 1000) {
      return { ok: false, entfernt, karten_im_parc: letzte ? letzte.length : null,
        grund: rest.length
          ? `la fiche « ${kz} » est ENCORE au parc 45 s apres le menage (titre « ${rest[0].titel} ») : `
            + "le menage a balaye le prefixe sans faire disparaitre son propre objet"
          : `le parc n a pas rendu de liste lisible dans les 45 s qui suivent le menage `
            + `(${lage.ok ? "0 carte" : lage.grund}) : l absence de « ${kz} » n y est pas prouvee` };
    }
    await warten(1000);
  }
}

export const GESTE = {

  // ----------------------------------------------------------
  //  S110 · Fahrzeugliste › ＋ Fahrzeug hinzufügen / ✎ Bearbeiten.
  //  Fiche : le bouton ouvre `FahrzeugFormular` en tete de liste ; la saisie
  //  passe par `fuhrparkRepository.speichern`, qui refuse un Kennzeichen vide,
  //  un type inconnu, un Verbrauch <= 0, un statut inconnu et un Kennzeichen
  //  DEJA pris ; le refus s ecrit DANS le formulaire (S11) et la saisie reste.
  //  Cette ancre porte les DEUX moities du titre : on cree, on relit apres
  //  rechargement (le seul temoin que le serveur a garde), puis on rouvre la
  //  MEME fiche par « ✎ Bearbeiten » et on repousse le TÜV — le document dit
  //  que l ancienne date est alors nommee separement dans la trace.
  //
  //  SUR UNE PLAQUE NEUVE A CHAQUE PASSAGE (`KZ_NEU`). Tant que l ancre
  //  travaillait sur une plaque LAISSEE en place, le deuxieme lauf retrouvait
  //  la fiche et rendait PASS sans avoir ouvert « ＋ Fahrzeug hinzufügen » : la
  //  moitie CREATION n etait plus mesuree, justement au rejeu. La fiche du lauf
  //  est retiree en sortant — c est un objet du lot — et ce que le menage a
  //  fait est dit dans `lu.aufgeraeumt` ; s il echoue, la fiche restee porte la
  //  marque `BE-FP1 N…` et ne ressemble a aucune fiche du monde.
  // ----------------------------------------------------------
  "fuhrpark-fahrzeug-anlegen": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const vorher = await karteVon(page, SEK.fahrzeuge, KZ_NEU);
    if (!vorher.sektion) {
      return { statut: "BLOCKED",
        grund: "la section 🚙 « FUHRPARK — FAHRZEUGE » n est pas rendue sur l ecran Fahrzeugliste" };
    }
    if (vorher.karte) {
      return { statut: "BLOCKED", lu: { karte: vorher.karte },
        grund: `la plaque du lauf « ${KZ_NEU} » est deja dans le parc : la clause de CREATION ne se mesure pas sur une fiche trouvee` };
    }

    // 1. CREER — et c est bien la creation qui est mesuree, jamais un rejeu.
    const basis = BASIS_FAHRZEUG(g);
    const gesichert = await fahrzeugSichern(page, o, g, KZ_NEU, basis);
    if (!gesichert.ok) return { statut: gesichert.art || "FAIL", lu: gesichert.lu || null, grund: gesichert.grund };
    if (gesichert.schon) {
      return { statut: "BLOCKED", lu: { karte: gesichert.karte },
        grund: `« ${KZ_NEU} » etait deja la : « ＋ Fahrzeug hinzufügen » n a pas ete joue, et un PASS ne mesurerait rien` };
    }
    const angelegt = gesichert.karte;

    // LE MENAGE DE LA FICHE DU LAUF, SUR TOUS LES CHEMINS DE SORTIE. Il ne
    // touche qu a `KZ_NEU`, fabriquee dix lignes plus haut par cette ancre.
    let aufgeraeumt = null;
    const aufraeumen = async () => {
      if (aufgeraeumt) return aufgeraeumt;
      try {
        await frageSchliessen(page);
        const lage = await formularLage(page);
        if (lage.offen) await formularAbbrechen(page);
        const auf3 = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
        if (!auf3.ok) { aufgeraeumt = { ok: false, grund: auf3.grund, rest_im_parc: KZ_NEU }; return aufgeraeumt; }
        const fort = await fahrzeugEntfernen(page, KZ_NEU, spur("fuhrpark-fahrzeug-anlegen · Aufraeumen", g));
        aufgeraeumt = fort.ok ? { ok: true } : { ok: false, grund: fort.grund, rest_im_parc: KZ_NEU };
      } catch (e) {
        aufgeraeumt = { ok: false, grund: String((e && e.message) || e), rest_im_parc: KZ_NEU };
      }
      return aufgeraeumt;
    };
    const raus = async (ergebnis) => {
      const a = await aufraeumen();
      return { ...ergebnis, lu: { ...(ergebnis.lu || {}), aufgeraeumt: a } };
    };

    // 2. RELIRE APRES RECHARGEMENT — « React affiche » n est pas « le serveur
    //    a garde » (doctrine B, REZEPTE §7.16).
    const neu = await neuLaden(page, o);
    if (!neu.ok) return raus({ statut: "FAIL", lu: { angelegt }, grund: neu.grund });
    const auf2 = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
    if (!auf2.ok) return raus({ statut: "FAIL", lu: { angelegt }, grund: auf2.grund });
    const nachLaden = await karteAbwarten(page, SEK.fahrzeuge, KZ_NEU, { da: true, sekunden: 30 });
    if (!nachLaden.karte) {
      return raus({ statut: "FAIL", lu: { angelegt, schreibungen: neu.schreibungen },
        grund: `la fiche « ${KZ_NEU} » a ete relue a l ecran puis a disparu au rechargement : l ecriture n a pas ete gardee` });
    }

    // 3. MODIFIER par « ✎ Bearbeiten » — bouton [0] des actions de la carte.
    const bearbeiten = await page.evaluate((kz) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
      const k = s && [...s.querySelectorAll(".kf-item")].filter((x) => !x.classList.contains("blau"))
        .find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
      if (!k) return { ok: false, grund: "carte introuvable au moment de l edition" };
      const b = [...k.querySelectorAll(".kf-lt-akt button")][0];
      if (!b) return { ok: false, grund: "le bouton ✎ Bearbeiten est absent de la carte (droit d ecriture refuse ?)" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, label: nu(b.innerText) };
    }, KZ_NEU);
    if (!bearbeiten.ok) return raus({ statut: "BLOCKED", lu: { angelegt, nachLaden: nachLaden.karte }, grund: bearbeiten.grund });
    await warten(800);

    // LA CARTE BLEUE QUI S OUVRE DOIT ETRE L EDITION DE CETTE FICHE-LA : un ✎
    // d une autre carte, ou un formulaire de creation reste ouvert, et
    // l ecriture qui suit partirait sur un AUTRE objet.
    const lageEdit = await formularLage(page);
    if (!lageEdit.offen || lageEdit.art !== "edit" || String(lageEdit.kennzeichen || "").trim() !== KZ_NEU) {
      return raus({ statut: "BLOCKED", lu: { angelegt, lage: lageEdit },
        grund: `apres « ✎ Bearbeiten » la carte bleue porte « ${lageEdit.titel || "—"} » / Kennzeichen « ${lageEdit.kennzeichen || "—"} » `
          + `au lieu de l edition de « ${KZ_NEU} » : rien n est ecrit` });
    }

    const neuerName = `BE-FP1 Prüfwagen (bearbeitet) ${LAUF_MARKE}`;
    const neuesTuev = tagPlus(basis.tuevBis, 61);
    const gefuellt = await formularFuellen(page, { name: neuerName, tuevBis: neuesTuev,
      notiz: `${basis.notiz} · bearbeitet` });
    if (!gefuellt.ok) {
      return raus({ statut: "FAIL", lu: { angelegt, nachLaden: nachLaden.karte, gefuellt },
        grund: `le formulaire d edition ne prend pas ses champs (${gefuellt.fehlt.join(", ")})` });
    }
    const klick2 = await formularSpeichern(page);
    if (!klick2.ok) return raus({ statut: "FAIL", lu: { angelegt, gefuellt }, grund: klick2.grund });
    const zu2 = await formularGeschlossenAbwarten(page);

    // 4. RELIRE LA MODIFICATION sur la carte : le nom neuf, et la pastille TÜV
    //    a la date repoussee (une pastille, jamais un bouton).
    let bearbeitet = null;
    const t0 = Date.now();
    for (let i = 0; i < 45; i++) {
      await warten(1000);
      const k = await karteVon(page, SEK.fahrzeuge, KZ_NEU);
      bearbeitet = k.karte;
      if (bearbeitet && bearbeitet.titel.includes("(bearbeitet)")) break;
    }
    const toasts = await toastsHolen(page).catch(() => []);
    if (!bearbeitet || !bearbeitet.titel.includes("(bearbeitet)")) {
      return raus({ statut: "FAIL", lu: { angelegt, nachLaden: nachLaden.karte, bearbeitet, zu2, toasts },
        grund: `la carte « ${KZ_NEU} » ne porte pas le nom modifie 45 s apres « Fahrzeug speichern »`
          + (zu2.fehler ? ` ; le formulaire dit : « ${zu2.fehler} »` : "") });
    }
    // LA PASTILLE, PAS LE BOUTON : le TÜV repousse se lit dans le chip de la
    // carte. S il montre encore l ancienne date, l ecran CONTREDIT la saisie —
    // c est un FAIL, pas une note en bas de page.
    const tuevChip = (bearbeitet.chips.find((c) => c.text.includes("TÜV")) || {}).text || "";
    const tuevStimmt = traegtDatum(tuevChip, neuesTuev);
    if (!tuevStimmt) {
      return raus({ statut: "FAIL", lu: { angelegt, bearbeitet, tuevChip, tuevErwartet: neuesTuev, toasts },
        grund: `la pastille TÜV de « ${KZ_NEU} » dit « ${tuevChip} » alors que la fiche vient d etre enregistree avec le ${neuesTuev}` });
    }

    const weg = await aufraeumen();
    return { statut: "PASS", lu: {
      kennzeichen: KZ_NEU,
      angelegt: { titel: angelegt.titel, chips: angelegt.chips.map((c) => c.text), zeilen: angelegt.zeilen },
      nachRechargement: { titel: nachLaden.karte.titel, chips: nachLaden.karte.chips.map((c) => c.text) },
      bearbeitet: { titel: bearbeitet.titel, chips: bearbeitet.chips.map((c) => c.text), notiz: bearbeitet.notiz },
      tuevChip, tuevErwartet: neuesTuev, tuevChipStimmt: tuevStimmt,
      dauer_s: Math.round((Date.now() - t0) / 100) / 10,
      aufgeraeumt: weg,
      toasts, schreibungen: neu.schreibungen,
      hinweis: "plaque NEUVE a chaque lauf : « ＋ Fahrzeug hinzufügen » est joue et relu a chaque rejeu, "
        + "et la fiche du lauf est retiree en sortant (objet du lot, jamais une fiche du monde)",
    } };
  },

  // ----------------------------------------------------------
  //  S110 · Fahrzeugliste › 🗑 Löschen.
  //  Fiche : acte SANS CORBEILLE. L ecran compte d abord ce que la
  //  suppression EMPORTE (`fahrzeugKaskadeUmfang`), la boite le dit en
  //  clair, annonce « Dieser Schritt ist unwiderruflich » et exige que le
  //  mot « LÖSCHEN » soit RETAPE. Confirme, `fuhrparkRepository.loeschen`
  //  retire le vehicule et ses six collections liees.
  //
  //  ON NE SUPPRIME PAS UNE FICHE DU MONDE. Les huit vehicules de VT2609
  //  portent l historique de quatorze jours ; les effacer detruirait ce que
  //  d autres lots relisent. Cette ancre fabrique donc SA fiche jetable
  //  (`BE-FP1 X`), la relit, puis la supprime — c est le meme geste, sur un
  //  objet dont la perte ne coute rien. Le 🗑 est ici clique a la main, et non
  //  par `fahrzeugEntfernen`, parce que c est la BOITE que cette ancre doit
  //  mesurer avant de confirmer ; la plaque visee est la constante `KZ_WEG`,
  //  qui ne peut designer aucune fiche du monde.
  //
  //  LA CLAUSE CENTRALE DE LA FICHE, C EST LE DECOMPTE. « L ecran compte
  //  d abord ce que la suppression EMPORTE … la boite le dit en clair, chiffre
  //  (Mit gelöscht werden: 3 Protokolle, 12 Zuordnungen …) ». Sur une fiche
  //  VIERGE, la boite dit au contraire qu il ne pend rien : le geste passe, et
  //  la seule chose que la fiche presente comme la raison d etre de cette
  //  boite n est jamais mesuree. On accroche donc a la fiche jetable UNE piece
  //  fabriquee par le lot — une periode bornee — et l on EXIGE que la boite la
  //  compte. La piece part avec la cascade : rien du monde n est engage. Si
  //  elle ne peut pas etre accrochee, l ancre rend BLOCKED en le nommant : un
  //  BLOCKED honnete vaut mieux qu un vert sur une clause non mesuree.
  // ----------------------------------------------------------
  "fuhrpark-fahrzeug-loeschen": async (page, o, g) => {
    await anfangLot(page);
    const gesichert = await fahrzeugSichern(page, o, g, KZ_WEG, {
      ...BASIS_FAHRZEUG(g), name: "BE-FP1 Abgangswagen", notiz: `BE-Lauf fuhrpark lot 1 · zu löschen · ${tagVon(g)}`,
    });
    if (!gesichert.ok) return { statut: "BLOCKED", lu: gesichert.lu || null,
      grund: `la fiche jetable n a pas pu etre fabriquee a l ecran : ${gesichert.grund}` };

    // 1. ACCROCHER LA PIECE QUE LA BOITE DEVRA COMPTER.
    const angehaengt = await periodeAnhaengen(page, o, g, KZ_WEG);
    if (!angehaengt.ok) {
      return { statut: "BLOCKED", lu: angehaengt.lu || null,
        grund: "le decompte chiffre de la cascade ne peut pas etre mesure : aucune piece du lot n a pu etre accrochee a "
          + `« ${KZ_WEG} » — ${angehaengt.grund}` };
    }

    const zurueck = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
    if (!zurueck.ok) return { statut: "BLOCKED", lu: { angehaengt: angehaengt.zeile }, grund: zurueck.grund };
    const vorher = await kartenLesen(page, SEK.fahrzeuge);
    const klick = await page.evaluate((kz) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚙");
      const k = s && [...s.querySelectorAll(".kf-item")].filter((x) => !x.classList.contains("blau"))
        .find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(kz));
      if (!k) return { ok: false, grund: "carte du vehicule jetable introuvable" };
      const knoepfe = [...k.querySelectorAll(".kf-lt-akt button")];
      const b = knoepfe[1];
      if (!b) return { ok: false, grund: `la carte ne porte que ${knoepfe.length} bouton(s) d action : le 🗑 Löschen manque (droit d ecriture refuse ?)` };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, label: nu(b.innerText) };
    }, KZ_WEG);
    if (!klick.ok) return { statut: "BLOCKED", grund: klick.grund };

    // LA BOITE D ABORD : un geste arrete sur une question ne rend rien.
    let frage = null;
    for (let i = 0; i < 20 && !frage; i++) { await warten(400); frage = await frageLesen(page); }
    if (!frage) {
      return { statut: "FAIL",
        grund: "aucune boite de confirmation apres le 🗑 : la suppression d un vehicule ne doit jamais partir sans question (n°145, regle 1 du 04.09)" };
    }

    // 2. CE QUE LA BOITE DOIT DIRE, AVANT DE LA CONFIRMER.
    //  · la marque de danger, lue au PICTOGRAMME 🗑 de `.antrag-ic` — c est le
    //    seul temoin de `gefahr:true` qui ne se traduise pas ;
    //  · un mot a RETAPER (`.frage-lbl b`) : la fiche en fait une condition ;
    //  · le DECOMPTE de ce que la cascade emporte. On a accroche UNE piece :
    //    le chiffre 1 doit etre dans `.frage-det`. Un « rien ne pend a ce
    //    vehicule » alors qu une Zuordnung y pend est une contradiction de
    //    l ecran avec lui-meme — et le prochain qui supprimera un VRAI
    //    vehicule ne saura pas ce qu il perd.
    const details = String(frage.details || "");
    const zaehltDie = /(^|[^\d])1([^\d]|$)/.test(details);
    if (!frage.gefahr || !frage.wort || !zaehltDie) {
      await frageSchliessen(page);
      return { statut: "FAIL", lu: { frage, angehaengt: angehaengt.zeile, zaehlt_die_zuordnung: zaehltDie },
        grund: !frage.gefahr
          ? "la boite ne porte pas la marque de danger (pictogramme 🗑 de `.antrag-ic`) pour un acte sans corbeille"
          : !frage.wort
            ? "la boite n exige aucun mot a retaper alors que la fiche en fait la condition de la suppression"
            : `la boite ne COMPTE pas ce que la suppression emporte : une Zuordnung pend a « ${KZ_WEG} » `
              + `et le detail dit « ${details || "—"} »` };
    }

    // La boite demande le mot ET, depuis le 23.09, un Grund obligatoire. Le
    // motif ecrit est la marque du lot : la suppression se relit ensuite dans
    // le Verlauf sous le nom de l ancre qui l a commise.
    const bestaetigt = await frageBestaetigen(page, spur("fuhrpark-fahrzeug-loeschen", g));
    if (!bestaetigt.ok) return { statut: "FAIL", lu: { frage, gefuellt: bestaetigt.gefuellt || null }, grund: bestaetigt.grund };

    const weg = await karteAbwarten(page, SEK.fahrzeuge, KZ_WEG, { da: false, sekunden: 45 });
    if (weg.karte) {
      const toasts = await toastsHolen(page).catch(() => []);
      return { statut: "FAIL", lu: { frage, toasts, karte: weg.karte },
        grund: `la carte « ${KZ_WEG} » est encore dans la liste 45 s apres la confirmation` };
    }
    // Le seul temoin qui vaille : la fiche ne revient pas du serveur.
    const neu = await neuLaden(page, o);
    const auf2 = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
    if (!auf2.ok) return { statut: "FAIL", lu: { frage }, grund: auf2.grund };
    const nachLaden = await karteAbwarten(page, SEK.fahrzeuge, KZ_WEG, { da: false, sekunden: 20 });
    const nachher = await kartenLesen(page, SEK.fahrzeuge);
    if (nachLaden.karte) {
      return { statut: "FAIL", lu: { frage, karte: nachLaden.karte },
        grund: `la fiche « ${KZ_WEG} » revient du serveur apres rechargement : la suppression n a pas ete gardee` };
    }

    return { statut: "PASS", lu: {
      kennzeichen: KZ_WEG,
      angehaengt: angehaengt.zeile,
      frage: { titel: frage.titel, text: frage.text, details: frage.details, wort: frage.wort,
        gefahr: frage.gefahr, knoepfe: frage.knoepfe.map((k) => k.text) },
      wort_verlangt: frage.wort,
      grund_feld: frage.grundFeld,
      grund_geschrieben: bestaetigt.grundText || null,
      zaehlt_die_zuordnung: zaehltDie,
      karten_vorher: (vorher || []).length,
      karten_nachher: (nachher || []).length,
      gewartet_s: weg.gewartet_s,
      schreibungen: neu.schreibungen,
      hinweis: "fiche fabriquee par le lot, piece accrochee par le lot, les deux parties ensemble : "
        + "aucune fiche du monde VT2609 n a ete touchee (`fahrzeugEntfernen` refuse toute plaque non marquee BE-FP1)",
    } };
  },

  // ----------------------------------------------------------
  //  S111 · Fahrzeugliste › EINSTELLUNGEN — Verbrauch (Auto & Bus).
  //  Fiche : deux champs l/100 km en tete de liste, bouton « Verbrauch
  //  speichern » (JAMAIS « Fahrzeug speichern », n°145) ; la garde refuse
  //  une valeur non nulle <= 0 ; un champ vide = retour au Standard.
  //
  //  LA PREUVE EST DOUBLE, et la seconde est la plus parlante : ces deux
  //  nombres sont la deuxieme autorite de la hierarchie `effektiverVerbrauch`
  //  (fiche du vehicule > Einstellung > Standard 8/12). Le vehicule d essai
  //  du lot est cree SANS Verbrauch propre : sa carte affiche donc la valeur
  //  reglee ici, suivie de « (Einstellung) ». On relit les deux champs apres
  //  rechargement ET cette carte.
  //
  //  ON REPOSE CE QU ON A TROUVE, ET LE SERVEUR DOIT LE REDIRE. Ces deux
  //  nombres multiplient TOUS les decomptes de carburant du module kraftstoff
  //  (repository.js le dit dans sa propre trace) : laisser le reglage du lot a
  //  la place de celui de la maison reecrirait tout le carburant de la
  //  campagne VT2609. La remise en place se relit donc APRES un rechargement,
  //  comme la pose ; tant que le serveur n a pas redit les valeurs d avant,
  //  l ancre est ROUGE — non pas parce que la fonction a mal marche, mais
  //  parce que le monde n est pas rendu.
  // ----------------------------------------------------------
  "fuhrpark-verbrauch-einstellungen": async (page, o, g) => {
    await anfangLot(page);
    const gesichert = await fahrzeugSichern(page, o, g, KZ_PRUEF, BASIS_FAHRZEUG(g));
    if (!gesichert.ok) return { statut: "BLOCKED", grund: `temoin de lecture absent : ${gesichert.grund}` };

    const lesen = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const box = document.querySelector(".fp-einst");
      if (!box) return null;
      const felder = [...box.querySelectorAll("input[type=number]")];
      const b = box.querySelector("button.btn-prim");
      return { auto: felder[0] ? felder[0].value : null, bus: felder[1] ? felder[1].value : null,
        platzhalter: felder.map((f) => f.placeholder), knopf: b ? nu(b.innerText) : null, knopfAus: b ? !!b.disabled : null };
    });
    const vorher = await lesen();
    if (!vorher) return { statut: "BLOCKED", grund: "le panneau ⚙️ des Einstellungen (.fp-einst) n est pas rendu sur l ecran Fahrzeugliste" };
    if (!vorher.knopf) return { statut: "BLOCKED", grund: "le bouton « Verbrauch speichern » est absent du panneau (droit d ecriture refuse ?)" };

    const setzen = (auto, bus) => page.evaluate(({ auto, bus }) => {
      const box = document.querySelector(".fp-einst");
      const felder = [...box.querySelectorAll("input[type=number]")];
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      // La pose rend sa VERIFICATION : un champ qui n a pas pris ferait partir
      // un reglage a moitie, et le refus serait lu comme une parole de l app.
      const pose = (el, w) => { el.focus(); setter.call(el, String(w)); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); return String(el.value) === String(w); };
      const getan = { auto: felder[0] ? pose(felder[0], auto) : false, bus: felder[1] ? pose(felder[1], bus) : false };
      const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([k]) => k);
      if (fehlt.length) return { ok: false, getan, grund: `les champs du panneau ⚙️ ne prennent pas leur valeur (${fehlt.join(", ")})` };
      const b = box.querySelector("button.btn-prim");
      if (!b || b.disabled) return { ok: false, grund: "le bouton « Verbrauch speichern » est absent ou ferme" };
      b.click();
      return { ok: true, gesetzt: { auto: felder[0] && felder[0].value, bus: felder[1] && felder[1].value } };
    }, { auto, bus });
    /** Deux ecritures d un meme reglage (« 8 » / « 8.0 » / « »). */
    const gleich = (a, b) => {
      const n = (v) => (v == null || String(v).trim() === "" ? "" : String(Number(v)));
      return !!a && !!b && n(a.auto) === n(b.auto) && n(a.bus) === n(b.bus);
    };

    const ZIEL_AUTO = "8.4", ZIEL_BUS = "12.6";
    const gesetzt = await setzen(ZIEL_AUTO, ZIEL_BUS);
    if (!gesetzt.ok) return { statut: "BLOCKED", lu: { vorher }, grund: gesetzt.grund };
    await warten(1500);

    // 1. RELIRE APRES RECHARGEMENT : les deux champs reviennent du serveur.
    const neu = await neuLaden(page, o);
    const auf2 = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
    if (!auf2.ok) return { statut: "FAIL", lu: { vorher, gesetzt }, grund: auf2.grund };
    let nachher = null;
    for (let i = 0; i < 30; i++) {
      await warten(800);
      nachher = await lesen();
      if (nachher && Number(nachher.auto) === Number(ZIEL_AUTO) && Number(nachher.bus) === Number(ZIEL_BUS)) break;
    }
    const gehalten = !!nachher && Number(nachher.auto) === Number(ZIEL_AUTO) && Number(nachher.bus) === Number(ZIEL_BUS);

    // 2. LA SECONDE LECTURE : la carte du vehicule sans Verbrauch propre.
    const karte = await karteVon(page, SEK.fahrzeuge, KZ_PRUEF);
    const verbrauchZeile = ((karte.karte && karte.karte.zeilen) || []).find((z) => z.includes("l/100")) || null;
    const karteFolgt = !!verbrauchZeile && verbrauchZeile.includes("8,4");

    // 3. REPOSER CE QU ON A TROUVE — ET LE FAIRE REDIRE PAR LE SERVEUR.
    //  L etat React de la page garde 8,4 / 12,6 meme quand la porte refuse
    //  (droit retire, « Verbrauch muss größer 0 sein ») ou quand l ecriture
    //  reste pendante : relire les champs sans recharger declarait le retour
    //  reussi sans qu aucune valeur ne soit revenue de la maison.
    const zurueck = await setzen(vorher.auto == null ? "" : vorher.auto, vorher.bus == null ? "" : vorher.bus);
    await warten(1500);
    await schreibungenAbwarten(page, 60);
    const neu2 = await neuLaden(page, o);
    const auf3 = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
    let wieder = null, wiederOk = false;
    if (auf3.ok) {
      for (let i = 0; i < 30; i++) {
        await warten(800);
        wieder = await lesen();
        if (gleich(wieder, vorher)) { wiederOk = true; break; }
      }
    }
    const toasts = await toastsHolen(page).catch(() => []);

    // LE MONDE D ABORD. Un reglage du lot laisse a la place de celui de la
    // maison est plus grave qu une fonction mal jouee : on le dit en premier.
    if (!zurueck.ok || !wiederOk) {
      return { statut: "FAIL",
        lu: { vorher, gesetzt, nachher, zurueck, wiederhergestellt: wieder, wiederherstellung_ok: wiederOk,
          ecran_wieder: auf3.ok ? null : auf3.grund, toasts, schreibungen: neu.schreibungen },
        grund: "le reglage de la maison n a PAS ete repose : le parc reste sur le reglage du lot "
          + `(Auto « ${(wieder && wieder.auto) ?? "?"} », Bus « ${(wieder && wieder.bus) ?? "?"} » pour `
          + `« ${vorher.auto} » / « ${vorher.bus} » d avant)`
          + (zurueck.ok ? "" : ` ; la repose n est meme pas partie : ${zurueck.grund}`)
          + (toasts.length ? ` ; l ecran a dit : « ${toasts.map((t) => t.text).join(" | ").slice(0, 160)} »` : "")
          + ". CES DEUX NOMBRES MULTIPLIENT TOUS LES DECOMPTES DE CARBURANT DU MODULE KRAFTSTOFF" };
    }
    if (!gehalten) {
      return { statut: "FAIL", lu: { vorher, gesetzt, nachher, zurueck, wiederhergestellt: wieder, toasts, schreibungen: neu.schreibungen },
        grund: `les Einstellungen ne reviennent pas du serveur aux valeurs posees (Auto « ${nachher && nachher.auto} », Bus « ${nachher && nachher.bus} » pour ${ZIEL_AUTO} / ${ZIEL_BUS})` };
    }
    return { statut: "PASS", lu: {
      vorher: { auto: vorher.auto, bus: vorher.bus, platzhalter: vorher.platzhalter, knopf: vorher.knopf },
      gesetzt: { auto: ZIEL_AUTO, bus: ZIEL_BUS },
      nachRechargement: nachher,
      karteOhneEigenenVerbrauch: { kennzeichen: KZ_PRUEF, zeile: verbrauchZeile, folgtDerEinstellung: karteFolgt },
      wiederhergestellt: wieder,
      wiederherstellung_ok: wiederOk,
      wiederherstellung_hinweis: "relue APRES rechargement : c est le serveur qui redit le reglage d avant, pas l etat React",
      toasts, schreibungen: neu.schreibungen, schreibungen_zurueck: neu2.schreibungen,
    } };
  },

  // ----------------------------------------------------------
  //  S111 · Fahrzeugliste › WAS DER FUHRPARK UNNÖTIG KOSTET (lecture).
  //  Fiche : radar de LECTURE — le GESTE ne clique rien sur cet ecran, il ne
  //  fait QUE regarder. Mais un radar sans rien a montrer n a rien a relire,
  //  et le tour 4 l a mesure : sans precondition, la section entiere manque.
  //
  //  24.09.2026, TOUR 6 — CE QUE LA PRECONDITION DOIT VRAIMENT PORTER.
  //  Le tour 5 a seme une ligne de Kfz-Kosten et rendu BLOCKED : la section ne
  //  paraissait pas. La cause etait dans la recette, et elle est nommee en
  //  entier au-dessus des outils Kfz-Kosten : la semence visait le motif
  //  « kosten_ohne_aktivitaet », le SEUL que l ecran retire avant de rendre
  //  (`.filter((u) => u.typ !== "kosten_ohne_aktivitaet")`), et elle posait sa
  //  ligne sur « le premier vehicule du select » — une voiture du monde, qui
  //  porte une Zuordnung ouverte depuis le 22.09 et que le radar ne peut donc
  //  pas appeler « kaum genutzt ». Aucune attente, si longue soit-elle,
  //  n aurait fait paraitre la section : rien dans le monde ne remplissait le
  //  seul motif qui reste.
  //
  //  LA PRECONDITION EST DONC DOUBLE, ET SUR UN SEUL OBJET : une voiture SANS
  //  Zuordnung du mois, ET un cout de ce mois sur elle. L ancre les fabrique
  //  toutes les deux, et sur SA voiture — `KZ_RADAR`, plaque neuve a chaque
  //  lauf, vierge de conducteur et de periode, comme `fahrzeug-anlegen`
  //  fabrique la sienne. Ce n est pas une ecriture sur un objet TROUVE : la
  //  fiche et la ligne de cout sont deux objets NEUFS, marques, que ce lot a
  //  le droit de poser et de retirer (regle du 13.09) ; aucune fiche du monde,
  //  aucune Zuordnung du monde n est touchee.
  //
  //  LE FAIT SE RELIT APRES RECHARGEMENT. La semence posee, l ancre attend les
  //  ecritures en vol, recharge, et ne lit le radar qu ensuite : la ligne
  //  qu elle rapporte est alors calculee sur ce que le SERVEUR a garde, pas
  //  sur l etat React qui a suivi le clic (doctrine B, REZEPTE §7.16).
  //  Et elle exige SA ligne — pastille « BE-FP1 K… », « 0 % genutzt », son
  //  montant, sa pastille d epargne — jamais « la section est la ».
  //
  //  LES DEUX SEMENCES SONT RETIREES DANS TOUS LES CHEMINS DE SORTIE — y
  //  compris un chemin en FAIL ou en BLOCKED : la ligne de cout d abord (elle
  //  pend a la voiture), la fiche ensuite. Si le menage echoue, le rouge le
  //  NOMME plutot que de le taire, et le PASS lui est refuse.
  //
  //  24.09.2026, RELECTURE — LE MENAGE EST ARME AVANT LA PREMIERE ECRITURE.
  //  Il etait defini APRES `fahrzeugSichern`, et le chemin `!wagen.ok` sortait
  //  donc sans menage. Or ce chemin-la est precisement celui de la doctrine B :
  //  `fahrzeugSichern` rend FAIL quand la carte ne se relit pas 45 s apres
  //  « Fahrzeug speichern » — une ecriture en file, qui arrive au serveur
  //  ensuite. La fiche serait restee dans le monde, muette au registre, et
  //  chaque lauf en aurait ajoute une de plus, puisque la plaque change a
  //  chaque passage et que le balayage du prefixe n etait jamais atteint. Le
  //  menage est arme AVANT, et il commence par attendre les ecritures en vol :
  //  quand rien n a ete pose il ne trouve rien, et quand une fiche arrive en
  //  retard il est la seule chose qui la rattrape.
  // ----------------------------------------------------------
  "fuhrpark-unnoetige-kosten": async (page, o, g) => {
    await anfangLot(page);

    // ---------- 1. LE MENAGE DES DEUX SEMENCES, ARME AVANT LA PREMIERE ECRITURE. ----------
    let aufgeraeumt = null;
    const aufraeumen = async () => {
      if (aufgeraeumt) return aufgeraeumt;
      const a = { kosten: null, fahrzeuge: null };
      try {
        await frageSchliessen(page);
        // DOCTRINE B : ce que la page est en train d ecrire arrivera au
        // serveur, meme si l ecran ne l a pas encore relu. On attend donc que
        // le compte des ecritures en vol retombe a zero AVANT de balayer :
        // sans cela le menage passerait a cote de la fiche qu il doit retirer.
        a.schreibungen = await schreibungenAbwarten(page, 60);
        const kzu = await zumKostenSchirm(page, o);
        a.kosten = kzu.ok ? await kostenZeilenEntfernen(page, g, KZ_RADAR) : { ok: false, grund: kzu.grund };
        const auf = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
        a.fahrzeuge = auf.ok ? await radarWagenEntfernen(page, g, KZ_RADAR) : { ok: false, grund: auf.grund };
      } catch (e) { a.fehler = String((e && e.message) || e); }
      a.ok = !!(a.kosten && a.kosten.ok && a.fahrzeuge && a.fahrzeuge.ok);
      aufgeraeumt = a;
      return aufgeraeumt;
    };
    const menageGrund = (a) => [
      a.schreibungen && a.schreibungen.ok === false
        ? `les ecritures de la page n etaient pas retombees a zero au moment du balayage (${a.schreibungen.inFlight} en vol)` : null,
      a.kosten && a.kosten.grund, a.fahrzeuge && a.fahrzeuge.grund, a.fehler,
    ].filter(Boolean).join(" ; ");
    const raus = async (ergebnis, zusatz = null) => {
      const a = await aufraeumen();
      // Le menage ne PROUVE pas toujours qu une semence est restee : quand
      // l ecran est hors d atteinte, il n a rien pu lire. Le mot le dit tel
      // quel, plutot que d affirmer un residu que personne n a vu.
      return { ...ergebnis,
        grund: (ergebnis.grund || "") + (zusatz ? zusatz(a) : "")
          + (a.ok ? "" : ` (ET LE MENAGE N A PAS PU PROUVER QUE « ${KZ_RADAR} » ET SA LIGNE DE COUT ONT QUITTE LE MONDE : ${menageGrund(a)})`),
        lu: { ...(ergebnis.lu || {}), aufgeraeumt: a } };
    };

    // ---------- 2. LA VOITURE DU RADAR : vierge, sans conducteur ni periode. ----------
    const wagen = await fahrzeugSichern(page, o, g, KZ_RADAR, BASIS_RADAR(g));
    if (!wagen.ok) {
      // LE MENAGE PEUT DEMENTIR LE MOTIF DE L ECHEC, et il faut alors le dire :
      // s il RETROUVE au parc la fiche que `fahrzeugSichern` n a pas vue venir
      // en 45 s, c est que l ecriture etait en file et a bien atteint le
      // serveur — ce n est pas la porte de creation qui a refuse, c est la
      // relecture qui a ete trop courte. Sans cette phrase, le tour suivant
      // chercherait le defaut au mauvais endroit.
      return raus({ statut: wagen.art || "BLOCKED", lu: { voiture: KZ_RADAR, fahrzeug: wagen.lu || null },
        grund: `precondition (voiture du radar « ${KZ_RADAR} ») : ${wagen.grund}` },
      (a) => (a.fahrzeuge && (a.fahrzeuge.entfernt || []).includes(KZ_RADAR)
        ? ` ; ET POURTANT LA FICHE EXISTAIT : le menage l a retrouvee au parc et retiree — l ecriture etait en file `
          + "et a atteint le serveur APRES les 45 s de relecture (doctrine B)"
        : ""));
    }

    // ---------- 3. LA SEMENCE : une position Kfz-Kosten marquee, SUR CETTE voiture. ----------
    const kzu = await zumKostenSchirm(page, o);
    if (!kzu.ok) return raus({ statut: "BLOCKED", lu: { voiture: KZ_RADAR }, grund: `precondition (semence Kfz-Kosten) : ${kzu.grund}` });
    const vorLesen = await kostenZeilenLesen(page, KOSTEN_MARKE) || { alle: 0, treffer: [] };
    // Une ligne a la marque posee sur une AUTRE plaque est le residu d un lauf
    // interrompu : elle ne vaut pas semence ici, et le menage l emportera.
    let semence = vorLesen.treffer.find((z) => String(z.fahrzeug || "").includes(KZ_RADAR)) || null;
    const semenceLu = { voiture: KZ_RADAR, voiture_neu: !wagen.schon, deja_la: !!semence,
      residus_anderer_laeufe: vorLesen.treffer.length - (semence ? 1 : 0), lignes_du_ledger: vorLesen.alle,
      datum: tagVon(g), betrag: KOSTEN_BETRAG };
    if (!semence) {
      const ouv = await kostenPlusOeffnen(page);
      if (!ouv.ok) return raus({ statut: "BLOCKED", lu: { semence: semenceLu }, grund: `precondition (semence Kfz-Kosten) : ${ouv.grund}` });
      const rempli = await kostenFormFuellen(page, { art: KOSTEN_ART, kennzeichen: KZ_RADAR,
        bezeichnung: KOSTEN_MARKE, betrag: KOSTEN_BETRAG, datum: tagVon(g) });
      if (!rempli.ok) return raus({ statut: "BLOCKED", lu: { semence: semenceLu }, grund: `precondition (semence Kfz-Kosten) : formulaire, ${rempli.grund}` });
      semenceLu.option_gewaehlt = rempli.fahrzeug || null;
      const sp = await kostenFormSpeichern(page);
      if (!sp.ok) return raus({ statut: "BLOCKED", lu: { semence: semenceLu }, grund: `precondition (semence Kfz-Kosten) : ${sp.grund}` });
      const zu = await kostenFormGeschlossen(page, 30);
      if (!zu) return raus({ statut: "FAIL", lu: { semence: semenceLu }, grund: "precondition (semence Kfz-Kosten) : le formulaire reste ouvert 30 s apres « Speichern »" });
      // Doctrine B : `fuhrpark-kfzkosten-erfassen` (lot 4) attend 45 s la MEME
      // ligne sur la MEME table, et c est son PASS prouve.
      let apres = null;
      for (let i = 0; i < 45 && !semence; i++) {
        apres = await kostenZeilenLesen(page, KOSTEN_MARKE) || { alle: 0, treffer: [] };
        semence = apres.treffer.find((z) => String(z.fahrzeug || "").includes(KZ_RADAR)) || null;
        if (!semence) await warten(1000);
      }
      semenceLu.lignes_apres_speichern = apres ? apres.alle : null;
      if (!semence) {
        const toasts = await toastsHolen(page).catch(() => []);
        return raus({ statut: "FAIL", lu: { semence: semenceLu, toasts },
          grund: `precondition (semence Kfz-Kosten) : la ligne « ${KOSTEN_MARKE} » sur « ${KZ_RADAR} » ne se relit pas au tableau `
            + `45 s apres « Speichern » (tableau de ${semenceLu.lignes_du_ledger} ligne(s) avant, `
            + `${semenceLu.lignes_apres_speichern ?? "?"} apres)` });
      }
    }
    semenceLu.zeile = semence;

    // ---------- 4. RECHARGER — puis LIRE LE RADAR sur Fahrzeugliste. ----------
    const neu = await neuLaden(page, o);
    if (!neu.ok) return raus({ statut: "FAIL", lu: { semence: semenceLu }, grund: neu.grund });
    semenceLu.schreibungen = neu.schreibungen || null;
    const auf = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
    if (!auf.ok) return raus({ statut: "BLOCKED", lu: { semence: semenceLu }, grund: auf.grund });
    // LA MEME ATTENTE QUE LE MENAGE, ecrite une seule fois : la section 🚙 a
    // fini de charger quand son squelette est parti et que sa liste est posee.
    const listeBereit = await fahrzeugListeAbwarten(page, 30);
    semenceLu.parc_bereit = listeBereit.ok ? listeBereit.lage : { grund: listeBereit.grund };
    let sek = null, liste = null, zeile = null;
    for (let i = 0; i < 40; i++) {
      sek = await sektionLesen(page, SEK.unnoetig);
      liste = await page.evaluate(() => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "💡");
        if (!s) return null;
        return {
          titel: nu((s.querySelector(".sec-t") || {}).innerText),
          hinweis: nu((s.querySelector(".hint") || {}).innerText),
          zeilen: [...s.querySelectorAll(".drow")].map((d) => ({
            plakette: nu((d.querySelector(".wchip.amber") || {}).innerText),
            text: nu((d.querySelector(".grow") || {}).innerText),
            empfehlung: nu((d.querySelector(".fns") || {}).innerText),
            ersparnis: nu((d.querySelector(".wchip.green") || {}).innerText) || null,
          })),
        };
      });
      zeile = liste ? (liste.zeilen.find((z) => z.plakette === KZ_RADAR) || null) : null;
      if (zeile) break;
      await warten(1000);
    }
    const parc = await kartenLesen(page, SEK.fahrzeuge);

    // ---------- 5. LE VERDICT, puis le menage dans tous les cas. ----------
    if (!liste) {
      return raus({ statut: "FAIL", lu: { semence: semenceLu, fahrzeuge: (parc || []).length, ecran: "Fahrzeugliste atteint" },
        grund: `la section 💡 « WAS DER FUHRPARK UNNÖTIG KOSTET » n est pas rendue alors que « ${KZ_RADAR} » porte, apres `
          + `rechargement, un cout du mois (${KOSTEN_BETRAG} € au ${tagVon(g)}) et AUCUNE Zuordnung : c est exactement le motif `
          + "« kaum_genutzt » (effizienz.js ①), et l ecran le rend des que `unnoetig.length > 0`" });
    }
    if (!zeile) {
      return raus({ statut: "FAIL", lu: { semence: semenceLu, sektion: sek, liste, fahrzeuge: (parc || []).length },
        grund: `la section 💡 est rendue (${liste.zeilen.length} ligne(s)) mais AUCUNE ne porte la pastille « ${KZ_RADAR} », `
          + "la seule voiture du parc qui coute ce mois-ci sans avoir ete affectee un seul jour" });
    }
    // Le fait, lu dans SA ligne : la plaque, le taux d utilisation, le montant.
    const einfach = (s) => String(s || "").replace(/[\u00a0\u202f\u2007]/g, " ").replace(/\s+/g, " ").trim();
    const betragWort = `${Number(KOSTEN_BETRAG).toFixed(2).replace(".", ",")} €`;   // euro() de l app
    const pruefungen = {
      nennt_die_plakette: einfach(zeile.text).includes(`${KZ_RADAR}:`),
      sagt_null_prozent: /(^|[^\d])0 %/.test(einfach(zeile.text)),
      traegt_den_betrag: einfach(zeile.text).includes(betragWort),
      ersparnis_traegt_den_betrag: einfach(zeile.ersparnis).includes(betragWort),
      hat_empfehlung: !!einfach(zeile.empfehlung),
    };
    const gelesen = { plakette: zeile.plakette, text: einfach(zeile.text),
      empfehlung: einfach(zeile.empfehlung), ersparnis: einfach(zeile.ersparnis), ...pruefungen };
    const fehlt = Object.entries(pruefungen).filter(([, v]) => !v).map(([k]) => k);
    if (fehlt.length) {
      return raus({ statut: "FAIL", lu: { semence: semenceLu, sektion: sek, liste, gelesen, erwartet: { betrag: betragWort, plakette: KZ_RADAR } },
        grund: `la ligne du radar pour « ${KZ_RADAR} » ne dit pas ce que la semence a pose (${fehlt.join(", ")}) : `
          + `lue « ${gelesen.text} », pastille d epargne « ${gelesen.ersparnis || "—"} »` });
    }

    const weg = await aufraeumen();
    if (!weg.ok) {
      return { statut: "FAIL", lu: { semence: semenceLu, sektion: sek, liste, gelesen, aufgeraeumt: weg },
        grund: `le radar a ete relu apres rechargement et nomme bien « ${KZ_RADAR} », mais la semence n a pas pu etre retiree : ${menageGrund(weg)}` };
    }
    const toasts = await toastsHolen(page).catch(() => []);
    return { statut: "PASS", lu: {
      semence: semenceLu, titel: liste.titel, hinweis: liste.hinweis,
      anzahl: liste.zeilen.length, zeilen: liste.zeilen.slice(0, 8),
      meine_zeile: gelesen, erwartet: { plakette: KZ_RADAR, betrag: betragWort },
      zeilen_mit_ersparnis: liste.zeilen.filter((z) => z.ersparnis).length,
      fahrzeuge_im_parc: (parc || []).length,
      aufgeraeumt: weg, toasts,
      hinweis_lecture: "radar de LECTURE : les seules ecritures de cette ancre sont ses deux semences — une fiche de vehicule "
        + `neuve (« ${KZ_RADAR} », sans conducteur ni periode) et une position Kfz-Kosten du mois courant posee sur elle. `
        + "La ligne du radar est relue APRES rechargement, puis les deux semences sont retirees avant le verdict (fiche S111)",
    } };
  },

  // ----------------------------------------------------------
  //  S111 · Zuordnung › FÜHRERSCHEIN-DATENBANK.
  //  Fiche : le verrou de TOUT le module (Zuordnung immediate, Zuordnung par
  //  periode, remise des cles et QR refusent dessus). On ouvre le ✎ d une
  //  ligne, on saisit n° + classe + Gültig bis, on enregistre par
  //  `fuehrerscheinSetzen`, qui horodate `geprueftAm` a aujourd hui.
  //
  //  SUR QUI — ET SUR UNE LIGNE VIDE, JAMAIS SUR UN PAPIER DEJA LA.
  //  Le conducteur du lot se choisit au JOUR DU LAUF (`fahrerWaehlen`) : un
  //  homme sans vehicule du monde et present ce jour-la. Le choix etait ecrit
  //  en dur sur `m15`, que `datensatz.json` fait sortir le 05.10 — le lot
  //  delivrait un permis a un salarie parti deux jours avant le lauf.
  //  Et l ecriture n a lieu que si la ligne est VIDE (« — » dans les colonnes
  //  Nr. et Gültig bis). La garde d avant regardait la pastille (`/gruen/`) :
  //  elle faisait de tout permis NON vert — expire a dessein pour un scenario
  //  de refus, « laeuft bald ab », pose par un autre lot ou au pupitre — une
  //  cible d ecrasement silencieux, et rien n etait jamais repose. Quand la
  //  ligne porte deja un papier, l ancre rend BLOCKED en le nommant.
  //  La preuve est SA LIGNE (numero, classe, date lisible et pastille de
  //  statut), pas le compteur d en-tete, qui n est qu une mesure (§7.17).
  // ----------------------------------------------------------
  "fuhrpark-fuehrerschein-datenbank": async (page, o, g) => {
    await anfangLot(page);
    const FAHRER = fahrerWaehlen(g);
    if (!FAHRER.id) return { statut: "BLOCKED", grund: FAHRER.grund };
    const auf = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    // 24.09.2026 — CONTRE-VERIFICATION : LE PREMIER CANDIDAT N EST PLUS
    // FORCEMENT LIBRE. `fahrerWaehlen` choisit `frei[0]` sur des criteres
    // STATIQUES du semis (`datensatz.json`) : aucun vehicule du monde, present
    // le jour du lauf. Elle ne regarde PAS si un TOUR PRECEDENT de CETTE ANCRE
    // a deja pose un papier sur cette ligne — et l ecriture est un AJOUT
    // deliberement LAISSE en place (en-tete du fichier, « CE QUI EST DEFAIT,
    // ET CE QUI NE L EST PAS » : le permis pose sur une ligne vide n est PAS
    // repris, c est voulu). Un second tour retombait donc TOUJOURS sur le
    // MEME homme (mesure : « M02 Emre Kaya », papier « FS-BE-FP1-2026-10-07 »
    // — exactement le format que `fsNummer(g)` pose pour ce jour-la) et
    // rendait BLOCKED en le nommant, alors que d autres candidats du meme
    // jour restent VIDES. On essaie donc CHAQUE candidat de `fahrerWaehlen`,
    // dans l ordre, jusqu au premier dont la ligne est encore vide.
    let FAHRER_NAME = null;
    let FAHRER_ID = null;
    let vorher = null;
    const essais = [];
    for (const id of FAHRER.kandidaten) {
      const nom = maName(id);
      const v = await fuehrerscheinLesen(page, nom);
      if (!v.sektion) return { statut: "BLOCKED", grund: "la section 🪪 « FÜHRERSCHEIN-DATENBANK » n est pas rendue sur l ecran Zuordnung" };
      if (!v.tabelle) return { statut: "BLOCKED", lu: { kopf: v.kopf }, grund: "la section 🪪 ne rend aucun tableau de permis" };
      if (!v.zeile) { essais.push({ nom, darf: false, grund: "aucune ligne a ce nom dans la FÜHRERSCHEIN-DATENBANK" }); continue; }
      const darf = fuehrerscheinDarfSchreiben(v.zeile);
      essais.push({ nom, zeile: v.zeile, darf: darf.darf, grund: darf.darf ? null : darf.grund });
      if (darf.darf) { FAHRER_NAME = nom; FAHRER_ID = id; vorher = v; break; }
    }
    if (!FAHRER_NAME) {
      return { statut: "BLOCKED", lu: { kandidaten: FAHRER.kandidaten, essais },
        grund: `les ${essais.length} candidat(s) libre(s) du jour (${essais.map((e) => e.nom).join(", ")}) portent tous DEJA un permis ou sont introuvables : `
          + essais.map((e) => `${e.nom} — ${e.grund || "papier deja present"}`).join(" ; ")
          + ". Le lot n ecrit un permis que sur une ligne vide, il ne reecrit pas le papier d un homme." };
    }

    const offen = await fuehrerscheinEditOeffnen(page, FAHRER_NAME);
    if (!offen.ok) return { statut: "BLOCKED", lu: { zeile: vorher.zeile }, grund: offen.grund };
    await warten(700);
    const nummer = fsNummer(g);
    const gefuellt = await fuehrerscheinFuellen(page, { nummer, klasse: FS_KLASSE, gueltigBis: FS_BIS });
    if (!gefuellt.ok) {
      return { statut: "FAIL", lu: { zeile: vorher.zeile, gefuellt },
        grund: `le formulaire de permis ne prend pas ses champs (${gefuellt.fehlt.join(", ")})` };
    }
    const klick = await fuehrerscheinSpeichern(page);
    if (!klick.ok) return { statut: "FAIL", lu: { zeile: vorher.zeile }, grund: klick.grund };

    let nachher = null;
    const t0 = Date.now();
    for (let i = 0; i < 45; i++) {
      await warten(1000);
      const z = await fuehrerscheinLesen(page, FAHRER_NAME);
      nachher = z;
      if (z.zeile && z.zeile.nummer.includes(nummer)) break;
    }
    const toasts = await toastsHolen(page).catch(() => []);
    const zeile = nachher && nachher.zeile;
    if (!zeile || !zeile.nummer.includes(nummer)) {
      return { statut: "FAIL", lu: { vorher: vorher.zeile, nachher: zeile, kopf: nachher && nachher.kopf, toasts },
        grund: `la ligne de ${FAHRER_NAME} ne porte pas le numero « ${nummer} » 45 s apres « Speichern »` };
    }
    const datumStimmt = traegtDatum(zeile.gueltigBis, FS_BIS);
    const gruen = /gruen/.test(zeile.statusKlassen);
    if (!datumStimmt || !gruen) {
      return { statut: "FAIL", lu: { vorher: vorher.zeile, nachher: zeile, kopf: nachher.kopf, bilanz: nachher.bilanz, toasts },
        grund: !datumStimmt
          ? `la colonne « Gültig bis » dit « ${zeile.gueltigBis} » pour une date posee au ${FS_BIS}`
          : `la pastille de statut n est pas verte apres un permis valable jusqu au ${FS_BIS} : « ${zeile.status} » (${zeile.statusKlassen})` };
    }

    // Le rechargement : la fiche vient-elle vraiment du serveur ?
    const neu = await neuLaden(page, o);
    const auf2 = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
    const nachLaden = auf2.ok ? await fuehrerscheinLesen(page, FAHRER_NAME) : null;

    return { statut: "PASS", lu: {
      mitarbeiter: FAHRER_NAME,
      kopf_vorher: vorher.kopf, kopf_nachher: nachher.kopf,
      bilanz: nachher.bilanz,
      vorher: vorher.zeile, nachher: zeile,
      nachRechargement: nachLaden && nachLaden.zeile,
      nummer, klasse: FS_KLASSE, gueltigBis: FS_BIS,
      mitarbeiter_id: FAHRER_ID, kandidaten: FAHRER.kandidaten, essais,
      dauer_s: Math.round((Date.now() - t0) / 100) / 10,
      toasts, schreibungen: neu.schreibungen,
      hinweis: "le compteur d en-tete est une MESURE : le fait est la ligne de l homme (REZEPTE §7.17)",
      hinweis_welt: "ligne VIDE avant l ecriture (Nr. et Gültig bis a « — ») : c est un AJOUT, "
        + "le lot n a reecrit le papier de personne ; le permis pose reste en place, il n est pas un brouillon",
    } };
  },

  // ----------------------------------------------------------
  //  S112 · Zuordnung › WELCHES FAHRZEUG (recommandation).
  //  Fiche : lecture pure, ouverte meme en Nur-Lese. On ouvre le panneau, on
  //  saisit Personen et Strecke ; `fahrzeugEmpfehlung` classe les vehicules,
  //  la premiere ligne porte ★ « Empfehlung », chacune ses places, sa
  //  consommation et ses raisons chiffrees. Les vehicules « impossibles »
  //  sont ABSENTS de la liste, pas mal classes. Sans saisie, l outil affiche
  //  sa question, jamais une liste vide alarmante.
  //
  //  DEUX MESURES, PARCE QUE LA FICHE NOMME DEUX EXCLUSIONS — ET LES DEUX SE
  //  JUGENT AU MEME RANG. La fiche les pose cote a cote (« véhicules
  //  impossibles (TÜV expiré, capacité insuffisante) exclus de la liste — pas
  //  mal classés, absents ») et l ecran le redit dans sa propre phrase
  //  (« Fahrzeuge, in die das Team nicht passt oder die nicht fahren dürfen,
  //  stehen gar nicht erst in der Liste »). Ranger la seconde dans un champ de
  //  commentaire en rendant vert, c etait poser un vert sur un rouge MESURE :
  //  le pupitre lisait PASS et le bilan comptait PASS.
  //   · 6 personnes : les voitures (4 places par defaut, `sitzplaetze`) ne
  //     peuvent pas figurer — clause de capacite, FAIL si l une y est.
  //   · 1 personne : tout le parc concourt, et un vehicule au TÜV EXPIRE dans
  //     la liste est un FAIL, au meme rang.
  //
  //  LE TÜV SE LIT A L ECRAN, PAS DANS LE FICHIER DU MONDE. Il etait juge sur
  //  `datensatz.json`, c est-a-dire sur l etat du SEMIS : des qu un TÜV bouge
  //  dans l app (n importe quelle ancre, n importe quel geste au pupitre), ce
  //  fichier nomme les mauvaises plaques — faux rouge contre un TÜV repousse,
  //  faux vert sur un TÜV expire pose apres le semis. On releve donc les
  //  pastilles « TÜV <date> » des cartes de la Fahrzeugliste et on les juge
  //  avec l horloge DE LA PAGE. On compare alors l app a elle-meme. La DATE de
  //  la pastille est le temoin : le mot « abgelaufen », lui, passe par `tt()`.
  // ----------------------------------------------------------
  "fuhrpark-welches-fahrzeug": async (page, o) => {
    await anfangLot(page);

    // ① LE TÜV DU PARC, LU SUR LES CARTES DE LA FAHRZEUGLISTE.
    const aufListe = await zumSchirm(page, o, "fzliste", "Fahrzeugliste");
    if (!aufListe.ok) return { statut: "BLOCKED", grund: `le TÜV du parc se releve sur la Fahrzeugliste : ${aufListe.grund}` };
    for (let i = 0; i < 30; i++) {
      const fertig = await page.evaluate(() => !document.querySelector(".kf-laden") && !!document.querySelector(".kf-liste"));
      if (fertig) break;
      await warten(700);
    }
    const parcKarten = await kartenLesen(page, SEK.fahrzeuge);
    if (!parcKarten || !parcKarten.length) {
      return { statut: "BLOCKED", grund: "la section 🚙 ne rend aucune carte : le TÜV du parc ne peut pas etre releve a l ecran" };
    }
    // L HORLOGE EST CELLE DE LA PAGE, PAS CELLE DE LA MACHINE. Le lauf pose la
    // page au jour du geste (`JOSAN_V10_UHR`) pendant que le processus, lui,
    // est au jour reel.
    const jetzt = await page.evaluate(() => new Date().toISOString());
    const heute = new Date(jetzt);
    const tuevAusChip = (txt) => {
      const m = /(\d{2})[.\/](\d{2})[.\/](\d{2,4})/.exec(String(txt || ""));
      if (!m) return null;
      const jahr = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
      return new Date(jahr, Number(m[2]) - 1, Number(m[1]), 23, 59, 59);
    };
    const parcTuev = parcKarten.map((k) => {
      const chip = (k.chips.find((c) => c.text.includes("TÜV")) || {});
      const bis = tuevAusChip(chip.text);
      return { titel: k.titel, chip: chip.text || null, klassen: chip.klassen || null,
        abgelaufen: !!bis && bis < heute };
    });
    const abgelaufen = parcTuev.filter((x) => x.abgelaufen).map((x) => x.titel);

    const auf = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const oeffnen = await page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚐");
      if (!s) return { ok: false, grund: "section 🚐 « WELCHES FAHRZEUG » absente de l ecran Zuordnung" };
      const geschlossenerHinweis = nu((s.querySelector(".hint") || {}).innerText);
      if (s.querySelector("input")) return { ok: true, schon: true, frage: geschlossenerHinweis };
      const b = s.querySelector(".sec-act button");
      if (!b) return { ok: false, grund: "le bouton « Öffnen » est absent de l en-tete du panneau" };
      b.click();
      return { ok: true, frage: geschlossenerHinweis, label: nu(b.innerText) };
    });
    if (!oeffnen.ok) return { statut: "BLOCKED", grund: oeffnen.grund };
    await warten(700);

    const fragen = async (personen, km) => {
      await page.evaluate(({ personen, km }) => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚐");
        const felder = [...s.querySelectorAll("input.inp")];
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        const pose = (el, w) => { el.focus(); setter.call(el, String(w)); el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true })); };
        if (felder[0]) pose(felder[0], personen);
        if (felder[1]) pose(felder[1], km);
      }, { personen, km });
      await warten(900);
      return page.evaluate(() => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🚐");
        return {
          kopfChip: nu((s.querySelector(".sec-h .kf-chip") || {}).innerText) || null,
          hinweis: nu((s.querySelector(".sec-b .hint") || {}).innerText),
          vorschlaege: [...s.querySelectorAll(".kf-liste .kf-item")].map((k) => ({
            rang: nu((k.querySelector(".wchip") || {}).innerText),
            gold: !!k.querySelector(".wchip.gold"),
            kennzeichen: nu((k.querySelector(".kf-item-t") || {}).innerText),
            empfehlung: !!k.querySelector(".kf-chip.gruen"),
            zahlen: [...k.querySelectorAll(".drow .mono")].map((x) => nu(x.innerText)),
            gruende: [...k.querySelectorAll(".kf-item-z .fns")].map((x) => nu(x.innerText)),
          })),
        };
      });
    };

    const gross = await fragen(6, 120);
    if (!gross.vorschlaege.length) {
      return { statut: "FAIL", lu: { gross },
        grund: "aucune proposition pour 6 personnes sur 120 km alors que le parc porte des bus de 8 places : la liste devrait au moins porter un vehicule" };
    }
    const erste = gross.vorschlaege[0];
    if (!erste.gold || !erste.empfehlung) {
      return { statut: "FAIL", lu: { gross },
        grund: `la premiere proposition ne porte pas le ★ « Empfehlung » attendu par la fiche (rang « ${erste.rang} », pastille ${erste.empfehlung})` };
    }
    // La clause de capacite : une voiture (4 places) ne peut pas porter six
    // hommes. Le TYPE aussi se lit a l ecran — le pictogramme du titre de la
    // carte (🚗 / 🚐) ne se traduit pas, et il couvre AUSSI les fiches que le
    // lot vient de fabriquer, que `datensatz.json` ne connait pas.
    const autos = parcTuev.filter((x) => x.titel.includes("🚗")).map((x) => x.titel);
    const autosDrin = gross.vorschlaege
      .filter((v) => autos.some((t) => t.includes(v.kennzeichen)))
      .map((v) => v.kennzeichen);

    // La seconde clause : le TÜV. On demande une place, tout le parc concourt.
    const klein = await fragen(1, 40);
    const abgelaufenDrin = klein.vorschlaege
      .filter((v) => abgelaufen.some((t) => t.includes(v.kennzeichen)))
      .map((v) => v.kennzeichen);

    if (autosDrin.length) {
      return { statut: "FAIL", lu: { gross, klein, autosDrin, parcTuev },
        grund: `la liste pour 6 personnes propose ${autosDrin.join(", ")} : une voiture de 4 places ne peut pas porter six hommes, la fiche dit « absents, pas mal classes »` };
    }
    // LA SECONDE EXCLUSION SE JUGE AU MEME RANG QUE LA PREMIERE. L ecran
    // promet, dans sa propre phrase, que les vehicules qui ne PEUVENT pas
    // rouler ne figurent pas dans la liste ; `FahrzeugVorschlag` appelle
    // pourtant `fahrzeugEmpfehlung` SANS `sperreFn`, donc aucun TÜV n est
    // regarde. Un ecran qui contredit sa fiche est un FAIL, pas une note.
    if (abgelaufenDrin.length) {
      return { statut: "FAIL",
        lu: { gross, klein, parcTuev, uhr_der_seite: jetzt,
          tuev_abgelaufen_im_parc: abgelaufen, tuev_abgelaufen_vorgeschlagen: abgelaufenDrin },
        grund: `la liste propose ${abgelaufenDrin.join(", ")} alors que la pastille TÜV de ${abgelaufenDrin.length > 1 ? "ces cartes" : "cette carte"} `
          + `est perimee au ${jetzt.slice(0, 10)} : la fiche et l ecran promettent tous deux que les vehicules `
          + "qui n ont pas le droit de rouler ne figurent PAS dans la liste" };
    }

    return { statut: "PASS", lu: {
      frage_geschlossen: oeffnen.frage,
      sechs_personen: { hinweis: gross.hinweis, kopfChip: gross.kopfChip,
        anzahl: gross.vorschlaege.length, vorschlaege: gross.vorschlaege.slice(0, 6) },
      kapazitaet_ausgeschlossen: autos,
      eine_person: { anzahl: klein.vorschlaege.length, kennzeichen: klein.vorschlaege.map((v) => v.kennzeichen) },
      uhr_der_seite: jetzt,
      parc_tuev_am_schirm: parcTuev,
      tuev_abgelaufen_im_parc: abgelaufen,
      tuev_abgelaufen_vorgeschlagen: abgelaufenDrin,
      hinweis: "TÜV et type releves sur les CARTES de la Fahrzeugliste et juges avec l horloge de la page : "
        + "l app est comparee a elle-meme, jamais au fichier du semis",
      lecture_pure: "aucune ecriture, aucune cloche : « Ein Vorschlag, keine Zuweisung »",
    } };
  },

  // ----------------------------------------------------------
  //  S112 · Zuordnung › Aktueller Fahrer (sofort).
  //  Fiche : le geste le plus frequent du module. Le select de la carte
  //  choisit un Mitarbeiter (options marquees ⏳/⛔ selon leur permis) ;
  //  `fuhrparkRepository.zuordnen` verifie le TÜV du vehicule, le permis du
  //  nouveau conducteur, et la coherence avec `erwartetMaId` (le conducteur
  //  que l ecran a VU avant le clic, protection anti-collision n°405). La
  //  cloche part au nouveau conducteur, et a l ancien s il change. Retirer
  //  un conducteur (« — niemand — ») reste toujours permis.
  //
  //  DEUX FAITS RELUS, ET LE SECOND REPOSE LE PARC : on nomme le conducteur,
  //  on relit sa pastille (jamais l option du select), puis on LIBERE le
  //  vehicule et l on relit que la pastille ne le nomme plus.
  // ----------------------------------------------------------
  "fuhrpark-zuordnen-sofort": async (page, o, g) => {
    await anfangLot(page);
    const FAHRER = fahrerWaehlen(g);
    if (!FAHRER.id) return { statut: "BLOCKED", grund: FAHRER.grund };
    const FAHRER_NAME = FAHRER.name;
    const fahrzeug = await fahrzeugSichern(page, o, g, KZ_PRUEF, BASIS_FAHRZEUG(g));
    if (!fahrzeug.ok) return { statut: "BLOCKED", grund: `vehicule d essai absent : ${fahrzeug.grund}` };
    const fs = await fuehrerscheinSichern(page, o, g);
    if (!fs.ok) return { statut: "BLOCKED", grund: `precondition du permis : ${fs.grund}` };

    const vorher = await zuordnungKarte(page, KZ_PRUEF);
    if (!vorher.sektion) return { statut: "BLOCKED", grund: "la section 🔗 « ZUORDNUNG — AUTO ↔ MITARBEITER » n est pas rendue" };
    if (!vorher.karte) {
      return { statut: "BLOCKED", lu: { plaketten: vorher.plaketten },
        grund: `aucune carte « ${KZ_PRUEF} » dans la section 🔗 alors que la fiche existe dans la Fahrzeugliste` };
    }
    if (vorher.karte.sperre) {
      return { statut: "BLOCKED", lu: { karte: vorher.karte },
        grund: `la carte porte un refus avant tout geste : « ${vorher.karte.sperre} »` };
    }

    // 1. NOMMER LE CONDUCTEUR.
    const gesetzt = await fahrerSetzen(page, KZ_PRUEF, FAHRER_NAME);
    if (!gesetzt.ok) return { statut: "BLOCKED", lu: { karte: vorher.karte, optionen: gesetzt.optionen }, grund: gesetzt.grund };
    const zugeordnet = await fahrerAbwarten(page, KZ_PRUEF, FAHRER_NAME, { da: true, sekunden: 45 });
    if (!zugeordnet.ok) {
      const toasts = await toastsHolen(page).catch(() => []);
      return { statut: "FAIL", lu: { karte: vorher.karte, gesetzt, chip: zugeordnet.chip, toasts },
        grund: `la pastille de la carte ne nomme pas ${FAHRER_NAME} 45 s apres le choix (elle dit « ${zugeordnet.chip} »)` };
    }

    // 2. LE RECHARGEMENT : la periode ouverte vient-elle du serveur ?
    const neu = await neuLaden(page, o);
    const auf2 = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
    if (!auf2.ok) return { statut: "FAIL", lu: { zugeordnet: zugeordnet.chip }, grund: auf2.grund };
    const nachLaden = await fahrerAbwarten(page, KZ_PRUEF, FAHRER_NAME, { da: true, sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL", lu: { zugeordnet: zugeordnet.chip, nachLaden: nachLaden.chip, schreibungen: neu.schreibungen },
        grund: "le conducteur nomme et relu a l ecran n est plus la apres rechargement : l ecriture n a pas ete gardee" };
    }
    // L Historie porte desormais une periode OUVERTE (« aktiv »).
    const hist = await historieAbwarten(page, KZ_PRUEF, (z) => z.name.includes(FAHRER_NAME) && z.aktiv, { sekunden: 20 });

    // 3. LIBERER — le retrait est toujours permis, et il se relit lui aussi.
    const frei = await fahrerSetzen(page, KZ_PRUEF, null);
    if (!frei.ok) return { statut: "FAIL", lu: { zugeordnet: zugeordnet.chip }, grund: `le vehicule n a pas pu etre libere : ${frei.grund}` };
    const freigegeben = await fahrerAbwarten(page, KZ_PRUEF, FAHRER_NAME, { da: false, sekunden: 45 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!freigegeben.ok) {
      return { statut: "FAIL", lu: { zugeordnet: zugeordnet.chip, chipNachher: freigegeben.chip, toasts },
        grund: `la pastille nomme encore ${FAHRER_NAME} 45 s apres le retrait (« ${freigegeben.chip} »)` };
    }

    return { statut: "PASS", lu: {
      kennzeichen: KZ_PRUEF, fahrer: FAHRER_NAME,
      chip_vorher: vorher.karte.fahrerChip,
      option_gewaehlt: gesetzt.option,
      chip_nachher: zugeordnet.chip,
      chip_nach_rechargement: nachLaden.chip,
      historie_aktiv: hist.treffer.map((z) => z.text).slice(0, 3),
      chip_nach_freigabe: freigegeben.chip,
      dauer_zuordnung_s: zugeordnet.dauer_s, dauer_freigabe_s: freigegeben.dauer_s,
      toasts, schreibungen: neu.schreibungen,
      hinweis: "le vehicule est rendu libre a la fin : le lot ne laisse aucun conducteur derriere lui",
    } };
  },

  // ----------------------------------------------------------
  //  S112 · Zuordnung › ➕ Neue Periode (von–bis).
  //  Fiche : Fahrer + Von + Bis (vide = periode ouverte). L ecran juge
  //  d abord (`zuordnungPeriodeFehler`), la porte rejoue le meme controle ;
  //  un chevauchement n est accepte qu avec un motif ; le permis doit etre
  //  valable sur TOUTE la periode (decision du 02.09). Une periode BORNEE est
  //  de l historique : elle ne change pas le conducteur courant et n envoie
  //  aucune cloche — c est exactement celle que ce lot pose, pour ne rien
  //  retirer a personne. La preuve est la ligne d Historie (« 🕓 Historie (n) »)
  //  avec son nom, ses deux bornes et sa provenance.
  // ----------------------------------------------------------
  "fuhrpark-zuordnen-periode": async (page, o, g) => {
    await anfangLot(page);
    const vorbereitet = await periodeVorbereiten(page, o, g, { nurPruefen: false });
    return vorbereitet.ergebnis;
  },

  // ----------------------------------------------------------
  //  S113 · Zuordnung › Historie › ✎ Periode bearbeiten.
  //  Fiche : les memes gardes que la creation, plus une consequence propre —
  //  si la periode editee etait OUVERTE et qu on lui donne une fin, le
  //  vehicule perd son conducteur courant. Ce lot deplace la borne `bis`
  //  d une periode BORNEE (j-2 → j-1 du lauf) : la ligne change EN PLACE, et
  //  c est elle qu on relit, jamais le bouton qui l a ouverte.
  // ----------------------------------------------------------
  "fuhrpark-periode-bearbeiten": async (page, o, g) => {
    await anfangLot(page);
    const FAHRER = fahrerWaehlen(g);
    if (!FAHRER.id) return { statut: "BLOCKED", grund: FAHRER.grund };
    const FAHRER_NAME = FAHRER.name;
    const P_VON = pVon(g), P_BIS = pBis(g), P_BIS_NEU = pBisNeu(g);
    const vorbereitet = await periodeVorbereiten(page, o, g, { nurPruefen: true });
    if (!vorbereitet.ok) return vorbereitet.ergebnis;

    const idx = vorbereitet.index;
    const auf = await historieAktion(page, { kz: KZ_PRUEF, index: idx, was: "bearbeiten" });
    if (!auf.ok) return { statut: "BLOCKED", lu: { periode: vorbereitet.zeile }, grund: auf.grund };
    await warten(700);
    const gespeichert = await historieEditSpeichern(page, { kz: KZ_PRUEF, index: idx, von: P_VON, bis: P_BIS_NEU });
    if (!gespeichert.ok) return { statut: "BLOCKED", lu: { periode: vorbereitet.zeile }, grund: gespeichert.grund };

    const neueZeile = await historieAbwarten(page, KZ_PRUEF,
      (z) => z.name.includes(FAHRER_NAME) && traegtDatum(z.zeitraum, P_VON) && traegtDatum(z.zeitraum, P_BIS_NEU),
      { sekunden: 45 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!neueZeile.treffer.length) {
      return { statut: "FAIL", lu: { vorher: vorbereitet.zeile, historie: neueZeile.historie, toasts },
        grund: `la ligne d Historie ne porte pas la borne deplacee (attendu ${P_VON} → ${P_BIS_NEU}) 45 s apres « ✓ Speichern »` };
    }
    // Le rechargement : la correction vient-elle du serveur ?
    const neu = await neuLaden(page, o);
    const auf2 = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
    const nachLaden = auf2.ok
      ? await historieAbwarten(page, KZ_PRUEF,
        (z) => z.name.includes(FAHRER_NAME) && traegtDatum(z.zeitraum, P_BIS_NEU), { sekunden: 30 })
      : { treffer: [], historie: [] };
    if (!nachLaden.treffer.length) {
      return { statut: "FAIL", lu: { vorher: vorbereitet.zeile, nachher: neueZeile.treffer[0], schreibungen: neu.schreibungen },
        grund: "la borne deplacee et relue a l ecran n est plus la apres rechargement : la correction n a pas ete gardee" };
    }

    return { statut: "PASS", lu: {
      kennzeichen: KZ_PRUEF, fahrer: FAHRER_NAME,
      vorher: vorbereitet.zeile,
      nachher: neueZeile.treffer[0],
      nachRechargement: nachLaden.treffer[0],
      bornes: { von: P_VON, bis_vorher: P_BIS, bis_nachher: P_BIS_NEU },
      dauer_s: neueZeile.dauer_s, toasts, schreibungen: neu.schreibungen,
      hinweis: "periode BORNEE : le conducteur courant du vehicule n est pas touche (repository.js : seule une periode ouverte le deplace)",
    } };
  },

  // ----------------------------------------------------------
  //  S113 · Zuordnung › Historie › 🗑 Periode löschen.
  //  Fiche : acte sans corbeille, presente comme tel. La boite nomme le
  //  vehicule, le conducteur et les dates, puis dit « Damit verschwindet der
  //  Nachweis, wer dieses Fahrzeug in diesem Zeitraum gefahren hat » et
  //  « unwiderruflich » (n°145, regle 1 du 04.09 : avant cette correction, le
  //  bouton effacait SANS RIEN DEMANDER). Confirme, la ligne disparait.
  //
  //  C est cette ancre qui rend le parc a son etat d avant : la periode que
  //  les deux ancres precedentes ont posee et deplacee s en va ici.
  // ----------------------------------------------------------
  "fuhrpark-periode-loeschen": async (page, o, g) => {
    await anfangLot(page);
    const FAHRER = fahrerWaehlen(g);
    if (!FAHRER.id) return { statut: "BLOCKED", grund: FAHRER.grund };
    const FAHRER_NAME = FAHRER.name;
    const P_BIS = pBis(g), P_BIS_NEU = pBisNeu(g);
    const vorbereitet = await periodeVorbereiten(page, o, g, { nurPruefen: true });
    if (!vorbereitet.ok) return vorbereitet.ergebnis;

    const vorherHist = await zuordnungKarte(page, KZ_PRUEF);
    const anzahlVorher = ((vorherHist.karte && vorherHist.karte.historie) || []).length;
    const klick = await historieAktion(page, { kz: KZ_PRUEF, index: vorbereitet.index, was: "loeschen" });
    if (!klick.ok) return { statut: "BLOCKED", lu: { periode: vorbereitet.zeile }, grund: klick.grund };

    let frage = null;
    for (let i = 0; i < 20 && !frage; i++) { await warten(400); frage = await frageLesen(page); }
    if (!frage) {
      return { statut: "FAIL", lu: { periode: vorbereitet.zeile, zeile: klick.zeile },
        grund: "aucune boite de confirmation apres le 🗑 d une periode : la preuve de qui conduisait ne doit jamais partir sans question (n°145, regle 1 du 04.09)" };
    }
    const bestaetigt = await frageBestaetigen(page, spur("fuhrpark-periode-loeschen", g));
    if (!bestaetigt.ok) {
      return { statut: "FAIL", lu: { frage, periode: vorbereitet.zeile, gefuellt: bestaetigt.gefuellt || null },
        grund: bestaetigt.grund };
    }

    const weg = await historieAbwarten(page, KZ_PRUEF,
      (z) => z.name.includes(FAHRER_NAME) && (traegtDatum(z.zeitraum, P_BIS) || traegtDatum(z.zeitraum, P_BIS_NEU)),
      { sekunden: 45, da: false });
    const toasts = await toastsHolen(page).catch(() => []);
    if (weg.treffer.length) {
      return { statut: "FAIL", lu: { frage, periode: vorbereitet.zeile, historie: weg.historie, toasts },
        grund: "la ligne est encore dans l Historie 45 s apres la confirmation de « Zuordnung endgültig löschen? »" };
    }
    const neu = await neuLaden(page, o);
    const auf2 = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
    const nachLaden = auf2.ok ? await zuordnungKarte(page, KZ_PRUEF) : null;
    const nochDa = nachLaden && nachLaden.karte
      ? (nachLaden.karte.historie || []).filter((z) => z.name.includes(FAHRER_NAME)
        && (traegtDatum(z.zeitraum, P_BIS) || traegtDatum(z.zeitraum, P_BIS_NEU)))
      : [];
    if (nochDa.length) {
      return { statut: "FAIL", lu: { frage, periode: vorbereitet.zeile, nochDa },
        grund: "la periode effacee a l ecran revient du serveur apres rechargement" };
    }

    return { statut: "PASS", lu: {
      kennzeichen: KZ_PRUEF, fahrer: FAHRER_NAME,
      geloeschte_periode: vorbereitet.zeile,
      frage: { titel: frage.titel, text: frage.text, details: frage.details, wort: frage.wort,
        knoepfe: frage.knoepfe.map((k) => k.text) },
      grund_feld: frage.grundFeld,
      grund_geschrieben: bestaetigt.grundText || null,
      frage_nennt_fahrer: String(frage.text || "").includes(FAHRER_NAME),
      frage_nennt_fahrzeug: String(frage.text || "").includes(KZ_PRUEF),
      historie_vorher: anzahlVorher,
      historie_nachher: ((nachLaden && nachLaden.karte && nachLaden.karte.historie) || []).length,
      dauer_s: weg.dauer_s, toasts, schreibungen: neu.schreibungen,
      hinweis: "la periode posee par le lot s en va ici : le parc revient a son etat d avant le lauf",
    } };
  },
};

// ------------------------------------------------------------
//  LA PERIODE DU LOT : POSEE PAR UNE ANCRE, RETROUVEE PAR LES DEUX AUTRES.
//
//  `fuhrpark-zuordnen-periode` la POSE et rend son verdict complet.
//  `fuhrpark-periode-bearbeiten` et `fuhrpark-periode-loeschen` ont besoin
//  d elle : jouees seules (`--anker …`), elles la reposent d abord. C est la
//  regle du bloc — chaque ancre se rejoue seule — et c est ce qui permet au
//  pupitre de ne rejouer que les rouges.
//
//  UN RESIDU N EST PAS UN GESTE JOUE. Le raccourci « elle est deja la, donc
//  PASS » valait pour les DEUX emplois de cette fonction : des qu une periode
//  du lot subsistait sur `BE-FP1 A` (`-loeschen` sorti en FAIL ou BLOCKED,
//  `-bearbeiten` joue seul, rejeu partiel), l ancre « ➕ Neue Periode » rendait
//  PASS sans ouvrir le formulaire, sans cliquer « ✓ Periode speichern » et
//  sans passer par aucune porte — et le vert devenait permanent tant que le
//  residu restait. Le raccourci est desormais reserve a la PRECONDITION
//  (`nurPruefen`). Pour l ancre elle-meme, le residu — periode du lot, sur le
//  vehicule du lot, au nom du conducteur du lot — est EFFACE d abord, puis la
//  periode est reellement posee et relue. Si le residu ne part pas, l ancre
//  rend BLOCKED en le nommant : jamais PASS.
// ------------------------------------------------------------
async function periodeVorbereiten(page, o, g, { nurPruefen }) {
  const FAHRER = fahrerWaehlen(g);
  if (!FAHRER.id) return { ok: false, ergebnis: { statut: "BLOCKED", grund: FAHRER.grund } };
  const FAHRER_NAME = FAHRER.name;
  const P_VON = pVon(g), P_BIS = pBis(g), P_BIS_NEU = pBisNeu(g);
  const fahrzeug = await fahrzeugSichern(page, o, g, KZ_PRUEF, BASIS_FAHRZEUG(g));
  if (!fahrzeug.ok) {
    return { ok: false, ergebnis: { statut: "BLOCKED", grund: `vehicule d essai absent : ${fahrzeug.grund}` } };
  }
  const fs = await fuehrerscheinSichern(page, o, g);
  if (!fs.ok) {
    return { ok: false, ergebnis: { statut: "BLOCKED", grund: `precondition du permis : ${fs.grund}` } };
  }
  const karte = await zuordnungKarte(page, KZ_PRUEF);
  if (!karte.sektion) {
    return { ok: false, ergebnis: { statut: "BLOCKED", grund: "la section 🔗 « ZUORDNUNG — AUTO ↔ MITARBEITER » n est pas rendue" } };
  }
  if (!karte.karte) {
    return { ok: false, ergebnis: { statut: "BLOCKED", lu: { plaketten: karte.plaketten },
      grund: `aucune carte « ${KZ_PRUEF} » dans la section 🔗` } };
  }

  // La periode est-elle deja la (rejeu, ou ancre precedente du meme lauf) ?
  const schon = await historieAbwarten(page, KZ_PRUEF,
    (z) => z.name.includes(FAHRER_NAME) && traegtDatum(z.zeitraum, P_VON)
      && (traegtDatum(z.zeitraum, P_BIS) || traegtDatum(z.zeitraum, P_BIS_NEU)),
    { sekunden: 4 });
  if (schon.treffer.length && nurPruefen) {
    // PRECONDITION SEULEMENT : §7.17, ce qui est deja pose ne se repose pas —
    // sinon un rejeu sort deux fois le meme fait et le parc porte deux
    // periodes pour une. Ici aucun verdict n est rendu : la periode n est que
    // le support de `-bearbeiten` et de `-loeschen`.
    const index = schon.historie.findIndex((z) => z === schon.treffer[0]);
    return { ok: true, index: index < 0 ? 0 : index, zeile: schon.treffer[0], schon: true };
  }
  if (schon.treffer.length) {
    // L ANCRE ELLE-MEME : le residu s efface, et le geste se joue pour de bon.
    // La ligne effacee est une periode du LOT (bornes du lot, conducteur du
    // lot) sur le vehicule du LOT : rien du monde n est engage.
    const idxAlt = schon.historie.findIndex((z) => z === schon.treffer[0]);
    const klickAlt = await historieAktion(page, { kz: KZ_PRUEF, index: idxAlt < 0 ? 0 : idxAlt, was: "loeschen" });
    if (!klickAlt.ok) {
      return { ok: false, ergebnis: { statut: "BLOCKED", lu: { residu: schon.treffer[0] },
        grund: `une periode du lot subsiste sur « ${KZ_PRUEF} » et son 🗑 est hors d atteinte (${klickAlt.grund}) : `
          + "le geste « ➕ Neue Periode » ne peut pas etre joue, et un PASS rendu sur ce residu ne mesurerait rien" } };
    }
    // LA BOITE NOMME CE QU ELLE VA EFFACER : vehicule · conducteur · dates.
    // C est la derniere occasion de verifier qu on efface bien la ligne du
    // lot — et non celle qu un decalage d index aurait mise a cette place.
    let frageAlt = null;
    for (let i = 0; i < 20 && !frageAlt; i++) { await warten(400); frageAlt = await frageLesen(page); }
    if (!frageAlt) {
      return { ok: false, ergebnis: { statut: "BLOCKED", lu: { residu: schon.treffer[0] },
        grund: `le 🗑 du residu de « ${KZ_PRUEF} » n a ouvert aucune boite : le lot ne poursuit pas une suppression muette` } };
    }
    const txtAlt = String(frageAlt.text || "");
    const meins = txtAlt.includes(KZ_PRUEF) && txtAlt.includes(FAHRER_NAME)
      && (traegtDatum(txtAlt, P_BIS) || traegtDatum(txtAlt, P_BIS_NEU));
    if (!meins) {
      await frageSchliessen(page);
      return { ok: false, ergebnis: { statut: "BLOCKED", lu: { residu: schon.treffer[0], frage: frageAlt },
        grund: `la boite de suppression annonce « ${txtAlt} », qui n est pas la periode du lot sur « ${KZ_PRUEF} » : `
          + "rien n est confirme, et l ancre ne joue pas" } };
    }
    const best = await frageBestaetigen(page, spur("periodeVorbereiten · Residu", g));
    if (!best.ok) await frageSchliessen(page);
    const fort = await historieAbwarten(page, KZ_PRUEF,
      (z) => z.name.includes(FAHRER_NAME) && traegtDatum(z.zeitraum, P_VON)
        && (traegtDatum(z.zeitraum, P_BIS) || traegtDatum(z.zeitraum, P_BIS_NEU)),
      { sekunden: 30, da: false });
    if (fort.treffer.length) {
      return { ok: false, ergebnis: { statut: "BLOCKED", lu: { residu: schon.treffer[0], historie: fort.historie },
        grund: `une periode du lot subsiste sur « ${KZ_PRUEF} » et n a pas pu etre effacee : le geste ne peut pas etre joue a neuf, `
          + "et rendre PASS sur ce residu serait un vert sans geste" } };
    }
  }

  // Sinon : la POSER par « ➕ Neue Periode (von–bis) ».
  // LE CONDUCTEUR COURANT, TEL QU IL EST AVANT LE GESTE. La fiche S112 et
  // l ecran (« Begrenzte Periode — ändert den aktuellen Fahrer nicht. ») font
  // de sa STABILITE la consequence propre d une periode bornee : on la relit
  // apres, et on la JUGE.
  const vorGeste = await zuordnungKarte(page, KZ_PRUEF);
  const chipVorher = (vorGeste.karte && vorGeste.karte.fahrerChip) || "";
  const auf = await periodeFormular(page, { kz: KZ_PRUEF, name: FAHRER_NAME, von: P_VON, bis: P_BIS });
  if (!auf.ok) {
    return { ok: false, ergebnis: { statut: "BLOCKED", lu: { karte: karte.karte }, grund: auf.grund } };
  }
  await warten(700);
  const gefuellt = await periodeFormular(page, { kz: KZ_PRUEF, name: FAHRER_NAME, von: P_VON, bis: P_BIS });
  if (!gefuellt.ok) {
    return { ok: false, ergebnis: { statut: "FAIL", lu: { gefuellt },
      grund: `le formulaire « Neue Periode » ne prend pas ses champs (${(gefuellt.fehlt || []).join(", ")})` } };
  }
  const klick = await periodeSpeichern(page, KZ_PRUEF);
  if (!klick.ok) {
    return { ok: false, ergebnis: { statut: "BLOCKED", lu: { gefuellt }, grund: klick.grund } };
  }

  const gelesen = await historieAbwarten(page, KZ_PRUEF,
    (z) => z.name.includes(FAHRER_NAME) && traegtDatum(z.zeitraum, P_VON) && traegtDatum(z.zeitraum, P_BIS),
    { sekunden: 45 });
  const toasts = await toastsHolen(page).catch(() => []);
  if (!gelesen.treffer.length) {
    return { ok: false, ergebnis: { statut: "FAIL", lu: { gefuellt, historie: gelesen.historie, toasts },
      grund: `la periode ${P_VON} → ${P_BIS} de ${FAHRER_NAME} n apparait pas dans l Historie 45 s apres « ✓ Periode speichern »`
        + (toasts.length ? ` ; l ecran a dit : « ${toasts.map((t) => t.text).join(" | ").slice(0, 160)} »` : "") } };
  }

  // LE CONDUCTEUR COURANT NE DOIT PAS AVOIR BOUGE, ET CE FAIT SE JUGE.
  // Il etait calcule puis range dans `lu` sans qu aucune condition ne le lise :
  // si `zuordnungPeriodeSpeichern` regressait et traitait une periode bornee
  // comme une periode ouverte, le vehicule changerait de conducteur courant et
  // l ancre rendait quand meme PASS. Applique par un autre lot a un vehicule
  // du monde, la meme regression retirerait sa voiture a un conducteur reel —
  // et ce lot-ci, le seul a mesurer la clause, ne l aurait pas nommee.
  const nachher = await zuordnungKarte(page, KZ_PRUEF);
  const fahrerChip = (nachher.karte && nachher.karte.fahrerChip) || "";
  const index = gelesen.historie.findIndex((z) => z === gelesen.treffer[0]);
  if (fahrerChip !== chipVorher) {
    return { ok: false, ergebnis: { statut: "FAIL",
      lu: { posee: gelesen.treffer[0], fahrer_chip_vorher: chipVorher, fahrer_chip_nachher: fahrerChip, toasts },
      grund: `la periode BORNEE a deplace le conducteur courant : la pastille disait « ${chipVorher || "—"} » avant le geste `
        + `et dit « ${fahrerChip || "—"} » apres, alors que la fiche et l ecran promettent qu une periode fermee est de l historique` } };
  }

  if (nurPruefen) return { ok: true, index: index < 0 ? 0 : index, zeile: gelesen.treffer[0], schon: false };

  // L ancre `fuhrpark-zuordnen-periode` elle-meme : son verdict complet.
  const neu = await neuLaden(page, o);
  const auf2 = await zumSchirm(page, o, "fzzuord", "Auto ↔ Mitarbeiter");
  const nachLaden = auf2.ok
    ? await historieAbwarten(page, KZ_PRUEF,
      (z) => z.name.includes(FAHRER_NAME) && traegtDatum(z.zeitraum, P_VON) && traegtDatum(z.zeitraum, P_BIS),
      { sekunden: 30 })
    : { treffer: [], historie: [] };
  if (!nachLaden.treffer.length) {
    return { ok: false, ergebnis: { statut: "FAIL", lu: { posee: gelesen.treffer[0], schreibungen: neu.schreibungen },
      grund: "la periode posee et relue a l ecran n est plus la apres rechargement : l ecriture n a pas ete gardee" } };
  }
  return { ok: true, index: index < 0 ? 0 : index, zeile: gelesen.treffer[0], schon: false,
    ergebnis: { statut: "PASS", lu: {
      kennzeichen: KZ_PRUEF, fahrer: FAHRER_NAME,
      periode: { von: P_VON, bis: P_BIS },
      hinweis_des_formulars: gefuellt.hinweis,
      historie_zeile: gelesen.treffer[0],
      nachRechargement: nachLaden.treffer[0],
      historie_anzahl: gelesen.historie.length,
      fahrer_chip_vorher: chipVorher,
      fahrer_chip_nachher: fahrerChip,
      fahrer_unveraendert: fahrerChip === chipVorher,
      residu_entfernt: !!schon.treffer.length,
      dauer_s: gelesen.dauer_s, toasts, schreibungen: neu.schreibungen,
      hinweis: "periode BORNEE : de l historique, aucune cloche, et le conducteur courant JUGE inchange (pastille avant / apres) ; "
        + "elle est effacee par l ancre fuhrpark-periode-loeschen",
    } } };
}

// ============================================================
//  24.09.2026 — LE VEHICULE D ESSAI, SON CONDUCTEUR ET SON PERMIS, PRETES AU
//  LOT fuhrpark-2 : les deux ancres du proces-verbal (S113, S114) et les deux
//  semoirs qui encadrent le rejeu du salarie jouent sur « BE-FP1 A », avec le
//  conducteur que CE lot choisit au jour du lauf et le permis que CE lot lui
//  pose. Une seule regle de choix, jamais recopiee.
// ============================================================
export { fahrerWaehlen, KZ_PRUEF, BASIS_FAHRZEUG, fahrzeugSichern, fuehrerscheinSichern };
