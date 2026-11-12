// ============================================================
//  BLOC BE · teamleiter · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S60  teamleiter-sakra-kanal  LN-Management › Sakra-Kanal
//   S60  teamleiter-ln-anfordern  LN-Management › réclamer un Nachweis (LN anfordern) — chasser, pas décider
//   S60  teamleiter-antrag-urlaub  Anträge › décider un Urlaub / Vorschuss / Tausch / Sonstiges
//   S61  teamleiter-nachtrag-einreichen  Projekte › Nachtrag erfassen & einreichen (sans décider)
//   S61  teamleiter-entscheidung-umsetzen  Entscheidungen umsetzen — un droit sans écran atteignable
//   S61  teamleiter-schreibrechte  Stammdaten › Schreibrechte — régler la matrice des domaines d'écriture
//   S62  teamleiter-verlauf-lire  Verlauf › lire le journal global de l'application
//   S62  teamleiter-verlauf-richtigstellen  Verlauf › Richtigstellung d'une ligne
//   S62  teamleiter-postfach  Baustellen-Postfach — le dossier complet d'un chantier
//   S62  teamleiter-unbest-board  Bestätigungen (unbest) — surveiller les confirmations, sans les signer
// ============================================================
//
//  CE QUE CE LOT MESURE, ET POURQUOI DE CETTE FACON.
//
//  1) AUCUN LIBELLE TRADUIT NE SERT DE CIBLE. Le compte `teamleiter` peut
//     rendre l ecran dans n importe laquelle des six langues (n°208 : la
//     langue se pose aussi par POSTE). Les ecrans se visent donc par
//     `data-view`, les onglets par leur EFFET (on clique, et on regarde si la
//     zone attendue est montee), les statuts par leur CLASSE (`kf-chip gruen`,
//     `stpill g`, `vlf-korrektur`), les pictogrammes par leur caractere, qu
//     aucun catalogue ne traduit. Les seuls textes lus sont des DONNEES du
//     monde (le nom d une Baustelle, celui d un Mitarbeiter, un montant).
//
//  2) LES GESTES SE VEULENT REJOUABLES (REZEPTE §7.17 et §7.19). Chacun
//     cherche d abord SI LE FAIT EST DEJA LA : le message du canal porte un
//     marqueur stable, le Nachtrag porte un Betreff stable, la Richtigstellung
//     porte un motif stable que la porte reconnait (`doppelt`). Un rejeu relit
//     alors ce qui existe au lieu d en poser un second.
//
//  3) LES DEUX GESTES QUI TOUCHENT UN REGLAGE SE DEFONT EUX-MEMES, ET LE
//     DISENT QUAND ILS N Y ARRIVENT PAS. La bascule d un Schreibrecht est
//     suivie de « Standard » (la surcharge disparait, on retombe sur la liste
//     du code) ; l epingle du canal est retiree apres avoir ete relue. Les deux
//     retours sont tentes INCONDITIONNELLEMENT — un menage suspendu a une
//     lecture qui a manque, c est un reglage laisse derriere soi — et leur
//     ECHEC rend FAIL en nommant le residu. Ce que ces deux gestes defont, ils
//     viennent de le poser eux-memes ; ils ne defont rien d autre.
//
//  3 bis) CE LOT NE DEFAIT AUCUN OBJET TROUVE DANS LE MONDE (ordre du 13.09,
//     « ne pas effacer les donnees de test »). Deux gestes le faisaient et ne
//     le font plus. « antrag-urlaub » rouvrait une demande DEJA TRANCHEE par
//     « → offen » pour se fabriquer une precondition : sur un Urlaub genehmigt,
//     ce pas recredite les jours au compte du Mitarbeiter (App.jsx l.8371) et
//     la re-approbation les redecompte ; sur un refus, il transformait le
//     « non » d un decideur reel en « oui ». « verlauf-richtigstellen »
//     annotait la premiere ligne corrigeable venue du journal de la campagne
//     avec un motif invente — et le journal est append-only, cette annotation
//     ne s enleve jamais. Les deux rendent desormais BLOCKED en nommant la
//     precondition qui manque. Un BLOCKED honnete vaut mieux qu un vert paye
//     par une donnee detruite.
//
//  4) « entscheidung-umsetzen » JOUE LA COMMANDE DEPUIS LE 17.09. La fiche du
//     05.09 disait que l app ne permettait pas au Teamleiter d exercer ce
//     droit : la commande ne vivait que dans WirtschaftCockpit, sous quatre
//     vues absentes de son menu, et la recette rendait un BLOCKED mesure. Le
//     17.09, le propriétaire a decide que le teamleiter tranche : roles.js accorde
//     « rentab » a DISPO_ALLOW.teamleiter (c8219833, deploye). La recette
//     ouvre donc la vue, deplie une Baustelle du tableau de pilotage, choisit
//     UNE decision MARQUEE de ce lot (jamais une decision de la campagne), la
//     pousse d UN pas dans son cycle par « → », attend le toast de la porte,
//     relit la carte sans recharger, puis recharge UNE fois et relit. Quand
//     aucune decision marquee n a plus de pas a faire, elle en propose une
//     nouvelle, numerotee.
//
//  5) CE QUE J AI TROUVE EN CHEMIN, ET QUE JE NE CORRIGE PAS. Le titre de la
//     fiche « décider un Urlaub / Vorschuss / Tausch / Sonstiges » nomme quatre
//     familles sur l ecran `antr` ; la liste legacy (`Antraege#sees`,
//     App.jsx) ECARTE `tausch` et `vorschuss` (« return false »), qui vivent
//     dans la section voisine `SonstigeAntraegeBereich`. La recette joue donc
//     la decision la ou elle EXISTE, et son `lu` dit laquelle des deux moities
//     de l ecran a porte le geste.
//
//  6) UN CLIC N EST PAS UN EFFET, ET UNE LECTURE VRAIE AVANT LE GESTE NE
//     PROUVE RIEN. Trois relectures ont ete refaites le 17.09 sur ce principe.
//     « ln-anfordern » COMPTE les traces du journal avant et apres le clic, au
//     lieu de constater qu il en existe (elles dataient de quatorze jours) ;
//     il vise la commande par le voisin unique de son panneau (« 🗄 »), parce
//     que le pictogramme « 📨 » est partage avec « Team anschreiben », un autre
//     acte, sur d autres hommes. « nachtrag-einreichen » distingue « pruefung »
//     de « eingereicht » par le NOMBRE de pas offerts, la pastille orange
//     couvrant les deux. « sakra-kanal » teste enfin ce qu il collectait sans
//     le lire : les destinataires, la Baustelle, la classe `gepinnt` de la
//     bulle et le retrait de l epingle.
//
//  7) UN PLAFOND D AFFICHAGE N EST PAS UN FILTRE MORT, ET UN PLANCHER N EST
//     PAS UN COMPTE. Le Verlauf ne rend que 150 lignes a la fois ; les comptes
//     se prennent donc dans `.vlf-zahl`. Et quand la fenetre vive est PLEINE
//     (500 entrees, DECISION 42), ce compte s affiche en plancher (« 500+ »),
//     filtre ou non : AUCUN filtre (domaine, personne, periode, recherche) ne
//     fait tomber le « + », seul « 🗄 Archiv einblenden » rend le compte
//     entier (VerlaufView.jsx l.495, `voll && !mitArchiv`). La lecture deplie
//     donc l archive AVANT de mesurer, et la replie apres.
//
//  8) DEUX LECONS DU BALAYAGE DU 17.09. (B) Sous le balayage, une commande met
//     une a trois minutes a rendre la main, et un rechargement pendant ce
//     temps tue la file : on attend le TOAST de la porte (lu par element), on
//     relit sans recharger, puis `schreibungenAbwarten(page, 120)` et UN seul
//     rechargement. (C) Une section portee par un morceau charge a la demande
//     (`faul()` dans App.jsx : LnManagementView l.287, StatistikBereich l.298,
//     VerlaufView l.305) n existe pas encore juste apres la navigation : on
//     l attend jusqu a 40 s avant de conclure a son absence.
//
//  9) LE MOTIF OBLIGATOIRE DES GESTES DESTRUCTEURS. La maison ajoute un champ
//     « Grund (Pflicht) » a ses boites de confirmation : le bouton de droite
//     reste `disabled` tant que le motif est vide (Bestaetigen.jsx l.46-47,
//     `textOk`), comme il l etait deja tant que le MOT d irreversibilite n est
//     pas retape. Les deux champs portent la meme classe `.inp.frage-voll` et
//     leurs libelles passent par tt() : `frageBestaetigen` les distingue par
//     leur STRUCTURE (FRAGE_MOTIV_SEL / FRAGE_WORT_SEL, plus bas), remplit les
//     deux par le setter natif que React ecoute, et n ABANDONNE que lorsque le
//     bouton reste ferme APRES cela — en nommant alors le champ reste vide et
//     le `title` du bouton. Le motif ecrit n est pas un remplissage : il porte
//     la marque du lot, l ancre du geste et le jour JOUE, de sorte que chaque
//     geste destructeur de cette recette se reconnaisse ensuite dans le Verlauf
//     et sur les cartes — l idempotence de §2 servie par la boite elle-meme.
//
//     AUCUN des dix gestes de ce lot ne joue l un des dialogues qui gagnent ce
//     champ : `unbest-board` et `postfach` LISENT (ils ne signent ni n effacent
//     rien), `ln-anfordern` clique une commande qui agit directement
//     (LnManagementView.jsx l.772 et l.789), `schreibrechte` bascule une case et
//     un lien « Standard » (App.jsx l.12776-12784, sans `frage`), le canal n a
//     aucune boite, la Richtigstellung se saisit dans la ligne du Verlauf. Les
//     trois gestes qui POURRAIENT en rencontrer une — decider un Antrag, pousser
//     un Nachtrag, avancer une Entscheidung — la traitent : les deux premiers
//     avant leur relecture, le troisieme avant d attendre le toast de la porte.
//     Le pas du Nachtrag, lui, ANNULE la boite au lieu de la confirmer : une
//     question y serait la preuve qu un pas de DECISION a ete offert a un profil
//     qui ne decide pas, et ce fait se rapporte — il ne se valide pas.
// ============================================================
import { readFileSync } from "node:fs";
import { baustelleName, warten, schreibungenAbwarten, hatBetrag, DATENSATZ } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { paketName, refusUrteil, stummUrteil } from "./_ln-anfordern-refus.mjs";
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : LES DEUX LISTES DU VERLAUF SONT DES JOSANWAHL
// (VerlaufView.jsx l.437 `verlauf.filter-bereich`, l.449
// `verlauf.filter-zeitraum`). `setzeWert(".vlf-filter select…")` ne
// trouvait aucun element et rendait null SANS le dire : la periode restait
// celle du jour, le domaine « alle », et la lecture des traces LN attendait
// 240 s une `einheit.value` qui n existe plus. Les options ne portent plus
// leur valeur : la periode se pose par son rang (l.450 a l.454), le domaine
// par son pictogramme (DOMAENE_IC, l.68 a l.73 ; meme table que
// be/_master-gemeinsam).
const VLF_ZEITRAUM = ["tag", "woche", "monat", "jahr", "alle"];
const VLF_ZEITRAUM_ANKER = "verlauf.filter-zeitraum";
const VLF_BEREICH_ANKER = "verlauf.filter-bereich";
const VLF_DOMAENE_IC = { ln: "✅" };
const vlfJw = (page) => page.evaluate((a) => !!document.querySelector(`.jw-knopf[data-anker="${a}"]`), VLF_ZEITRAUM_ANKER).catch(() => false);
/** Pose la periode du Verlauf ; rend le libelle pose (pour la relecture). */
async function vlfZeitraum(page, wert) {
  if (!(await vlfJw(page))) { const r = await setzeWert(page, ".vlf-filter select.vlf-einheit", wert); return { ok: !!r, text: null, nativ: true }; }
  const i = VLF_ZEITRAUM.indexOf(wert);
  if (i < 0) return { ok: false, grund: `periode « ${wert} » hors de VLF_ZEITRAUM` };
  const r = await waehlen(page, null, VLF_ZEITRAUM_ANKER, i, { marke: "tl3-vlf-zeitraum" });
  return { ok: !!r.ok, text: r.text || null, grund: r.grund || null };
}
/** Les libelles des domaines offerts (sans « alle Bereiche », rang 0). */
async function vlfBereiche(page) {
  if (!(await vlfJw(page))) {
    return page.evaluate(() => [...document.querySelectorAll(".vlf-filter select.inp:not(.vlf-einheit) option")].map((x) => x.value).filter(Boolean));
  }
  const r = await wahlOptionenLesen(page, VLF_BEREICH_ANKER);
  return r.ok ? (r.optionen || []).slice(1).map((x) => String(x.text || "").replace(/\s+/g, " ").trim()) : [];
}
/** Pose le domaine : `wahl` est un libelle lu par vlfBereiche, « » pour
 *  « alle Bereiche », ou un code natif. */
async function vlfBereichSetzen(page, wahl) {
  if (!(await vlfJw(page))) return setzeWert(page, ".vlf-filter select.inp:not(.vlf-einheit)", wahl);
  if (!wahl) return waehlen(page, null, VLF_BEREICH_ANKER, 0, { marke: "tl3-vlf-bereich" });
  const alle = await vlfBereiche(page);
  const i = alle.indexOf(wahl);
  if (i < 0) return { ok: false, grund: `le domaine « ${wahl} » n est pas offert` };
  return waehlen(page, null, VLF_BEREICH_ANKER, i + 1, { marke: "tl3-vlf-bereich" });
}

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT (locaux expres : un lot ne modifie aucun fichier
//  partage, et n en depend que pour ce qui existe deja).
// ------------------------------------------------------------

/** Le marqueur que ce lot laisse dans les textes libres. Il est STABLE : un
 *  rejeu retrouve sa propre trace au lieu d en poser une seconde. */
const MARKE = "VT2609-BE-TL3";

/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai, ou jusqu au
 *  cap. Une navigation en cours tue un evaluate (« Execution context was
 *  destroyed ») : ce n est pas un resultat, c est une page qui bouge, on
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

/** Ce que les toasts de la maison disent en ce moment (App.jsx, `.toasts`).
 *  Un refus de porte (mois clos, droit retire, collision d ecriture) passe par
 *  la, et par rien d autre. On le MESURE ; il ne tranche jamais seul. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts [data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

/** Le message de collision de la maison (REZEPTE §6) : ce n est pas un defaut
 *  de l app, c est une autre plume sur la meme clef. Il se reconnait sans
 *  dependre d une langue : il cite toujours le mot « Version ». */
const KOLLISION = /zwischenzeitlich ge[aä]ndert|neue Version|nouvelle version/i;

/** Attend qu un toast PARAISSE (lu par element, jamais par son texte), et rend
 *  la liste telle quelle. (B) Sous le balayage, la porte met une a trois
 *  minutes a repondre : le cap est large, et c est le toast qui dit que la
 *  commande a rendu la main. On ne recharge JAMAIS avant lui. */
async function toastAbwarten(page, sekunden = 200) {
  const t = await abwarten(page, () => {
    const l = [...document.querySelectorAll(".toasts [data-testid=toast]")]
      .map((x) => ({ typ: x.getAttribute("data-typ") || "", text: (x.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) }));
    return l.length ? l : null;
  }, null, sekunden);
  return t || [];
}

/** UN rechargement, apres que les ecritures en vol sont retombees a zero
 *  (`schreibungenAbwarten`, 120 s), puis jusqu a 60 s pour que l app se pose
 *  (la barre laterale `.side-nav`, App.jsx l.3079). C est lui qui separe
 *  « React affiche » de « le serveur a garde » (REZEPTE §7.16). */
async function neuLaden(page, sekunden = 60) {
  const schreibungen = await schreibungenAbwarten(page, 120);
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture dira */ }
  const nav = await abwarten(page, () => (document.querySelector(".side-nav") ? { da: true } : null), null, sekunden);
  return { ok: !!nav, schreibungen };
}

/** Relit `lese()` jusqu a ce que `pred` soit vrai, ou jusqu au cap. Rend le
 *  dernier releve dans tous les cas : un rapport doit dire ce qui a ete lu,
 *  pas seulement que rien n a ete lu. */
async function bisWahr(lese, pred, sekunden) {
  const fin = Date.now() + sekunden * 1000;
  let w = null;
  for (;;) {
    try { w = await lese(); } catch { w = null; }
    if (w && pred(w)) return { ok: true, wert: w };
    if (Date.now() > fin) return { ok: false, wert: w };
    await warten(500);
  }
}

/** Atteindre un ecran du menu lateral. `naviZu` conclut sur l EGALITE du
 *  libelle actif, qui est TRADUIT ; quand il refuse, on relit `data-view`, le
 *  seul nom unique du menu (App.jsx l.3072). Un rouge d instrument ne doit pas
 *  se lire comme un ecran absent. */
async function zumBereich(page, o, gruppe, eintrag, vue) {
  const r = await naviZu(page, o, gruppe, eintrag, { vue });
  if (r.ok) return { ok: true, wie: "libelle actif", aktiv: r.aktiv };
  const parVue = await abwarten(page, (v) => {
    const b = document.querySelector(".side-grp-items button.on");
    return b && b.getAttribute("data-view") === v ? { view: v } : null;
  }, vue, 10);
  if (parVue) return { ok: true, wie: "data-view", aktiv: r.aktiv, hinweis: r.grund || "" };
  return { ok: false, grund: r.grund || `entree « ${eintrag} » (vue ${vue}) non atteinte`, aktiv: r.aktiv };
}

/** Les `data-view` que la barre laterale offre REELLEMENT a ce compte. C est
 *  la preuve d un ecran absent, et elle ne depend d aucune langue. */
const menueViews = (page) => page.evaluate(() => {
  const grp = [...document.querySelectorAll(".side-grp:not(.mvs-grp)")];
  // Deplier tous les groupes : un seul est ouvert a la fois, et un bouton non
  // rendu n a pas de `data-view` a lire.
  for (const g of grp) {
    const h = g.querySelector(".side-grp-h");
    const items = g.querySelector(".side-grp-items button");
    if (h && (!items || items.getClientRects().length === 0)) h.click();
  }
  return [...document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-items button")]
    .map((b) => b.getAttribute("data-view")).filter(Boolean);
});

/** Pose une valeur dans un champ vise par un SELECTEUR CSS (jamais par son
 *  libelle) et declenche les evenements que React ecoute. Rend le rectangle du
 *  champ : un champ hors ecran se remplit sans que personne ne le voie. */
const setzeWert = (page, selektor, wert, nth = 0) => page.evaluate(({ s, w, n }) => {
  const els = [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length > 0);
  const el = els[n];
  if (!el) return null;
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
  el.focus();
  setter.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  const r = el.getBoundingClientRect();
  return { gesetzt: el.value, sichtbar: r.width > 0 && r.height > 0 && r.top < innerHeight && r.bottom > 0 };
}, { s: selektor, w: wert, n: nth });

/** Les options d un `select` vise par selecteur : value ET texte. On choisit
 *  par la VALUE quand elle porte une clef du monde (une Baustelle, un domaine
 *  du Verlauf) ; le texte n est la que pour le rapport. */
const optionen = (page, selektor, nth = 0) => page.evaluate(({ s, n }) => {
  const el = [...document.querySelectorAll(s)].filter((x) => x.getClientRects().length > 0)[n];
  if (!el) return null;
  return [...el.options].map((o) => ({ value: o.value, text: (o.text || "").replace(/\s+/g, " ").trim() }));
}, { s: selektor, n: nth });

/** Clic sur une FEUILLE visee par selecteur CSS, avec un predicat de texte
 *  facultatif. Rend ce qui a ete clique ET ou le clic est tombe : un element
 *  hors ecran reste « clique » sans effet (7e forme du faux vert). */
const klickSel = (page, selektor, { enthaelt = null, nth = 0 } = {}) => page.evaluate(({ s, t, n }) => {
  const norm = (x) => String(x || "").replace(/\s+/g, " ").trim();
  let els = [...document.querySelectorAll(s)].filter((e) => {
    if (e.disabled || e.getAttribute("aria-disabled") === "true") return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  if (t) els = els.filter((e) => norm(e.innerText || e.textContent).includes(t));
  // Ne garder que les feuilles : un emballage au meme texte recevrait le clic
  // et React n appellerait jamais le gestionnaire de l enfant.
  const feuilles = els.filter((e) => !els.some((x) => x !== e && e.contains(x)));
  const el = (feuilles.length ? feuilles : els)[n];
  if (!el) return { ok: false, kandidaten: els.length };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  const r = el.getBoundingClientRect();
  const imBild = r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0;
  el.click();
  return { ok: true, text: norm(el.innerText).slice(0, 120), im_bild: imBild, kandidaten: els.length };
}, { s: selektor, t: enthaelt, n: nth });

/** ============================================================
 *  LES DEUX CHAMPS DE LA BOITE, VISES PAR LEUR STRUCTURE.
 *
 *  Le motif (`eingabe`) et le mot d irreversibilite (`wort`) portent LA MEME
 *  CLASSE `.inp.frage-voll` (Bestaetigen.jsx l.104-124) et leurs libelles
 *  passent tous les deux par tt() : aucun mot ne peut les distinguer, la
 *  maison parle six langues. Ce qui les separe ne depend d aucune langue :
 *    . le MOTIF est un `textarea.frage-voll` (quand eingabe.mehrzeilig) ou un
 *      `input.frage-voll` SANS `autocapitalize="characters"` ;
 *    . le MOT est TOUJOURS un `input.frage-voll` AVEC
 *      `autocapitalize="characters"`, et son `placeholder` EST le mot a taper
 *      (l.124) — le retaper est le geste que la boite demande, pas un
 *      contournement.
 *  Dans le DOM le bloc du motif vient toujours AVANT celui du mot.
 *  ============================================================ */
const FRAGE_MOTIV_SEL = "textarea.frage-voll, input.frage-voll:not([autocapitalize=\"characters\"])";
const FRAGE_WORT_SEL = "input.frage-voll[autocapitalize=\"characters\"]";

/** LA BOITE DE LA MAISON (components/Bestaetigen.jsx). Un geste arrete sur une
 *  question ne rend ni erreur ni compte (10e forme du faux vert) : on relit ce
 *  que la boite DIT, on remplit TOUT ce qu elle exige — le MOTIF quand elle en
 *  demande un, le MOT quand elle en garde un, les DEUX quand elle porte les
 *  deux blocs — et on confirme par la CLASSE du bouton de droite, jamais par
 *  son libelle.
 *
 *  POURQUOI LE SETTER NATIF. Ces champs sont CONTROLES par React : poser
 *  `.value` ne change que le DOM, l etat du composant ne bouge pas et
 *  `frei` reste faux. On passe donc par le setter du prototype puis un
 *  evenement `input` qui bouillonne — le geste du depot (`feldSetzen`,
 *  scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs l.177-199).
 *
 *  CE QU ON ECRIT DANS LE MOTIF EST UNE TRACE, PAS UN REMPLISSAGE. La marque
 *  du lot, l ancre du geste et le JOUR JOUE (l horloge de test, lue DANS la
 *  page, jamais celle de la machine qui pilote). Le champ obligatoire devient
 *  la signature du lot dans le Verlauf et sur les cartes : au tour suivant,
 *  la recette retrouve SON propre geste au lieu d en poser un second.
 *
 *  ON NE CONTOURNE JAMAIS LE CHAMP. Si le bouton reste ferme APRES qu on a
 *  rempli tout ce que la boite demande, c est un FAIT : on rend `valide:false`
 *  en nommant les champs restes vides (`offene_felder`) et le `title` du
 *  bouton ferme. On ne clique pas un bouton `disabled`, et on n appelle pas la
 *  porte du magasin par-dessus l ecran. */
async function frageBestaetigen(page, grund = null, sekunden = 8) {
  const sel = { motiv: FRAGE_MOTIV_SEL, wort: FRAGE_WORT_SEL };
  const offen = await abwarten(page, (s) => {
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return null;
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const motiv = b.querySelector(s.motiv);
    const wort = b.querySelector(s.wort);
    const ok = b.querySelector(".m-actions button.btn-prim");
    return {
      titel: n((b.querySelector(".modal-h") || {}).innerText).slice(0, 160),
      text: n((b.querySelector(".frage-t") || {}).innerText).slice(0, 200),
      detail: n((b.querySelector(".hint.frage-det") || {}).innerText).slice(0, 200),
      // Les champs se nomment par leur NATURE et par leur attribut, jamais par
      // leur libelle : « eingabe » reste vrai pour la compatibilite du rapport.
      motiv_feld: motiv ? { tag: motiv.tagName.toLowerCase(), label: motiv.getAttribute("aria-label") || "" } : null,
      wort_feld: wort ? { wort: wort.getAttribute("placeholder") || "", label: wort.getAttribute("aria-label") || "" } : null,
      eingabe: !!motiv,
      ok_zu_vorher: !!(ok && ok.disabled),
      ok_titel_vorher: (ok && ok.getAttribute("title")) || null,
    };
  }, sel, sekunden);
  if (!offen) return { boite: null, valide: false, offene_felder: [], grund: "aucune boite frage() ne s est ouverte" };

  const marke = String(grund || "").includes(MARKE) ? String(grund) : `${MARKE} · ${grund || "Bildschirmprobe"}`;
  let gefuellt = null;
  if (offen.motiv_feld || offen.wort_feld) {
    gefuellt = await page.evaluate(({ s, g }) => {
      const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
      if (!b) return null;
      const pose = (el, v) => {
        if (!el) return null;
        const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        el.scrollIntoView({ block: "center", behavior: "instant" });
        el.focus();
        setter.call(el, String(v));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
        return el.value;
      };
      const motiv = b.querySelector(s.motiv);
      const wort = b.querySelector(s.wort);
      // Le jour JOUE, pris dans la page : c est l horloge de la campagne
      // (07.10.2026), pas celle de la machine qui pilote le navigateur.
      const tag = new Date().toISOString().slice(0, 10);
      return {
        tag,
        motiv: pose(motiv, `${g} · ${tag}`),
        wort: wort ? pose(wort, wort.getAttribute("placeholder") || "") : null,
      };
    }, { s: sel, g: marke });
    await warten(400);
  }

  const valide = await page.evaluate((s) => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    const bt = b && b.querySelector(".m-actions button.btn-prim");
    if (!bt) return { ok: false, offene_felder: [], grund: "aucun bouton .btn-prim dans la boite" };
    const motiv = b.querySelector(s.motiv);
    const wort = b.querySelector(s.wort);
    const leer = (el) => !!el && !String(el.value || "").trim();
    if (bt.disabled) {
      const offeneFelder = [];
      if (leer(motiv)) offeneFelder.push(`champ du motif (${motiv.tagName.toLowerCase()}.frage-voll, « ${motiv.getAttribute("aria-label") || "sans aria-label"} »)`);
      if (leer(wort)) offeneFelder.push(`champ du mot (input.frage-voll[autocapitalize=characters], mot attendu « ${wort.getAttribute("placeholder") || "?"} »)`);
      return { ok: false, offene_felder: offeneFelder,
        grund: `le bouton de validation (.m-actions button.btn-prim) reste FERME apres remplissage, title « ${bt.getAttribute("title") || "sans titre"} »${offeneFelder.length
          ? ` ; reste vide : ${offeneFelder.join(" et ")}`
          : " ; tous les champs que la boite rend sont pourtant remplis"}` };
    }
    bt.scrollIntoView({ block: "center", behavior: "instant" });
    const r = bt.getBoundingClientRect();
    bt.click();
    return { ok: true, offene_felder: [], knopf: n(bt.innerText).slice(0, 60),
      im_bild: r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0 };
  }, sel);
  await warten(900);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { boite: offen, gefuellt, motiv_text: marke,
    valide: !!valide.ok, klick: valide.ok ? valide : null,
    offene_felder: valide.offene_felder || [],
    grund: valide.ok ? "" : valide.grund, boite_reste: reste };
}

/** UN ONGLET SE CHOISIT PAR SON EFFET, JAMAIS PAR SON NOM. On clique les
 *  boutons d un groupe de segments l un apres l autre jusqu a ce que `probe`
 *  (un selecteur CSS de la zone attendue) soit monte. Rend l index retenu. */
async function segmentOeffnen(page, segSelektor, probeSelektor, { sekunden = 6, ladeSekunden = 40 } = {}) {
  // (C) La barre d onglets vit dans un morceau charge a la demande
  // (LnManagementView est un `faul()`, App.jsx l.287) : juste apres la
  // navigation, elle n existe pas ENCORE. Compter zero bouton a cet instant et
  // rendre BLOCKED, c etait prendre un chargement pour une absence (second
  // tour du 17.09, « ln-anfordern »). On attend le premier bouton jusqu a
  // `ladeSekunden` ; l absence ne se conclut qu apres.
  const bereit = await abwarten(page, (s) => {
    const k = document.querySelectorAll(s).length;
    return k ? { n: k } : null;
  }, segSelektor, ladeSekunden);
  const n = bereit ? bereit.n : 0;
  if (!n) return { ok: false, grund: `aucun bouton de segment « ${segSelektor} » sur cet ecran en ${ladeSekunden} s` };
  for (let i = 0; i < n; i++) {
    const deja = await page.evaluate((p) => !!document.querySelector(p), probeSelektor);
    if (deja) return { ok: true, index: i === 0 ? "deja ouvert" : i };
    await page.evaluate(({ s, i2 }) => {
      const b = [...document.querySelectorAll(s)][i2];
      if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    }, { s: segSelektor, i2: i });
    const la = await abwarten(page, (p) => (document.querySelector(p) ? { da: true } : null), probeSelektor, sekunden);
    if (la) return { ok: true, index: i };
  }
  return { ok: false, grund: `aucun des ${n} segments ne monte « ${probeSelektor} »` };
}

/** ============================================================
 *  LE JOURNAL UNIVERSEL, EN LECTURE, POUR PROUVER UN GESTE POSE AILLEURS.
 *
 *  Le Teamleiter est l un des trois profils qui lisent le Verlauf global. La
 *  plupart des portes de ce lot y ecrivent (`ln`, `antraege`, `projekte`,
 *  `stammdaten`) : quand l ecran d origine ne peut pas rendre la preuve (une
 *  relance ne change aucun libelle), c est le journal qui la porte.
 *
 *  Le filtre de domaine se pose par la VALUE de l option, qui est la clef
 *  brute (`<option value={d}>`), jamais par son texte, qui est traduit.
 *  ============================================================ */
async function verlaufLesen(page, o, { domaene = "", suche = "", sekunden = 20 } = {}) {
  const wo = await zumBereich(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)", "verlauf");
  if (!wo.ok) return { ok: false, grund: wo.grund };
  const da = await abwarten(page, () => (document.querySelector(".vlf .vlf-filter") ? { da: true } : null), null, 20);
  if (!da) return { ok: false, grund: "l ecran Verlauf est atteint mais ne rend pas sa barre de filtres (.vlf .vlf-filter) en 20 s" };
  // « alles » comme periode : un geste pose il y a une heure ne doit pas
  // tomber hors d une fenetre de jour mal placee par l horloge de test.
  // 09.10.2026 : par la liste de la maison (voir l en-tete VLF_*). Un
  // domaine sans pictogramme propre s ecrit « • <clef> » (dIc, l.75).
  await vlfZeitraum(page, "alle");
  if (domaene && (await vlfJw(page))) {
    const alle = await vlfBereiche(page);
    const ic = VLF_DOMAENE_IC[domaene];
    const pick = alle.find((t) => (ic ? t.startsWith(ic + " ") : (t === `• ${domaene}` || t.toLowerCase().endsWith(" " + domaene))));
    if (pick) await vlfBereichSetzen(page, pick);
  } else if (domaene) await setzeWert(page, ".vlf-filter select.inp:not(.vlf-einheit)", domaene);
  await setzeWert(page, ".vlf-filter input.vlf-such", suche || "");
  const gefunden = await abwarten(page, (s) => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const zeilen = [...document.querySelectorAll(".vlf-e")].slice(0, 40).map((e) => ({
      zeit: n((e.querySelector(".vlf-zeit") || {}).innerText),
      bereich: n((e.querySelector(".vlf-dom") || {}).innerText),
      aktion: n((e.querySelector(".vlf-akt") || {}).innerText),
      wer: n((e.querySelector(".vlf-e-m .kf-chip") || {}).innerText).slice(0, 80),
      bezug: n((e.querySelector(".vlf-ref") || {}).innerText).slice(0, 160),
      wandel: n((e.querySelector(".vlf-wandel") || {}).innerText).slice(0, 160),
      grund: n((e.querySelector(".vlf-grund") || {}).innerText).slice(0, 160),
    }));
    if (!zeilen.length) return null;
    if (!s) return { zeilen };
    return zeilen.some((z) => JSON.stringify(z).includes(s)) ? { zeilen } : null;
  }, suche || null, sekunden);
  const zahl = await page.evaluate(() => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    return {
      kpis: [...document.querySelectorAll(".vlf .kpi")].map((k) => `${n((k.querySelector(".kv") || {}).innerText)} ${n((k.querySelector(".kl") || {}).innerText)}`),
      gefiltert: n((document.querySelector(".vlf-zahl") || {}).innerText).slice(0, 120),
      bereiche: [...document.querySelectorAll(".vlf-filter select.inp:not(.vlf-einheit) option")].map((x) => x.value).filter(Boolean),
    };
  });
  return { ok: true, wo, zahl, zeilen: (gefunden && gefunden.zeilen) || [], treffer: !!gefunden };
}

/** La premiere Baustelle du monde que l ecran connaisse : on ne cite jamais un
 *  nom en dur, il vient de datensatz.json (`baustelleName`). */
const WELT_KEYS = (DATENSATZ.baustellen || []).map((b) => b.key);

export const GESTE = {

  // ============================================================
  //  S60 · LN-Management › SAKRA-KANAL.
  //
  //  La fiche nomme quatre faits : le canal existe et le Teamleiter en est
  //  membre (KANAL_ROLLEN), un message libre part au groupe, il peut viser UN
  //  ou PLUSIEURS destinataires par chips « @ » et se rattacher a une
  //  Baustelle, et « 📌 Anpinnen » le porte en tete du canal (darfPinnen =
  //  istKanalRolle). On les joue tous les quatre, et on retire l epingle a la
  //  fin : le canal ressort comme il est entre, la preuve reste au fil.
  // ============================================================
  "teamleiter-sakra-kanal": async (page, o) => {
    const wo = await zumBereich(page, o, "PLANUNG", "Leistungsnachweise", "ln");
    if (!wo.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: `l ecran LN-Management (vue « ln ») n est pas atteignable par le menu : ${wo.grund}` };
    }
    const seg = await segmentOeffnen(page, ".ln-mgmt .plan-toolbar .seg2 button", ".kanal .kanal-compose", { sekunden: 8 });
    if (!seg.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo, segment: seg },
        grund: `l onglet Sakra-Kanal ne monte pas : ${seg.grund} (SakraKanal.jsx rend « .kanal > .kanal-compose »)` };
    }
    // LE FIL, PAS SEULEMENT LA BARRE DE SAISIE. `.kanal-compose` monte avec le
    // composant ; les messages, eux, arrivent par une requete. Lire le fil tout
    // de suite, c etait le lire VIDE, sauter la garde d idempotence et deposer
    // un message de plus dans le canal reel des Sakras et des BÜPs a chaque
    // lauf. On attend le FAIT : une bulle, ou l etat vide que l ecran rend
    // quand il n y en a aucune (SakraKanal.jsx l.153).
    const fil = await abwarten(page, () =>
      (document.querySelector(".kanal-msgs .kanal-b") || document.querySelector(".kanal-msgs .empty") ? { da: true } : null), null, 20);
    if (!fil) {
      return { statut: "BLOCKED", lu: { navigation: wo, segment: seg },
        grund: "l onglet du canal est monte mais son fil ne rend en 20 s ni bulle (.kanal-msgs .kanal-b) ni etat vide (.kanal-msgs .empty) : impossible de savoir si le message de ce lot est deja au fil, et un envoi a l aveugle en deposerait un second" };
    }

    const avant = await page.evaluate((m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return {
        mitglieder_kopf: n((document.querySelector(".kanal-head") || {}).innerText).slice(0, 160),
        nachrichten: document.querySelectorAll(".kanal-msgs .kanal-b").length,
        gepinnt: document.querySelectorAll(".kanal-pins .kanal-pin").length,
        pinbtn_da: !!document.querySelector(".kanal-b .kanal-pinbtn"),
        meins: [...document.querySelectorAll(".kanal-msgs .kanal-b")].filter((b) => n(b.innerText).includes(m)).length,
      };
    }, MARKE);

    // Les deux selecteurs de la barre de composition : (0) les destinataires,
    // (1) la Baustelle. On lit leurs options AVANT de choisir : un canal sans
    // Sakra dans le plan n en offre aucune, et c est un fait du monde, pas un
    // defaut de l ecran.
    // 09.10.2026, audit lot 1 : les deux listes sont des JosanWahl
    // (SakraKanal.jsx l.160 et l.171) ; `optionen(".kanal-compose select")`
    // rendait null, le message partait sans destinataire ni Baustelle sans
    // que le rapport le dise. Les options se lisent dans la feuille : rang 0
    // l option vide, puis « @ <nom> » et « 🚧 <Baustelle> » (valeur = ce qui
    // suit le signe), et le choix se fait par le rang (`i`).
    const kanalJw = await page.evaluate(() => !document.querySelector(".kanal-compose select") && !!document.querySelector(".kanal-compose .jw-knopf"));
    const kanalOpt = async (index, zeichen) => {
      if (!kanalJw) return optionen(page, ".kanal-compose select.inp", index);
      const r = await wahlOptionenLesen(page, { innerhalb: ".kanal-compose", index });
      if (!r.ok) return null;
      return (r.optionen || []).map((x, i) => {
        const t = String(x.text || "").replace(/\s+/g, " ").trim();
        return { value: i === 0 ? "" : (t.startsWith(zeichen + " ") ? t.slice(zeichen.length + 1) : t), text: t, i };
      });
    };
    const kanalSetzen = async (index, opt) => (kanalJw
      ? (await waehlen(page, null, { innerhalb: ".kanal-compose", index }, opt.i, { marke: `tl3-kanal-${index}` })).ok
      : setzeWert(page, ".kanal-compose select.inp", opt.value, index));
    const empfOpt = await kanalOpt(0, "@");
    const bstOpt = await kanalOpt(1, "🚧");
    const zielEmpf = (empfOpt || []).find((x) => x.value);
    const weltName = baustelleName(WELT_KEYS[0] || "");
    const zielBst = (bstOpt || []).find((x) => x.value && weltName && x.value.includes(weltName))
      || (bstOpt || []).find((x) => x.value);

    const text = `${MARKE} · Sakra-Kanal: bitte den Leistungsnachweis dieser Baustelle hochladen.`;
    let gesendet = null;
    if (avant.meins > 0) {
      // REZEPTE §7.17 : on ne repose jamais ce qui est la. Le message du lot
      // existe deja, on le relit et on joue l epingle, qui, elle, est un
      // aller-retour propre a chaque lauf.
      gesendet = { neu: false, grund: "le message marque de ce lot est deja au fil : il est relu, pas redepose" };
    } else {
      if (zielEmpf) { await kanalSetzen(0, zielEmpf); await warten(300); }
      // La liste des destinataires se remet a « » apres un choix (elle
      // ajoute une pastille) : la Baustelle reste la 2e liste.
      if (zielBst) { await kanalSetzen(1, zielBst); await warten(300); }
      const champ = await setzeWert(page, ".kanal-compose textarea.inp", text);
      if (!champ) {
        return { statut: "BLOCKED", lu: { avant, empfOpt, bstOpt },
          grund: "la zone de saisie du canal (.kanal-compose textarea.inp) n est pas rendue ou n est pas visible" };
      }
      await warten(300);
      const clic = await klickSel(page, ".kanal-compose button.btn-mini");
      if (!clic.ok) {
        return { statut: "BLOCKED", lu: { avant, champ, empfOpt, bstOpt },
          grund: "le bouton d envoi du canal (.kanal-compose button.btn-mini) est absent ou desactive apres la saisie" };
      }
      gesendet = { neu: true, clic, empfaenger: zielEmpf || null, baustelle: zielBst || null };
    }

    // LA RELECTURE : la bulle du message, telle que le fil la rend.
    const bulle = await abwarten(page, (m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".kanal-msgs .kanal-b")].filter((x) => n(x.innerText).includes(m)).pop();
      if (!b) return null;
      return {
        von: n((b.querySelector(".kanal-b-von") || {}).innerText),
        ts: n((b.querySelector(".kanal-b-ts") || {}).innerText),
        ziele_und_baustelle: n((b.querySelector(".fns") || {}).innerText).slice(0, 200),
        text: n(b.innerText).slice(0, 300),
        klasse: String(b.className),
      };
    }, MARKE, 25);
    if (!bulle) {
      const toasts = await toastsLesen(page);
      const kollision = toasts.some((t) => KOLLISION.test(t.text));
      return { statut: kollision ? "BLOCKED" : "FAIL", lu: { avant, gesendet, toasts },
        grund: kollision
          ? "collision d ecriture sur state:sakrakanal : la reprise a renonce (REZEPTE §6), ce n est pas l application qui a tort"
          : `le message « ${MARKE} … » n est pas relu dans le fil (.kanal-msgs .kanal-b) en 25 s apres l envoi` };
    }

    // « 📌 Anpinnen » : le droit de la fiche (darfPinnen = istKanalRolle).
    const pinKlick = await page.evaluate((m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".kanal-msgs .kanal-b")].filter((x) => n(x.innerText).includes(m)).pop();
      const bt = b && b.querySelector(".kanal-pinbtn");
      if (!bt) return { ok: false, grund: "aucun bouton .kanal-pinbtn sur la bulle : darfPinnen est faux pour ce profil" };
      bt.scrollIntoView({ block: "center", behavior: "instant" });
      const r = bt.getBoundingClientRect();
      bt.click();
      return { ok: true, im_bild: r.top < innerHeight && r.bottom > 0 };
    }, MARKE);
    let epingle = { ...pinKlick };
    if (pinKlick.ok) {
      const pins = await abwarten(page, (m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const p = [...document.querySelectorAll(".kanal-pins .kanal-pin")].find((x) => n(x.innerText).includes(m));
        return p ? { text: n(p.innerText).slice(0, 220), gesamt: document.querySelectorAll(".kanal-pins .kanal-pin").length } : null;
      }, MARKE, 20);
      epingle.pins = pins;
      // LE PENDANT COTE FIL. Le Schwarzes Brett n est qu une des deux moities :
      // la bulle elle-meme prend la classe `gepinnt` (SakraKanal.jsx l.131).
      epingle.bulle_gepinnt = !!(await abwarten(page, (m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const b = [...document.querySelectorAll(".kanal-msgs .kanal-b")].filter((x) => n(x.innerText).includes(m)).pop();
        return b && /\bgepinnt\b/.test(String(b.className)) ? { klasse: String(b.className) } : null;
      }, MARKE, 15));
      // Et on la RETIRE : c est la seule chose que ce geste a le droit de
      // defaire, parce qu il vient de la poser lui-meme.
      if (pins) {
        await page.evaluate((m) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const p = [...document.querySelectorAll(".kanal-pins .kanal-pin")].find((x) => n(x.innerText).includes(m));
          const bt = p && p.querySelector("button.linkbtn");
          if (bt) bt.click();
        }, MARKE);
        epingle.wieder_entfernt = !!(await abwarten(page, (m) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const p = [...document.querySelectorAll(".kanal-pins .kanal-pin")].find((x) => n(x.innerText).includes(m));
          return p ? null : { weg: true };
        }, MARKE, 15));
      }
    }

    await schreibungenAbwarten(page, 30);
    const zieleText = String((bulle && bulle.ziele_und_baustelle) || "");
    const lu = { avant, gesendet, bulle, epingle, ziele_text: zieleText,
      empfaenger_optionen: (empfOpt || []).length, baustellen_optionen: (bstOpt || []).length };
    // (a) LE DESTINATAIRE ET LA BAUSTELLE, QUI ETAIENT COLLECTES SANS ETRE
    //     JAMAIS TESTES. `.fns` n est rendu QUE si un destinataire (« → … ») ou
    //     une Baustelle (« 🚧 … ») est attache (SakraKanal.jsx l.143-149). Sans
    //     ce test, un message parti « a tous, sans Baustelle » rendait PASS
    //     pour un fait de la fiche qui n avait pas eu lieu. On ne l exige que
    //     du message QUE CE LAUF vient d envoyer : un message relu d un lauf
    //     precedent porte ce que ce lauf-la lui avait mis.
    if (gesendet && gesendet.neu) {
      const wollte = !!(gesendet.empfaenger || gesendet.baustelle);
      if (wollte && !/→|🚧/.test(zieleText)) {
        return { statut: "FAIL", lu,
          grund: `le message a ete envoye avec un destinataire et/ou une Baustelle choisis (${(gesendet.empfaenger && gesendet.empfaenger.text) || "aucun destinataire"} · ${(gesendet.baustelle && gesendet.baustelle.value) || "aucune Baustelle"}) et sa bulle ne rend aucune ligne « → … » ni « 🚧 … » : le message est parti a tous et sans rattachement, alors que la fiche promet de viser des destinataires par chips « @ » et de le rattacher a une Baustelle` };
      }
      if (!wollte) {
        lu.warnung = "ni destinataire ni Baustelle n etaient offerts par la barre de composition : le fait « viser un ou plusieurs destinataires et rattacher une Baustelle » n a pas pu etre joue sur ce monde";
      }
    }
    if (!epingle.ok) {
      return { statut: "FAIL", lu,
        grund: "le message est au fil mais aucun bouton d epingle (.kanal-pinbtn) n est rendu : la fiche promet « 📌 Anpinnen » au Teamleiter (darfPinnen = istKanalRolle, kanal.js)" };
    }
    if (!epingle.pins) {
      return { statut: "FAIL", lu,
        grund: "l epingle a ete cliquee et aucune annonce epinglee (.kanal-pins .kanal-pin) ne porte ce message en 20 s : l annonce ne remonte pas en tete du canal" };
    }
    if (!epingle.bulle_gepinnt) {
      return { statut: "FAIL", lu,
        grund: "l annonce est bien au Schwarzes Brett mais la bulle du fil ne prend pas la classe « gepinnt » en 15 s : les deux moities de l epingle ne tiennent pas ensemble (SakraKanal.jsx l.131)" };
    }
    // (b) LE RESIDU. Retirer l epingle etait annonce en en-tete comme acquis ;
    //     l echec du retrait etait calcule et jamais lu. Une epingle laissee
    //     reste au Schwarzes Brett du canal REEL.
    if (!epingle.wieder_entfernt) {
      return { statut: "FAIL", lu,
        grund: "l epingle posee par ce lauf n a pas pu etre retiree en 15 s : elle RESTE au Schwarzes Brett du canal des Sakras et des BÜPs. Le geste a bien eu lieu, mais il laisse derriere lui une annonce epinglee qui n appartient pas au monde" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S60 · LN-Management › RECLAMER UN NACHWEIS (LN anfordern).
  //
  //  L ECRAN EST UN MORCEAU CHARGE A LA DEMANDE (lecon C). LnManagementView
  //  est un `faul()` (App.jsx l.287) : juste apres la navigation, sa barre
  //  d onglets `.ln-mgmt .plan-toolbar .seg2` n existe pas ENCORE. Le second
  //  tour du 17.09 rendait BLOCKED « aucun bouton de segment » pour un ecran
  //  qui n avait pas fini d arriver ; `segmentOeffnen` attend desormais le
  //  premier bouton jusqu a 40 s, et ne conclut a l absence qu apres.
  //
  //  LA PRECONDITION DE LA FICHE, NOMMEE. Le bouton « 📨 LN anfordern » vit
  //  dans le panneau d une Baustellenbox qui attend encore son LN
  //  (`box.needsLn`). Depuis 40508e75 (17.09, dans le build deploye c8219833),
  //  les DEUX panneaux d une telle box le portent : celui du depot, a cote de
  //  « 🗄 Aus Datencenter zuordnen » (LnManagementView.jsx l.789-792), ET
  //  celui qui attend encore le Sakra, sans depot (l.772-773). Quand aucune
  //  box de la semaine affichee n attend son LN, la recette rend BLOCKED en le
  //  disant, et le pupitre fabrique la box.
  //
  //  LE PICTOGRAMME NE SUFFIT PAS A NOMMER LA COMMANDE. Le panneau SANS depot
  //  rend, dans la meme `.rowbtns`, un bouton dont le texte commence AUSSI par
  //  « 📨 » des qu aucun Sakra n est declare (`bz.anTeam ? \`📨 Team
  //  anschreiben\` : \`⭐ Sakra anschreiben\``, l.764). Prendre la premiere
  //  « 📨 » de l ecran, c etait jouer `sakraAnschreiben` — un message a toute
  //  l equipe, sur des hommes reels — en croyant jouer `lnAnfordern`. Ce qui
  //  les distingue sans lire un mot : le bouton d ecriture porte TOUJOURS un
  //  attribut `title` (les destinataires `bEmpf`, ou le motif « niemand
  //  eingeplant », l.762), le bouton de reclamation n en porte JAMAIS (l.772,
  //  l.789). La regle est donc : `button.btn-mini` commencant par « 📨 » et
  //  SANS `title`, dans une `.ln-panel .rowbtns` ; le panneau du depot (« 🗄 »)
  //  reste prefere quand la box en a un.
  //
  //  LA PREUVE. `lnAnfordern` ne change pas la liste : il pose (ou relance)
  //  une reclamation OUVERTE. Deux relectures le disent, et la seconde tranche.
  //  (1) Le LIBELLE du bouton bascule de « LN anfordern » vers « Erneut
  //      erinnern » des qu une reclamation ouverte existe. On ne LIT pas ces
  //      mots (ils sont traduits) : on compare le texte AVANT et APRES le
  //      clic, ce qui ne depend d aucune langue. Au rejeu, il ne bascule plus :
  //      cette relecture ne peut donc jamais suffire.
  //  (2) Le JOURNAL universel porte `ln_angefordert` (« — → offen ») ou
  //      `ln_anfrage_erinnert` (« Mahnung n → Mahnung n+1 ») dans le domaine
  //      `ln`. C est la seule preuve possible d une RELANCE, dont l ecran ne
  //      montre rien de neuf — a condition de la MESURER, pas de la constater.
  //      24.09.2026 : on ne COMPTE plus les lignes (un compte sur une liste
  //      mal attendue se lisait « plafonne », tours 5 a 6c). On lit, sous un
  //      filtre ETROIT (Bereich ln, Tag, la Baustelle), les SIGNATURES des
  //      traces — l identifiant de la reclamation (« #xxxxxxxx » du Bezug) et
  //      le passage « avant → apres » (`.vlf-wandel`, valeurs BRUTES) — avant
  //      et apres le clic : une signature NEUVE est la trace de CE geste (voir
  //      `lnSpurenLesen`). Une lecture vraie avant le geste ne prouve toujours
  //      rien (9e forme du faux vert).
  //  (3) La porte parle d abord : un toast « err »/« warn » est un refus.
  //      24.09.2026, DECISION DE LE PROPRIÉTAIRE (« droit etroit ») : la porte juge le
  //      domaine `ln_anforderung` (« LN anfordern » : ln plus le Teamleiter).
  //      Un refus de droit n est donc plus une question : son motif dit si le
  //      paquet servi est anterieur au correctif (« Leistungsnachweise »,
  //      BLOCKED qui NOMME le paquet), si le monde a retire le Teamleiter au
  //      tableau des Schreibrechte (« LN anfordern », BLOCKED), ou si la garde
  //      a regresse (autre domaine, FAIL). Lecture pure dans
  //      `_ln-anfordern-refus.mjs`, jouee par le banc v10.be-tl-ln-anfordern.
  //
  //  L AIGUILLE EST NUE. Le titre de la carte vaut « 🛠 <Baustelle> »
  //  (LnManagementView.jsx l.678) ; le journal, lui, ecrit le titre SANS
  //  pictogramme (`details.baustelle`). Chercher « 🛠 … » dans le journal ne
  //  trouvait jamais rien : le pictogramme tombe avant la recherche.
  // ============================================================
  "teamleiter-ln-anfordern": async (page, o) => {
    /** Aller a l ecran LN et ouvrir l onglet qui rend les cartes de box. */
    const zumLn = async () => {
      const wo = await zumBereich(page, o, "PLANUNG", "Leistungsnachweise", "ln");
      if (!wo.ok) return { ok: false, wo, grund: `l ecran LN-Management (vue « ln ») n est pas atteignable par le menu : ${wo.grund}` };
      const seg = await segmentOeffnen(page, ".ln-mgmt .plan-toolbar .seg2 button", ".ln-mgmt .ln-card", { sekunden: 10 });
      if (!seg.ok) return { ok: false, wo, seg, grund: `aucun onglet du LN-Management ne rend de carte de Baustellenbox (.ln-card) : ${seg.grund}` };
      return { ok: true, wo, seg };
    };

    /** 24.09.2026 (tours 5 a 6c) — LES TRACES DE CETTE BOX, SOUS UN FILTRE
     *  ETROIT, LUES EN ENTIER, ET RECONNUES PAR LEURS VALEURS.
     *
     *  Ce qui rendait « plafond de 150 » : `verlaufLesen` n attendait que 8 s
     *  (25 s apres le geste) une ligne dont le texte AFFICHE contienne
     *  l aiguille, bornait sa lecture a 40 lignes, et le compte « gedeckelt »
     *  valait `nombre du filtre > lignes rendues` — vrai des que l attente
     *  echouait (tour 6c : « 2+ Einträge » et 0 ligne lue avant ; ecran encore
     *  vide apres). Le plafond reel (`limit`, VerlaufView.jsx:252) n y etait
     *  pour rien.
     *
     *  Ici : Bereich « ln », Zeitraum « Tag » (le jour de la PAGE, que la vue
     *  pose a son ouverture, VerlaufView.jsx:262-273) et recherche = la
     *  Baustelle (`verlaufSuchen` lit aussi les details, konsequenzen.js:
     *  181-199). La liste est attendue par element jusqu a ce que le compte du
     *  filtre (`.vlf-zahl`) et les lignes rendues disent la meme chose (240 s),
     *  lue EN ENTIER. Chaque trace de reclamation porte l identifiant de SA
     *  reclamation (« · #xxxxxxxx », `bezugText`, konsequenzen.js:155-165) et
     *  son passage « — → offen » ou « Mahnung n → Mahnung n+1 » : ce couple
     *  est la SIGNATURE d une trace, et deux gestes n en ecrivent jamais la
     *  meme (le compteur de relances ne fait que monter). Le geste se prouve
     *  par UNE signature neuve apres le clic — pas par un compte.
     *  `gedeckelt` ne vaut plus que pour le vrai plafond : plus de lignes
     *  filtrees que la vue n en rend. */
    const REKLAMATION = (w) => /→\s*offen\b/.test(String(w || "")) || /Mahnung\s*\d+\s*→\s*Mahnung\s*\d+/.test(String(w || ""));
    const signatur = (z) => `${(String(z.bezug || "").match(/#[0-9a-f]{8}/i) || ["#?"])[0]}|${String(z.wandel || "").replace(/\s+/g, " ").trim()}`;
    const lnSpurenLesen = async (suche) => {
      const wo = await zumBereich(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)", "verlauf");
      if (!wo.ok) return { ok: false, grund: wo.grund, zeilen: [] };
      const da = await abwarten(page, () => (document.querySelector(".vlf .vlf-filter") ? { da: true } : null), null, 240);
      if (!da) return { ok: false, grund: "l ecran Verlauf ne rend pas sa barre de filtres (.vlf .vlf-filter) en 240 s", zeilen: [] };
      const zr = await vlfZeitraum(page, "tag");
      await warten(300);
      if (await vlfJw(page)) {
        const lnText = (await vlfBereiche(page)).find((t) => t.startsWith(VLF_DOMAENE_IC.ln + " "));
        if (lnText) await vlfBereichSetzen(page, lnText);
      } else {
        await setzeWert(page, ".vlf-filter select.inp:not(.vlf-einheit)", "ln");
      }
      await warten(300);
      await setzeWert(page, ".vlf-filter input.vlf-such", suche);
      const stand = await bisWahr(() => page.evaluate(({ q, tagText, anker }) => {
        const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
        const such = document.querySelector(".vlf-filter input.vlf-such");
        // Sous la JosanWahl, la periode se relit sur le bouton : son libelle
        // doit etre celui que le choix « tag » vient de poser.
        const jwE = document.querySelector(`.jw-knopf[data-anker="${anker}"] .jw-wert`);
        const einheit = jwE ? { value: tagText && n(jwE.textContent) === n(tagText) ? "tag" : n(jwE.textContent) }
          : document.querySelector(".vlf-filter select.vlf-einheit");
        const bereich = document.querySelector(".vlf-filter select.inp:not(.vlf-einheit)");
        const zahlText = n((document.querySelector(".vlf-zahl") || {}).innerText);
        const zahl = parseInt((zahlText.match(/\d+/) || ["-1"])[0], 10);
        const zeilen = [...document.querySelectorAll(".vlf-e")].map((e) => ({
          zeit: n((e.querySelector(".vlf-zeit") || {}).innerText),
          aktion: n((e.querySelector(".vlf-akt") || {}).innerText),
          wer: n((e.querySelector(".vlf-e-m .kf-chip") || {}).innerText).slice(0, 120),
          bezug: n((e.querySelector(".vlf-ref") || {}).innerText),
          wandel: n((e.querySelector(".vlf-wandel") || {}).innerText).slice(0, 160),
          grund: n((e.querySelector(".vlf-grund") || {}).innerText).slice(0, 240),
        }));
        const leer = !!document.querySelector(".vlf .empty");
        const gefiltert = !!such && such.value === q && !!einheit && einheit.value === "tag";
        const stabil = gefiltert && zahl >= 0 && ((zahl === 0 && leer) || (zeilen.length > 0 && zeilen.length === Math.min(zahl, 150)));
        return { zahlText, zahl, zeilen, leer, stabil, bereich: bereich ? bereich.value : null };
      }, { q: suche, tagText: zr.text, anker: VLF_ZEITRAUM_ANKER }), (s) => s.stabil, 240);
      const s = stand.wert || { zeilen: [], zahl: -1, zahlText: "" };
      if (!stand.ok) return { ok: false, grund: `la liste filtree du Verlauf ne se stabilise pas en 240 s (compte « ${s.zahlText || "illisible"} », ${s.zeilen.length} ligne(s) rendue(s))`, zeilen: s.zeilen };
      return { ok: true, zahl: s.zahl, zahlText: s.zahlText, bereich: s.bereich, zeilen: s.zeilen, gedeckelt: s.zahl > s.zeilen.length };
    };
    /** Les signatures des traces de reclamation de la liste lue. */
    const lnSpuren = async (nadel) => {
      const j = await lnSpurenLesen(nadel);
      if (!j.ok) return { ok: false, grund: j.grund, signaturen: [], treffer: [] };
      const treffer = j.zeilen.filter((z) => REKLAMATION(z.wandel));
      return { ok: true, zahl: j.zahl, zahlText: j.zahlText, bereich: j.bereich, gedeckelt: j.gedeckelt,
        signaturen: treffer.map(signatur), treffer };
    };

    /** 24.09.2026 — LE PAQUET, NOMME. Un refus qui nomme encore
     *  « Leistungsnachweise » vient d un paquet anterieur au domaine
     *  `ln_anforderung` : le verdict dit lequel. Trois lectures, aucune ne
     *  touche l ecran : le `script[src*="/assets/index-"]` que la page
     *  EXECUTE, l index.html que le monde SERT a cet instant (sans cache), et
     *  le paquet que la campagne ATTEND (docs/AUTOPILOT/VT2609/BE-BUILD.txt). */
    const paketLesen = async () => {
      const aufSeite = await page.evaluate(async () => {
        const srcs = [...document.querySelectorAll("script[src]")].map((x) => x.getAttribute("src") || "");
        let html = "";
        try { const r = await fetch("/index.html", { cache: "no-store" }); html = r.ok ? await r.text() : ""; } catch { html = ""; }
        return { srcs, html: html.slice(0, 20000) };
      }).catch(() => ({ srcs: [], html: "" }));
      let erwartet = null;
      try { erwartet = paketName("/assets/" + readFileSync(new URL("../../../../../docs/AUTOPILOT/VT2609/BE-BUILD.txt", import.meta.url), "utf8").trim()); }
      catch { erwartet = null; }
      return { seite: aufSeite.srcs.map(paketName).find(Boolean) || null, gedient: paketName(aufSeite.html), erwartet };
    };

    /** LA BOX ET SON BOUTON DE RECLAMATION, par une regle qui ne lit aucun
     *  mot : `button.btn-mini` commencant par « 📨 » et SANS attribut `title`
     *  (voir l en-tete). Le panneau du depot (« 🗄 ») est prefere quand il
     *  existe. `klicken` pose le clic DANS LE MEME RELEVE que la recherche :
     *  la liste ne peut pas se reordonner entre la lecture et le geste. Rend
     *  aussi ou le clic est tombe : hors ecran, il reste « clique » sans effet
     *  (7e forme du faux vert). */
    const boxFinden = (titel = null, klicken = false) => page.evaluate(({ t, k }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const nackt = (s) => n(s).replace(/^[^\p{L}\p{N}]+/u, "");
      const reklamation = (rb) => [...rb.querySelectorAll("button.btn-mini")]
        .find((b) => n(b.innerText).startsWith("📨") && !b.hasAttribute("title"));
      const mitDepot = (rb) => [...rb.querySelectorAll("button.btn-mini")].some((b) => n(b.innerText).startsWith("🗄"));
      const cartes = [...document.querySelectorAll(".ln-mgmt .ln-card")];
      for (let i = 0; i < cartes.length; i++) {
        const roh = n((cartes[i].querySelector(".ln-card-t") || {}).innerText);
        if (t && !nackt(roh).startsWith(t)) continue;
        const rangees = [...cartes[i].querySelectorAll(".ln-panel .rowbtns")].filter((r) => !!reklamation(r));
        if (!rangees.length) continue;
        const rb = rangees.find(mitDepot) || rangees[0];
        const bt = reklamation(rb);
        const out = { idx: i, roh_titel: roh.slice(0, 160), titel: nackt(roh).slice(0, 160),
          knopf: n(bt.innerText), panel_mit_depot: mitDepot(rb), im_bild: null };
        if (k) {
          bt.scrollIntoView({ block: "center", behavior: "instant" });
          const r = bt.getBoundingClientRect();
          out.im_bild = r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0;
          bt.click();
        }
        return out;
      }
      return null;
    }, { t: titel, k: klicken });
    /** Relit `boxFinden` jusqu au cap : une page qui bouge n est pas un resultat. */
    const boxAbwarten = (titel, sekunden) => bisWahr(() => boxFinden(titel, false), (b) => !!b, sekunden);

    const hin = await zumLn();
    if (!hin.ok) return { statut: "BLOCKED", lu: { navigation: hin.wo, segment: hin.seg || null }, grund: hin.grund };

    // 24.09.2026 — LA BOX DU MOYEU, PAR SON TITRE, ET AUCUNE AUTRE. La recette
    // prenait la premiere box de l ecran qui offrait le bouton : une box de la
    // campagne aurait recu une reclamation (cloche `ln_angefordert` chez ses
    // hommes, « kritisch » des la premiere relance), que ce profil ne peut
    // pas reprendre DANS CE TOUR — une reclamation ne se ferme qu a l ARRIVEE
    // d un LN sur sa box (`lnAnfrageRepository.erledigen`, meme domaine etroit
    // `ln_anforderung` depuis le 24.09 : ce profil la fermerait, mais seulement
    // en DEPOSANT un Nachweis, ce que ce lot ne fait pas). La cible est l Anforderungskasten
    // que le lot einsatzleiter-2 pose le vendredi, sans m01, et que les lots
    // lnb ne servent jamais (contrat du 24.09). Attente par element, 240 s.
    const ANF_TITEL = "BE-EL2 Anforderungskasten";
    const box = (await boxAbwarten(ANF_TITEL, 240)).wert;
    if (!box) {
      const lage = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const knoepfe = [...document.querySelectorAll(".ln-mgmt .ln-panel .rowbtns button.btn-mini")];
        return {
          karten: document.querySelectorAll(".ln-mgmt .ln-card").length,
          panels: document.querySelectorAll(".ln-mgmt .ln-panel").length,
          mit_datencenter: knoepfe.filter((b) => n(b.innerText).startsWith("🗄")).length,
          // Les « 📨 » AVEC title sont des « Team anschreiben » : un autre geste.
          umschlag_mit_title: knoepfe.filter((b) => n(b.innerText).startsWith("📨") && b.hasAttribute("title")).length,
          umschlag_ohne_title: knoepfe.filter((b) => n(b.innerText).startsWith("📨") && !b.hasAttribute("title")).length,
          erster_panel_text: n((document.querySelector(".ln-mgmt .ln-panel") || {}).innerText).slice(0, 220),
        };
      });
      return { statut: "BLOCKED", lu: { navigation: hin.wo, segment: hin.seg, lage },
        grund: "aucune box « BE-EL2 Anforderungskasten » (moyeu du lot einsatzleiter-2, vendredi, sans m01, jamais servie par les lots lnb) ne porte de bouton de reclamation en 240 s — precondition : la mesure « be_el2_hub » du lot einsatzleiter-2. Detail du bouton cherche : (un `button.btn-mini` commencant par « 📨 » et SANS attribut title, dans une `.ln-panel .rowbtns`). Ce bouton n existe que sur une box `needsLn`, avec ou sans depot (LnManagementView.jsx l.772 et l.789) ; « 📨 Team anschreiben », qui commence par le meme pictogramme, porte toujours un `title` et est un AUTRE geste. Precondition a fabriquer : une box de la semaine affichee qui attend encore son LN" };
    }

    const nadel = (box.titel || "").split("·")[0].trim();
    if (!nadel) {
      return { statut: "BLOCKED", lu: { box },
        grund: "la carte de la box ne rend aucun titre lisible (.ln-card-t vide une fois le pictogramme retire) : sans nom de Baustelle, aucune trace du journal ne peut etre rattachee a ce geste" };
    }

    // (1) LES SIGNATURES D AVANT. Sans elles, une trace ecrite par un tour
    //     precedent (ou par le lot lnb sur la meme box) declarerait le geste
    //     pose. On ne clique pas si on ne peut pas prouver ensuite.
    const vorher = await lnSpuren(nadel);
    if (!vorher.ok) {
      return { statut: "BLOCKED", lu: { box, nadel, journal_vorher: vorher },
        grund: `le Verlauf n a pas pu etre lu AVANT le geste (${vorher.grund}) : sans les traces d avant, la reclamation ne se prouverait pas — rien n a ete clique` };
    }
    if (vorher.gedeckelt) {
      return { statut: "BLOCKED", lu: { box, nadel, journal_vorher: { zahl: vorher.zahl, zahlText: vorher.zahlText } },
        grund: `meme filtre etroit (Bereich ln, Tag, « ${nadel} »), le Verlauf rend plus de lignes (${vorher.zahl}) que la vue n en affiche (plafond de 150, VerlaufView.jsx:252) : rien n a ete clique` };
    }

    // Retour a l ecran LN : la lecture du journal a change de vue.
    const zurueck = await zumLn();
    if (!zurueck.ok) {
      return { statut: "BLOCKED", lu: { box, journal_vorher: vorher, navigation: zurueck.wo },
        grund: `apres la lecture du journal, l ecran LN-Management n est plus atteignable : ${zurueck.grund}` };
    }

    // LE CLIC, par la meme regle et dans le meme releve que la recherche.
    let clic = null;
    try { clic = await boxFinden(nadel, true); } catch { clic = null; }
    if (!clic) {
      return { statut: "FAIL", lu: { box, journal_vorher: vorher },
        grund: `la box « ${nadel} » portait son bouton de reclamation au releve et ne le porte plus au clic : la liste s est reordonnee ou le panneau a change entre les deux` };
    }

    // UNE QUESTION AVANT LA PORTE. `lnAnfordern` agit aujourd hui d un seul
    // clic (LnManagementView.jsx l.772 et l.789 : `onClick={() =>
    // mgmt.lnAnfordern(box)}`, aucun `frage`). Si la maison en garde un jour
    // ce geste par une boite, la recette la REMPLIT — motif marque de ce lot —
    // au lieu de rester plantee 200 s a attendre un toast derriere une
    // question ouverte, puis de rendre un rouge qui accuserait la porte.
    const boite = await frageBestaetigen(page, `${MARKE} · LN anfordern · ${nadel}`, 3);
    if (boite.boite && !boite.valide) {
      return { statut: (boite.offene_felder || []).length ? "BLOCKED" : "FAIL",
        lu: { box, nadel, journal_vorher: vorher, klick: clic, boite },
        grund: `la reclamation a ouvert la boite « ${boite.boite.titel} » et elle n a pas pu etre validee : ${boite.grund}` };
    }

    // (B) La porte peut mettre une a trois minutes sous le balayage : on
    // attend son toast par element avant de relire, et on ne recharge pas.
    const toasts = await toastAbwarten(page, 200);
    // LA REPONSE DE LA PORTE D ABORD (24.09.2026). Un toast « err »/« warn »
    // est un refus : « Kein Team auf dieser Baustelle » (hooks.js
    // `lnAnfordern`), ou le motif de la garde. Depuis la decision de le propriétaire
    // du meme jour (« droit etroit »), la porte juge `ln_anforderung` (« LN
    // anfordern » : master, chefin, lnb, teamleiter) : un refus qui nomme
    // encore « Leistungsnachweise » vient d un paquet anterieur au correctif,
    // et le verdict NOMME ce paquet (`refusUrteil`, _ln-anfordern-refus.mjs).
    const refus = toasts.find((t) => t.typ === "err" || t.typ === "warn") || null;
    const paket = refus ? await paketLesen() : null;
    const nachKnopf = refus ? null : (await boxAbwarten(nadel, 240)).wert;
    await schreibungenAbwarten(page, 240);

    // (2) LES SIGNATURES D APRES, sous le meme filtre etroit.
    const nachher = refus ? { ok: false, grund: "non lu : la porte a refuse", signaturen: [], treffer: [] } : await lnSpuren(nadel);
    const vorSet = new Set(vorher.signaturen);
    const neue = (nachher.treffer || []).filter((z) => !vorSet.has(signatur(z)));

    const lu = {
      box, nadel, boite: boite.boite ? boite : "aucune boite (le clic agit directement)",
      klick: { im_bild: clic.im_bild, panel_mit_depot: clic.panel_mit_depot },
      knopf_vorher: clic.knopf, knopf_nachher: nachKnopf && nachKnopf.knopf,
      knopf_gewechselt: !!(nachKnopf && nachKnopf.knopf !== clic.knopf),
      toasts,
      journal_filtre: { bereich: vorher.bereich, zeitraum: "Tag (jour de la page)", suche: nadel },
      journal_vorher: { zahl: vorher.zahl, zahlText: vorher.zahlText, signaturen: vorher.signaturen.slice(0, 12) },
      journal_nachher: { ok: nachher.ok, zahl: nachher.zahl, zahlText: nachher.zahlText, gedeckelt: nachher.gedeckelt, signaturen: (nachher.signaturen || []).slice(0, 12) },
      eigene_spur: neue.length ? neue[0] : null,
    };
    if (refus) {
      lu.rueckweg = "rien n a ete ecrit : la porte a refuse";
      lu.paket = paket;
      const u = refusUrteil({ text: refus.text, paket });
      lu.refus_art = u.art;
      return { statut: u.statut, lu, grund: u.grund };
    }
    if (!nachKnopf) {
      return { statut: "FAIL", lu, grund: "apres le clic, la box ne rend plus son bouton de reclamation (« 📨 » sans title) en 240 s : le panneau a disparu au lieu de rendre « Erneut erinnern »" };
    }
    // LE RETRAIT N EST PAS DANS CE TOUR, ET ON LE DIT (24.09.2026). Une
    // reclamation ne se ferme qu a l ARRIVEE d un LN sur sa box, par
    // `lnAnfrageRepository.erledigen`, que les deux gestes de depot du
    // LN-Management appellent APRES avoir ecrit le LN (hooks.js,
    // `lnSelbstHochladen`, `lnAusDatencenter`). Depuis la decision du 24.09,
    // cette cloture partage le domaine etroit de la reclamation
    // (`ln_anforderung`) : ce profil POURRAIT la fermer, mais seulement en
    // deposant un Nachweis — ce lot n en depose aucun. La cascade du Kasten,
    // elle, ne purge pas `state:lnanfragen`. Le residu est donc nomme : une
    // reclamation ouverte sur l Anforderungskasten du moyeu, et ses cloches
    // chez l homme qui y est pose.
    lu.rueckweg = "reclamation ouverte sur « BE-EL2 Anforderungskasten » : elle ne se ferme qu a l ARRIVEE d un LN sur sa box, par la cloture `erledigen` (meme domaine etroit `ln_anforderung` depuis le 24.09 — ce profil la fermerait en deposant un Nachweis, ce que ce lot ne fait pas) ; la cascade du Kasten ne la retire pas non plus";
    // LE PASS : UNE trace de reclamation dont la signature (#reclamation,
    // passage) n existait pas avant le clic — ecrite par CE geste.
    if (neue.length) return { statut: "PASS", lu };
    if (toasts.some((t) => KOLLISION.test(t.text))) {
      return { statut: "BLOCKED", lu, grund: "collision d ecriture sur la liste des reclamations : la reprise a renonce (REZEPTE §6)" };
    }
    if (!nachher.ok) {
      return { statut: "BLOCKED", lu,
        grund: `le Verlauf n a pas pu etre relu APRES le geste (${nachher.grund}) : la trace de la reclamation ne se prouve pas, et le libelle du bouton ne le peut pas au rejeu` };
    }
    if (nachher.gedeckelt) {
      return { statut: "BLOCKED", lu,
        grund: `meme filtre etroit (Bereich ln, Tag, « ${nadel} »), le Verlauf rend plus de lignes (${nachher.zahl}) que la vue n en affiche (plafond de 150, VerlaufView.jsx:252) : aucune signature neuve lue, aucun verdict sur une liste tronquee` };
    }
    // NI TOAST NI TRACE : la porte a-t-elle refuse EN SILENCE ? Avant le
    // correctif de hooks.js (08eca24f, 24.09), son refus finissait dans
    // `unhandledrejection`. Il laisse pourtant sa ligne au Verlauf
    // (`zugriff_verweigert`, torwache.js → verlauf.js `zugriffVerweigert`,
    // une par jour, porte et role), qu on lit sous le meme filtre (Bereich
    // `ln` : c est le domaine qu un tel paquet juge encore). Un tel paquet
    // precede les deux correctifs du jour : le verdict le NOMME.
    if (!toasts.length) {
      const zv = await lnSpurenLesen("zugriff_verweigert");
      const stumm = zv.ok ? zv.zeilen.find((z) => /Berechtigung/.test(z.grund) && /anfordern/.test(`${z.bezug} ${z.grund}`)) : null;
      lu.stummer_refus = stumm || (zv.ok ? null : zv.grund);
      if (stumm) {
        lu.paket = await paketLesen();
        const u = stummUrteil({ zeile: stumm, paket: lu.paket });
        return { statut: u.statut, lu, grund: u.grund };
      }
    }
    return { statut: "FAIL", lu,
      grund: `le clic a ete pose et le Verlauf (Bereich ln, Tag, « ${nadel} ») ne porte AUCUNE trace « → offen » ni « Mahnung n → Mahnung n+1 » dont la signature soit neuve (${vorher.signaturen.length} avant, ${(nachher.signaturen || []).length} apres) : la reclamation n a pas ete enregistree${lu.knopf_gewechselt ? "" : ", et le libelle du bouton n a pas bascule non plus"}${toasts.length ? ` — l ecran a dit : « ${toasts.map((t) => t.text).join(" · ").slice(0, 200)} »` : ""}` };
  },

  // ============================================================
  //  S60 · ANTRÄGE › DECIDER.
  //
  //  Le droit : darfEntscheiden = ["chefin","teamleiter","master"] (App.jsx),
  //  la Krankmeldung s ouvrant en plus a l Einsatzleitung. L ecran rend une
  //  liste par etat ; une demande ENCORE OUVERTE porte `.antrag-btns button.ok`
  //  et `.no`, une demande TRANCHEE porte `.stpill` (classe `g` pour genehmigt,
  //  `r` sinon). C est la CLASSE qui dit l etat, jamais le libelle d un bouton
  //  qui PROPOSE l action (2e forme du faux vert).
  //
  //  CE QUE CETTE RECETTE FAIT, ET CE QU ELLE NE FAIT PLUS. Elle DECIDE une
  //  demande trouvee OUVERTE — c est la fonction de la fiche, et une demande
  //  ouverte n attend rien d autre. Elle ne ROUVRE plus rien : jusqu au 17.09
  //  elle rouvrait une demande deja tranchee (« → offen ») quand aucune n etait
  //  ouverte, puis la re-decidait. Le commentaire d alors jurait que « le monde
  //  revient a son etat » ; le code ne reposait jamais l etat d origine, et
  //  aucun chemin de sortie ne le pouvait. Sans demande ouverte, le verdict est
  //  BLOCKED et nomme la precondition.
  //
  //  Entre deux demandes ouvertes, elle prefere celle qui n est pas un Urlaub
  //  (🏖) : accorder un Urlaub decompte le solde de conges d un homme reel. Ce
  //  decompte est l effet MEME de la fonction, pas un degat collateral — mais
  //  quand le choix existe, on ne le declenche pas pour rien.
  // ============================================================
  "teamleiter-antrag-urlaub": async (page, o) => {
    const wo = await zumBereich(page, o, "KOMMUNIKATION", "Anträge", "antr");
    if (!wo.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: `l ecran Anträge (vue « antr ») n est pas atteignable par le menu : ${wo.grund}` };
    }
    const da = await abwarten(page, () => (document.querySelector(".antrag-row") || document.querySelector(".sec") ? { da: true } : null), null, 20);
    if (!da) return { statut: "BLOCKED", lu: { navigation: wo }, grund: "l ecran Anträge est atteint mais ne rend aucune section en 20 s" };

    /** L etat de chaque ligne, lu par ses CLASSES. */
    const zeilenLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".antrag-row")].map((r, i) => {
        const pill = r.querySelector(".stpill");
        return {
          i,
          ic: n((r.querySelector(".antrag-ic") || {}).innerText),
          titel: n((r.querySelector(".antrag-t") || {}).innerText).slice(0, 120),
          meta: n((r.querySelector(".antrag-m") || {}).innerText).slice(0, 120),
          offen: !!r.querySelector(".antrag-btns button.ok"),
          ok_zu: !!(r.querySelector(".antrag-btns button.ok") || {}).disabled,
          anhang: !!r.querySelector(".antrag-body button.linkbtn"),
          pille: pill ? n(pill.innerText).slice(0, 40) : null,
          pille_klasse: pill ? String(pill.className) : null,
          wieder_offen: !!r.querySelector(".antrag-btns .linkbtn"),
        };
      });
    });

    const avant = await zeilenLesen();
    const wahl = { wiedergeoeffnet: false, hinweis: "ce lot ne rouvre jamais une demande tranchee" };
    let ziel = avant.find((z) => z.offen && !z.ok_zu && z.ic !== "🏖")
      || avant.find((z) => z.offen && !z.ok_zu);

    // (a) Une piece jointe ferme les boutons tant qu elle n a pas ete ouverte
    //     (« 📎 zuerst öffnen »). On l ouvre : c est le geste que la fiche
    //     suppose, et il rend les boutons a la decision.
    if (!ziel) {
      const verriegelt = avant.find((z) => z.offen && z.ok_zu && z.anhang);
      if (verriegelt) {
        await klickSel(page, ".antrag-row .antrag-body button.linkbtn", { nth: 0 });
        await warten(1500);
        const neu = await zeilenLesen();
        ziel = neu.find((z) => z.offen && !z.ok_zu);
        wahl.anhang_geoeffnet = !!ziel;
      }
    }

    // (b) RIEN D OUVERT : LA RECETTE S ARRETE, ELLE NE ROUVRE RIEN.
    //
    //     Ce lot rouvrait ici une demande DEJA TRANCHEE par « → offen » puis la
    //     re-decidait en « genehmigt ». C etait ecraser un objet TROUVE dans le
    //     monde : « → offen » appelle setStatus(id,"eingereicht") (App.jsx
    //     l.8572) ; sur un Urlaub genehmigt, ce pas passe par
    //     `urlaubStornieren` (l.8371-8378) et recredite des jours au compte du
    //     Mitarbeiter, que la re-approbation redecompte ensuite ; sur une
    //     demande ABGELEHNT, le refus d un decideur reel devenait un accord
    //     reel, l homme recevait la cloche, et la garde de la fiche (« refuse
    //     une seconde decision sur une demande deja tranchee — la premiere fait
    //     foi ») etait contournee par la porte de reouverture. Rien ne reposait
    //     l etat d origine, et aucun chemin de sortie — surtout pas un FAIL —
    //     ne pouvait le reposer.
    //
    //     Une precondition qui ne se fabrique pas sans toucher au monde se
    //     NOMME : un Antrag en attente se depose par le compte du Mitarbeiter,
    //     pas par celui qui decide.
    if (!ziel) {
      return { statut: "BLOCKED", lu: { zeilen: avant.slice(0, 12) },
        grund: "aucune demande OUVERTE a l ecran Anträge (.antrag-btns button.ok actif). La recette ne rouvre plus une demande deja tranchee : « → offen » defait la decision d un decideur reel et, sur un Urlaub genehmigt, recredite puis redecompte des jours de conges. Precondition a fabriquer hors de cette recette : un Antrag depose par un compte Mitarbeiter et laisse en attente" };
    }

    // LE GESTE : Genehmigen / Bestätigen sur la ligne choisie.
    const geklickt = await page.evaluate((i) => {
      const r = [...document.querySelectorAll(".antrag-row")][i];
      const b = r && r.querySelector(".antrag-btns button.ok");
      if (!b || b.disabled) return { ok: false, grund: b ? `bouton ferme : ${b.getAttribute("title") || "sans motif"}` : "aucun bouton .ok sur la ligne" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const rc = b.getBoundingClientRect();
      b.click();
      return { ok: true, im_bild: rc.top < innerHeight && rc.bottom > 0 };
    }, ziel.i);
    if (!geklickt.ok) return { statut: "BLOCKED", lu: { ziel, wahl }, grund: `la decision n est pas offerte sur cette ligne : ${geklickt.grund}` };

    // Une ligne OUVERTE decide sans boite de confirmation (App.jsx l.8532 :
    // `onClick={()=>setStatus(a.id,"genehmigt")}`, sans `frage`). On regarde
    // quand meme s il en paraissait une — un geste arrete sur une question ne
    // rend ni erreur ni compte (10e forme du faux vert) — sans en exiger une.
    const boite = await frageBestaetigen(page, `${MARKE} · Entscheidung des Teamleiters · antrag-urlaub`, 4);
    // ET SI UNE BOITE PARAIT ET NE SE VALIDE PAS, ON LE DIT ICI. Sans cette
    // sortie, la decision restait en l air derriere une question ouverte et le
    // verdict tombait trente secondes plus tard sur la pastille absente : un
    // rouge qui accusait la file des Anträge d un defaut qui vit dans la boite.
    if (boite.boite && !boite.valide) {
      const felder = boite.offene_felder || [];
      return { statut: felder.length ? "BLOCKED" : "FAIL", lu: { ziel, wahl, boite },
        grund: `la decision a ouvert la boite « ${boite.boite.titel} » et elle n a pas pu etre validee : ${boite.grund}` };
    }

    // LA RELECTURE : la ligne doit avoir quitte la file des ouvertes et porter
    // une pastille verte (.stpill.g). La pastille, jamais le bouton.
    //
    // DEUX DEMANDES DU MEME HOMME ET DU MEME TYPE PORTENT LE MEME TITRE
    // (« <nom> · Urlaub / Abwesenheit ») : la cle de relecture prend donc AUSSI
    // la ligne de meta, qui porte la date de depot et la periode. Sans elle, on
    // relirait la pastille verte d une AUTRE demande, deja tranchee la veille
    // (REZEPTE §7.13 : « déjà traitée » se prouve en comptant).
    const apres = await abwarten(page, (k) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const r = [...document.querySelectorAll(".antrag-row")].find((x) => {
        const t = n((x.querySelector(".antrag-t") || {}).innerText).slice(0, 120);
        const m = n((x.querySelector(".antrag-m") || {}).innerText).slice(0, 120);
        return t === k.t && m === k.m;
      });
      if (!r) return null;
      const pill = r.querySelector(".stpill");
      if (!pill) return null;
      return { pille: n(pill.innerText).slice(0, 40), klasse: String(pill.className), noch_offen: !!r.querySelector(".antrag-btns button.ok") };
    }, { t: ziel.titel, m: ziel.meta }, 30);
    const toasts = await toastsLesen(page);
    await schreibungenAbwarten(page, 45);

    const lu = { ziel, wahl, boite: boite.boite, boite_valide: boite.valide, apres, toasts };
    if (!apres) {
      const kollision = toasts.some((t) => KOLLISION.test(t.text));
      return { statut: kollision ? "BLOCKED" : "FAIL", lu,
        grund: kollision
          ? "collision d ecriture sur state:antraege : la reprise a renonce (REZEPTE §6)"
          : "la demande decidee ne porte aucune pastille d etat (.stpill) en 30 s : elle est restee dans la file des ouvertes" };
    }
    if (!/\bg\b/.test(apres.klasse)) {
      return { statut: "FAIL", lu,
        grund: `la demande porte la pastille « ${apres.pille} » de classe « ${apres.klasse} » : la decision n a pas ete enregistree en « genehmigt » (classe attendue « stpill g »)` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S61 · PROJEKTE › NACHTRAG ERFASSEN & EINREICHEN (sans decider).
  //
  //  Le domaine `nachtrag` (roles.js l.715) porte le Teamleiter : il SOUMET.
  //  Le domaine `nachtrag_entscheiden` (l.716) ne le porte pas : les boutons
  //  « genehmigt » / « abgelehnt » sont filtres hors de son ecran. La recette
  //  joue donc le chemin complet qui lui appartient, erfasst → pruefung →
  //  eingereicht, et RELIT en prime que les deux pas de decision restent
  //  absents. Ce second fait est la moitie de la fiche.
  //
  //  IDEMPOTENCE : le Nachtrag porte un Betreff STABLE. Un rejeu retrouve le
  //  sien et le pousse jusqu a « eingereicht » sans en creer un second — et,
  //  s il l y trouve deja, il s ARRETE la. Le nombre de pas « → » offerts est
  //  ce qui dit l etat : UN seul a « eingereicht » (les deux decisions sont
  //  filtrees hors de cet ecran pour ce profil), DEUX a « pruefung ». C est
  //  aussi la relecture du second fait de la fiche : le Teamleiter SOUMET et
  //  ne decide pas.
  // ============================================================
  "teamleiter-nachtrag-einreichen": async (page, o) => {
    const wo = await zumBereich(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge", "projekte");
    if (!wo.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: `l ecran Projekte (vue « projekte ») n est pas atteignable par le menu : ${wo.grund}` };
    }
    const liste = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "📁");
      if (!sec) return null;
      return {
        kopf: n((sec.querySelector(".sec-t") || {}).innerText).slice(0, 120),
        projekte: [...sec.querySelectorAll(".kf-item.klickbar")].map((k) => n((k.querySelector(".kf-item-t") || {}).innerText).slice(0, 100)),
        neu_knopf: !!sec.querySelector(".sec-act button.btn-ghost"),
      };
    }, null, 20);
    if (!liste) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: "l ecran Projekte est atteint mais la section « 📁 PROJEKTE & NACHTRÄGE » ne se rend pas en 20 s" };
    }
    if (!liste.neu_knopf && !liste.projekte.length) {
      return { statut: "BLOCKED", lu: { liste },
        grund: "aucun projet a l ecran ET aucun bouton « ➕ Neues Projekt » : le domaine d ecriture `nachtrag` n est pas accorde a ce profil (roles.js l.715), la fiche promet pourtant qu il SOUMET" };
    }

    const angelegt = { neu: false };
    if (!liste.projekte.length) {
      // La precondition se fabrique a l ecran : le meme domaine d ecriture
      // ouvre la creation d une Maßnahme.
      await klickSel(page, "section.sec .sec-act button.btn-ghost", { nth: 0 });
      await warten(800);
      await setzeWert(page, ".fgrid input.inp", `${MARKE} Maßnahme`, 0);
      await setzeWert(page, ".fgrid input.inp", "DB InfraGO", 1);
      const anlegen = await klickSel(page, ".fgrid .fakt button.btn-dark");
      if (!anlegen.ok) {
        return { statut: "BLOCKED", lu: { liste },
          grund: "le formulaire de creation de projet est ouvert mais son bouton d enregistrement (.fgrid .fakt button.btn-dark) est absent ou desactive" };
      }
      angelegt.neu = true;
      await warten(2500);
    } else {
      const ouvre = await klickSel(page, "section.sec .kf-item.klickbar", { nth: 0 });
      if (!ouvre.ok) {
        return { statut: "BLOCKED", lu: { liste },
          grund: "la premiere carte de projet (.kf-item.klickbar) n a pas pu etre ouverte" };
      }
      await warten(1800);
    }

    // ------------------------------------------------------------
    //  TOUT CE QUI SUIT EST BORNE A LA SECTION « ⚖ NACHTRÄGE » DE LA FICHE.
    //
    //  La fiche d un projet porte QUATRE `.fgrid` (« Baustelle von Hand
    //  zuordnen », « Anforderungen der Maßnahme », « Material (Soll) », la
    //  Begründung d un candidat) et trois boutons « ➕ », dont un — « ➕
    //  zuordnen » — ECRIT dans le projet des qu il est clique. Viser
    //  « .fgrid input.inp » par un rang, c etait ecrire au hasard dans l un
    //  des quatre. On passe donc par le PICTOGRAMME de la section, « ⚖ », qu
    //  aucune langue ne traduit, et rien de ce lot ne sort de cette section.
    // ------------------------------------------------------------
    const fiche = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zurueck = [...document.querySelectorAll("button.btn-ghost.sm")].some((b) => n(b.innerText).startsWith("←"));
      if (!zurueck) return null;
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚖");
      if (!sec) return null;
      const frei = [...sec.querySelectorAll(".sec-b > .no-print button.btn-ghost.sm")].find((b) => n(b.innerText).startsWith("➕"));
      return {
        offen: true,
        kopf: n((sec.querySelector(".sec-t") || {}).innerText).slice(0, 120),
        uebersicht: n((sec.querySelector(".sec-act") || {}).innerText).slice(0, 160),
        frei_knopf: !!frei,
        nachtraege: sec.querySelectorAll(".kf-liste .kf-item").length,
      };
    }, null, 25);
    if (!fiche) {
      return { statut: "FAIL", lu: { liste, angelegt },
        grund: "la fiche du projet ne rend pas sa section « ⚖ NACHTRÄGE » en 25 s (ou le retour « ← Alle Projekte » manque) : la fiche ne s est pas ouverte" };
    }

    const betreff = `${MARKE} Nachtrag`;
    /** La ligne de MON Nachtrag, dans la section « ⚖ » et nulle part ailleurs. */
    const meinZeile = () => page.evaluate((b) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚖");
      if (!sec) return null;
      const it = [...sec.querySelectorAll(".kf-liste .kf-item")].find((x) => n(x.innerText).includes(b));
      if (!it) return null;
      const chips = [...it.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) }));
      return {
        nr: chips[0] ? chips[0].text : null,
        status_text: chips[1] ? chips[1].text : null,
        status_klasse: chips[1] ? chips[1].klasse : null,
        titel: n((it.querySelector(".kf-item-t") || {}).innerText).slice(0, 120),
        kopfzeile: n((it.querySelector(".kf-item-h") || {}).innerText).slice(0, 220),
        schritte: [...it.querySelectorAll(".kf-lt-akt button.btn-ghost")].map((x) => n(x.innerText)).filter((t) => t.startsWith("→")),
        karte_klasse: String(it.className),
      };
    }, betreff);

    const BETRAG = 1234.56;
    let erfasst = { neu: false };
    let zeile = await meinZeile();
    if (!zeile) {
      if (!fiche.frei_knopf) {
        return { statut: "BLOCKED", lu: { liste, fiche },
          grund: "la section « ⚖ NACHTRÄGE » ne rend pas « ➕ Nachtrag frei erfassen » : le domaine d ecriture `nachtrag` n est pas accorde a ce profil (ProjekteBereich.jsx l.942, `darfSchreiben`), alors que la fiche promet qu il SOUMET" };
      }
      // Le bouton « ➕ » de CETTE section, jamais un autre : « ➕ zuordnen »,
      // deux sections plus haut, ecrirait dans le projet.
      const auf = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚖");
        const b = sec && [...sec.querySelectorAll(".sec-b > .no-print button.btn-ghost.sm")].find((x) => n(x.innerText).startsWith("➕"));
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      });
      if (!auf) {
        return { statut: "BLOCKED", lu: { liste, fiche },
          grund: "le bouton « ➕ » de la section « ⚖ » etait la au releve et n a plus ete trouve au clic" };
      }
      // Le formulaire libre se reconnait a son champ de montant au centime
      // (`step="0.01"`), le seul du projet : les grilles de Soll travaillent au
      // demi (`step="0.5"`).
      const formular = await abwarten(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚖");
        const g = sec && [...sec.querySelectorAll(".fgrid")].find((x) => x.querySelector('input.w-betrag[step="0.01"]'));
        return g ? { felder: g.querySelectorAll("input.inp").length } : null;
      }, null, 10);
      if (!formular) {
        return { statut: "FAIL", lu: { liste, fiche },
          grund: "le bouton « ➕ Nachtrag frei erfassen » a ete clique et le formulaire libre (une .fgrid portant input.w-betrag[step=\"0.01\"]) ne se monte pas en 10 s" };
      }
      const gefuellt = await page.evaluate(({ b, m, be, gr }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚖");
        const g = sec && [...sec.querySelectorAll(".fgrid")].find((x) => x.querySelector('input.w-betrag[step="0.01"]'));
        if (!g) return null;
        const pose = (el, v) => {
          if (!el) return false;
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          el.scrollIntoView({ block: "center", behavior: "instant" });
          el.focus(); setter.call(el, String(v));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        };
        const f2 = [...g.querySelectorAll("label.f2 input.inp")];
        return {
          betreff: pose(f2[0], b),
          menge: pose(g.querySelector("input.w-menge"), m),
          betrag: pose(g.querySelector('input.w-betrag[step="0.01"]'), be),
          begruendung: pose(f2[1], gr),
        };
      }, { b: betreff, m: "1", be: String(BETRAG), gr: `${MARKE} · Mehrleistung ausserhalb des Auftrags` });
      if (!gefuellt || !gefuellt.betreff || !gefuellt.betrag) {
        return { statut: "FAIL", lu: { liste, fiche, gefuellt },
          grund: "le formulaire libre du Nachtrag est monte mais ses champs « Betreff » et/ou « Betrag € » ne se laissent pas remplir" };
      }
      await warten(400);
      const erf = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚖");
        const g = sec && [...sec.querySelectorAll(".fgrid")].find((x) => x.querySelector('input.w-betrag[step="0.01"]'));
        const b = g && g.querySelector(".fakt button.btn-dark");
        if (!b || b.disabled) return { ok: false, grund: b ? "bouton ferme" : "bouton absent" };
        b.scrollIntoView({ block: "center", behavior: "instant" });
        const r = b.getBoundingClientRect();
        b.click();
        return { ok: true, im_bild: r.top < innerHeight && r.bottom > 0 };
      });
      if (!erf.ok) {
        return { statut: "BLOCKED", lu: { liste, fiche, gefuellt },
          grund: `le bouton « ⚖ Erfassen » du formulaire libre est inutilisable : ${erf.grund}` };
      }
      erfasst = { neu: true, clic: erf, gefuellt };
      zeile = await abwarten(page, (b) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚖");
        const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")].find((x) => n(x.innerText).includes(b));
        return it ? { text: n(it.innerText).slice(0, 300) } : null;
      }, betreff, 30);
      if (!zeile) {
        const toasts = await toastsLesen(page);
        return { statut: "FAIL", lu: { liste, fiche, erfasst, toasts },
          grund: `le Nachtrag « ${betreff} » n apparait pas dans la liste de la section « ⚖ » en 30 s apres « Erfassen »` };
      }
      zeile = await meinZeile();
    }

    // LE CHEMIN QUI LUI APPARTIENT : erfasst → pruefung → eingereicht. Les
    // boutons de pas portent tous « → » et sont deja FILTRES par l ecran
    // (`naechste.filter(darfEntscheiden || …)`) : on prend celui qui est offert,
    // deux fois au plus. Les pas de DECISION n existent pas pour ce profil ; si
    // une boite « Bist du sicher ? » paraissait ici, ce serait la preuve qu il
    // en a recu un, et on la refermerait sans confirmer.
    //
    //  ET ON S ARRETE A « eingereicht », SANS LIRE UN MOT. Le nombre de pas
    //  offerts distingue les deux etats oranges : a « pruefung » la ligne rend
    //  DEUX « → » (NACHTRAG_UEBERGANG.pruefung = ["eingereicht","erfasst"]), a
    //  « eingereicht » un SEUL (["genehmigt","abgelehnt","pruefung"], dont les
    //  deux decisions sont filtrees hors de l ecran de ce profil —
    //  `nachtrag_entscheiden` ne porte pas le Teamleiter, roles.js l.723).
    //  Sans cette borne, la boucle trouvait son propre Nachtrag deja
    //  « eingereicht » au rejeu, cliquait le premier « → » offert, qui est
    //  « → zur Prüfung geben », et FAISAIT REGRESSER son propre objet.
    const amZiel = (z) => /\borange\b/.test(String((z && z.status_klasse) || "")) && ((z && z.schritte) || []).length === 1;
    const schritte = [];
    for (let pas = 0; pas < 3; pas++) {
      const z = await meinZeile();
      if (!z) break;
      schritte.push({ pas, status_text: z.status_text, status_klasse: z.status_klasse, angeboten: z.schritte, am_ziel: amZiel(z) });
      if (amZiel(z)) break;
      if (!(z.schritte || []).length || pas >= 2) break;
      const clic = await page.evaluate((b) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "⚖");
        const it = sec && [...sec.querySelectorAll(".kf-liste .kf-item")].find((x) => n(x.innerText).includes(b));
        const bt = it && [...it.querySelectorAll(".kf-lt-akt button.btn-ghost")].find((x) => n(x.innerText).startsWith("→"));
        if (!bt) return { ok: false };
        bt.scrollIntoView({ block: "center", behavior: "instant" });
        const r = bt.getBoundingClientRect();
        const text = n(bt.innerText);
        bt.click();
        return { ok: true, text, im_bild: r.top < innerHeight && r.bottom > 0 };
      }, betreff);
      if (!clic.ok) break;
      schritte[schritte.length - 1].geklickt = clic;
      // Si une boite parait ici, c est qu un pas de DECISION a ete offert a ce
      // profil : on ne la confirme pas, on l ANNULE. Le bouton d annulation se
      // vise par sa classe (`button.btn-ghost`, rendu en premier,
      // Bestaetigen.jsx l.132-135) et JAMAIS par un rang : depuis que la boite
      // porte un champ de motif, seul le bouton de droite peut etre `disabled`,
      // et confondre les deux serait valider ce qu on veut refuser.
      const boite = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const b = document.querySelector(".modal-bg .modal.frage-box");
        return b ? { titel: n((b.querySelector(".modal-h") || {}).innerText).slice(0, 160) } : null;
      });
      if (boite) {
        schritte[schritte.length - 1].unerwartete_frage = boite;
        // ON SORT PAR UNE PORTE QUI NE DECIDE RIEN, ET JAMAIS PAR UN RANG.
        // Le repli d hier (« le premier bouton de .m-actions ») etait sur tant
        // que la boite rendait Annuler en premier. Depuis qu elle porte un
        // champ de motif, une boite qui ne rend PAS `.btn-ghost` ne rend plus
        // qu un seul bouton — le `.btn-prim` — et ce repli VALIDAIT le pas de
        // decision qu on veut precisement refuser. Les deux seules sorties
        // neutres sont la croix `.m-x` (Bestaetigen.jsx l.77) et Echap
        // (l.58). Si aucune ne ferme la boite, on le DIT au lieu de cliquer
        // quoi que ce soit d autre.
        let sortie = "annuler (.m-actions button.btn-ghost)";
        const ab = await klickSel(page, ".modal-bg .m-actions button.btn-ghost", { nth: 0 });
        if (!ab.ok) {
          const x = await klickSel(page, ".modal-bg .modal-h button.m-x", { nth: 0 });
          sortie = x.ok ? "croix (.modal-h button.m-x)" : "Echap";
          if (!x.ok) await page.keyboard.press("Escape").catch(() => {});
        }
        await warten(600);
        const nochOffen = await page.evaluate(() => !!document.querySelector(".modal-bg .modal.frage-box"));
        schritte[schritte.length - 1].frage_geschlossen = { wie: sortie, noch_offen: nochOffen };
        break;
      }
      await warten(2200);
    }

    await schreibungenAbwarten(page, 45);
    const schluss = await meinZeile();
    const toasts = await toastsLesen(page);
    // Le montant se relit dans la ligne, au format de la maison : « 1234,56 € »
    // avec un blanc qui peut etre insecable (5e forme du faux vert).
    const betragStimmt = !!(schluss && hatBetrag(schluss.kopfzeile, BETRAG));
    const lu = { liste, angelegt, erfasst, schritte, schluss, betrag_erwartet: BETRAG, betrag_gelesen: betragStimmt, toasts };

    if (!schluss) {
      return { statut: "FAIL", lu, grund: `le Nachtrag « ${betreff} » a disparu de la section « ⚖ » apres les pas de statut` };
    }
    // La pastille de statut porte la couleur du cycle : `grau` = erfasst,
    // `orange` = pruefung ET eingereicht (STATUS_CHIP, ProjekteBereich.jsx
    // l.41). On exige donc d avoir QUITTE le gris.
    if (/\bgrau\b/.test(String(schluss.status_klasse || ""))) {
      return { statut: "FAIL", lu,
        grund: `le Nachtrag est reste au statut d entree (pastille de classe « ${schluss.status_klasse} », STATUS_CHIP.erfasst = grau) : les pas « zur Prüfung geben » puis « einreichen » n ont pas ete enregistres` };
    }
    if (!/\borange\b/.test(String(schluss.status_klasse || ""))) {
      return { statut: "FAIL", lu,
        grund: `la pastille du Nachtrag porte la classe « ${schluss.status_klasse} » : ni « pruefung » ni « eingereicht » (orange) ne sont atteints, et un Teamleiter ne peut atteindre aucun autre statut` };
    }
    // LA PASTILLE ORANGE NE SUFFIT PAS : elle couvre « pruefung » ET
    // « eingereicht » (STATUS_CHIP, ProjekteBereich.jsx l.41). Le fait de la
    // fiche est l ENVOI (cloche « Nachtrag eingereicht » a la GF, repository.js
    // l.196-200) ; un Nachtrag reste en « pruefung » rendait exactement le meme
    // vert. Le nombre de pas offerts tranche, sans lire un libelle traduit.
    if (!amZiel(schluss)) {
      return { statut: "FAIL", lu,
        grund: `le Nachtrag porte bien la pastille orange mais sa ligne rend ${(schluss.schritte || []).length} pas « → » au lieu d un seul : il est reste au statut « Prüfung » (deux pas offerts, einreichen et zurück zu erfasst) et n a donc PAS ete eingereicht — aucune cloche n est partie a la Geschäftsführung. Pas offerts : ${(schluss.schritte || []).join(" | ") || "aucun"}` };
    }
    if (erfasst.neu && !betragStimmt) {
      return { statut: "FAIL", lu,
        grund: `le Nachtrag est bien au circuit mais son montant ne se relit pas : « ${BETRAG.toFixed(2).replace(".", ",")} € » attendu, ligne lue « ${schluss.kopfzeile} »` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S61 · ENTSCHEIDUNGEN UMSETZEN — le droit a trouve son ecran le 17.09.
  //
  //  La fiche du 05.09 nommait un defaut de conception : le domaine
  //  `entscheidung` portait le Teamleiter (roles.js l.875), sa fiche de profil
  //  le lui promettait, et aucune vue de son menu ne menait a WirtschaftCockpit,
  //  seul ecran qui appelle `entscheidungUmsetzen` (befehle.metier.js l.320).
  //  Le 17.09, le propriétaire a decide que le teamleiter tranche : DISPO_ALLOW.
  //  teamleiter porte « rentab » (roles.js l.198, c8219833, deploye). Cette
  //  recette JOUE donc la commande, au lieu de prouver l absence de l ecran.
  //
  //  L ECRAN. « rentab » monte StatistikBereich (un `faul()`, App.jsx l.298 :
  //  lecon C, on l attend jusqu a 40 s), qui rend WirtschaftCockpit : le
  //  tableau de pilotage « 🎛 » (une ligne `tr[data-baustelle]` par Baustelle
  //  de la periode, l.373-392) et, une ligne DEPLIEE (« ▾ »), le detail de
  //  cette Baustelle avec son « ✅ ENTSCHEIDUNGSCENTER » (l.686-816) : une
  //  `.uk-karte` par decision, son `.uk-name` (la Maßnahme), sa pastille
  //  `.uk-kopf .wchip` (le statut, TRADUIT : on le compare a lui-meme, on ne
  //  le lit jamais), le chemin parcouru (`.uk-fakten span.fns`, un par pas,
  //  rendu des le second, l.716-721) et, si `darfSchreiben("entscheidung")`,
  //  la barre `.uk-akt` avec le pas suivant « → <statut> » (nextStatus l.880 :
  //  Vorgeschlagen → In Prüfung → Entschieden → In Umsetzung → Umgesetzt).
  //  Sans le droit, la carte rend un `.hint` a la place de la barre (l.771).
  //
  //  CE QUE LA RECETTE TOUCHE, ET RIEN D AUTRE. Uniquement une decision dont
  //  la Maßnahme porte MARKE. Jamais « ✗ Ablehnen », jamais une decision de la
  //  campagne (« Leasingrate Oktober », « Kfz-Versicherung Q4 »…) : elles ne
  //  sont ni prises pour cible ni cliquees. Quand aucune decision marquee n a
  //  plus de pas « → » a faire, la recette en PROPOSE une nouvelle, numerotee
  //  (« + Entscheidung vorschlagen », l.691, porte `torWache("entscheidung")`
  //  que ce profil franchit), SANS potentiel chiffre (elle ne pese donc rien
  //  dans « Potenzial offen »), sur une Baustelle qui porte deja des decisions
  //  ouvertes s il y en a une, sinon sur une Baustelle qui n est pas rouge :
  //  une decision de plus sur un chantier rouge ferait taire son alarme
  //  « rot ohne Entscheidung » (Regel 13, wirtschaft.js l.418). Une
  //  proposition envoie une cloche au profil du domaine choisi (« sonstiges »
  //  → einsatzleiter, entscheidungen.js l.80-89) : c est l effet de la
  //  fonction, il est ecrit dans `lu`.
  //
  //  LA PREUVE, EN TROIS TEMPS (lecon B). Le clic sur « → » ; le TOAST de la
  //  porte, attendu par element jusqu a 200 s (sous le balayage, une commande
  //  met une a trois minutes a rendre la main) ; la carte relue SANS
  //  recharger : son chemin compte un pas de plus, sa pastille a change de
  //  texte ; puis `schreibungenAbwarten` et UN rechargement, la meme ligne
  //  depliee, la meme carte relue : le pas de plus doit y etre encore, sinon
  //  React affichait ce que le serveur n a pas garde. Le cycle n a pas de
  //  retour arriere hors refus : rien n est remis en etat, et la decision
  //  marquee avance d un pas par lauf, quatre laufs au plus.
  // ============================================================
  "teamleiter-entscheidung-umsetzen": async (page, o) => {
    const NAVI = ["STATISTIK", "Rentabilität je Baustelle", "rentab"];

    /** Le tableau de pilotage « 🎛 », une fois le morceau charge (C : 40 s).
     *  Les colonnes se lisent par leur RANG (Status = 7e, Entscheidung = 9e,
     *  WirtschaftCockpit.jsx l.368-371), jamais par leur en-tete traduit. */
    const tafelLesen = (sekunden = 40) => abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎛");
      if (!sec) return null;
      const zeilen = [...sec.querySelectorAll("tr[data-baustelle]")];
      const leer = !!sec.querySelector(".empty");
      if (!zeilen.length && !leer) return null;
      return {
        leer,
        zeilen: zeilen.map((tr) => {
          const status = tr.querySelector("td:nth-child(7) .wchip");
          const ent = tr.querySelector("td:nth-child(9) .wchip");
          return {
            baustelle: tr.getAttribute("data-baustelle") || "",
            offen: n((tr.querySelector("td.b") || {}).innerText).startsWith("▾"),
            status_klasse: status ? String(status.className) : "",
            entscheidung_chip: ent ? { text: n(ent.innerText).slice(0, 40), klasse: String(ent.className) } : null,
          };
        }),
      };
    }, null, sekunden);

    /** Deplie UNE ligne (ou la laisse depliee) et attend son Entscheidungscenter :
     *  la section « ✅ » dont l en-tete porte le bouton de proposition, seule
     *  de cette forme sur la vue rentab (la « ✅ » de statzuord n a pas de
     *  bouton d en-tete). */
    const zeileOeffnen = async (baustelle) => {
      const clic = await page.evaluate((b) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎛");
        const tr = sec && [...sec.querySelectorAll("tr[data-baustelle]")].find((x) => x.getAttribute("data-baustelle") === b);
        const td = tr && tr.querySelector("td.b");
        if (!td) return { ok: false };
        const schon = n(td.innerText).startsWith("▾");
        if (!schon) { td.scrollIntoView({ block: "center", behavior: "instant" }); td.click(); }
        return { ok: true, schon };
      }, baustelle);
      if (!clic.ok) return { ok: false, grund: `la ligne « ${baustelle} » n est plus dans le tableau de pilotage` };
      const center = await abwarten(page, (b) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎛");
        const tr = sec && [...sec.querySelectorAll("tr[data-baustelle]")].find((x) => x.getAttribute("data-baustelle") === b);
        if (!tr || !n((tr.querySelector("td.b") || {}).innerText).startsWith("▾")) return null;
        const c = [...document.querySelectorAll("section.sec")].find((s) =>
          n((s.querySelector(".sec-n") || {}).innerText) === "✅" && s.querySelector(".sec-h button.btn-ghost"));
        return c ? { da: true } : null;
      }, baustelle, 15);
      if (!center) return { ok: false, grund: `la ligne « ${baustelle} » a ete cliquee et son « ✅ Entscheidungscenter » ne parait pas en 15 s` };
      return { ok: true, schon: clic.schon };
    };

    /** Les cartes du centre ouvert, lues par CLASSES. `schritte` compte les
     *  pas du chemin : un seul pas (la proposition) ne rend pas le bloc, on
     *  compte 1. `schritt` est le texte du bouton « → », garde pour le rapport
     *  et pour la comparaison avant/apres, jamais interprete. */
    const kartenLesen = () => page.evaluate((m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) =>
        n((s.querySelector(".sec-n") || {}).innerText) === "✅" && s.querySelector(".sec-h button.btn-ghost"));
      if (!sec) return null;
      const karten = [...sec.querySelectorAll(".uk-karte")].map((c, i) => {
        const chip = c.querySelector(".uk-kopf .wchip");
        const akt = c.querySelector(".uk-akt");
        const knoepfe = akt ? [...akt.querySelectorAll("button")].map((b) => n(b.innerText).slice(0, 60)) : [];
        const name = n((c.querySelector(".uk-name") || {}).innerText).slice(0, 120);
        return {
          i, name, meins: name.includes(m),
          chip: chip ? { text: n(chip.innerText).slice(0, 40), klasse: String(chip.className) } : null,
          schritte: c.querySelectorAll(".uk-fakten span.fns").length || 1,
          schritt: knoepfe.find((t) => t.startsWith("→")) || null,
          knoepfe,
          recht_fehlt: !akt && !!c.querySelector(".hint"),
        };
      });
      return { karten, vorschlagen_knopf: !!sec.querySelector(".sec-h button.btn-ghost"),
        kopf: n((sec.querySelector(".sec-t") || {}).innerText).slice(0, 80) };
    }, MARKE);
    /** UNE carte, retrouvee par son nom exact (la Maßnahme numerotee). */
    const karteJetzt = async (name) => {
      const k = await kartenLesen();
      return k ? (k.karten.find((x) => x.name === name) || null) : null;
    };

    const wo = await zumBereich(page, o, ...NAVI);
    if (!wo.ok) {
      const views = await menueViews(page);
      return { statut: "BLOCKED", lu: { navigation: wo, menue_views: views },
        grund: `la vue « rentab » n est pas atteignable par le menu de ce compte : ${wo.grund}. ${views.includes("rentab")
          ? "Le menu la porte pourtant (data-view rentab) : c est l instrument de navigation qui a manque"
          : "Le menu ne la porte pas : DISPO_ALLOW.teamleiter (roles.js l.198) doit la contenir depuis la decision du 17.09 (c8219833) — sans elle, le droit « Entscheidungen umsetzen » (domaine entscheidung) n a de nouveau aucun ecran"}` };
    }
    const tafel = await tafelLesen(40);
    if (!tafel) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: "la vue rentab est atteinte mais le tableau de pilotage « 🎛 » (WirtschaftCockpit) ne rend ni ligne tr[data-baustelle] ni etat vide en 40 s : le morceau StatistikBereich (faul, App.jsx l.298) ne s est pas pose" };
    }
    if (!tafel.zeilen.length) {
      return { statut: "BLOCKED", lu: { navigation: wo, tafel },
        grund: "le tableau de pilotage est vide (« Keine Baustelle im Zeitraum ») : sans Baustelle, aucun Entscheidungscenter ne s ouvre. Precondition : une Baustelle avec des chiffres dans la periode choisie" };
    }

    // L ORDRE DE VISITE : la Baustelle du monde (datensatz.json) d abord, puis
    // les autres dans l ordre du tableau, douze au plus. On cherche une
    // decision MARQUEE qui a encore un pas « → » a faire.
    const weltName = baustelleName(WELT_KEYS[0] || "");
    const reihen = [...tafel.zeilen].sort((a, b) => {
      const wa = weltName && a.baustelle.includes(weltName) ? 0 : 1;
      const wb = weltName && b.baustelle.includes(weltName) ? 0 : 1;
      return wa - wb;
    }).slice(0, 12);
    let ziel = null;
    let rechtFehlt = null;
    const besucht = [];
    for (const z of reihen) {
      const auf = await zeileOeffnen(z.baustelle);
      if (!auf.ok) { besucht.push({ baustelle: z.baustelle, fehler: auf.grund }); continue; }
      const k = await kartenLesen();
      const karten = (k && k.karten) || [];
      const meine = karten.filter((x) => x.meins);
      besucht.push({ baustelle: z.baustelle, karten: karten.length, meine: meine.map((x) => ({ name: x.name, schritte: x.schritte, schritt: x.schritt })),
        vorschlagen_knopf: !!(k && k.vorschlagen_knopf) });
      // Le droit se lit sur n importe quelle carte : sans lui, TOUTES rendent
      // le `.hint` a la place de la barre (l.731 et l.771).
      if (!rechtFehlt && karten.length && karten.every((x) => x.recht_fehlt)) rechtFehlt = { baustelle: z.baustelle, karten: karten.length };
      const spielbar = meine.find((x) => x.schritt);
      if (spielbar) { ziel = { baustelle: z.baustelle, karte: spielbar }; break; }
    }
    if (rechtFehlt && !ziel) {
      return { statut: "BLOCKED", lu: { navigation: wo, besucht, recht_fehlt: rechtFehlt },
        grund: `sur « ${rechtFehlt.baustelle} », ${rechtFehlt.karten} carte(s) de decision rendent le « .hint » (Nur Geschäftsführung, Administrator und Teamleiter bewegen eine Entscheidung) a la place de la barre « .uk-akt » : darfSchreiben("entscheidung") est faux pour ce compte — le domaine \`entscheidung\` lui a ete retire par une surcharge des Schreibrechte (le standard, roles.js l.875, le porte). Droit a rendre au pupitre, pas a la recette` };
    }

    // AUCUNE DECISION MARQUEE JOUABLE : on en propose une, sur une Baustelle
    // choisie pour ne rien changer au monde de la campagne (voir l en-tete).
    let vorgeschlagen = { neu: false };
    if (!ziel) {
      const wirt = reihen.find((z) => z.entscheidung_chip && /\bblue\b/.test(z.entscheidung_chip.klasse))
        || reihen.find((z) => !/\bred\b/.test(z.status_klasse))
        || reihen[0];
      const auf = await zeileOeffnen(wirt.baustelle);
      if (!auf.ok) return { statut: "BLOCKED", lu: { navigation: wo, besucht, wirt }, grund: auf.grund };
      const vorher = await kartenLesen();
      if (!vorher || !vorher.vorschlagen_knopf) {
        return { statut: "BLOCKED", lu: { navigation: wo, besucht, wirt, center: vorher },
          grund: `l Entscheidungscenter de « ${wirt.baustelle} » ne rend pas le bouton « + Entscheidung vorschlagen » (.sec-h button.btn-ghost) : aucune decision marquee n existe et aucune ne peut etre posee` };
      }
      const nr = vorher.karten.filter((x) => x.meins).length + 1;
      const massnahme = `${MARKE} · Entscheidung Nr. ${nr}`;
      const auf2 = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) =>
          n((s.querySelector(".sec-n") || {}).innerText) === "✅" && s.querySelector(".sec-h button.btn-ghost"));
        const b = sec && sec.querySelector(".sec-h button.btn-ghost");
        if (!b) return false;
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
      });
      if (!auf2) return { statut: "BLOCKED", lu: { navigation: wo, besucht, wirt }, grund: "le bouton « + Entscheidung vorschlagen » etait la au releve et n a plus ete trouve au clic" };
      // Le formulaire de proposition (l.778-814) se reconnait a ses DEUX
      // champs pleine largeur ET ses selects (Bereich, Vertrauen) : celui de
      // correction d une carte (l.752-770) a les deux champs mais aucun select.
      const formular = await abwarten(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) =>
          n((s.querySelector(".sec-n") || {}).innerText) === "✅" && s.querySelector(".sec-h button.btn-ghost"));
        const g = sec && [...sec.querySelectorAll(".fgrid")].find((x) => x.querySelectorAll("label.f2 input.inp").length >= 2 && x.querySelector("select.inp, .jw-knopf"));
        return g ? { felder: g.querySelectorAll("input.inp, select.inp, .jw-knopf").length } : null;
      }, null, 10);
      if (!formular) return { statut: "FAIL", lu: { navigation: wo, besucht, wirt }, grund: "« + Entscheidung vorschlagen » a ete clique et le formulaire de proposition (.fgrid avec deux label.f2 et un select) ne se monte pas en 10 s" };
      const gefuellt = await page.evaluate(({ m, p, v }) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) =>
          n((s.querySelector(".sec-n") || {}).innerText) === "✅" && s.querySelector(".sec-h button.btn-ghost"));
        const g = sec && [...sec.querySelectorAll(".fgrid")].find((x) => x.querySelectorAll("label.f2 input.inp").length >= 2 && x.querySelector("select.inp, .jw-knopf"));
        if (!g) return null;
        const pose = (el, val) => {
          if (!el) return false;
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
          el.focus(); setter.call(el, String(val));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          el.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        };
        const f2 = [...g.querySelectorAll("label.f2 input.inp")];
        // « Verantwortlich (Pflicht) » : le premier champ texte hors pleine
        // largeur (l.784-785) ; les chiffres sont des `type=number`, la Frist
        // un champ de date. Les potentiels restent VIDES : zero dans le monde.
        const verantwortlich = [...g.querySelectorAll("label:not(.f2) input.inp")].find((x) => x.type !== "number" && x.type !== "date");
        const bereich = g.querySelector("select.inp");
        // 09.10.2026, audit lot 1 : le Bereich est une JosanWahl
        // (WirtschaftCockpit.jsx l.811) ; le formulaire recoit son repere et
        // le Bereich se pose hors de cet appel.
        if (!bereich && g.querySelector(".jw-knopf")) {
          document.querySelectorAll("[data-be-ziel=\"tl3-vorschlag\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
          g.setAttribute("data-be-ziel", "tl3-vorschlag");
        }
        return { problem: pose(f2[0], p), massnahme: pose(f2[1], m), verantwortlich: pose(verantwortlich, v),
          bereich: bereich ? pose(bereich, "sonstiges") : (g.querySelector(".jw-knopf") ? "hauswahl" : false) };
      }, { m: massnahme, p: `${MARKE} · Prüfproblem dieser Bildschirmprobe (kein echter Befund)`, v: `${MARKE} · Teamleiter` });
      // Le Bereich « sonstiges » : l option ecrit sa valeur telle quelle (l.812).
      if (gefuellt && gefuellt.bereich === "hauswahl") {
        await warten(300);
        const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"tl3-vorschlag\"]", index: 0 }, "sonstiges", { genau: true, marke: "tl3-vorschlag-bereich" });
        gefuellt.bereich = !!w.ok;
      }
      if (!gefuellt || !gefuellt.problem || !gefuellt.massnahme || !gefuellt.verantwortlich) {
        return { statut: "FAIL", lu: { navigation: wo, besucht, wirt, gefuellt },
          grund: "le formulaire de proposition est monte mais ses champs obligatoires (Problem, Maßnahme, Verantwortlich — entscheidungFehler, wirtschaft.js l.308-313) ne se laissent pas remplir" };
      }
      await warten(400);
      const abschicken = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) =>
          n((s.querySelector(".sec-n") || {}).innerText) === "✅" && s.querySelector(".sec-h button.btn-ghost"));
        const g = sec && [...sec.querySelectorAll(".fgrid")].find((x) => x.querySelectorAll("label.f2 input.inp").length >= 2 && x.querySelector("select.inp, .jw-knopf"));
        const b = g && g.querySelector(".fakt button.btn-prim");
        if (!b || b.disabled) return { ok: false, grund: b ? "bouton ferme" : "aucun .fakt button.btn-prim" };
        b.scrollIntoView({ block: "center", behavior: "instant" });
        const r = b.getBoundingClientRect();
        b.click();
        return { ok: true, im_bild: r.top < innerHeight && r.bottom > 0 };
      });
      if (!abschicken.ok) return { statut: "BLOCKED", lu: { navigation: wo, besucht, wirt, gefuellt }, grund: `le bouton « Vorschlagen » est inutilisable : ${abschicken.grund}` };
      const toastsNeu = await toastAbwarten(page, 200);
      const neu = await bisWahr(() => karteJetzt(massnahme), (k) => !!k, 30);
      if (!neu.ok) {
        const fehler = toastsNeu.find((t) => t.typ === "err");
        return { statut: fehler ? "BLOCKED" : "FAIL", lu: { navigation: wo, besucht, wirt, gefuellt, toasts: toastsNeu },
          grund: fehler
            ? `la porte a refuse la proposition « ${massnahme} » : « ${fehler.text} » — la precondition (une decision marquee jouable) n a pas pu etre fabriquee`
            : `la proposition « ${massnahme} » a ete envoyee${toastsNeu.length ? "" : " (aucun toast en 200 s)"} et n apparait pas dans l Entscheidungscenter de « ${wirt.baustelle} » en 30 s` };
      }
      vorgeschlagen = { neu: true, massnahme, baustelle: wirt.baustelle, toasts: toastsNeu, abschicken,
        hinweis: "une cloche « Entscheidung nötig » est partie au profil einsatzleiter (bereich sonstiges, entscheidungen.js l.80-89) : c est l effet de la proposition" };
      if (!neu.wert.schritt) {
        return { statut: neu.wert.recht_fehlt ? "BLOCKED" : "FAIL", lu: { navigation: wo, besucht, vorgeschlagen, karte: neu.wert },
          grund: neu.wert.recht_fehlt
            ? "la decision marquee vient d etre proposee et sa carte rend le « .hint » a la place de la barre « .uk-akt » : darfSchreiben(\"entscheidung\") est faux pour ce compte (surcharge des Schreibrechte)"
            : `la decision marquee vient d etre proposee (statut d entree « Vorgeschlagen ») et sa carte n offre aucun pas « → » (boutons : ${neu.wert.knoepfe.join(" | ") || "aucun"}) : nextStatus devrait rendre « In Prüfung »` };
      }
      ziel = { baustelle: wirt.baustelle, karte: neu.wert };
    }

    // LE GESTE : UN pas « → » sur la decision marquee, et rien d autre.
    const vorher = ziel.karte;
    const klick = await page.evaluate((nm) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) =>
        n((s.querySelector(".sec-n") || {}).innerText) === "✅" && s.querySelector(".sec-h button.btn-ghost"));
      const c = sec && [...sec.querySelectorAll(".uk-karte")].find((x) => n((x.querySelector(".uk-name") || {}).innerText).slice(0, 120) === nm);
      const bt = c && [...c.querySelectorAll(".uk-akt button")].find((b) => n(b.innerText).startsWith("→"));
      if (!bt) return { ok: false };
      bt.scrollIntoView({ block: "center", behavior: "instant" });
      const r = bt.getBoundingClientRect();
      const text = n(bt.innerText);
      bt.click();
      return { ok: true, text, im_bild: r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0 };
    }, vorher.name);
    if (!klick.ok) {
      return { statut: "FAIL", lu: { navigation: wo, besucht, vorgeschlagen, karte_vorher: vorher },
        grund: `la carte « ${vorher.name} » portait un pas « → » au releve et ne le porte plus au clic` };
    }
    // UNE QUESTION AVANT LA PORTE. Le pas « → » du cycle agit d un clic
    // (WirtschaftCockpit.jsx : seules « ✗ Ablehnen » et « ↩ Ablehnung
    // aufheben », que cette recette ne touche JAMAIS, passent par `frage`).
    // Si la maison pose une boite sur le pas lui-meme, on la remplit avec le
    // motif marque de ce lot — la decision se reconnait ensuite dans le
    // Verlauf — au lieu d attendre 200 s un toast qui ne viendra pas.
    const boite = await frageBestaetigen(page, `${MARKE} · Entscheidung umsetzen · ${vorher.name}`, 3);
    if (boite.boite && !boite.valide) {
      return { statut: (boite.offene_felder || []).length ? "BLOCKED" : "FAIL",
        lu: { navigation: wo, besucht, vorgeschlagen, karte_vorher: vorher, klick, boite },
        grund: `le pas « ${klick.text} » a ouvert la boite « ${boite.boite.titel} » et elle n a pas pu etre validee : ${boite.grund}` };
    }
    // (B) Le toast de la porte, puis la relecture SANS recharger.
    const toasts = await toastAbwarten(page, 200);
    const fehler = toasts.find((t) => t.typ === "err");
    const ohneLaden = await bisWahr(() => karteJetzt(vorher.name), (k) => k.schritte >= vorher.schritte + 1, 30);

    // (B) `schreibungenAbwarten` (120 s) puis UN rechargement, et la meme carte
    // relue derriere la meme ligne depliee.
    const laden = await neuLaden(page, 60);
    let nachLaden = { lage: "nicht versucht", karte: null };
    if (laden.ok) {
      const nav2 = await zumBereich(page, o, ...NAVI);
      if (!nav2.ok) nachLaden = { lage: `vue rentab non atteinte apres rechargement : ${nav2.grund}`, karte: null };
      else if (!(await tafelLesen(40))) nachLaden = { lage: "tableau de pilotage absent en 40 s apres rechargement", karte: null };
      else {
        const auf = await zeileOeffnen(ziel.baustelle);
        if (!auf.ok) nachLaden = { lage: auf.grund, karte: null };
        else {
          const r = await bisWahr(() => karteJetzt(vorher.name), (k) => k.schritte >= vorher.schritte + 1, 30);
          nachLaden = { lage: r.wert ? "carte relue" : "carte introuvable apres rechargement", karte: r.wert };
        }
      }
    }

    const lu = {
      navigation: wo, besucht, vorgeschlagen, baustelle: ziel.baustelle,
      karte_vorher: vorher, klick, toasts,
      boite: boite.boite ? boite : "aucune boite (le pas « → » agit directement)",
      karte_ohne_laden: ohneLaden.wert,
      neu_geladen: laden, nach_dem_laden: nachLaden,
      erwartete_schritte: vorher.schritte + 1,
    };
    if (fehler) {
      const kollision = KOLLISION.test(fehler.text);
      return { statut: kollision ? "BLOCKED" : "FAIL", lu,
        grund: kollision
          ? "collision d ecriture sur state:statistik_entscheidungen : la reprise a renonce (REZEPTE §6)"
          : `la porte a refuse le pas « ${klick.text} » sur « ${vorher.name} » : « ${fehler.text} » — le domaine entscheidung porte pourtant ce profil (roles.js l.875)` };
    }
    if (!ohneLaden.ok) {
      return { statut: "FAIL", lu,
        grund: `apres le clic sur « ${klick.text} »${toasts.length ? "" : " (aucun toast en 200 s)"}, la carte « ${vorher.name} » ne gagne pas de pas en 30 s : chemin de ${vorher.schritte} pas avant, ${ohneLaden.wert ? ohneLaden.wert.schritte : "carte introuvable"} apres — entscheidungUmsetzen n a rien enregistre` };
    }
    if (ohneLaden.wert.chip && vorher.chip && ohneLaden.wert.chip.text === vorher.chip.text) {
      return { statut: "FAIL", lu,
        grund: `le chemin de la carte a gagne un pas mais sa pastille de statut porte le meme texte qu avant (« ${vorher.chip.text} ») : l etat affiche et le chemin ne disent pas la meme chose` };
    }
    if (!laden.ok) {
      return { statut: "BLOCKED", lu,
        grund: "l ecran avait relu le pas de plus, mais le rechargement ne rend aucune barre laterale en 60 s : la preuve « le serveur a garde » manque, on ne la suppose pas" };
    }
    if (!nachLaden.karte) {
      const instrument = /non atteinte|absent en 40 s|n est plus dans le tableau|ne parait pas/.test(nachLaden.lage);
      return { statut: instrument ? "BLOCKED" : "FAIL", lu,
        grund: instrument
          ? `apres le rechargement, la carte n a pas pu etre relue : ${nachLaden.lage}`
          : `apres UN rechargement, la decision « ${vorher.name} » n est plus relue dans l Entscheidungscenter de « ${ziel.baustelle} » : ce que l ecran montrait avant le rechargement n est pas ce que le serveur a garde` };
    }
    return { statut: "PASS", lu: { ...lu, warum: `« ${vorher.name} » est passee de ${vorher.schritte} a ${nachLaden.karte.schritte} pas par « ${klick.text} », relue avant ET apres rechargement ; aucune decision de la campagne n a ete touchee` } };
  },

  // ============================================================
  //  S61 · STAMMDATEN › SCHREIBRECHTE.
  //
  //  Le droit : DARF_RECHTE_AENDERN = ["master","chefin","teamleiter"]
  //  (roles.js l.885). L ecran rend les domaines de SCHREIB_BEREICHE, chacun
  //  avec une case par profil ; `unentziehbar(bereich)` ferme les cases des
  //  trois profils qui reglent la matrice la ou le standard les porte, et la
  //  colonne de droite porte « Standard » UNIQUEMENT quand une surcharge
  //  existe (`eigen`).
  //
  //  LE GESTE SE DEFAIT LUI-MEME. On choisit une ligne SANS surcharge (pas de
  //  lien « Standard » en troisieme colonne), on coche un profil qui n y est
  //  pas, on RELIT (case cochee, lien « Standard » apparu), puis on clique
  //  « Standard » : la surcharge disparait, la case revient a son etat, le
  //  lien s efface. Les deux portes de la fiche (`rechtUmschalten` et
  //  `rechteStandard`) ont ete franchies, et la matrice ressort intacte.
  //
  //  On relit en prime la fermeture des cases `unentziehbar` : la fiche promet
  //  que le Teamleiter ne peut jamais s exclure lui-meme d un domaine qu il
  //  tient de droit.
  // ============================================================
  "teamleiter-schreibrechte": async (page, o) => {
    const wo = await zumBereich(page, o, "VERWALTUNG", "Stammdaten", "stamm");
    if (!wo.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: `l ecran Stammdaten (vue « stamm ») n est pas atteignable par le menu : ${wo.grund}. Le droit DARF_RECHTE_AENDERN porte pourtant le Teamleiter (roles.js l.885)` };
    }
    // La section se reconnait a son pictogramme « 🔑 », qu aucune langue ne
    // traduit ; son titre, lui, passe par tt().
    const sektion = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🔑");
      if (!sec) return null;
      const zeilen = [...sec.querySelectorAll("tbody tr")];
      if (!zeilen.length) return null;
      return { titel: n((sec.querySelector(".sec-t") || {}).innerText).slice(0, 140), bereiche: zeilen.length };
    }, null, 25);
    if (!sektion) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: "l ecran Stammdaten est atteint mais ne rend aucune section « 🔑 » avec ses lignes de domaines : `darfRegelnAendern` est faux pour ce compte, ou l ecran ne s est pas monte en 25 s" };
    }

    /** Une lecture complete de la matrice, par CLASSES et par etats de cases. */
    const matrixLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🔑");
      if (!sec) return null;
      return [...sec.querySelectorAll("tbody tr")].map((tr, i) => ({
        i,
        bereich: n((tr.querySelector("td b") || {}).innerText).slice(0, 80),
        rollen: [...tr.querySelectorAll("label.lbl")].map((l, j) => ({
          j,
          name: n((l.querySelector("span") || {}).innerText),
          an: !!(l.querySelector("input[type=checkbox]") || {}).checked,
          zu: !!(l.querySelector("input[type=checkbox]") || {}).disabled,
        })),
        eigen: !!tr.querySelector("td:last-child button.linkbtn"),
      }));
    });

    const avant = await matrixLesen();
    if (!avant) return { statut: "FAIL", lu: { sektion }, grund: "la section « 🔑 » a disparu entre son releve et la lecture de sa matrice" };

    // Une ligne SANS surcharge, avec au moins un profil decochable et une case
    // encore libre : le geste doit pouvoir se defaire integralement.
    const ziel = avant.find((z) => !z.eigen && z.rollen.some((r) => !r.an && !r.zu));
    if (!ziel) {
      return { statut: "BLOCKED", lu: { matrix: avant.slice(0, 6) },
        grund: "aucune ligne de la matrice n est a la fois SANS surcharge (pas de lien « Standard ») et porteuse d une case libre : le geste ne pourrait pas se defaire, et ce lot ne laisse jamais un reglage derriere lui" };
    }
    const rolle = ziel.rollen.find((r) => !r.an && !r.zu);

    const geklickt = await page.evaluate(({ i, j }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🔑");
      const tr = sec && [...sec.querySelectorAll("tbody tr")][i];
      const box = tr && [...tr.querySelectorAll("label.lbl input[type=checkbox]")][j];
      if (!box || box.disabled) return { ok: false, grund: box ? "case fermee (unentziehbar)" : "case introuvable" };
      box.scrollIntoView({ block: "center", behavior: "instant" });
      const r = box.getBoundingClientRect();
      box.click();
      return { ok: true, im_bild: r.top < innerHeight && r.bottom > 0 };
    }, { i: ziel.i, j: rolle.j });
    if (!geklickt.ok) {
      return { statut: "BLOCKED", lu: { ziel, rolle }, grund: `la case du profil « ${rolle.name} » sur le domaine « ${ziel.bereich} » n a pas pu etre basculee : ${geklickt.grund}` };
    }

    const nach = await abwarten(page, ({ i, j }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🔑");
      const tr = sec && [...sec.querySelectorAll("tbody tr")][i];
      if (!tr) return null;
      const box = [...tr.querySelectorAll("label.lbl input[type=checkbox]")][j];
      const eigen = !!tr.querySelector("td:last-child button.linkbtn");
      return (box && box.checked && eigen) ? { an: true, eigen: true } : null;
    }, { i: ziel.i, j: rolle.j }, 25);
    const toastsNach = await toastsLesen(page);
    await schreibungenAbwarten(page, 45);

    // ET ON REMET LE STANDARD — INCONDITIONNELLEMENT.
    //
    //  Ce retour etait suspendu a `nach`, qui n est qu une LECTURE a cap de
    //  25 s. Une ecriture qui TIENT mais dont le rendu tarde au-dela du cap
    //  rendait `nach === null` : la recette sautait alors tout le menage et
    //  rendait FAIL en accusant `rechtUmschalten` de n avoir rien enregistre —
    //  pendant que la surcharge, elle, restait posee sur un domaine d ecriture
    //  REEL du staging, avec sa cloche « kritisch » partie au profil touche.
    //  L en-tete de ce geste jurait le contraire.
    //
    //  Le lien « Standard » n existe QUE s il y a une surcharge (`eigen`) :
    //  cliquer quand il n y en a pas est sans effet, et sa PRESENCE au moment
    //  du menage est elle-meme un fait a rapporter — c est la preuve que la
    //  bascule avait bien ete enregistree, meme quand la relecture a manque.
    //  Le verdict ne se prend qu APRES, jamais avant le menage.
    const standardKlick = await page.evaluate((i) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🔑");
      const tr = sec && [...sec.querySelectorAll("tbody tr")][i];
      const b = tr && tr.querySelector("td:last-child button.linkbtn");
      if (!b) return { gefunden: false, geklickt: false };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { gefunden: true, geklickt: true, im_bild: r.top < innerHeight && r.bottom > 0 };
    }, ziel.i);
    const zurueck = await abwarten(page, ({ i, j }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🔑");
      const tr = sec && [...sec.querySelectorAll("tbody tr")][i];
      if (!tr) return null;
      const box = [...tr.querySelectorAll("label.lbl input[type=checkbox]")][j];
      const eigen = !!tr.querySelector("td:last-child button.linkbtn");
      return (box && !box.checked && !eigen) ? { an: false, eigen: false } : null;
    }, { i: ziel.i, j: rolle.j }, 25);
    await schreibungenAbwarten(page, 45);

    // Le journal universel porte `schreibrechte_geaendert` dans le domaine
    // « stammdaten » : la trace que la fiche nomme.
    const journal = await verlaufLesen(page, o, { domaene: "stammdaten", suche: "", sekunden: 20 });
    const lu = {
      sektion, ziel: { bereich: ziel.bereich, i: ziel.i }, rolle: rolle.name,
      unentziehbar_zu: ziel.rollen.filter((r) => r.zu).map((r) => r.name),
      nach_umschalten: nach, standard_klick: standardKlick, nach_standard: zurueck, toasts: toastsNach,
      // Les deux faits se rapportent SEPAREMENT : « la bascule a-t-elle ete
      // relue » et « la surcharge a-t-elle ete retiree » ne sont pas la meme
      // question, et l une ne doit jamais faire taire l autre.
      bascule_relesen: !!nach,
      ueberschreibung_entfernt: !!zurueck,
      journal_stammdaten: (journal.zeilen || []).slice(0, 4), journal_ok: journal.ok,
    };
    // LE RESIDU D ABORD : un droit laisse a un profil qui ne l a pas est le
    // pire des deux etats, et il se dit meme quand le reste va bien.
    if (!zurueck) {
      const kollision = toastsNach.some((t) => KOLLISION.test(t.text));
      return { statut: kollision ? "BLOCKED" : "FAIL", lu,
        grund: kollision
          ? `collision d ecriture sur stammdaten.schreibrechte pendant le retour au standard : la reprise a renonce (REZEPTE §6). ATTENTION : la surcharge sur « ${ziel.bereich} » n a PAS ete retiree, le pupitre doit la retirer a la main`
          : `la ligne « ${ziel.bereich} » ne revient pas a son etat d origine en 25 s (case decochee ET lien « Standard » disparu)${standardKlick.gefunden ? " apres le clic sur « Standard »" : " : aucun lien « Standard » n etait meme rendu au moment du menage"} : une surcharge de droits d ecriture reste posee sur le staging, ce que ce lot ne doit jamais laisser derriere lui` };
    }
    if (!nach) {
      const kollision = toastsNach.some((t) => KOLLISION.test(t.text));
      if (kollision) {
        return { statut: "BLOCKED", lu,
          grund: "collision d ecriture sur stammdaten.schreibrechte : la reprise a renonce (REZEPTE §6). La matrice a bien ete remise au standard" };
      }
      return { statut: "FAIL", lu,
        grund: `la case du profil « ${rolle.name} » sur « ${ziel.bereich} » a ete cochee et l ecran n a relu ni case cochee ni lien « Standard » en 25 s : rechtUmschalten n a rien enregistre (schreibRechteFehler a peut-etre refuse, voir les toasts)${standardKlick.gefunden ? " — mais un lien « Standard » etait bien rendu au moment du menage, donc la surcharge EXISTAIT : c est la relecture qui a manque, pas l ecriture" : ""}. La matrice a ete remise au standard dans tous les cas` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S62 · VERLAUF › LIRE LE JOURNAL GLOBAL.
  //
  //  Une LECTURE se joue comme un geste : on va a l ecran, on relit ce que la
  //  fiche annonce, et `lu` porte ce qu on a lu. La fiche nomme les compteurs,
  //  les quatre filtres, les archives depliables et l export CSV, plus les
  //  dix-sept domaines. On relit les compteurs, la liste des domaines que le
  //  select offre REELLEMENT (par leur value, jamais leur libelle), le nombre
  //  d entrees filtrees, et on EXERCE un filtre : le compte doit bouger, sinon
  //  le filtre est decoratif.
  // ============================================================
  "teamleiter-verlauf-lire": async (page, o) => {
    const wo = await zumBereich(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)", "verlauf");
    if (!wo.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: `l ecran Verlauf (vue « verlauf ») n est pas atteignable par le menu : ${wo.grund}. Le Wortlaut le reserve a l Administrator, la Geschäftsführung et le chef d equipe` };
    }
    const grund0 = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const w = document.querySelector(".vlf");
      if (!w || !w.querySelector(".vlf-filter")) return null;
      return {
        kopf: n((w.querySelector(".sec-t") || {}).innerText).slice(0, 120),
        kpis: [...w.querySelectorAll(".kpi")].map((k) => ({
          wert: n((k.querySelector(".kv") || {}).innerText),
          was: n((k.querySelector(".kl") || {}).innerText),
        })),
        csv_knopf: !!w.querySelector(".sec-act button.btn-ghost"),
        filter: {
          bereiche: [...w.querySelectorAll(".vlf-filter select.inp:not(.vlf-einheit) option")].map((x) => x.value),
          person: !!w.querySelector(".vlf-filter input.inp:not(.vlf-such)"),
          periode: [...w.querySelectorAll(".vlf-filter select.vlf-einheit option")].map((x) => x.value),
          suche: !!w.querySelector(".vlf-filter input.vlf-such"),
          archiv_knopf: [...w.querySelectorAll(".vlf-filter button.btn-ghost")].length,
        },
        gefiltert: n((w.querySelector(".vlf-zahl") || {}).innerText).slice(0, 120),
        tage: [...w.querySelectorAll(".dayblk .dayname")].slice(0, 6).map((d) => n(d.innerText).slice(0, 80)),
        zeilen: document.querySelectorAll(".vlf-e").length,
      };
    }, null, 30);
    if (!grund0) {
      return { statut: "FAIL", lu: { navigation: wo },
        grund: "l ecran Verlauf est atteint mais ne rend ni ses compteurs ni sa barre de filtres (.vlf .vlf-filter) en 30 s" };
    }
    if (!grund0.zeilen) {
      return { statut: "FAIL", lu: { erste_lesung: grund0 },
        grund: "le journal global ne rend AUCUNE ligne (.vlf-e) : la campagne des quatorze jours en a pourtant ecrit, l ecran ne les montre pas" };
    }

    // ON EXERCE UN FILTRE : le compte doit bouger. Un filtre qui ne filtre pas
    // se lit comme un ecran sain.
    //
    // MAIS LE COMPTE NE SE PREND PAS SUR LES LIGNES RENDUES. `VerlaufView.jsx`
    // l.252 et l.364 : `limit = 150`, et `gefiltert.slice(0, limit)`. Apres
    // quatorze jours de campagne, la lecture sans filtre rend 150 lignes ; si
    // le domaine choisi en compte lui aussi plus de 150, la lecture filtree en
    // rend 150 elle aussi, et l egalite des DEUX PLAFONDS se lisait comme
    // « il ne filtre rien » sur un filtre parfaitement sain. Le compte REEL est
    // deja a l ecran, dans le `<b>` de `.vlf-zahl` (l.494) : c est lui qu on
    // lit, et le nombre de lignes rendues ne sert plus qu au rapport.
    const zaehlen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".vlf .vlf-zahl b");
      const roh = n(b && b.innerText);
      const m = roh.match(/\d+/);
      return {
        echt: m ? parseInt(m[0], 10) : null,
        // « 500+ » : la fenetre vive est PLEINE, le compte n est qu un plancher.
        boden: /\+/.test(roh),
        roh,
        gerendert: document.querySelectorAll(".vlf-e").length,
      };
    });
    // 09.10.2026 : sous la JosanWahl, les options des deux listes ne sont pas
    // dans le DOM ferme ; elles se lisent dans leur feuille, ici, avant tout
    // geste (la premiere lecture les trouvait vides et le geste sortait FAIL
    // « pas les filtres que la fiche nomme »).
    if (await vlfJw(page)) {
      const per = await wahlOptionenLesen(page, VLF_ZEITRAUM_ANKER);
      grund0.filter.periode = per.ok ? (per.optionen || []).map((x) => String(x.text || "").trim()) : [];
      grund0.filter.bereiche = ["", ...(await vlfBereiche(page))];
    }
    await vlfZeitraum(page, "alle");
    // La recherche libre est remise a vide : si l ecran est reste monte depuis
    // un autre geste de ce lot, une aiguille oubliee dans ce champ ferait lire
    // « sans filtre » une liste deja filtree.
    await setzeWert(page, ".vlf-filter input.vlf-such", "");
    await warten(900);
    let ohneFilter = await zaehlen();

    // LE PLANCHER NE TOMBE PAR AUCUN FILTRE. Second tour du 17.09 : la fenetre
    // vive etait PLEINE, les deux comptes se lisaient « 500+ » / « 4+ », et le
    // verdict BLOCKED, juste, s arretait la. Or le « + » ne tient pas au
    // filtre : `eintraegeAnzeige(gefiltert.length, voll && !mitArchiv)`
    // (VerlaufView.jsx l.495) — `voll` est l etat de la FENETRE, pris sur la
    // liste brute (zaehler.js l.23-28, l.280), et seul `mitArchiv` l eteint.
    // Ni le domaine, ni la personne, ni la periode, ni la recherche ne
    // ramenent donc le compte sous le plancher. Le seul geste qui rende un
    // compte ENTIER est « 🗄 Archiv einblenden », l unique bouton de la barre
    // de filtres (l.481-485), que la fiche nomme (« archives depliables
    // au-dela de 500 entrees »). On le clique quand le compte est un plancher,
    // on mesure, et on le replie a la fin : c est un etat d ecran, rien n est
    // ecrit.
    const archivKnopf = () => page.evaluate(() => {
      const b = document.querySelector(".vlf-filter button.btn-ghost");
      return b ? { knopf_da: true, an: /\bon\b/.test(String(b.className)) } : { knopf_da: false, an: null };
    });
    const archivSchalten = () => page.evaluate(() => {
      const b = document.querySelector(".vlf-filter button.btn-ghost");
      if (!b) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    });
    const archiv = { ...(await archivKnopf()), versucht: false, geklickt: false, wieder_zu: null };
    if (ohneFilter.boden && archiv.knopf_da && !archiv.an) {
      archiv.versucht = true;
      archiv.geklickt = await archivSchalten();
      const an = await abwarten(page, () => {
        const b = document.querySelector(".vlf-filter button.btn-ghost");
        return b && /\bon\b/.test(String(b.className)) ? { an: true } : null;
      }, null, 10);
      archiv.an = !!an;
      await warten(1200);
      ohneFilter = await zaehlen();
    }
    // Les domaines offerts se relisent APRES : archive depliee, `domaenen`
    // sort de `quelle`, qui inclut desormais l archive (l.339-341).
    // Sous la JosanWahl, le domaine est son libelle « <pictogramme> <mot> ».
    const bereiche = await vlfBereiche(page);
    const domaene = bereiche[0] || "";
    let mitFilter = ohneFilter;
    if (domaene) {
      await vlfBereichSetzen(page, domaene);
      await warten(1500);
      mitFilter = await zaehlen();
      await vlfBereichSetzen(page, "");
      await warten(600);
    }
    // ET LA RECHERCHE LIBRE, SUR LES LIGNES DE CE LOT : la marque isole ce
    // que ce lot a lui-meme ecrit (Betreff du Nachtrag, motif d une
    // Richtigstellung, message du canal) ; `verlaufSuchen` (konsequenzen.js)
    // la cherche dans l action, le motif, la reference et les valeurs
    // avant/apres. Un compte qui ne bouge pas sous une aiguille aussi etroite
    // serait une recherche morte.
    await setzeWert(page, ".vlf-filter input.vlf-such", MARKE);
    await warten(1500);
    const mitSuche = await zaehlen();
    await setzeWert(page, ".vlf-filter input.vlf-such", "");
    await warten(600);
    // ON REPLIE CE QU ON A DEPLIE, INCONDITIONNELLEMENT, avant tout verdict.
    if (archiv.geklickt) {
      await archivSchalten();
      archiv.wieder_zu = !!(await abwarten(page, () => {
        const b = document.querySelector(".vlf-filter button.btn-ghost");
        return b && !/\bon\b/.test(String(b.className)) ? { zu: true } : null;
      }, null, 10));
    }

    const lu = {
      navigation: wo, erste_lesung: grund0, archiv,
      filter_probe: { domaene, ohne_filter: ohneFilter, mit_filter: mitFilter, mit_suche: { marke: MARKE, ...mitSuche },
        gemessen_an: ".vlf-zahl b (compte reel, archive depliee quand la fenetre vive est pleine), jamais le nombre de .vlf-e rendus (plafonne a 150)" },
      domaenen_angeboten: bereiche,
    };
    if (!grund0.filter.suche || !grund0.filter.periode.length || !(grund0.filter.bereiche || []).length) {
      return { statut: "FAIL", lu,
        grund: "l ecran rend des lignes mais pas les filtres que la fiche nomme (domaine, personne, periode, recherche libre)" };
    }
    if (!domaene) {
      return { statut: "FAIL", lu,
        grund: "le select de domaine n offre aucun domaine (seule l option « alle Bereiche ») alors que le journal rend des lignes : les domaines sortent des donnees (VerlaufView.jsx l.339-341), il devrait y en avoir" };
    }
    if (ohneFilter.echt == null || mitFilter.echt == null || mitSuche.echt == null) {
      return { statut: "BLOCKED", lu,
        grund: `le compte reel des entrees (.vlf-zahl) ne se lit pas (« ${ohneFilter.roh} » / « ${mitFilter.roh} » / « ${mitSuche.roh} ») : sans lui, seul le nombre de lignes RENDUES resterait, et il est plafonne a 150 — il ne peut pas dire si un filtre filtre` };
    }
    if (ohneFilter.boden || mitFilter.boden || mitSuche.boden) {
      return { statut: "BLOCKED", lu,
        grund: `la fenetre vive du journal est PLEINE et le compte reste un plancher (« ${ohneFilter.roh} » / « ${mitFilter.roh} » / « ${mitSuche.roh} ») ${archiv.knopf_da
          ? (archiv.versucht
            ? "malgre le clic sur « 🗄 Archiv einblenden » (le bouton n a pas pris la classe « on », ou le « + » ne tombe pas avec l archive : VerlaufView.jsx l.495)"
            : "alors que l archive etait deja depliee a l arrivee")
          : "et l ecran n offre aucun bouton « 🗄 Archiv einblenden » (archiv.length = 0 : 500 entrees vives, rien encore archive)"} : deux planchers ne se comparent pas, ni dans un sens ni dans l autre` };
    }
    if (mitFilter.echt === ohneFilter.echt && ohneFilter.echt > 0) {
      return { statut: "FAIL", lu,
        grund: `le filtre de domaine « ${domaene} » laisse le compte REEL des entrees inchange (${ohneFilter.echt} avec et sans filtre, lu dans .vlf-zahl) : il ne filtre rien` };
    }
    if (mitSuche.echt === ohneFilter.echt && ohneFilter.echt > 0) {
      return { statut: "FAIL", lu,
        grund: `la recherche libre « ${MARKE} » laisse le compte REEL des entrees inchange (${ohneFilter.echt}) : elle ne filtre rien` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S62 · VERLAUF › RICHTIGSTELLUNG D UNE LIGNE.
  //
  //  Le droit suit celui de LIRE le journal (darfRichtigstellen). L ecran
  //  n offre le panneau que sur une ligne qui n est ni depassee ni elle-meme
  //  une correction : `.vlf-korr-akt` n existe que la. On ouvre le panneau, on
  //  remplit le MOTIF (obligatoire) et la VALEUR JUSTE (facultative), on
  //  valide, et on relit DEUX faits que la fiche promet :
  //    1. une NOUVELLE ligne portant `.vlf-korrektur` (« Korrektur einer
  //       früheren Eintragung ») ;
  //    2. la ligne d ORIGINE, intacte, qui porte desormais `.vlf-korrigiert`
  //       (« später korrigiert ») avec le motif.
  //  Le journal reste append-only : rien n est efface, et c est ce que ces
  //  deux classes prouvent.
  //
  //  ON NE CORRIGE QUE CE QUE CE LOT A ECRIT. Le journal est append-only : une
  //  Richtigstellung ne s enleve JAMAIS, l entree visee porte desormais
  //  « später korrigiert » avec le motif, et le profil qui l avait ecrite
  //  recoit une cloche. Jusqu au 17.09 cette recette prenait la PREMIERE ligne
  //  corrigeable venue — une ligne reelle de la campagne, choisie au hasard —
  //  et lui collait un motif MENSONGER (« le nom etait mal ecrit »). C etait
  //  defigurer sans retour un objet trouve dans le monde.
  //
  //  La ligne visee doit donc porter la MARQUE de ce lot. Celle qui l a
  //  toujours est `nachtrag_erfasst` : sa valeur « apres » est le Betreff du
  //  Nachtrag de ce meme lot (projekte/repository.js l.151-152, `nachher:
  //  neu.betreff`), et le Betreff porte MARKE. Sans elle, BLOCKED : la
  //  precondition se fabrique en jouant « teamleiter-nachtrag-einreichen »
  //  d abord, jamais en abimant une ligne du monde.
  //
  //  IDEMPOTENCE, POUR DE BON. Elle tient parce que la ligne visee est
  //  RETROUVEE, pas recomptee : signature (heure, domaine, action) + MARKE,
  //  relue avant CHAQUE geste sur une liste vive qui grossit. L index de
  //  position, lui, designait une autre ligne au moindre evenement arrive
  //  entre le releve et le clic. Le motif et la valeur restant stables, la
  //  porte reconnait le meme geste (`schonEingetragen`, verlauf/repository.js
  //  l.124-133) et rend `doppelt` sans ecrire une seconde ligne.
  // ============================================================
  "teamleiter-verlauf-richtigstellen": async (page, o) => {
    const wo = await zumBereich(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)", "verlauf");
    if (!wo.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: `l ecran Verlauf (vue « verlauf ») n est pas atteignable par le menu : ${wo.grund}` };
    }
    const bereit = await abwarten(page, () => (document.querySelector(".vlf .vlf-filter") ? { da: true } : null), null, 25);
    if (!bereit) return { statut: "FAIL", lu: { navigation: wo }, grund: "l ecran Verlauf ne rend pas sa barre de filtres en 25 s" };
    await setzeWert(page, ".vlf-filter select.vlf-einheit", "alle");
    // La recherche porte sur l action, le motif, la reference ET les valeurs
    // avant/apres (konsequenzen.js, `verlaufSuchen`) : la marque de ce lot y
    // est atteignable, et le plafond d affichage de 150 lignes ne peut plus
    // cacher la ligne visee.
    await setzeWert(page, ".vlf-filter input.vlf-such", MARKE);
    await warten(1200);

    const kandidat = await abwarten(page, (m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      for (const z of [...document.querySelectorAll(".vlf-e")]) {
        // LA MARQUE D ABORD : une ligne du monde n est jamais candidate.
        if (!n(z.innerText).includes(m)) continue;
        // Le panneau de correction n existe que sur une ligne corrigeable :
        // c est la classe qui le dit, pas le libelle du lien.
        if (!z.querySelector(".vlf-korr-akt")) continue;
        if (z.querySelector(".vlf-korrektur")) continue;
        return {
          zeit: n((z.querySelector(".vlf-zeit") || {}).innerText),
          bereich: n((z.querySelector(".vlf-dom") || {}).innerText),
          aktion: n((z.querySelector(".vlf-akt") || {}).innerText),
          schon_korrigiert: !!z.querySelector(".vlf-korrigiert"),
          text: n(z.innerText).slice(0, 220),
        };
      }
      return null;
    }, MARKE, 20);
    if (!kandidat) {
      const lage = await page.evaluate((m) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return {
          zeilen: document.querySelectorAll(".vlf-e").length,
          zeilen_mit_marke: [...document.querySelectorAll(".vlf-e")].filter((z) => n(z.innerText).includes(m)).length,
          korr_panels: document.querySelectorAll(".vlf-korr-akt").length,
          korrekturen: document.querySelectorAll(".vlf-korrektur").length,
        };
      }, MARKE);
      return { statut: "BLOCKED", lu: { navigation: wo, lage, marke: MARKE },
        grund: `aucune ligne du journal PORTANT LA MARQUE « ${MARKE} » n offre le panneau de Richtigstellung (.vlf-korr-akt). Cette recette ne corrige que ce que ce lot a lui-meme ecrit : une correction ne s enleve jamais, et defigurer une ligne reelle de la campagne serait une perte seche. ${lage.korr_panels ? "Le droit « darfRichtigstellen » est bien accorde (des panneaux existent sur d autres lignes) : " : "Aucun panneau de correction n est rendu du tout (droit refuse, ou lignes toutes deja corrigees) ; "}precondition a fabriquer : jouer « teamleiter-nachtrag-einreichen », qui inscrit « nachtrag_erfasst » avec le Betreff marque` };
    }

    // La signature de la ligne, qui la RETROUVE a chaque geste. L index de
    // position ne vaut rien sur une liste vive et triee par le temps.
    const SIG = { marke: MARKE, zeit: kandidat.zeit, bereich: kandidat.bereich, aktion: kandidat.aktion };
    const GRUND = `${MARKE} · Prüfeintrag dieser Bildschirmprobe — Richtigstellung zum Nachweis der Funktion.`;
    const RICHTIG = `${MARKE} · Prüfwert (Nachtrag dieser Probe)`;

    const oeffnen = await page.evaluate((s) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".vlf-e")].find((e) => n(e.innerText).includes(s.marke)
        && n((e.querySelector(".vlf-zeit") || {}).innerText) === s.zeit
        && n((e.querySelector(".vlf-dom") || {}).innerText) === s.bereich
        && n((e.querySelector(".vlf-akt") || {}).innerText) === s.aktion);
      const b = z && z.querySelector(".vlf-korr-akt button.linkbtn");
      if (!b) return { ok: false };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      b.click();
      return { ok: true, im_bild: r.top < innerHeight && r.bottom > 0 };
    }, SIG);
    if (!oeffnen.ok) {
      return { statut: "FAIL", lu: { kandidat }, grund: "la ligne marquee etait la au releve et son lien de Richtigstellung n a plus ete retrouve au clic (recherche par signature heure + domaine + action + marque)" };
    }
    const felder = await abwarten(page, (s) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".vlf-e")].find((e) => n(e.innerText).includes(s.marke)
        && n((e.querySelector(".vlf-zeit") || {}).innerText) === s.zeit
        && n((e.querySelector(".vlf-dom") || {}).innerText) === s.bereich
        && n((e.querySelector(".vlf-akt") || {}).innerText) === s.aktion);
      const ins = z ? [...z.querySelectorAll(".vlf-korr-akt input.inp")] : [];
      return ins.length >= 2 ? { felder: ins.length } : null;
    }, SIG, 10);
    if (!felder) {
      return { statut: "FAIL", lu: { kandidat },
        grund: "le panneau de Richtigstellung s ouvre sans ses deux champs (motif obligatoire, valeur juste) : .vlf-korr-akt input.inp introuvable" };
    }

    await page.evaluate(({ s, g, r }) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".vlf-e")].find((e) => n(e.innerText).includes(s.marke)
        && n((e.querySelector(".vlf-zeit") || {}).innerText) === s.zeit
        && n((e.querySelector(".vlf-dom") || {}).innerText) === s.bereich
        && n((e.querySelector(".vlf-akt") || {}).innerText) === s.aktion);
      const ins = z ? [...z.querySelectorAll(".vlf-korr-akt input.inp")] : [];
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      [[ins[0], g], [ins[1], r]].forEach(([el, v]) => {
        if (!el) return;
        el.focus(); setter.call(el, String(v));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
    }, { s: SIG, g: GRUND, r: RICHTIG });
    await warten(500);

    const eintragen = await page.evaluate((s) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".vlf-e")].find((e) => n(e.innerText).includes(s.marke)
        && n((e.querySelector(".vlf-zeit") || {}).innerText) === s.zeit
        && n((e.querySelector(".vlf-dom") || {}).innerText) === s.bereich
        && n((e.querySelector(".vlf-akt") || {}).innerText) === s.aktion);
      if (!z) return { ok: false, grund: "la ligne marquee n est plus retrouvee au moment de valider" };
      const b = z.querySelector(".vlf-korr-akt button.btn-ghost");
      if (!b) return { ok: false, grund: "aucun bouton de validation (.vlf-korr-akt button.btn-ghost)" };
      if (b.disabled) return { ok: false, grund: "bouton de validation ferme : le motif obligatoire n est pas pris" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true };
    }, SIG);
    if (!eintragen.ok) {
      return { statut: "BLOCKED", lu: { kandidat, felder }, grund: `la correction n a pas pu etre validee : ${eintragen.grund}` };
    }

    const toasts = await abwarten(page, () => {
      const t = [...document.querySelectorAll(".toasts [data-testid=toast]")]
        .map((x) => ({ typ: x.getAttribute("data-typ") || "", text: (x.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) }));
      return t.length ? t : null;
    }, null, 12) || [];
    await schreibungenAbwarten(page, 45);

    // LA RELECTURE : la ligne de correction, ET l originale qui la porte.
    const relu = await abwarten(page, (g) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zeilen = [...document.querySelectorAll(".vlf-e")];
      const korrektur = zeilen.find((z) => z.querySelector(".vlf-korrektur") && n(z.innerText).includes(g));
      const original = zeilen.find((z) => z.querySelector(".vlf-korrigiert") && n(z.querySelector(".vlf-korrigiert").innerText).includes(g));
      if (!korrektur && !original) return null;
      return {
        korrektur: korrektur ? { text: n(korrektur.innerText).slice(0, 300), wandel: n((korrektur.querySelector(".vlf-wandel") || {}).innerText).slice(0, 160) } : null,
        original: original ? { text: n(original.innerText).slice(0, 300), vermerk: n(original.querySelector(".vlf-korrigiert").innerText).slice(0, 200) } : null,
        korrekturen_gesamt: document.querySelectorAll(".vlf-korrektur").length,
      };
    }, GRUND, 35);

    const lu = { kandidat, toasts, relu };
    if (!relu) {
      const fehler = toasts.find((t) => t.typ === "err");
      return { statut: fehler ? "BLOCKED" : "FAIL", lu,
        grund: fehler
          ? `la porte a refuse la Richtigstellung : « ${fehler.text} »`
          : "aucune ligne de correction (.vlf-korrektur) et aucun renvoi sur l originale (.vlf-korrigiert) ne portent ce motif en 35 s : la correction n a pas ete inscrite au journal" };
    }
    if (!relu.korrektur) {
      return { statut: "FAIL", lu,
        grund: "l entree d origine porte bien « später korrigiert » mais AUCUNE nouvelle ligne .vlf-korrektur n est relue : le journal doit gagner une ligne, jamais en modifier une" };
    }
    if (!relu.original) {
      return { statut: "FAIL", lu,
        grund: "la ligne de correction est ecrite mais l entree d ORIGINE ne porte pas le renvoi .vlf-korrigiert avec le motif : les deux faits de la fiche ne tiennent pas ensemble" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S62 · BAUSTELLEN-POSTFACH — le dossier complet d un chantier.
  //
  //  Ecran du socle commun (STATS_BASE) : une LECTURE consolidee. La fiche
  //  nomme ce qu on doit y retrouver : LN et Rechnung, Tankbelege et
  //  consommation, materiel, photos, Ereignisse, communication. Chaque volet
  //  se reconnait a son PICTOGRAMME (`✅ ⛽ 📦 📷 ⟲ 💬`), qu aucune langue ne
  //  traduit.
  //
  //  On choisit une Baustelle DU MONDE (datensatz.json, jamais un nom en dur),
  //  on relit l en-tete (titre, client, adresse, periode), l equipe, et la
  //  liste des volets rendus. Un ecran atteint et relu est un PASS ; un ecran
  //  introuvable est un BLOCKED.
  // ============================================================
  "teamleiter-postfach": async (page, o) => {
    const wo = await zumBereich(page, o, "PLANUNG", "Baustellen-Postfach", "postfach");
    if (!wo.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: `l ecran Baustellen-Postfach (vue « postfach ») n est pas atteignable par le menu : ${wo.grund}. Il appartient pourtant au socle commun STATS_BASE (roles.js l.135)` };
    }
    // 09.10.2026, audit lot 1 : le selecteur de chantier est une JosanWahl
    // (BaustellenPostfach.jsx l.1056, `inp w-text`) ; `select.w-text` ne se
    // trouvait plus et le geste sortait BLOCKED « aucune Baustelle offerte ».
    // Ses options se lisent dans la feuille, et le choix se fait par le rang.
    const PF_WTEXT = ".plan-toolbar .jw.w-text";
    let pfOptionen = null;
    const bereit = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sel = document.querySelector(".plan-toolbar select.w-text");
      if (!sel) {
        const k = document.querySelector(".plan-toolbar .jw.w-text .jw-knopf");
        return k ? { hauswahl: true, gewaehlt: n((k.querySelector(".jw-wert") || {}).textContent) } : null;
      }
      return { optionen: [...sel.options].map((x) => n(x.text)).slice(0, 40), gewaehlt: sel.value };
    }, null, 30);
    if (bereit && bereit.hauswahl) {
      const r = await wahlOptionenLesen(page, PF_WTEXT);
      pfOptionen = r.ok ? (r.optionen || []).map((x, i) => ({ text: String(x.text || "").replace(/\s+/g, " ").trim(), i })) : [];
      bereit.optionen = pfOptionen.map((x) => x.text).slice(0, 40);
    }
    if (!bereit) {
      const leer = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return n((document.querySelector(".content .empty") || {}).innerText).slice(0, 200);
      });
      return { statut: "BLOCKED", lu: { navigation: wo, leer },
        grund: "l ecran est atteint mais ne rend pas son selecteur de chantier (.plan-toolbar select.w-text) en 30 s : aucune Baustelle n est offerte a ce compte" };
    }

    // Une Baustelle DU MONDE : on prend la premiere de datensatz.json que le
    // selecteur connaisse, et a defaut la premiere qu il offre.
    let ziel = null;
    for (const k of WELT_KEYS) {
      const nom = baustelleName(k);
      const opt = pfOptionen ? (() => {
        const o2 = pfOptionen.find((x) => x.text.includes(nom));
        return o2 ? { value: null, text: o2.text, i: o2.i } : null;
      })() : await page.evaluate((nm) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sel = document.querySelector(".plan-toolbar select.w-text");
        if (!sel) return null;
        const o2 = [...sel.options].find((x) => n(x.text).includes(nm));
        return o2 ? { value: o2.value, text: n(o2.text) } : null;
      }, nom);
      if (opt) { ziel = { ...opt, key: k, weltName: nom }; break; }
    }
    if (!ziel) {
      // Sous la JosanWahl, la premiere ligne de la feuille. Une liste sans
      // Baustelle n ecrit que « Keine Treffer » (valeur vide, l.1061) : le
      // dossier ne se relira alors pas, et le verdict plus bas le dit.
      const erste = pfOptionen ? (pfOptionen.length ? { value: null, text: pfOptionen[0].text, i: 0 } : null) : await page.evaluate(() => {
        const sel = document.querySelector(".plan-toolbar select.w-text");
        const o2 = sel && [...sel.options].find((x) => x.value);
        return o2 ? { value: o2.value, text: (o2.text || "").replace(/\s+/g, " ").trim() } : null;
      });
      if (!erste) {
        return { statut: "BLOCKED", lu: { navigation: wo, selecteur: bereit },
          grund: "le selecteur de chantier ne porte aucune option utilisable : aucun Baustellenkasten n existe dans le plan de ce compte" };
      }
      ziel = { ...erste, key: null, weltName: null };
    }
    if (pfOptionen) {
      const w = await waehlen(page, null, PF_WTEXT, ziel.i, { marke: "tl3-postfach-baustelle" });
      if (!w.ok) return { statut: "BLOCKED", lu: { navigation: wo, ziel, selecteur: bereit }, grund: `le chantier « ${ziel.text} » ne se choisit pas : ${w.grund}` };
    } else {
      await setzeWert(page, ".plan-toolbar select.w-text", ziel.value);
    }

    const dossier = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const kopf = document.querySelector(".ln-mgmt .ln-card .ln-card-t");
      if (!kopf) return null;
      const titre = n(kopf.innerText);
      if (t && !titre.includes(t)) return null;
      const volets = [...document.querySelectorAll("section.sec")].map((s) => ({
        ic: n((s.querySelector(".sec-n") || {}).innerText),
        titel: n((s.querySelector(".sec-t") || {}).innerText).slice(0, 80),
      })).filter((x) => x.ic);
      return {
        titel: titre.slice(0, 140),
        fakten: n((document.querySelector(".ln-mgmt .ln-card .ln-card-g") || {}).innerText).slice(0, 220),
        ln_chip: n((document.querySelector(".ln-mgmt .ln-card .wchip") || {}).innerText).slice(0, 80) || null,
        team: [...document.querySelectorAll(".ln-mgmt .ln-card .team-pill")].map((p) => n(p.innerText).slice(0, 60)).slice(0, 15),
        volets,
        download_knopf: !!document.querySelector(".ln-mgmt .ln-card .kf-lt-akt button"),
      };
    }, ziel.weltName ? ziel.weltName.split(" ")[0] : null, 30);

    if (!dossier) {
      return { statut: "FAIL", lu: { navigation: wo, ziel, selecteur: bereit },
        grund: `le chantier « ${ziel.text} » a ete choisi et aucune carte de dossier (.ln-mgmt .ln-card .ln-card-t) ne se relit en 30 s` };
    }
    // La fiche nomme les volets par leur matiere ; on exige au minimum ceux qui
    // existent toujours : LN & Rechnung, Kraftstoff, Material, Fotos,
    // Ereignisse, Kommunikation.
    const erwartet = ["✅", "⛽", "📦", "📷", "⟲", "💬"];
    const ic = dossier.volets.map((v) => v.ic);
    const fehlen = erwartet.filter((x) => !ic.includes(x));
    const lu = { navigation: wo, ziel, dossier, fehlende_volets: fehlen };
    if (fehlen.length) {
      return { statut: "FAIL", lu,
        grund: `le dossier du chantier ne rend pas tous les volets que la fiche nomme : manquent ${fehlen.join(" ")} (relevé des pictogrammes de section, indépendant de la langue)` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S62 · BESTÄTIGUNGEN (unbest) — surveiller, sans signer.
  //
  //  L ecran `unbest` est dans sa matrice ; l ECRITURE (confirmer
  //  stellvertretend) appartient au domaine `bestaetigung`, dont le standard
  //  (master, chefin, einsatzleiter, roles.js l.708) n inclut PAS le
  //  Teamleiter. Le board LIT ce reglage (App.jsx l.3294) : sans lui, il rend
  //  la ligne « ⛔ » qui NOMME le domaine et ses detenteurs, le bouton « Alle
  //  erinnern » n existe pas, et « Rückmeldung erfassen » est ferme AVEC son
  //  motif dans son `title`.
  //
  //  Les DEUX etats sont fideles a la fiche, et la recette les relit tous les
  //  deux : sans le domaine, elle prouve la surveillance et le refus motive ;
  //  avec le domaine (si la Geschäftsführung l a accorde), elle prouve que les
  //  commandes apparaissent. Elle ne SIGNE jamais a la place d un homme, et
  //  elle ne clique pas le lien WhatsApp, qui sortirait de l application.
  // ============================================================
  "teamleiter-unbest-board": async (page, o) => {
    const wo = await zumBereich(page, o, "KOMMUNIKATION", "Bestätigungen", "unbest");
    if (!wo.ok) {
      return { statut: "BLOCKED", lu: { navigation: wo },
        grund: `l ecran Bestätigungen (vue « unbest ») n est pas atteignable par le menu : ${wo.grund}` };
    }
    const board = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const ub = document.querySelector(".ub");
      if (!ub) return null;
      const sec = [...ub.querySelectorAll("section.sec")];
      if (!sec.length) return null;
      const erste = sec[0];
      return {
        kopf: n((erste.querySelector(".sec-t") || {}).innerText).slice(0, 140),
        sektionen: sec.map((s) => ({ ic: n((s.querySelector(".sec-n") || {}).innerText), titel: n((s.querySelector(".sec-t") || {}).innerText).slice(0, 110) })),
        // Le refus du domaine : la ligne « ⛔ », qui nomme qui detient le droit.
        refus: (() => { const h = [...erste.querySelectorAll(".sec-b .hint")].find((x) => n(x.innerText).startsWith("⛔")); return h ? n(h.innerText).slice(0, 260) : null; })(),
        alle_erinnern: !!erste.querySelector(".sec-act button.btn-dark"),
        zeilen: [...ub.querySelectorAll(".ub-row")].slice(0, 20).map((r) => ({
          name: n((r.querySelector(".ub-name") || {}).innerText).slice(0, 80),
          meta: n((r.querySelector(".ub-meta") || {}).innerText).slice(0, 180),
          ueberfaellig: /(^|\s)late(\s|$)/.test(String(r.className)),
          relance_chip: (() => { const c = r.querySelector(".kf-chip"); return c ? { text: n(c.innerText).slice(0, 60), klasse: String(c.className) } : null; })(),
          // TROIS ETATS, JAMAIS DEUX. `!!({}).disabled` vaut `false`, donc un
          // bouton ABSENT se lisait exactement comme un bouton OUVERT, et
          // l absence de la commande devenait un droit accorde (le garde-fou
          // qui cache le manque). « Il n y a pas de bouton » et « le bouton
          // refuse » sont deux faits differents, et le second est celui que la
          // fiche promet.
          ...(() => {
            const eb = r.querySelector(".ub-btns button.btn-ghost");
            return {
              knopf_da: !!eb,
              knopf_zu: !!eb && !!eb.disabled,
              knopf_offen: !!eb && !eb.disabled,
              erfassen_titel: (eb && eb.getAttribute("title")) || null,
            };
          })(),
          // `wartend` (offen + unsicher + neu zu bestätigen) se lit dans les
          // pastilles de la ligne : `.ub-chip.rot` et `.ub-chip.orange`. Le
          // refus, lui, porte `rot2`, qui n est pas une attente.
          wartend_chips: r.querySelectorAll(".ub-name .ub-chip.rot, .ub-name .ub-chip.orange").length,
          whatsapp: !!r.querySelector("a.btn-wa"),
          // L AUTRE MOITIE DE LA REGLE. Depuis le 17.09 (UnbestaetigtBoard.jsx
          // l.422-426), une ligne qui attend rend SOIT le lien `a.btn-wa`
          // (l homme a un numero) SOIT « ⚠ kein Telefon » : un `span.fns`
          // portant un `title` (l infobulle « Ohne Telefon oder E-Mail … »),
          // dans la meme `.ub-btns`. On le lit par sa classe et son attribut,
          // jamais par le mot traduit. Un homme sans telephone n est pas un
          // defaut du board : la fiche ne promet un message que « s il a un
          // numero », et le vide se DIT au lieu de se taire.
          kein_telefon: !!r.querySelector(".ub-btns span.fns[title]"),
        })),
        leer_zeile: (() => { const h = [...erste.querySelectorAll(".sec-b .hint")].find((x) => n(x.innerText).startsWith("✓")); return h ? n(h.innerText).slice(0, 200) : null; })(),
      };
    }, null, 30);

    if (!board) {
      const keineWoche = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return n((document.querySelector(".content") || document.body).innerText).slice(0, 220);
      });
      return { statut: "BLOCKED", lu: { navigation: wo, ecran: keineWoche },
        grund: "l ecran Bestätigungen est atteint mais ne rend aucun board (.ub) en 30 s : l app n a probablement aucune semaine courante a montrer (KeineWoche, App.jsx l.3294)" };
    }

    // Le droit se lit sur un bouton QUI EXISTE et qui est OUVERT, jamais sur
    // l absence d un bouton.
    const ohneKnopf = board.zeilen.filter((z) => !z.knopf_da);
    // Une ligne qui attend est MUETTE seulement si elle ne rend NI le lien de
    // relance NI l avertissement « kein Telefon » : les deux sont l etat
    // legitime de la fiche, chacun pour son homme.
    const wartende = board.zeilen.filter((z) => z.wartend_chips > 0);
    const mitLink = wartende.filter((z) => z.whatsapp).map((z) => z.name);
    const ohneTelefon = wartende.filter((z) => !z.whatsapp && z.kein_telefon).map((z) => z.name);
    const stumm = wartende.filter((z) => !z.whatsapp && !z.kein_telefon);
    const darfSchreiben = board.alle_erinnern || board.zeilen.some((z) => z.knopf_offen);
    const lu = { navigation: wo, board, darf_stellvertretend: darfSchreiben,
      zeilen_ohne_knopf: ohneKnopf.length, zeilen_ohne_relance: stumm.length,
      relance: { wartend: wartende.length, mit_link: mitLink, kein_telefon: ohneTelefon, stumm: stumm.map((z) => z.name) } };

    if (!board.zeilen.length && !board.leer_zeile) {
      return { statut: "FAIL", lu,
        grund: "le board ne rend ni ligne de Mitarbeiter (.ub-row) ni la phrase « tout le monde a confirme » : il ne dit rien de l etat des confirmations" };
    }
    // TOUT LE MONDE A CONFIRME : il n y a alors aucune ligne, donc aucun bouton
    // dont la fermeture pourrait dire le droit. L ecran ne ment pas, il n a
    // simplement rien a surveiller, et c est un etat du MONDE, pas un defaut.
    if (!board.zeilen.length && board.leer_zeile) {
      return { statut: "PASS", lu: { ...lu, warum: "aucun Mitarbeiter en attente : le board rend la phrase « tous ont confirme », relue telle quelle" } };
    }
    // LE REFUS DOIT EXISTER POUR POUVOIR SE DIRE. Le bouton « Rückmeldung
    // erfassen » est rendu SANS CONDITION (UnbestaetigtBoard.jsx l.379-382) :
    // il refuse et il dit pourquoi dans son `title`. S il disparait — il l a
    // deja fait, le commentaire « S38 : le bouton NE DISPARAIT PLUS » le dit —
    // la fiche n est plus tenue, et ce n est pas un droit accorde.
    if (ohneKnopf.length) {
      return { statut: "FAIL", lu,
        grund: `${ohneKnopf.length} ligne(s) du board sur ${board.zeilen.length} ne rendent AUCUN bouton « Rückmeldung erfassen » (.ub-btns button.btn-ghost) : la fiche promet un bouton qui refuse ET qui nomme son motif, pas un bouton qui disparait. Premiere ligne concernee : « ${ohneKnopf[0].name} »` };
    }
    if (!darfSchreiben && !board.refus) {
      return { statut: "FAIL", lu,
        grund: "le domaine `bestaetigung` n est pas accorde a ce profil (les commandes existent et sont toutes fermees) et l ecran ne rend pas la ligne « ⛔ » qui nomme le domaine et ses detenteurs : le refus est muet, alors que la fiche promet qu il se dit" };
    }
    // LA SURVEILLANCE A SA COMMANDE : sur toute ligne qui attend encore une
    // reponse (`z.wartend > 0`, l.422), l ecran rend le lien de relance quand
    // l homme a un numero, et l avertissement « ⚠ kein Telefon » sinon. Une
    // ligne qui n a ni l un ni l autre est la seule qui contredise la fiche.
    if (stumm.length) {
      return { statut: "FAIL", lu,
        grund: `${stumm.length} ligne(s) portent des pastilles d attente (offen / unsicher / neu zu bestätigen) et ne rendent NI lien de relance (a.btn-wa) NI avertissement « kein Telefon » (.ub-btns span.fns[title]) : la fiche donne au Teamleiter de quoi relancer ce qu il surveille, ou lui dit pourquoi il ne le peut pas. Premiere ligne concernee : « ${stumm[0].name} » (${stumm[0].meta})` };
    }
    if (darfSchreiben) {
      // Le domaine a ete accorde : les commandes existent, et c est l autre
      // moitie de la fiche. On les RELIT, on ne les actionne pas : signer a la
      // place d un homme n est pas le geste de cette fonction.
      return { statut: "PASS", lu: { ...lu, warum: "le domaine `bestaetigung` a ete accorde a ce profil (Schreibrechte) : les commandes de confirmation stellvertretend sont rendues et relues, jamais actionnees" } };
    }
    return { statut: "PASS", lu: { ...lu, warum: "etat nominal de la fiche : le Teamleiter LIT le board (qui n a pas confirme, depuis quand, le rang de la relance) et le refus d ecriture nomme le domaine `bestaetigung` et ses detenteurs" } };
  },
};
