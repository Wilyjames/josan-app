// ============================================================
//  BLOC BE · lohn · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S66  lohn-monat-ouvrir  Lohn-Monat › ouvrir le mois, déplier une ligne
//   S66  lohn-export-pdf  Lohn-Monat › Export PDF (Premium)
//   S66  lohn-export-excel  Lohn-Monat › Export Excel (Premium)
//   S67  lohn-export-csv  Lohn-Monat › Export CSV
//   S67  lohn-export-datev  Lohn-Monat › Export DATEV
//   S67  lohn-freigeben  Lohn-Monat › Lohn freigeben (par salarié)
//   S68  lohn-freigabe-zurueck  Lohn-Monat › Freigabe zurücknehmen
//   S68  lohn-pruefassistent  Lohn-Monat › Prüfassistent (le panneau des anomalies)
//   S68  lohn-klaerung-anlegen  Klärung › Fall anlegen (« Klärung erforderlich »)
//   S69  lohn-klaerung-fragen  Klärung › poser la question à l'Einsatzleitung (« Frage gesendet »)
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les dix gestes.
//
//  1. TOUT SE PASSE SUR UN SEUL ECRAN, ET IL A DES ONGLETS. « Lohn
//     (automatisch) » (vue `lohnauto`, LohnBereich.jsx) porte une barre
//     `.plan-toolbar .seg2` de sept boutons : Lohn-Monat, Mitarbeiter-Verlauf,
//     Nachweis, Buero, Abzuege, Klaerung, Konditionen. Huit gestes vivent sur
//     le premier, deux sur le sixieme. Le libelle de ces boutons passe par
//     tt() : on vise donc le RANG, et on ne conclut qu apres avoir vu la
//     marque de l ecran vise (`.lohn-pruef` + `.mp` pour le mois, `.lohn-klr`
//     pour la Klaerung). Un onglet clique n est pas un onglet atteint.
//
//  2. LA LANGUE N EST JAMAIS UNE PREUVE. Les quatre boutons d export disent
//     « PDF », « Excel », « CSV », « DATEV » — mais ils passent tous par tt()
//     comme le reste. On les prend donc par leur RANG dans la seule barre
//     `.sec-act.kf-lt-akt` qui contienne le selecteur de mois `.mp`
//     (LohnBereich.jsx : `<div className="mp">` puis les quatre `button.btn`,
//     dans cet ordre). Les classes, elles, ne se traduisent pas :
//       · la ligne d un homme      → `tr.lm-row`, son detail `tr.lm-det`
//       · sa colonne d action      → `td.lohn-zeile-akt`
//       · « freigegeben »          → `.wchip.green` DANS cette cellule
//       · le cadenas documentaire  → `.wchip.red` DANS cette cellule
//       · le Pruefassistent        → `section.sec.lohn-pruef`, chip `.kf-chip`
//       · la Klaerung              → `.lohn-klr`, carte `.uk-karte.klr-fall`
//       · la boite de la maison    → `.modal-bg .modal.frage-box`
//       · un toast                 → `[data-testid="toast"]`, `data-typ`
//     Les emojis (💶 ↩ 🔒 ⚖ 📨) ne se traduisent pas non plus : ils servent
//     d appoint, jamais d autorite seule.
//
//  3. UN STATUT SE LIT DANS SA PASTILLE. « freigegeben » se prouve par le
//     jeton `.wchip.green` de la cellule d action, JAMAIS par la presence du
//     bouton « ↩ Freigabe zuruecknehmen » qui PROPOSE la reprise. Et la
//     reprise se prouve par la DISPARITION de ce jeton apres l avoir vu
//     present, plus le RETOUR du bouton « 💶 » : une absence seule ne prouve
//     rien, puisqu elle est aussi l etat de depart.
//
//  4. ON MESURE L EFFET, JAMAIS LE CLIC. Trois gestes passent par la boite de
//     la maison (`frage()`) : la Freigabe, sa reprise (motif obligatoire) et
//     le DATEV quand des lignes restent sans Freigabe. Le clic sur le bouton
//     de la ligne n ouvre qu une question ; chaque geste repond DANS la boite,
//     puis relit la ligne jusqu a ce que le fait paraisse.
//
//  5. UN FICHIER QUI SORT EST UN EFFET QUI SE MESURE. Les quatre exports ne
//     laissent rien a l ecran du Lohn sauf un toast : le Verlauf, ou la ligne
//     « Export: … » s ecrit, n est PAS dans les vues du profil `lohn`
//     (roles.js:266). On pose donc avant le clic un ENREGISTREUR PASSIF sur
//     `URL.createObjectURL` et sur `HTMLAnchorElement.prototype.click` : les
//     deux enveloppes appellent l original avec les memes arguments et rendent
//     son resultat — le geste n est pas modifie, il est seulement VU. Ce qu on
//     en tire est le fichier lui-meme : sa taille, son type, son nom, et pour
//     les deux CSV la premiere ligne du texte (l en-tete `Mitarbeiter;…` du
//     CSV du mois, `Personalnummer;Name;…` du DATEV). C est la seule surface
//     ou ce profil peut RELIRE ce qui vient de sortir de la maison.
//     (jsPDF n appelle pas `a.click()` mais envoie un MouseEvent : le PDF se
//     relit donc par son Blob `application/pdf`, pas par son nom de fichier.)
//
//  6. L ORDRE DES GESTES EST CELUI DES PAGES, et il ne fait foi pour RIEN.
//     `be-lauf.mjs` trie les fonctions d un profil par page du PDF : S66 → S69.
//     Mais `--nur-offen` saute les gestes deja PASS : un geste qui compterait
//     sur l objet pose par son voisin travaillerait alors sur un objet DU
//     MONDE. Chaque geste fabrique donc sa propre precondition, ou rend
//     BLOCKED en la nommant. Aucun ne reprend, n ecrase ni ne referme un objet
//     TROUVE a l ecran.
//
//  7. CE QUE CE LOT A LE DROIT DE DEFAIRE — ET CE QU IL LAISSE VRAIMENT
//     DERRIERE LUI (ordre du 13.09 : « ne pas effacer les donnees de test »).
//     Le staging porte la campagne VT2609 : quinze hommes, leurs Schichten,
//     leurs decisions de paie. Une recette ne defait QUE ce qu elle a
//     fabrique elle-meme, a l instant, sous sa propre marque.
//      · LA FREIGABE. `lohn-freigeben` la POSE puis la REPREND lui-meme, sur
//        le meme rang et le meme nom, sur TOUS ses chemins de sortie — PASS
//        comme FAIL. `lohn-freigabe-zurueck` pose la sienne et la reprend :
//        c est sa fonction. Aucun des deux ne touche une ligne deja verte
//        trouvee a l ecran ; quand aucune Freigabe ne peut etre POSEE, le
//        geste rend BLOCKED avec le motif de la porte. Quand la reprise de
//        menage echoue, le geste rend FAIL et NOMME le residu : une Freigabe
//        laissee en place verrouille la paie d un homme de la campagne.
//      · CE QUE LE LOT NE SAIT PAS, ET QUI EST DIT ICI FAUTE DE POUVOIR ETRE
//        EMPECHE. L ecran ne distingue pas une ligne SANS enregistrement de
//        Freigabe d une ligne dont la campagne avait DEJA repris la sienne :
//        les deux n ont pas de pastille verte (LohnBereich.jsx:1072). Poser
//        puis reprendre ramene bien le statut a `zurueckgenommen`, mais
//        `freigegebenVon/freigabeTs` et `freigabeZurueckVon/Ts/Grund` portent
//        ensuite le nom de la sonde (repository.js:521-531,556-559). C est le
//        seul residu du lot sur une decision de paie, et il n a pas de
//        contournement d ecran.
//      · LE CAS DE KLAERUNG. Il porte une marque STABLE (`BE-LOHN-S68`), pas
//        l heure du lancement : un rejeu RETROUVE le cas d hier au lieu d en
//        ouvrir un de plus. Tant qu il est ouvert, il retient la Freigabe du
//        mois et le Monatsabschluss pour TOUT LE MONDE
//        (klaerung.js#offeneFaelleImMonat). C est le comportement promis par
//        l application, mais c est bien un residu DU LOT : le geste le DIT
//        dans son `lu`, et il rend BLOCKED plutot que d en ouvrir un second.
//        On le referme dans le lot lohn-2 (geklaert, puis « fuer Lohn
//        freigegeben »), ou a la main par « ✕ Fall verwerfen ».
//
//  8. UN SEUL MOIS, ET ON LE VERIFIE AVANT CHAQUE GESTE. Tout ce lot travaille
//     sur `MONAT_SOLL` — le mois de `TAG_ISO`, l horloge que le lanceur pose
//     (2026-10). `zumMonat` n atteint pas seulement l onglet : il LIT la cle du
//     selecteur (`title` de `.mp-l`) et, si elle differe, ramene la barre par
//     ses fleches avant de rendre la main. Sans cela, le va-et-vient du geste
//     S66 pouvait laisser la barre sur septembre — un mois clos et deja paye —
//     et les sept gestes suivants auraient exporte, libere puis repris la paie
//     de CE mois-la sans que rien ne le dise. La visite de septembre reste une
//     LECTURE, et le geste S66 rend FAIL s il n en revient pas.
//
//  9. LA RECHERCHE EST GLOBALE AU MODULE, ET ELLE SE VIDE. `suche` vit dans
//     LohnBereich et vaut « pour tous les domaines du Lohn » ; l aiguillage du
//     Pruefassistent la REMPLIT avec un nom (`zielOeffnen`, LohnBereich.jsx :
//     `if (z.lohnSeg) { setSeg(...); if (z.name) setSuche(z.name); }`) et rien
//     ne la remet a zero, puisque le module reste monte. Le geste suivant
//     lirait un tableau et une liste de cas filtres sur ce nom, et conclurait a
//     une absence. `zumLohn` la vide donc au debut de CHAQUE geste, et verifie
//     par une SECONDE lecture qu elle est vide.
// ============================================================
import {
  warten, maName, DATENSATZ, schreibungenAbwarten, hatBetrag, zahl,
} from "../_vt2609-kampagne.mjs";
import { naviZu, evaluateGeduldig } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";
// 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : la
// phase de verwaltung-1/-2, la garde d hote des lots master. Voir
// `klaerungFragenImFenster` en fin de fichier.
import { SCHLUSS_PHASE } from "./_verwaltung-gemeinsam.mjs";
import { stagingWache } from "./_master-gemeinsam.mjs";

/** L heure de CE lancement. Elle DATE les motifs ecrits par le lot ; elle ne
 *  sert JAMAIS a retrouver un objet — voir `MARKE` juste dessous. */
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
/** LA MARQUE DU LOT, ET ELLE EST STABLE.
 *
 *  Elle etait horodatee (`BE-LOHN 1007-…`), donc differente a chaque
 *  lancement : un cas de Klaerung pose hier n etait jamais retrouve, et chaque
 *  rejeu en ouvrait un de plus. Or un cas ouvert RETIENT la Freigabe et le
 *  Monatsabschluss du mois pour tout le monde (klaerung.js#offeneFaelleImMonat)
 *  — N lancements auraient ferme octobre N fois. La marque ne bouge donc plus :
 *  un rejeu RETROUVE l objet du lot au lieu d en fabriquer un second. */
const MARKE = "BE-LOHN-S68";
/** Le jour du lauf BE : l horloge de la page y est posee par le lanceur. */
const TAG_ISO = "2026-10-07";
/** Le seul mois sur lequel ce lot agit (voir le point 8 de l en-tete). */
const MONAT_SOLL = TAG_ISO.slice(0, 7);
/** Le motif des reprises de menage : celles qui defont ce que le lot vient de
 *  poser, jamais une decision trouvee au dossier. */
const MOTIV_AUFRAEUMEN = `${MARKE} (${LAUF}) : Ruecknahme der Freigabe, die diese Probe soeben selbst gesetzt hat.`;

// ------------------------------------------------------------
//  Les outils de ce lot. Tout ce qui lit vise une classe, jamais un mot.
// ------------------------------------------------------------

/** Une lecture de page qui survit a une navigation (REZEPTE, lecon du 11.09 :
 *  « Execution context was destroyed » n est pas un defaut de l app). */
const ev = (page, fn, ...args) => evaluateGeduldig(page, fn, ...args);

/** Attend qu une lecture de page devienne vraie ; rend la derniere valeur lue.
 *  §7.7 du contrat : on attend le FAIT, pas une duree. */
async function bisWahr(lire, pruefen, sekunden = 20, pas = 400) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte };
    if (Date.now() > fin) return { ok: false, wert: letzte };
    await warten(pas);
  }
}

/** Les toasts visibles, du plus ancien au plus recent (App.jsx : `.toasts`). */
const toastsLesen = (page) => ev(page, () => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ text: (t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));

/** Les cles (`typ|texte`) des toasts DEJA a l ecran. A photographier JUSTE
 *  AVANT un geste : un refus qui brule encore quand on clique n est pas le
 *  refus de ce clic-ci. Sans cette photo, le motif rendu pour le candidat N+1
 *  etait celui du candidat N — « un refus exige son motif » devenait « un
 *  refus exige le motif de quelqu un d autre ». */
async function toastsMarke(page) {
  let l = [];
  try { l = await toastsLesen(page); } catch { l = []; }
  return new Set(l.filter((t) => t.text).map((t) => t.typ + "|" + t.text));
}

/** Guette les toasts jusqu a `sekunden` : rend TOUS ceux vus (dedoublonnes),
 *  et dit si l un d eux est une erreur. Un toast ne dure que quelques
 *  secondes : une lecture unique trop tard ne voit rien, et ce silence ne
 *  serait pas une preuve. `vorher` (un `Set` rendu par `toastsMarke`) ecarte
 *  ceux qui etaient deja la : ce sont les toasts d un autre geste. */
async function toastsSammeln(page, sekunden = 8, vorher = null) {
  const fin = Date.now() + sekunden * 1000;
  const vus = new Map();
  for (;;) {
    let l = [];
    try { l = await toastsLesen(page); } catch { l = []; }
    for (const t of l) {
      if (!t.text) continue;
      const k = t.typ + "|" + t.text;
      if (vorher && vorher.has(k)) continue;
      vus.set(k, t);
    }
    if (Date.now() > fin) break;
    await warten(350);
  }
  const alle = [...vus.values()];
  return { alle, fehler: alle.filter((t) => t.typ === "err"), hat: alle.length > 0,
    ausgeblendet: vorher ? [...vorher] : [] };
}

/** Ce que la boite de la maison a sous les yeux (Bestaetigen.jsx). */
const boxLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg .modal.frage-box");
  if (!m) return null;
  const ok = m.querySelector(".m-actions .btn-prim");
  return {
    kopf: n((m.querySelector(".modal-h") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 320),
    okLabel: n((ok || {}).innerText),
    okFrei: !!ok && !ok.disabled,
    okTitel: ok ? n(ok.getAttribute("title")) : "",
    hatEingabe: !!m.querySelector(".frage-voll"),
  };
});

/** Pose le texte du champ obligatoire de la boite (input OU textarea). */
const boxEingabe = (page, wert) => ev(page, (w) => {
  const el = document.querySelector(".modal-bg .modal.frage-box .frage-voll");
  if (!el) return false;
  const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, wert);

/** Confirme la boite. Rend false si le bouton reste ferme (champ Pflicht vide). */
const boxOk = (page) => ev(page, () => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-prim");
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
});

/** Referme la boite sans rien decider (le bouton gris). */
const boxAbbrechen = (page) => ev(page, () => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-ghost");
  if (!b) return false;
  b.click(); return true;
});

const boxOffen = (page) => ev(page, () => !!document.querySelector(".modal-bg .modal.frage-box"));

/** La boite paraitra-t-elle ? Elle nait apres un `await` de React : on la
 *  guette, on ne la suppose ni presente ni absente. */
const boxAbwarten = (page, sekunden = 8) =>
  bisWahr(() => boxOffen(page), (x) => x === true, sekunden, 300);

// ------------------------------------------------------------
//  ATTEINDRE L ECRAN, PUIS L ONGLET.
// ------------------------------------------------------------

/** La valeur de la recherche globale du module Lohn, telle qu elle est. */
const sucheLesen = (page) => ev(page, () => {
  const el = document.querySelector(".plan-toolbar input.search");
  return el ? String(el.value || "") : null;
});

/** Vide la recherche globale du module Lohn (point 9 de l en-tete). Elle est
 *  remplie par l aiguillage du Pruefassistent et ne se remet jamais seule :
 *  laissee pleine, elle filtre le tableau du mois ET la liste des cas de
 *  Klaerung, et les gestes suivants lisent une absence la ou il y a une
 *  donnee. Rend ce qu elle portait. */
const sucheLeeren = (page) => ev(page, () => {
  const el = document.querySelector(".plan-toolbar input.search");
  if (!el) return { da: false };
  const vorher = String(el.value || "");
  if (!vorher) return { da: true, vorher: "", geraeumt: false };
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, "");
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { da: true, vorher, geraeumt: true };
});

/** L ecran « Lohn (automatisch) » (vue `lohnauto`), barre d onglets rendue,
 *  ET la recherche vide — elle contamine tous les ecrans du module. */
async function zumLohn(page, o) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)", { vue: "lohnauto" });
  if (!nav.ok) return { ok: false, grund: `ecran « Lohn (automatisch) » non atteint : ${nav.grund || "?"}`, nav };
  const barre = await bisWahr(
    () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")];
      return { anzahl: b.length, labels: b.map((x) => n(x.innerText)), aktiv: n((b.find((x) => x.classList.contains("on")) || {}).innerText) };
    }),
    (x) => x.anzahl > 0, 25);
  if (!barre.ok) return { ok: false, grund: "la barre d onglets du module Lohn (.plan-toolbar .seg2) ne s est pas rendue", lu: barre.wert };
  // La remise a zero de la recherche ne se croit pas sur parole : le champ est
  // controle par React, et la valeur qu on vient d y poser ne prouve rien. On
  // RELIT dans un second appel, apres le rendu.
  const suche = await sucheLeeren(page);
  if (suche && suche.da && suche.geraeumt) {
    const leer = await bisWahr(() => sucheLesen(page), (x) => x === "", 10, 300);
    if (!leer.ok) {
      return { ok: false, lu: { suche, jetzt: leer.wert },
        grund: `la recherche du module Lohn porte encore « ${leer.wert} » : tout ce qui se lit ensuite (tableau du mois, cas de Klaerung) est filtre sur ce nom` };
    }
  }
  return { ok: true, leiste: barre.wert, suche };
}

/** Un onglet de la barre, par son RANG (le libelle est traduit), puis la
 *  MARQUE de l ecran vise. Un onglet clique n est pas un onglet atteint. */
async function segmentWaehlen(page, o, { rang, label, marke }) {
  const lohn = await zumLohn(page, o);
  if (!lohn.ok) return lohn;
  const clique = await ev(page, ({ rang, label }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")];
    if (!b.length) return { ok: false, grund: "aucun onglet dans .plan-toolbar .seg2" };
    // Le libelle d abord quand il colle (le poste est en allemand), le rang
    // ensuite : c est le rang qui ne se traduit pas.
    const parLabel = b.find((x) => n(x.innerText) === n(label));
    const el = parLabel || b[rang];
    if (!el) return { ok: false, grund: `aucun onglet au rang ${rang} (la barre en porte ${b.length})`, labels: b.map((x) => n(x.innerText)) };
    el.scrollIntoView({ block: "center", behavior: "instant" }); el.click();
    return { ok: true, wo: parLabel ? "libelle" : "rang", label: n(el.innerText), anzahl: b.length };
  }, { rang, label });
  if (!clique.ok) return { ok: false, grund: clique.grund, lu: clique };
  const da = await bisWahr(
    () => ev(page, (m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const aktiv = n(((document.querySelector(".plan-toolbar .seg2 button.on")) || {}).innerText);
      return { marke: !!document.querySelector(m), aktiv };
    }, marke),
    (x) => x.marke, 25);
  if (!da.ok) return { ok: false, grund: `l onglet « ${clique.label} » a ete clique mais la marque « ${marke} » de son ecran ne parait pas`, lu: { ...clique, ...da.wert } };
  return { ok: true, ...clique, aktiv: da.wert.aktiv };
}

/** RAMENE LA BARRE DES MOIS SUR `MONAT_SOLL`, si elle est ailleurs.
 *
 *  `mk` est un etat de MonatTab : recliquer l onglet ne le remet pas a zero, et
 *  le module ne se demonte pas. Un va-et-vient du selecteur qui ne revient pas
 *  (geste S66) laissait donc les SEPT gestes suivants — les quatre exports, la
 *  Freigabe, sa reprise, le Pruefassistent — sur septembre, un mois clos et
 *  deja paye par la campagne, sans qu aucun `lu` ne le dise.
 *
 *  Pure navigation : on pousse les fleches, on n ecrit rien. Quand la barre ne
 *  se lit pas du tout, on ne bloque personne — c est `barreLesen` qui parlera. */
async function monatSichern(page) {
  let barre = await barreLesen(page);
  if (!barre || !barre.da || !barre.schluessel) return { ok: true, geprueft: false };
  if (barre.schluessel === MONAT_SOLL) return { ok: true, geprueft: true, schluessel: barre.schluessel, schritte: 0 };
  const weg = [barre.schluessel];
  for (let n = 0; n < 14 && barre.schluessel !== MONAT_SOLL; n++) {
    const alt = barre.schluessel;
    if (!(await monatSchritt(page, alt < MONAT_SOLL))) break;
    const neu = await bisWahr(() => barreLesen(page), (x) => x.da && x.schluessel && x.schluessel !== alt, 15);
    if (!neu.ok) break;
    barre = neu.wert;
    weg.push(barre.schluessel);
  }
  if (barre.schluessel === MONAT_SOLL) return { ok: true, geprueft: true, schluessel: barre.schluessel, weg, schritte: weg.length - 1 };
  return { ok: false, schluessel: barre.schluessel, weg,
    grund: `la barre du Lohn-Monat est restee sur « ${barre.schluessel} » alors que ce lot travaille sur « ${MONAT_SOLL} » (l horloge de la page est posee au ${TAG_ISO}) : chemin parcouru ${weg.join(" → ")}` };
}

/** L onglet Lohn-Monat : sa marque est le panneau du Pruefassistent EN TETE
 *  et le selecteur de mois de sa barre (les deux n existent que la). Et le
 *  MOIS est verifie : un geste de paie sur le mauvais mois ne se rattrape pas. */
async function zumMonat(page, o) {
  const seg = await segmentWaehlen(page, o, { rang: 0, label: "Lohn-Monat", marke: "section.sec.lohn-pruef" });
  if (!seg.ok) return seg;
  const monat = await monatSichern(page);
  if (!monat.ok) return { ok: false, grund: monat.grund, lu: { ...seg, monat } };
  return { ...seg, monat };
}

/** L onglet Klaerung : sa marque est le territoire `.lohn-klr`. */
const zurKlaerung = (page, o) => segmentWaehlen(page, o,
  { rang: 5, label: "Klärung", marke: ".kf-lt.lohn-klr" });

// ------------------------------------------------------------
//  LIRE LE LOHN-MONAT.
// ------------------------------------------------------------

/** La barre du Lohn-Monat : le mois, sa CLE (le `title` de `.mp-l`, celle des
 *  exports et des noms de fichiers), les deux fleches avec le mois OU ELLES
 *  MENENT, et l etat des quatre boutons d export. */
const barreLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const leiste = [...document.querySelectorAll(".sec-act.kf-lt-akt")].find((x) => x.querySelector(".mp"));
  if (!leiste) return { da: false };
  const mp = leiste.querySelector(".mp");
  const mb = [...mp.querySelectorAll("button")];
  const lab = mp.querySelector(".mp-l");
  const knoepfe = [...leiste.querySelectorAll("button.btn")].map((b) => ({
    text: n(b.innerText), zu: !!b.disabled, titel: n(b.getAttribute("title")),
  }));
  const hint = leiste.querySelector("span.hint");
  return {
    da: true,
    monat: lab ? n(lab.innerText) : null,
    schluessel: lab ? n(lab.getAttribute("title")) : null,
    zurueck: mb[0] ? { titel: n(mb[0].getAttribute("title")), zu: !!mb[0].disabled } : null,
    vor: mb[1] ? { titel: n(mb[1].getAttribute("title")), zu: !!mb[1].disabled } : null,
    exportKnoepfe: knoepfe,
    exportVerweigert: hint ? n(hint.innerText) : null,
    suchfeld: !!document.querySelector(".plan-toolbar input.search"),
  };
});

/** Un pas dans la barre des mois. `vor` = la fleche droite. */
const monatSchritt = (page, vor) => ev(page, (v) => {
  const leiste = [...document.querySelectorAll(".sec-act.kf-lt-akt")].find((x) => x.querySelector(".mp"));
  const mp = leiste && leiste.querySelector(".mp");
  const b = mp ? [...mp.querySelectorAll("button")][v ? 1 : 0] : null;
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
}, !!vor);

/** Les lignes du mois, avec ce que porte leur cellule d action. Le statut se
 *  lit dans la PASTILLE (`.wchip.green` / `.wchip.red`), jamais dans le
 *  libelle du bouton qui propose le geste. */
const zeilenLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.lohn-tbl");
  if (!t) return { da: false, zeilen: [] };
  const zeilen = [...t.querySelectorAll("tr.lm-row")].map((tr, i) => {
    const tds = [...tr.querySelectorAll("td")];
    const akt = tr.querySelector("td.lohn-zeile-akt");
    const namenszelle = tds[0];
    return {
      i,
      name: namenszelle ? n((namenszelle.childNodes[0] || {}).textContent) || n(namenszelle.innerText).split("\n")[0] : "",
      volleZelle: namenszelle ? n(namenszelle.innerText) : "",
      marken: namenszelle ? [...namenszelle.querySelectorAll(".wchip")].map((c) => ({ text: n(c.innerText), klasse: c.className })) : [],
      einsaetze: tds[1] ? n(tds[1].innerText) : "",
      nettoH: tds[2] ? n(tds[2].innerText) : "",
      grundlohn: tds[3] ? n(tds[3].innerText) : "",
      zuschlaege: tds[4] ? n(tds[4].innerText) : "",
      brutto: tds[5] ? n(tds[5].innerText) : "",
      abzuege: tds[6] ? n(tds[6].innerText) : "",
      auszahlung: tds[7] ? n(tds[7].innerText) : "",
      // Le FAIT : la pastille verte de la cellule d action.
      frei: !!(akt && akt.querySelector(".wchip.green")),
      dokSperre: akt && akt.querySelector(".wchip.red")
        ? { text: n(akt.querySelector(".wchip.red").innerText), titel: n(akt.querySelector(".wchip.red").getAttribute("title")) }
        : null,
      // Les deux boutons PROPOSENT : on les note, on ne les prend pas pour un statut.
      knopfFreigeben: !!(akt && akt.querySelector("button.btn-prim")),
      knopfZurueck: !!(akt && akt.querySelector("button.btn-ghost")),
      offen: /▴/.test(n(tr.innerText)),
    };
  });
  const summe = t.querySelector("tr.st-sum");
  const banner = [...document.querySelectorAll(".hint.rot")].map((h) => n(h.innerText).slice(0, 300));
  return {
    da: true, anzahl: zeilen.length, zeilen,
    summe: summe ? n(summe.innerText) : null,
    banner,
    leer: !!document.querySelector(".hint.lohn-leer"),
  };
});

/** Deplie (ou replie) la ligne `i` par sa cellule de NOM : la cellule d action
 *  arrete la propagation (LohnBereich.jsx), le reste de la rangee bascule. */
const zeileKlappen = (page, i) => ev(page, (k) => {
  const t = document.querySelector("table.lohn-tbl");
  const tr = t ? [...t.querySelectorAll("tr.lm-row")][k] : null;
  if (!tr) return { ok: false, grund: `aucune ligne au rang ${k}` };
  const zelle = tr.querySelector("td");
  if (!zelle) return { ok: false, grund: "la ligne n a pas de cellule de nom" };
  zelle.scrollIntoView({ block: "center", behavior: "instant" }); zelle.click();
  return { ok: true };
}, i);

/** Les lignes de detail qui suivent IMMEDIATEMENT la ligne `i` (Schicht par
 *  Schicht : date, chantier, fonction, plage, Grundlohn et sa provenance). */
const detailLesen = (page, i) => ev(page, (k) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.lohn-tbl");
  if (!t) return { da: false, zeilen: [] };
  const alle = [...t.querySelectorAll("tbody tr")];
  const reihen = [...t.querySelectorAll("tr.lm-row")];
  const tr = reihen[k];
  if (!tr) return { da: false, zeilen: [] };
  const start = alle.indexOf(tr);
  const out = [];
  for (let j = start + 1; j < alle.length; j++) {
    const x = alle[j];
    if (!x.classList.contains("lm-det")) break;
    const tds = [...x.querySelectorAll("td")].map((td) => n(td.innerText));
    out.push({
      datumBaustelle: tds[0] || "", funktion: tds[1] || "", zeitNetto: tds[2] || "",
      grundlohn: tds[3] || "", zuschlaege: tds[4] || "", gesamt: tds[5] || "",
      // S08 : la provenance du taux vit dans un `div.fns` sous le Grundlohn.
      herkunft: n((x.querySelectorAll("td")[3] && x.querySelectorAll("td")[3].querySelector(".fns") || {}).innerText),
    });
  }
  return { da: true, zeilen: out };
}, i);

// ------------------------------------------------------------
//  L ENREGISTREUR DES FICHIERS QUI SORTENT (voir le point 5 de l en-tete).
//  Les deux enveloppes appellent l original et rendent son resultat : le
//  geste n est pas modifie, il est seulement VU.
// ------------------------------------------------------------

const sondeSetzen = (page) => ev(page, () => {
  const W = window;
  if (!W.__beLohnExport) {
    W.__beLohnExport = { blobs: [], dateien: [] };
    try {
      const echt = URL.createObjectURL.bind(URL);
      URL.createObjectURL = function (obj) {
        try {
          if (obj && typeof obj.size === "number" && obj.size < 8 * 1024 * 1024) W.__beLohnExport.blobs.push(obj);
        } catch { /* l enregistreur ne gene jamais le geste */ }
        return echt(obj);
      };
    } catch { /* si l enveloppe ne se pose pas, le toast reste la preuve */ }
    try {
      const echtKlick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        try { if (this.download) W.__beLohnExport.dateien.push(String(this.download)); } catch { /* idem */ }
        return echtKlick.apply(this, arguments);
      };
    } catch { /* idem */ }
  }
  W.__beLohnExport.blobs.length = 0;
  W.__beLohnExport.dateien.length = 0;
  return true;
});

const sondeZaehlen = (page) => ev(page, () => (window.__beLohnExport
  ? { blobs: window.__beLohnExport.blobs.length, dateien: window.__beLohnExport.dateien.length }
  : { blobs: -1, dateien: -1 }));

/** Ce que les fichiers DISENT : taille, type, nom, et pour les CSV la premiere
 *  ligne du texte — l en-tete que le Steuerberater lira. */
const sondeErnten = (page) => ev(page, async () => {
  const W = window;
  const liste = (W.__beLohnExport && W.__beLohnExport.blobs) || [];
  const out = [];
  for (const b of liste) {
    const e = { groesse: b.size, typ: b.type || "" };
    if (/csv|text|plain/i.test(e.typ) && b.size < 2 * 1024 * 1024) {
      try {
        const txt = await b.text();
        const z = txt.split("\n").filter((l) => l.trim());
        e.kopf = (z[0] || "").slice(0, 260);
        e.zeilen = z.length;
        e.probe = z.slice(1, 3).map((l) => l.slice(0, 180));
      } catch (err) { e.textFehler = String(err).slice(0, 80); }
    }
    out.push(e);
  }
  return { blobs: out, dateien: [...((W.__beLohnExport && W.__beLohnExport.dateien) || [])] };
});

/** Le bouton d export de rang `rang` dans la barre du Lohn-Monat.
 *  Rang : 0 = PDF, 1 = Excel, 2 = CSV, 3 = DATEV (LohnBereich.jsx, dans cet
 *  ordre). Un `button.btn` de cette barre est deja une FEUILLE. */
const exportKlick = (page, rang) => ev(page, (r) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const leiste = [...document.querySelectorAll(".sec-act.kf-lt-akt")].find((x) => x.querySelector(".mp"));
  if (!leiste) return { ok: false, grund: "la barre du Lohn-Monat (.sec-act.kf-lt-akt avec .mp) est absente de l ecran" };
  const hint = leiste.querySelector("span.hint");
  const b = [...leiste.querySelectorAll("button.btn")];
  if (!b.length) {
    return { ok: false, grund: hint
      ? `aucun bouton d export : l ecran dit « ${n(hint.innerText)} » (domaine lohn_export refuse a ce profil)`
      : "aucun bouton d export dans la barre du Lohn-Monat" };
  }
  const el = b[r];
  if (!el) return { ok: false, grund: `aucun bouton d export au rang ${r} (la barre en porte ${b.length})`, knoepfe: b.map((x) => n(x.innerText)) };
  if (el.disabled) {
    return { ok: false, grund: `le bouton « ${n(el.innerText)} » est eteint — ${n(el.getAttribute("title")) || "sans motif affiche"}`,
      knoepfe: b.map((x) => ({ text: n(x.innerText), zu: !!x.disabled })) };
  }
  const r2 = el.getBoundingClientRect();
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.click();
  return { ok: true, label: n(el.innerText), rechteck: { b: Math.round(r2.width), h: Math.round(r2.height) } };
}, rang);

/**
 *  LE GESTE COMMUN AUX QUATRE EXPORTS.
 *
 *  1. atteindre le Lohn-Monat et lire la barre (droit, mois, boutons) ;
 *  2. poser l enregistreur, puis cliquer le bouton de son rang ;
 *  3. LIRE la boite avant de repondre. UNE SEULE des quatre portes en pose
 *     une : le DATEV, et seulement quand des lignes restent sans Freigabe
 *     (LohnBereich.jsx#datev, decision 1) — son detail NOMME leur compte,
 *     « N / M — noms ». Le PDF, l Excel et le CSV n en posent AUCUNE
 *     (decision 27 : ils refont leur selection en silence). Une boite trouvee
 *     la n appartient donc pas a ce geste : elle est ANNULEE, jamais
 *     confirmee, et le geste rend BLOCKED en citant son en-tete. Pousser son
 *     bouton primaire — souvent `gefahr:true`, rouge — reviendrait a trancher
 *     une question posee par quelqu un d autre ;
 *  4. attendre le FICHIER (les gabarits jsPDF/exceljs se chargent a la
 *     demande : la premiere fabrication peut prendre de longues secondes) ;
 *  5. relire les toasts NES DE CE CLIC et rendre ce que le fichier dit.
 */
async function exportGeste(page, o, { rang, art, mimeMuster, kopfMuster }) {
  const nav = await zumMonat(page, o);
  if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };
  const barre = await barreLesen(page);
  if (!barre.da) return { statut: "BLOCKED", lu: barre, grund: "la barre du Lohn-Monat ne se rend pas : ni selecteur de mois ni boutons d export" };
  if (barre.exportVerweigert) {
    return { statut: "BLOCKED", lu: barre,
      grund: `le domaine lohn_export est refuse a ce profil : l ecran affiche « ${barre.exportVerweigert} » a la place des quatre boutons` };
  }

  await sondeSetzen(page);
  const vorherToasts = await toastsMarke(page);
  const clic = await exportKlick(page, rang);
  if (!clic.ok) return { statut: "BLOCKED", lu: { barre, clic }, grund: clic.grund };

  // 3. LA QUESTION, QUAND ELLE VIENT — ET ON LA LIT AVANT DE REPONDRE.
  let box = null;
  const boite = await boxAbwarten(page, art === "datev" ? 8 : 4);
  if (boite.ok) {
    box = await boxLesen(page);
    const kopf = String((box && box.kopf) || "");
    const det = String((box && box.details) || "");
    // Le detail du DATEV est la seule surface qui ne se traduise pas : un
    // compte, un total, un tiret cadratin. C est lui l autorite ; l en-tete
    // corrobore. Toute autre boite est etrangere au geste.
    const istDatev = /^\d+\s*\/\s*\d+\s*—/.test(det) && /DATEV/i.test(kopf);
    if (art !== "datev" || !istDatev) {
      await boxAbbrechen(page);
      const encore = await boxOffen(page);
      return { statut: "BLOCKED", lu: { barre, clic, box, nochOffen: encore },
        grund: art === "datev"
          ? `une boite a ouvert mais ce n est pas la question du DATEV : en-tete « ${kopf || "—"} », detail « ${det.slice(0, 120) || "—"} » (la fiche attend « N / M — noms », le compte des lignes sans Freigabe)`
          : `le bouton « ${clic.label} » ne doit poser AUCUNE question (decision 27) et une boite « ${kopf || "—"} » etait ouverte : elle a ete annulee, pas confirmee` };
    }
    const bestaetigt = await boxOk(page);
    if (!bestaetigt) {
      await boxAbbrechen(page);
      return { statut: "BLOCKED", lu: { barre, clic, box },
        grund: `la boite « ${box && box.kopf} » a ouvert mais son bouton « ${box && box.okLabel} » est reste ferme` };
    }
  }

  // 4. LE FICHIER.
  //
  // 24.09.2026 — CONTRE-VERIFICATION : « 0 objet(s) vus, ... toasts: [] ».
  // Aucun toast d ECHEC n est ne (« Export fehlgeschlagen », LohnBereich.jsx —
  // le `catch` autour de `erzeugePremiumPdf` en emettrait un), et aucun
  // toast de REUSSITE non plus : la porte n avait tout simplement pas fini de
  // repondre. `baueDokument` importe `jspdf` et `jspdf-autotable` A LA
  // DEMANDE (import dynamique, lib/export/pdf.js) puis compose une table par
  // AutoTable pour quinze hommes et leurs Schichten — un travail CPU dans
  // l onglet, pas un aller-retour reseau. Sous le balayage (jusqu a huit
  // profils Chrome ouverts a la fois, memoire « pool-chrome »), le CPU se
  // partage et une fabrication normalement rapide peut deborder une attente
  // de 90 s — c est la MEME lecon que celle du panneau MONATSABSCHLUSS
  // (« sous le balayage, une ecriture peut mettre plusieurs minutes ») : la
  // regle absolue en fixe le plancher a 240 s par element, et ce plancher
  // n etait pas tenu ici. Excel, CSV et DATEV passent tous les trois a 90 s
  // aujourd hui ; l attente est portee a 240 s pour LES QUATRE, par prudence
  // et par regle, et non parce qu un signe distingue le PDF des trois autres.
  const fichier = await bisWahr(() => sondeZaehlen(page), (x) => x.blobs > 0, 240, 500);
  const ernte = await sondeErnten(page);
  const toasts = await toastsSammeln(page, fichier.ok ? 5 : 10, vorherToasts);
  const passend = (ernte.blobs || []).filter((b) => b.groesse > 0 && (!mimeMuster || mimeMuster.test(b.typ)));
  const lu = {
    monat: barre.monat, schluessel: barre.schluessel, knopf: clic.label, art,
    frage: box, dateien: ernte.dateien, blobs: ernte.blobs,
    toasts: toasts.alle.map((t) => `${t.typ}:${t.text}`),
  };

  if (!passend.length) {
    if (toasts.fehler.length) {
      return { statut: "FAIL", lu, grund: `aucun fichier n est sorti et l ecran dit « ${toasts.fehler[0].text} »` };
    }
    return { statut: "FAIL", lu,
      grund: `le bouton « ${clic.label} » a ete pousse${box ? " et la question confirmee" : ""} mais aucun fichier n a ete fabrique en 240 s (${(ernte.blobs || []).length} objet(s) vus, types : ${(ernte.blobs || []).map((b) => b.typ || "?").join(", ") || "aucun"})` };
  }
  // Le fichier existe : l en-tete doit dire ce que la fiche promet.
  if (kopfMuster) {
    const avecKopf = passend.filter((b) => b.kopf);
    if (avecKopf.length && !avecKopf.some((b) => kopfMuster.test(b.kopf))) {
      return { statut: "FAIL", lu,
        grund: `le fichier est sorti mais son en-tete ne correspond pas a ${kopfMuster} : « ${avecKopf[0].kopf}»` };
    }
  }
  if (toasts.fehler.length) {
    return { statut: "FAIL", lu, grund: `un fichier est sorti mais l ecran signale une erreur : « ${toasts.fehler[0].text} »` };
  }
  return { statut: "PASS", lu };
}

// ------------------------------------------------------------
//  LA FREIGABE : choisir un homme, poser le geste, relire la pastille.
// ------------------------------------------------------------

/** Les lignes que l ecran offre a la Freigabe : le bouton 💶 est la, aucun
 *  cadenas documentaire rouge sur la ligne, et la ligne porte un vrai euro
 *  (« ohne Satz » ferme la porte par `ohneSatzSperre`). On ne devine pas le
 *  refus : on classe les candidats, et on laisse la porte parler. */
function kandidaten(zeilen) {
  return (zeilen || [])
    .filter((z) => z.knopfFreigeben && !z.frei && !z.dokSperre)
    .sort((a, b) => (zahl(a.grundlohn) ? 0 : 1) - (zahl(b.grundlohn) ? 0 : 1));
}

/** Pose la Freigabe sur la ligne `i` et RELIT la pastille verte de sa cellule
 *  d action. Rend { ok, lu, grund } ; `refus` porte ce que la porte a dit. */
async function freigabePosieren(page, i) {
  const avant = await zeilenLesen(page);
  const ligne = (avant.zeilen || [])[i];
  if (!ligne) return { ok: false, grund: `aucune ligne au rang ${i}` };

  // Le refus du candidat PRECEDENT brule peut-etre encore a l ecran : on
  // photographie AVANT le clic, et on ne retiendra que ce qui est ne apres.
  const vorherToasts = await toastsMarke(page);
  const clic = await ev(page, (k) => {
    const t = document.querySelector("table.lohn-tbl");
    const tr = t ? [...t.querySelectorAll("tr.lm-row")][k] : null;
    const b = tr && tr.querySelector("td.lohn-zeile-akt button.btn-prim");
    if (!b) return { ok: false, grund: "le bouton « 💶 Lohn freigeben » est absent de la ligne" };
    if (b.disabled) return { ok: false, grund: "le bouton « 💶 Lohn freigeben » est eteint" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
  }, i);
  if (!clic.ok) return { ok: false, grund: clic.grund, name: ligne.name };

  // Le cadenas parle AVANT la question : la porte refuse alors sans rien
  // demander, et le refus se lit dans un toast rouge (LohnBereich.jsx).
  const boite = await boxAbwarten(page, 8);
  if (!boite.ok) {
    const t = await toastsSammeln(page, 6, vorherToasts);
    return { ok: false, name: ligne.name, refus: t.alle.map((x) => `${x.typ}:${x.text}`),
      grund: t.fehler.length
        ? `l ecran a refuse sans poser la question : « ${t.fehler[0].text} »`
        : "ni question ni message apres le clic sur « 💶 Lohn freigeben » (aucun toast neuf)" };
  }
  const box = await boxLesen(page);
  const ok = await boxOk(page);
  if (!ok) {
    await boxAbbrechen(page);
    return { ok: false, name: ligne.name, box, grund: `la question « ${box && box.kopf} » a ouvert mais son bouton est reste ferme` };
  }

  // LE FAIT : la pastille verte de CETTE ligne.
  const vert = await bisWahr(
    () => ev(page, (k) => {
      const t = document.querySelector("table.lohn-tbl");
      const tr = t ? [...t.querySelectorAll("tr.lm-row")][k] : null;
      const akt = tr && tr.querySelector("td.lohn-zeile-akt");
      if (!akt) return null;
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const g = akt.querySelector(".wchip.green");
      return { frei: !!g, chip: g ? n(g.innerText) : null,
        knopfZurueck: !!akt.querySelector("button.btn-ghost"),
        knopfFreigeben: !!akt.querySelector("button.btn-prim") };
    }, i),
    (x) => x && x.frei, 45);
  const toasts = await toastsSammeln(page, 5, vorherToasts);
  const schreib = await schreibungenAbwarten(page, 60);
  if (!vert.ok) {
    return { ok: false, name: ligne.name, box, lu: vert.wert,
      refus: toasts.alle.map((x) => `${x.typ}:${x.text}`),
      grund: toasts.fehler.length
        ? `la porte a refuse : « ${toasts.fehler[0].text} »`
        : "la question a ete confirmee mais la ligne ne porte toujours pas la pastille verte « freigegeben » apres 45 s" };
  }
  return { ok: true, name: ligne.name, box, pastille: vert.wert, schreib,
    toasts: toasts.alle.map((x) => `${x.typ}:${x.text}`) };
}

/** REPREND la Freigabe que CE lancement vient de poser sur la ligne `i`.
 *
 *  C est le SEUL objet que le lot ait le droit de defaire : il l a fabrique
 *  lui-meme, a l instant, sur cette ligne-la. Elle refuse de partir si la
 *  pastille verte n est pas (ou plus) la — on ne reprend jamais a l aveugle.
 *  Rend { ok, grund }. */
async function freigabeRuecknahme(page, i, motiv) {
  const vorherToasts = await toastsMarke(page);
  const clic = await ev(page, (k) => {
    const t = document.querySelector("table.lohn-tbl");
    const tr = t ? [...t.querySelectorAll("tr.lm-row")][k] : null;
    const akt = tr && tr.querySelector("td.lohn-zeile-akt");
    if (!akt) return { ok: false, grund: `aucune ligne au rang ${k}` };
    if (!akt.querySelector(".wchip.green")) return { ok: false, grund: "la ligne ne porte pas (ou plus) la pastille verte : il n y a rien a reprendre" };
    const b = akt.querySelector("button.btn-ghost");
    if (!b || b.disabled) return { ok: false, grund: "le bouton « ↩ Freigabe zuruecknehmen » est absent ou eteint sur la ligne liberee" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, i);
  if (!clic.ok) return { ok: false, grund: clic.grund };
  const boite = await boxAbwarten(page, 10);
  if (!boite.ok) return { ok: false, grund: "aucune boite de motif ne s ouvre pour reprendre la Freigabe posee" };
  await boxEingabe(page, motiv);
  await warten(400);
  const gefuellt = await boxLesen(page);
  if (!gefuellt || !gefuellt.okFrei) {
    await boxAbbrechen(page);
    return { ok: false, grund: "le bouton de la boite de reprise est reste ferme malgre le motif" };
  }
  if (!(await boxOk(page))) {
    await boxAbbrechen(page);
    return { ok: false, grund: "le bouton de la boite de reprise n a pas pu etre pousse" };
  }
  const weg = await bisWahr(
    () => ev(page, (k) => {
      const t = document.querySelector("table.lohn-tbl");
      const tr = t ? [...t.querySelectorAll("tr.lm-row")][k] : null;
      const akt = tr && tr.querySelector("td.lohn-zeile-akt");
      if (!akt) return null;
      return { frei: !!akt.querySelector(".wchip.green"), knopfFreigeben: !!akt.querySelector("button.btn-prim") };
    }, i),
    (x) => x && !x.frei && x.knopfFreigeben, 45);
  const toasts = await toastsSammeln(page, 5, vorherToasts);
  const schreib = await schreibungenAbwarten(page, 60);
  if (!weg.ok) {
    return { ok: false, lu: weg.wert, toasts: toasts.alle.map((x) => `${x.typ}:${x.text}`),
      grund: toasts.fehler.length
        ? `la porte a refuse la reprise : « ${toasts.fehler[0].text} »`
        : "le motif a ete confirme mais la ligne porte toujours la pastille verte apres 45 s" };
  }
  return { ok: true, toasts: toasts.alle.map((x) => `${x.typ}:${x.text}`), schreibungen: schreib };
}

/** POSE une Freigabe que ce lancement pourra reprendre, et rend son rang.
 *
 *  ELLE NE REPREND JAMAIS UNE LIGNE DEJA VERTE. Elle le faisait — le premier
 *  `z.frei` du tableau — et cette ligne n etait presque jamais celle du geste
 *  precedent : sur le staging VT2609 c etait une decision de paie de la
 *  campagne, que la porte passait a `zurueckgenommen`, avec la cloche chez le
 *  Mitarbeiter et le Buero rouvert pour cet homme. Rien ne la reposait.
 *  Ordre du 13.09 : une recette ne defait que ce qu elle a fabrique elle-meme.
 *  Quand aucune Freigabe ne peut etre POSEE, elle rend `ok:false` avec le
 *  motif de la porte, et l appelante rend BLOCKED.
 *
 *  Elle essaie plusieurs hommes : un refus par homme (document, zero euro)
 *  n est pas un refus du mois, et il faut le distinguer. */
async function freigabeSichern(page, o) {
  const nav = await zumMonat(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let etat = await zeilenLesen(page);
  if (!etat.da) return { ok: false, grund: "le tableau du Lohn-Monat (table.lohn-tbl) ne se rend pas" };
  // On les NOMME, et on n y touche pas : ce sont les decisions des autres.
  const gefunden = (etat.zeilen || []).filter((z) => z.frei).map((z) => z.name);
  const kand = kandidaten(etat.zeilen);
  if (!kand.length) {
    return { ok: false, etat, gefunden,
      grund: `aucune ligne n offre « 💶 Lohn freigeben » (${etat.anzahl} ligne(s) au mois ; bandeaux : ${(etat.banner || []).join(" | ") || "aucun"})` };
  }
  const refus = [];
  const nachzuegler = [];
  for (const z of kand.slice(0, 4)) {
    const r = await freigabePosieren(page, z.i);
    if (r.ok) return { ok: true, rang: z.i, neu: true, pose: r, etat, gefunden };
    refus.push(`${z.name} : ${r.grund}`);
    if (await boxOffen(page)) await boxAbbrechen(page);
    etat = await zeilenLesen(page);
    // La porte a pu ecrire pendant que l ecran tardait : une pastille verte
    // venue APRES notre abandon est NOTRE fait, et elle se reprend.
    const spaet = (etat.zeilen || [])[z.i];
    if (spaet && spaet.frei) {
      const rr = await freigabeRuecknahme(page, z.i, MOTIV_AUFRAEUMEN);
      nachzuegler.push(`${z.name} : ${rr.ok ? "pastille venue apres coup, Freigabe reprise" : "PASTILLE VENUE APRES COUP ET NON REPRISE — " + rr.grund}`);
      etat = await zeilenLesen(page);
    }
  }
  return { ok: false, etat, refus, nachzuegler, gefunden,
    grund: `la porte a refuse chaque candidat : ${refus.join(" · ")}${nachzuegler.length ? " — " + nachzuegler.join(" · ") : ""}` };
}

// ------------------------------------------------------------
//  LA KLAERUNG.
// ------------------------------------------------------------

/** Les cas a l ecran de l onglet Klaerung, avec leur numero, leur pastille de
 *  statut (la CLASSE, jamais le mot traduit) et leur fil. */
const faelleLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const wurzel = document.querySelector(".kf-lt.lohn-klr");
  if (!wurzel) return { da: false, faelle: [] };
  const faelle = [...wurzel.querySelectorAll(".uk-karte.klr-fall")].map((k, i) => {
    const kopf = k.querySelector(".klr-kopf");
    const chip = kopf ? kopf.querySelector(".wchip") : null;
    const fakten = {};
    for (const f of k.querySelectorAll("dl.mv-fakten .mv-fakt")) {
      const dt = f.querySelector("dt"), dd = f.querySelector("dd");
      if (dt) fakten[n(dt.innerText)] = dd ? n(dd.innerText) : "";
    }
    return {
      i,
      nummer: n((k.querySelector(".klr-nr") || {}).innerText),
      name: n((k.querySelector(".uk-name") || {}).innerText),
      monat: n((k.querySelector(".klr-monat") || {}).innerText),
      statusText: chip ? n(chip.innerText) : null,
      statusKlasse: chip ? chip.className : null,
      fakten,
      frage: n((k.querySelector(".klr-msg.frage .klr-msg-t") || {}).innerText),
      antwort: n((k.querySelector(".klr-msg.antwort .klr-msg-t") || {}).innerText),
      wartet: !!k.querySelector(".hint.klr-warte"),
      knoepfe: [...k.querySelectorAll(".klr-akt button")].map((b) => n(b.innerText)),
      text: n(k.innerText).slice(0, 420),
    };
  });
  const leiste = wurzel.querySelector(".klr-leiste");
  return {
    da: true, anzahl: faelle.length, faelle,
    zaehler: leiste ? [...leiste.querySelectorAll(".wchip")].map((c) => n(c.innerText)) : [],
    sperre: n((wurzel.querySelector(".hint.rot.klr-sperre") || {}).innerText).slice(0, 300) || null,
    formular: !!wurzel.querySelector(".uk-karte.klr-neu"),
    leer: n((wurzel.querySelector(".hint.lohn-leer") || {}).innerText) || null,
  };
});

/** Remplit la carte « Fall anlegen » : l homme (une valeur de la liste, jamais
 *  un libelle devine), la Schicht, le motif.
 *
 *  ELLE NE PREND PLUS « LE PREMIER VENU ». Un troisieme repli attrapait la
 *  premiere option non vide de la liste quand le nom cherche n y etait pas :
 *  le lot ouvrait alors un cas de Klaerung contre un salarie PRIS AU HASARD de
 *  la campagne — en pratique M01 — et le geste rendait PASS, puisque aucun
 *  verdict ne relisait le nom. Un cas ouvert retient la paie du mois entier :
 *  il n a pas le droit de nommer quelqu un que la sonde n a pas voulu nommer.
 *  Quand le nom n est pas dans la liste, elle rend `ok:false` avec les
 *  premieres valeurs offertes, et l appelante rend BLOCKED. */
//
//  AUDIT DU 08.10.2026 (lot 1) : la liste des Mitarbeiter est une JosanWahl
//  (KlaerungTab.jsx, carte « Fall anlegen », `value={m.name}` : le LIBELLE est
//  la valeur). `karte.querySelector("select")` ne la trouvait plus. Le nom se
//  choisit d abord, en EGALITE (jamais « le premier venu », jamais une
//  inclusion qui elirait un homonyme plus long), puis les champs texte.
async function formularFuellen(page, args) {
  const hauswahl = await ev(page, () => {
    const k = document.querySelector(".kf-lt.lohn-klr .uk-karte.klr-neu");
    return !!(k && !k.querySelector("select") && k.querySelector(".jw-knopf"));
  });
  if (!hauswahl) return formularFuellenRoh(page, args);
  const r = await waehlen(page, null, { innerhalb: ".kf-lt.lohn-klr .uk-karte.klr-neu", index: 0 }, String(args.name), { genau: true, marke: "klr-mitarbeiter" });
  if (!r.ok) {
    return { ok: false, grund: `« ${args.name} » n est pas dans la liste des Mitarbeiter de la carte « Fall anlegen » : ${r.grund}`,
      optionen: (r.optionen || []).slice(0, 12) };
  }
  await warten(300);
  const t = await formularFuellenRoh(page, { ...args, ohneListe: true });
  return t.ok ? { ...t, gewaehlt: r.text } : t;
}

const formularFuellenRoh = (page, { name, schicht, grund, ohneListe = false }) => ev(page, ({ name, schicht, grund, ohneListe }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const setze = (el, w) => {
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
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(w));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const karte = document.querySelector(".kf-lt.lohn-klr .uk-karte.klr-neu");
  if (!karte) return { ok: false, grund: "la carte « Fall anlegen » (.uk-karte.klr-neu) est absente de l onglet Klaerung" };
  let opt = null;
  if (!ohneListe) {
    const sel = karte.querySelector("select");
    if (!sel) return { ok: false, grund: "la liste des Mitarbeiter est absente de la carte « Fall anlegen »" };
    opt = [...sel.options].find((x) => x.value && n(x.value) === n(name))
      || [...sel.options].find((x) => x.value && n(x.value).includes(n(name)));
    if (!opt) {
      const offen = [...sel.options].filter((x) => x.value).map((x) => n(x.value));
      return { ok: false,
        grund: offen.length
          ? `« ${name} » n est pas dans la liste des Mitarbeiter de la carte « Fall anlegen » : elle offre ${offen.slice(0, 8).join(", ")}${offen.length > 8 ? " …" : ""}`
          : "la liste des Mitarbeiter ne porte aucune valeur",
        optionen: offen.slice(0, 12) };
    }
    setze(sel, opt.value);
  }
  // Le champ Schicht est le seul `input.inp` de texte de la grille qui ne soit
  // pas le champ de date (DatumFeld porte la classe `inp` lui aussi).
  const felder = [...karte.querySelectorAll("input.inp")].filter((x) => x.type !== "date" && !x.readOnly);
  if (felder[0]) setze(felder[0], schicht);
  const ta = karte.querySelector("textarea");
  if (!ta) return { ok: false, grund: "le champ « Grund » (textarea) est absent de la carte « Fall anlegen »" };
  setze(ta, grund);
  return { ok: true, gewaehlt: opt ? opt.value : null, schichtFeld: !!felder[0] };
}, { name, schicht, grund, ohneListe });

/** Le bouton « ⚖ Fall anlegen » de la CARTE (jamais celui d un candidat du
 *  plan, qui porte le meme texte dans `.klr-kandidat`). */
const formularAbschicken = (page) => ev(page, () => {
  const karte = document.querySelector(".kf-lt.lohn-klr .uk-karte.klr-neu");
  const b = karte && karte.querySelector(".fakt button");
  if (!b) return { ok: false, grund: "le bouton « ⚖ Fall anlegen » de la carte est absent" };
  if (b.disabled) return { ok: false, grund: "le bouton « ⚖ Fall anlegen » est eteint" };
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
});

/** Le bouton porteur de « 📨 » DANS la carte du cas `i` : « Frage an
 *  Einsatzleitung » avant l ouverture du champ, « Senden » apres. L emoji ne
 *  se traduit pas, et un seul des deux existe a la fois (KlaerungTab.jsx). */
const fallKnopfPost = (page, i) => ev(page, (k) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karte = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")][k];
  if (!karte) return { ok: false, grund: `aucune carte de cas au rang ${k}` };
  const akt = karte.querySelector(".klr-akt");
  if (!akt) return { ok: false, grund: "la carte ne porte aucune barre d actions (.klr-akt) : le cas est deja libere ou ecarte" };
  const b = [...akt.querySelectorAll("button")].find((x) => n(x.innerText).includes("📨") && !x.disabled);
  if (!b) {
    return { ok: false, grund: "aucun bouton « 📨 » actif dans la barre du cas",
      knoepfe: [...akt.querySelectorAll("button")].map((x) => n(x.innerText) + (x.disabled ? " [zu]" : "")) };
  }
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
  return { ok: true, text: n(b.innerText) };
}, i);

/** Pose la question dans le champ ouvert du cas `i`. */
const fallFrageFuellen = (page, i, texte) => ev(page, ({ k, w }) => {
  const karte = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")][k];
  const ta = karte && karte.querySelector(".klr-akt .klr-form textarea");
  if (!ta) return false;
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(w));
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, { k: i, w: texte });

/** Le rang du cas de CE lancement (il porte la marque dans son motif). */
const fallSuchen = (faelle, marke) => (faelle || []).findIndex((f) => String(f.text || "").includes(marke));

/** Le nom d un Mitarbeiter du monde, pris dans la liste de l ecran. Le monde
 *  fait foi pour le NOM (`maName`), l ecran pour ce qu il OFFRE. */
const MA_FALL = maName((DATENSATZ.mitarbeiter && DATENSATZ.mitarbeiter[2] && DATENSATZ.mitarbeiter[2].id) || "m03");

/** Ouvre un cas de Klaerung sous la marque STABLE du lot, ou RETROUVE celui
 *  d un lancement precedent — jamais un cas de la campagne, jamais un de plus.
 *  Rend son rang. */
async function fallSichern(page, o) {
  const nav = await zurKlaerung(page, o);
  if (!nav.ok) return { ok: false, grund: nav.grund };
  let etat = await faelleLesen(page);
  if (!etat.da) return { ok: false, grund: "l onglet Klaerung ne se rend pas (.kf-lt.lohn-klr absent)" };
  let rang = fallSuchen(etat.faelle, MARKE);
  if (rang >= 0) return { ok: true, rang, neu: false, etat };

  const rempli = await formularFuellen(page, {
    name: MA_FALL,
    schicht: `${MARKE} · ${TAG_ISO}`,
    grund: `${MARKE} : Pruefung der Abbildung, Fall zum Wiederlesen angelegt.`,
  });
  if (!rempli.ok) return { ok: false, grund: rempli.grund, lu: rempli };
  await warten(300);
  const vorherToasts = await toastsMarke(page);
  const envoye = await formularAbschicken(page);
  if (!envoye.ok) return { ok: false, grund: envoye.grund };

  const venu = await bisWahr(() => faelleLesen(page), (x) => fallSuchen(x.faelle, MARKE) >= 0, 45);
  await schreibungenAbwarten(page, 60);
  etat = venu.wert;
  rang = etat ? fallSuchen(etat.faelle, MARKE) : -1;
  if (rang < 0) {
    const t = await toastsSammeln(page, 5, vorherToasts);
    return { ok: false, etat, grund: `le cas pose ne reparait pas dans la liste apres 45 s${t.fehler.length ? " — l ecran dit « " + t.fehler[0].text + " »" : ""}` };
  }
  return { ok: true, rang, neu: true, etat, gewaehlt: rempli.gewaehlt };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre suit celui des pages du document, qui est
//  aussi celui du lauf (be-lauf.mjs trie par page) : on LIT le mois, on en
//  SORT les quatre fichiers, on LIBERE la paie d un homme — et le geste la
//  REPREND lui-meme avant de rendre la main —, on la libere et la reprend une
//  seconde fois pour la fonction S68, on lit le Pruefassistent, et on ouvre
//  enfin le cas de Klaerung — dernier, parce qu un cas ouvert ferme la
//  Freigabe du mois entier. Aucun geste ne depend de l ordre : chacun
//  fabrique sa precondition ou rend BLOCKED (point 6 de l en-tete).
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S66 · Lohn-Monat › ouvrir le mois, deplier une ligne
  //
  //  Fiche : lecture pure (« aucune ecriture, aucune trace, aucune cloche »).
  //  Elle nomme trois choses qu on relit donc a l ecran :
  //   (1) le selecteur de mois, dont les fleches NOMMENT le mois ou elles
  //       menent (S20) : on lit le nom de la fleche gauche, on la pousse, et
  //       le libelle du mois doit devenir CE nom ; puis on revient, et la CLE
  //       du mois (`title` de `.mp-l`) doit redevenir celle du depart ;
  //   (2) les puces de la ligne (ohne Satz, Ausfall bez., Krank, Urlaub, UP,
  //       Feiertag, ausgeschieden) — on rend ce que la ligne porte ;
  //   (3) le depli : une ligne cliquee montre son detail Schicht par Schicht,
  //       et le nombre de lignes de detail DOIT valoir la colonne « Einsaetze »
  //       de la ligne mere (logic.js : `A.rows.push` et `A.count += 1` sont
  //       dans la meme boucle). C est la seule verification d ecran qui ne
  //       depende ni d une langue ni d un montant.
  // ----------------------------------------------------------
  "lohn-monat-ouvrir": async (page, o) => {
    const nav = await zumMonat(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };

    const barre = await barreLesen(page);
    if (!barre.da) return { statut: "BLOCKED", lu: barre, grund: "la barre du Lohn-Monat (.sec-act.kf-lt-akt avec .mp) est absente" };
    const etat = await zeilenLesen(page);
    if (!etat.da) {
      return { statut: "BLOCKED", lu: { barre, etat },
        grund: `le tableau du mois (table.lohn-tbl) ne se rend pas${etat.leer ? " — l ecran dit que le mois est vide" : ""}` };
    }
    if (!etat.anzahl) {
      return { statut: "BLOCKED", lu: { barre, etat },
        grund: `le mois ouvert (${barre.schluessel || barre.monat}) ne porte aucune ligne de paie : il n y a rien a deplier` };
    }

    // (1) LE SELECTEUR DE MOIS. La fleche porte le nom du mois ou elle mene.
    //
    //  ON TRAITE L ALLER-RETOUR COMME UN FAIT, PAS COMME UNE INTENTION. Les
    //  deux mesures restaient `undefined` des que `monatSchritt` rendait false
    //  — le bouton `disabled` au moment du clic, un re-rendu entre la lecture
    //  et le geste — et les verdicts ne testaient que `=== false` : le point
    //  (1) de la fiche disparaissait en silence, et, pire, l app restait sur
    //  SEPTEMBRE. `mk` est un etat de MonatTab : recliquer l onglet ne le
    //  ramene pas. Les sept gestes suivants auraient travaille sur un mois
    //  clos et deja paye par la campagne.
    const marche = { annonce: barre.zurueck && barre.zurueck.titel, depart: barre.schluessel };
    if (barre.zurueck && !barre.zurueck.zu && barre.zurueck.titel) {
      marche.geuebt = await monatSchritt(page, false);
      if (!marche.geuebt) {
        // La fleche etait allumee a la lecture : on relit, et on reessaie une
        // fois avant d accuser l ecran.
        const b2 = await barreLesen(page);
        marche.zweiterVersuch = !!(b2 && b2.da && b2.zurueck && !b2.zurueck.zu);
        if (marche.zweiterVersuch) marche.geuebt = await monatSchritt(page, false);
      }
      if (marche.geuebt) {
        const apres = await bisWahr(() => barreLesen(page), (x) => x.da && x.monat !== barre.monat, 20);
        marche.erreicht = apres.wert ? apres.wert.monat : null;
        marche.stimmt = !!(apres.wert && apres.wert.monat === barre.zurueck.titel);
        // La fleche droite peut n etre rallumee qu au re-rendu : on l attend,
        // sinon le retour « echoue » pour une raison qui n est pas l app.
        const bereit = await bisWahr(() => barreLesen(page), (x) => x.da && x.vor && !x.vor.zu, 10);
        marche.vorFrei = bereit.ok;
        marche.zurueckGeklickt = await monatSchritt(page, true);
        const retour = marche.zurueckGeklickt
          ? await bisWahr(() => barreLesen(page), (x) => x.da && x.schluessel === barre.schluessel, 20)
          : { ok: false };
        marche.zurueck = retour.ok;
      }
    } else {
      marche.geuebt = false;
      marche.stimmt = null; // la barre est a sa borne gauche : rien a exercer
      marche.zurueck = null;
    }
    // Quoi qu il soit arrive plus haut, on NE REND PAS LA MAIN sur un autre
    // mois : `monatSichern` ramene la barre sur celui du lot.
    const heim = await monatSichern(page);
    marche.heimgekehrt = heim.ok ? (heim.schluessel || MONAT_SOLL) : null;
    marche.heimGrund = heim.ok ? null : heim.grund;

    // (3) LE DEPLI. On choisit une ligne qui porte au moins un Einsatz, et
    //     FERMEE de preference : `zeileKlappen` BASCULE (`setOpen({...open,
    //     [A.name]: !open[A.name]})`) — sur une ligne deja depliee elle la
    //     REPLIAIT, et le geste rendait FAIL « aucune ligne de detail ». L etat
    //     `open` survit au changement de mois et a un reclic d onglet, donc le
    //     cas n a rien de theorique.
    const nach = await zeilenLesen(page);
    const zeilen = nach.da ? nach.zeilen : etat.zeilen;
    const mitEinsatz = zeilen.filter((z) => (zahl(z.einsaetze) || 0) >= 1);
    const cible = mitEinsatz.find((z) => !z.offen) || mitEinsatz[0]
      || zeilen.find((z) => !z.offen) || zeilen[0];
    const erwartet = zahl(cible.einsaetze) || 0;
    const klapp = { rang: cible.i, warOffen: !!cible.offen };
    if (cible.offen) {
      // Deja depliee : on la referme d abord, pour que le depli qu on mesure
      // soit bien CELUI QU ON VIENT DE FAIRE.
      const zu = await zeileKlappen(page, cible.i);
      if (!zu.ok) return { statut: "FAIL", lu: { barre, marche, cible, klapp }, grund: zu.grund };
      const fermee = await bisWahr(() => zeilenLesen(page), (x) => x.da && x.zeilen[cible.i] && !x.zeilen[cible.i].offen, 10);
      klapp.wiederGeschlossen = fermee.ok;
      if (!fermee.ok) {
        return { statut: "FAIL", lu: { barre, marche, cible, klapp },
          grund: `la ligne de ${cible.name} etait deja depliee et le clic ne l a pas repliee : le depli ne peut pas se mesurer sur elle` };
      }
    }
    const geklappt = await zeileKlappen(page, cible.i);
    if (!geklappt.ok) return { statut: "FAIL", lu: { barre, marche, cible, klapp }, grund: geklappt.grund };
    const offen = await bisWahr(() => zeilenLesen(page), (x) => x.da && x.zeilen[cible.i] && x.zeilen[cible.i].offen, 15);
    klapp.jetztOffen = offen.ok;

    // Le detail : on l EXIGE quand la ligne annonce au moins un Einsatz, on
    // exige son ABSENCE quand elle en annonce zero. Un homme paye uniquement
    // en Urlaub ou en Krank n a aucune Schicht a montrer : c est un etat
    // legitime de la fonction, pas une panne — et l attendre 15 s pour rien
    // rendait FAIL sur un ecran parfaitement sain.
    const det = erwartet >= 1
      ? await bisWahr(() => detailLesen(page, cible.i), (x) => x.da && x.zeilen.length > 0, 15)
      : await bisWahr(() => detailLesen(page, cible.i), (x) => x.da, 5);
    const lu = {
      monat: barre.monat, schluessel: barre.schluessel, suchfeld: barre.suchfeld,
      zeilen: nach.anzahl || etat.anzahl, summe: nach.summe || etat.summe,
      banner: nach.banner || etat.banner,
      monatsWahl: marche,
      klappen: klapp,
      geoeffnet: { name: cible.name, einsaetze: cible.einsaetze, brutto: cible.brutto,
        marken: cible.marken.map((m) => m.text) },
      detail: det.wert ? det.wert.zeilen.slice(0, 6) : null,
      detailAnzahl: det.wert ? det.wert.zeilen.length : 0,
      erwartet,
    };
    // Le mois d abord : sur le mauvais mois, tout le reste est lu au mauvais
    // endroit — et les sept gestes suivants y resteraient.
    if (!heim.ok) {
      return { statut: "FAIL", lu,
        grund: `le geste ne peut pas rendre la main sur le mois du lot : ${heim.grund}` };
    }
    if (!klapp.jetztOffen) {
      return { statut: "FAIL", lu,
        grund: `la ligne de ${cible.name} a ete cliquee mais elle ne porte pas la marque du depli (« ▴ ») : le clic n a pas ouvert la ligne` };
    }
    if (erwartet >= 1 && !det.ok) {
      return { statut: "FAIL", lu,
        grund: `la ligne de ${cible.name} est depliee mais aucune ligne de detail (tr.lm-det) ne parait (la ligne annonce ${cible.einsaetze} Einsatz/Einsaetze)` };
    }
    if (erwartet >= 1 && det.wert.zeilen.length !== erwartet) {
      return { statut: "FAIL", lu,
        grund: `le detail montre ${det.wert.zeilen.length} Schicht(en) pour une ligne qui en annonce ${erwartet}` };
    }
    if (erwartet === 0 && det.wert && det.wert.zeilen.length) {
      return { statut: "FAIL", lu,
        grund: `la ligne de ${cible.name} n annonce aucun Einsatz et son depli montre pourtant ${det.wert.zeilen.length} ligne(s) de detail` };
    }
    if (marche.geuebt !== true && marche.stimmt !== null) {
      return { statut: "FAIL", lu,
        grund: `la fleche gauche annonce « ${marche.annonce} » et se dit allumee, mais le clic n a pas pu etre pousse : le point (1) de la fiche n a pas ete joue` };
    }
    if (marche.geuebt === true && marche.stimmt !== true) {
      return { statut: "FAIL", lu,
        grund: `la fleche gauche annonce « ${marche.annonce} » et mene a « ${marche.erreicht}»` };
    }
    if (marche.geuebt === true && marche.zurueck !== true) {
      return { statut: "FAIL", lu,
        grund: `le retour au mois de depart (${barre.schluessel}) n a pas eu lieu — la barre est restee sur « ${marche.erreicht} »${marche.heimgekehrt ? ` (ramenee ensuite sur ${marche.heimgekehrt} pour ne pas empoisonner les gestes suivants)` : ""}` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S66 · Lohn-Monat › Export PDF (Premium)
  //
  //  Fiche : le bouton PDF de la barre, `erzeugePremiumPdf` fabrique le
  //  fichier DANS le navigateur, puis `exportSpur("pdf")` ecrit au Verlauf.
  //  Le Verlauf n est pas dans les vues de ce profil : la preuve d ecran est
  //  donc le FICHIER lui-meme (un Blob `application/pdf` non vide, capte par
  //  l enregistreur passif) et le toast que l ecran rend ensuite. Un echec de
  //  fabrication se lit « Export fehlgeschlagen » et n ecrit aucune trace :
  //  ce cas rend FAIL, pas PASS.
  // ----------------------------------------------------------
  "lohn-export-pdf": (page, o) => exportGeste(page, o,
    { rang: 0, art: "pdf", mimeMuster: /pdf|octet-stream/i }),

  // ----------------------------------------------------------
  //  S66 · Lohn-Monat › Export Excel (Premium)
  //
  //  Fiche : meme droit et meme repli que le PDF, `erzeugePremiumExcel` avec
  //  le meme jeu de colonnes. `ladeBlob` (lib/export/excel.js) pose un
  //  `a.download` : le NOM du fichier se relit donc en plus du Blob.
  // ----------------------------------------------------------
  "lohn-export-excel": (page, o) => exportGeste(page, o,
    { rang: 1, art: "excel", mimeMuster: /spreadsheetml|excel|octet-stream/i }),

  // ----------------------------------------------------------
  //  S67 · Lohn-Monat › Export CSV
  //
  //  Fiche : `csvMonat(resA, sd, abschlussSatz)` — le fichier NOMME l etat du
  //  mois (n°231), et `ladeCsv` declenche le telechargement. On relit donc
  //  l en-tete du texte : « Mitarbeiter;Steuerklasse;Einsaetze;… »
  //  (logic.js#csvMonat), le nombre de lignes, et le nom du fichier.
  // ----------------------------------------------------------
  "lohn-export-csv": (page, o) => exportGeste(page, o,
    { rang: 2, art: "csv", mimeMuster: /csv|text/i, kopfMuster: /Mitarbeiter;/i }),

  // ----------------------------------------------------------
  //  S67 · Lohn-Monat › Export DATEV
  //
  //  Fiche : une ligne par Mitarbeiter et par Lohnart ; la sentinelle S3 ecrit
  //  un constat au moindre ecart mais NE RETIENT PAS le fichier ; et, depuis
  //  la decision 1, les lignes sans Freigabe restent dehors — l ecran NOMME
  //  leur compte dans une question avant de fabriquer. Le clic seul ne produit
  //  donc rien : on LIT la boite, on verifie qu elle porte bien le compte
  //  (« N / M — noms », la seule surface qui ne se traduise pas) et l en-tete
  //  DATEV, on repond DEDANS, puis on relit le fichier. Une boite qui ne dit
  //  pas cela n est pas celle du DATEV : elle est annulee, pas confirmee —
  //  pousser son bouton primaire reviendrait a trancher la question de
  //  quelqu un d autre.
  //  L en-tete attendu : « Personalnummer;Name;Steuerklasse;Monat;Lohnart;… »
  //  (logic.js#csvDatev).
  // ----------------------------------------------------------
  "lohn-export-datev": (page, o) => exportGeste(page, o,
    { rang: 3, art: "datev", mimeMuster: /csv|text/i, kopfMuster: /Personalnummer;/i }),

  // ----------------------------------------------------------
  //  S67 · Lohn-Monat › Lohn freigeben (par salarie)
  //
  //  Fiche : bouton 💶 sur la ligne ; si un cadenas documentaire existe,
  //  l ecran refuse SANS poser la question (le message affiche EST celui de la
  //  porte) ; sinon `frage()` nomme l homme, le mois et le montant, puis la
  //  porte ecrit `{status:"freigegeben"}`, trace « Lohn freigegeben » et sonne
  //  chez le Mitarbeiter. A l ecran, « le badge 🔒 freigegeben remplace le
  //  bouton ».
  //
  //  CE QU ON RELIT : la pastille `.wchip.green` de la cellule d action de
  //  CETTE ligne — jamais le libelle du bouton voisin. On lit aussi la
  //  question elle-meme (elle doit nommer l homme et porter un montant), parce
  //  que la fiche en fait un element du geste.
  //
  //  LES QUATRE AUTRES PORTES peuvent refuser, et leur refus est un resultat
  //  honnete : mois clos, cadenas documentaire, Klaerung ouverte dans le mois
  //  (elle tient TOUT le monde), vacation sans Stundensatz (elle ne tient que
  //  cet homme). On essaie donc plusieurs hommes avant de conclure, et le
  //  motif rendu est celui que la porte a dit, mot pour mot — le SIEN : les
  //  toasts presents avant le clic sont photographies et ecartes, sinon le
  //  refus du candidat N se lisait comme le refus du candidat N+1.
  //
  //  ET LE GESTE REPREND CE QU IL VIENT DE POSER. Une Freigabe laissee en
  //  place verrouille `buero.js#eintragen/#bearbeiten` pour cet homme sur ce
  //  mois et sonne chez lui : le lot ne peut pas compter sur un geste voisin
  //  pour la defaire (`--nur-offen` saute ceux qui sont deja PASS). La reprise
  //  se fait donc ICI, sur le meme rang et le meme nom, sur TOUS les chemins
  //  de sortie — PASS comme FAIL. Quand elle echoue, le geste rend FAIL et
  //  NOMME le residu : c est la paie d un homme de la campagne qui reste
  //  bloquee.
  // ----------------------------------------------------------
  "lohn-freigeben": async (page, o) => {
    const nav = await zumMonat(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };
    const barre = await barreLesen(page);
    const avant = await zeilenLesen(page);
    if (!avant.da) return { statut: "BLOCKED", lu: { barre, avant }, grund: "le tableau du Lohn-Monat (table.lohn-tbl) ne se rend pas" };

    const schonFrei = (avant.zeilen || []).filter((z) => z.frei).map((z) => z.name);
    const kand = kandidaten(avant.zeilen);
    const basis = { monat: barre.monat, schluessel: barre.schluessel, zeilen: avant.anzahl,
      banner: avant.banner, schonFrei, kandidaten: kand.map((z) => z.name).slice(0, 6) };
    if (!kand.length) {
      const gesperrt = (avant.zeilen || []).filter((z) => z.dokSperre)
        .map((z) => `${z.name} : ${z.dokSperre.titel || z.dokSperre.text}`);
      return { statut: "BLOCKED", lu: { ...basis, gesperrt },
        grund: `aucune ligne n offre « 💶 Lohn freigeben » sur ${barre.schluessel || barre.monat}${gesperrt.length ? " — cadenas documentaire : " + gesperrt.join(" · ") : ""}${(avant.banner || []).length ? " — bandeaux : " + avant.banner.join(" | ") : ""}` };
    }

    const refus = [];
    const nachzuegler = [];
    for (const z of kand.slice(0, 4)) {
      const r = await freigabePosieren(page, z.i);
      if (r.ok) {
        // TOUT CE QUI SE MESURE SE MESURE AVANT LA REPRISE : apres, la
        // pastille verte a disparu et le bouton 💶 est revenu.
        const nach = await zeilenLesen(page);
        const ligne = (nach.zeilen || [])[z.i] || null;
        let befund = null;
        if (ligne && ligne.knopfFreigeben) {
          befund = "la pastille verte est la mais le bouton « 💶 Lohn freigeben » n a pas cede sa place au bouton de reprise";
        } else if (r.box && r.box.kopf && !String(r.box.kopf).includes(String(r.name).split(" ")[0])) {
          befund = `la question posee ne nomme pas l homme de la ligne : « ${r.box.kopf} » contre « ${r.name} »`;
        }
        // ON REPREND CE QU ON VIENT DE POSER — sur ce chemin-ci comme sur
        // l autre (ordre du 13.09 : le lot ne laisse pas la paie d un homme
        // de la campagne verrouillee derriere lui).
        const zurueck = await freigabeRuecknahme(page, z.i, MOTIV_AUFRAEUMEN);
        const lu = { ...basis, mitarbeiter: r.name, frage: r.box, pastille: r.pastille,
          zeileNachher: ligne, toasts: r.toasts, schreibungen: r.schreib, versuche: refus,
          befund,
          aufgeraeumt: zurueck.ok
            ? `Freigabe posee puis reprise par ce geste sur ${r.name} (${barre.schluessel || barre.monat})`
            : `RESIDU : la Freigabe posee sur ${r.name} n a PAS pu etre reprise — ${zurueck.grund}`,
          aufraeumToasts: zurueck.toasts || null };
        if (!zurueck.ok) {
          return { statut: "FAIL", lu,
            grund: `la Freigabe posee par ce geste sur ${r.name} (${barre.schluessel || barre.monat}) n a pas pu etre reprise : ${zurueck.grund} — la paie de cet homme reste verrouillee et le Buero lui est ferme, a reprendre au pupitre${befund ? ` ; par ailleurs : ${befund}` : ""}` };
        }
        if (befund) return { statut: "FAIL", lu, grund: befund };
        return { statut: "PASS", lu };
      }
      refus.push(`${r.name || z.name} : ${r.grund}`);
      if (await boxOffen(page)) await boxAbbrechen(page);
      // La porte a pu ecrire pendant que l ecran tardait : une pastille venue
      // APRES notre abandon est NOTRE fait, et elle se reprend.
      const spaet = await zeilenLesen(page);
      const zs = (spaet.zeilen || [])[z.i];
      if (zs && zs.frei) {
        const rr = await freigabeRuecknahme(page, z.i, MOTIV_AUFRAEUMEN);
        nachzuegler.push(`${z.name} : ${rr.ok ? "pastille venue apres coup, Freigabe reprise" : "PASTILLE VENUE APRES COUP ET NON REPRISE — " + rr.grund}`);
      }
    }
    const haengt = nachzuegler.filter((x) => x.includes("NON REPRISE"));
    if (haengt.length) {
      return { statut: "FAIL", lu: { ...basis, versuche: refus, nachzuegler },
        grund: `une Freigabe posee par ce geste est restee en place : ${haengt.join(" · ")} — a reprendre au pupitre` };
    }
    return { statut: "BLOCKED", lu: { ...basis, versuche: refus, nachzuegler },
      grund: `la porte a refuse chaque candidat : ${refus.join(" · ")}` };
  },

  // ----------------------------------------------------------
  //  S68 · Lohn-Monat › Freigabe zuruecknehmen
  //
  //  Fiche : bouton ↩ sur la ligne LIBEREE, `frage()` avec un champ « Grund
  //  (Pflicht) » multiligne, puis le statut passe a `zurueckgenommen` ; « la
  //  ligne redevient modifiable (bouton 💶 reapparait) ».
  //
  //  CE QU ON RELIT, DANS CET ORDRE :
  //   (1) que le champ est bien OBLIGATOIRE — le bouton de la boite doit etre
  //       FERME tant que le motif est vide (Bestaetigen.jsx : `textOk`). C est
  //       la moitie de la fiche, et elle se mesure avant d ecrire quoi que ce
  //       soit ;
  //   (2) que la pastille verte DISPARAIT de la cellule apres l avoir vue
  //       presente, et que le bouton 💶 revient. Une absence seule ne
  //       prouverait rien : elle est aussi l etat de depart.
  //  PRECONDITION : une ligne liberee PAR CE GESTE. Il la POSE lui-meme, et
  //  il ne reprend jamais une ligne deja verte trouvee a l ecran.
  //
  //  POURQUOI C EST LA MOITIE DU GESTE. Il prenait « la premiere ligne verte
  //  du tableau » (`findIndex(z => z.frei)`), qui n est presque jamais celle
  //  que la Freigabe vient de poser — les candidats sont tries par presence
  //  d un Grundlohn. Sur le staging VT2609 cette ligne est une decision de
  //  paie de la campagne : la porte la passait a `zurueckgenommen`, ecrivait
  //  au Verlauf le motif « BE-LOHN … » de la sonde, rouvrait le Buero de cet
  //  homme et sonnait chez lui — et rien, dans le lot, ne reposait la Freigabe
  //  detruite. Avec `--nur-offen`, ou `lohn-freigeben` deja PASS est saute, ce
  //  geste ne pouvait meme plus faire QUE cela. Ordre du 13.09 : quand la
  //  precondition ne peut pas etre fabriquee, on rend BLOCKED en nommant ce
  //  qui manque — jamais un vert paye par une donnee detruite.
  // ----------------------------------------------------------
  "lohn-freigabe-zurueck": async (page, o) => {
    const sicher = await freigabeSichern(page, o);
    if (!sicher.ok) {
      const trouvees = (sicher.gefunden || []).length
        ? ` — ${sicher.gefunden.length} ligne(s) portent bien la pastille verte (${sicher.gefunden.slice(0, 4).join(", ")}) mais ce sont des decisions de paie de la campagne : ce geste n a pas le droit de les reprendre`
        : "";
      return { statut: "BLOCKED", lu: { etat: sicher.etat || null, gefunden: sicher.gefunden || [], nachzuegler: sicher.nachzuegler || null },
        grund: `la precondition — une Freigabe POSEE par ce geste — n a pas pu etre fabriquee a l ecran : ${sicher.grund}${trouvees}` };
    }
    if (sicher.neu !== true) {
      return { statut: "BLOCKED", lu: { etat: sicher.etat || null, gefunden: sicher.gefunden || [] },
        grund: "la ligne offerte a la reprise n a pas ete liberee par ce geste : elle ne se reprend pas" };
    }
    const rang = sicher.rang;
    const avant = await zeilenLesen(page);
    const ligneAvant = (avant.zeilen || [])[rang] || null;
    if (!ligneAvant || !ligneAvant.frei) {
      return { statut: "FAIL", lu: { avant, rang },
        grund: "la ligne choisie ne porte pas (ou plus) la pastille verte « freigegeben » : il n y a rien a reprendre" };
    }

    // A partir d ici, une Freigabe POSEE par ce geste est en place. Toute
    // sortie qui n aboutit pas a sa reprise la laisse derriere elle : la
    // reprise EST la fonction, il n y a pas d autre facon de la defaire. On la
    // NOMME dans chacun de ces chemins.
    const residu = `RESIDU : la Freigabe posee par ce geste sur ${ligneAvant.name} reste en place, a reprendre au pupitre`;
    const vorherToasts = await toastsMarke(page);
    const clic = await ev(page, (k) => {
      const t = document.querySelector("table.lohn-tbl");
      const tr = t ? [...t.querySelectorAll("tr.lm-row")][k] : null;
      const b = tr && tr.querySelector("td.lohn-zeile-akt button.btn-ghost");
      if (!b) return { ok: false, grund: "le bouton « ↩ Freigabe zuruecknehmen » est absent de la ligne liberee" };
      if (b.disabled) return { ok: false, grund: "le bouton « ↩ Freigabe zuruecknehmen » est eteint" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
    }, rang);
    if (!clic.ok) {
      return { statut: "FAIL", lu: { ligneAvant, clic, zurueckgelassen: residu },
        grund: `${clic.grund} — ${residu}` };
    }

    const boite = await boxAbwarten(page, 10);
    if (!boite.ok) {
      const t = await toastsSammeln(page, 6, vorherToasts);
      return { statut: "FAIL", lu: { ligneAvant, toasts: t.alle.map((x) => `${x.typ}:${x.text}`), zurueckgelassen: residu },
        grund: `le bouton de reprise a ete pousse mais aucune boite de motif ne s ouvre — ${residu}` };
    }
    // (1) LE MOTIF EST OBLIGATOIRE : le bouton doit etre ferme, champ vide.
    const leer = await boxLesen(page);
    const motiv = `${MARKE} (${LAUF}) : Ruecknahme der Freigabe, die dieser Schritt soeben selbst gesetzt hat (S68).`;
    await boxEingabe(page, motiv);
    await warten(400);
    const gefuellt = await boxLesen(page);
    if (!gefuellt || !gefuellt.okFrei) {
      await boxAbbrechen(page);
      return { statut: "FAIL", lu: { ligneAvant, leer, gefuellt, zurueckgelassen: residu },
        grund: `le motif a ete saisi mais le bouton de la boite reste ferme — ${residu}` };
    }
    const ok = await boxOk(page);
    if (!ok) {
      await boxAbbrechen(page);
      return { statut: "FAIL", lu: { ligneAvant, leer, gefuellt, zurueckgelassen: residu },
        grund: `le bouton de la boite n a pas pu etre pousse — ${residu}` };
    }

    // (2) LA PASTILLE DISPARAIT, LE BOUTON 💶 REVIENT.
    const nach = await bisWahr(
      () => ev(page, (k) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const t = document.querySelector("table.lohn-tbl");
        const tr = t ? [...t.querySelectorAll("tr.lm-row")][k] : null;
        const akt = tr && tr.querySelector("td.lohn-zeile-akt");
        if (!akt) return null;
        return { frei: !!akt.querySelector(".wchip.green"),
          knopfFreigeben: !!akt.querySelector("button.btn-prim"),
          knopfZurueck: !!akt.querySelector("button.btn-ghost"),
          zelle: n(akt.innerText) };
      }, rang),
      (x) => x && !x.frei && x.knopfFreigeben, 45);
    const toasts = await toastsSammeln(page, 5, vorherToasts);
    const schreib = await schreibungenAbwarten(page, 60);
    const lu = {
      mitarbeiter: ligneAvant.name, vorbereitet: "Freigabe posee par ce geste, puis reprise : rien de trouve n a ete defait",
      unberuehrt: sicher.gefunden || [],
      pflichtfeld: { okFreiOhneGrund: leer ? leer.okFrei : null, label: leer ? leer.text : null, titelWennZu: leer ? leer.okTitel : null },
      grund: motiv, box: gefuellt, zelleNachher: nach.wert,
      toasts: toasts.alle.map((x) => `${x.typ}:${x.text}`), schreibungen: schreib,
    };
    if (leer && leer.okFrei) {
      return { statut: "FAIL", lu, grund: "le champ « Grund (Pflicht) » n est pas obligatoire : le bouton de la boite etait deja ouvert avec un motif vide" };
    }
    if (!nach.ok) {
      // La reprise EST la fonction : quand elle echoue, la Freigabe que ce
      // geste a posee reste en place. On ne le tait pas — c est la paie d un
      // homme de la campagne qui reste verrouillee.
      lu.zurueckgelassen = `RESIDU : la Freigabe posee par ce geste sur ${ligneAvant.name} n a pas pu etre reprise et reste en place`;
      return { statut: "FAIL", lu,
        grund: (toasts.fehler.length
          ? `la porte a refuse la reprise : « ${toasts.fehler[0].text} »`
          : "le motif a ete confirme mais la ligne porte toujours la pastille verte apres 45 s")
          + ` — la Freigabe posee par ce geste sur ${ligneAvant.name} reste donc en place, a reprendre au pupitre` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S68 · Lohn-Monat › Pruefassistent (le panneau des anomalies)
  //
  //  Fiche : lecture pure, EN TETE de l ecran (« on regarde d abord ce qui
  //  cloche »). Elle nomme trois surfaces : la pastille d etat
  //  (« ✓ abschlussbereit » ou « ⚠ N schwere Punkte offen »), les tuiles de
  //  simulation (Brutto, Stunden, Null-Euro-Schicht, et selon le mois les
  //  Vorschuesse, le carburant, l ecart au mois precedent), et la liste des
  //  onze anomalies dont chacune porte un CLIC vers sa source.
  //
  //  UN ECRAN ATTEINT ET RELU EST UN PASS. Mais un aiguillage qui n aiguille
  //  pas n est pas joue : quand une anomalie porte une destination
  //  (`.kf-item-z-klick`), on la pousse et on relit OU l on a atterri (l entree
  //  active de la barre laterale, ou l onglet actif du module Lohn), puis on
  //  revient. Le mois sans aucune anomalie est un etat legitime de la
  //  fonction : la ligne « Keine Auffaelligkeiten » est alors ce qu on relit.
  //
  //  ET LA PROMESSE EST TENUE, CETTE FOIS. Le geste enregistrait
  //  `gewechselt:false` et rendait PASS quand meme : un aiguillage mort —
  //  destination refusee par `go()` pour ce profil, `onZiel` absent, handler
  //  casse — passait au vert. Il rend FAIL. La lecture du menu, elle, prenait
  //  le PREMIER `.side-grp-items button.on` du document, et le groupe
  //  « Mitarbeiter-Ansicht » (`.mvs-grp`) partage cette classe : le menu
  //  pouvait valoir "" avant comme apres, et aucun changement ne se voyait.
  //  On l exclut, comme `_a9-navi.mjs` le fait deja.
  //
  //  ENFIN, LE RETOUR SE MESURE. `zielOeffnen` REMPLIT la recherche globale
  //  du module avec le nom de l homme (`if (z.name) setSuche(z.name)`) et rien
  //  ne la vide : le geste suivant lisait un tableau et une liste de cas
  //  filtres sur ce nom. C est `zumLohn` qui la vide maintenant (point 9), et
  //  ce geste-ci verifie que son retour au Lohn-Monat a bien eu lieu.
  // ----------------------------------------------------------
  "lohn-pruefassistent": async (page, o) => {
    const nav = await zumMonat(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };

    const lire = () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = document.querySelector("section.sec.lohn-pruef");
      if (!s) return { da: false };
      const chip = s.querySelector(".sec-h .kf-chip");
      return {
        da: true,
        titel: n((s.querySelector(".sec-t") || {}).innerText),
        chipText: chip ? n(chip.innerText) : null,
        chipKlasse: chip ? chip.className : null,
        zahlen: [...s.querySelectorAll(".kf-zahlen .kf-zahl")].map((z) => ({
          wert: n((z.querySelector("b") || {}).innerText), label: n((z.querySelector("span") || {}).innerText),
        })),
        okZeile: n((s.querySelector(".okrow") || {}).innerText) || null,
        punkte: [...s.querySelectorAll(".kf-liste .kf-item")].map((k) => ({
          name: n((k.querySelector(".kf-item-t") || {}).innerText),
          klasse: k.className,
          chips: [...k.querySelectorAll(".kf-chip")].map((c) => n(c.innerText)),
          zeilen: [...k.querySelectorAll(".kf-item-z")].map((z) => n(z.innerText)).slice(0, 6),
          klickbar: k.querySelectorAll(".kf-item-z-klick").length,
        })),
        gemischt: [...s.querySelectorAll(".kf-liste .kf-item .kf-chip.blau")].map((c) => n(c.innerText)),
      };
    });

    const p = await bisWahr(lire, (x) => x.da && (x.zahlen || []).length > 0, 25);
    if (!p.ok) {
      return { statut: "BLOCKED", lu: p.wert,
        grund: "le panneau PRUEFASSISTENT (section.sec.lohn-pruef) ne se rend pas avec ses tuiles de simulation" };
    }
    const panneau = p.wert;
    if (!panneau.chipText) {
      return { statut: "FAIL", lu: panneau,
        grund: "le panneau est la mais sa pastille d etat (.sec-h .kf-chip) manque : on ne peut pas lire si le mois est abschlussbereit" };
    }

    // OU SOMMES-NOUS ? Le groupe « Mitarbeiter-Ansicht » (`.mvs-grp`) partage
    // la classe `.side-grp-items` et ses entrees sont des NOMS DE SALARIES :
    // on l exclut, sans quoi la lecture peut valoir "" avant comme apres.
    const wo = () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const m = document.querySelector(".side-grp:not(.mvs-grp) .side-grp-items button.on");
      return {
        menue: n((m || {}).innerText),
        view: m ? (m.getAttribute("data-view") || "") : "",
        reiter: n(((document.querySelector(".plan-toolbar .seg2 button.on")) || {}).innerText),
        suche: (document.querySelector(".plan-toolbar input.search") || {}).value || "",
      };
    });

    // L aiguillage, quand il existe.
    const sprung = { angeboten: (panneau.punkte || []).reduce((a, k) => a + k.klickbar, 0) };
    if (sprung.angeboten > 0) {
      const vorher = await wo();
      const clic = await ev(page, () => {
        const b = document.querySelector("section.sec.lohn-pruef .kf-item-z-klick");
        if (!b || b.disabled) return { ok: false, grund: "l aiguillage annonce n est ni present ni actif au moment du clic" };
        const t = (b.innerText || "").replace(/\s+/g, " ").trim();
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, text: t.slice(0, 160) };
      });
      sprung.vorher = vorher;
      sprung.geklickt = !!clic.ok;
      sprung.zeile = clic.text || null;
      if (clic.ok) {
        const gelandet = await bisWahr(wo,
          (x) => x.menue !== vorher.menue || x.view !== vorher.view || x.reiter !== vorher.reiter, 20);
        sprung.nachher = gelandet.wert;
        sprung.gewechselt = gelandet.ok;
        // CE QUE L AIGUILLAGE A ECRIT DANS LA RECHERCHE, avant qu on n y
        // touche : c est le fait a consigner (`setSuche(z.name)`).
        sprung.sucheBeimSprung = (gelandet.wert && gelandet.wert.suche) || "";
        // On revient d ou l on vient : les gestes suivants repartent du mois —
        // et `zumMonat` vide au passage cette recherche, puis verifie le mois.
        const retour = await zumMonat(page, o);
        sprung.rueckkehr = retour.ok;
        sprung.rueckkehrGrund = retour.ok ? null : retour.grund;
        // Et on PROUVE qu elle est vide : sans cela, le geste suivant lirait
        // un tableau et une liste de cas filtres sur ce nom.
        sprung.sucheNachher = await sucheLesen(page);
      } else {
        sprung.gewechselt = false;
        sprung.klickGrund = clic.grund;
      }
    }

    const lu = {
      monat: panneau.titel, pastille: { text: panneau.chipText, klasse: panneau.chipKlasse },
      zahlen: panneau.zahlen, punkte: panneau.punkte.slice(0, 8),
      keineAuffaelligkeiten: panneau.okZeile, sprung,
    };
    // Un aiguillage qui n aiguille pas n est pas joue.
    if (sprung.angeboten > 0 && !sprung.geklickt) {
      return { statut: "FAIL", lu,
        grund: `le panneau offre ${sprung.angeboten} aiguillage(s) mais aucun n a pu etre pousse : ${sprung.klickGrund}` };
    }
    if (sprung.angeboten > 0 && sprung.gewechselt !== true) {
      return { statut: "FAIL", lu,
        grund: `l aiguillage « ${sprung.zeile} » a ete pousse et l ecran n a pas bouge en 20 s : entree de menu « ${(sprung.nachher && sprung.nachher.menue) || "—"} » (vue « ${(sprung.nachher && sprung.nachher.view) || "—"} ») et onglet « ${(sprung.nachher && sprung.nachher.reiter) || "—"} » inchanges — la destination est refusee a ce profil ou le clic ne mene nulle part` };
    }
    if (sprung.angeboten > 0 && sprung.rueckkehr !== true) {
      return { statut: "FAIL", lu,
        grund: `l aiguillage a bien mene a « ${(sprung.nachher && (sprung.nachher.view || sprung.nachher.menue)) || "?"} » mais le retour au Lohn-Monat a echoue : ${sprung.rueckkehrGrund} — les gestes suivants ne repartiraient pas du mois` };
    }
    if (sprung.angeboten > 0 && sprung.sucheNachher) {
      return { statut: "FAIL", lu,
        grund: `la recherche du module porte encore « ${sprung.sucheNachher} » apres le retour (l aiguillage y avait pose « ${sprung.sucheBeimSprung || "?"} ») : tout ce que les gestes suivants liraient serait filtre sur ce nom` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S68 · Klaerung › Fall anlegen (« Klaerung erforderlich »)
  //
  //  Fiche : l onglet Klaerung offre soit le formulaire « Fall anlegen » (nom,
  //  mois, Schicht, motif), soit un clic sur un candidat que la liste ramasse
  //  d elle-meme. La porte cree l enregistrement au statut « Klaerung
  //  erforderlich » — le premier des cinq du circuit — trace
  //  `lohnklaerung_angelegt`, et NE SONNE PAS a ce stade.
  //
  //  ON JOUE LE FORMULAIRE, parce que c est la voie qui existe toujours : les
  //  candidats du plan dependent d un Ausfall ouvert ou d une Schicht non
  //  confirmee, et le monde des quatorze jours peut n en porter aucun. Le cas
  //  porte la marque STABLE du lot, ce qui le rend relisible sans ambiguite et
  //  le distingue de tout cas de la campagne.
  //
  //  ET IL N EN OUVRE JAMAIS UN SECOND. La marque etait horodatee : un rejeu
  //  ne retrouvait pas le cas d hier et en ajoutait un. Or un cas ouvert
  //  RETIENT la Freigabe du Lohn de TOUT LE MONDE sur ce mois et fait echouer
  //  le point « Lohn-Klaerungen erledigt » du Monatsabschluss
  //  (klaerung.js#offeneFaelleImMonat, abschluss/logic.js:115-116) : N
  //  lancements auraient ferme octobre N fois, et les gestes `lohn-freigeben`
  //  des lots suivants auraient rendu BLOCKED sans que personne sache
  //  pourquoi. Quand le cas du lot est deja au dossier, le geste rend BLOCKED
  //  en le NOMMANT et en disant comment le refermer — il ne relit pas le cas
  //  d hier pour en tirer un vert (ce serait le rapport d un autre tour).
  //
  //  CE QUE CE GESTE LAISSE : un cas ouvert, exactement un, et il le dit dans
  //  `lu.zurueckgelassen`. Le circuit se ferme dans le lot lohn-2 (geklaert,
  //  puis « fuer Lohn freigegeben ») ou a la main par « ✕ Fall verwerfen ».
  //
  //  CE QU ON RELIT : la carte du cas — son numero (K-AAAA-MM-NNN, decision
  //  26b), le nom de l homme, la pastille de statut par sa CLASSE (`wchip red`
  //  = « Klaerung erforderlich », STATUS_FARBE de KlaerungTab.jsx), le motif
  //  dans la grille de faits, et le compteur de la barre. On relit AUSSI que
  //  le formulaire s est vide : c est l effet que la porte declenche au succes.
  // ----------------------------------------------------------
  "lohn-klaerung-anlegen": async (page, o) => {
    const nav = await zurKlaerung(page, o);
    if (!nav.ok) return { statut: "BLOCKED", lu: nav.lu || nav, grund: nav.grund };
    const avant = await faelleLesen(page);
    if (!avant.da) return { statut: "BLOCKED", lu: avant, grund: "l onglet Klaerung ne se rend pas (.kf-lt.lohn-klr absent)" };
    if (!avant.formular) {
      return { statut: "BLOCKED", lu: avant,
        grund: "la carte « Fall anlegen » (.uk-karte.klr-neu) est absente de l onglet Klaerung : ce profil ne peut pas ouvrir de cas" };
    }
    // UN SEUL CAS POUR CE LOT, ET IL NE S EN AJOUTE PAS UN PAR REJEU.
    const schon = fallSuchen(avant.faelle, MARKE);
    if (schon >= 0) {
      const f = avant.faelle[schon];
      return { statut: "BLOCKED",
        lu: { avant, bestehenderFall: f, marke: MARKE,
          zurueckgelassen: `le cas ${f.nummer || "(sans numero)"} de ce lot est ouvert sur ${f.monat || "?"} et retient la Freigabe du Lohn de tout le monde sur ce mois` },
        grund: `un cas de Klaerung de ce lot est deja ouvert — ${f.nummer || "(sans numero)"} · ${f.name} · ${f.monat || "?"} · statut « ${f.statusText} ». En ouvrir un second ajouterait un cas qui retient la Freigabe et le Monatsabschluss du mois entier ; et relire celui d hier ne dirait rien de ce lancement-ci. A refermer d abord (lot lohn-2 : geklaert puis « fuer Lohn freigegeben ») ou a ecarter par « ✕ Fall verwerfen »` };
    }

    const grund = `${MARKE} (${LAUF}) : Pruefung der Abbildung, Fall zum Wiederlesen angelegt.`;
    const rempli = await formularFuellen(page, { name: MA_FALL, schicht: `${MARKE} · ${TAG_ISO}`, grund });
    if (!rempli.ok) return { statut: "BLOCKED", lu: { avant, rempli }, grund: rempli.grund };
    await warten(300);
    const vorherToasts = await toastsMarke(page);
    const envoye = await formularAbschicken(page);
    if (!envoye.ok) return { statut: "BLOCKED", lu: { avant, rempli }, grund: envoye.grund };

    const venu = await bisWahr(() => faelleLesen(page), (x) => fallSuchen(x.faelle, MARKE) >= 0, 45);
    const toasts = await toastsSammeln(page, 5, vorherToasts);
    const schreib = await schreibungenAbwarten(page, 60);
    const etat = venu.wert || avant;
    const rang = etat ? fallSuchen(etat.faelle, MARKE) : -1;
    const fall = rang >= 0 ? etat.faelle[rang] : null;
    // Le formulaire se vide au succes (KlaerungTab.jsx#anlegen).
    const formular = await ev(page, () => {
      const k = document.querySelector(".kf-lt.lohn-klr .uk-karte.klr-neu");
      const sel = k && k.querySelector("select");
      const jw = k && !sel ? k.querySelector(".jw-knopf .jw-wert") : null;   // audit lot 1 : le libelle de la maison
      const ta = k && k.querySelector("textarea");
      return { auswahl: sel ? sel.value : (jw ? (jw.innerText || "").replace(/\s+/g, " ").trim() : null), grund: ta ? ta.value : null };
    });
    const lu = {
      mitarbeiter: rempli.gewaehlt, gewollt: MA_FALL, marke: MARKE, grund,
      vorher: { anzahl: avant.anzahl, zaehler: avant.zaehler },
      nachher: { anzahl: etat.anzahl, zaehler: etat.zaehler, sperre: etat.sperre },
      fall, formularLeer: formular,
      toasts: toasts.alle.map((x) => `${x.typ}:${x.text}`), schreibungen: schreib,
      zurueckgelassen: fall
        ? `ce geste laisse le cas ${fall.nummer || "(sans numero)"} OUVERT sur ${fall.monat || "?"} : tant qu il n est pas « fuer Lohn freigegeben » ou ecarte, il retient la Freigabe du Lohn et le Monatsabschluss de ce mois pour TOUT LE MONDE`
        : null,
    };
    if (!fall) {
      return { statut: "FAIL", lu,
        grund: toasts.fehler.length
          ? `le cas n a pas ete cree : « ${toasts.fehler[0].text} »`
          : `le cas pose ne parait pas dans la liste apres 45 s (${etat.anzahl} carte(s) a l ecran)` };
    }
    if (!/\bred\b/.test(String(fall.statusKlasse || ""))) {
      return { statut: "FAIL", lu,
        grund: `le cas est la mais sa pastille de statut n est pas celle de « Klaerung erforderlich » : classe « ${fall.statusKlasse} », texte « ${fall.statusText} »` };
    }
    if (!/^K-\d{4}-\d{2}-\d{3}$/.test(fall.nummer || "")) {
      return { statut: "FAIL", lu, grund: `le cas ne porte pas de numero lisible (decision 26b) : « ${fall.nummer}»` };
    }
    // LE CAS NOMME-T-IL L HOMME QUE LA SONDE A VOULU NOMMER ? Un cas de
    // Klaerung ouvert contre quelqu un d autre reste ouvert et retient la paie
    // du mois : `gewaehlt` etait ecrit dans `lu` et aucun verdict ne le lisait.
    if (String(fall.name || "") !== String(rempli.gewaehlt || "")) {
      return { statut: "FAIL", lu,
        grund: `la carte du cas nomme « ${fall.name} » alors que le formulaire a choisi « ${rempli.gewaehlt} »` };
    }
    if (!String(fall.name || "").includes(MA_FALL)) {
      return { statut: "FAIL", lu,
        grund: `le cas a ete ouvert contre « ${fall.name} », qui n est pas l homme que ce geste nomme (« ${MA_FALL} ») : un cas ouvert retient la paie du mois, il ne doit nommer personne d autre` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S69 · Klaerung › poser la question a l Einsatzleitung
  //
  //  Fiche : dans le cas ouvert, champ question puis bouton d envoi ; la porte
  //  passe le statut a « Frage gesendet », trace `lohnklaerung_gefragt` et
  //  sonne chez `dispo:einsatzleiter`. La reponse, elle, se donne AILLEURS
  //  (Durchfuehrung, section « KLAERUNGEN DES LOHNBUEROS ») et sous un AUTRE
  //  compte : elle n appartient pas a ce geste, et ce lot ne la simule pas.
  //
  //  CE QU ON RELIT, ICI, SOUS CE COMPTE :
  //   · la pastille de statut passe a la classe `amber` (STATUS_FARBE :
  //     « Frage gesendet ») — le statut se lit dans sa pastille ;
  //   · le fil du cas porte le message `.klr-msg.frage` avec LE TEXTE ENVOYE ;
  //   · la ligne d attente `.hint.klr-warte` parait ;
  //   · le fait « Verantwortlich » de la grille passe a l Einsatzleitung.
  //  PRECONDITION : un cas ouvert. Il vient du geste precedent ; s il manque
  //  (rejeu isole), ce geste l ouvre lui-meme a l ecran.
  // ----------------------------------------------------------
  "lohn-klaerung-fragen": async (page, o) => {
    const sicher = await fallSichern(page, o);
    if (!sicher.ok) {
      return { statut: "BLOCKED", lu: sicher.etat || sicher.lu || null,
        grund: `aucun cas de Klaerung a interroger, et la precondition n a pas pu etre fabriquee a l ecran : ${sicher.grund}` };
    }
    // Le rang se relit APRES la fabrication : la liste a pu bouger entre-temps
    // (un cas neuf s ajoute en queue, un cas libere sort de la vue).
    const avant = await faelleLesen(page);
    const rang = fallSuchen(avant.faelle, MARKE);
    const fallAvant = rang >= 0 ? avant.faelle[rang] : null;
    if (!fallAvant) {
      return { statut: "BLOCKED", lu: avant, grund: "le cas de ce lancement n est plus dans la liste au moment de poser la question" };
    }
    if (fallAvant.frage) {
      // SEQUENCE FINALE : le cas du lot porte deja sa question — il est la
      // precondition d einsatzleiter-durch-klaerung-lohn, on n y touche pas.
      // Dans la fenetre, la fonction se rejoue sur un cas NEUF (sous-marque
      // « SCHLUSS »), que la restauration retire avec `state:lohnklaerung`.
      if (SCHLUSS_PHASE === "spielen") return klaerungFragenImFenster(page, o, fallAvant);
      return { statut: "BLOCKED", lu: fallAvant,
        grund: `le cas ${fallAvant.nummer} porte deja une question : ce lancement ne peut pas en poser une seconde sans ecraser la premiere` };
    }

    const ouvre = await fallKnopfPost(page, rang);
    if (!ouvre.ok) return { statut: "BLOCKED", lu: { fallAvant, ouvre }, grund: ouvre.grund };
    const champ = await bisWahr(
      () => ev(page, (k) => {
        const karte = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")][k];
        const ta = karte && karte.querySelector(".klr-akt .klr-form textarea");
        const lab = karte && karte.querySelector(".klr-akt .klr-form");
        return { da: !!ta, label: lab ? (lab.innerText || "").replace(/\s+/g, " ").trim().slice(0, 80) : null };
      }, rang),
      (x) => x.da, 15);
    if (!champ.ok) {
      return { statut: "FAIL", lu: { fallAvant, ouvre, champ: champ.wert },
        grund: "le bouton « 📨 Frage an Einsatzleitung » a ete pousse mais aucun champ de question ne s ouvre dans la carte" };
    }

    const frage = `${MARKE} : War der Mitarbeiter an diesem Tag wirklich auf der Baustelle? Bitte um Bestaetigung der Einsatzleitung.`;
    const gefuellt = await fallFrageFuellen(page, rang, frage);
    if (!gefuellt) return { statut: "FAIL", lu: { fallAvant, champ: champ.wert }, grund: "le champ de question n a pas accepte le texte" };
    await warten(300);
    const vorherToasts = await toastsMarke(page);
    const envoi = await fallKnopfPost(page, rang);
    if (!envoi.ok) return { statut: "FAIL", lu: { fallAvant, envoi }, grund: envoi.grund };

    const nach = await bisWahr(
      () => faelleLesen(page),
      (x) => {
        const j = fallSuchen(x.faelle, MARKE);
        return j >= 0 && !!x.faelle[j].frage;
      }, 45);
    const toasts = await toastsSammeln(page, 5, vorherToasts);
    const schreib = await schreibungenAbwarten(page, 60);
    const etat = nach.wert || avant;
    const j = fallSuchen(etat.faelle, MARKE);
    const fall = j >= 0 ? etat.faelle[j] : null;
    const lu = {
      nummer: fallAvant.nummer, mitarbeiter: fallAvant.name, frage,
      vorher: { status: fallAvant.statusText, klasse: fallAvant.statusKlasse, verantwortlich: fallAvant.fakten && fallAvant.fakten.Verantwortlich },
      nachher: fall ? { status: fall.statusText, klasse: fall.statusKlasse, frage: fall.frage,
        wartet: fall.wartet, fakten: fall.fakten, knoepfe: fall.knoepfe } : null,
      zaehler: etat.zaehler, sperre: etat.sperre,
      toasts: toasts.alle.map((x) => `${x.typ}:${x.text}`), schreibungen: schreib,
    };
    if (!fall || !fall.frage) {
      return { statut: "FAIL", lu,
        grund: toasts.fehler.length
          ? `la question n est pas partie : « ${toasts.fehler[0].text} »`
          : "la question a ete envoyee mais le fil du cas ne la porte pas apres 45 s" };
    }
    if (!String(fall.frage).includes(MARKE)) {
      return { statut: "FAIL", lu, grund: `le fil porte une question qui n est pas celle qui vient d etre envoyee : « ${String(fall.frage).slice(0, 120)}»` };
    }
    if (!/\bamber\b/.test(String(fall.statusKlasse || ""))) {
      return { statut: "FAIL", lu,
        grund: `la question est au fil mais la pastille de statut n est pas celle de « Frage gesendet » : classe « ${fall.statusKlasse} », texte « ${fall.statusText} »` };
    }
    if (!fall.wartet) {
      return { statut: "FAIL", lu, grund: "le statut a bascule mais la ligne d attente (.hint.klr-warte) qui dit a qui la balle appartient n est pas la" };
    }
    return { statut: "PASS", lu };
  },
};

// ------------------------------------------------------------
//  AUCUN MONTANT DE CE LOT N EST DONNE PAR LE MONDE, et c est voulu : la
//  question de la Freigabe porte le montant que l ECRAN vient de calculer
//  (`eur(auszahlung)`), pas un chiffre de l oracle. On le RELIT donc tel quel
//  dans `frage.text` au lieu de le comparer a une valeur attendue — et
//  `hatBetrag` reste a disposition du pupitre pour le confronter a un montant
//  precis quand il en tiendra un (l espace avant l euro est insecable :
//  chercher « 300,00 € » a la main echouerait).
// ------------------------------------------------------------
export const HILFE = { hatBetrag, MARKE, MA_FALL, TAG_ISO };

// ============================================================
//  24.09.2026 — LA SEQUENCE FINALE : lohn-klaerung-fragen SUR UN CAS NEUF.
//
//  LE SEMOIR MIS HORS SERVICE (BE-SEMOIRE.json, « aktiv »: false). Rejoue sur
//  le cas « BE-LOHN-S68 » qui porte DEJA sa question, ce geste rendait
//  BLOCKED et effacait son PASS ; rejoue quand le cas est sorti de la vue, il
//  en ouvrait un nouveau et le laissait « Frage gesendet » — un cas ouvert
//  retient la Freigabe ET le Monatsabschluss du mois pour tout le monde
//  (klaerung.js#offeneFaelleImMonat).
//
//  DANS LA FENETRE photo A → restauration de A, ce cas ouvert ne coute plus
//  rien : `state:lohnklaerung` est dans ZUSATZ_BACKUP_KEYS, la restauration
//  le retire. La fonction se rejoue donc ENTIERE sur un cas NEUF, reconnu a
//  sa sous-marque « BE-LOHN-S68 · SCHLUSS <lauf> » (la marque du lot reste
//  en tete : einsatzleiter-durch-klaerung-lohn la cherche), et le cas deja
//  interroge n est pas touche. PASS sur les quatre faits de la fiche, relus :
//  la question au fil, la pastille `amber`, la ligne d attente, et le fait
//  « Verantwortlich ». Le cas reste OUVERT : pas de retrait, c est la
//  restauration.
//  Ecrit : state:lohnklaerung (le cas, sa question, son statut),
//  state:notifv2 (cloche a dispo:einsatzleiter), state:eventlog
//  (lohnklaerung_angelegt, lohnklaerung_gefragt).
//  ORDRE : APRES chefin-lohn-freigeben et chefin-lohn-freigabe-zurueck (le
//  cas ouvert retient toutes les Freigaben de 2026-10), AVANT
//  einsatzleiter-durch-klaerung-lohn s il est joue dans la fenetre.
// ============================================================

/** LA GUETTE DES TOASTS, ARMEE AVANT LE CLIC (regle de la sequence) : un
 *  MutationObserver ramasse chaque toast PAR ELEMENT des qu il parait (patron
 *  de gf-3 `toastWache`), quelle que soit la duree de son sejour. Rend la
 *  MARQUE (le rang courant) ; `schlussToastsSeit` rend ce qui est ne apres. */
const schlussToastWache = (page) => ev(page, () => {
  if (!window.__lohn1SchlussWache) {
    window.__lohn1SchlussToasts = [];
    const gesehen = new WeakSet();
    const sammeln = () => {
      for (const t of document.querySelectorAll('[data-testid="toast"]')) {
        if (gesehen.has(t)) continue;
        const text = String(t.innerText || "").replace(/\s+/g, " ").trim();
        if (!text) continue;
        gesehen.add(t);
        window.__lohn1SchlussToasts.push({ typ: t.getAttribute("data-typ") || "", text: text.slice(0, 240) });
      }
    };
    window.__lohn1SchlussWache = new MutationObserver(sammeln);
    window.__lohn1SchlussWache.observe(document.body, { childList: true, subtree: true, characterData: true });
    sammeln();
  }
  return window.__lohn1SchlussToasts.length;
}).catch(() => null);
const schlussToastsSeit = (page, marke) => ev(page, (m) => (window.__lohn1SchlussToasts ? window.__lohn1SchlussToasts.slice(m || 0) : null), marke).catch(() => null);
/** Attend le FAIT (`pruefen` sur `lire()`), 240 s au plus, et s arrete au
 *  premier toast « err » ne apres la marque : un refus se lit PENDANT
 *  l attente. Rend { ok, wert, refus, toasts }. */
async function schlussFaktOderRefus(page, lire, pruefen, marke, sekunden = 240) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    try { letzte = await lire(); } catch { letzte = null; }
    const toasts = (await schlussToastsSeit(page, marke)) || [];
    if (letzte != null && pruefen(letzte)) return { ok: true, wert: letzte, refus: null, toasts };
    const refus = toasts.find((t) => t.typ === "err") || null;
    if (refus || Date.now() > fin) return { ok: false, wert: letzte, refus, toasts };
    await warten(700);
  }
}

async function klaerungFragenImFenster(page, o, fallAlt) {
  const schluss = {
    phase: SCHLUSS_PHASE,
    schreibt: "state:lohnklaerung (cas neuf, question, statut « Frage gesendet »), state:notifv2 (cloche dispo:einsatzleiter), state:eventlog",
    backup_keys: ["state:lohnklaerung", "state:notifv2", "state:eventlog"],
    retrait: "aucun dans la recette : la restauration de la photo A retire le cas neuf",
    nicht_rueckgaengig: "rien du magasin ; le cas ouvert retient toutes les Freigaben de 2026-10 jusqu a la restauration",
  };
  const w = stagingWache(page);
  if (!w.ok) return { statut: "BLOCKED", lu: { schluss: { ...schluss, wache: w }, fall_mit_frage: fallAlt },
    grund: `lohn-klaerung-fragen · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${w.grund}` };
  const sub = `${MARKE} · SCHLUSS ${LAUF}`;
  const nav = await zurKlaerung(page, o);
  if (!nav.ok) return { statut: "BLOCKED", lu: { schluss }, grund: `SEQUENCE FINALE · ${nav.grund}` };
  let etat = await faelleLesen(page);
  let rang = fallSuchen(etat.faelle, sub);
  if (rang < 0) {
    const rempli = await formularFuellen(page, { name: MA_FALL, schicht: `${sub} · ${TAG_ISO}`,
      grund: `${sub} : Schlusssequenz, Fall für die Rückfrage an die Einsatzleitung angelegt.` });
    if (!rempli.ok) return { statut: "BLOCKED", lu: { schluss, rempli }, grund: `SEQUENCE FINALE · ${rempli.grund}` };
    await warten(300);
    const t0 = await schlussToastWache(page);
    const envoye = await formularAbschicken(page);
    if (!envoye.ok) return { statut: "BLOCKED", lu: { schluss }, grund: `SEQUENCE FINALE · ${envoye.grund}` };
    const venu = await schlussFaktOderRefus(page, () => faelleLesen(page), (x) => fallSuchen(x.faelle, sub) >= 0, t0);
    if (!venu.ok) {
      return { statut: venu.refus ? "BLOCKED" : "FAIL", lu: { schluss, toasts: venu.toasts },
        grund: `SEQUENCE FINALE · le cas neuf « ${sub} » ne parait pas dans la liste${venu.refus ? ` — la porte refuse : « ${venu.refus.text} »` : " en 240 s"}` };
    }
    etat = venu.wert;
    rang = fallSuchen(etat.faelle, sub);
  }
  const fallAvant = etat.faelle[rang];
  if (fallAvant.frage) {
    return { statut: "BLOCKED", lu: { schluss, fallAvant },
      grund: `SEQUENCE FINALE · le cas neuf ${fallAvant.nummer} de ce lancement porte deja une question : rien a reposer` };
  }
  const ouvre = await fallKnopfPost(page, rang);
  if (!ouvre.ok) return { statut: "FAIL", lu: { schluss, fallAvant, ouvre }, grund: `SEQUENCE FINALE · ${ouvre.grund}` };
  const champ = await bisWahr(() => ev(page, (k) => {
    const karte = [...document.querySelectorAll(".kf-lt.lohn-klr .uk-karte.klr-fall")][k];
    return { da: !!(karte && karte.querySelector(".klr-akt .klr-form textarea")) };
  }, rang), (x) => x.da, 15);
  if (!champ.ok) return { statut: "FAIL", lu: { schluss, fallAvant }, grund: "SEQUENCE FINALE · « 📨 Frage an Einsatzleitung » ne rend aucun champ de question dans la carte" };
  const frage = `${sub} : War der Mitarbeiter an diesem Tag wirklich auf der Baustelle? Bitte um Bestaetigung der Einsatzleitung.`;
  if (!(await fallFrageFuellen(page, rang, frage))) return { statut: "FAIL", lu: { schluss, fallAvant }, grund: "SEQUENCE FINALE · le champ de question n a pas accepte le texte" };
  await warten(300);
  const t1 = await schlussToastWache(page);
  const envoi = await fallKnopfPost(page, rang);
  if (!envoi.ok) return { statut: "FAIL", lu: { schluss, fallAvant, envoi }, grund: `SEQUENCE FINALE · ${envoi.grund}` };
  const nach = await schlussFaktOderRefus(page, () => faelleLesen(page), (x) => {
    const j = fallSuchen(x.faelle, sub);
    return j >= 0 && !!x.faelle[j].frage && /\bamber\b/.test(String(x.faelle[j].statusKlasse || "")) && !!x.faelle[j].wartet;
  }, t1);
  const toasts = { alle: nach.toasts || [], fehler: (nach.toasts || []).filter((t) => t.typ === "err") };
  await schreibungenAbwarten(page, 60);
  const e2 = nach.wert || (await faelleLesen(page));
  const j = fallSuchen(e2.faelle, sub);
  const fall = j >= 0 ? e2.faelle[j] : null;
  const lu = {
    schluss, fall_mit_frage_unberuehrt: { nummer: fallAlt.nummer, name: fallAlt.name, status: fallAlt.statusText },
    nummer: fallAvant.nummer, mitarbeiter: fallAvant.name, frage,
    vorher: { status: fallAvant.statusText, klasse: fallAvant.statusKlasse },
    nachher: fall ? { status: fall.statusText, klasse: fall.statusKlasse, frage: fall.frage, wartet: fall.wartet, fakten: fall.fakten } : null,
    zaehler: e2.zaehler, sperre: e2.sperre, toasts: toasts.alle.map((x) => `${x.typ}:${x.text}`),
  };
  if (!nach.ok || !fall) {
    return { statut: toasts.fehler.length ? "BLOCKED" : "FAIL", lu,
      grund: `SEQUENCE FINALE · ${toasts.fehler.length ? `la question n est pas partie : « ${toasts.fehler[0].text} »` : "le cas neuf ne relit pas, en 240 s, sa question au fil, la pastille amber et la ligne d attente"}` };
  }
  if (!String(fall.frage).includes(sub)) return { statut: "FAIL", lu, grund: `SEQUENCE FINALE · le fil porte une question qui n est pas celle envoyee : « ${String(fall.frage).slice(0, 120)} »` };
  return { statut: "PASS", lu };
}

// ------------------------------------------------------------
//  24.09.2026 — SEQUENCE FINALE : LA GARDE D HOTE (ET DU MODE « tables »)
//  AVANT LE PREMIER GESTE.
//  Sous JOSAN_V10_SCHLUSSSEQUENZ=spielen, l ancre refuse de jouer hors du
//  staging AVANT que le Kern ne fabrique sa precondition (`fallSichern`) :
//  rien n est touche. Sans la variable, le Kern joue seul, verdict inchange.
// ------------------------------------------------------------
{
  const kernKlaerungFragen = GESTE["lohn-klaerung-fragen"];
  GESTE["lohn-klaerung-fragen"] = async (page, o, g) => {
    if (SCHLUSS_PHASE === "spielen") {
      const w = stagingWache(page);
      if (!w.ok) return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: w } }, grund: `lohn-klaerung-fragen · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${w.grund}` };
      const ziel = await page.evaluate(() => { try { return localStorage.getItem("v2:write_to"); } catch { return null; } }).catch(() => null);
      if (ziel === "tables") return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: w, write_to: ziel } }, grund: "lohn-klaerung-fragen · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ce profil Chrome ecrit aussi dans les tables serveur (localStorage v2:write_to = « tables ») — ces lignes ne seraient pas rendues par la restauration de la photo A" };
    }
    return kernKlaerungFragen(page, o, g);
  };
}
