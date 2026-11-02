// ============================================================
//  BLOC BE · einsatzleiter · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S31  einsatzleiter-unbest-fall-erledigt  Bestätigungen — marquer un Planungs-Fall comme résolu
//   S32  einsatzleiter-wa-rueckmeldung  WhatsApp-Rückmeldung — envoyer le plan, relancer, marquer bestätigt, retirer un jour
//   S32  einsatzleiter-durch-alle-bestaetigen  Durchführung — « Alle offenen als durchgeführt bestätigen »
//   S32  einsatzleiter-durch-nicht-durchgefuehrt  Durchführung — « Nicht durchgeführt » (Schicht non payée, motif obligatoire)
//   S33  einsatzleiter-durch-zuruecknehmen  Durchführung — « Feststellung zurücknehmen »
//   S33  einsatzleiter-praesenz-kontrolle  Durchführung › Präsenz-Kontrolle — Plan ⇄ Realität
//   S33  einsatzleiter-durch-klaerung-ln  Durchführung › Klärungen des LN-Managements — répondre
//   S34  einsatzleiter-durch-klaerung-lohn  Durchführung › Klärungen des Lohnbüros — répondre (Bloc 13)
//   S34  einsatzleiter-antr-krank-decider  Anträge — décider une Krankmeldung (seule exception d'Anträge qu'elle tranche)
//   S34  einsatzleiter-antr-urlaub-voir  Anträge — voir un Urlaub ou un Tausch (sans pouvoir décider)
// ============================================================
//
//  CE QUE CE LOT SAIT DE SES ECRANS, ET OU IL L'A LU.
//
//  · Le menu. Les six entrees de ce lot vivent toutes dans le groupe
//    KOMMUNIKATION (App.jsx l.2035) : « WhatsApp » (vue `wa`),
//    « Bestätigungen » (vue `unbest`), « Durchführung » (vue `durchfuehrung`),
//    « Anträge » (vue `antr`). ATTENTION : « Bestätigungen » existe DEUX FOIS
//    dans le menu, a la lettre — l'autre est la Personalakte, sous PERSONAL &
//    KOSTEN. On passe donc par `data-view`, le seul nom unique de ce menu
//    (naviZu, option `vue`), jamais par le libelle seul.
//
//  · La semaine. Les quatre vues sont bornees a la SEMAINE affichee : le
//    WeekPicker est rendu pour `plan, bilanz, wa, unbest, fuel, material, ln,
//    durchfuehrung, msgs` (App.jsx l.3220) et l'index de semaine vit dans
//    l'ecran Dispo, il survit au changement de vue. On choisit donc la semaine
//    du geste UNE FOIS sur le Wochenplan (`wocheSichern`), puis on navigue.
//
//  · Les statuts se lisent dans leur PASTILLE, jamais dans un bouton. Sur le
//    board Durchführung, `DURCH_META` (durchfuehrung/logic.js l.40) donne la
//    CLASSE : `green` pour « Durchgeführt », `red` pour « Nicht durchgeführt »,
//    `slate` pour « Noch nicht bestätigt ». On lit la classe, pas le mot :
//    « Durchgeführt » est contenu dans « Nicht durchgeführt », et le libelle
//    est traduit dans six langues.
//
//  · Les boutons d'une ligne se visent par leur CLASSE, pour la meme raison :
//    `button.bst-ok` = « ✓ Durchgeführt », `button.btn-ghost.sm` = « ✗ Nicht
//    durchgeführt », `button.linkbtn` = « ↩ Feststellung zurücknehmen »
//    (DurchfuehrungBoard.jsx l.515-534). Se tromper de bouton retire une paie.
//
//  · Le bouton de MASSE (« ✓ Alle offenen als durchgeführt bestätigen (N) »)
//    porte la meme classe `bst-ok` que celui d'une ligne. Il s'en distingue
//    par le fait qu'il ne vit PAS dans un `.kf-item` (l.465-474). C'est ce
//    test-la qui le trouve, jamais un compte de boutons.
//
//  · Toute question passe par la boite de la maison (`frage()`,
//    components/Bestaetigen.jsx) : `.modal-bg .modal.frage-box`, champs
//    `.frage-voll`, validation `.m-actions button.btn-prim`. Un geste arrete
//    sur cette boite ne rend NI erreur NI compte : on confirme, puis on relit
//    la liste. C'est la 10e forme du faux vert.
//    23.09 — les gestes destructeurs de la maison exigent desormais un MOTIF.
//    `frageAntworten` remplit donc TOUJOURS ce que la boite porte, sans
//    attendre qu'on lui passe un texte : sinon une boite qui gagne un champ
//    obligatoire garderait son bouton ferme et la recette rendrait un rouge
//    qui accuse l'ecran pour un retard de la recette. Deux champs peuvent
//    coexister (le MOT et le MOTIF) et ils partagent la classe `.frage-voll` :
//    ils se distinguent par `autocapitalize="characters"`, jamais par un
//    libelle — tout texte de la boite passe par `tt()`, six langues. Et si le
//    bouton reste ferme APRES le remplissage, on ne le force pas : le verdict
//    NOMME le champ reste vide et le titre que le bouton affiche.
//
//  CE QUE CE LOT S'INTERDIT DE TOUCHER. Le staging porte la campagne VT2609
//  jouee sur quatorze jours. Une recette a le droit de defaire CE QU'ELLE A
//  FABRIQUE ELLE-MEME ; elle n'a pas le droit de supprimer, annuler, defaire
//  ou rouvrir un objet TROUVE dans le monde — ni pour jouer sa fonction, ni
//  pour se fabriquer une precondition. Trois refus concrets vivent ici :
//   · « Feststellung zurücknehmen » ne joue QUE sur une ligne « Durchgeführt ».
//     Retracter un « Nicht durchgeführt » effacerait la penalite, la cloche et
//     le retrait de conduite d'un constat que la recette ne sait pas reposer.
//   · Le geste de MASSE ne joue que si la SEULE ligne ouverte est celle que la
//     recette vient d'ouvrir : il ecrit sur toutes les autres, et elles sont
//     des decisions de paie que personne n'a encore prises.
//   · La Krankmeldung remise en file est forcement une GENEHMIGT : une
//     abgelehnt ou une storniert rouverte ressortirait approuvee.
//  Quand la precondition ne peut pas se fabriquer sans toucher au monde, le
//  verdict est BLOCKED et il NOMME ce qui manque. Un BLOCKED honnete vaut mieux
//  qu'un vert paye par une donnee detruite.
//
//  CE QUE CE LOT REMET EN PLACE APRES LUI. Deux fonctions defont puis
//  refont une decision de paie (« Nicht durchgeführt », « zurücknehmen ») —
//  parce que leur fiche EST ce va-et-vient. Chacune note l'etat d'AVANT, joue
//  son fait, le relit, PUIS remet la ligne a « Durchgeführt » par la porte de
//  l'application (jamais par la base) et relit la remise en place —
//  `wiederDurchgefuehrt` joue aussi le formulaire de correction du mois clos,
//  ou le bouton n'ecrit rien sans motif. `lu.wiederhergestellt` porte ce
//  second constat. Quand la remise en place echoue, le verdict le DIT dans
//  son `grund` : la ligne reste ouverte et attend le pupitre. Ce n'est pas
//  une note de bas de page. Le geste de MASSE, lui, ne defait plus rien : sa
//  fiche ne le demande pas (voir son en-tete).
//
//  DEUX PIEGES DE MESURE, TROUVES AU 2e TOUR (17.09).
//   · Le defilement est LISSE : `html{scroll-behavior:smooth}` (styles.js
//     l.1006). Un `scrollIntoView` sans `behavior:"instant"` lance une
//     animation, et le rectangle lu juste apres est celui d'AVANT le
//     defilement : « ↩ Feststellung zurücknehmen » se mesurait en y=1192 pour
//     une fenetre de ~900 px, `elementFromPoint` rendait null, la recette
//     disait « recouvert par rien ». Tout `scrollIntoView` de ce lot est donc
//     instantane, et chaque clic mesure verifie que le point tombe DANS la
//     fenetre avant d'interroger ce qui le recouvre — un clic hors ecran
//     n'est pas un clic (7e forme du faux vert).
//   · Les ecritures se SUIVENT. `sSeriell` serialise par cle (storage.js
//     l.1233-1240) et un constat de Durchführung tient sa file jusqu'a ses
//     suites : Verlauf (repository.js l.313, sur `state:eventlog` que tous les
//     profils du balayage se disputent), cloche (l.352), note, Fahrgemeinschaft.
//     Le toast qui clot la commande (Board l.209-210) arrivait DEUX gestes
//     plus tard dans le journal du 2e tour ; la remise en place, en file
//     derriere, atterrissait APRES le verdict. `konstatAbwarten` attend donc
//     la pastille (le fait) ET le retour de la commande (la file libre) avant
//     que le geste suivant n'ecrive.
// ============================================================
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  warten, texte, verlauf, norm, schreibungenAbwarten, maName,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";
import {
  zumWochenplan, wocheSichern, toastsHorchen, toastsHolen,
  kartenLesen, tagIndex, kastenSchliessen,
} from "../_rz-el-gemeinsam.mjs";
// 24.09.2026 — la fenetre de la sequence finale, et le moyeu du lot 2 (ses
// portes du Wochenplan : poser un Kasten, y poser un homme).
import { fensterPruefen } from "./_schluss-fenster.mjs";
import {
  BE_HUB, beKastenPosieren, bePersonImTag, arbeitsWoche as hubWoche,
  eigeneKarten as hubKarten, kastenOeffnen as hubKastenOeffnen,
  beSamstagWiederBestaetigen,
} from "./einsatzleiter-2.mjs";

/** Le jour du lauf BE : l'horloge de la page y est posee par be-lauf.mjs
 *  (2026-10-07 a 10:00, heure de Berlin). La semaine du geste est donc celle
 *  du lundi 05.10.2026. */
const TAG = "2026-10-07";

/** LA MARQUE DE CE LOT. Elle nomme la campagne, le bloc, LE FICHIER et LE JOUR
 *  joue. Depuis que les boites de la maison exigent un motif sur les gestes
 *  destructeurs, ce champ obligatoire n'est plus une corvee : c'est une TRACE.
 *  Chaque geste de cette recette se reconnait ensuite dans le Verlauf et sur
 *  les cartes — donc au tour suivant la recette retrouve SON propre geste au
 *  lieu d'en poser un second. C'est l'idempotence que ces lots ont recue,
 *  payee par le champ que l'app reclame de toute facon.
 *  L'ANCRE du geste s'y ajoute a l'appel (`frageAntworten({ anker })`). */
const MARKE = `VT2609 · Bloc BE · einsatzleiter-3 · ${TAG}`;
const MOTIF = `${MARKE} — Funktionsprüfung am Bildschirm`;
const MOTIF_ZURUECK = `${MARKE} — Wiederherstellung des Vorzustands`;

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT
// ------------------------------------------------------------

/** Un clic qui se MESURE. Trois pieges de la maison y sont fermes d'un coup :
 *  le bouton desactive (un clic qui ne peut rien faire n'est pas un clic), le
 *  bouton hors ecran (« un clic hors ecran reste vert »), et le bouton
 *  RECOUVERT par un voile — `elementFromPoint` dit qui recoit vraiment le
 *  doigt. Rend { ok, text, rect } ou { ok:false, grund }. */
const klickSicher = (page, opts) => page.evaluate((o) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const wurzel = o.wurzelSel ? [...document.querySelectorAll(o.wurzelSel)][o.wurzelIndex || 0] : document;
  if (!wurzel) return { ok: false, grund: `la racine « ${o.wurzelSel} » n° ${o.wurzelIndex || 0} est absente de l'écran` };
  const kandidaten = [...wurzel.querySelectorAll(o.knopfSel)];
  const b = kandidaten[o.knopfIndex || 0];
  if (!b) return { ok: false, grund: `aucun « ${o.knopfSel} » n° ${o.knopfIndex || 0} dans « ${o.wurzelSel || "la page"} » (${kandidaten.length} trouvé(s))` };
  const txt = t(b);
  if (b.disabled || b.getAttribute("aria-disabled") === "true")
    return { ok: false, grund: `« ${txt} » est désactivé${b.title ? ` (« ${b.title} »)` : ""}`, text: txt, titel: b.title || "" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `« ${txt} » n'a aucune surface à l'écran`, text: txt };
  const cx = Math.round(r.left + r.width / 2);
  const cy = Math.round(r.top + r.height / 2);
  if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight)
    return { ok: false, grund: `« ${txt} » tombe hors de la fenêtre (${cx},${cy} pour ${window.innerWidth}×${window.innerHeight})`, text: txt };
  const dessus = document.elementFromPoint(cx, cy);
  const erreichbar = !!dessus && (dessus === b || b.contains(dessus) || dessus.contains(b));
  if (!erreichbar)
    return { ok: false, grund: `« ${txt} » est recouvert en ${cx},${cy} par « ${dessus ? (dessus.className || dessus.tagName) : "rien"} »`, text: txt };
  b.click();
  return { ok: true, text: txt, rect: { x: cx, y: cy, w: Math.round(r.width), h: Math.round(r.height) } };
}, opts);

/** Ce que la boite de la maison affiche, ou null si aucune n'est ouverte.
 *
 *  LES DEUX CHAMPS PORTENT LA MEME CLASSE. `Bestaetigen.jsx` rend `.inp
 *  .frage-voll` DEUX fois : le champ du MOTIF (l.105-112 — un `textarea`
 *  quand `eingabe.mehrzeilig`, sinon un `input`) et le champ du MOT a taper
 *  (l.120-124 — toujours un `input`). Les confondre remplirait le mot avec une
 *  phrase et laisserait le motif vide : le bouton resterait ferme, et la
 *  recette accuserait l'ecran a tort.
 *
 *  LE DISCRIMINATEUR NE DEPEND D'AUCUNE LANGUE. Les libelles passent tous par
 *  `tt()` et la maison parle six langues : on vise donc l'ATTRIBUT. Le champ
 *  du mot est le seul a porter `autocapitalize="characters"` (l.121). Le champ
 *  du motif est un `textarea`, ou un `input` SANS cet attribut — et dans le
 *  DOM son bloc vient toujours AVANT celui du mot, ce que l'ordre de
 *  `querySelectorAll` respecte. Le champ du `geheimnis` (l.88), lui, n'a pas
 *  la classe `.frage-voll` : il ne peut pas entrer dans ce compte. */
const FRAGE_WORT_ATTR = "characters";
const frageLesen = (page) => page.evaluate((wortAttr) => {
  const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return null;
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const ok = b.querySelector(".m-actions button.btn-prim");
  const felder = [...b.querySelectorAll(".frage-voll")];
  const istWort = (e) => e.tagName === "INPUT"
    && (e.getAttribute("autocapitalize") || "").toLowerCase() === wortAttr;
  const gf = felder.find((e) => !istWort(e)) || null;
  const wf = felder.find(istWort) || null;
  return {
    titel: t(b.querySelector(".modal-h b")),
    text: t(b.querySelector(".frage-t")),
    details: t(b.querySelector(".frage-det")).slice(0, 300),
    feld: felder.length > 0,
    felder: felder.length,
    // Le champ du MOTIF : son `aria-label` est le libelle traduit, on le note
    // pour le journal sans jamais juger dessus.
    grundFeld: gf
      ? { art: gf.tagName.toLowerCase(), label: gf.getAttribute("aria-label") || "", wert: gf.value, leer: !String(gf.value || "").trim() }
      : null,
    // Le champ du MOT : la boite ecrit elle-meme le mot attendu dans son
    // `placeholder` (l.124) — la recette n'a donc rien a deviner.
    wortFeld: wf
      ? { wort: wf.getAttribute("placeholder") || "", wert: wf.value, leer: !String(wf.value || "").trim() }
      : null,
    okText: t(ok),
    okAus: !!(ok && ok.disabled),
    okTitel: (ok && ok.title) || "",
  };
}, FRAGE_WORT_ATTR);

/** Remplit TOUT ce que la boite reclame, avant de la valider.
 *
 *  Ces champs sont CONTROLES par React : poser `.value` ne suffit pas, le
 *  composant ne le voit pas et `freitext` reste vide. On passe donc par le
 *  setter natif du prototype, puis on fait bouillonner un `input` — le meme
 *  geste que `feldSetzen` (proben/_rz-el-gemeinsam.mjs l.177-199).
 *
 *  Le MOTIF recoit la marque du lot ; le MOT, lui, n'est pas libre :
 *  `wortStimmt` le compare a ce que la boite a mis dans son placeholder. On le
 *  recopie tel quel. Rend le compte de ce qui a ete pose. */
const frageFelderFuellen = (page, text) => page.evaluate(({ v, wortAttr }) => {
  const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return { da: false, grund: "la boîte est partie avant la saisie" };
  const felder = [...b.querySelectorAll(".frage-voll")];
  if (!felder.length) return { da: true, felder: 0, grund_gesetzt: null, wort_gesetzt: null };
  const istWort = (e) => e.tagName === "INPUT"
    && (e.getAttribute("autocapitalize") || "").toLowerCase() === wortAttr;
  const setzen = (e, wert) => {
    const proto = e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    e.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(e, String(wert));
    e.dispatchEvent(new Event("input", { bubbles: true }));
    e.dispatchEvent(new Event("change", { bubbles: true }));
    return e.value;
  };
  const gf = felder.find((e) => !istWort(e)) || null;
  const wf = felder.find(istWort) || null;
  return {
    da: true,
    felder: felder.length,
    grund_gesetzt: gf ? setzen(gf, v) : null,
    wort: wf ? (wf.getAttribute("placeholder") || "") : null,
    wort_gesetzt: wf ? setzen(wf, wf.getAttribute("placeholder") || "") : null,
  };
}, { v: text, wortAttr: FRAGE_WORT_ATTR });

/** Attend la boite de la maison, y pose `text` si elle porte un champ, la
 *  valide, et ATTEND QU'ELLE NE SOIT PLUS LA. Le clic n'est pas la preuve :
 *  `Bestaetigen.jsx` ne se demonte qu'une fois `onOk` traite par l'appelant,
 *  et l'ecriture peut prendre plusieurs secondes. Une boite REMPLACEE par une
 *  autre (chaine de deux questions) compte comme fermee : la question posee
 *  est faite. */
async function frageAntworten(page, { text = null, anker = null, sekunden = 15, zuSekunden = 60 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  let boite = null;
  for (;;) {
    boite = await frageLesen(page);
    if (boite) break;
    if (Date.now() > fin) return { da: false, ok: false, grund: `aucune boîte de la maison (.frage-box) en ${sekunden} s` };
    await warten(400);
  }
  // ON REMPLIT TOUJOURS CE QUI EST LA. Avant le 23.09 la recette ne posait un
  // texte que lorsqu'elle en passait un : une boite qui GAGNE un motif
  // obligatoire laissait alors son bouton ferme, `klickSicher` refusait le
  // clic, et le geste rendait un rouge qui accusait l'ecran pour une recette
  // en retard. Le remplissage ne coute rien quand la boite n'a pas de champ —
  // `frageFelderFuellen` n'y trouve rien et rend la main.
  const motif = anker ? `${text != null ? text : MOTIF} · ${anker}` : (text != null ? text : MOTIF);
  const gefuellt = await frageFelderFuellen(page, motif);
  const feldGesetzt = gefuellt.grund_gesetzt;
  // La saisie et le clic sont DEUX pas : sans un vrai `await` entre les
  // deux, React peut n'avoir pas committe `freitext` quand le clic le lit.
  if (gefuellt.felder) await warten(350);

  // ON NE FORCE JAMAIS UN BOUTON FERME. S'il l'est encore APRES qu'on a rempli
  // tout ce que la boite demande, c'est un FAIT : on le dit, en nommant le
  // champ reste vide et le titre que le bouton affiche (Bestaetigen.jsx
  // l.146-149 : il dit desormais CE QUI MANQUE, mot ou champ obligatoire).
  const nach = await frageLesen(page);
  if (nach && nach.okAus) {
    const manque = [];
    if (nach.grundFeld && nach.grundFeld.leer) manque.push(`le champ du motif (${nach.grundFeld.art}.frage-voll, « ${nach.grundFeld.label} ») est resté vide`);
    if (nach.wortFeld && nach.wortFeld.leer) manque.push(`le champ du mot (input.frage-voll[autocapitalize=characters], mot attendu « ${nach.wortFeld.wort} ») est resté vide`);
    return {
      da: true, ok: false, boite, nach, feldGesetzt, gefuellt,
      grund: `la boîte « ${nach.titel} » garde son bouton « ${nach.okText} » désactivé après remplissage `
        + `(${nach.felder} champ(s) lu(s), motif posé « ${String(feldGesetzt || "").slice(0, 60)} »`
        + `${gefuellt.wort_gesetzt != null ? `, mot posé « ${gefuellt.wort_gesetzt} »` : ""}) : `
        + (manque.length ? manque.join(" ; ") : "aucun champ ne se relit vide")
        + (nach.okTitel ? ` · le bouton dit « ${nach.okTitel} »` : " · le bouton ne dit pas ce qui manque"),
    };
  }
  const clic = await klickSicher(page, { wurzelSel: ".frage-box", knopfSel: ".m-actions button.btn-prim" });
  if (!clic.ok) return { da: true, ok: false, boite, nach, feldGesetzt, gefuellt, grund: `boîte « ${boite.titel} » : ${clic.grund}` };
  const finZu = Date.now() + zuSekunden * 1000;
  for (;;) {
    const jetzt = await frageLesen(page);
    if (!jetzt || jetzt.titel !== boite.titel)
      return { da: true, ok: true, boite, feldGesetzt, gefuellt, geklickt: clic.text, nachfolger: jetzt ? jetzt.titel : null };
    if (Date.now() > finZu)
      return { da: true, ok: false, boite, feldGesetzt, gefuellt, grund: `la boîte « ${boite.titel} » est restée ouverte ${zuSekunden} s après le clic sur « ${clic.text} »` };
    await warten(400);
  }
}

/** Referme une boite restee ouverte (nettoyage entre deux gestes). */
const frageAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box");
  if (!b) return false;
  const a = b.querySelector(".m-actions button.btn-ghost") || b.querySelector(".m-x");
  if (!a) return false;
  a.click();
  return true;
});

/** Les toasts vus depuis le dernier releve (texte seul, pour `lu`). */
const toastTexte = async (page) => (await toastsHolen(page).catch(() => [])).map((x) => norm(x.text)).filter(Boolean);

/** La semaine du geste, choisie sur le Wochenplan. L'index de semaine survit
 *  au changement de vue : on le pose une fois, puis on navigue. */
async function wocheSetzen(page, o) {
  const nav = await zumWochenplan(page, o);
  if (!nav.ok) return { ok: false, grund: `l'entrée « Wochenplan » n'est pas atteignable : ${nav.grund || nav.aktiv}` };
  const w = await wocheSichern(page, o, TAG);
  if (!w.ok) return { ok: false, grund: `la semaine du ${TAG} n'est pas affichée : ${w.wie}` };
  return { ok: true, wie: w.wie, spanne: (w.kopf && w.kopf.spanne) || "", tage: (w.kopf && w.kopf.tage) || [] };
}

/** Une entree du groupe KOMMUNIKATION, visee par son `data-view` (le seul nom
 *  unique du menu : « Bestätigungen » y figure DEUX FOIS a la lettre). */
async function zurAnsicht(page, o, eintrag, vue) {
  const nav = await naviZu(page, o, "KOMMUNIKATION", eintrag, { vue });
  if (!nav.ok) return { ok: false, grund: `l'entrée « ${eintrag} » (vue ${vue}) n'est pas ouverte : ${nav.grund || `active : ${nav.aktiv}`}` };
  await o.attendre(2200);
  await toastsHorchen(page);
  return { ok: true, aktiv: nav.aktiv };
}

/** Le chemin complet vers le board Durchführung, filtre « Alle » pose.
 *  « Nur offene » est le filtre par defaut et une ligne CONSTATEE quitte la
 *  liste (DurchfuehrungBoard l.96) : sans « Alle », la recette ne pourrait
 *  plus relire ce qu'elle vient de poser. */
async function zumDurchBrett(page, o) {
  const w = await wocheSetzen(page, o);
  if (!w.ok) return w;
  const nav = await zurAnsicht(page, o, "Durchführung", "durchfuehrung");
  if (!nav.ok) return nav;
  await o.attendre(1500);
  // Les deux boutons de filtre vivent dans la SECTION qui porte les KPI :
  // « Nur offene » puis « Alle » (l.443-448). On vise le second, par sa
  // position, jamais par son mot — il est traduit dans six langues.
  const filtre = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")].find((s) => s.querySelector(".sec-b .kpis"));
    if (!sec) return { ok: false, grund: "aucune section « DURCHFÜHRUNG DER SCHICHTEN » (pas de .kpis)" };
    const btns = [...sec.querySelectorAll(".sec-h .sec-act button.btn-ghost.sm")];
    if (btns.length < 2) return { ok: false, grund: `la section des Schichten rend ${btns.length} bouton(s) de filtre au lieu de deux` };
    if (!btns[1].classList.contains("on")) btns[1].click();
    return { ok: true, gewaehlt: (btns[1].innerText || "").replace(/\s+/g, " ").trim() };
  });
  await o.attendre(1600);
  return { ok: true, woche: w, filtre };
}

/** Les lignes de « BEENDETE SCHICHTEN ». La section « WAS ANDERS WAR » emprunte
 *  la meme classe `.kf-item` : on ne garde que les lignes dont le titre est une
 *  PERSONNE (« 👤 … », l.495), jamais un chantier (« 🚧 … », l.350). */
const durchZeilen = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))))
    .map((x, i) => {
      const chip = x.querySelector(".kf-item-h .kf-chip");
      const kl = chip ? String(chip.className) : "";
      return {
        i,
        name: t(x.querySelector(".kf-item-t")).replace(/^👤\s*/, ""),
        kopf: t(x.querySelector(".kf-item-g")),
        chip: t(chip),
        chipKlasse: kl,
        // Le STATUT se derive de la classe de la pastille (DURCH_META), jamais
        // de son mot : « Durchgeführt » est contenu dans « Nicht durchgeführt ».
        stand: /(^|\s)green(\s|$)/.test(kl) ? "durchgefuehrt"
          : /(^|\s)red(\s|$)/.test(kl) ? "nicht_durchgefuehrt"
            : /(^|\s)slate(\s|$)/.test(kl) ? "offen" : "unbekannt",
        zusatz: [...x.querySelectorAll(".kf-item-z")].map(t).slice(0, 3),
        knoepfe: [...x.querySelectorAll(".kf-lt-akt button")]
          .map((b) => ({ txt: t(b), kl: String(b.className), aus: !!b.disabled })),
        formOffen: !!x.querySelector(".kf-lt-form"),
      };
    });
});

/** Les quatre compteurs de l'en-tete (Beendet · Noch offen · Durchgeführt ·
 *  Nicht durchgeführt). Ils se MESURENT ; ils ne tranchent jamais (§7.17). */
const durchKpis = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".kpis .kpi")].map((k) => ({ l: t(k.querySelector(".kl")), v: t(k.querySelector(".kv")) }));
});

/** Le bouton de masse : le seul `button.bst-ok` qui ne vit PAS dans une ligne.
 *
 *  `zahl` est le compte que le bouton ANNONCE, et ce n'est pas le meme que
 *  celui qui le fait paraitre : il se rend sous `df.bilanz.offen > 0` mais
 *  ecrit `machbareOffene.length`, qui EXCLUT les Schichten d'un mois clos
 *  (DurchfuehrungBoard.jsx:187-189,465-473). Un bouton « … (0) » sort de
 *  `alleBestaetigen` avant d'ouvrir la moindre boite : sans ce compte, la
 *  recette prendrait ce refus regulier pour une boite manquante. */
const massenKnopf = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const zonen = [...document.querySelectorAll(".kf-lt-akt")].filter((z) => !z.closest(".kf-item"));
  for (const z of zonen) {
    const b = z.querySelector("button.bst-ok");
    if (b) {
      const txt = t(b);
      const m = /\((\d+)\)\s*$/.exec(txt);
      return { da: true, text: txt, zahl: m ? Number(m[1]) : null, aus: !!b.disabled, hinweis: t(z.querySelector(".fns")) };
    }
  }
  return { da: false };
});

/** Clic sur un bouton d'une LIGNE de la Durchführung, vise par sa classe.
 *  `art` : "ok" (✓ Durchgeführt), "nein" (✗ Nicht durchgeführt), "zurueck"
 *  (↩ Feststellung zurücknehmen).
 *
 *  Le defilement est INSTANTANE et le point se verifie DANS la fenetre avant
 *  `elementFromPoint` : avec le defilement lisse de la maison (styles.js
 *  l.1006), le rectangle lu apres un `scrollIntoView` anime etait celui
 *  d'avant le mouvement — y=1192 pour ~900 px de fenetre — et le 2e tour
 *  disait « recouvert par rien » pour un bouton simplement hors ecran. */
const zeilenKlick = (page, i, art) => page.evaluate(({ i, art }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const zeilen = [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
  const z = zeilen[i];
  if (!z) return { ok: false, grund: `la ligne n° ${i} n'existe plus (l'écran en rend ${zeilen.length})` };
  const sel = art === "ok" ? ".kf-lt-akt button.bst-ok"
    : art === "nein" ? ".kf-lt-akt button.btn-ghost.sm"
      : ".kf-lt-akt button.linkbtn";
  const b = z.querySelector(sel);
  const mot = art === "ok" ? "✓ Durchgeführt" : art === "nein" ? "✗ Nicht durchgeführt" : "↩ Feststellung zurücknehmen";
  if (!b) return { ok: false, grund: `la ligne « ${t(z.querySelector(".kf-item-t"))} » n'offre pas « ${mot} » (sélecteur ${sel}) : droit refusé, ou l'état de la ligne le retire` };
  if (b.disabled) return { ok: false, grund: `« ${t(b)} » est désactivé sur cette ligne` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `« ${t(b)} » n'a aucune surface à l'écran` };
  const cx = Math.round(r.left + r.width / 2);
  const cy = Math.round(r.top + r.height / 2);
  if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight)
    return { ok: false, grund: `« ${t(b)} » tombe hors de la fenêtre même après défilement (${cx},${cy} pour ${window.innerWidth}×${window.innerHeight})` };
  const dessus = document.elementFromPoint(cx, cy);
  if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
    return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy} par « ${dessus ? (dessus.className || dessus.tagName) : "rien"} »` };
  b.click();
  return { ok: true, text: t(b), rect: { x: cx, y: cy, fenster: `${window.innerWidth}×${window.innerHeight}` } };
}, { i, art });

/** Attend qu'une ligne porte `stand` ET que la commande qui l'ecrit rende la
 *  main. Deux horloges, deux faits :
 *   · la PASTILLE bascule des `anwenden(neuState)` (repository.js l.279-280),
 *     juste apres le `sSet` du magasin — c'est le FAIT, et lui seul tranche ;
 *   · le TOAST (« ✓ <statut> », ou une erreur `typ:"err"`) n'arrive qu'au
 *     retour de `durchfuehrungAbschliessen` (Board l.209-210), APRES les
 *     suites du constat : Verlauf (repository.js l.313, file `state:eventlog`
 *     que tous les profils du balayage se disputent), cloche (l.352), note,
 *     Fahrgemeinschaft. Au 2e tour, ce toast arrivait DEUX gestes plus tard.
 *  POURQUOI ATTENDRE LE TOAST. `sSeriell` serialise PAR CLE (storage.js
 *  l.1233-1240) : tant que ce constat n'a pas rendu la main, le SUIVANT sur
 *  `state:durchfuehrung` — la remise en place de la recette — ne demarre pas.
 *  Le 2e tour jugeait a 45 s une ecriture encore en file, rendait « n'a PAS
 *  pu etre remise en place », et l'ecriture atterrissait apres le verdict :
 *  la ligne restait ouverte dans le monde, contre la promesse de l'en-tete.
 *  Un toast « ✓ » d'une commande ANTERIEURE peut arriver pendant l'attente ;
 *  on ne sait pas le distinguer (le libelle est traduit), on le note. La
 *  boite aux toasts se vide donc AVANT chaque clic, jamais apres.
 *  Rend { ok, zeile, pastille_s, toast, toastTyp, toast_s, gewartet_s, toasts,
 *  zeilen } ; `ok` = la pastille porte `stand`. */
async function konstatAbwarten(page, schluessel, stand, { sekunden = 240, nachToastSek = 12 } = {}) {
  const depart = Date.now();
  const sek = () => Math.round((Date.now() - depart) / 100) / 10;
  const toasts = [];
  let zeilen = [];
  let zeile = null;
  let pastille_s = null;
  let toast = null;
  let toastTyp = null;
  let toast_s = null;
  for (;;) {
    zeilen = await durchZeilen(page);
    zeile = zeilen.find((z) => norm(z.name) === norm(schluessel.name) && norm(z.kopf) === norm(schluessel.kopf)) || null;
    if (pastille_s == null && zeile && zeile.stand === stand) pastille_s = sek();
    for (const x of await toastsHolen(page).catch(() => [])) {
      const txt = norm(x.text);
      if (!txt) continue;
      toasts.push(txt);
      if (!toast && (/^✓/.test(txt) || x.typ === "err")) { toast = txt; toastTyp = x.typ || ""; toast_s = sek(); }
    }
    const jetzt = sek();
    if (pastille_s != null && toast) break;
    // La commande a rendu la main : la pastille a eu son delai, on juge.
    if (toast && jetzt - toast_s >= nachToastSek) break;
    if (jetzt >= sekunden) break;
    await warten(1000);
  }
  return {
    ok: !!(zeile && zeile.stand === stand),
    zeile,
    pastille_s,
    toast,
    toastTyp,
    toast_s,
    gewartet_s: sek(),
    toasts,
    zeilen: zeilen.map((z) => ({ name: z.name, kopf: z.kopf, chip: z.chip, stand: z.stand })).slice(0, 24),
  };
}

/** Le motif d'un constat qui ne se relit pas, dit avec ce que l'ecran a
 *  repondu : sans toast, la commande n'a pas rendu la main (file tenue) ; avec
 *  un toast « ✓ » et une pastille inchangee, c'est le board qui ne se
 *  rafraichit pas ; avec un toast d'erreur, c'est la porte qui a refuse. */
const konstatGrund = (k, erwartet) => {
  const chip = k.zeile ? `« ${k.zeile.chip} »` : "absente";
  if (!k.toast)
    return `la ligne se relit ${chip} et non « ${erwartet} » ${k.gewartet_s} s après la validation, et AUCUN toast n'est arrivé : `
      + "la commande `durchfuehrungAbschliessen` n'a pas rendu la main — l'écriture attend dans la file `sSeriell(state:durchfuehrung)` "
      + "(src/lib/storage.js:1233-1240), tenue par les suites du constat précédent (Verlauf sur `state:eventlog`, "
      + "src/modules/durchfuehrung/repository.js:313 ; cloche l.352)";
  if (k.toastTyp === "err")
    return `la porte a refusé le constat : « ${k.toast} » (toast d'erreur ${k.toast_s} s après la validation) ; la ligne se relit ${chip}`;
  return `la commande a rendu la main (« ${k.toast} » à ${k.toast_s} s) mais la ligne se relit encore ${chip} et non « ${erwartet} » `
    + `${k.gewartet_s} s après la validation : \`anwenden(neuState)\` (src/modules/durchfuehrung/repository.js:280) n'a pas rafraîchi \`df.liste\``;
};

/** Choisit une ligne du board : la premiere qui porte `stand`, en preferant
 *  les Schichten les plus anciennes de la semaine (leur decision de paie est
 *  deja arretee : le va-et-vient de la recette y derange le moins). */
const zeileWaehlen = (zeilen, stand) => zeilen.filter((z) => z.stand === stand)[0] || null;

/** Le bandeau des mois clos, s'il est affiche (DurchfuehrungBoard l.290-294).
 *  Il n'est pas un verdict : il DIT pourquoi le lot de masse peut annoncer
 *  zero alors que des lignes sont ouvertes. */
const monatsBanner = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".kf-lt > .hint")].map(t).find((x) => /^🔒/.test(x)) || "";
});

/** Remet une ligne a « Durchgeführt » PAR LA PORTE DE L'APPLICATION, et le
 *  prouve en relisant sa pastille.
 *
 *  Le piege que ce helper ferme : dans un mois CLOS, « ✓ Durchgeführt » porte
 *  « 🔒 » et n'ecrit RIEN — il ouvre le formulaire de correction, ou le motif
 *  est obligatoire (DurchfuehrungBoard.jsx:519-551). Un `zeilenKlick(..,"ok")`
 *  nu rend donc `{ok:true}` en laissant la ligne OUVERTE : la recette croirait
 *  avoir remis en place une decision de paie qu'elle a defaite.
 *
 *  Rend { ok, wie, grund } ; `ok` n'est vrai que si la pastille est redevenue
 *  verte. */
async function wiederDurchgefuehrt(page, schluessel, motif) {
  const zeilen = await durchZeilen(page);
  const z = zeilen.find((x) => norm(x.name) === norm(schluessel.name) && norm(x.kopf) === norm(schluessel.kopf)) || null;
  if (!z) return { ok: false, grund: `la ligne « ${schluessel.name} · ${schluessel.kopf} » n'est plus dans la liste : rien n'a pu être remis en place` };
  if (z.stand === "durchgefuehrt") return { ok: true, wie: "war-schon" };
  const c = await zeilenKlick(page, z.i, "ok");
  if (!c.ok) return { ok: false, grund: `« ✓ Durchgeführt » : ${c.grund}` };
  await warten(1300);
  // Le clic a-t-il ECRIT, ou seulement ouvert le formulaire de correction ?
  // Le formulaire du mois clos porte un textarea et AUCUN select ; celui de
  // « Nicht durchgeführt » porte un select — il ne peut pas s'ouvrir ici.
  const korr = await page.evaluate(({ i, motif }) => {
    const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
    const zeilen = [...document.querySelectorAll(".kf-item")]
      .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
    const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
    if (!f) return { da: false };
    const ta = f.querySelector("textarea");
    // AUDIT DU 08.10.2026 (lot 1) : la liste du motif est une JosanWahl
    // (DurchfuehrungBoard.jsx l.569) ; `select` seul ne la voyait plus, et les
    // DEUX formulaires portent un textarea : la garde ne distinguait plus rien.
    if (!ta || f.querySelector("select, .jw-knopf")) return { da: true, ok: false, grund: `le formulaire ouvert n'est pas celui de la correction (« ${t(f.querySelector(".kf-k"))} »)` };
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(motif));
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    return { da: true, ok: true, etikett: t(f.querySelector(".kf-k")), gesetzt: ta.value };
  }, { i: z.i, motif });
  if (korr.da && korr.ok) {
    await warten(500);
    const speichern = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
      const b = f ? f.querySelector("button.bst-ok") : null;
      if (!b) return { ok: false, grund: "le bouton « ✓ Korrektur speichern » a disparu" };
      if (b.disabled) return { ok: false, grund: `« ${t(b)} » est resté désactivé malgré le motif` };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, text: t(b) };
    }, { i: z.i });
    if (!speichern.ok) return { ok: false, wie: "korrektur", grund: speichern.grund };
  } else if (korr.da) {
    return { ok: false, wie: "unbekanntes-formular", grund: korr.grund };
  }
  // La pastille ET le retour de la commande : le geste suivant du lot ecrit
  // sur la meme file, il ne doit pas se mettre derriere cette remise en place.
  const fertig = await konstatAbwarten(page, schluessel, "durchgefuehrt");
  return {
    ok: fertig.ok,
    wie: korr.da ? "korrektur-im-abgeschlossenen-monat" : "direkt",
    stand: fertig.zeile ? fertig.zeile.stand : "zeile-weg",
    pastille_s: fertig.pastille_s,
    toast: fertig.toast,
    toast_s: fertig.toast_s,
    gewartet_s: fertig.gewartet_s,
    toasts: fertig.toasts,
    grund: fertig.ok ? "" : konstatGrund(fertig, "✓ Durchgeführt"),
  };
}

// ------------------------------------------------------------
//  23.09.2026 — REPARATION DU MONDE : DEUX FESTSTELLUNGEN QUE CE LOT A
//  LAISSEES OUVERTES LE 17.09.
//
//  CE QUI S EST PASSE (registre BEWEIS-BE-einsatzleiter, lauf du 17.09).
//  Deux ancres de CE lot ont defait une Feststellung « Durchgeführt » de la
//  campagne et ne l ont pas reposee avant leur verdict :
//   · « M03 Camille Perrin · Mo 05.10.26 · 13:00-19:00 · 🛠 VT2609-B01
//     Frankfurt » : einsatzleiter-durch-nicht-durchgefuehrt (« ✗ » pose,
//     puis « ↩ » ; le « ✓ » de retour n a jamais ete joue) ;
//   · « M05 Lukas Brandt · Mo 05.10.26 · 08:00-10:40 · 🛠 VT2609-B07
//     Kaiserslautern » : einsatzleiter-durch-zuruecknehmen (le « ↩ » a
//     atterri APRES le verdict, sans relecture ni remise en place).
//  Depuis, les deux se relisent « Noch nicht bestätigt » (pastille slate) et
//  einsatzleiter-durch-alle-bestaetigen les nomme BLOCKED a chaque tour.
//  C est NOTRE degat ; l etat juste est « Durchgeführt », celui qu elles
//  avaient.
//
//  LA REPARATION, EN UNE FOIS, ET SUR ELLES SEULES.
//   · L identite se RELIT A L ECRAN, jamais par index : le nom, et dans
//     l en-tete de la ligne (`<jour> <date> · <horaire> · 🛠 <chantier>`)
//     l horaire, le chantier et les TROIS NOMBRES de la date. Le jour de la
//     semaine passe par tt() et `dateLabel` suit la locale (ordre,
//     separateur) : de la date on ne garde que {5, 10, 26}, qui ne designent
//     qu un seul jour de la semaine du geste. Une identite portee par zero
//     ou par deux lignes n est pas touchee.
//   · Une ligne n est remise que si elle est « offen » (slate). Verte : deja
//     faite (le tour d apres). Rouge : ce n est pas l etat laisse le 17.09,
//     on n y touche pas et on le dit.
//   · UNE PAR UNE, par le bouton de SA ligne : « ✓ Durchgeführt », vise dans
//     la ligne retrouvee par son identite DANS LE MEME APPEL que le clic.
//     Dans un mois clos ce bouton porte « 🔒 » et n ecrit rien : il ouvre le
//     formulaire de correction de la ligne (un textarea, aucun select) ou le
//     motif est obligatoire ; on y ecrit REPARATUR_MOTIF, puis « ✓ Korrektur
//     speichern ». Mois ouvert : le bouton ecrit tout de suite, sans motif.
//   · La reponse de la porte s attend PAR ELEMENT : le formulaire qui
//     apparait, puis la pastille verte ET le toast qui clot
//     `durchfuehrungAbschliessen` (guetteur arme par `zurAnsicht`, boite
//     videe juste avant chaque clic) — `konstatAbwarten`, 240 s. La seconde
//     ligne ne part qu une fois la premiere rendue ; un echec arrete la
//     chaine.
//   · Relecture SANS recharger ; puis `schreibungenAbwarten(page, 240)` et UN
//     seul rechargement ; puis relecture des deux lignes, qui dit si le
//     serveur a garde. Seulement ensuite, la fiche se juge.
//
//  CE QUE CES DEUX FESTSTELLUNGEN AURONT DE NEUF, et ce n est pas cache :
//  c est le prix du degat, pas une destruction nouvelle. Le retrait du 17.09
//  a SUPPRIME l entree de la Schicht (`setzen`, branche `offen`) ; la
//  reparation en ECRIT une neuve (`setzen`, branche `durchgefuehrt`). Le
//  detail est dans `REPARATUR_NEU`, et il est rendu dans `lu`.
//
//  24.09.2026 — CONTRE-VERIFICATION, APRES LE TOUR 4 (registre, 23.09 19:57).
//  La reparation a joue le chemin DIRECT (mois 2026-10 rouvert) : deux
//  constats ecrits, relus verts avant et apres le rechargement — puis, DANS
//  LE MEME APPEL, la fiche a rendu PASS sur « 0 ouverte », une precondition
//  que ces deux ecritures venaient de fabriquer. Un refaire qui ecrit du neuf
//  n est pas un retour, et un verdict ne s achete pas avec des donnees
//  neuves (regle du 23.09, gf-3 « L ORDRE EST INVERSE ») ; l en-tete de ce
//  geste le dit aussi : « Ce geste n ECRIT donc jamais ». Trois bornes donc :
//   · LA PREUVE. Une ligne n est remise que si le registre du 17.09 porte le
//     verdict de CE lot qui l a laissee ouverte (`beweis` : l ancre, le jour,
//     l identite, et une remise en place NON prouvee). Un « offen » dont le
//     registre ne dit rien n est pas notre degat : on n y touche pas.
//   · UNE SEULE FOIS. Si une ligne du registre de CETTE ancre porte deja la
//     reparation ecrite (`lu.reparatur.zeilen[].wieder.geschrieben`), un
//     nouvel « offen » est un fait NOUVEAU (le pupitre, un autre lot) : on n y
//     touche pas. Le registre illisible vaut « pas de preuve » : rien ne part.
//   · LE PASSAGE QUI ECRIT NE JUGE PAS. Quand la reparation a ecrit, le
//     verdict est BLOCKED et le dit ; la fiche se juge au passage suivant, en
//     lecture seule, sur des lignes que ce passage-la n a pas touchees.
// ------------------------------------------------------------
const REPARATUR_MOTIF = "BE-EL3 Reparatur 23.09 — Feststellung vom Lauf 17.09 zurueckgestellt";
// 08.10.2026 · LES NOMS DE CETTE LISTE RESTENT CEUX DE SEPTEMBRE, ET C EST
// VOULU. Le monde de test est passe aux formes reelles (decision 456) : les
// quinze hommes portent desormais un nom sans leur code. Mais ces deux lignes
// ne nomment pas une identite VIVANTE : elles citent, au mot, ce qu une
// Feststellung du 17.09 a ECRIT dans le registre, et c est la meme chaine qui
// sert a la retrouver (`sollText`). Un journal garde les mots qui y ont ete
// poses ; renommer dedans falsifierait le registre et ferait perdre la
// Feststellung a ce geste. La regle est : l IDENTITE se renomme, le RECIT non.
const REPARATUR_ZEILEN = [
  { name: "M03 Camille Perrin", datum: [5, 10, 26], uhrzeit: "13:00-19:00", baustelle: "VT2609-B01 Frankfurt",
    beweis: { anker: "einsatzleiter-durch-nicht-durchgefuehrt", tag: "2026-09-17" },
    degat: "einsatzleiter-durch-nicht-durchgefuehrt, 17.09 : « ✗ Nicht durchgeführt » pose puis retire, sans le « ✓ » de retour" },
  { name: "M05 Lukas Brandt", datum: [5, 10, 26], uhrzeit: "08:00-10:40", baustelle: "VT2609-B07 Kaiserslautern",
    beweis: { anker: "einsatzleiter-durch-zuruecknehmen", tag: "2026-09-17" },
    degat: "einsatzleiter-durch-zuruecknehmen, 17.09 : « ↩ » atterri apres le verdict, sans relecture ni retour" },
];
/** Le libelle d une identite, tel que `lu.reparatur.zeilen[].soll` l ecrit
 *  depuis le 23.09 — la meme chaine sert a la retrouver dans le registre. */
const sollText = (soll) => `${soll.name} · 05.10.2026 · ${soll.uhrzeit} · 🛠 ${soll.baustelle}`;
const DIESE_ANKER = "einsatzleiter-durch-alle-bestaetigen";

/** Ce que chaque Feststellung reparee porte de NEUF face a celle d avant le
 *  17.09 — lu dans `durchfuehrung/repository.js#setzen` (branche
 *  `durchgefuehrt`), dans `herkunftFelder` et dans `DurchfuehrungBoard#setze`.
 *  `wie` : "korrektur-im-abgeschlossenen-monat" ou "direkt". */
const REPARATUR_NEU = (wie) => ({
  eintrag: "l entree `schichten[schichtKey]` est NEUVE : le retrait du 17.09 avait supprime l originale (`delete schichten[schichtKey]`)",
  ts: "l instant de la reparation, tel que `new Date()` le rend DANS LA PAGE : l horloge de test (07.10.2026, 10 h plus le temps ecoule depuis l ouverture du lanceur ; `setzen` vit hors du morceau d entree), pas l instant du constat de la campagne. L ecran en montre la DATE : « 07.10.26 », la ou le constat de la campagne sur M03 disait « 05.10.26 »",
  zugeordnetAm: "le meme instant (`herkunftFelder(akteur, ts)`)",
  akteur: "« Einsatzleitung » (`DROLE_LABEL` du compte qui joue). L ORIGINAL DE LA CAMPAGNE N EST PAS CE QUE LE 17.09 A LU A 11:50 : sur M03 il disait « Erfasst von Einsatzleitung · 05.10.26 » (registre archive archiv-DXqcCyOF, 17.09 06:21) ; le « · 07.10.26 » lu a 11:50 etait deja une remise en place de CETTE recette (tour du 17.09 06:21, chemin direct). Pour M05 l original n a jamais ete releve. La reparation pose donc la TROISIEME Feststellung ecrite par cette recette sur M03, la premiere sur M05",
  zugeordnetVon: "le meme libelle (`herkunftFelder`)",
  notiz: wie === "direkt"
    ? "vide (mois ouvert : `setze(z, \"durchgefuehrt\")` ne transmet aucun motif, DurchfuehrungBoard.jsx:517-523)"
    : `« ${REPARATUR_MOTIF} » (motif de la correction du mois clos ; l ecran ne l affiche pas sur une ligne verte)`,
  spur: wie === "direkt"
    ? "AUCUNE trace dans l app ne nomme la recette : `notiz` vide et Verlauf `grund: null` (repository.js:266-269,318) — la ligne se lit « Einsatzleitung : offen → durchgefuehrt », comme une decision du pupitre. Seul ce registre dit que c est une reparation"
    : "le motif de la correction porte la marque « BE-EL3 Reparatur » au Verlauf (`grund`)",
  grundId: "vide, comme tout constat « durchgefuehrt »",
  maId: "`maIdVon(name)` du Board (l entree d avant n existe plus pour le transmettre)",
  conteneur: "le `ts` du conteneur `dwKey(tag, name)` avance lui aussi",
  verlauf: wie === "direkt"
    ? "une ligne `durchfuehrung_durchgefuehrt` (offen → durchgefuehrt) S AJOUTE a celles du 17.09, qui restent"
    : "une ligne `korrektur_nachtrag` (offen → durchgefuehrt, grund = le motif, wirktAuf Lohn · Statistik · Verlauf) S AJOUTE a celles du 17.09, qui restent : l aller-retour reste lisible",
  cloche: "une cloche `schicht_erfasst` (info, id `durchfuehrung-ok:<semaine>:<schichtKey>`) repart au Mitarbeiter, NON LUE ; celle de la campagne avait ete retiree le 17.09 par `ziehOkGlockeZurueck`",
  note: "rien : `nimmNoteZurueck` ne trouve plus de penalite (celle de M03 est partie avec le retrait du 17.09)",
});

/** L identite d une ligne, telle que l ecran la rend (`durchZeilen`). */
const zeilenIdentitaet = (z) => {
  const m = /^(.*?)\s·\s(\S+)\s·\s🛠\s(.+)$/.exec(norm(z && z.kopf));
  if (!m) return null;
  return {
    name: norm(z.name),
    datum: (m[1].match(/\d+/g) || []).map(Number).sort((a, b) => a - b),
    uhrzeit: m[2],
    baustelle: norm(m[3]),
  };
};
const traegtIdentitaet = (z, soll) => {
  const id = zeilenIdentitaet(z);
  const d = [...soll.datum].sort((a, b) => a - b);
  return !!id && id.name === norm(soll.name) && id.uhrzeit === soll.uhrzeit
    && id.baustelle === norm(soll.baustelle)
    && id.datum.length === d.length && id.datum.every((x, i) => x === d[i]);
};

/** Le registre de CE profil, tel que be-lauf.mjs l ecrit (en ajout seul) :
 *  le fichier courant et ses archives (`archiv-*`). La recette vit a
 *  scripts/v10/schirm/proben/be/ : cinq niveaux la separent de la racine,
 *  comme be-lauf.mjs (`REGISTRE`). Un registre absent ou illisible rend
 *  `ok:false` — et une reparation sans preuve ne part pas. */
const REGISTER_DIR = join(fileURLToPath(new URL("../../../../../", import.meta.url)), "docs", "AUTOPILOT", "VT2609", "PROBE");
function registerLesen() {
  const dateien = [];
  try {
    const haupt = join(REGISTER_DIR, "BEWEIS-BE-einsatzleiter.jsonl");
    if (existsSync(haupt)) dateien.push(haupt);
    for (const d of readdirSync(REGISTER_DIR)) {
      if (!/^archiv-/.test(d)) continue;
      const f = join(REGISTER_DIR, d, "BEWEIS-BE-einsatzleiter.jsonl.archiv");
      if (existsSync(f)) dateien.push(f);
    }
  } catch (e) {
    return { ok: false, zeilen: [], dateien, grund: `registre illisible (${String((e && e.message) || e).slice(0, 120)})` };
  }
  if (!dateien.length) return { ok: false, zeilen: [], dateien, grund: `aucun registre BEWEIS-BE-einsatzleiter sous ${REGISTER_DIR}` };
  const zeilen = [];
  for (const f of dateien) {
    let roh = "";
    try { roh = readFileSync(f, "utf8"); } catch { continue; }
    for (const l of roh.split("\n")) {
      if (!l.trim()) continue;
      try { zeilen.push(JSON.parse(l)); } catch { /* une ligne coupee ne prouve rien */ }
    }
  }
  return { ok: zeilen.length > 0, zeilen, dateien, grund: zeilen.length ? "" : "registre vide" };
}

/** Ce que le registre dit d UNE identite a reparer :
 *   · `beweis` — le verdict du 17.09 de l ancre fautive, sur CETTE ligne, dont
 *     la remise en place n est pas prouvee (`wiederhergestellt.ok !== true`) ;
 *   · `frueher` — une reparation deja ECRITE par cette ancre (le tour 4 du
 *     23.09 en porte deux). Les deux se rendent resumes, pour `lu`. */
function reparaturRegister(soll, reg) {
  const anker = (l) => (l && l.ref && l.ref.anker) || ((l && l.be) || [])[0] || "";
  const beweis = reg.zeilen.find((l) => anker(l) === soll.beweis.anker
    && String(l.zeit || "").startsWith(soll.beweis.tag)
    && l.lu && l.lu.zeile && traegtIdentitaet({ name: l.lu.zeile.name, kopf: l.lu.zeile.kopf }, soll)
    && !(l.lu.wiederhergestellt && l.lu.wiederhergestellt.ok === true)) || null;
  const frueher = reg.zeilen.filter((l) => anker(l) === DIESE_ANKER
    && l.lu && l.lu.reparatur && Array.isArray(l.lu.reparatur.zeilen)
    && l.lu.reparatur.zeilen.some((e) => e && e.wieder && e.wieder.geschrieben === true
      && (e.soll === sollText(soll)
        || (e.vorher && traegtIdentitaet({ name: soll.name, kopf: e.vorher.kopf }, soll)))))
    .sort((a, b) => String(a.zeit || "").localeCompare(String(b.zeit || "")))[0] || null;
  return {
    beweis: beweis ? { anker: anker(beweis), zeit: beweis.zeit, statut: beweis.statut,
      wiederhergestellt_ok: beweis.lu.wiederhergestellt ? beweis.lu.wiederhergestellt.ok : null } : null,
    frueher: frueher ? { zeit: frueher.zeit, statut: frueher.statut } : null,
  };
}

/** Clique, DANS la ligne qui porte exactement ce nom et cet en-tete — relus
 *  dans le meme appel que le clic, jamais un index retenu —, le bouton vise :
 *  "ok" = « ✓ Durchgeführt » de la barre de la ligne (`:scope > .kf-lt-akt`),
 *  "speichern" = « ✓ Korrektur speichern » de SON formulaire. Le point est
 *  mesure : dans la fenetre, et non recouvert. */
const reparaturKlick = (page, s, art) => page.evaluate(({ s, art }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const treffer = [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))))
    .filter((x) => t(x.querySelector(".kf-item-t")).replace(/^👤\s*/, "") === s.name && t(x.querySelector(".kf-item-g")) === s.kopf);
  if (treffer.length !== 1) return { ok: false, grund: `${treffer.length} ligne(s) portent « ${s.name} · ${s.kopf} » au moment du clic` };
  const z = treffer[0];
  const b = art === "ok"
    ? z.querySelector(":scope > .kf-lt-akt > button.bst-ok")
    : z.querySelector(":scope > .kf-lt-form .kf-lt-akt > button.bst-ok");
  if (!b) return { ok: false, grund: art === "ok" ? "la ligne n offre pas « ✓ Durchgeführt » (button.bst-ok de sa barre)" : "le formulaire de la ligne n offre pas « ✓ Korrektur speichern »" };
  if (b.disabled) return { ok: false, aus: true, grund: `« ${t(b)} » est desactive${b.title ? ` (« ${b.title} »)` : ""}` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  const cx = Math.round(r.left + r.width / 2);
  const cy = Math.round(r.top + r.height / 2);
  if (!(r.width > 0 && r.height > 0) || cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) {
    return { ok: false, grund: `« ${t(b)} » tombe hors de la fenetre (${cx},${cy} pour ${window.innerWidth}×${window.innerHeight})` };
  }
  const dessus = document.elementFromPoint(cx, cy);
  if (!dessus || !(dessus === b || b.contains(dessus))) {
    return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy} par « ${dessus ? (String(dessus.className || "") || dessus.tagName) : "rien"} »` };
  }
  const text = t(b);
  b.click();
  return { ok: true, text, schloss: /🔒/.test(text), rect: { x: cx, y: cy, fenster: `${window.innerWidth}×${window.innerHeight}` } };
}, { s, art });

/** `reparaturKlick`, mais un bouton FERME s attend un peu avant qu on le
 *  dise ferme. 24.09 — LA PREMISSE D HIER ETAIT FAUSSE : `df.busy` ne
 *  s allume QUE par `df.setzen` / `df.alleDurchgefuehrt` (hooks.js:27-36),
 *  et le Board n appelle ni l un ni l autre pour une ligne — `setze` passe
 *  par `durchfuehrungAbschliessen` (DurchfuehrungBoard.jsx:198-211). Une
 *  ecriture de ligne en vol ne ferme donc AUCUN bouton : ce qui tient la
 *  file est `konstatAbwarten` (pastille ET toast), pas ce clic. Le seul
 *  bouton qui se ferme ici est « ✓ Korrektur speichern », tant que React
 *  n a pas committe le motif (`!korrGrund.trim()`, l.545) : vingt secondes
 *  suffisent, au-dela c est un fait qu on rend. Tout autre refus rend tout
 *  de suite ; un bouton ferme n est jamais force. */
async function klickWennFrei(page, s, art, sek = 20) {
  const fin = Date.now() + sek * 1000;
  for (;;) {
    const c = await reparaturKlick(page, s, art);
    if (c.ok || !c.aus || Date.now() > fin) return c;
    await warten(1000);
  }
}

/** Le formulaire de correction du mois clos DANS la ligne visee : un textarea
 *  et AUCUN select (celui de « ✗ Nicht durchgeführt » en porte un). Avec
 *  `motif`, il l ecrit (setter natif puis `input` : champ controle). */
const korrekturFormular = (page, s, motif = null) => page.evaluate(({ s, motif }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const z = [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))))
    .filter((x) => t(x.querySelector(".kf-item-t")).replace(/^👤\s*/, "") === s.name && t(x.querySelector(".kf-item-g")) === s.kopf);
  if (z.length !== 1) return { da: false, zeilen: z.length };
  const f = z[0].querySelector(":scope > .kf-lt-form");
  if (!f) return { da: false, zeilen: 1 };
  const ta = f.querySelector("textarea");
  // Audit lot 1 : la liste du motif est une JosanWahl (voir plus haut).
  if (!ta || f.querySelector("select, .jw-knopf")) return { da: true, korrektur: false, etikett: t(f.querySelector(".kf-k")) };
  if (motif != null) {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(motif));
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
  }
  const b = f.querySelector(".kf-lt-akt > button.bst-ok");
  return { da: true, korrektur: true, etikett: t(f.querySelector(".kf-k")), wert: ta.value, knopf_aus: b ? !!b.disabled : null };
}, { s, motif });

/** Remet UNE ligne a « Durchgeführt » par le bouton de sa ligne, et attend la
 *  reponse de la porte par element. `geschrieben` : un clic qui ECRIT est
 *  parti (le bouton direct, ou « ✓ Korrektur speichern ») — l appelante sait
 *  alors qu il faut attendre la file avant de recharger. */
async function reparaturZeile(page, z) {
  const s = { name: z.name, kopf: z.kopf };
  await toastsHolen(page).catch(() => []);            // la boite part vide : ce qui suit appartient a CE geste
  // Le « ✓ Durchgeführt 🔒 » d un mois clos BASCULE le formulaire
  // (`setKorrFuer(korrFuer === id ? null : id)`) : s il est deja ouvert sur
  // cette ligne, un clic le REFERMERAIT. On le lit donc avant de cliquer.
  let form = await korrekturFormular(page, s);
  let c1 = null;
  if (!form.da) {
    c1 = await klickWennFrei(page, s, "ok");
    if (!c1.ok) return { ok: false, geschrieben: false, schritt: "✓ Durchgeführt", grund: c1.grund };
    // L un de deux faits, par element : le formulaire de correction de CETTE
    // ligne (mois clos), ou la pastille deja verte (mois ouvert, ecriture
    // partie). Vingt secondes : le formulaire est un etat local, il vient
    // tout de suite ; une ecriture directe, elle, se lit plus bas.
    const bis = Date.now() + 20000;
    for (;;) {
      form = await korrekturFormular(page, s);
      if (form.da) break;
      const jetzt = (await durchZeilen(page)).find((x) => x.name === z.name && x.kopf === z.kopf);
      if (jetzt && jetzt.stand === "durchgefuehrt") break;
      if (Date.now() > bis) break;
      await warten(300);
    }
  }
  let wie = "direkt";
  let c2 = null;
  if (form.da) {
    if (!form.korrektur) {
      return { ok: false, geschrieben: false, schritt: "formulaire", klick: c1,
        grund: `le formulaire ouvert sur la ligne n est pas celui de la correction du mois clos (« ${form.etikett} ») : rien n est ecrit` };
    }
    wie = "korrektur-im-abgeschlossenen-monat";
    let f2 = await korrekturFormular(page, s, REPARATUR_MOTIF);
    // Le bouton reste ferme tant que React n a pas committe le motif.
    const frei = Date.now() + 5000;
    while (f2.da && f2.knopf_aus && Date.now() < frei) { await warten(250); f2 = await korrekturFormular(page, s); }
    if (!f2.da || f2.wert !== REPARATUR_MOTIF) {
      return { ok: false, geschrieben: false, wie, schritt: "motif", klick: c1,
        grund: `le motif ne se relit pas dans le formulaire de correction (${f2.da ? `« ${f2.wert} »` : "le formulaire est parti"})` };
    }
    await toastsHolen(page).catch(() => []);
    c2 = await klickWennFrei(page, s, "speichern");
    if (!c2.ok) return { ok: false, geschrieben: false, wie, schritt: "✓ Korrektur speichern", klick: c1, grund: c2.grund };
  }
  const fertig = await konstatAbwarten(page, s, "durchgefuehrt");
  return {
    ok: fertig.ok,
    geschrieben: true,
    wie,
    klick: c1,
    speichern: c2,
    etikett: form.da ? form.etikett : null,
    stand: fertig.zeile ? fertig.zeile.stand : "zeile-weg",
    zusatz: fertig.zeile ? fertig.zeile.zusatz : null,
    pastille_s: fertig.pastille_s,
    toast: fertig.toast,
    toast_s: fertig.toast_s,
    gewartet_s: fertig.gewartet_s,
    toasts: fertig.toasts,
    grund: fertig.ok ? "" : konstatGrund(fertig, "✓ Durchgeführt"),
  };
}

/** Les deux lignes du 17.09, telles que l ecran les rend maintenant. */
const reparaturLesen = async (page) => (await durchZeilen(page))
  .filter((z) => REPARATUR_ZEILEN.some((soll) => traegtIdentitaet(z, soll)))
  .map((z) => ({ name: z.name, kopf: z.kopf, chip: z.chip, stand: z.stand, zusatz: z.zusatz }));

/** LA REPARATION : les deux identites, une par une. Ne touche aucune autre
 *  ligne, et aucune ligne sans PREUVE au registre du 17.09 ni deja reparee
 *  une fois (voir l en-tete du 24.09). Rend { motif, register, zeilen,
 *  geschrieben, ok, relu_ohne_neuladen }. */
async function reparatur1709(page) {
  const reg = registerLesen();
  const r = { motif: REPARATUR_MOTIF, zeilen: [], geschrieben: 0, ok: true,
    register: { ok: reg.ok, dateien: reg.dateien.length, zeilen: reg.zeilen.length, grund: reg.grund || "" } };
  for (const soll of REPARATUR_ZEILEN) {
    const treffer = (await durchZeilen(page)).filter((z) => traegtIdentitaet(z, soll));
    const e = { soll: sollText(soll), degat: soll.degat, gefunden: treffer.length };
    const spur = reg.ok ? reparaturRegister(soll, reg) : { beweis: null, frueher: null };
    e.beweis = spur.beweis;
    e.frueher = spur.frueher;
    r.zeilen.push(e);
    if (treffer.length !== 1) {
      e.getan = "nichts";
      e.grund = treffer.length
        ? `${treffer.length} lignes portent cette identite : la recette ne choisit pas entre elles`
        : "aucune ligne ne porte cette identite sous le filtre « Alle »";
      continue;
    }
    const z = treffer[0];
    e.vorher = { kopf: z.kopf, chip: z.chip, stand: z.stand, zusatz: z.zusatz };
    if (z.stand === "durchgefuehrt") { e.getan = "deja-durchgefuehrt"; continue; }
    if (z.stand !== "offen") {
      e.getan = "nichts";
      e.grund = `la ligne se lit « ${z.chip} » (${z.stand}) : ce n est pas l etat laisse le 17.09, la recette n y touche pas`;
      continue;
    }
    // LA PREUVE ET L UNICITE, AVANT TOUT CLIC. Un « offen » que le registre
    // n attribue pas a CE lot le 17.09, ou qui revient APRES une reparation
    // deja ecrite, est une decision de paie de quelqu un d autre.
    if (!reg.ok) {
      e.getan = "nichts";
      e.grund = `${reg.grund} : sans le verdict du 17.09 qui prouve le degat, la recette n ecrit rien`;
      continue;
    }
    if (spur.frueher) {
      e.getan = "nichts";
      e.grund = `deja reparee une fois par cette ancre (registre, ${spur.frueher.zeit}) : cet « offen » est un fait NOUVEAU, pas le degat du 17.09 — la recette n y touche pas, le pupitre tranche`;
      continue;
    }
    if (!spur.beweis) {
      e.getan = "nichts";
      e.grund = `aucune ligne du registre (${soll.beweis.anker}, ${soll.beweis.tag}) ne prouve que CE lot a laisse cette Schicht ouverte : la recette n y touche pas`;
      continue;
    }
    const w = await reparaturZeile(page, z);
    e.wieder = w;
    if (w.geschrieben) r.geschrieben++;
    e.getan = w.ok ? "remise-durchgefuehrt" : "echec";
    if (w.geschrieben) e.neu = REPARATUR_NEU(w.wie);
    if (!w.ok) {
      r.ok = false;
      e.grund = `${w.schritt ? `${w.schritt} : ` : ""}${w.grund || "raison non dite"}`;
      break;                                          // la seconde ne part pas derriere un echec
    }
  }
  r.relu_ohne_neuladen = await reparaturLesen(page);
  return r;
}

/** Les cartes de la Präsenz-Kontrolle et leurs lignes. Une carte CLOSE n'offre
 *  plus ni champ Ist ni bouton de presence (defaut n°95 corrige) : `offen` le
 *  dit par la presence de la colonne du geste, pas par un mot traduit. */
const praesenzKarten = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".pkx .pkx-card")].map((c, ci) => {
    const chip = c.querySelector(".pkx-h .wchip");
    return {
      ci,
      baustelle: t(c.querySelector(".pkx-h b")),
      tag: t(c.querySelector(".pkx-tag")),
      status: t(chip),
      statusKlasse: chip ? String(chip.className) : "",
      kopf: t(c.querySelector(".pkx-h")),
      bilanz: t(c.querySelector(".pkx-bilanz")),
      offen: !!c.querySelector(".pk-geste"),
      aktionen: [...c.querySelectorAll(".pkx-actions button")].map((b) => ({ txt: t(b), kl: String(b.className) })),
      zeilen: [...c.querySelectorAll(".pkx-row")].map((r, ri) => {
        const felder = [...r.querySelectorAll(".pkx-ist input")];
        const sc = r.querySelector(".pk-status .wchip");
        return {
          ri,
          name: t(r.querySelector(".pkx-name b")),
          soll: t(r.querySelector(".pk-soll")),
          felder: felder.length,
          // ATTENTION : `ist` est la valeur des DEUX CHAMPS, et ces champs sont
          // NON contrôlés (`defaultValue`, PraesenzKontrolle.jsx:569-574).
          // React n'y repose jamais rien : ils rendent ce que la sonde y a tapé,
          // que `state:ist` ait été écrit ou non. C'est une TRACE, jamais un
          // verdict — la preuve de l'écriture est le jeton `.pk-diff`, calculé
          // à partir de `p.real`, donc de la donnée GARDÉE.
          ist: felder.length ? { von: felder[0].value, bis: felder[1] ? felder[1].value : "" } : { text: t(r.querySelector(".pk-real")) },
          differenz: t(r.querySelector(".pk-diff")),
          differenzKlasse: String((r.querySelector(".pk-diff .wchip") || {}).className || ""),
          differenzLeer: !!r.querySelector(".pk-diff .pk-leer"),
          status: t(sc),
          statusKlasse: sc ? String(sc.className) : "",
          grund: t(r.querySelector(".pk-grund")),
          anw: [...r.querySelectorAll(".anw-btns button")].map((b) => ({ txt: t(b), an: b.classList.contains("on") })),
        };
      }),
    };
  });
});

/** Pose une Ist-Zeit. Les deux champs sont NON controles (`defaultValue`) et
 *  l'app n'ecrit qu'au BLUR (PraesenzKontrolle l.571-574) : on pose la valeur,
 *  puis on quitte le champ. */
const istSetzen = (page, ci, ri, idx, wert) => page.evaluate(({ ci, ri, idx, wert }) => {
  const c = [...document.querySelectorAll(".pkx .pkx-card")][ci];
  const r = c ? [...c.querySelectorAll(".pkx-row")][ri] : null;
  const el = r ? [...r.querySelectorAll(".pkx-ist input")][idx] : null;
  if (!el) return false;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, { ci, ri, idx, wert });

/** Les panneaux d'une section de Klärungen. `zeichen` distingue les deux :
 *  « ❓ » pour le LN-Management (l.385), « ⚖ » pour le Lohnbüro (l.414). La
 *  Präsenz-Kontrolle porte AUSSI « ⚖ » — elle ne porte aucun `.ln-panel`. */
const klaerungPanels = (page, zeichen) => page.evaluate((zeichen) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) =>
    s.querySelector(".ln-panel") && t(s.querySelector(".sec-n")) === zeichen);
  if (!sec) {
    return {
      da: false,
      abschnitte: [...document.querySelectorAll("section.sec")]
        .map((s) => `${t(s.querySelector(".sec-n"))} ${t(s.querySelector(".sec-t"))}`).slice(0, 14),
    };
  }
  return {
    da: true,
    titel: t(sec.querySelector(".sec-t")),
    panels: [...sec.querySelectorAll(".ln-panel")].map((p, i) => ({
      i,
      kopf: t(p.querySelector(".fns")),
      // La QUESTION entiere (« ❓ … », Board l.392 et l.422) : c'est elle, avec
      // l'en-tete, qui identifie un panneau — jamais un prefixe.
      frage: [...p.children].map(t).find((x) => /^❓/.test(x)) || "",
      text: t(p).slice(0, 400),
      knoepfe: [...p.querySelectorAll("button")].map((b) => ({ txt: t(b), kl: String(b.className) })),
      editor: !!p.querySelector("textarea"),
    })),
  };
}, zeichen);

/** L'identite d'un panneau de Klärung : son en-tete ET sa question entiere.
 *
 *  Le 2e tour comparait `text.slice(0, 120)` — et la coupure tombait AVANT le
 *  nom du Mitarbeiter (« … 07.10.26 : | présence de M01 … ») : trois Klärungen
 *  posees par la sonde lnb sur la meme Schicht partageaient ce prefixe, et
 *  « 3 → 2 » se lisait « encore ouverte ». Deux Klärungen peuvent meme etre
 *  identiques a la lettre (meme Schicht, meme question, meme minute) : ce
 *  qu'on relit n'est donc pas « CE panneau a disparu », mais « la section a
 *  perdu EXACTEMENT UN panneau de cette identite ». */
const panelIdentitaet = (p) => `${norm(p.kopf)}|${norm(p.frage || p.text)}`;
const gleicheZaehlen = (abschnitt, id) => (abschnitt && abschnitt.da ? abschnitt.panels.filter((x) => panelIdentitaet(x) === id).length : 0);

/** Ouvre l'editeur d'un panneau de Klärung, y ecrit la reponse, et valide. */
const klaerungAntworten = (page, zeichen, i, antwort, schritt) => page.evaluate(({ zeichen, i, antwort, schritt }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) =>
    s.querySelector(".ln-panel") && t(s.querySelector(".sec-n")) === zeichen);
  if (!sec) return { ok: false, grund: `la section « ${zeichen} » a disparu de l'écran` };
  const p = [...sec.querySelectorAll(".ln-panel")][i];
  if (!p) return { ok: false, grund: `le panneau n° ${i} n'est plus dans la section « ${zeichen} »` };
  if (schritt === "oeffnen") {
    const b = [...p.querySelectorAll("button.btn-mini")].find((x) => x.getClientRects().length > 0);
    if (!b) return { ok: false, grund: "aucun bouton « 💬 Antworten » sur ce panneau" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, text: t(b) };
  }
  const ta = p.querySelector("textarea");
  if (!ta) return { ok: false, grund: "l'éditeur de réponse ne s'est pas ouvert (aucun textarea dans le panneau)" };
  ta.scrollIntoView({ block: "center", behavior: "instant" });
  ta.focus();
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, String(antwort));
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gesetzt: ta.value };
}, { zeichen, i, antwort, schritt });

/** Valide la reponse d'un panneau (le `button.btn-mini` de la rangee d'edition). */
const klaerungSenden = (page, zeichen, i) => page.evaluate(({ zeichen, i }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const sec = [...document.querySelectorAll("section.sec")].find((s) =>
    s.querySelector(".ln-panel") && t(s.querySelector(".sec-n")) === zeichen);
  if (!sec) return { ok: false, grund: `la section « ${zeichen} » a disparu` };
  const p = [...sec.querySelectorAll(".ln-panel")][i];
  if (!p) return { ok: false, grund: `le panneau n° ${i} a disparu` };
  const b = p.querySelector(".rowbtns button.btn-mini");
  if (!b) return { ok: false, grund: "aucun bouton « Antworten » dans la rangée d'édition" };
  if (b.disabled) return { ok: false, grund: "le bouton « Antworten » est désactivé" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: t(b) };
}, { zeichen, i });

/** Les lignes de l'ecran Anträge, a plat, avec le groupe qui les porte. Le
 *  TYPE se lit sur le pictogramme de `ANTRAG_META` (🤒 krank, 🏖 urlaub) :
 *  le libelle, lui, est traduit. */
const antragZeilen = (page) => page.evaluate(() => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll(".antrag-row")].map((r, i) => {
    const sec = r.closest("section.sec");
    const btns = r.querySelector(".antrag-btns");
    return {
      i,
      gruppe: sec ? t(sec.querySelector(".sec-t")) : "",
      ic: t(r.querySelector(".antrag-ic")),
      titel: t(r.querySelector(".antrag-t")),
      detail: t(r.querySelector(".antrag-d")).slice(0, 160),
      meta: t(r.querySelector(".antrag-m")),
      pill: t(r.querySelector(".stpill")),
      // La DECISION deja prise ne se lit PAS dans le mot de la pastille (il est
      // traduit) ni dans le nombre de liens : elle se lit dans sa CLASSE —
      // `"stpill "+(st==="genehmigt"?"g":"r")` (App.jsx:8511). « g » = genehmigt ;
      // « r » couvre ABGELEHNT ET STORNIERT, qu'on ne touche jamais.
      pillKlasse: String((r.querySelector(".stpill") || {}).className || ""),
      anhang: !!r.querySelector(".antrag-body button.linkbtn"),
      anhangText: t(r.querySelector(".antrag-body button.linkbtn")),
      hinweisFns: t(r.querySelector(".antrag-btns > .fns")) || t(r.querySelector("span.fns")),
      entscheidbar: !!(btns && btns.querySelector("button.ok")),
      okAus: !!(btns && btns.querySelector("button.ok") && btns.querySelector("button.ok").disabled),
      links: btns ? [...btns.querySelectorAll("button.linkbtn")].map((b) => t(b)) : [],
      knoepfe: btns ? [...btns.querySelectorAll("button")].map((b) => ({ txt: t(b), kl: String(b.className), aus: !!b.disabled })) : [],
    };
  });
});

/** Clic sur un bouton d'une ligne d'Antrag. `art` : "ok" / "no" / "pruefung"
 *  / "offen" (le DERNIER lien de la rangee, « → offen ») / "anhang". */
const antragKlick = (page, i, art) => page.evaluate(({ i, art }) => {
  const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
  const r = [...document.querySelectorAll(".antrag-row")][i];
  if (!r) return { ok: false, grund: `la ligne d'Antrag n° ${i} n'existe plus` };
  let b = null;
  if (art === "anhang") b = r.querySelector(".antrag-body button.linkbtn");
  else if (art === "ok") b = r.querySelector(".antrag-btns button.ok");
  else if (art === "no") b = r.querySelector(".antrag-btns button.no");
  else if (art === "pruefung") b = r.querySelector(".antrag-btns button.btn-ghost.sm");
  else if (art === "offen") {
    // « → offen » est TOUJOURS le dernier lien de la rangee de decision
    // (App.jsx l.8547) : on le vise par sa position, jamais par son mot.
    const l = [...r.querySelectorAll(".antrag-btns button.linkbtn")];
    b = l[l.length - 1] || null;
  }
  if (!b) return { ok: false, grund: `cette ligne n'offre pas la porte « ${art} »` };
  if (b.disabled) return { ok: false, grund: `« ${t(b)} » est désactivé${b.title ? ` (« ${b.title} »)` : ""}` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const rect = b.getBoundingClientRect();
  const cx = Math.round(rect.left + rect.width / 2);
  const cy = Math.round(rect.top + rect.height / 2);
  // Hors fenetre, `elementFromPoint` rend null et accuserait « rien » : on le
  // dit pour ce que c'est, un bouton que le doigt ne peut pas atteindre.
  if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight)
    return { ok: false, grund: `« ${t(b)} » tombe hors de la fenêtre même après défilement (${cx},${cy} pour ${window.innerWidth}×${window.innerHeight})` };
  const dessus = document.elementFromPoint(cx, cy);
  if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
    return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy}` };
  b.click();
  return { ok: true, text: t(b) };
}, { i, art });

// ============================================================
//  24.09.2026 · « Alle offenen als durchgeführt bestätigen », JOUE POUR DE
//  VRAI, DANS LA FENETRE DE LA SEQUENCE FINALE (decision n°12 du pupitre).
//
//  LE LOT QUE LE CLIC TRANCHE EST FABRIQUE POUR LUI, ET IL EST LE SEUL. Un
//  Kasten « BE-EL3 Massenprobe <jour> » est pose dans le PASSE de la semaine
//  de campagne (la veille ou l avant-veille du jour du geste, 06:00-08:00 :
//  `istFaellig` le rend constatable), avec les hommes du moyeu (m01, m02)
//  qui n ont AUCUNE carte ce jour-la (une double affectation ne se fabrique
//  pas). Le clic de masse n est joue que si les lignes « Noch nicht
//  bestätigt » du board sont EXACTEMENT celles de ce Kasten, et si le compte
//  du bouton (`machbareOffene`) les egale : une ligne ouverte de la campagne
//  arrete tout (BLOCKED), meme dans la fenetre.
//
//  CE QUI S ECRIT, ET QUI LE REND : plan:week (le Kasten et ses hommes),
//  state:durchfuehrung (les constats), state:notifv2 et state:eventlog —
//  tout est dans la photo A ; la RESTAURATION retire Kasten et constats.
//  PASS : apres UN rechargement, chaque ligne du Kasten se relit
//  « durchgefuehrt » (classe de la pastille), le compteur « Noch offen »
//  vaut 0 et le bouton de masse a disparu (le bord de la fiche).
// ============================================================
const MASSE_TITEL = `BE-EL3 Massenprobe ${TAG}`;
const massenKnopfKlicken = (page) => page.evaluate(() => {
  const zonen = [...document.querySelectorAll(".kf-lt-akt")].filter((z) => !z.closest(".kf-item"));
  for (const z of zonen) {
    const b = z.querySelector("button.bst-ok");
    if (!b) continue;
    if (b.disabled) return { ok: false, grund: "le bouton de masse est desactive" };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    const cx = Math.round(r.left + r.width / 2), cy = Math.round(r.top + r.height / 2);
    const dessus = document.elementFromPoint(cx, cy);
    if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b)))) return { ok: false, grund: `le bouton de masse est recouvert en ${cx},${cy}` };
    b.click();
    return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
  }
  return { ok: false, grund: "aucun bouton de masse (bst-ok hors des lignes) a l ecran" };
});

async function masseImFenster(page, o, fenster) {
  const g = { tag: TAG };
  const lu = { fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h }, titel: MASSE_TITEL };
  const w = await hubWoche(page, o, g);
  if (!w.ok) return { statut: "BLOCKED", lu, grund: `Wochenplan : ${w.grund}` };
  const heute = tagIndex(TAG);
  let karten = await hubKarten(page, MASSE_TITEL);
  lu.schon_da = karten.length > 0;
  if (!karten.length) {
    // Le jour : passe, dans la semaine, et ou au moins un homme du moyeu
    // n a aucune carte (einsatzleiter-4 fg-fahrer-fehlt fait le meme tri).
    const kandidaten = [heute - 1, heute - 2].filter((x) => x >= 0);
    let d = null, maenner = [];
    lu.tage = [];
    for (const x of kandidaten) {
      const s = await kartenLesen(page, x);
      const frei = [BE_HUB.m01, BE_HUB.m02].filter((nm) => !(s.karten || []).some((k) => (k.team || []).some((t) => norm(t.nm) === norm(nm))));
      lu.tage.push({ spalte: x, frei });
      if (frei.length) { d = x; maenner = frei; break; }
    }
    if (d == null) {
      return { statut: "BLOCKED", lu,
        grund: `m01 et m02 portent une carte chacun des jours passes essayes (colonnes ${kandidaten.join(", ")}) : un Kasten d essai ce jour-la serait une double affectation, et aucun lot ne se fabrique sans elle` };
    }
    const k = await beKastenPosieren(page, o, g, MASSE_TITEL, d, { uhrzeit: "06:00-08:00" });
    lu.kasten = { ok: k.ok, neu: k.neu, grund: k.grund || null };
    if (!k.ok) return { statut: "BLOCKED", lu, grund: `le Kasten d essai ne se pose pas : ${k.grund}` };
    karten = await hubKarten(page, MASSE_TITEL);
    const kk = karten.find((x) => x.d === d);
    if (!kk) return { statut: "BLOCKED", lu, grund: `« ${MASSE_TITEL} » ne se relit pas sur la colonne n° ${d} apres sa pose` };
    const auf = await hubKastenOeffnen(page, o, kk);
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: `le Kasten d essai ne s ouvre pas : ${auf.grund}` };
    lu.personen = [];
    for (const nm of maenner) lu.personen.push(await bePersonImTag(page, o, d, [nm]));
    await kastenSchliessen(page);
    lu.schreibungen_pose = await schreibungenAbwarten(page, 240);
    if (!lu.personen.some((p) => p.ok)) {
      return { statut: "BLOCKED", lu, grund: `aucun homme du moyeu ne se pose sur le Kasten d essai : ${lu.personen.map((p) => p.grund).join(" ; ")}` };
    }
  }

  // Le board : les lignes ouvertes sont-elles EXACTEMENT les notres ?
  const an = await zumDurchBrett(page, o);
  if (!an.ok) return { statut: "BLOCKED", lu, grund: an.grund };
  const unsere = (z) => String(z.kopf || "").includes(MASSE_TITEL);
  const t0 = Date.now();
  let zeilen = [];
  for (;;) {
    zeilen = await durchZeilen(page);
    if (zeilen.some(unsere) || Date.now() - t0 > 60000) break;
    await warten(800);
  }
  const eigene = zeilen.filter(unsere);
  const offene = zeilen.filter((z) => z.stand === "offen");
  const fremde = offene.filter((z) => !unsere(z));
  lu.vorher = { eigene: eigene.map((z) => `${z.name} · ${z.stand}`), offene: offene.length, fremde_offene: fremde.map((z) => `${z.name} · ${z.kopf}`).slice(0, 12) };
  if (!eigene.length) return { statut: "BLOCKED", lu, grund: `aucune ligne « ${MASSE_TITEL} » dans « BEENDETE SCHICHTEN » en 60 s : la Schicht d essai n est pas terminee a l heure de la page, ou elle ne compte pas` };
  if (fremde.length) {
    return { statut: "BLOCKED", lu,
      grund: `${fremde.length} ligne(s) ouverte(s) du board ne sont PAS du Kasten d essai (${lu.vorher.fremde_offene.slice(0, 4).join(" · ")}) : le clic de masse les trancherait aussi (machbareOffene). Decision n°12 : les lignes ouvertes doivent etre exactement les siennes` };
  }
  if (!eigene.every((z) => z.stand === "offen")) {
    return { statut: "BLOCKED", lu, grund: "une ligne du Kasten d essai n est plus « offen » : ce lot a deja ete tranche dans cette fenetre, le clic de masse n a plus d objet ici" };
  }
  const knopf = await massenKnopf(page);
  lu.knopf = knopf;
  if (!knopf.da) return { statut: "FAIL", lu, grund: `${offene.length} ligne(s) ouverte(s) et le bouton de masse n est pas rendu : il devait paraitre sous \`darf && df.bilanz.offen > 0\` (DurchfuehrungBoard.jsx)` };
  if (knopf.zahl !== offene.length) {
    return { statut: "BLOCKED", lu, grund: `le bouton de masse annonce ${knopf.zahl} Schicht(en) et le board en rend ${offene.length} ouverte(s) : le clic ne trancherait pas exactement le lot d essai` };
  }
  await toastsHorchen(page);
  const klick = await massenKnopfKlicken(page);
  if (!klick.ok) return { statut: "BLOCKED", lu, grund: klick.grund };
  const frage = await frageAntworten(page, { anker: "einsatzleiter-durch-alle-bestaetigen" });
  lu.frage = frage.boite || null;
  if (!frage.ok) return { statut: "FAIL", lu, grund: `la question « Alle bestätigen » : ${frage.grund}` };
  const alleGruen = (z) => {
    const e = z.filter(unsere);
    return e.length === eigene.length && e.every((x) => x.stand === "durchgefuehrt");
  };
  const t1 = Date.now();
  for (;;) {
    zeilen = await durchZeilen(page);
    if (alleGruen(zeilen) || Date.now() - t1 > 240000) break;
    await warten(1000);
  }
  lu.relu_ohne_neuladen = zeilen.filter(unsere).map((z) => `${z.name} · ${z.stand}`);
  if (!alleGruen(zeilen)) return { statut: "FAIL", lu, grund: "apres la confirmation, les lignes du Kasten d essai ne se relisent pas toutes « durchgefuehrt » en 240 s" };
  lu.schreibungen = await schreibungenAbwarten(page, 240);
  if (!lu.schreibungen.ok) return { statut: "BLOCKED", lu, grund: `le lot se relit vert, mais ${lu.schreibungen.inFlight} ecriture(s) restent en vol : la page n est pas rechargee par-dessus` };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) { lu.neuladen_fehler = String((e && e.message) || e).slice(0, 160); }
  let nav = false;
  for (let i = 0; i < 80 && !nav; i++) {
    nav = await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false);
    if (!nav) await warten(500);
  }
  if (!nav) return { statut: "BLOCKED", lu, grund: "aucune barre laterale apres le rechargement" };
  const an2 = await zumDurchBrett(page, o);
  if (!an2.ok) return { statut: "BLOCKED", lu, grund: `apres le rechargement : ${an2.grund}` };
  const t2 = Date.now();
  for (;;) {
    zeilen = await durchZeilen(page);
    if (alleGruen(zeilen) || Date.now() - t2 > 60000) break;
    await warten(800);
  }
  const kpi = await durchKpis(page);
  const knopfNach = await massenKnopf(page);
  lu.nach_neuladen = { eigene: zeilen.filter(unsere).map((z) => `${z.name} · ${z.stand}`), kpi, knopf: knopfNach };
  if (!alleGruen(zeilen)) return { statut: "FAIL", lu, grund: "apres le rechargement, les lignes du Kasten d essai ne se relisent plus toutes « durchgefuehrt » : le serveur n a pas garde le lot" };
  const noch = kpi[1] ? String(kpi[1].v).trim() : null;
  if (noch !== "0" || knopfNach.da) {
    return { statut: "FAIL", lu, grund: `le lot est vert mais le board se contredit : « Noch offen » vaut « ${noch} » et le bouton de masse est ${knopfNach.da ? "encore rendu" : "absent"} (bord de la fiche : 0 et absent)` };
  }
  lu.restauration = "le Kasten d essai (plan:week), ses constats (state:durchfuehrung), les cloches et le Verlauf reviennent a la photo A";
  return { statut: "PASS", lu };
}

// ------------------------------------------------------------
//  LA TABLE DES GESTES
//
//  L'ordre des cles suit l'ordre des pages du document (S31 → S34), qui est
//  aussi celui dans lequel be-lauf.mjs distribue les gestes (`planLesen` trie
//  par page). Chaque fonction reste NEANMOINS autonome : elle refait son
//  chemin d'ecran depuis le menu et ne suppose jamais l'etat laisse par la
//  precedente — un lauf partiel (`--anker`) doit rendre le meme verdict.
// ------------------------------------------------------------
export const GESTE = {

  // ==========================================================
  //  S31 — Bestätigungen › PLANUNGS-FÄLLE : « ✓ Als entschieden markieren »
  //
  //  CE QUE LA FICHE DIT. Un conflit d'ecriture documente automatiquement un
  //  Planungs-Fall ; une fois compris, on le clot par
  //  `rueckRepository.fallErledigt(f.id, wer)` (UnbestaetigtBoard l.492-496),
  //  trace `planungs_fall_entschieden`, aucun motif exige. Le cas sort de la
  //  liste ouverte et reste compte dans « (N entschieden) ».
  //
  //  CE QUE LA RECETTE NE PEUT PAS FABRIQUER. Ce cas n'a AUCUNE porte de
  //  creation a l'ecran : il naît de `rueckRepository.abwesenheitAbgleichen`
  //  (repository.js l.606), appelee a la LECTURE du Wochenplan (App.jsx
  //  l.4361), quand une Zuweisung deja VERTE porte un homme absent ce jour-la.
  //  Le fabriquer depuis ce compte demanderait de poser une absence sur une
  //  Schicht confirmee et payee de la campagne : on ne detruit pas de l'argent
  //  que l'oracle attend pour colorer une ligne. S'il n'y a aucun cas ouvert,
  //  le verdict est BLOCKED et il NOMME la precondition.
  //
  //  AUCUN AUTRE LOT NE POUVAIT LA POSER SANS TOUCHER LA CAMPAGNE (verifie le
  //  17.09). `abwesenheitAbgleichen` ne se declenche que sur une Zuweisung
  //  deja VERTE de la semaine affichee, et il la fait repasser « pendeln »
  //  (repository.js l.632-634) : sur une Schicht de la campagne, l effet
  //  modifierait une confirmation de l oracle.
  //
  //  24.09.2026, DECISION N°5 — LA FREIGABE-PROBE LE FAIT NAITRE SUR UN OBJET
  //  DU BLOC. Le moyeu (einsatzleiter-2, `be-hub`) pose m01 SEUL le samedi
  //  10.10 sur le Probekasten BE-EL2 et le confirme ; m01 demande un Urlaub ce
  //  samedi-la (SAAT mitarbeiter:urlaub-samstag) ; la chefin l accorde (SAAT
  //  gf:urlaub-samstag-genehmigen) — 0 jour decompte, le Nachweis ne compte
  //  que les jours ouvres. A la lecture du plan qui suit, `abwesenheitAbgleichen`
  //  passe la Zuweisung VERTE du samedi a « pendeln » et ouvre le cas « M01 … ist
  //  am 2026-10-10 abwesend (Urlaub), war aber für BE-EL2 Probekasten …
  //  bestätigt eingeplant » (bestaetigung/absenz.js:40-43). C est CE cas-la, et
  //  lui seul, que ce geste clot : un cas de la campagne n est jamais touche
  //  (il n a pas de retour : `fallErledigt` ne rouvre rien,
  //  bestaetigung/repository.js:622-642 — clore le cas d un autre serait
  //  definitif). Le cas s attend par element (240 s) apres la lecture du plan,
  //  le clic se mesure, l effet se relit, puis UN rechargement et la relecture.
  // ==========================================================
  "einsatzleiter-unbest-fall-erledigt": async (page, o) => {
    await frageAbbrechen(page);
    const FP_M01 = maName("m01");
    const FP_TAG = "2026-10-10";
    const SEK = 240;
    // La lecture du plan de la semaine est AUSSI le declencheur du cas
    // (App.jsx:4380-4393) : on la fait d abord.
    const w = await wocheSetzen(page, o);
    if (!w.ok) return { statut: "BLOCKED", lu: null, grund: w.grund };
    const nav = await zurAnsicht(page, o, "Bestätigungen", "unbest");
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const lesen = () => page.evaluate(({ name, tag }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const sec = [...document.querySelectorAll("section.sec")]
        .find((s) => s.querySelector(".ub-fall") || /PLANUNGS/i.test(t(s.querySelector(".sec-t"))));
      const faelle = [...document.querySelectorAll(".ub-fall")].map((f, i) => {
        const kopfName = t(f.querySelector(".ub-fall-t b"));
        const text = t(f.querySelector(".ub-fall-b")).slice(0, 260);
        return { i, kopf: t(f.querySelector(".ub-fall-t")), text, knopfDa: !!f.querySelector("button"),
          unser: kopfName === name && text.includes(tag) && /BE-EL2/.test(text) };
      });
      return { abschnitt: sec ? t(sec.querySelector(".sec-t")) : null, hinweis: sec ? t(sec.querySelector(".sec-b > .hint")) : "",
        board: !!document.querySelector(".ub"), faelle };
    }, { name: FP_M01, tag: FP_TAG });
    const unserFall = (l) => (l.faelle || []).find((f) => f.unser) || null;

    // 24.09.2026 (tour 6c) — LE CAS SE CONSOMME. Le tour 6c l a clos (toast
    // « Fall als entschieden markiert », « (1 entschieden) ») puis n a pas
    // relu apres le rechargement : la barre laterale n etait pas encore la, et
    // l ancien `naviZu` concluait « entree absente du groupe » (attente de la
    // barre, 240 s, depuis 70e977ec, _a9-navi.mjs:107-156). Le cas, lui, ne
    // renait pas seul : le samedi reste orange et le moyeu ne le reconfirme
    // jamais (einsatzleiter-2 `hubFaellig`). Sans cas ouvert apres 60 s, et
    // seulement si le samedi de m01 est ORANGE, la place est reconfirmee
    // (`beSamstagWiederBestaetigen`) et la lecture du plan fait naitre un cas
    // neuf, attendu 240 s. Le cas d un AUTRE n est jamais touche.
    const ERST_SEK = 60;
    const t0 = Date.now();
    let vorher = await lesen();
    while (!unserFall(vorher) && Date.now() - t0 < ERST_SEK * 1000) {
      await warten(1500);
      vorher = await lesen();
    }
    let wieder = null;
    if (!unserFall(vorher)) {
      wieder = await beSamstagWiederBestaetigen(page, o, { tag: TAG });
      o.mesure("be_el3_samstag_wieder", wieder);
      if (wieder.ok) {
        const wn = await wocheSetzen(page, o);
        if (!wn.ok) return { statut: "BLOCKED", lu: { wieder }, grund: `le samedi de m01 est reconfirme, mais le Wochenplan (la lecture qui fait naitre le cas) n est pas atteint : ${wn.grund}` };
        const navn = await zurAnsicht(page, o, "Bestätigungen", "unbest");
        if (!navn.ok) return { statut: "BLOCKED", lu: { wieder }, grund: `le samedi de m01 est reconfirme, mais : ${navn.grund}` };
      }
      const t1 = Date.now();
      vorher = await lesen();
      while (!unserFall(vorher) && Date.now() - t1 < SEK * 1000) {
        await warten(1500);
        vorher = await lesen();
      }
    }
    o.mesure("be_el3_planungsfaelle_vorher", vorher);
    const ziel = unserFall(vorher);
    if (!ziel) {
      const fremde = (vorher.faelle || []).length;
      return {
        statut: "BLOCKED",
        lu: { ...vorher, woche: w.spanne, gewartet_s: Math.round((Date.now() - t0) / 1000),
          ...(wieder ? { samstag_wieder: { ok: !!wieder.ok, farbe: wieder.farbe || null, grund: wieder.grund || null } } : {}) },
        grund: `aucun Planungs-Fall de la Freigabe-Probe (${FP_M01}, ${FP_TAG}, Kasten « BE-EL2 … ») sur l'écran « Bestätigungen » de la semaine du ${TAG} après ${Math.round((Date.now() - t0) / 1000)} s`
          + (wieder ? (wieder.ok ? " — le samedi de m01 a pourtant été reconfirmé (saisie et validation relues), et la lecture du plan n'a pas ouvert de cas : le congé de ce samedi est-il encore accordé ?" : ` — reconfirmation du samedi non faite : ${wieder.grund}`) : "")
          + (fremde ? ` — ${fremde} cas ouvert(s) de la campagne, auxquels ce geste ne touche pas (« Als entschieden markieren » n'a pas de retour)` : ` — la section rend « ${vorher.hinweis || "Keine offenen Planungs-Fälle."} »`)
          + ". Précondition : la Zuweisung du samedi 10.10 de m01 sur le Probekasten VERTE (moyeu SAAT einsatzleiter:be-hub), puis l'Urlaub de ce samedi déposé (SAAT mitarbeiter:urlaub-samstag) et ACCORDÉ (SAAT gf:urlaub-samstag-genehmigen) ; le cas naît à la lecture suivante du Wochenplan (rueckRepository.abwesenheitAbgleichen, src/modules/bestaetigung/repository.js:653).",
      };
    }
    if (!ziel.knopfDa) {
      return {
        statut: "BLOCKED",
        lu: { ...vorher, woche: w.spanne },
        grund: `le Planungs-Fall « ${ziel.kopf} » est affiché mais ne porte aucun bouton : `
          + "« ✓ Als entschieden markieren » ne se rend que sous `darf` (droit d'écriture du domaine "
          + "« bestaetigung », UnbestaetigtBoard.jsx:558). Le compte joué n'a donc pas ce domaine.",
      };
    }

    const clic = await klickSicher(page, { wurzelSel: ".ub-fall", wurzelIndex: ziel.i, knopfSel: "button" });
    if (!clic.ok) return { statut: "BLOCKED", lu: { ...vorher, clic }, grund: `« ✓ Als entschieden markieren » : ${clic.grund}` };

    // L'EFFET, jamais le clic : NOTRE cas quitte-t-il la liste des cas ouverts ?
    const depart = Date.now();
    const weg = (l) => !(l.faelle || []).some((f) => f.unser && f.text === ziel.text);
    let nachher = vorher;
    for (;;) {
      await warten(800);
      nachher = await lesen();
      if (weg(nachher) || Date.now() - depart > SEK * 1000) break;
    }
    const toasts = await toastTexte(page);
    o.mesure("be_el3_planungsfaelle_nachher", { nachher, toasts, dauer_s: Math.round((Date.now() - depart) / 100) / 10 });
    const lu = {
      woche: w.spanne,
      fall: { kopf: ziel.kopf, text: ziel.text, knopf: clic.text },
      vorher: { abschnitt: vorher.abschnitt, offen: vorher.faelle.length },
      nachher: { abschnitt: nachher.abschnitt, offen: nachher.faelle.length, hinweis: nachher.hinweis },
      toasts,
      verlauf: await verlauf(page, 4),
      // Le cas est-il ne d une reconfirmation du samedi par CETTE ancre ?
      ...(wieder ? { samstag_wieder: { ok: !!wieder.ok, farbe: wieder.farbe || null, grund: wieder.grund || null } } : {}),
    };
    if (!weg(nachher)) {
      return { statut: "FAIL", lu,
        grund: `le cas « ${ziel.kopf} » est encore dans la liste des cas ouverts ${SEK} s après le clic sur « ${clic.text} » (la section se relit « ${nachher.abschnitt} »)` };
    }

    // UN rechargement, apres que la page a fini d'ecrire, puis la relecture.
    const schreib = await schreibungenAbwarten(page, SEK);
    lu.schreibungen = schreib;
    if (!schreib.ok) return { statut: "BLOCKED", lu, grund: `le cas a quitté la liste, mais la page écrit encore après ${SEK} s : on ne recharge pas par-dessus une écriture` };
    try { await page.reload({ waitUntil: "networkidle2" }); } catch (e) {
      return { statut: "BLOCKED", lu, grund: `rechargement : ${String((e && e.message) || e).slice(0, 120)}` };
    }
    const w2 = await wocheSetzen(page, o);
    const nav2 = w2.ok ? await zurAnsicht(page, o, "Bestätigungen", "unbest") : { ok: false, grund: w2.grund };
    if (!nav2.ok) return { statut: "BLOCKED", lu, grund: `après le rechargement : ${nav2.grund}` };
    let relu = null;
    const t1 = Date.now();
    for (;;) {
      relu = await lesen();
      if (relu.board || Date.now() - t1 > 60000) break;
      await warten(1000);
    }
    lu.nach_neuladen = { abschnitt: relu.abschnitt, offen: relu.faelle.length, hinweis: relu.hinweis };
    if (!relu.board) return { statut: "BLOCKED", lu, grund: "après le rechargement, le board « Bestätigungen » (.ub) ne se rend pas en 60 s" };
    if (!weg(relu)) return { statut: "FAIL", lu, grund: `après le rechargement, le cas « ${ziel.kopf} » est de nouveau dans la liste des cas ouverts : la clôture n'a pas tenu au serveur` };
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S32 — WhatsApp : envoyer le plan, relancer, retirer UN jour
  //
  //  Trois portes, trois preuves distinctes :
  //   1. « 📨 Plan an alle senden » → frage() qui NOMME les destinataires →
  //      une App-Mitteilung par homme. La seule relecture immediate sur CET
  //      ecran est le toast de l'application ; on le releve.
  //   2. « ⏰ Unbestätigte erinnern (N) » → meme mecanique, ciblee. Le bouton
  //      n'existe que s'il reste des non-confirmes (App.jsx l.8019).
  //   3. « ↩ Tag zurücknehmen » → `bestaetigungRepository.antwort({status:
  //      "offen"})`, la porte que la fiche nomme. C'est ELLE qui porte le
  //      verdict : la ligne du jour doit se relire « offen » et son bouton
  //      redevenir inerte. La ligne se relit par son INDEX — `.wax-tagn`
  //      n'affiche que le nom du jour, et un homme qui porte deux Schichten le
  //      meme jour donne deux lignes au meme libelle (App.jsx:7987-7989).
  //      Et l'absence de boite n'est pas forcement un defaut : `tagRuecknahme`
  //      teste la cloture du mois AVANT `frage()` et sort sur un simple toast
  //      (App.jsx:7992-7994) alors que le bouton reste cliquable — ce refus-la
  //      se rend BLOCKED en citant le toast, pas FAIL.
  //
  //  CE QUE LA RECETTE NE FAIT PAS. Elle ne touche pas « ✓ bestätigt » /
  //  « ↩ zurücknehmen » de l'en-tete : ce bouton-la appelle `toggleConf`, et
  //  son retour (`bestaetigungRepository.zuruecknehmen(tag, name)`) efface la
  //  SEMAINE ENTIERE de l'homme, motifs d'Ablehnung compris (App.jsx l.7920).
  //  Un geste dont le retour detruit plus que ce qu'il a pose n'est pas un
  //  geste de recette. Son existence et son libelle sont relus, rien de plus.
  //  23.09 — ce bouton ouvre maintenant « Bestätigung zurücknehmen? » avec un
  //  Grund (Pflicht) (App.jsx toggleConf). Cela ne change rien ICI : la
  //  recette ne le clique pas, et le seul `button.btn-ghost` qu'elle vise vit
  //  dans `.wax-bar` (la relance), pas dans `.wax-dbtns` (App.jsx:8092).
  //  La boite nouvelle ne peut donc pas surgir sous ce geste.
  // ==========================================================
  "einsatzleiter-wa-rueckmeldung": async (page, o) => {
    await frageAbbrechen(page);
    const w = await wocheSetzen(page, o);
    if (!w.ok) return { statut: "BLOCKED", lu: null, grund: w.grund };
    const nav = await zurAnsicht(page, o, "WhatsApp", "wa");
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };

    const bar = await page.evaluate(() => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const b = document.querySelector(".wax-bar");
      return {
        da: !!b,
        knoepfe: b ? [...b.querySelectorAll("button")].map((x) => ({ txt: t(x), kl: String(x.className) })) : [],
        fortschritt: t(document.querySelector(".wax-prog")),
        leute: [...document.querySelectorAll(".wax-row")].map((r) => ({
          name: t(r.querySelector(".wax-rn")),
          marke: t(r.querySelector(".wax-tag")),
          punkt: String((r.querySelector(".wax-dot") || {}).className || ""),
        })),
      };
    });
    o.mesure("be_el3_wa_bar", bar);
    if (!bar.da || !bar.leute.length) {
      return {
        statut: "BLOCKED",
        lu: { ...bar, woche: w.spanne },
        grund: `l'écran WhatsApp de la semaine du ${TAG} ne rend aucun destinataire `
          + `(« ${(await texte(page)).slice(0, 180)} ») : sans Einsatz dans la semaine, ni l'envoi ni le retrait jour par jour n'existent.`,
      };
    }

    const schritte = {};

    // ---- 1) « 📨 Plan an alle senden » : la boite NOMME les destinataires.
    const senden = await klickSicher(page, { wurzelSel: ".wax-bar", knopfSel: "button.btn-dark" });
    if (senden.ok) {
      const q = await frageAntworten(page, { anker: "wa-rueckmeldung/plan-an-alle-senden" });
      schritte.plan_senden = { clic: senden.text, frage: q.boite, bestaetigt: q.ok, grund: q.grund || "" };
      await warten(1500);
      schritte.plan_senden.toasts = await toastTexte(page);
    } else {
      schritte.plan_senden = { ok: false, grund: senden.grund };
    }

    // ---- 2) « ⏰ Unbestätigte erinnern (N) » : n'existe que s'il en reste.
    const erinnern = await page.evaluate(() => {
      const b = document.querySelector(".wax-bar button.btn-ghost");
      return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null;
    });
    if (erinnern && /⏰/.test(erinnern)) {
      const c = await klickSicher(page, { wurzelSel: ".wax-bar", knopfSel: "button.btn-ghost" });
      if (c.ok) {
        const q = await frageAntworten(page, { anker: "wa-rueckmeldung/unbestaetigte-erinnern" });
        await warten(1200);
        schritte.erinnern = { clic: c.text, frage: q.boite, bestaetigt: q.ok, toasts: await toastTexte(page) };
      } else schritte.erinnern = { ok: false, grund: c.grund };
    } else {
      schritte.erinnern = { da: false, grund: "« ⏰ Unbestätigte erinnern » ne s'affiche pas : plus aucun non-confirmé dans cette semaine (App.jsx:8019)" };
    }

    // ---- 3) « ↩ Tag zurücknehmen » : la porte que la fiche nomme.
    //     On cherche, homme par homme, le PREMIER jour au statut « bestaetigt »
    //     dont le bouton est actif. Le premier jour de la liste est le plus
    //     ancien de la semaine (tri par index de jour, App.jsx l.7987) : sa
    //     Schicht est deja constatee, le va-et-vient y derange le moins.
    const tageLesen = () => page.evaluate(() => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      return {
        wer: t(document.querySelector(".wax-dname")),
        kopf: t(document.querySelector(".wax-tage-h")),
        zeilen: [...document.querySelectorAll(".wax-tagz")].map((z, i) => {
          const st = z.querySelector(".wax-tagst");
          const b = z.querySelector("button");
          return {
            i,
            tag: t(z.querySelector(".wax-tagn")),
            status: t(st),
            statusKlasse: st ? String(st.className) : "",
            knopf: t(b),
            aus: !!(b && b.disabled),
          };
        }),
      };
    });

    let ziel = null;
    for (let k = 0; k < Math.min(bar.leute.length, 16) && !ziel; k++) {
      const gewaehlt = await page.evaluate((k) => {
        const r = [...document.querySelectorAll(".wax-row")][k];
        if (!r) return false;
        r.scrollIntoView({ block: "center", behavior: "instant" });
        r.click();
        return true;
      }, k);
      if (!gewaehlt) break;
      await warten(900);
      const tage = await tageLesen();
      const z = tage.zeilen.find((x) => /st-bestaetigt/.test(x.statusKlasse) && !x.aus);
      if (z) ziel = { k, name: bar.leute[k].name, tage, zeile: z };
    }
    // LE NOM DU JOUR N'IDENTIFIE PAS UNE LIGNE. `tagesZeilen` rend UNE ligne
    // par `schichtKey` (App.jsx:7987-7989) et `.wax-tagn` n'affiche que
    // `DAYS[z.tag]` : un homme qui porte deux Schichten le même jour donne
    // deux lignes au MÊME libellé. La ligne jouée se retient donc par son
    // INDEX, celui-là même qui sert au clic — et la relecture le vérifie.

    if (!ziel) {
      schritte.tag_zuruecknehmen = { da: false };
      return {
        statut: "BLOCKED",
        lu: { woche: w.spanne, bar, schritte },
        grund: "aucun jour au statut « bestätigt » avec un bouton « ↩ Tag zurücknehmen » actif parmi les "
          + `${Math.min(bar.leute.length, 16)} premiers hommes de la semaine du ${TAG} : le bloc du retrait jour par jour `
          + "ne se rend que sous le domaine « bestaetigung » (darfBest, App.jsx:7987) et le bouton n'est actif que "
          + "sur un jour au statut « bestaetigt » (App.jsx:8055). L'envoi du plan, lui, a été joué (voir lu.schritte).",
      };
    }

    // On vide la boîte aux toasts AVANT le clic : ce qui sera lu après lui
    // appartient à lui seul (le refus du mois clos arrive par là).
    await toastTexte(page);
    const clic = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const z = [...document.querySelectorAll(".wax-tagz")][i];
      if (!z) return { ok: false, grund: `la ligne du jour n° ${i} a disparu` };
      const b = z.querySelector("button");
      if (!b) return { ok: false, grund: "cette ligne de jour ne porte aucun bouton" };
      if (b.disabled) return { ok: false, grund: `« ${t(b)} » est désactivé (le jour n'est plus « bestätigt »)` };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      const cx = Math.round(r.left + r.width / 2);
      const cy = Math.round(r.top + r.height / 2);
      if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight)
        return { ok: false, grund: `« ${t(b)} » tombe hors de la fenêtre même après défilement (${cx},${cy} pour ${window.innerWidth}×${window.innerHeight})` };
      const dessus = document.elementFromPoint(cx, cy);
      if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
        return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy}` };
      b.click();
      return { ok: true, text: t(b) };
    }, { i: ziel.zeile.i });
    if (!clic.ok) {
      return { statut: "BLOCKED", lu: { woche: w.spanne, schritte, ziel }, grund: `« ↩ Tag zurücknehmen » : ${clic.grund}` };
    }

    const q = await frageAntworten(page, { text: MOTIF, anker: "wa-rueckmeldung/tag-zuruecknehmen" });
    schritte.tag_zuruecknehmen = { name: ziel.name, tag: ziel.zeile.tag, index: ziel.zeile.i, clic: clic.text, frage: q.boite, bestaetigt: q.ok, grund: q.grund || "" };
    if (!q.da) {
      // AUCUNE BOITE N'EST AUSSI UNE REPONSE. `tagRuecknahme` teste la clôture
      // du mois AVANT d'appeler `frage()` : elle pose un toast « … — Monat
      // abgeschlossen: keine Änderung mehr möglich. » et sort (App.jsx:7992-7994).
      // Le bouton, lui, n'est désactivé que par `z.st!=="bestaetigt"` (l.8055) :
      // rien à l'écran ne retient le clic. C'est un refus régulier de la maison,
      // pas un instrument muet — donc BLOCKED, et on le cite.
      const t0 = await toastTexte(page);
      schritte.tag_zuruecknehmen.toasts = t0;
      const monat = t0.find((x) => /abgeschlossen|Monat/i.test(x));
      const kein = t0.find((x) => /Schreibrecht|kein Recht/i.test(x));
      if (monat || kein) {
        return {
          statut: "BLOCKED",
          lu: { woche: w.spanne, schritte, toasts: t0 },
          grund: monat
            ? `« ↩ Tag zurücknehmen » a été refusé par la clôture du mois, avant toute boîte : « ${monat} » `
              + "(App.jsx:7992-7994). Le bouton reste cliquable, seul le toast le dit."
            : `« ↩ Tag zurücknehmen » a été refusé faute de droit d'écriture sur « bestaetigung » : « ${kein} » (App.jsx:7990).`,
        };
      }
      return {
        statut: "FAIL",
        lu: { woche: w.spanne, schritte, toasts: t0 },
        grund: `le clic sur « ${clic.text} » n'a ouvert aucune boîte de motif ET l'écran n'a rien répondu : ${q.grund}`,
      };
    }
    if (!q.ok) {
      const t0 = await toastTexte(page);
      await frageAbbrechen(page);
      return {
        statut: "BLOCKED",
        lu: { woche: w.spanne, schritte, toasts: t0 },
        grund: `la boîte « ${q.boite.titel} » n'a pas été validée : ${q.grund}`
          + (t0.length ? ` · l'écran a répondu : « ${t0.join(" · ").slice(0, 200)} »` : ""),
      };
    }

    // L'EFFET : CETTE ligne-là se relit-elle « offen » ? Par son INDEX, pas
    // par le nom du jour : deux Schichten du même jour donnent deux lignes au
    // même libellé, et `find` retomberait sur la première — celle qui était
    // peut-être déjà « offen » avant le geste.
    let apres = null;
    let neu = null;
    const depart = Date.now();
    for (let k = 0; k < 50; k++) {
      await warten(900);
      apres = await tageLesen();
      neu = apres.zeilen[ziel.zeile.i] || null;
      if (neu && /st-offen/.test(neu.statusKlasse)) break;
    }
    // La liste a-t-elle bougé sous la sonde ? Si l'index ne porte plus le même
    // jour, la relecture ne parle plus de la ligne jouée : on ne juge pas.
    if (neu && neu.tag !== ziel.zeile.tag) {
      return {
        statut: "BLOCKED",
        lu: {
          woche: w.spanne, schritte, mann: ziel.name,
          vorher: { index: ziel.zeile.i, tag: ziel.zeile.tag, status: ziel.zeile.status },
          nachher: { index: ziel.zeile.i, tag: neu.tag, status: neu.status },
          alle_tage: apres.zeilen.map((x) => `${x.i}:${x.tag}:${x.status}`),
        },
        grund: `la liste des jours a changé sous la sonde : la ligne n° ${ziel.zeile.i} portait « ${ziel.zeile.tag} » `
          + `au moment du clic et porte « ${neu.tag} » à la relecture. Le retrait n'est pas mesurable sur ce tour.`,
      };
    }
    const toasts = await toastTexte(page);
    const lu = {
      woche: w.spanne,
      schritte,
      mann: ziel.name,
      tag: ziel.zeile.tag,
      index: ziel.zeile.i,
      vorher: { status: ziel.zeile.status, klasse: ziel.zeile.statusKlasse },
      nachher: neu ? { tag: neu.tag, status: neu.status, klasse: neu.statusKlasse, knopfAus: neu.aus } : null,
      andere_tage: apres ? apres.zeilen.map((x) => `${x.i}:${x.tag}:${x.status}`) : [],
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      hinweis: "le jour retiré reste « offen » : seule l'app du Mitarbeiter peut le re-confirmer (la Bestätigung est une promesse, pas une décision de paie).",
    };
    o.mesure("be_el3_wa_tagruecknahme", lu);
    if (!neu) return { statut: "FAIL", lu, grund: `la ligne n° ${ziel.zeile.i} (« ${ziel.zeile.tag} ») n'est plus relisible après le retrait` };
    if (!/st-offen/.test(neu.statusKlasse)) {
      const monat = toasts.find((x) => /abgeschlossen|Monat/i.test(x));
      return {
        statut: monat ? "BLOCKED" : "FAIL",
        lu,
        grund: monat
          ? `le retrait a été refusé par la clôture du mois : « ${monat} »`
          : `le jour « ${ziel.zeile.tag} » se relit « ${neu.status} » (classe ${neu.statusKlasse}) et non « offen » après le retrait`,
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S32 — Durchführung : « Alle offenen als durchgeführt bestätigen »
  //
  //  LA FICHE, ET SON BORD. « Le cas normal est que tout le monde a fait sa
  //  Schicht — un clic la confirme d'un coup » ; et son bord : « aucune
  //  Schicht ouverte → le bouton ne s'affiche pas » (l.465, `darf &&
  //  df.bilanz.offen > 0`). La fiche ne demande NULLE PART de defaire une
  //  Feststellung pour fabriquer un lot.
  //
  //  CE QUE LE 2e TOUR A MONTRE (17.09). La recette rouvrait une ligne
  //  « Durchgeführt » de la campagne par « ↩ Feststellung zurücknehmen » pour
  //  faire paraitre le bouton, puis le jouait. Un clic hors ecran l'a arretee
  //  avant d'ecrire — et a fait relire la regle de ce lot (en-tete, « CE QUE
  //  CE LOT S'INTERDIT ») : une recette ne rouvre pas un objet trouve dans le
  //  monde, « ni pour jouer sa fonction, ni pour se fabriquer une
  //  precondition ». Ce geste la violait.
  //
  //  CE QU'IL FAIT DESORMAIS : IL EST IDEMPOTENT. Quand la semaine est
  //  entierement constatee — l'etat exact que le geste de masse laisse
  //  derriere lui — il RELIT ce fait sous ses trois noms : aucune ligne
  //  « Noch nicht bestätigt » (pastille slate), le compteur « Noch offen » a
  //  zero, et le bouton de masse ABSENT, exactement comme le bord de la fiche
  //  l'annonce. Un ecran qui se contredit (compteur ou bouton en desaccord
  //  avec les lignes) est un FAIL. Quand des Schichten sont encore ouvertes,
  //  ce sont des decisions de paie que le pupitre n'a pas prises :
  //  `alleBestaetigen` ecrirait sur TOUTES (`machbareOffene`, l.196 et 262)
  //  et la recette ne saurait pas les remettre — BLOCKED, en les nommant.
  //  Ce geste n'ECRIT donc jamais ; c'est le prix d'un monde qu'on ne detruit
  //  pas pour colorer un carre, et il est dit ici et dans son verdict.
  //
  //  23.09 — UNE SEULE EXCEPTION, ET C'EST UNE REPARATION. Avant de se juger,
  //  il remet « Durchgeführt » les deux lignes que CE lot a laissees ouvertes
  //  le 17.09 (`reparatur1709`), par le bouton de LEUR ligne, et aucune
  //  autre ; le geste de masse, lui, n'est toujours pas clique. Le verdict et
  //  `lu.reparatur` disent ce qui a ete ecrit, et ce que ces deux
  //  Feststellungen portent de neuf.
  //  24.09 — Le tour 4 a rendu PASS dans le passage meme qui venait d ecrire
  //  les deux lignes : la precondition « 0 ouverte » etait fabriquee par ces
  //  ecritures. Desormais la reparation exige sa preuve au registre du 17.09,
  //  ne s ecrit qu une fois, et le passage qui ecrit rend BLOCKED ; la fiche
  //  se juge au passage suivant, sans ecriture (voir `reparatur1709`).
  // ==========================================================
  "einsatzleiter-durch-alle-bestaetigen": async (page, o) => {
    await frageAbbrechen(page);
    // 24.09.2026 — SEQUENCE FINALE (decision n°12 du pupitre) : le geste de
    // masse se JOUE, sur un lot fabrique pour lui (voir `masseImFenster`).
    // Sans la variable, la relecture idempotente d aujourd hui est intacte.
    const fensterM = fensterPruefen(page);
    if (fensterM.armiert) {
      if (!fensterM.ok) return { statut: "BLOCKED", lu: { schluss: true }, grund: `einsatzleiter-durch-alle-bestaetigen (sequence finale) : ${fensterM.grund}` };
      return masseImFenster(page, o, fensterM);
    }
    let an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    let zeilen = await durchZeilen(page);
    let kpi = await durchKpis(page);
    let knopf = await massenKnopf(page);
    let banner = await monatsBanner(page);
    o.mesure("be_el3_masse_lesung", { kpi, knopf, banner: banner || null, zeilen: zeilen.map((z) => ({ n: z.name, k: z.kopf, s: z.stand })).slice(0, 24) });
    if (!zeilen.length) {
      return {
        statut: "BLOCKED",
        lu: { kpi, seite: (await texte(page)).slice(0, 400) },
        grund: `la liste « BEENDETE SCHICHTEN » de la semaine du ${TAG} est vide sous le filtre « Alle » : `
          + "aucune Schicht terminée à l'heure de la page, donc aucun lot à confirmer.",
      };
    }

    // ---- LA REPARATION DU 23.09 (voir `reparatur1709`). Les deux
    //      Feststellungen que CE lot a laissees ouvertes le 17.09 redeviennent
    //      « Durchgeführt » par le bouton de LEUR ligne, avant que la fiche se
    //      juge. Aucune autre ligne n est touchee : la garde qui suit reste
    //      entiere pour toutes les autres.
    const reparatur = await reparatur1709(page);
    o.mesure("be_el3_reparatur_1709", reparatur);
    if (reparatur.geschrieben) {
      // Relue SANS recharger (`relu_ohne_neuladen`) ; puis la file se vide,
      // UN rechargement, et la relecture qui dit si le serveur a garde.
      reparatur.schreibungen = await schreibungenAbwarten(page, 240);
      // 24.09 — ON NE RECHARGE PAS PAR-DESSUS UNE ECRITURE. `setzen` ecrit le
      // constat (sSet, repository.js:280), PUIS le Verlauf (l.314), PUIS la
      // cloche (l.441) : couper la page entre les deux laisserait une decision
      // de paie sans sa ligne de journal (n°158). La mesure etait prise et
      // jamais lue.
      if (!reparatur.schreibungen.ok) {
        return {
          statut: "BLOCKED",
          lu: { reparatur },
          grund: `la reparation a ECRIT (${reparatur.geschrieben} constat(s), lu.reparatur.zeilen[].neu) mais ${reparatur.schreibungen.inFlight} ecriture(s) `
            + `restent en vol ${reparatur.schreibungen.sekunden} s apres : la page n est PAS rechargee (elle couperait le Verlauf ou la cloche `
            + "du constat, durchfuehrung/repository.js:280-326). La fiche ne se juge pas dans le passage qui a ecrit ; a relire au passage suivant.",
        };
      }
      // Un rechargement qui depasse le plafond de navigation (90 s, schirm.mjs)
      // LEVE : sans ce garde, le coureur rendait FAIL avec `lu: null`, et les
      // deux ecritures de la reparation disparaissaient du registre. La barre
      // laterale, relue ensuite, tranche.
      try { await page.reload({ waitUntil: "networkidle2" }); }
      catch (e) { reparatur.neuladen_fehler = String((e && e.message) || e).slice(0, 160); }
      let nav = false;
      for (let i = 0; i < 80 && !nav; i++) {
        nav = await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false);
        if (!nav) await warten(500);
      }
      if (!nav) return { statut: "BLOCKED", lu: { reparatur }, grund: "apres la reparation des deux lignes du 17.09, aucune barre laterale ne revient au rechargement"
        + `${reparatur.neuladen_fehler ? ` (« ${reparatur.neuladen_fehler} »)` : ""} : leur ecriture ne se relit pas ; ce qui a ete ECRIT est dans lu.reparatur.zeilen[].neu` };
      an = await zumDurchBrett(page, o);
      if (!an.ok) return { statut: "BLOCKED", lu: { reparatur }, grund: `apres la reparation des deux lignes du 17.09 et le rechargement, le board ne se rouvre pas : ${an.grund}` };
      // Le board relit son magasin apres le rechargement : on attend les deux
      // identites (element), 40 s au plus, avant de lire quoi que ce soit.
      const bis = Date.now() + 40000;
      for (;;) {
        zeilen = await durchZeilen(page);
        if (REPARATUR_ZEILEN.every((soll) => zeilen.some((z) => traegtIdentitaet(z, soll))) || Date.now() > bis) break;
        await warten(500);
      }
      kpi = await durchKpis(page);
      knopf = await massenKnopf(page);
      banner = await monatsBanner(page);
      reparatur.nach_neuladen = await reparaturLesen(page);
      // Une ligne ABSENTE apres le rechargement n est pas une ecriture perdue :
      // c est un board qui ne se relit pas. Les deux se disent differemment.
      const nachStand = (soll) => {
        const t = zeilen.filter((z) => traegtIdentitaet(z, soll));
        return t.length === 1 ? t[0].stand : (t.length ? "doppelt" : "absent");
      };
      const remis = REPARATUR_ZEILEN.filter((soll, i) => reparatur.zeilen[i] && reparatur.zeilen[i].getan === "remise-durchgefuehrt");
      reparatur.unlesbar = remis.filter((soll) => ["absent", "doppelt"].includes(nachStand(soll))).map((soll) => `${soll.name} (${nachStand(soll)})`);
      reparatur.verloren = remis.filter((soll) => !["absent", "doppelt", "durchgefuehrt"].includes(nachStand(soll))).map((soll) => soll.name);
      o.mesure("be_el3_reparatur_1709_neu_geladen", { nach_neuladen: reparatur.nach_neuladen, verloren: reparatur.verloren, unlesbar: reparatur.unlesbar });
      if (!zeilen.length || reparatur.unlesbar.length) {
        return {
          statut: "BLOCKED",
          lu: { reparatur, kpi },
          grund: `apres la reparation et le rechargement, le board ne relit pas les lignes reparees en 40 s `
            + `(${zeilen.length} ligne(s) rendue(s)${reparatur.unlesbar.length ? ` ; ${reparatur.unlesbar.join(" · ")}` : ""}) : la fiche ne se juge pas a l aveugle`,
        };
      }
      if (reparatur.verloren.length) {
        return {
          statut: "BLOCKED",
          lu: { reparatur, kpi, abgeschlossener_monat: banner || null },
          grund: `⚠ ECRITURE PERDUE : ${reparatur.verloren.join(" · ")} se relisai(en)t « ✓ Durchgeführt » avant le rechargement `
            + `(pastille verte et retour de la commande, voir lu.reparatur.zeilen[].wieder) et ne le sont plus apres `
            + `(${JSON.stringify(reparatur.nach_neuladen)}). File vide avant le rechargement : ${JSON.stringify(reparatur.schreibungen)}. `
            + "La fiche ne se juge pas sur une semaine dont l etat vient de se contredire ; a relire au tour suivant.",
        };
      }
    }
    // Ce qui est repare se juge sur la relecture d APRES le rechargement : une
    // ecriture dont la commande n a pas rendu la main dans les 240 s mais qui
    // a atterri avant le rechargement est reparee (et se dit « tardive »).
    const gruenJetzt = (soll) => zeilen.some((z) => traegtIdentitaet(z, soll) && z.stand === "durchgefuehrt");
    const repariert = reparatur.zeilen.filter((e, i) => e.wieder && e.wieder.geschrieben && gruenJetzt(REPARATUR_ZEILEN[i]));
    // Le motif de la correction n existe QUE sur le chemin du mois clos : sur
    // le chemin direct la Feststellung ne porte aucune marque, et on le dit.
    const spurSatz = (e) => (e.wieder && e.wieder.wie === "direkt"
      ? "aucune marque dans l app : notiz vide, Verlauf « offen → durchgefuehrt » sans motif, au nom de l Einsatzleitung"
      : `motif « ${REPARATUR_MOTIF} » au Verlauf`);
    const reparaturSatz = repariert.length
      ? ` La recette a REPARE le monde dans CE passage : ${repariert.map((e) => `${e.soll} (${e.wieder.wie}${e.getan === "echec" ? ", ecriture tardive : relue verte au rechargement seulement" : ""} ; ${spurSatz(e)})`).join(" · ")} `
        + "remise(s) « Durchgeführt » par le bouton de leur ligne, relue(s) verte(s) apres le rechargement. "
        + "Ce que ces Feststellungen ont de NEUF face a l original (entree, ts, zugeordnetAm, notiz, ligne de Verlauf, cloche) est dans lu.reparatur.zeilen[].neu."
      : "";
    // Les lignes reparees a un passage ANTERIEUR (registre) : la relecture
    // d aujourd hui n ecrit rien, mais deux des pastilles vertes qu elle lit
    // viennent de cette recette, et le verdict le porte.
    const frueher = reparatur.zeilen.filter((e) => e.frueher && e.getan === "deja-durchgefuehrt");
    const frueherSatz = frueher.length
      ? ` ${frueher.length} de ces Feststellungen ont ete ECRITES par cette recette (reparation du degat du 17.09, registre ${frueher.map((e) => `${e.soll} le ${e.frueher.zeit}`).join(" · ")}), `
        + "sans marque dans l app si le mois etait ouvert : elles ne sont plus celles de la campagne."
      : "";
    // Toute identite qui n est ni verte ni reparee se DIT, meme introuvable :
    // un « aucune ligne ne porte cette identite » tu laissait croire la
    // reparation faite.
    const nichtRepariert = reparatur.zeilen.filter((e, i) => (e.getan === "echec" || e.getan === "nichts") && !gruenJetzt(REPARATUR_ZEILEN[i]));
    const reparaturLuecke = nichtRepariert.length
      ? ` Reparation du 17.09 NON faite pour : ${nichtRepariert.map((e) => `${e.soll} — ${e.grund}`).join(" ; ")}.`
      : "";

    // ---- LE PASSAGE QUI ECRIT NE JUGE PAS (24.09). La reparation vient de
    //      fabriquer, par deux ecritures neuves, une partie de ce que la fiche
    //      va lire (« 0 ouverte »). Un verdict ne s achete pas ainsi : on
    //      nomme ce qui a ete ecrit et ce qu on lit, et la fiche se juge au
    //      passage suivant, en lecture seule (le registre porte alors la
    //      reparation, `reparatur1709` n ecrit plus rien).
    if (reparatur.geschrieben) {
      const offenJetzt = zeilen.filter((z) => z.stand === "offen");
      return {
        statut: "BLOCKED",
        lu: { kpi, abgeschlossener_monat: banner || null, knopf, reparatur,
          offene: offenJetzt.map((z) => `${z.name} · ${z.kopf}`).slice(0, 24) },
        grund: `la recette a ECRIT ${reparatur.geschrieben} Feststellung(en) dans ce passage (reparation du degat du 17.09) : `
          + "la fiche ne se juge pas sur une semaine que ce meme passage vient d ecrire."
          + reparaturSatz
          + (reparaturLuecke ? ` ${reparaturLuecke.trim()}` : "")
          + ` Relu apres rechargement : ${zeilen.length} ligne(s), ${offenJetzt.length} encore ouverte(s), compteur « Noch offen » `
          + `« ${kpi[1] ? String(kpi[1].v).trim() : "—"} », bouton de masse ${knopf.da ? `rendu (« ${knopf.text} »)` : "absent"}. `
          + "A juger au passage suivant (--anker einsatzleiter-durch-alle-bestaetigen), sans ecriture.",
      };
    }

    // ---- LA GARDE. Toute ligne ouverte est une decision de paie que le
    //      pupitre n'a pas prise ; le geste de masse la trancherait, et la
    //      recette ne saurait pas la remettre (ni son ancien statut ni son
    //      motif ne lui sont connus). On ne joue pas, on nomme.
    const offene = zeilen.filter((z) => z.stand === "offen");
    if (offene.length) {
      return {
        statut: "BLOCKED",
        lu: {
          kpi,
          abgeschlossener_monat: banner || null,
          offene: offene.map((z) => `${z.name} · ${z.kopf}`).slice(0, 24),
          knopf,
          reparatur,
        },
        grund: `${reparaturLuecke ? `${reparaturLuecke.trim()} ` : ""}${offene.length} Schicht(en) de la semaine du ${TAG} attendent encore une décision du pupitre `
          + `(${offene.map((z) => `${z.name} · ${z.kopf}`).slice(0, 8).join(" · ")}). `
          + "« Alle offenen als durchgeführt bestätigen » écrit sur `machbareOffene`, c'est-à-dire sur TOUTES les lignes "
          + "encore ouvertes (DurchfuehrungBoard.jsx:196,262). Chacune compterait pour le Lohn du mois sous le nom de "
          + "l'Einsatzleitung, et la recette n'a aucun moyen de les remettre où elles étaient. La recette ne fabrique "
          + "pas non plus son propre lot : rouvrir une Feststellung trouvée dans le monde est interdit à ce lot, et la "
          + "fiche ne le demande pas. Précondition de la RELECTURE (bord de la fiche) : 0 ligne « Noch nicht bestätigt » "
          + "dans la semaine de l'horloge, donc ces Schichten tranchées par le pupitre. Précondition du CLIC (la fonction "
          + "elle-même) : les lignes ouvertes sont EXACTEMENT celles d'un Kasten fabriqué par ce bloc, terminées à l'heure "
          + `de la page (istFaellig, logic.js:201-219 — un Kasten du 08.10 n'y paraît pas le ${TAG}), dans un mois ouvert, `
          + "et le compte du bouton (machbareOffene) égale leur nombre."
          + (knopf.da ? ` Le bouton est bien là (« ${knopf.text} »), il n'a pas été cliqué.` : "")
          + frueherSatz,
      };
    }

    // ---- LA RELECTURE IDEMPOTENTE. Rien n'est ouvert : c'est l'etat que le
    //      geste de masse laisse. Trois noms du meme fait, lus a trois endroits
    //      differents de l'ecran — les lignes, le compteur, le bouton.
    const gruen = zeilen.filter((z) => z.stand === "durchgefuehrt").length;
    const rot = zeilen.filter((z) => z.stand === "nicht_durchgefuehrt").length;
    const unbekannt = zeilen.filter((z) => z.stand === "unbekannt");
    // Les KPI se lisent par POSITION (Board l.452-455 : Beendet · Noch offen ·
    // Durchgeführt · Nicht durchgeführt) : leur libelle est traduit.
    const kpiOffen = kpi[1] ? String(kpi[1].v).trim() : null;
    const lu = {
      woche: an.woche.spanne,
      idempotent: true,
      zeilen: zeilen.length,
      durchgefuehrt: gruen,
      nicht_durchgefuehrt: rot,
      unbekannt: unbekannt.map((z) => `${z.name} · ${z.kopf} (« ${z.chip} », ${z.chipKlasse})`).slice(0, 8),
      kpi,
      kpi_noch_offen: kpiOffen,
      massenknopf: knopf,
      abgeschlossener_monat: banner || null,
      reparatur,
      // Ce chemin n'est atteint que par un passage SANS écriture (voir « LE
      // PASSAGE QUI ECRIT NE JUGE PAS ») : `reparatur.geschrieben` y vaut 0.
      hinweis: "aucune écriture dans ce passage : la semaine est entièrement constatée, la recette relit l'état que le geste de masse "
        + "laisse (0 ouverte, bouton absent — bord de la fiche) au lieu de rouvrir une Feststellung de la campagne."
        + (frueher.length ? ` ${frueher.length} ligne(s) verte(s) viennent d'une réparation antérieure de cette recette (lu.reparatur.zeilen[].frueher).` : ""),
    };
    o.mesure("be_el3_masse_idempotent", lu);
    if (unbekannt.length) {
      return {
        statut: "BLOCKED",
        lu,
        grund: `${unbekannt.length} ligne(s) portent une pastille dont la classe n'est aucune des trois de DURCH_META `
          + `(green/red/slate, src/modules/durchfuehrung/logic.js:40-44) : ${lu.unbekannt.join(" · ")} — le statut ne se lit pas.`,
      };
    }
    if (kpiOffen !== "0") {
      return {
        statut: "FAIL",
        lu,
        grund: `l'écran se contredit : aucune ligne de « BEENDETE SCHICHTEN » n'est « Noch nicht bestätigt » (${gruen} ✓, ${rot} ✗), `
          + `mais le compteur « Noch offen » affiche « ${kpiOffen === null ? "—" : kpiOffen} » (DurchfuehrungBoard.jsx:453, df.bilanz.offen)`,
      };
    }
    if (knopf.da) {
      return {
        statut: "FAIL",
        lu,
        grund: `le bord de la fiche est violé : aucune Schicht n'est ouverte et le compteur dit 0, mais le bouton `
          + `« ${knopf.text} » est rendu — il ne devrait paraître que sous \`darf && df.bilanz.offen > 0\` (DurchfuehrungBoard.jsx:465)`,
      };
    }
    return {
      statut: "PASS",
      lu,
      grund: `idempotent : la semaine du ${TAG} est entièrement constatée (${gruen} ✓ Durchgeführt, ${rot} ✗ Nicht durchgeführt), `
        + "le compteur « Noch offen » vaut 0 et le bouton de masse est absent, comme le bord de la fiche l'annonce — "
        + "rien n'a été écrit dans ce passage."
        + frueherSatz,
    };
  },

  // ==========================================================
  //  S32 — Durchführung : « ✗ Nicht durchgeführt » (motif obligatoire)
  //
  //  Le geste retire une paie : la fiche le dit, la boite le dit
  //  (« Die Schicht wird nicht vergütet »), et l'app en tire une proposition
  //  de note pour le Mitarbeiter. La recette pose donc le motif le plus NEUTRE
  //  du catalogue (`sonstiges`, AUSFALL_GRUENDE l.54) : nommer n'est pas
  //  condamner, et « nicht erschienen » accuserait quelqu'un pour une mesure.
  //
  //  ELLE RELEVE AUSSI LE BORD : tant qu'aucun motif n'est choisi, le bouton
  //  est desactive et DIT ce qui manque (« ✓ Zuerst einen Grund wählen »,
  //  l.570-573). C'est lu AVANT de choisir le motif.
  //
  //  PUIS ELLE REMET LA LIGNE EN PLACE : « ↩ Feststellung zurücknehmen » avec
  //  son motif, puis « ✓ Durchgeführt ». La paie de cette Schicht revient
  //  exactement ou elle etait.
  // ==========================================================
  "einsatzleiter-durch-nicht-durchgefuehrt": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const zeilen = await durchZeilen(page);
    // Une ligne ouverte coûte moins qu'une ligne constatee ; a defaut, on
    // prend une ligne « Durchgeführt » et on la remet en place a la fin.
    const kandidat = zeileWaehlen(zeilen, "offen") || zeileWaehlen(zeilen, "durchgefuehrt");
    if (!kandidat) {
      return {
        statut: "BLOCKED",
        lu: { zeilen: zeilen.map((z) => ({ n: z.name, k: z.kopf, s: z.stand, chip: z.chip })).slice(0, 24), kpi: await durchKpis(page) },
        grund: `aucune ligne de « BEENDETE SCHICHTEN » de la semaine du ${TAG} n'offre « ✗ Nicht durchgeführt » : `
          + "le bouton ne se rend que pour une ligne dont le statut n'est pas déjà « nicht_durchgefuehrt » "
          + "(DurchfuehrungBoard.jsx:525), et seulement sous le domaine « durchfuehrung ».",
      };
    }
    const ursprung = kandidat.stand;

    const cOeffnen = await zeilenKlick(page, kandidat.i, "nein");
    if (!cOeffnen.ok) return { statut: "BLOCKED", lu: { kandidat }, grund: `« ✗ Nicht durchgeführt » : ${cOeffnen.grund}` };
    await warten(900);

    // LE BORD, lu avant de choisir : le bouton dit ce qui manque.
    const bord = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const z = zeilen[i];
      const f = z ? z.querySelector(".kf-lt-form") : null;
      if (!f) return { da: false };
      const b = f.querySelector("button.bst-ok");
      const s = f.querySelector("select.inp");
      const jw = f.querySelector(".jw-knopf .jw-wert");
      // Audit lot 1 : un repere pose sur CE formulaire, pour que la liste de
      // la maison se vise dans la bonne ligne et nulle part ailleurs.
      document.querySelectorAll("[data-be-ziel=\"durch-grund\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
      f.setAttribute("data-be-ziel", "durch-grund");
      return {
        da: true,
        etikett: t(f.querySelector(".kf-k")),
        knopf: t(b),
        knopfAus: !!(b && b.disabled),
        knopfTitel: (b && b.title) || "",
        auswahl: s ? s.value : (jw ? t(jw) : null),
        gruende: s ? [...s.options].map((x) => ({ v: x.value, l: (x.text || "").trim() })) : null,
      };
    }, { i: kandidat.i });
    if (!bord.da) {
      return { statut: "FAIL", lu: { kandidat, clic: cOeffnen.text }, grund: "le clic sur « ✗ Nicht durchgeführt » n'a ouvert aucun formulaire de motif (.kf-lt-form)" };
    }

    // Le motif le plus neutre du catalogue, et une note qui dit d'où vient le geste.
    // AUDIT DU 08.10.2026 (lot 1) : le motif est une JosanWahl
    // (DurchfuehrungBoard.jsx l.569-572) : rang 0 = « — Grund wählen — »,
    // puis AUSFALL_GRUENDE dans l'ordre de durchfuehrung/logic.js l.48 ;
    // « sonstiges » est le sixième, donc le rang 6. Les libellés passent par
    // tt() : le rang est la seule clef sûre dans les six langues. Choix
    // d'abord, note ensuite, dans deux appels (la note est un StabilesFeld).
    const GRUND_RANG_SONSTIGES = 6;
    const wahl = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"durch-grund\"]", index: 0 }, GRUND_RANG_SONSTIGES, { marke: "durch-grund" });
    if (!wahl.ok) return { statut: "FAIL", lu: { kandidat, bord, wahl }, grund: `le motif obligatoire n'a pas pu être choisi : ${wahl.grund}` };
    await warten(400);
    const posiert = await page.evaluate(({ notiz }) => {
      const f = document.querySelector("[data-be-ziel=\"durch-grund\"]");
      if (!f) return { ok: false, grund: "le formulaire s'est refermé" };
      const ta = f.querySelector("textarea");
      if (ta) {
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, notiz);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        ta.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return { ok: true, notiz: ta ? ta.value : null };
    }, { notiz: `${MOTIF} — wird unmittelbar zurückgenommen` });
    posiert.grundWert = "sonstiges";
    posiert.grundText = wahl.text;
    posiert.grundArt = wahl.art;
    if (!posiert.ok) return { statut: "FAIL", lu: { kandidat, bord }, grund: `le motif obligatoire n'a pas pu être choisi : ${posiert.grund}` };
    await warten(600);

    const bordNach = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
      const b = f ? f.querySelector("button.bst-ok") : null;
      return b ? { knopf: t(b), aus: !!b.disabled } : { knopf: null };
    }, { i: kandidat.i });

    // On vide la boîte aux toasts AVANT d'enregistrer : ce qui sera lu après
    // appartient à ce constat — ou à une commande antérieure, et on le dit.
    await toastTexte(page);
    const cSpeichern = await page.evaluate(({ i }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const zeilen = [...document.querySelectorAll(".kf-item")]
        .filter((x) => /^👤/.test(t(x.querySelector(".kf-item-t"))));
      const f = zeilen[i] ? zeilen[i].querySelector(".kf-lt-form") : null;
      const b = f ? f.querySelector("button.bst-ok") : null;
      if (!b) return { ok: false, grund: "le bouton d'enregistrement du formulaire a disparu" };
      if (b.disabled) return { ok: false, grund: `« ${t(b)} » est encore désactivé après le choix du motif` };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, text: t(b) };
    }, { i: kandidat.i });
    if (!cSpeichern.ok) return { statut: "FAIL", lu: { kandidat, bord, bordNach, posiert }, grund: cSpeichern.grund };

    const q = await frageAntworten(page, { anker: "durch-nicht-durchgefuehrt/festhalten" });
    if (!q.ok) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { kandidat, bord, bordNach, posiert, frage: q.boite }, grund: `la boîte « ${q.boite && q.boite.titel} » : ${q.grund}` };
    }

    // LE FAIT (pastille rouge), puis le RETOUR de la commande : la remise en
    // place écrit sur la même file `state:durchfuehrung`, elle ne doit pas se
    // mettre derrière ce constat (voir `konstatAbwarten`).
    const relu = await konstatAbwarten(page, kandidat, "nicht_durchgefuehrt");

    // ---- LA REMISE EN PLACE, par la porte de l'application. Chaque pas
    //      attend la pastille ET le retour de sa commande ; le premier pas qui
    //      échoue arrête la chaîne et dit pourquoi.
    const wieder = { gewollt: ursprung };
    if (relu.ok) {
      const cz = await zeilenKlick(page, relu.zeile.i, "zurueck");
      wieder.zurueck = cz;
      if (!cz.ok) {
        wieder.ok = false;
        wieder.grund = `« ↩ Feststellung zurücknehmen » : ${cz.grund}`;
      } else {
        const qz = await frageAntworten(page, { text: MOTIF_ZURUECK, anker: "durch-nicht-durchgefuehrt/feststellung-zuruecknehmen" });
        wieder.frage = qz.boite;
        if (!qz.ok) {
          await frageAbbrechen(page);
          wieder.ok = false;
          wieder.grund = `la boîte « ${qz.boite && qz.boite.titel} » du retrait n'a pas été validée : ${qz.grund}`;
        } else {
          const offen = await konstatAbwarten(page, kandidat, "offen");
          wieder.offen = { ok: offen.ok, pastille_s: offen.pastille_s, toast: offen.toast, toast_s: offen.toast_s, gewartet_s: offen.gewartet_s, toasts: offen.toasts };
          if (!offen.ok) {
            wieder.ok = false;
            wieder.grund = `le retrait du constat — ${konstatGrund(offen, "Noch nicht bestätigt")}`;
          } else if (ursprung === "durchgefuehrt") {
            // « ✓ Durchgeführt » n'écrit rien sans motif dans un mois clos :
            // `wiederDurchgefuehrt` joue aussi ce formulaire-là.
            const zurueck = await wiederDurchgefuehrt(page, kandidat, MOTIF_ZURUECK);
            wieder.bestaetigt = zurueck;
            wieder.ok = zurueck.ok;
            if (!zurueck.ok) wieder.grund = `« ✓ Durchgeführt » — ${zurueck.grund || "raison non dite"}`;
          } else {
            wieder.ok = true;
          }
        }
      }
    }

    const lu = {
      woche: an.woche.spanne,
      zeile: { name: kandidat.name, kopf: kandidat.kopf, chip_vorher: kandidat.chip, stand_vorher: ursprung },
      bord_ohne_grund: { etikett: bord.etikett, knopf: bord.knopf, aus: bord.knopfAus, titel: bord.knopfTitel, auswahl_leer: bord.auswahl === "" || bord.auswahl === "— Grund wählen —" },
      gruende: bord.gruende,
      gewaehlt: posiert,
      bord_mit_grund: bordNach,
      frage: q.boite,
      nachher: relu.zeile ? { chip: relu.zeile.chip, klasse: relu.zeile.chipKlasse, stand: relu.zeile.stand, zusatz: relu.zeile.zusatz } : null,
      pastille_s: relu.pastille_s,
      toast: relu.toast,
      toast_s: relu.toast_s,
      gewartet_s: relu.gewartet_s,
      toasts: relu.toasts,
      wiederhergestellt: wieder,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_nicht_durchgefuehrt", lu);
    if (!relu.ok) {
      return {
        statut: "FAIL",
        lu,
        grund: `« ${kandidat.name} · ${kandidat.kopf} » : ${konstatGrund(relu, "✗ Nicht durchgeführt")}`
          + " · si l'écriture atterrit après ce verdict, la ligne restera « ✗ » dans le monde : à relire au tour suivant.",
      };
    }
    // La fonction est prouvée ; si la remise en place a échoué, la ligne de la
    // campagne n'est plus ce qu'elle était et cela se dit dans le verdict,
    // pas seulement au fond de `lu` (promesse de l'en-tête du lot).
    if (wieder.ok === false) {
      return {
        statut: "PASS",
        lu,
        grund: `⚠ la fonction est prouvée, mais « ${kandidat.name} · ${kandidat.kopf} » n'a PAS été remise à `
          + `« ${ursprung === "durchgefuehrt" ? "✓ Durchgeführt" : "Noch nicht bestätigt"} » (${wieder.grund || "raison non dite"}) : `
          + "elle attend le pupitre.",
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S33 — Durchführung : « ↩ Feststellung zurücknehmen »
  //
  //  Le motif est OBLIGATOIRE et la boite annonce ce qui tombe : « la décision
  //  de paie de cette Schicht tombe et devra être reprise » (l.249-260). La
  //  ligne doit se relire « Noch nicht bestätigt » — pastille `slate` — et son
  //  bouton « ↩ » doit avoir disparu, puisqu'il n'existe que pour un statut
  //  deja tranche (l.530).
  //
  //  UNE SEULE LIGNE EST JOUABLE : une ligne « Durchgeführt ». Sa remise en
  //  place est un simple « ✓ Durchgeführt », sans motif ni accusation.
  //
  //  POURQUOI « Nicht durchgeführt » EST REFUSE, ET PAS SEULEMENT DOCUMENTE.
  //  Retracter un constat negatif ne change pas qu'une pastille : le depot
  //  efface la penalite de fiabilite du Mitarbeiter (`nimmNoteZurueck`),
  //  retire la cloche `kritisch` « Sie wird nicht vergütet »
  //  (`ziehGlockeZurueck`) et le remet conducteur de sa Fahrgemeinschaft
  //  (`fahrerWiederDa`) — src/modules/durchfuehrung/repository.js:468-475. Or
  //  reposer ce constat exigerait de rechoisir un motif d'accusation, ce que
  //  la recette ne fait pas. Le constat de la campagne, son motif et son effet
  //  sur la paie disparaitraient du monde pour colorer une ligne. S'il n'y a
  //  aucune ligne « Durchgeführt », le verdict est BLOCKED et il nomme ce qui
  //  manque.
  // ==========================================================
  "einsatzleiter-durch-zuruecknehmen": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const zeilen = await durchZeilen(page);
    // SEULE une ligne « Durchgeführt » est jouable : voir l'en-tête. Le repli
    // sur « Nicht durchgeführt » n'existe pas — il détruirait un constat de la
    // campagne que la recette ne sait pas reposer.
    const kandidat = zeileWaehlen(zeilen, "durchgefuehrt");
    if (!kandidat) {
      const negativ = zeilen.filter((z) => z.stand === "nicht_durchgefuehrt");
      return {
        statut: "BLOCKED",
        lu: { zeilen: zeilen.map((z) => ({ n: z.name, k: z.kopf, s: z.stand, chip: z.chip })).slice(0, 24), kpi: await durchKpis(page) },
        grund: `aucune Schicht « ✓ Durchgeführt » dans la semaine du ${TAG} : la recette refuse de retracter une `
          + "« ✗ Nicht durchgeführt », dont le retour exigerait de rechoisir un motif d'accusation — et dont le retrait "
          + "efface au passage la pénalité de fiabilité, la cloche « Sie wird nicht vergütet » et le retrait de conduite "
          + `(src/modules/durchfuehrung/repository.js:468-475). Lignes lues : ${zeilen.length}, dont `
          + `${negativ.length} « Nicht durchgeführt »${negativ.length ? ` (${negativ.map((z) => z.name).slice(0, 6).join(" · ")})` : ""}. `
          + `Précondition à fabriquer par le pupitre : une Schicht constatée « Durchgeführt » dans la semaine du ${TAG}.`,
      };
    }
    const ursprung = kandidat.stand;

    // On vide la boîte aux toasts AVANT le clic : ce qui sera lu après lui
    // appartient à cette commande — ou à une antérieure, et on le dit.
    await toastTexte(page);
    const clic = await zeilenKlick(page, kandidat.i, "zurueck");
    if (!clic.ok) return { statut: "BLOCKED", lu: { kandidat }, grund: `« ↩ Feststellung zurücknehmen » : ${clic.grund}` };

    const q = await frageAntworten(page, { text: MOTIF, anker: "durch-zuruecknehmen/feststellung-zuruecknehmen" });
    if (!q.da) return { statut: "FAIL", lu: { kandidat, clic: clic.text }, grund: `le clic sur « ${clic.text} » n'a ouvert aucune boîte de motif : ${q.grund}` };
    if (!q.ok) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { kandidat, frage: q.boite }, grund: `la boîte « ${q.boite.titel} » : ${q.grund}` };
    }

    // LE FAIT (pastille slate) ET LE RETOUR DE LA COMMANDE. Au 2e tour, le
    // clic était bien posé et la boîte validée, mais l'écriture attendait dans
    // la file derrière les suites du constat précédent : à 45 s la ligne se
    // relisait encore verte, et elle a basculé APRÈS le verdict, sans remise
    // en place — restée ouverte dans le monde. On attend donc la pastille et
    // le toast qui clôt la commande, avant de remettre en place sur la même
    // file (voir `konstatAbwarten`).
    const relu = await konstatAbwarten(page, kandidat, "offen");

    // ---- LA REMISE EN PLACE. La ligne était « Durchgeführt » (c'est la seule
    //      que ce geste choisit) : elle le redevient par « ✓ Durchgeführt ».
    //      `wiederDurchgefuehrt` joue aussi le formulaire de correction du
    //      mois clos, ou ce bouton n'écrit rien tant qu'aucun motif n'est
    //      donné — sans quoi la ligne resterait ouverte et la promesse de
    //      cette en-tête serait fausse.
    const wieder = { gewollt: ursprung };
    if (relu.ok) Object.assign(wieder, await wiederDurchgefuehrt(page, kandidat, MOTIF_ZURUECK));
    else {
      wieder.ok = null;
      wieder.grund = "le retrait lui-même n'a pas été relu : la ligne n'a pas bougé, il n'y a rien à remettre en place — "
        + "mais si l'écriture atterrit après ce verdict, la ligne restera OUVERTE dans le monde : à relire au tour suivant.";
    }

    const lu = {
      woche: an.woche.spanne,
      zeile: { name: kandidat.name, kopf: kandidat.kopf, chip_vorher: kandidat.chip, stand_vorher: ursprung },
      klick: clic,
      frage: q.boite,
      nachher: relu.zeile ? { chip: relu.zeile.chip, klasse: relu.zeile.chipKlasse, stand: relu.zeile.stand, knoepfe: relu.zeile.knoepfe.map((b) => b.kl) } : null,
      zurueck_knopf_weg: relu.zeile ? !relu.zeile.knoepfe.some((b) => /linkbtn/.test(b.kl)) : null,
      pastille_s: relu.pastille_s,
      toast: relu.toast,
      toast_s: relu.toast_s,
      gewartet_s: relu.gewartet_s,
      toasts: relu.toasts,
      wiederhergestellt: wieder,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_zuruecknehmen", lu);
    if (!relu.ok) {
      return {
        statut: "FAIL",
        lu,
        grund: `« ${kandidat.name} · ${kandidat.kopf} » : ${konstatGrund(relu, "Noch nicht bestätigt")}`
          + ` — le clic sur « ${clic.text} » a été mesuré en ${clic.rect ? `${clic.rect.x},${clic.rect.y} (fenêtre ${clic.rect.fenster})` : "un point non relevé"} `
          + `et la boîte « ${q.boite.titel} » validée avec son motif.`,
      };
    }
    // La fonction est prouvée ; si la remise en place a échoué, la ligne de la
    // campagne reste OUVERTE et cela se dit dans le verdict, pas seulement au
    // fond de `lu`.
    if (wieder.ok === false) {
      return {
        statut: "PASS",
        lu,
        grund: `⚠ la fonction est prouvée, mais « ${kandidat.name} · ${kandidat.kopf} » n'a PAS pu être remise à `
          + `« ✓ Durchgeführt » (${wieder.grund || "raison non dite"}) : elle reste ouverte et attend le pupitre.`,
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S33 — Präsenz-Kontrolle : Plan ⇄ Realität
  //
  //  Trois ecritures, une decision :
  //   · 🟢 anwesend par personne (`anwesenSetzen`) — « anwesend » n'exige
  //     aucun motif, seul 🔴 en demande un (S05) ;
  //   · « Ist von / Ist bis » — champs NON controles, l'app n'ecrit qu'au
  //     BLUR (l.571-574) ; on pose les heures du PLAN, comme la campagne
  //     (REZEPTE §7.2 : les montants ne bougent pas) ;
  //   · « ✓ Situation bestätigen » — la carte passe « vom Einsatzleiter
  //     bestätigt », l'auteur et l'heure s'inscrivent dans l'en-tete, et
  //     « ↩ wieder öffnen » apparaît.
  //
  //  COMMENT CE GESTE SE MESURE, ET POURQUOI PAS AUTREMENT.
  //   · La carte jouee est une carte NON DECIDEE. « ↩ wieder öffnen » se rend
  //     des qu'une decision existe (`{e && …}`, l.624) et une carte deja
  //     « bestätigt » n'est pas `abgeschlossen` : elle garde sa colonne Aktion.
  //     Prendre une telle carte, c'est relire avant le clic la preuve qu'on
  //     cherche apres. On ne la prend pas ; s'il n'y en a pas d'autre, BLOCKED.
  //   · L'ecriture des heures NE SE LIT PAS dans les deux champs : ils sont
  //     `defaultValue`, donc non controles, et redisent la frappe de la sonde
  //     meme si `state:ist` n'a rien garde. Elle se lit sur le jeton `.pk-diff`,
  //     calcule sur `p.real` — vert quand Ist == Soll, « — » quand rien n'est
  //     garde (l.542,582-584). Et elle ne se juge que si la recette a VRAIMENT
  //     ecrit : des heures deja egales au plan ne prouvent rien de ce tour-ci.
  //
  //  CE QUE LA RECETTE NE CLIQUE PAS : « 🔒 Kontrolle abschließen ». La boite
  //  le dit elle-meme — les Ist-Zeiten et les presences « werden gesperrt und
  //  gehen so in den Lohn ». Verrouiller la paie d'une semaine deja close par
  //  la campagne pour colorer une ligne serait payer trop cher un vert. La
  //  porte est la MEME (`entscheiden`), et elle est exercee par
  //  « ✓ Situation bestätigen ».
  // ==========================================================
  "einsatzleiter-praesenz-kontrolle": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    let karten = await praesenzKarten(page);
    o.mesure("be_el3_praesenz_vorher", karten.map((k) => ({ b: k.baustelle, t: k.tag, st: k.status, offen: k.offen, n: k.zeilen.length })).slice(0, 20));
    if (!karten.length) {
      return {
        statut: "BLOCKED",
        lu: { seite: (await texte(page)).slice(0, 400) },
        grund: `la section « PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT » ne rend aucune carte pour la semaine du ${TAG} `
          + "(« Keine zählenden Schichten in dieser Woche. ») : `praesenzVergleich` ne voit que les postes NOMMÉS.",
      };
    }
    // LA CARTE DOIT ETRE **NON DECIDEE**. « ↩ wieder öffnen » (un `linkbtn`) se
    // rend sous `{e && …}` (PraesenzKontrolle.jsx:624), c'est-a-dire des qu'une
    // decision existe — et une carte deja « vom Einsatzleiter bestätigt » n'est
    // PAS `abgeschlossen` : elle garde sa colonne Aktion, donc `offen` est vrai
    // ET elle porte deja le lien qui sert de preuve. Sur le staging ou la
    // campagne a confirme des cartes, la boucle de relecture casserait au
    // premier tour sur un fait vrai AVANT le clic.
    const entschieden = (k) => k.aktionen.some((a) => /linkbtn/.test(a.kl));
    const karte = karten.find((k) => k.offen && !entschieden(k) && k.zeilen.length && k.zeilen.some((z) => z.felder >= 2));
    if (!karte) {
      const schon = karten.filter((k) => k.offen && entschieden(k));
      return {
        statut: "BLOCKED",
        lu: { karten: karten.map((k) => ({ b: k.baustelle, t: k.tag, st: k.status, offen: k.offen, entschieden: entschieden(k), aktionen: k.aktionen.map((a) => a.txt) })).slice(0, 20) },
        grund: schon.length
          ? `les ${schon.length} carte(s) encore ouvertes de la Präsenz-Kontrolle portent DÉJÀ leur décision `
            + `(${schon.map((k) => `${k.baustelle} · ${k.tag} — ${k.status}`).slice(0, 6).join(" · ")}) : elles rendent déjà `
            + "« ↩ wieder öffnen » (PraesenzKontrolle.jsx:624), donc la preuve que ce geste cherche existe avant le clic. "
            + "Les rejouer ne mesurerait rien, et les rouvrir d'abord défairait une décision de contrôle de la campagne. "
            + `Précondition à fabriquer par le pupitre : une Schicht nommée non encore contrôlée dans la semaine du ${TAG}.`
          : "toutes les cartes de la Präsenz-Kontrolle de cette semaine sont closes (aucune colonne « Aktion », aucun champ Ist : "
            + "`gesteSpalte = darf && !zu && setAnwesen`, PraesenzKontrolle.jsx:378). Un contrôle clos se rouvre par « ↩ wieder öffnen », "
            + "ce que la recette ne fait pas d'elle-même : rouvrir un contrôle clos défait un verrouillage de paie.",
      };
    }
    const zeile = karte.zeilen.find((z) => z.felder >= 2) || karte.zeilen[0];
    const schritte = { karte: { baustelle: karte.baustelle, tag: karte.tag, status: karte.status }, person: zeile.name };

    // ---- 1) Les Ist-Zeiten : celles du PLAN, sans écart.
    const soll = String(zeile.soll || "").replace(/[–—]/g, "-").split("-").map((x) => x.trim());
    const sollVon = soll[0] && /^\d{1,2}:\d{2}$/.test(soll[0]) ? soll[0] : null;
    const sollBis = soll[1] && /^\d{1,2}:\d{2}$/.test(soll[1]) ? soll[1] : null;
    schritte.soll = { von: sollVon, bis: sollBis, roh: zeile.soll };
    schritte.differenz_vorher = { text: zeile.differenz, klasse: zeile.differenzKlasse, leer: zeile.differenzLeer };
    let istGeschrieben = false;
    if (sollVon && norm(zeile.ist.von) !== norm(sollVon)) {
      schritte.ist_von = await istSetzen(page, karte.ci, zeile.ri, 0, sollVon);
      istGeschrieben = istGeschrieben || schritte.ist_von === true;
      await warten(1900);
    }
    if (sollBis && norm(zeile.ist.bis) !== norm(sollBis)) {
      schritte.ist_bis = await istSetzen(page, karte.ci, zeile.ri, 1, sollBis);
      istGeschrieben = istGeschrieben || schritte.ist_bis === true;
      await warten(1900);
    }
    schritte.ist_geschrieben = istGeschrieben;

    // ---- 2) La présence : 🟢 anwesend (aucun motif exigé, S05).
    const schonDa = (zeile.anw[0] || {}).an === true;
    if (!schonDa) {
      const c = await page.evaluate(({ ci, ri }) => {
        const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
        const c2 = [...document.querySelectorAll(".pkx .pkx-card")][ci];
        const r = c2 ? [...c2.querySelectorAll(".pkx-row")][ri] : null;
        const b = r ? r.querySelector(".anw-btns button") : null;
        if (!b) return { ok: false, grund: "la ligne n'offre aucun bouton de présence (colonne « Aktion » absente)" };
        b.scrollIntoView({ block: "center", behavior: "instant" });
        b.click();
        return { ok: true, text: t(b) };
      }, { ci: karte.ci, ri: zeile.ri });
      schritte.anwesend = c;
      await warten(2200);
      // 🟢 ne pose aucune question sur un mois ouvert ; sur un mois clos,
      // `korrekturFreigabe` en pose une (motif obligatoire) : on y répond.
      const boite = await frageLesen(page);
      if (boite) {
        const q = await frageAntworten(page, { text: MOTIF, anker: "praesenz-kontrolle/anwesend-korrektur" });
        schritte.anwesend_frage = { boite, ok: q.ok, grund: q.grund || "" };
        await warten(1500);
      }
    } else {
      schritte.anwesend = { schon: true, text: (zeile.anw[0] || {}).txt };
    }

    // ---- 3) « ✓ Situation bestätigen ».
    const cBest = await page.evaluate(({ ci }) => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const c2 = [...document.querySelectorAll(".pkx .pkx-card")][ci];
      if (!c2) return { ok: false, grund: "la carte a disparu de l'écran" };
      const btns = [...c2.querySelectorAll(".pkx-actions button.btn-ghost.sm")];
      if (!btns.length) return { ok: false, grund: "aucune action « ✓ Situation bestätigen » sur cette carte" };
      const b = btns[0];
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const r = b.getBoundingClientRect();
      const cx = Math.round(r.left + r.width / 2);
      const cy = Math.round(r.top + r.height / 2);
      if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight)
        return { ok: false, grund: `« ${t(b)} » tombe hors de la fenêtre même après défilement (${cx},${cy} pour ${window.innerWidth}×${window.innerHeight})` };
      const dessus = document.elementFromPoint(cx, cy);
      if (!(dessus === b || b.contains(dessus) || (dessus && dessus.contains(b))))
        return { ok: false, grund: `« ${t(b)} » est recouvert en ${cx},${cy}` };
      b.click();
      return { ok: true, text: t(b), alle: btns.map(t) };
    }, { ci: karte.ci });
    schritte.bestaetigen = cBest;
    if (!cBest.ok) {
      return { statut: "BLOCKED", lu: { schritte, karte }, grund: `« ✓ Situation bestätigen » : ${cBest.grund}` };
    }
    await warten(1200);
    const boite2 = await frageLesen(page);
    if (boite2) {
      const q = await frageAntworten(page, { text: MOTIF, anker: "praesenz-kontrolle/situation-bestaetigen" });
      schritte.bestaetigen_frage = { boite: boite2, ok: q.ok, grund: q.grund || "" };
    }

    // ---- L'EFFET : la carte porte-t-elle sa décision ?
    let nach = null;
    const depart = Date.now();
    for (let k = 0; k < 50; k++) {
      await warten(900);
      karten = await praesenzKarten(page);
      nach = karten.find((k2) => k2.baustelle === karte.baustelle && k2.tag === karte.tag) || null;
      // « ↩ wieder öffnen » (un `linkbtn`) n'existe QUE lorsqu'une décision a
      // été écrite (`{e && …}`, PraesenzKontrolle.jsx:624) : c'est la preuve
      // la plus sûre, et elle ne dépend d'aucun mot traduit.
      if (nach && nach.aktionen.some((a) => /linkbtn/.test(a.kl))) break;
    }
    const toasts = await toastTexte(page);
    const zeileNach = nach ? (nach.zeilen.find((z) => z.name === zeile.name) || null) : null;

    const lu = {
      woche: an.woche.spanne,
      karte: { baustelle: karte.baustelle, tag: karte.tag },
      schritte,
      vorher: { status: karte.status, klasse: karte.statusKlasse, zeile: { name: zeile.name, soll: zeile.soll, ist: zeile.ist, status: zeile.status } },
      nachher: nach
        ? {
          status: nach.status,
          klasse: nach.statusKlasse,
          kopf: nach.kopf.slice(0, 220),
          bilanz: nach.bilanz,
          aktionen: nach.aktionen.map((a) => a.txt),
          wieder_oeffnen_da: nach.aktionen.some((a) => /linkbtn/.test(a.kl)),
          zeile: zeileNach ? {
            name: zeileNach.name, soll: zeileNach.soll,
            // TRACE, pas verdict : ces deux champs ne sont pas contrôlés.
            felder_im_dom: zeileNach.ist,
            differenz: zeileNach.differenz, differenzKlasse: zeileNach.differenzKlasse, differenzLeer: zeileNach.differenzLeer,
            status: zeileNach.status, anw: zeileNach.anw,
          } : null,
        }
        : null,
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      hinweis: "« 🔒 Kontrolle abschließen » n'est PAS joué : il verrouille les Ist-Zeiten et les présences vers le Lohn "
        + "(PraesenzKontrolle.jsx:212-218). La même porte (`entscheiden` → kontrolleRepository.setzen) est exercée par « ✓ Situation bestätigen ».",
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_praesenz_nachher", lu);
    if (!nach) return { statut: "FAIL", lu, grund: `la carte « ${karte.baustelle} · ${karte.tag} » n'est plus relisible après la décision` };
    if (!nach.aktionen.some((a) => /linkbtn/.test(a.kl))) {
      return {
        statut: "FAIL",
        lu,
        grund: `la carte « ${karte.baustelle} · ${karte.tag} » se relit « ${nach.status} » sans « ↩ wieder öffnen » `
          + `${lu.dauer_s} s après « ${cBest.text} » : aucune décision de contrôle n'a été écrite`
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    // ---- L'ECRITURE DES HEURES : elle se juge sur le JETON DE DIFFERENCE,
    //      jamais sur les deux champs. `.pk-diff` rend `istAbweichung({plan,
    //      ist: p.real})` — donc la donnée GARDÉE — et il vaut `wchip green`
    //      quand Ist == Soll, `amber` sinon, et « — » (`.pk-leer`) tant que les
    //      quatre heures n'existent pas (PraesenzKontrolle.jsx:542,582-584 ;
    //      differenz.js:65-71). Les champs, eux, sont `defaultValue` : ils
    //      redisent ce que la sonde y a tapé, écriture ou pas.
    //      Le jugement n'a lieu QUE si la recette a vraiment écrit : un jeton
    //      déjà vert avant le geste ne prouverait rien de ce geste-ci.
    if (istGeschrieben && sollVon && sollBis) {
      const gruen = zeileNach && /(^|\s)green(\s|$)/.test(zeileNach.differenzKlasse);
      lu.ist_urteil = {
        gemessen: true,
        vorher: schritte.differenz_vorher,
        nachher: zeileNach ? { text: zeileNach.differenz, klasse: zeileNach.differenzKlasse, leer: zeileNach.differenzLeer } : null,
      };
      if (!gruen) {
        return {
          statut: "FAIL",
          lu,
          grund: `la recette a posé Ist = Soll (« ${sollVon}–${sollBis} ») pour « ${zeile.name} », mais le jeton de `
            + `différence se relit « ${zeileNach ? (zeileNach.differenz || "—") : "ligne absente"} »`
            + `${zeileNach && zeileNach.differenzKlasse ? ` (classe ${zeileNach.differenzKlasse})` : ""} au lieu d'un jeton `
            + "vert : `state:ist` n'a pas gardé les heures. Le jeton est calculé sur `p.real`, la donnée écrite — "
            + "les deux champs, eux, sont non contrôlés et redisent la frappe (PraesenzKontrolle.jsx:569-574)"
            + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
        };
      }
    } else {
      lu.ist_urteil = {
        gemessen: false,
        grund: istGeschrieben
          ? `le Soll de « ${zeile.name} » ne donne pas deux heures lisibles (« ${zeile.soll} ») : sans plan complet, `
            + "`istAbweichung` rend `null` et aucun jeton ne peut trancher l'écriture."
          : `les Ist-Zeiten de « ${zeile.name} » étaient déjà celles du plan : la recette n'a rien écrit, donc elle ne `
            + "prouve rien de `state:ist` ce tour-ci. Le verdict porte sur la décision de contrôle seule.",
        vorher: schritte.differenz_vorher,
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S33 — Klärungen des LN-Managements : répondre
  //
  //  La section ne se rend que sous `darf && offeneFragen.length > 0`
  //  (DurchfuehrungBoard l.383) : une question du profil `lnb` au statut
  //  « offen » doit exister. Aucun ecran de l'Einsatzleitung ne peut la
  //  POSER — c'est le LN-Management qui la pose depuis son propre ecran.
  //  Sans question ouverte, le verdict est BLOCKED et il nomme la porte.
  //
  //  24.09.2026 (tour 6c) — LA PRECONDITION A SON SEMOIR, ET LA REPONSE SA
  //  CIBLE. Le semoir SAAT « lnb:klaerung-el » (be/lnb-2.mjs) pose, sous le
  //  compte lnb et AVANT ce profil, une Klärung « offen » sur le moyeu BE-EL2
  //  quand cette ancre n est pas PASS (lnb-klaerung-fragen, qui la posait
  //  aussi, se joue APRES l einsatzleiter et ne se rejoue plus une fois PASS).
  //  On ne repond qu a une Klärung du LOT lnb (marque « VT2609-BE-LNB ») sur
  //  un Kasten BE-EL2 : la reponse ne se reprend pas depuis cet ecran, et une
  //  Klärung de la campagne n est jamais touchee. La reponse EST le retour du
  //  semoir : le fil quitte les « offen ».
  // ==========================================================
  "einsatzleiter-durch-klaerung-ln": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const vorher = await klaerungPanels(page, "❓");
    o.mesure("be_el3_klaerung_ln_vorher", vorher);
    if (!vorher.da || !vorher.panels.length) {
      return {
        statut: "BLOCKED",
        lu: { ...vorher, woche: an.woche.spanne },
        grund: `aucune section « KLÄRUNGEN DES LN-MANAGEMENTS » sur l'écran Durchführung de la semaine du ${TAG} : `
          + "elle ne se rend que sous `darf && offeneFragen.length > 0` (src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:383), "
          + "c'est-à-dire quand le LN-Management a posé au moins une Klärung au statut « offen » (klaerungRepository, src/modules/ln/klaerung.js). "
          + "L'Einsatzleitung n'a aucune porte pour la poser elle-même. Précondition : le semoir SAAT « lnb:klaerung-el » (be/lnb-2.mjs), "
          + "joué par be-treiben avant ce profil, qui pose une Klärung « offen » sur le moyeu BE-EL2 (voir SAAT-BE-lnb.jsonl). "
          + `Sections lues à l'écran : ${(vorher.abschnitte || []).join(" · ")}`,
      };
    }

    const LNB_MARKE = "VT2609-BE-LNB";
    const pi = vorher.panels.findIndex((x) => `${x.frage || ""} ${x.text || ""}`.includes(LNB_MARKE)
      && `${x.kopf || ""} ${x.frage || ""}`.includes("BE-EL2"));
    if (pi < 0) {
      return {
        statut: "BLOCKED",
        lu: { woche: an.woche.spanne, panels: vorher.panels.map((x) => ({ kopf: x.kopf, frage: x.frage })) },
        grund: `la section « KLÄRUNGEN DES LN-MANAGEMENTS » porte ${vorher.panels.length} Klärung(s), mais AUCUNE du lot lnb `
          + `(marque « ${LNB_MARKE} ») sur un Kasten BE-EL2 : ce sont des Klärungen de la campagne, et y répondre écrirait une `
          + "réponse de l'Einsatzleitung que ce profil ne peut pas reprendre. Précondition : le semoir SAAT « lnb:klaerung-el » (be/lnb-2.mjs)",
      };
    }
    const p = vorher.panels[pi];
    const identitaet = panelIdentitaet(p);
    const gleicheVorher = gleicheZaehlen(vorher, identitaet);
    const oeffnen = await klaerungAntworten(page, "❓", pi, null, "oeffnen");
    if (!oeffnen.ok) return { statut: "BLOCKED", lu: { panel: p }, grund: `« 💬 Antworten » : ${oeffnen.grund}` };
    await warten(900);
    const antwort = `${MOTIF} — die Nacht war durchgehend besetzt; die Ist-Zeiten stehen in der Präsenz-Kontrolle.`;
    const schreiben = await klaerungAntworten(page, "❓", pi, antwort, "schreiben");
    if (!schreiben.ok) return { statut: "FAIL", lu: { panel: p, oeffnen }, grund: schreiben.grund };
    await warten(400);
    // La boîte aux toasts se vide AVANT l'envoi : un toast d'une commande
    // antérieure (« ✓ Noch nicht bestätigt » au 2e tour) ne parle pas de celle-ci.
    await toastTexte(page);
    const senden = await klaerungSenden(page, "❓", pi);
    if (!senden.ok) return { statut: "FAIL", lu: { panel: p, oeffnen, schreiben }, grund: senden.grund };

    // L'EFFET, PAR CONCEPTION. `antworten` passe la Klärung à « beantwortet »
    // (src/modules/ln/klaerung.js:99-100) — elle n'est PAS close : c'est le
    // LN-Management qui la clôt par `abschliessen` (l.117-131). Mais cette
    // section ne garde que les « offen » (DurchfuehrungBoard.jsx:73) : le
    // panneau QUITTE l'écran de l'Einsatzleitung, qui ne montre ni le statut
    // « beantwortet » ni le fil de la réponse — ils se relisent sur l'écran
    // du LN-Management (vue `ln`, que ce compte n'a pas ; c'est le lot lnb qui
    // les relit). Ce qui se relit ICI, et qui tranche : la section a perdu
    // EXACTEMENT UN panneau de cette identité, et un seul au total. Le toast
    // de la fiche (« Beantwortet — das LN-Management ist benachrichtigt ») ne
    // vient qu'au retour de la commande, qui attend `logEreignis` et `melde`
    // (klaerung.js:102-111) — deux gestes plus tard au 2e tour : on le note
    // s'il arrive, on n'en fait pas un verdict.
    let nach = vorher;
    const toasts = [];
    let toastBeantwortet = null;
    const depart = Date.now();
    for (let k = 0; k < 100; k++) {
      await warten(900);
      nach = await klaerungPanels(page, "❓");
      for (const x of await toastsHolen(page).catch(() => [])) {
        const txt = norm(x.text);
        if (!txt) continue;
        toasts.push(txt);
        if (!toastBeantwortet && /Beantwortet|benachrichtigt/i.test(txt)) toastBeantwortet = txt;
      }
      if (gleicheZaehlen(nach, identitaet) === gleicheVorher - 1) break;
    }
    const gleicheNachher = gleicheZaehlen(nach, identitaet);
    const gesamtNachher = nach.da ? nach.panels.length : 0;
    const weg = gleicheNachher === gleicheVorher - 1 && gesamtNachher === vorher.panels.length - 1;
    const lu = {
      woche: an.woche.spanne,
      abschnitt_vorher: vorher.titel,
      panel: { kopf: p.kopf, frage: p.frage, text: p.text },
      gleiche_vorher: gleicheVorher,
      gleiche_nachher: gleicheNachher,
      antwort,
      abschnitt_nachher: nach.da ? nach.titel : null,
      offen_vorher: vorher.panels.length,
      offen_nachher: gesamtNachher,
      toast_beantwortet: toastBeantwortet,
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      hinweis: "la Klärung passe « beantwortet » (ln/klaerung.js:99-100), pas « abgeschlossen » ; son statut et la réponse "
        + "se relisent chez le LN-Management, cet écran ne rend que les « offen » (DurchfuehrungBoard.jsx:73).",
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_klaerung_ln_nachher", lu);
    if (!weg) {
      return {
        statut: "FAIL",
        lu,
        grund: `la section « KLÄRUNGEN DES LN-MANAGEMENTS » comptait ${gleicheVorher} panneau(x) de l'identité « ${p.kopf} — ${(p.frage || "").slice(0, 140)} » `
          + `et en compte ${gleicheNachher} (${vorher.panels.length} → ${gesamtNachher} au total) ${lu.dauer_s} s après l'envoi de la réponse : `
          + (gesamtNachher === vorher.panels.length
            ? "aucune Klärung n'a quitté les « offen » — `antworten` n'a pas écrit « beantwortet » (src/modules/ln/klaerung.js:99-101) ou le board n'a pas été invalidé (l.112)"
            : "ce n'est pas le panneau répondu qui a quitté la section")
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    // LE RETRAIT N EST PAS A CE PROFIL, ET ON LE DIT. Une reponse envoyee ne
    // se reprend pas depuis la Durchführung ; le cas « BE-LOHN-S68 » est un
    // objet du lot lohn-1, qui le referme lui-meme (« geklärt », puis « für
    // Lohn freigeben » ou « ✕ Fall verwerfen », lohn-2 `fallAufraeumen`).
    // Tant qu il reste ouvert il retient la Freigabe et la cloture d octobre
    // (klaerung.js#offeneFaelleImMonat) : c est ecrit ici pour le pupitre.
    // 24.09 : ce retour decrivait le cas Lohn « BE-LOHN-S68 » (copie venue de
    // einsatzleiter-durch-klaerung-lohn) avec une constante de l autre fonction :
    // ReferenceError au tour 5, le PASS de cette ancre devenait un FAIL.
    lu.rueckweg = "la Klärung du LN-Management se referme par son poseur, le lot lnb (lnb-klaerung-reponse-cloture), pas par l Einsatzleitung";
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S34 — Klärungen des Lohnbüros : répondre (Bloc 13)
  //
  //  Meme forme, autre section : `.sec-n` vaut « ⚖ » et les cas doivent être
  //  au statut « Frage gesendet » (DurchfuehrungBoard l.78 et 412). La porte
  //  refuse tout autre statut (« Keine offene Frage zu diesem Fall »,
  //  lohn/klaerung.js l.531). C'est ICI, et seulement ici, que
  //  l'Einsatzleitung peut répondre : l'onglet « Klärung » du module Lohn lui
  //  est fermé.
  //
  //  LA PRÄSENZ-KONTROLLE PORTE LE MEME « ⚖ » dans son en-tête ; elle ne
  //  porte aucun `.ln-panel`, et c'est ce test qui sépare les deux.
  //
  //  LA PRECONDITION PEUT VENIR D'UN AUTRE LOT, SANS TOUCHER LA CAMPAGNE.
  //  `lohn-klaerung-fragen` (proben/be/lohn-1.mjs, S69) ouvre SON PROPRE cas
  //  (`fallSichern`, marque du lancement) et lui envoie la question : le cas
  //  passe « Frage gesendet », et `lohnFragen` (Board l.78) ne filtre ni par
  //  semaine ni par mois — la section paraitrait ici. Ce lot ne le fabrique
  //  pas lui-meme (l'onglet lui est ferme, et une precondition se pose par
  //  la recette du profil qui en a la porte) ; il rend BLOCKED en le nommant,
  //  et le verdict changera de lui-meme quand le lot lohn aura joue avant.
  // ==========================================================
  "einsatzleiter-durch-klaerung-lohn": async (page, o) => {
    await frageAbbrechen(page);
    const an = await zumDurchBrett(page, o);
    if (!an.ok) return { statut: "BLOCKED", lu: null, grund: an.grund };

    const vorher = await klaerungPanels(page, "⚖");
    o.mesure("be_el3_klaerung_lohn_vorher", vorher);
    if (!vorher.da || !vorher.panels.length) {
      return {
        statut: "BLOCKED",
        lu: { ...vorher, woche: an.woche.spanne },
        grund: `aucune section « KLÄRUNGEN DES LOHNBÜROS » sur l'écran Durchführung de la semaine du ${TAG} : `
          + "elle ne se rend que sous `darf && lohnFragen.length > 0`, et `lohnFragen` ne garde que les cas au statut "
          + "« Frage gesendet » (DurchfuehrungBoard.jsx:78 et 412). L'Einsatzleitung n'a aucune porte pour ouvrir un tel cas : "
          + "il est posé depuis le module Lohn, onglet « Klärung », par le Lohnbüro (src/modules/lohn/klaerung.js), et cet onglet "
          + "lui est fermé (nurSuivi, LohnBereich.jsx:1471). Précondition à fabriquer par le pupitre : un cas Lohn-Klärung envoyé "
          + `sous le profil « lohn » vers l'Einsatzleitung. Sections lues à l'écran : ${(vorher.abschnitte || []).join(" · ")}`,
      };
    }

    // 24.09.2026 — ON NE REPOND QU AU CAS DU LOT LOHN. La recette prenait le
    // PREMIER panneau de la section : un cas de la campagne au statut
    // « Frage gesendet » aurait recu une reponse ecrite par la sonde, et
    // l Einsatzleitung n a aucune porte pour la reprendre. Le cas du lot
    // lohn-1 porte une marque STABLE dans sa question (« BE-LOHN-S68 »,
    // `lohn-klaerung-fragen`) : c est elle, et elle seule, qui designe la
    // cible — relue dans l identite du panneau (question entiere + texte).
    const LOHN_MARKE = "BE-LOHN-S68";
    const pi = vorher.panels.findIndex((x) => `${x.frage || ""} ${x.text || ""}`.includes(LOHN_MARKE));
    if (pi < 0) {
      return {
        statut: "BLOCKED",
        lu: { woche: an.woche.spanne, panels: vorher.panels.map((x) => ({ kopf: x.kopf, frage: x.frage })) },
        grund: `la section « KLÄRUNGEN DES LOHNBÜROS » porte ${vorher.panels.length} cas, mais AUCUN ne porte la marque « ${LOHN_MARKE} » `
          + "du lot lohn-1 (`lohn-klaerung-fragen`, cas stable de `fallSichern`) : ce sont des cas de la campagne, et y repondre "
          + "ecrirait une reponse de l Einsatzleitung que ce profil ne peut pas reprendre. Precondition : le lot lohn joue "
          + "« lohn-klaerung-fragen » (cas « BE-LOHN-S68 » au statut « Frage gesendet »), au tour precedent puisque lohn passe apres einsatzleiter.",
      };
    }
    const p = vorher.panels[pi];
    const identitaet = panelIdentitaet(p);
    const gleicheVorher = gleicheZaehlen(vorher, identitaet);
    const oeffnen = await klaerungAntworten(page, "⚖", pi, null, "oeffnen");
    if (!oeffnen.ok) return { statut: "BLOCKED", lu: { panel: p }, grund: `« 💬 Antworten » : ${oeffnen.grund}` };
    // L editeur s attend par element (le textarea du panneau), 240 s au plus.
    const editeurDa = await (async () => {
      const t0 = Date.now();
      for (;;) {
        const s = await klaerungPanels(page, "⚖");
        const q = s.da ? s.panels.find((x) => panelIdentitaet(x) === identitaet && x.editor) : null;
        if (q) return true;
        if (Date.now() - t0 > 240000) return false;
        await warten(500);
      }
    })();
    if (!editeurDa) return { statut: "FAIL", lu: { panel: p, oeffnen }, grund: "« 💬 Antworten » a ete clique et l editeur de reponse (textarea) ne parait pas en 240 s" };
    const antwort = `${MOTIF} · ${LOHN_MARKE} — die Schicht wurde geleistet, die Feststellung ist in der Durchführung nachgetragen.`;
    const schreiben = await klaerungAntworten(page, "⚖", pi, antwort, "schreiben");
    if (!schreiben.ok) return { statut: "FAIL", lu: { panel: p, oeffnen }, grund: schreiben.grund };
    await warten(400);
    await toastTexte(page);
    const senden = await klaerungSenden(page, "⚖", pi);
    if (!senden.ok) return { statut: "FAIL", lu: { panel: p, oeffnen, schreiben }, grund: senden.grund };

    // L'EFFET : le cas passe « Antwort erhalten » (lohn/klaerung.js l.533) et
    // quitte `lohnFragen`, qui ne garde que « Frage gesendet ». Meme mesure que
    // pour le LN-Management : la section perd EXACTEMENT UN panneau de cette
    // identite (deux cas de la sonde lohn peuvent se ressembler a la lettre).
    let nach = vorher;
    const toasts = [];
    const depart = Date.now();
    // Attente par element, 240 s au plus (regle du bloc BE, 24.09).
    while (Date.now() - depart < 240000) {
      await warten(900);
      nach = await klaerungPanels(page, "⚖");
      for (const x of await toastsHolen(page).catch(() => [])) { const txt = norm(x.text); if (txt) toasts.push(txt); }
      if (gleicheZaehlen(nach, identitaet) === gleicheVorher - 1) break;
    }
    const gleicheNachher = gleicheZaehlen(nach, identitaet);
    const gesamtNachher = nach.da ? nach.panels.length : 0;
    const weg = gleicheNachher === gleicheVorher - 1 && gesamtNachher === vorher.panels.length - 1;
    const lu = {
      woche: an.woche.spanne,
      abschnitt_vorher: vorher.titel,
      panel: { kopf: p.kopf, frage: p.frage, text: p.text },
      gleiche_vorher: gleicheVorher,
      gleiche_nachher: gleicheNachher,
      antwort,
      abschnitt_nachher: nach.da ? nach.titel : null,
      offen_vorher: vorher.panels.length,
      offen_nachher: gesamtNachher,
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_klaerung_lohn_nachher", lu);
    if (!weg) {
      return {
        statut: "FAIL",
        lu,
        grund: `la section « KLÄRUNGEN DES LOHNBÜROS » comptait ${gleicheVorher} cas de l'identité « ${p.kopf} — ${(p.frage || "").slice(0, 140)} » `
          + `et en compte ${gleicheNachher} (${vorher.panels.length} → ${gesamtNachher} au total) ${lu.dauer_s} s après l'envoi : `
          + "le cas n'est pas passé « Antwort erhalten » (src/modules/lohn/klaerung.js:533)"
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S34 — Anträge : décider une Krankmeldung
  //
  //  C'est la SEULE exception d'Anträge que l'Einsatzleitung tranche
  //  (`darfEntscheiden`, App.jsx l.8085-8087) : il faut remplacer quelqu'un le
  //  matin meme. Une piece jointe (AU) doit d'abord etre OUVERTE avant que
  //  « Bestätigen » / « Ablehnen » soient cliquables (l.8496).
  //
  //  SI AUCUNE Krankmeldung N'EST EN ATTENTE, la recette en remet une dans la
  //  file par la porte prevue pour cela — « → offen » d'une Krankmeldung deja
  //  tranchee (l.8547) — puis la tranche a nouveau par « Bestätigen ».
  //
  //  ET ELLE NE REMET EN FILE QU'UNE KRANKMELDUNG **GENEHMIGT**. « → offen »
  //  existe aussi sous une demande ABGELEHNT et sous une demande STORNIERT :
  //  la rouvrir puis cliquer « Bestätigen » ferait ressortir GENEHMIGT un refus
  //  que la campagne avait posé — l'homme serait marque absent dans le plan,
  //  recevrait « ✅ Krankmeldung (AU) — bestätigt » dans sa langue, et
  //  `krankImUrlaubWirkung` avertirait Verwaltung et Lohn. La distinction
  //  n'existe pas dans le MOT de la pastille (il est traduit) ni dans le nombre
  //  de liens : elle vit dans la CLASSE, `stpill g` contre `stpill r`
  //  (App.jsx:8511). Sans Krankmeldung genehmigt, le verdict est BLOCKED.
  //
  //  CE QUE CE VA-ET-VIENT LAISSE QUAND MEME. Le STATUT revient exactement ou
  //  il etait (genehmigt → eingereicht → genehmigt), mais `setStatus` envoie
  //  une App-Mitteilung a chaque passage : l'homme recoit une SECONDE
  //  confirmation pour une demande qui n'avait pas bouge. C'est le prix,
  //  il est dit ici, il n'est pas cache.
  //
  //  ELLE NE JOUE PAS « Ablehnen » : ce refus part au Mitarbeiter dans sa
  //  langue avec son motif (n°214), et un refus fabrique pour une mesure
  //  laisserait un message faux dans la boite d'un homme.
  // ==========================================================
  "einsatzleiter-antr-krank-decider": async (page, o) => {
    await frageAbbrechen(page);
    const nav = await zurAnsicht(page, o, "Anträge", "antr");
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    await o.attendre(1500);

    let zeilen = await antragZeilen(page);
    o.mesure("be_el3_antraege_vorher", zeilen.map((z) => ({ g: z.gruppe, ic: z.ic, t: z.titel, e: z.entscheidbar })).slice(0, 30));
    const kranke = zeilen.filter((z) => z.ic === "🤒");
    if (!kranke.length) {
      return {
        statut: "BLOCKED",
        lu: {
          gruppen: [...new Set(zeilen.map((z) => z.gruppe))],
          zeilen: zeilen.map((z) => ({ g: z.gruppe, ic: z.ic, t: z.titel })).slice(0, 30),
          seite: (await texte(page)).slice(0, 300),
        },
        grund: "aucune Krankmeldung (pictogramme « 🤒 », ANTRAG_META.krank) sur l'écran Anträge : ni en attente, ni déjà tranchée. "
          + "Précondition à fabriquer par le pupitre : une Krankmeldung déposée par un Mitarbeiter (rz-ma-antrag, art « krank »).",
      };
    }

    const schritte = {};
    let ziel = kranke.find((z) => z.entscheidbar) || null;

    // La file est vide : on y remet une Krankmeldung déjà GENEHMIGT par
    // « → offen ». Une demande abgelehnt ou storniert porte le même lien et la
    // même absence de pastille verte — on ne la touche pas (voir l'en-tête).
    const istGenehmigt = (z) => /(^|\s)g(\s|$)/.test(z.pillKlasse);
    if (!ziel) {
      const wieder = kranke.find((z) => z.links.length > 0 && istGenehmigt(z));
      if (!wieder) {
        const getroffen = kranke.filter((z) => z.links.length > 0);
        return {
          statut: "BLOCKED",
          lu: { kranke: kranke.map((z) => ({ g: z.gruppe, t: z.titel, m: z.meta, pill: z.pill, kl: z.pillKlasse, links: z.links })) },
          grund: "aucune Krankmeldung en attente de décision, et aucune Krankmeldung **genehmigt** (pastille `stpill g`, "
            + "App.jsx:8511) ne peut être remise dans la file par « → offen » (App.jsx:8547). "
            + (getroffen.length
              ? `${getroffen.length} Krankmeldung(s) tranchée(s) portent bien ce lien, mais leur pastille est rouge `
                + `(abgelehnt ou storniert : ${getroffen.map((z) => `${z.titel} — ${z.pill}`).slice(0, 6).join(" · ")}) — `
                + "les rouvrir puis les confirmer ferait ressortir GENEHMIGT un refus posé par la campagne, "
                + "avec sa notification au Mitarbeiter. La recette ne le fait pas."
              : "Aucune Krankmeldung tranchée ne porte ce lien : le compte joué ne passe pas `darfEntscheiden(\"krank\")`.")
            + " Précondition à fabriquer par le pupitre : une Krankmeldung au statut « eingereicht ».",
        };
      }
      const c = await antragKlick(page, wieder.i, "offen");
      schritte.wieder_oeffnen = { zeile: wieder.titel, meta: wieder.meta, pill: wieder.pill, pillKlasse: wieder.pillKlasse, clic: c };
      if (!c.ok) return { statut: "BLOCKED", lu: { schritte }, grund: `impossible de remettre une Krankmeldung dans la file : ${c.grund}` };
      for (let k = 0; k < 30; k++) {
        await warten(800);
        zeilen = await antragZeilen(page);
        ziel = zeilen.find((z) => z.ic === "🤒" && z.titel === wieder.titel && z.meta === wieder.meta && z.entscheidbar) || null;
        if (ziel) break;
      }
      if (!ziel) {
        return {
          statut: "FAIL",
          lu: { schritte, zeilen: zeilen.map((z) => ({ g: z.gruppe, ic: z.ic, t: z.titel, e: z.entscheidbar })).slice(0, 30) },
          grund: `la Krankmeldung « ${wieder.titel} · ${wieder.meta} » n'est pas revenue dans un groupe décidable après « ${c.text} »`,
        };
      }
    }

    const vorherZeile = { gruppe: ziel.gruppe, titel: ziel.titel, meta: ziel.meta, detail: ziel.detail, pill: ziel.pill };

    // LE BORD : une pièce jointe doit d'abord être ouverte (locked).
    if (ziel.okAus && ziel.anhang) {
      schritte.anhang_gesperrt = { knopf: ziel.anhangText, hinweis: ziel.hinweisFns };
      const ca = await antragKlick(page, ziel.i, "anhang");
      schritte.anhang_geoeffnet = ca;
      await warten(2500);
      zeilen = await antragZeilen(page);
      ziel = zeilen.find((z) => z.titel === vorherZeile.titel && z.meta === vorherZeile.meta) || ziel;
      schritte.nach_anhang = { okAus: ziel.okAus };
    }
    if (ziel.okAus) {
      return {
        statut: "BLOCKED",
        lu: { schritte, zeile: vorherZeile, knoepfe: ziel.knoepfe },
        grund: `« Bestätigen » reste désactivé sur « ${ziel.titel} »`
          + (ziel.anhang ? " malgré l'ouverture de la pièce jointe (locked, App.jsx:8496)" : " sans pièce jointe qui l'expliquerait"),
      };
    }

    const clic = await antragKlick(page, ziel.i, "ok");
    if (!clic.ok) return { statut: "BLOCKED", lu: { schritte, zeile: vorherZeile }, grund: `« Bestätigen » : ${clic.grund}` };
    // Cette porte n'ouvre aucune boîte (setStatus direct) ; s'il en surgit
    // une, on ne la laisse pas bloquer le geste en silence.
    await warten(1200);
    const boite = await frageLesen(page);
    if (boite) {
      const q = await frageAntworten(page, { text: MOTIF, anker: "antr-krank-decider/bestaetigen" });
      schritte.frage = { boite, ok: q.ok, grund: q.grund || "" };
    }

    // L'EFFET : la demande porte-t-elle sa décision ? Une demande tranchée
    // quitte les groupes de travail et reçoit une pastille `.stpill`.
    let nach = null;
    const depart = Date.now();
    for (let k = 0; k < 50; k++) {
      await warten(900);
      zeilen = await antragZeilen(page);
      nach = zeilen.find((z) => z.titel === vorherZeile.titel && z.meta === vorherZeile.meta) || null;
      if (nach && nach.pill && !nach.entscheidbar) break;
    }
    const toasts = await toastTexte(page);
    const lu = {
      schritte,
      zeile: vorherZeile,
      geklickt: clic.text,
      nachher: nach ? { gruppe: nach.gruppe, pill: nach.pill, pillKlasse: nach.pillKlasse, entscheidbar: nach.entscheidbar, links: nach.links } : null,
      gruppen: [...new Set(zeilen.map((z) => z.gruppe))],
      toasts,
      dauer_s: Math.round((Date.now() - depart) / 100) / 10,
      verlauf: await verlauf(page, 4),
    };
    o.mesure("be_el3_antrag_krank", lu);
    if (!nach) return { statut: "FAIL", lu, grund: `la Krankmeldung « ${vorherZeile.titel} · ${vorherZeile.meta} » n'est plus relisible après la décision` };
    if (!nach.pill || nach.entscheidbar) {
      const rueck = toasts.find((x) => /Rückfrage|Überschneid|überschneid|Zeitraum/i.test(x));
      return {
        statut: rueck ? "BLOCKED" : "FAIL",
        lu,
        grund: rueck
          ? `la décision a été suspendue en Rückfrage par la garde des chevauchements : « ${rueck} »`
          : `la Krankmeldung se relit dans le groupe « ${nach.gruppe} » sans pastille de décision ${lu.dauer_s} s après « ${clic.text} »`
            + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    // La pastille est là — dit-elle « genehmigt » ? Le MOT est traduit, la
    // classe ne l'est pas : `g` = genehmigt, `r` = abgelehnt ou storniert
    // (App.jsx:8511). Un « Bestätigen » qui laisse une pastille rouge n'est pas
    // un PASS.
    if (!/(^|\s)g(\s|$)/.test(nach.pillKlasse)) {
      return {
        statut: "FAIL",
        lu,
        grund: `« ${clic.text} » a laissé la Krankmeldung sous la pastille « ${nach.pill} » (classe ${nach.pillKlasse}) `
          + "et non sous celle de la décision positive (`stpill g`, App.jsx:8511)"
          + (toasts.length ? ` · l'écran a répondu : « ${toasts.join(" · ").slice(0, 200)} »` : ""),
      };
    }
    return { statut: "PASS", lu };
  },

  // ==========================================================
  //  S34 — Anträge : voir un Urlaub (sans pouvoir décider)
  //
  //  Une LECTURE, et c'est un refus de matrice, pas un defaut d'ecran :
  //  `sees(a)` montre l'Urlaub a l'Einsatzleitung, `darfEntscheiden("urlaub")`
  //  rend faux pour elle (App.jsx l.8086), et l'ecran le DIT en toutes
  //  lettres : « ⏳ Entscheidung: Geschäftsführung / Teamleiter » (l.8501),
  //  sous un bandeau permanent qui nomme son perimetre (l.8437).
  //
  //  Le verdict se prend sur TROIS faits relus : le bandeau est la, un Urlaub
  //  est visible, et cet Urlaub n'offre AUCUNE porte de decision. Le sort du
  //  Schicht-Tausch est mesure aussi : `sees()` l'ecarte de cette liste
  //  (l.8259, il vit dans la section dediee du module P5) — on le rapporte,
  //  on ne le juge pas.
  // ==========================================================
  "einsatzleiter-antr-urlaub-voir": async (page, o) => {
    await frageAbbrechen(page);
    const nav = await zurAnsicht(page, o, "Anträge", "antr");
    if (!nav.ok) return { statut: "BLOCKED", lu: null, grund: nav.grund };
    await o.attendre(1500);

    const banner = await page.evaluate(() => {
      const t = (e) => (e ? (e.innerText || "").replace(/\s+/g, " ").trim() : "");
      const hints = [...document.querySelectorAll(".content .hint")].map(t);
      return {
        alle: hints.slice(0, 8),
        zugriff: hints.find((h) => /Einsatzleiter/i.test(h)) || null,
      };
    });
    const zeilen = await antragZeilen(page);
    const urlaube = zeilen.filter((z) => z.ic === "🏖");
    const tausch = zeilen.filter((z) => z.ic === "🔄");
    const vorschuss = zeilen.filter((z) => z.ic === "💶");
    const seite = await texte(page);

    const lu = {
      bandeau: banner.zugriff,
      alle_hinweise: banner.alle,
      gruppen: [...new Set(zeilen.map((z) => z.gruppe))],
      urlaube: urlaube.map((z) => ({
        gruppe: z.gruppe, titel: z.titel, meta: z.meta, pill: z.pill,
        entscheidbar: z.entscheidbar, links: z.links,
        hinweis: z.hinweisFns, knoepfe: z.knoepfe.map((b) => b.txt),
      })).slice(0, 10),
      tausch_in_dieser_liste: tausch.length,
      vorschuss_in_dieser_liste: vorschuss.length,
      tausch_hinweis: "`sees()` (App.jsx:8258) écarte « tausch » et « vorschuss » de cette liste : ils vivent dans la section dédiée "
        + "SonstigeAntraegeBereich, rendue juste en dessous (App.jsx:3354).",
      krank_entscheidbar: zeilen.filter((z) => z.ic === "🤒" && z.entscheidbar).length,
      seite: seite.slice(0, 500),
    };
    o.mesure("be_el3_antrag_urlaub_lesung", lu);

    if (!urlaube.length) {
      return {
        statut: "BLOCKED",
        lu,
        grund: "aucun Urlaub (pictogramme « 🏖 », ANTRAG_META.urlaub) sur l'écran Anträge de ce compte : la lecture que la fiche "
          + "décrit (voir sans pouvoir décider) n'a aucun objet à l'écran. Précondition à fabriquer par le pupitre : un Urlaub "
          + "déposé par un Mitarbeiter (rz-ma-antrag, art « urlaub »).",
      };
    }
    if (!lu.bandeau) {
      return {
        statut: "FAIL",
        lu,
        grund: "le bandeau permanent « Einsatzleiter-Zugriff: nur Urlaub / Abwesenheit und Krankmeldungen … » (App.jsx:8437) "
          + `ne se lit pas sur l'écran Anträge ; les bandeaux lus sont : ${banner.alle.map((h) => `« ${h.slice(0, 80)} »`).join(" · ")}`,
      };
    }
    const entscheidbar = urlaube.filter((z) => z.entscheidbar || z.links.length > 0);
    if (entscheidbar.length) {
      return {
        statut: "FAIL",
        lu,
        grund: `${entscheidbar.length} Urlaub porte(nt) une porte de décision sur l'écran de l'Einsatzleitung `
          + `(« ${entscheidbar[0].titel} » : ${entscheidbar[0].knoepfe.map((b) => b.txt).join(" · ") || entscheidbar[0].links.join(" · ")}), `
          + "alors que `darfEntscheiden(\"urlaub\")` la lui refuse (App.jsx:8086)",
      };
    }
    return { statut: "PASS", lu };
  },
};

// 24.09.2026 — LES PORTES DE LA DURCHFÜHRUNG, PRETEES AU LOT 4. L ancre
// « einsatzleiter-fg-fahrer-fehlt » pose et retire un constat sur la Schicht
// de SON Kasten d essai : elle passe par les memes mesures que ce lot (clic
// mesure, boite remplie, pastille ET toast attendus), au lieu d en recopier
// une seconde version qui deriverait.
export { zumDurchBrett, durchZeilen, zeilenKlick, konstatAbwarten, konstatGrund, frageAntworten, frageAbbrechen };

// ============================================================
//  24.09.2026 (tour 4) — OUTIL DE RÉPARATION : LES TAUSCH DE TEST OUBLIÉS.
//
//  Contre-vérification de mitarbeiter-3 : deux demandes de Schichttausch
//  marquées par le lot mitarbeiter (`marke("TAUSCH")`, motif « Tausch-Wunsch
//  BE-TAUSCH-<horodatage36> [<case>] » — mitarbeiter-3.mjs l.108, l.942-957)
//  sont restées OUVERTES dans le monde du staging : « BE-TAUSCH-MU55FOK3 » du
//  17.09 et « BE-TAUSCH-MUEF5PKD » du tour 3 (07.10, VT2609-B05 Darmstadt,
//  collègue « BE-Probe Verwaltung »). La décision d'un Tausch n'appartient
//  QU'À deux personnes (roles.js/logic.js `zustaendigFuer("tausch") →
//  ["einsatzleiter"]`, plus le collègue nommé pour SA propre réponse) : le
//  Mitarbeiter qui l'a déposé ne peut ni le retirer ni le refuser lui-même.
//  Tant qu'elles restent « beantragt », `antragStellen` refuse tout NOUVEAU
//  dépôt sur la même case semaine|bloc|jour (repository.js l.330-344), et le
//  lot mitarbeiter relit son dépôt d'hier au lieu de rejouer son propre geste.
//
//  CE GESTE EST UN OUTIL, PAS UNE ANCRE DU BALAYAGE : rien ne l'appelle depuis
//  `GESTE`, il ne compte pour aucun des 469 et BE-PLAN.json n'en sait rien.
//  Aucune ancre einsatzleiter « décider un Tausch » n'existe dans ce lot (une
//  seule touche les Anträge, `einsatzleiter-antr-urlaub-voir`, et elle est
//  délibérément une LECTURE — Tausch/Vorschuss y sont nommés sans y être
//  décidés, S34) : il n'y a donc pas de paire semoir→consommateur à réutiliser
//  ici, juste ce petit outil borné.
//
//  LA BORNE : il ne refuse QUE les cartes 🔄 (SonstigeAntraegeBereich.jsx,
//  même classe `.kf-item`/`.kf-item-g` que MaSonstigeAntraege) dont le motif
//  affiché porte la marque « BE-TAUSCH-XXXXXX » — jamais un Tausch de la
//  campagne, qui ne porte jamais cette forme. Chaque cible est retrouvée par
//  SA MARQUE à chaque relecture (jamais par un indice de position gardé d'un
//  tour à l'autre) : refuser une carte peut réordonner ou retirer les
//  suivantes de la liste, exactement le défaut mesuré ailleurs dans ce lauf
//  (lnb-als-erhalten, lnb-klaerung-reponse-cloture, lnb-box-manuell — même
//  famille). Un refus exige son motif (§7, repository.js l.505-506) : ce
//  geste l'écrit avant de cliquer, jamais après.
// ============================================================
const BE_TAUSCH_MUSTER = /\bBE-TAUSCH-[0-9A-Z]{6,}\b/;

/** Toutes les cartes Tausch (🔄) de SonstigeAntraegeBereich, avec leur motif
 *  et si une décision reste à prendre (bouton « ✕ Ablehnen » présent). */
const tauschKartenLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  return [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^🔄/.test(n((x.querySelector(".kf-item-h .kf-item-t") || {}).innerText)))
    .map((x) => {
      const akt = x.querySelector(".kf-lt-akt");
      const btns = akt ? [...akt.querySelectorAll("button")] : [];
      return {
        titel: n((x.querySelector(".kf-item-h .kf-item-t") || {}).innerText),
        grund: n((x.querySelector(".kf-item-g") || {}).textContent || ""),
        pastille: n((x.querySelector(".kf-item-h .kf-chip") || {}).innerText),
        decidable: btns.some((b) => n(b.innerText).includes("✕") && !b.disabled),
        knoepfe: btns.map((b) => n(b.innerText)),
      };
    });
});

/** Ecrit le motif dans le champ « Notiz (Dokumentation) » de LA carte 🔄 dont
 *  le `.kf-item-g` porte `marque` (retrouvée par son texte, jamais par un
 *  indice) — meme setter natif + evenements React que `klaerungFeld`
 *  (lnb-2.mjs) et `frageFelderFuellen` (ci-dessus, l.240-264). */
const tauschNotizPoser = (page, marque, texte) => page.evaluate(({ marque, texte }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const c = [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^🔄/.test(n((x.querySelector(".kf-item-h .kf-item-t") || {}).innerText)))
    .find((x) => n((x.querySelector(".kf-item-g") || {}).textContent || "").includes(marque));
  if (!c) return { ok: false, grund: `aucune carte Tausch ne porte encore « ${marque} »` };
  const ta = c.querySelector(".kf-lt-akt textarea.inp.ta");
  if (!ta) return { ok: false, grund: "aucun champ « Notiz (Dokumentation) » sur cette carte" };
  ta.scrollIntoView({ block: "center", behavior: "instant" });
  ta.focus();
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set.call(ta, texte);
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { marque, texte });

/** Clique « ✕ Ablehnen » sur LA carte 🔄 qui porte `marque` (retrouvée par son
 *  texte, jamais par un indice — voir l'en-tete de l'outil). */
const tauschAblehnenKlick = (page, marque) => page.evaluate((marque) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const c = [...document.querySelectorAll(".kf-item")]
    .filter((x) => /^🔄/.test(n((x.querySelector(".kf-item-h .kf-item-t") || {}).innerText)))
    .find((x) => n((x.querySelector(".kf-item-g") || {}).textContent || "").includes(marque));
  if (!c) return { ok: false, grund: `aucune carte Tausch ne porte encore « ${marque} »` };
  const akt = c.querySelector(".kf-lt-akt");
  const b = akt && [...akt.querySelectorAll("button")].find((x) => n(x.innerText).includes("✕"));
  if (!b) return { ok: false, grund: "aucun bouton « ✕ Ablehnen » sur cette carte" };
  if (b.disabled) return { ok: false, grund: "« ✕ Ablehnen » est désactivé (motif manquant ?)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, texte: n(b.innerText) };
}, marque);

/** OUTIL DE RÉPARATION (pas une ancre du balayage) : refuse, un par un, tous
 *  les Tausch encore ouverts marqués « BE-TAUSCH-… », motif écrit + boîte de
 *  confirmation + relecture de la fermeture — et NE TOUCHE À RIEN D'AUTRE.
 *  À lancer une fois, à part, avant de rejouer `mitarbeiter-tausch`. */
export async function reparerTauschBE(page, o) {
  const lu = { outil: "reparer-tausch-be" };
  await frageAbbrechen(page);
  const nav = await zurAnsicht(page, o, "Anträge", "antr");
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: nav.grund };
  await o.attendre(1500);

  const avant = await tauschKartenLesen(page);
  lu.cartes_tausch_vues = avant.length;
  const marques = [...new Set(avant
    .filter((c) => BE_TAUSCH_MUSTER.test(c.grund) && c.decidable)
    .map((c) => (c.grund.match(BE_TAUSCH_MUSTER) || [])[0]))];
  lu.cibles = marques;
  lu.ecartees = avant.filter((c) => !BE_TAUSCH_MUSTER.test(c.grund))
    .map((c) => ({ titel: c.titel, grund: c.grund.slice(0, 80) }));

  if (!marques.length) {
    const marquesVues = avant.some((c) => BE_TAUSCH_MUSTER.test(c.grund));
    return { statut: marquesVues ? "PASS" : "BLOCKED", lu,
      grund: marquesVues
        ? "les Tausch marqués « BE-TAUSCH-… » encore visibles ne portent plus de décision à prendre : rien à réparer"
        : "aucune carte Tausch (🔄) ne porte la marque « BE-TAUSCH-… » sur l'écran Anträge : rien à réparer, ou déjà fait" };
  }

  const traites = [];
  for (const marque of marques) {
    const motif = `BE-EL-REPARATION ${new Date().toISOString()} — Tausch de test resté ouvert (${marque}), `
      + "refusé pour libérer sa case ; aucun Tausch de la campagne n'est touché";
    const pose = await tauschNotizPoser(page, marque, motif);
    if (!pose.ok) { traites.push({ marque, ok: false, etape: "notiz", grund: pose.grund }); continue; }
    await warten(300);
    const clic = await tauschAblehnenKlick(page, marque);
    if (!clic.ok) { traites.push({ marque, ok: false, etape: "clic", grund: clic.grund }); continue; }
    const boite = await frageAntworten(page, { sekunden: 15, zuSekunden: 60 });
    if (!boite.ok) { traites.push({ marque, ok: false, etape: "frage", grund: boite.grund }); continue; }
    await warten(600);
    const apres = await tauschKartenLesen(page);
    const carteApres = apres.find((c) => c.grund.includes(marque));
    const ferme = !carteApres || !carteApres.decidable;
    traites.push({ marque, ok: ferme, etape: ferme ? "fermee" : "toujours_ouverte",
      pastille_apres: carteApres ? carteApres.pastille : null });
  }
  lu.traites = traites;
  const echecs = traites.filter((t) => !t.ok);
  if (echecs.length) {
    return { statut: "FAIL", lu,
      grund: `${echecs.length}/${traites.length} Tausch marqué(s) n'ont pas pu être refusés (relus par leur marque, jamais `
        + `par un indice) : ${echecs.map((e) => `${e.marque} (${e.etape}${e.grund ? " : " + e.grund : ""})`).join(" · ")}` };
  }
  return { statut: "PASS", lu };
}
