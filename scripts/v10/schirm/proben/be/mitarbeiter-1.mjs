// ============================================================
//  BLOC BE · mitarbeiter · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S11  mitarbeiter-schicht-bestaetigen  Plan › Schicht bestätigen / unsicher / ablehnen
//   S11  mitarbeiter-ganze-woche  Plan › Ganze Woche bestätigen
//   S11  mitarbeiter-ist-zeit  Plan › Ist-Zeit erfassen (et sa correction après clôture)
//   S12  mitarbeiter-ln  Plan › Leistungsnachweis hochladen / digital erfasst / entfernen
//   S12  mitarbeiter-anwesenheit  Plan › Anwesenheit melden (unterwegs / vor Ort / Feierabend)
//   S12  mitarbeiter-sakra-team  Plan › Team melden (Sakra)
//   S12  mitarbeiter-problem-melden  Plan › Problem auf dieser Baustelle melden
//   S13  mitarbeiter-kann-nicht  Plan › « Kann nicht — Einsatzleitung informieren » (Absage)
//   S13  mitarbeiter-psa  Plan › PSA & Kleidung — case « vollständig »
//   S13  mitarbeiter-notfall  Plan › Notfall (112, GF anrufen, Standort senden)
// ============================================================
//  CE QUE LE CODE DIT, LU DANS src/legacy/App.jsx (jamais devine). Le
//  document d Abbildung date du 05.09 et ses numeros de ligne ont bouge ;
//  les CLASSES, elles, n ont pas bouge, et ce sont elles qu on vise.
//
//   . La coquille du Mitarbeiter est `.maapp` avec `nav.tabbar` (six
//     onglets : Plan, Stunden, Chat, Material, Anträge, Profil). Pas de
//     barre laterale : ni naviZu ni assurerAdministrator n ont de sens ici.
//     L onglet Plan est le PREMIER bouton de la barre, et il est actif au
//     chargement (useState("plan")).
//   . La semaine se choisit par `.wp select` (une option par semaine, la
//     valeur est l index). La colonne du jour porte `.mday.today` ; chaque
//     Schicht y est une `.mcard` (`.mc-t b` = Baustelle, `.mc-time` =
//     horaire, `.tagfn` = fonction, `.mc-sakra`, `.mc-kollegen`).
//   . Le tri-etat est SchichtBestaetigung.jsx : pastille `.bst-pill`
//     (« ✓ · ✕ · ⏳ · ⚠ » en tete, le MOT qui suit est traduit),
//     `.bst-row button.bst-ok` (✓), `.bst-row button.bst-nein` (✕, qui
//     n est qu une BASCULE), et, une fois la bascule ouverte, `.bst-form`
//     avec son `textarea`, `button.bst-nein.solid` (le vrai refus, ferme
//     tant que le motif est vide : c est le Pflicht) et `button.bst-later`
//     (⏳ unsicher). Le motif relu vit dans `.bst-grund`. Une seconde
//     pastille `.bst-pill.orange` (SchichtBestaetigung.jsx:102-107) dit
//     « 🖊 <qui> · in Vertretung · §3.4 » quand un AUTRE a signe pour lui.
//   . CE QUI GRISE LES BOUTONS. `.bst-ok`, `.bst-nein` et `.bst-later`
//     portent `disabled={busy}` (SchichtBestaetigung.jsx:114, 120, 143 ; le
//     `.solid` ajoute `|| !grund.trim()`, :140) avec `busy = bstBusy ||
//     nurLesen` (App.jsx:14442) ; `.cbar button.cbtn` porte `disabled=
//     {bstBusy}` (App.jsx:14659). `bstBusy` s arme au clic (App.jsx:14288,
//     14309) et ne retombe qu au `finally` de `antworte` (14301) ou de
//     `wocheOk` (14313), c est-a-dire au RETOUR de l ecriture. La pastille,
//     elle, bouge des l ecriture locale. Un bouton grise a cote d une
//     pastille deja changee dit donc « ecriture en vol », pas « refuse » ;
//     et une ecriture qui ne rend jamais la main laisse TOUT le tri-etat
//     grise jusqu au rechargement — c est ce que le tour 2 (17.09) a mesure
//     sur quatre gestes d affilee, apres avoir lui-meme bascule en ⏳ une
//     Schicht qui etait « ✓ ». Sur « ✓ », `.bst-ok` n est PAS rendu (:113)
//     et `.bst-grund` non plus (:111) : c est la coherence qu on relit.
//   . « Ganze Woche » a DEUX portes qui appellent le meme `wocheOk()` :
//     le bandeau `.bst-woche` (GanzeWocheLeiste, qui ne parait qu a partir
//     de DEUX Schichten dues : `sammel = anzahl >= 2`) et le bouton
//     `.cbar button.cbtn` (« Wochenplan bestätigen (N) »), qui parait des
//     UNE Schicht due. C est ce dernier que la fiche nomme dans ses Etapes,
//     et son libelle porte N entre parentheses : le NOMBRE de Schichten que
//     le geste va signer (`best.faellige.length`, App.jsx:14524).
//   . `.cok` (« ✓ Plan bestätigt ») n est PAS l effet de ce geste. La barre
//     ne le rend que sous `best.alleGruen` (App.jsx:14522), c est-a-dire
//     quand TOUTE la semaine est verte (legacyProjektion : chaque Schicht
//     comptante « bestaetigt »). La porte, elle, ne signe que les `faellige`
//     (offen/pendeln, non retroactives). Une seule Schicht abgelehnt,
//     geaendert, ou offen et deja passee, et `.cok` ne parait JAMAIS alors
//     que la porte a parfaitement travaille. L effet du geste se mesure donc
//     sur les pastilles des Schichten dues ; `.cok` est une mesure seconde.
//   . La carte porte DEUX lignes `.mc-ln` : le Leistungsnachweis (« 📄 »)
//     et l Ist-Zeit (« 🕒 »). On les separe par leur pictogramme, jamais
//     par leur rang, car la ligne LN disparait quand un autre homme est
//     Sakra, et la ligne Ist quand la Schicht ne compte pas encore.
//   . La ligne Ist n existe que si `dd <= now && e.wirk.zaehlt` : tant que
//     la Schicht n est pas CONFIRMEE, `wirk.zaehlt` est faux (porte de
//     confirmation, woche.js:440) et la ligne n est pas rendue. La
//     precondition de « Ist-Zeit erfassen » est donc une Bestätigung, et
//     elle se fabrique a l ecran (contrat du lot) — SAUF si la Schicht porte
//     un refus : voir ci-dessous, on ne traverse pas une pastille « ✕ ».
//   . `saveIst` n ecrit QUE si la saisie est un fait neuf : `istMeldung`
//     (durchfuehrung/differenz.js:118) rend `neu:false` quand von ET bis
//     sont deja ceux du magasin. Reposer les heures deja declarees ne fait
//     ni `setIst`, ni `logEreignis`, ni cloche — seul le toast part. Une
//     ligne qui porte deja une Ist ne peut donc rien prouver : ce geste s y
//     arrete (BLOCKED) au lieu de relire ce qui etait deja la.
//   . Presence : `.mc-actions .anw-btns button.anw`, trois boutons dans
//     l ordre unterwegs / vorort / feierabend, marques par la classe `on`.
//     Ils n existent QUE le jour meme (isToday).
//   . Sakra : `.mc-team-meldung` avec une `.mc-team-row` par coequipier,
//     visible seulement si isToday ET que l homme est le Sakra de CE
//     Kasten (fonction 150 SA ou 175 SA W, lohn.js#isSakraFn) ET que le
//     Kasten porte au moins un autre homme.
//   . Problem et Absage sont deux `button.btn-problem` de la meme carte,
//     dans cet ordre : le premier ouvre un modal libre (`.modal-bg` avec
//     `textarea.inp.ta` et « Jetzt melden »), le second ouvre la boite de
//     la maison (`.frage-box`) avec motif Pflicht.
//   . PSA : `.mc-acc button.acc` (le premier des deux volets) puis
//     `.mc-acc label.chk input[type=checkbox]`. La coche est persistee
//     (`spiegelSchreiben("state:psaq")`), donc elle se relit apres un
//     rechargement : c est la preuve qu on prend.
//   . Notfall : `.notfall` en bas du Plan, avec `a[href="tel:112"]`, le
//     lien du chefTel et `button.btn-ghost` (« 📍 Meinen Standort senden »).
//
//  CE QUE CETTE RECETTE NE FAIT JAMAIS (ordre du 13.09 : « ne pas effacer
//  les donnees de test »). Elle ne defait, n ecrase et ne supprime aucun
//  objet TROUVE dans le monde VT2609 ; elle ne defait que ce qu elle a
//  fabrique elle-meme, sous sa propre marque. Trois regles concretes :
//   . elle ne traverse pas une pastille « ✕ » pour se fabriquer une
//     precondition. SchichtBestaetigung.jsx:119 ne rend la bascule du refus
//     que si `st !== "abgelehnt"` : depuis un refus, le seul chemin passe
//     par « ✓ Bestätigen », qui efface le motif (seul texte que `.bst-grund`
//     montre et sur lequel la Disposition cherche un remplacant), previent
//     l Einsatzleitung et fait bouger les « bestätigte Minuten » de la paie.
//   . elle ne retire aucun Leistungsnachweis qu elle n a pas depose, et ne
//     recouvre aucun LN refuse par le LN-Management : `entfernen` efface le
//     fichier « endgültig », et `upLn` ayant ecrit le MEME fileId sur tous
//     les jours de la periode, une seule suppression les vide tous.
//   . elle ne recouvre aucune Ist-Zeit deja declaree.
//  Quand la precondition ne peut pas se fabriquer sans toucher au monde, le
//  geste rend BLOCKED en NOMMANT ce qui manque. Un BLOCKED honnete vaut
//  mieux qu un vert paye par une donnee detruite.
//
//  LE MOTIF DEVENU OBLIGATOIRE (23.09). Les boites de confirmation des
//  gestes destructeurs (Bestaetigen.jsx) exigent desormais un motif : le
//  bouton de validation reste ferme tant que `eingabe.pflicht` n est pas
//  satisfait, EN PLUS du mot a taper quand la boite en garde un. Ce lot
//  repond a DEUX boites — « Leistungsnachweis entfernen? » (qui garde son
//  mot, App.jsx:14604) et « Kann nicht » (motif Pflicht de longue date) — et
//  toutes deux passent par `frageBeantworten`, un seul chemin qui lit la
//  boite, remplit CHAQUE champ selon sa nature, relit, puis valide. Le motif
//  n est pas un remplissage : il porte la trace du lot (`spur`), ce qui rend
//  chaque geste destructeur reconnaissable dans le Verlauf au tour suivant.
//  La boite NOUVELLE de la Bestätigung du plan (App.jsx:7966, `toggleConf`)
//  ne concerne PAS ce lot : elle vit dans l ecran de la Disposition (`.wax-*`)
//  sous `darfConf = master | chefin | einsatzleiter` (App.jsx:7958), alors
//  que ce lot joue sous un compte Mitarbeiter et que son tri-etat est
//  SchichtBestaetigung.jsx (`.bst-ok` / `.bst-nein` / `.bst-later`, dont le
//  refus garde son propre volet `.bst-form`, hors de la boite de la maison).
//
//  LA LANGUE N EST PAS TOUJOURS L ALLEMAND. Chaque compte mNN porte sa
//  langue (datensatz.json) et tt() traduit chaque mot. Cette recette ne
//  cherche donc AUCUN libelle : elle vise des classes, des rangs et des
//  pictogrammes (litteraux dans le JSX, jamais passes a tt()).
//
//  L HORLOGE. Le lauf BE se joue au 2026-10-07 a 10:00 (Berlin). Ce jour
//  la, le Drehbuch pose une Schicht d Ausgleich pour M01 a M14 (M01 :
//  VT2609-B05 Darmstadt, 100 SI, 08:00-12:58) et AUCUN geste « ma-tag »
//  n a ete joue : la Schicht du jour est donc encore ouverte, et elle
//  finit a 12:58, donc apres l heure du lauf — `selbstAntwortErlaubt` dit
//  oui. Cette recette ne deplace jamais l horloge : tous ses gestes
//  tiennent dans la meme heure — SAUF « mitarbeiter-sakra-team » (24.09) :
//  le bloc Sakra n existe que le jour du Kasten marque BE-EL2 (jeudi 08.10),
//  et ce geste seul avance la page au 08.10, puis la REND et le verifie
//  avant de rendre son verdict (voir son en-tete).
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix et joue le geste de cette forme, en le NOMMANT dans son verdict.
import { wocheLesen as hwWocheLesen, wocheSetzen } from "../_hauswahl.mjs";
// 24.09.2026 — la fenetre de la sequence finale : la ligne Ist « offen » que
// einsatzleiter-cockpit-ist-zeiten confirme se seme ici, et se note au carnet.
import { fensterPruefen, fensterNotizLesen, fensterNotizSchreiben } from "./_schluss-fenster.mjs";

const NORM = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Le pictogramme de tete d une pastille de Bestätigung. LABEL (App.jsx:32,
 *  SchichtBestaetigung.jsx) : bestaetigt « ✓ », abgelehnt « ✕ », pendeln
 *  « ⏳ », geaendert « ⚠ », offen « · ». Le MOT qui suit est traduit, le
 *  pictogramme jamais : c est lui, et lui seul, qui dit le statut. */
const PILLE = { bestaetigt: "✓", abgelehnt: "✕", pendeln: "⏳", geaendert: "⚠", offen: "·" };
const pilleIst = (texte, zustand) => NORM(texte).startsWith(PILLE[zustand] || "###");

/** Un PNG 1x1 ecrit dans le dossier temporaire du systeme, jamais un fichier
 *  du depot, jamais un secret (contrat §4.3). Meme geste que rz-ma-tankbeleg. */
const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");
function pngSchreiben(nom) {
  const p = join(tmpdir(), `vt2609-be-${nom}-${Date.now()}.png`);
  writeFileSync(p, PNG_1PX);
  return p;
}

/** Un marqueur unique par lancement : sans lui, un rejeu relit le message du
 *  tour precedent et se croit vert (11e forme du faux vert, REZEPTE §7.17). */
const marke = (quoi) => `BE-${quoi}-${Date.now().toString(36).toUpperCase()}`;

/** Le PREFIXE des motifs de refus que cette recette pose (marke("ABL")). Un
 *  refus qui le porte est le sien — d un tour precedent interrompu entre le
 *  refus et la confirmation — et non une reponse du monde : on peut en
 *  sortir par « ✓ » sans effacer quoi que ce soit qui ne soit pas a nous. */
const MEINE_ABL_MARKE = "BE-ABL-";

/** LE JOUR JOUE (l horloge du lauf BE, cf. « L HORLOGE » en tete). Il n est
 *  pas deduit de la machine : le lauf fige l horloge, et une trace datee du
 *  jour de la machine mentirait dans le Verlauf. */
const LAUF_TAG = "07.10.2026";

/** LA TRACE QUE CE LOT LAISSE DANS UN MOTIF OBLIGATOIRE.
 *  23.09 — les boites de confirmation des gestes destructeurs exigent
 *  desormais un motif (Bestaetigen.jsx, `eingabe.pflicht`). Ce champ n est pas
 *  une corvee : c est la seule ligne que la recette peut ecrire DANS le monde
 *  et relire ensuite. On y met la marque du lot, l ancre jouee, le jour du
 *  lauf et le marqueur unique du tour, dans la forme que le lot emploie deja
 *  (BE-<quoi>-<base36>). Le geste se reconnait alors dans le Verlauf et sur
 *  les cartes : au tour suivant, la recette retrouve SON propre geste au lieu
 *  d en poser un second — c est l idempotence que ces lots viennent de
 *  recevoir, payee par un champ qu on devait remplir de toute facon. */
const spur = (anker, m, satz = "") =>
  `BE2609 · ${anker} · ${LAUF_TAG} · ${m}${satz ? ` · ${satz}` : ""}`;

/** La raison, lue dans le composant, pour laquelle un bouton du tri-etat
 *  peut etre grise alors que la Schicht n est ni confirmee ni refusee. */
const BUSY_GRUND = "grise par `disabled={busy}` (SchichtBestaetigung.jsx:114/120/143) avec busy = bstBusy || nurLesen (App.jsx:14442) ; bstBusy s arme au clic (App.jsx:14288) et ne retombe qu au `finally` de antworte (App.jsx:14301), donc au RETOUR de l ecriture : une reponse precedente n a pas rendu la main (ecriture restee en vol), ou la vue est empruntee (nurLesen)";
const BUSY_GRUND_WOCHE = "grise par `disabled={bstBusy}` seul (App.jsx:14659) ; bstBusy ne retombe qu au `finally` de antworte / wocheOk (App.jsx:14301, 14313), donc au RETOUR de l ecriture precedente, qui n a pas rendu la main";

// ------------------------------------------------------------
//  ATTEINDRE L ECRAN
// ------------------------------------------------------------

/** Le plan est-il rendu ? Une lecture faite pendant le chargement rend
 *  « carte introuvable » sur un plan parfaitement rempli une seconde plus
 *  tard (lecon du 13.09, rz-ma-schicht). On attend le FAIT. */
async function planAbwarten(page, sekunden = 30) {
  for (let i = 0; i < sekunden * 2; i++) {
    let pret = false;
    try { pret = await page.evaluate(() => document.querySelectorAll(".mday").length > 0 || !!document.querySelector(".maapp")); } catch { pret = false; }
    if (pret) return true;
    await warten(500);
  }
  return false;
}

/** Le modal d accueil du premier login (`.fl-skip`) : un vrai Mitarbeiter le
 *  fermerait avant de toucher son ecran. Une seule fois, sans rien saisir. */
const erstLoginSchliessen = (page) => page.evaluate(() => {
  const b = document.querySelector(".fl-skip");
  if (!b) return { da: false };
  b.click();
  return { da: true };
});

/** L onglet Plan, par son ANCRE `ma-tab-plan` (App.jsx l.17086-17091). Son
 *  libelle est traduit, et son rang aussi a bouge : depuis le 30.09 le
 *  PREMIER bouton est « Heute » (la Sakra-Mappe). 01.10.2026, clause 310. */
const aufPlan = (page) => page.evaluate(() => {
  if (!document.querySelector("nav.tabbar")) return { ok: false, grund: "aucune barre d onglets (nav.tabbar) : ce n est pas la coquille du Mitarbeiter" };
  const b = document.querySelector('nav.tabbar button[data-anker="ma-tab-plan"]');
  if (!b) return { ok: false, grund: "la barre d onglets du Mitarbeiter ne porte aucun bouton d ancre « ma-tab-plan »" };
  if (!b.classList.contains("on")) b.click();
  return { ok: true };
});

/** La colonne du jour. Si la semaine affichee ne la porte pas, on parcourt
 *  le selecteur de semaines (`.wp select`) jusqu a la trouver : le plan
 *  s ouvre sur la semaine courante, mais un rechargement ou une autre
 *  recette ont pu le laisser ailleurs. */
async function heuteSpalteSichern(page, sekunden = 30) {
  if (!(await planAbwarten(page, sekunden))) return { ok: false, grund: "aucune colonne de jour (.mday) et aucune coquille .maapp apres 30 s" };
  const da = () => page.evaluate(() => !!document.querySelector(".mday.today"));
  if (await da()) return { ok: true, wo: "semaine deja affichee" };
  // CLAUSE 459 — `.wp select` est une JosanWahl (App.jsx l.3339) : ses options
  // n existent dans le DOM qu une fois la feuille ouverte. Les semaines se
  // lisent donc UNE fois, et le choix se fait par le RANG — qui est ici le
  // meme nombre que l ancienne valeur (`value={i}`, App.jsx l.3341).
  const w0 = await hwWocheLesen(page);
  if (!w0.da) return { ok: false, grund: `le selecteur de semaine (.wp) n est pas lisible : ${w0.grund}` };
  const wochen = w0.optionen.map((o) => o.text);
  const anzahl = wochen.length;
  for (let i = 0; i < anzahl; i++) {
    const gesetzt = await wocheSetzen(page, i);
    if (!gesetzt.ok) break;
    await warten(900);
    if (await da()) return { ok: true, wo: `semaine n° ${i} du selecteur (« ${wochen[i]} »)` };
  }
  return { ok: false, grund: `aucune des ${anzahl} semaine(s) du selecteur ne porte la colonne du jour (.mday.today) : l horloge de la page et le plan ne se rencontrent pas`, wochen };
}

/** Le prealable de CHAQUE geste : la coquille, l onglet Plan, la colonne du
 *  jour. Idempotent et bon marche, il se rejoue apres chaque rechargement. */
async function vorbereiten(page) {
  const erst = await erstLoginSchliessen(page).catch(() => ({ da: false }));
  if (erst && erst.da) await warten(1200);
  const plan = await aufPlan(page);
  if (!plan.ok) return plan;
  await warten(400);
  return heuteSpalteSichern(page);
}

// ------------------------------------------------------------
//  LIRE ET AGIR DANS LA CARTE DU JOUR
// ------------------------------------------------------------

/** Tout ce que la carte du jour montre, en un seul releve. C est cette
 *  lecture qui sert de `lu` : elle dit l ecran, pas le clic. */
const karteLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const txt = (el) => (el ? n(el.innerText || el.textContent) : null);
  const kopf = {
    cbar: txt(document.querySelector(".cbar")),
    cok: txt(document.querySelector(".cbar .cok")),
    cbtn: (() => { const b = document.querySelector(".cbar button.cbtn"); return b ? { text: n(b.innerText), aus: !!b.disabled } : null; })(),
    woche_leiste: txt(document.querySelector(".bst-woche")),
    notfall: txt(document.querySelector(".notfall")),
    // Le grand bandeau rouge du haut du Plan (MaGrosseWarnung, App.jsx:13414) :
    // il nomme les Schichten dont le LN manque, et s eteint quand il est la.
    warn_gross: txt(document.querySelector(".warn-gross")),
    toasts: [...document.querySelectorAll(".toasts .toast")].map((t) => n(t.innerText)).slice(0, 4),
  };
  const sp = document.querySelector(".mday.today");
  if (!sp) return { gefunden: false, grund: "aucune colonne « .mday.today » a l ecran", spalten: [...document.querySelectorAll(".mday .mday-date b")].map((b) => n(b.textContent)), ...kopf };
  const karten = [...sp.querySelectorAll(".mcard")];
  if (!karten.length) return { gefunden: false, grund: "la colonne du jour ne porte aucune carte de Schicht (.mcard)", tag: txt(sp.querySelector(".mday-h")), ...kopf };
  const k = karten[0];
  const zeilen = [...k.querySelectorAll(".mc-ln")];
  const lnZeile = zeilen.find((z) => /📄/.test(z.innerText || "")) || null;
  const istZeile = zeilen.find((z) => /🕒/.test(z.innerText || "")) || null;
  const chip = (z) => { const c = z && z.querySelector(".wchip"); return c ? { text: n(c.textContent), klassen: String(c.className || "") } : null; };
  return {
    gefunden: true,
    tag: txt(sp.querySelector(".mday-h")),
    karten_heute: karten.length,
    baustelle: txt(k.querySelector(".mc-t b")),
    uhrzeit: txt(k.querySelector(".mc-time")),
    funktion: txt(k.querySelector(".tagfn")),
    sakra: txt(k.querySelector(".mc-sakra")),
    kollegen: txt(k.querySelector(".mc-kollegen")),
    bst_pille: txt(k.querySelector(".bst-pill")),
    // La seconde pastille (SchichtBestaetigung.jsx:102-107) : quelqu un
    // d autre a signe pour lui (§3.4). Sans elle, la reponse relue est la sienne.
    bst_vertretung: txt(k.querySelector(".bst-pill.orange")),
    bst_grund: txt(k.querySelector(".bst-grund")),
    bst_knoepfe: [...k.querySelectorAll(".bst-row button")].map((b) => ({ text: n(b.innerText), aus: !!b.disabled, klassen: String(b.className || "") })),
    bst_form: (() => {
      const f = k.querySelector(".bst-form");
      if (!f) return null;
      const solid = f.querySelector("button.bst-nein.solid");
      const ta = f.querySelector("textarea");
      return { solid_zu: !!(solid && solid.disabled), hinweis: txt(f.querySelector(".bst-hint")), text: ta ? ta.value : null, later: !!f.querySelector("button.bst-later") };
    })(),
    anw: [...k.querySelectorAll(".mc-actions .anw-btns button.anw")].map((b) => ({ text: n(b.innerText), on: b.classList.contains("on"), aus: !!b.disabled })),
    team_meldung: !!k.querySelector(".mc-team-meldung"),
    team_zeilen: [...k.querySelectorAll(".mc-team-row")].map((r) => ({
      wer: n((r.querySelector("span") || {}).innerText),
      knoepfe: [...r.querySelectorAll("button.anw")].map((b) => ({ text: n(b.innerText), on: b.classList.contains("on") })),
    })),
    ln: lnZeile ? { text: n(lnZeile.innerText), chip: chip(lnZeile), knoepfe: [...lnZeile.querySelectorAll("button")].map((b) => n(b.innerText)) } : null,
    ist: istZeile ? { text: n(istZeile.innerText), chip: chip(istZeile), felder: istZeile.querySelectorAll("input.w-zeit").length, knoepfe: [...istZeile.querySelectorAll("button")].map((b) => n(b.innerText)),
      // 01.10.2026 (clause 310, PLAN-42 fiche 5) : LE STATUT DE LA LIGNE, PAR
      // SA FORME, jamais par son mot (traduit). App.jsx, ligne « 🕒 Ist » : le
      // second `span.fns` porte « von–bis · » puis, pour `st === "ok"`, un
      // `<span>` en graisse 800 (« bestätigt »), pour « abgelehnt » un `<span>`
      // rouge, et pour « offen » le texte nu « wird geprüft » sans `<span>`.
      status: (() => {
        const f = [...istZeile.children].filter((c) => c.matches && c.matches("span.fns"));
        const r = f[1];
        if (!r) return null;
        const sp = r.querySelector("span");
        if (!sp) return /\d{1,2}:\d{2}/.test(r.textContent || "") ? "offen" : "keine";
        return String(sp.style.fontWeight) === "800" ? "bestaetigt" : "abgelehnt";
      })() } : null,
    problem_knoepfe: [...k.querySelectorAll("button.btn-problem")].map((b) => ({ text: n(b.innerText), aus: !!b.disabled })),
    psa: (() => {
      const acc = [...k.querySelectorAll(".mc-acc button.acc")];
      const box = k.querySelector(".mc-acc label.chk input[type=checkbox]");
      return { volets: acc.map((b) => ({ text: n(b.innerText), offen: b.classList.contains("open") })), haken: box ? { da: true, an: !!box.checked, aus: !!box.disabled, label: n((box.closest("label") || {}).innerText) } : { da: false } };
    })(),
    ...kopf,
  };
});

/** Le clic sur un element PRECIS de la carte du jour. On vise la feuille par
 *  son selecteur (jamais un texte, jamais un emballage), on refuse un bouton
 *  ferme, et on MESURE ou le clic tombe : un element hors ecran ou couvert
 *  reste « clique » sans effet (7e forme du faux vert). */
const karteKlick = (page, sel, nth = 0) => page.evaluate(({ sel, nth }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const k = document.querySelector(".mday.today .mcard");
  if (!k) return { ok: false, grund: "aucune carte de Schicht dans la colonne du jour (.mday.today .mcard)" };
  const els = [...k.querySelectorAll(sel)];
  const el = els[nth];
  if (!el) return { ok: false, grund: `aucun « ${sel} » de rang ${nth} dans la carte du jour (${els.length} trouve(s) : ${els.map((x) => n(x.innerText)).join(" | ") || "aucun"})` };
  if (el.disabled || el.getAttribute("aria-disabled") === "true") return { ok: false, grund: `« ${sel} » de rang ${nth} est desactive (« ${n(el.innerText)} »)` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  const r = el.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `« ${sel} » n a aucune surface a l ecran (l=${Math.round(r.width)} h=${Math.round(r.height)})` };
  const oben = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
  const getroffen = !!oben && (oben === el || el.contains(oben) || oben.contains(el));
  el.click();
  return { ok: true, text: n(el.innerText).slice(0, 60), getroffen, deckel: getroffen ? null : n(oben && oben.className) };
}, { sel, nth });

/** Le clic hors de la carte (barre du bas, Notfall, boite de la maison). */
const seiteKlick = (page, sel, nth = 0) => page.evaluate(({ sel, nth }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const els = [...document.querySelectorAll(sel)];
  const el = els[nth];
  if (!el) return { ok: false, grund: `aucun « ${sel} » de rang ${nth} a l ecran` };
  if (el.disabled || el.getAttribute("aria-disabled") === "true") return { ok: false, grund: `« ${sel} » est desactive (« ${n(el.innerText)} »)` };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  const r = el.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: `« ${sel} » n a aucune surface a l ecran` };
  el.click();
  return { ok: true, text: n(el.innerText).slice(0, 60) };
}, { sel, nth });

/** Les memes clics, PATIENTS. Le tri-etat grise ses boutons le temps d une
 *  reponse (`bstBusy`), et un volet qui vient de s ouvrir rend son bouton un
 *  instant apres son titre : un clic unique tombe dans ce creux et rend
 *  « absent ou desactive » sur un ecran parfaitement sain (lecon du 11.09,
 *  klickGeduldig). La patience ne force rien : un bouton ferme reste ferme,
 *  et le dernier refus garde son motif. */
async function geduldig(fn, sekunden = 6, pas = 500) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const r = await fn();
    if (r.ok) return r;
    if (Date.now() >= fin) return r;
    await warten(pas);
  }
}
const karteKlickG = (page, sel, nth = 0, sekunden = 6) => geduldig(() => karteKlick(page, sel, nth), sekunden);
const seiteKlickG = (page, sel, nth = 0, sekunden = 6) => geduldig(() => seiteKlick(page, sel, nth), sekunden);

/** Tout le tri-etat de la SEMAINE affichee, plus la barre du bas. Le geste de
 *  la semaine ne touche pas qu a la carte du jour : son effet se mesure sur
 *  toutes les cartes. Chaque carte se repere par sa colonne et son rang, et
 *  se RECONNAIT par sa Baustelle et son horaire (un rang seul mentirait si
 *  la semaine se reordonnait entre deux releves). */
const wocheLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const spalten = [...document.querySelectorAll(".mday")];
  const karten = [];
  spalten.forEach((sp, i) => {
    // Le nom du jour tel que la barre du bas le NOMME (App.jsx:14647,
    // `tt(DAYS[x.tag])`) est le meme texte que l en-tete de la colonne
    // (App.jsx:14412, `tt(day)`). On le lit par textContent, sans le « HEUTE »
    // du `<i>` et sans la capitale que le CSS impose a innerText.
    const nameEl = sp.querySelector(".mday-name");
    const tagname = nameEl ? n([...nameEl.childNodes].filter((t) => t.nodeType === 3).map((t) => t.textContent).join("")) : null;
    [...sp.querySelectorAll(".mcard")].forEach((k, j) => {
      const p = k.querySelector(".bst-pill");
      karten.push({
        schluessel: `${i}|${j}`,
        heute: sp.classList.contains("today"),
        tag: n((sp.querySelector(".mday-h") || {}).innerText),
        tagname,
        baustelle: n((k.querySelector(".mc-t b") || {}).textContent),
        uhrzeit: n((k.querySelector(".mc-time") || {}).textContent),
        pille: p ? n(p.innerText) : null,
        grund: n((k.querySelector(".bst-grund") || {}).innerText) || null,
      });
    });
  });
  const b = document.querySelector(".cbar button.cbtn");
  return {
    karten,
    spalten: spalten.length,
    cbar: n((document.querySelector(".cbar") || {}).innerText) || null,
    cbtn: b ? { text: n(b.innerText), aus: !!b.disabled } : null,
    cok: n((document.querySelector(".cbar .cok") || {}).innerText) || null,
    hinweise: [...document.querySelectorAll(".cbar .cbar-hint")].map((h) => n(h.innerText)),
    woche_leiste: n((document.querySelector(".bst-woche") || {}).innerText) || null,
  };
});

/** Le compteur du bouton de la semaine : « Wochenplan bestätigen (3) ». Les
 *  parentheses et le chiffre sont litteraux dans le JSX (App.jsx:14524), tout
 *  le reste du libelle passe par tt() : ce morceau-la est le seul lisible. */
const anzahlAusKnopf = (k) => {
  const m = /\((\d+)\)/.exec(String((k && k.text) || ""));
  return m ? Number(m[1]) : null;
};

/** Une Schicht encore DUE au sens de `offeneVon` : offen (« · ») ou pendeln
 *  (« ⏳ »). C est sur celles-la, et seulement celles-la, que la porte de la
 *  semaine travaille. */
const istFaellig = (k) => !!k && !!k.pille && (pilleIst(k.pille, "offen") || pilleIst(k.pille, "pendeln"));

/** Les cartes qui etaient dues AVANT et portent « ✓ » APRES. C est l effet
 *  propre du geste de la semaine — ni plus (`.cok` demande toute la semaine),
 *  ni moins (un clic sans erreur ne prouve rien). */
const neuGruen = (vorher, nachher) => {
  const alt = new Map((vorher.karten || []).map((k) => [k.schluessel, k]));
  return (nachher.karten || []).filter((k) => {
    const a = alt.get(k.schluessel);
    return !!a && a.baustelle === k.baustelle && a.uhrzeit === k.uhrzeit
      && istFaellig(a) && pilleIst(k.pille, "bestaetigt");
  });
};

/** Relire JUSQU A ce que le fait soit la. Un seul releve apres un clic mesure
 *  surtout le reseau du jour ; la doctrine B dit d attendre l ECRITURE, puis
 *  de relire, et de ne recharger qu ensuite. */
async function abwarten(page, lese, pruefe, ms = 15000, pas = 500) {
  const fin = Date.now() + ms;
  let lu = await lese(page);
  while (!pruefe(lu) && Date.now() < fin) {
    await warten(pas);
    lu = await lese(page);
  }
  return lu;
}
const karteAbwarten = (page, pruefe, ms = 15000, pas = 500) => abwarten(page, karteLesen, pruefe, ms, pas);
const wocheAbwarten = (page, pruefe, ms = 20000, pas = 500) => abwarten(page, wocheLesen, pruefe, ms, pas);

/** L attente complete : le fait, puis la file d ecriture, puis, en dernier
 *  ressort, un rechargement. Un fait relu SEULEMENT apres rechargement est
 *  un defaut d ecran : il se mesure, il ne se tait pas. */
async function faktAbwarten(page, o, etikett, pruefe, { ms = 15000, lese = karteLesen } = {}) {
  let lu = await abwarten(page, lese, pruefe, ms);
  if (pruefe(lu)) return { ok: true, lu, wie: "a l ecran" };
  const w = await schreibungenAbwarten(page, 60);
  if (o && o.mesure) o.mesure(`be:${etikett}:schreibungen`, w);
  lu = await abwarten(page, lese, pruefe, 8000);
  if (pruefe(lu)) return { ok: true, lu, wie: "apres la file d ecriture" };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* le rechargement est un dernier recours */ }
  await warten(1500);
  const vor = await vorbereiten(page);
  if (!vor.ok) return { ok: false, lu, wie: "rechargement", grund: vor.grund };
  lu = await abwarten(page, lese, pruefe, 10000);
  const nachReload = pruefe(lu);
  // Un fait relu SEULEMENT apres rechargement dit quelque chose de l ecran :
  // l ecriture a pris, mais la page ne s est pas rafraichie seule. On le
  // mesure a part, on ne le tait pas, et on ne le compte pas comme un rouge.
  if (nachReload && o && o.mesure) o.mesure(`be:${etikett}:nur_nach_reload`, "le fait ne s est relu qu apres un rechargement de la page");
  return { ok: nachReload, lu, wie: "apres rechargement", rafraichissement_manque: nachReload };
}

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (frage / Bestaetigen.jsx)
// ------------------------------------------------------------

/** LES DEUX CHAMPS DE LA BOITE, SEPARES SANS UN MOT DE LANGUE.
 *  Bestaetigen.jsx rend jusqu a DEUX `.inp.frage-voll` dans deux `.frage-blk`,
 *  et le bloc du MOTIF vient toujours AVANT celui du MOT :
 *    . le motif (`eingabe`) est un `textarea` quand `eingabe.mehrzeilig`,
 *      sinon un `input` NU ;
 *    . le mot (`wort`) est toujours un `input` portant
 *      `autocapitalize="characters"` (Bestaetigen.jsx:121), et son
 *      `placeholder` EST le mot a taper.
 *  Le libelle, lui, passe par tt() et la maison parle six langues : on ne
 *  juge donc jamais sur « Grund » ni sur « Pflicht ». L attribut d abord, le
 *  gras du libelle (le seul de cette boite, labelZusatz ne rend qu une chaine
 *  nue) seulement en secours. */
//  (la regle est recopiee dans chaque `evaluate` : une fonction du monde
//  Node ne traverse pas la frontiere de la page, et `eval` tomberait sous la
//  CSP de l app.)
const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box");
  if (!b) return null;
  const art = (f) => {
    if (f.tagName === "TEXTAREA") return "grund";
    if (String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters") return "wort";
    const blk = f.closest(".frage-blk");
    return blk && blk.querySelector(".frage-lbl b") ? "wort" : "grund";
  };
  const ok = b.querySelector(".m-actions .btn-prim");
  return {
    titel: n((b.querySelector(".modal-h b") || {}).textContent),
    text: n((b.querySelector(".frage-t") || {}).textContent),
    details: n((b.querySelector(".frage-det") || {}).textContent),
    felder: [...b.querySelectorAll(".frage-voll")].map((f, rang) => ({
      rang,
      tag: f.tagName,
      art: art(f),
      wort: art(f) === "wort",
      leer: !String(f.value || "").trim(),
      label: n((f.closest(".frage-blk") && f.closest(".frage-blk").querySelector(".frage-lbl") || {}).textContent),
    })),
    ok_text: n(ok && ok.innerText),
    ok_zu: !!(ok && ok.disabled),
    // Le titre du bouton ferme NOMME ce qui manque (Bestaetigen.jsx:146-149) :
    // le mot a taper, ou le champ obligatoire vide. C est la phrase qu un
    // rouge doit citer au lieu de deviner.
    ok_titel: n(ok && ok.getAttribute("title")),
  };
});

async function frageAbwarten(page, sekunden = 8) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const f = await frageLesen(page);
    if (f) return f;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Remplir la boite, TOUS ses champs, quels qu ils soient :
 *   . le champ du MOT recoit le mot lui-meme, RECOPIE de l ecran (son
 *     `placeholder` EST le mot, Bestaetigen.jsx:124 ; son libelle le porte en
 *     gras en secours) — on ne devine ni la langue ni le mot ;
 *   . le champ du MOTIF recoit `text`, c est-a-dire la trace du lot.
 *  Les deux peuvent coexister (Notation, Fuhrpark Fahrzeug, et toute boite
 *  qui gagnerait le motif en gardant son mot) : on ne remplit donc jamais
 *  « le champ », toujours CHAQUE champ, selon sa nature.
 *
 *  Ces champs sont CONTROLES par React : poser `.value` ne suffit pas, l etat
 *  du composant ne bouge pas et `frei` reste faux. On passe par le setter
 *  natif du prototype puis un `input` qui bouillonne (meme geste que
 *  `feldSetzen`, _rz-el-gemeinsam.mjs:177). */
const frageFuellen = (page, text) => page.evaluate(({ text }) => {
  const b = document.querySelector(".modal.frage-box");
  if (!b) return { ok: false, grund: "la boite de la maison (.frage-box) n est plus a l ecran" };
  const art = (f) => {
    if (f.tagName === "TEXTAREA") return "grund";
    if (String(f.getAttribute("autocapitalize") || "").toLowerCase() === "characters") return "wort";
    const blk = f.closest(".frage-blk");
    return blk && blk.querySelector(".frage-lbl b") ? "wort" : "grund";
  };
  const setzen = (el, v) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus(); setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return String(el.value || "");
  };
  const gefuellt = [];
  for (const f of [...b.querySelectorAll(".frage-voll")]) {
    const welche = art(f);
    let wert = text;
    if (welche === "wort") {
      const blk = f.closest(".frage-blk");
      const fett = blk && blk.querySelector(".frage-lbl b");
      wert = String(f.getAttribute("placeholder") || (fett && fett.textContent) || "").trim();
      if (!wert) { gefuellt.push({ art: welche, tag: f.tagName, ok: false, grund: "le mot a taper n est lisible ni dans le placeholder ni dans le gras du libelle" }); continue; }
    }
    const zurueck = setzen(f, wert);
    gefuellt.push({ art: welche, tag: f.tagName, ok: zurueck === String(wert), wert: String(wert).slice(0, 60) });
  }
  return { ok: true, gefuellt, grund_felder: gefuellt.filter((g) => g.art === "grund").length, wort_felder: gefuellt.filter((g) => g.art === "wort").length };
}, { text });

const frageOk = (page) => seiteKlickG(page, ".modal.frage-box .m-actions .btn-prim");
const frageAbbrechen = (page) => seiteKlick(page, ".modal.frage-box .m-actions .btn-ghost");

/** LA BOITE, D UN BOUT A L AUTRE : attendre, lire, remplir CE QU ELLE DEMANDE,
 *  relire, puis valider. Un seul chemin pour tous les gestes du lot, afin
 *  qu un champ nouveau (le motif devenu Pflicht, 23.09) n oblige pas a
 *  retoucher chaque geste.
 *
 *  ON NE CONTOURNE RIEN. Si le bouton reste FERME apres qu on a rempli tout
 *  ce que la boite montre, c est un FAIT, pas un obstacle : on le rend, en
 *  nommant les champs restes vides et le titre du bouton ferme (qui dit
 *  lui-meme ce qui manque, Bestaetigen.jsx:146-149). On ne clique pas un
 *  bouton `disabled` — `seiteKlick` refuse d ailleurs de le faire — et on
 *  n appelle jamais la porte du magasin par-dessus l ecran. */
async function frageBeantworten(page, text, { sekunden = 8 } = {}) {
  const boite = await frageAbwarten(page, sekunden);
  if (!boite) return { ok: false, keine_box: true, grund: "aucune boite de la maison (.modal.frage-box) ne s est ouverte" };
  const zu_ohne_eingabe = boite.ok_zu;
  const f = await frageFuellen(page, text);
  if (!f.ok) return { ok: false, boite, grund: f.grund };
  // Le bouton se rouvre au RENDU suivant de React, pas au `dispatchEvent`.
  await warten(300);
  const nach = await frageLesen(page);
  if (!nach) return { ok: false, boite, gefuellt: f.gefuellt, grund: "la boite s est refermee pendant la saisie, sans qu aucun bouton ait ete clique" };
  if (nach.ok_zu) {
    const leer = nach.felder.filter((x) => x.leer).map((x) => `${x.art} (${x.tag.toLowerCase()}, libelle « ${x.label} »)`);
    return {
      ok: false, boite, nach, zu_ohne_eingabe, gefuellt: f.gefuellt, bleibt_zu: true,
      grund: `le bouton « ${nach.ok_text} » de la boite « ${nach.titel} » reste FERME apres avoir rempli tout ce qu elle montre (${f.gefuellt.length} champ(s) : ${f.gefuellt.map((g) => g.art).join(" + ") || "aucun"}). Champ(s) encore vide(s) : ${leer.join(" ; ") || "aucun"}. Le bouton dit lui-meme ce qui manque : « ${nach.ok_titel || "(aucun titre)"} ». Aucun clic n est force sur un bouton desactive`,
    };
  }
  const klick = await frageOk(page);
  if (!klick.ok) return { ok: false, boite, nach, zu_ohne_eingabe, gefuellt: f.gefuellt, grund: `le bouton « ${nach.ok_text} » de la boite « ${nach.titel} » est ouvert mais ne se clique pas : ${klick.grund}` };
  return {
    ok: true, boite, nach, klick, gefuellt: f.gefuellt, spur_gesetzt: text,
    zu_ohne_eingabe,               // la preuve du Pflicht : ferme tant que rien n est saisi
    knopf_nach_eingabe: nach.ok_text,
  };
}

/** AUCUN verdict ne se rend sous une boite restee ouverte. Un `.modal-bg`
 *  oublie avale les clics de TOUS les gestes suivants du lot, et le lot part
 *  en rouges de cascade sans que rien ne nomme la vraie cause. On regarde, on
 *  annule ce qui s annule (le bouton fantome d une boite est son « Abbrechen »
 *  : il n ecrit rien), et on le DIT dans le rapport. */
async function modalRaeumen(page) {
  const da = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const bg = document.querySelector(".modal-bg");
    if (!bg) return null;
    const m = bg.querySelector(".modal");
    return {
      frage: !!(m && m.classList.contains("frage-box")),
      titel: n((m && m.querySelector(".modal-h b") || {}).textContent) || null,
      abbrechen_da: !!(m && m.querySelector(".m-actions .btn-ghost")),
    };
  }).catch(() => null);
  if (!da) return null;
  let ab = { ok: false, grund: "aucun bouton « Abbrechen » dans cette boite" };
  if (da.abbrechen_da) ab = await seiteKlick(page, ".modal-bg .modal .m-actions .btn-ghost").catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 120) }));
  await warten(500);
  const bleibt = await page.evaluate(() => !!document.querySelector(".modal-bg")).catch(() => true);
  return { gefunden: da, abgebrochen: ab.ok, bleibt };
}

// ------------------------------------------------------------
//  LE FIL DE LA DISPOSITION (relecture des messages)
// ------------------------------------------------------------

/** Trois messages de ce lot ne laissent AUCUNE trace sur la carte : ils
 *  partent dans `state:msgs`. Leur seule relecture cote Mitarbeiter est le
 *  fil « Disposition » de l onglet Chat, et c est la qu on va la chercher :
 *  un toast n est pas une preuve, il passe. */
async function dispoFilOeffnen(page) {
  const ok = await page.evaluate(() => {
    // 01.10.2026 (clause 310) : par l ANCRE ; le rang 2 est « Stunden » depuis
    // que « Heute » est entre en tete de la barre (30.09).
    const t = document.querySelector('nav.tabbar button[data-anker="ma-tab-chat"]');
    if (!t) return { ok: false, grund: "aucun onglet Chat (nav.tabbar, ancre « ma-tab-chat »)" };
    if (!t.classList.contains("on")) t.click();
    return { ok: true };
  });
  if (!ok.ok) return ok;
  await warten(900);
  const seg = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".seg2.wide button")];
    if (b.length < 2) return { ok: false, grund: `le fil de la Disposition n est pas offert (${b.length} segment(s) dans .seg2.wide)` };
    if (!b[1].classList.contains("on")) b[1].click();
    return { ok: true };
  });
  if (!seg.ok) return seg;
  await warten(700);
  return { ok: true };
}

/** La bulle qui porte `marqueur`, attendue jusqu au plafond. Rend la bulle
 *  ET les dernieres bulles du fil, pour qu un rouge dise ce qu il a vu. */
async function blaseAbwarten(page, marqueur, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const lu = await page.evaluate((m) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const alle = [...document.querySelectorAll(".bubbles .bub")].map((b) => ({
        text: n((b.querySelector(".bub-t") || {}).innerText),
        marke: n((b.querySelector(".bub-m") || {}).innerText),
        meins: b.classList.contains("me"),
      }));
      return { treffer: alle.find((b) => b.text.includes(m)) || null, letzte: alle.slice(-4), anzahl: alle.length };
    }, marqueur);
    if (lu.treffer) return { ok: true, ...lu };
    if (Date.now() > fin) return { ok: false, ...lu };
    await warten(600);
  }
}

/** Poser le message, puis le relire dans le fil, puis revenir au Plan. */
async function imFilPruefen(page, marqueur, sekunden = 20) {
  const fil = await dispoFilOeffnen(page);
  if (!fil.ok) return { ok: false, letzte: [], anzahl: 0, grund: fil.grund };
  const b = await blaseAbwarten(page, marqueur, sekunden);
  // On revient au Plan par le meme chemin que les autres gestes : l onglet
  // seul ne suffit pas si la semaine affichee a bouge entre temps.
  await vorbereiten(page);
  return b;
}

// ------------------------------------------------------------
//  LE TRI-ETAT GRISE : ATTENDRE, NE JAMAIS FORCER
// ------------------------------------------------------------

/** Les boutons du tri-etat de la carte du jour et celui de la semaine qui
 *  sont grises A CET INSTANT. On exclut le `.solid` (il est ferme par le
 *  motif vide, :140, pas par busy) et le bouton inerte « Diese Woche keine
 *  Einsätze » (App.jsx:14656, toujours `disabled`, sans compteur). */
const bstGesperrtLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const k = document.querySelector(".mday.today .mcard");
  const knoepfe = k ? [...k.querySelectorAll(".bst-row button, .bst-form button.bst-later")] : [];
  const cbtn = document.querySelector(".cbar button.cbtn");
  if (cbtn && /\(\d+\)/.test(cbtn.innerText || "")) knoepfe.push(cbtn);
  return knoepfe.filter((b) => b.disabled).map((b) => `${n(b.className)} (« ${n(b.innerText)} »)`);
});

/** Attendre que le tri-etat se LIBERE. `bstBusy` retombe au retour de
 *  l ecriture (App.jsx:14301, 14313) : on attend d abord la file d ecriture
 *  (c est elle que bstBusy attend), puis on relit les boutons jusqu au cap.
 *  Rien n est force : un bouton encore grise au bout de la patience est
 *  rendu tel quel, avec son libelle, pour que le verdict le nomme. */
async function bstFreiAbwarten(page, o, etikett, sekunden = 45) {
  const t0 = Date.now();
  const dauer = () => Math.round((Date.now() - t0) / 100) / 10;
  let gesperrt = await bstGesperrtLesen(page).catch(() => []);
  if (!gesperrt.length) return { ok: true, sekunden: 0, gesperrt };
  const w = await schreibungenAbwarten(page, sekunden);
  if (o && o.mesure) o.mesure(`be:${etikett}:schreibungen`, w);
  while (Date.now() - t0 < sekunden * 1000) {
    gesperrt = await bstGesperrtLesen(page).catch(() => []);
    if (!gesperrt.length) return { ok: true, sekunden: dauer(), gesperrt, schreibungen: w };
    await warten(500);
  }
  return { ok: false, sekunden: dauer(), gesperrt, schreibungen: w };
}

/** Quand le tri-etat reste grise par une ecriture qui ne rend pas la main,
 *  c est la PAGE entiere qui est empoisonnee : tous les gestes suivants du
 *  lot liraient des boutons fermes et rendraient des rouges de cascade sans
 *  nommer la cause (tour 2 du 17.09 : quatre gestes d affilee). Comme pour
 *  une boite oubliee (modalRaeumen), on nettoie — un rechargement, seul
 *  geste qui remette `bstBusy` a faux — et on le DIT dans le rapport. La
 *  pastille relue apres rechargement dit en plus si l ecriture en vol avait
 *  pris ou non. Le verdict du geste, lui, ne change pas : il reste rouge. */
async function seiteErneuern(page) {
  const w = await schreibungenAbwarten(page, 30);
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* dernier recours, on relit ce qu on peut */ }
  await warten(1500);
  const vor = await vorbereiten(page);
  const lu = vor.ok ? await karteLesen(page) : null;
  return { schreibungen_vor_reload: w, plan_erreicht: vor.ok, pille_nach_reload: lu && lu.bst_pille, knoepfe_nach_reload: lu && lu.bst_knoepfe };
}

// ------------------------------------------------------------
//  LES PRECONDITIONS QUI SE FABRIQUENT A L ECRAN
//
//  « A l ecran » ne veut pas dire « a tout prix » : une precondition ne se
//  fabrique que tant qu elle n efface rien. Ce qui ne peut pas s obtenir sans
//  defaire une reponse du monde ne se fabrique PAS, et le geste rend BLOCKED.
// ------------------------------------------------------------

/** Mettre la Schicht du jour dans l etat voulu par le tri-etat, en passant
 *  par les memes boutons qu un homme. C est la regle du lot : une
 *  precondition se fabrique A L ECRAN, jamais par la base.
 *
 *  UNE SEULE PORTE EST FERMEE : sortir d une pastille « ✕ ». Le tri-etat ne
 *  rend la bascule du refus que si `st !== "abgelehnt"` (SchichtBestaetigung
 *  .jsx:119), donc TOUT chemin qui quitte un refus passe par « ✓ Bestätigen »
 *  et efface son motif — le seul texte que `.bst-grund` montre, celui sur
 *  lequel la Disposition cherche un remplacant — en prevenant l Einsatzleitung
 *  et en faisant bouger les « bestätigte Minuten » de la paie. On ne quitte
 *  donc un refus que si c est le NOTRE : `meineAblehnung` porte la marque de
 *  ce lancement, et elle doit se relire dans `.bst-grund`. Sinon : refus net,
 *  avec son motif, et l appelant rend BLOCKED.
 */
async function tristatSetzen(page, o, zustand, { grund = null, meineAblehnung = null } = {}) {
  const schritte = [];
  let lu = await karteLesen(page);
  if (!lu.gefunden) return { ok: false, grund: lu.grund, lu };
  if (pilleIst(lu.bst_pille, zustand)) return { ok: true, schon: true, lu };

  // Chaque clic attend d abord que le tri-etat soit LIBRE : la reponse
  // precedente (souvent celle qu on vient de poser) tient `bstBusy` jusqu au
  // retour de son ecriture, et la pastille bouge avant ce retour. Un bouton
  // encore grise apres la patience se nomme (BUSY_GRUND) et se marque
  // `busy:true`, pour que l appelant sache que la page est a nettoyer.
  const klickFrei = async (sel, was) => {
    const frei = await bstFreiAbwarten(page, o, `tristat-${zustand}`);
    if (!frei.ok) return { ok: false, busy: true, grund: `« ${sel} » reste grise apres ${frei.sekunden} s (${frei.gesperrt.join(" ; ")}) : ${BUSY_GRUND}`, was };
    const c = await karteKlickG(page, sel);
    if (!c.ok && /desactive/.test(String(c.grund))) c.busy = true;
    return { ...c, was };
  };

  if (pilleIst(lu.bst_pille, "abgelehnt")) {
    const meins = !!(meineAblehnung && String(lu.bst_grund || "").includes(meineAblehnung));
    if (!meins) {
      return {
        ok: false, lu, fremd: true,
        grund: `la Schicht du jour porte un REFUS qui n est pas celui de ce lancement (pastille « ${lu.bst_pille} », motif « ${lu.bst_grund} »). En sortir passerait obligatoirement par « ✓ Bestätigen » (la bascule « ✕ » n est pas rendue sur un refus) : le motif serait efface, l Einsatzleitung prevenue, et les « bestätigte Minuten » de la paie changees. Cette recette ne defait pas une reponse du monde`,
      };
    }
  }

  // Notre propre refus : on en sort par « ✓ », seul chemin offert.
  if (pilleIst(lu.bst_pille, "abgelehnt") && zustand !== "bestaetigt") {
    const c = await klickFrei(".bst-row button.bst-ok", "sortir du refus par ✓");
    schritte.push(c);
    if (!c.ok) return { ok: false, busy: !!c.busy, grund: c.grund, schritte, lu };
    const r = await faktAbwarten(page, o, "tristat-aus-abgelehnt", (x) => pilleIst(x.bst_pille, "bestaetigt"));
    lu = r.lu;
    if (!r.ok) return { ok: false, grund: "la pastille ne repasse pas a « ✓ » apres le clic de sortie du refus", schritte, lu };
    if (zustand === "bestaetigt") return { ok: true, schritte, lu };
  }

  if (zustand === "bestaetigt") {
    const c = await klickFrei(".bst-row button.bst-ok", "✓ Bestätigen");
    schritte.push(c);
    if (!c.ok) return { ok: false, busy: !!c.busy, grund: c.grund, schritte, lu };
  } else {
    // ⏳ et ✕ vivent tous deux dans le volet que la bascule « ✕ » ouvre.
    if (!lu.bst_form) {
      const b = await klickFrei(".bst-row button.bst-nein", "ouvrir le volet du refus");
      schritte.push(b);
      if (!b.ok) return { ok: false, busy: !!b.busy, grund: b.grund, schritte, lu };
      await warten(400);
    }
    if (zustand === "pendeln") {
      const c = await klickFrei(".bst-form button.bst-later", "⏳ Noch unsicher");
      schritte.push(c);
      if (!c.ok) return { ok: false, busy: !!c.busy, grund: c.grund, schritte, lu };
    } else {
      const f = await page.evaluate((txt) => {
        const ta = document.querySelector(".mday.today .mcard .bst-form textarea");
        if (!ta) return { ok: false, grund: "aucun champ de motif dans le volet du refus (.bst-form textarea)" };
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
        ta.focus(); setter.call(ta, txt);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        ta.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, grund || "BE motif");
      schritte.push({ was: "saisir le motif", ...f });
      if (!f.ok) return { ok: false, grund: f.grund, schritte, lu };
      await warten(300);
      // Le `.solid` est ferme par le motif vide (:140) autant que par busy :
      // le motif vient d etre saisi, donc un refus ici est un refus de busy.
      const c = await klickFrei(".bst-form button.bst-nein.solid", "✕ Ablehnen (le vrai)");
      schritte.push(c);
      if (!c.ok) return { ok: false, busy: !!c.busy, grund: c.grund, schritte, lu };
    }
  }
  const r = await faktAbwarten(page, o, `tristat-${zustand}`, (x) => pilleIst(x.bst_pille, zustand));
  return { ok: r.ok, schritte, lu: r.lu, wie: r.wie, grund: r.ok ? undefined : `la pastille ne relit pas « ${PILLE[zustand]} » (lue : « ${r.lu && r.lu.bst_pille} »)` };
}

/** La preuve du motif Pflicht SANS RIEN ECRIRE. « ✕ Ablehnen » de la ligne
 *  n est qu une bascule locale (`setAblehnenOffen`, SchichtBestaetigung.jsx
 *  :121) : elle ouvre le volet, et le vrai refus (`button.bst-nein.solid`)
 *  y reste FERME tant que le motif est vide (`disabled={busy ||
 *  !grund.trim()}`, :140), avec sa phrase d aide (:145). On ouvre, on lit,
 *  on referme par la meme bascule, et on verifie que la pastille n a pas
 *  bouge : rien n est parti vers le depot. Sur une Schicht deja confirmee,
 *  c est la seule part du refus qu on peut prouver sans effacer la reponse
 *  du monde. Une mesure impossible (bascule grisee) se DIT, elle ne se
 *  devine pas ; elle ne fait pas non plus tomber le fait principal. */
async function pflichtOhneSchreiben(page, o) {
  const vorher = await karteLesen(page);
  if (!vorher.gefunden) return { gemessen: false, warum: vorher.grund };
  if (!vorher.bst_form) {
    const frei = await bstFreiAbwarten(page, o, "pflicht", 20);
    if (!frei.ok) return { gemessen: false, warum: `la bascule « ✕ » reste grisee (${frei.gesperrt.join(" ; ")}) : ${BUSY_GRUND}` };
    const b = await karteKlickG(page, ".bst-row button.bst-nein");
    if (!b.ok) return { gemessen: false, warum: b.grund };
  }
  const offen = await karteAbwarten(page, (x) => !!x.bst_form, 5000);
  if (!offen.bst_form) return { gemessen: false, warum: "le volet du refus (.bst-form) ne s ouvre pas apres la bascule « ✕ »" };
  const mess = {
    gemessen: true,
    volet: true,
    bouton_ferme_sans_motif: !!offen.bst_form.solid_zu,
    phrase: offen.bst_form.hinweis,
    unsicher_offert: !!offen.bst_form.later,
    rien_ecrit: "la bascule ne fait que setAblehnenOffen (SchichtBestaetigung.jsx:121) ; ni ⏳ ni ✕ n ont ete cliques",
  };
  // Refermer par la meme bascule ; on ne laisse pas un volet ouvert derriere soi.
  const zu = await karteKlickG(page, ".bst-row button.bst-nein", 0, 3);
  const nachher = await karteAbwarten(page, (x) => !x.bst_form, 5000);
  mess.volet_referme = !nachher.bst_form;
  if (!zu.ok) mess.volet_referme_warum = zu.grund;
  mess.pille_unveraendert = NORM(nachher.bst_pille) === NORM(vorher.bst_pille);
  mess.pille = nachher.bst_pille;
  return mess;
}

/** Le prologue commun a tous les gestes : la carte du jour, ou le motif exact
 *  qui explique qu il n y en ait pas. */
async function karteHolen(page) {
  const vor = await vorbereiten(page);
  if (!vor.ok) return { ok: false, lu: null, grund: `l ecran du Plan n est pas atteint : ${vor.grund}` };
  const lu = await karteLesen(page);
  if (!lu.gefunden) {
    return {
      ok: false, lu,
      grund: `aucune Schicht sur la colonne du jour : ${lu.grund}. Le Drehbuch du 07.10 pose pourtant une Schicht d Ausgleich pour M01 a M14 ; si elle manque, c est la voie 1 (rz-el-schicht) qui n a pas abouti ce jour la`,
    };
  }
  return { ok: true, lu };
}

// ============================================================
//  24.09.2026 · « Ist-Zeit erfassen » AVEC UN ECART, DANS LA FENETRE DE LA
//  SEQUENCE FINALE SEULEMENT.
//
//  POURQUOI. Le bloc « 🕒 IST-ZEITEN BESTÄTIGEN » du Cockpit de
//  l Einsatzleitung n existe que si une ligne de `state:ist` est « offen »,
//  et un seul chemin la pose : `MaPlan#saveIst`, quand les heures declarees
//  s ecartent du plan de PLUS de `istToleranz` (15 min). Hors fenetre, ce
//  lot pose volontairement les heures DU PLAN (REZEPTE §7.2 : la paie ne
//  bouge pas). Dans la fenetre, il declare les heures du plan PLUS 45 min a
//  la fin : c est la meme fiche (le salarie declare ses heures reelles), avec
//  l ecart que la fiche prevoit (« Differenz » ambre, ligne « offen »).
//  einsatzleiter-cockpit-ist-zeiten (arme) confirme ENSUITE cette ligne-la,
//  relue au carnet de la fenetre (cle `ist_offen`).
//
//  CE QUI S ECRIT, ET QUI LE REND : state:ist (la ligne), state:eventlog
//  (ist_gemeldet), state:notifv2 (la cloche a l Einsatzleitung) — dans la
//  photo A ; la RESTAURATION rend l Ist d origine de la campagne.
//  PASS : la ligne « 🕒 » relit les deux heures posees, sa pastille de
//  Differenz est ambre (un ecart, donc « offen »), et le carnet est ecrit.
// ============================================================
const plusMinuten = (hhmm, m) => {
  const x = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || ""));
  if (!x) return null;
  const t = Math.min(23 * 60 + 59, +x[1] * 60 + +x[2] + m);
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};

/*  01.10.2026 (clause 310, PLAN-42 fiche 5) : L ECART EN MINUTES NETTES, PAS
 *  BRUTES. CAUSE ETABLIE DU FAUX VERT DU 26.09.
 *
 *  La ligne relue disait « Ist: 08:00–13:43 · bestätigt · DIFFERENZ +0:45 ».
 *  `saveIst` (App.jsx l.17633 a 17636) juge en minutes NETTES :
 *  `st = |netMinutes(von,bis) - e.net| <= tol ? "ok" : "offen"`, et
 *  `netMinutes` retire la pause legale (src/lib/lohn.js l.767-770,
 *  PAUSENREGEL l.650 : 30 min des 5 h brutes, 45 des 9 h, 60 des 10 h). Le
 *  plan 08:00–12:58 fait 4 h 58 brutes, sans pause ; 08:00–13:43 en fait
 *  5 h 43, donc 30 min de pause : 5 h 13 nettes, quinze minutes de plus que
 *  le plan. Quinze ne depasse pas `istToleranz` (15) : la ligne est entree
 *  « ok », automatiquement confirmee, et la pastille ambre (qui compare les
 *  heures BRUTES, `istAbweichung`) a fait croire a un ecart ouvert.
 *  L ecart pose est donc de DEUX HEURES : meme si la pause saute du pire palier
 *  au pire palier (0 a 60 min), il reste 60 min nettes au-dessus du plan. Et
 *  le PASS exige la ligne « offen », lue par sa forme (`ist.status`). */
export const IST_ECART_MIN = 120;
const PAUSE_STANDARD = [{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }];
/** Le net d une plage selon la regle de pause par defaut de l app (lohn.js),
 *  pour `lu` seulement : le staging peut porter sa propre regle. */
export function nettoMinuten(von, bis, regel = PAUSE_STANDARD) {
  const m = (t) => { const x = /^(\d{1,2}):(\d{2})$/.exec(String(t || "")); return x ? +x[1] * 60 + +x[2] : null; };
  const a = m(von), b = m(bis);
  if (a == null || b == null) return null;
  let d = b - a; if (d < 0) d += 1440;
  let p = 0; for (const r of regel) if (d / 60 >= r.h) p = r.min;
  return Math.max(0, d - p);
}

async function istOffenSaeen(page, o, fenster) {
  const start = await karteHolen(page);
  if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
  const paar = (s) => /(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/.exec(String(s || ""));
  const plan = paar(start.lu.uhrzeit);
  if (!plan) return { statut: "BLOCKED", lu: start.lu, grund: `l horaire de la carte du jour ne se lit pas (« ${start.lu.uhrzeit} ») : l ecart ne se calcule pas` };
  const von = plan[1];
  const bis = plusMinuten(plan[2], IST_ECART_MIN);
  const ohneDeckel = (() => { const x = /^(\d{1,2}):(\d{2})$/.exec(plan[2]); return x ? +x[1] * 60 + +x[2] + IST_ECART_MIN <= 23 * 60 + 59 : false; })();
  if (!bis || !ohneDeckel) return { statut: "BLOCKED", lu: start.lu, grund: `la fin du plan (« ${plan[2]} ») ne laisse pas ${IST_ECART_MIN} min d ecart avant minuit` };
  const netto = { plan: nettoMinuten(plan[1], plan[2]), ist: nettoMinuten(von, bis) };
  const name = await page.evaluate(() => String((document.querySelector(".ma-name") || {}).innerText || "").replace(/\s+/g, " ").trim()).catch(() => "");
  const notiz = fensterNotizLesen(fenster.sha, "ist_offen");
  const lu0 = { schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag }, name, gesetzt_soll: `${von}-${bis}`,
    netto_nach_standardpause: { ...netto, differenz: netto.plan != null && netto.ist != null ? netto.ist - netto.plan : null },
    fenster: { photo_sha: String(fenster.sha).slice(0, 16), alter_h: fenster.alter_h } };
  const traegtEcart = (x) => !!(x && x.ist && x.ist.felder === 0 && String(x.ist.text).includes(von) && String(x.ist.text).includes(bis));
  // Le rejeu dans la meme fenetre : la ligne porte deja ces heures, et le
  // carnet les connait.
  if (notiz && notiz.von === von && notiz.bis === bis && traegtEcart(start.lu)) {
    if (start.lu.ist.status !== "offen") {
      return { statut: "BLOCKED", lu: { ...lu0, wiedergelesen: true, ist_zeile: start.lu.ist, carnet: notiz },
        grund: `la ligne semee dans cette fenetre (${von}-${bis}) n est plus « offen » (statut lu par sa forme : « ${start.lu.ist.status || "illisible"} ») : elle a ete tranchee depuis, rien a re-semer dans cette fenetre` };
    }
    return { statut: "PASS", lu: { ...lu0, wiedergelesen: true, ist_zeile: start.lu.ist, carnet: notiz } };
  }
  if (!start.lu.ist) {
    const best = await tristatSetzen(page, o, "bestaetigt");
    if (!best.ok) return { statut: "BLOCKED", lu: { ...lu0, best }, grund: `la ligne « 🕒 Ist » ne parait que sur une Schicht confirmee, et la confirmation n a pas abouti : ${best.grund}` };
  }
  let lu = await karteAbwarten(page, (x) => !!x.ist, 10000);
  if (!lu.ist) return { statut: "BLOCKED", lu, grund: "aucune ligne « 🕒 Ist » sur la carte du jour (Schicht passee ou en cours ET comptee, App.jsx `dd<=now && e.wirk.zaehlt`)" };
  const istVorher = lu.ist.text;
  const oeffnen = async () => page.evaluate(() => {
    const k = document.querySelector(".mday.today .mcard");
    const z = k && [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
    const b = z && z.querySelector("button.linkbtn");
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!(await oeffnen())) return { statut: "BLOCKED", lu: { ...lu0, ist_zeile: lu.ist }, grund: "le bouton « Zeiten erfassen » de la ligne « 🕒 » est introuvable" };
  lu = await karteAbwarten(page, (x) => !!(x.ist && x.ist.felder >= 2), 8000);
  if (!(lu.ist && lu.ist.felder >= 2)) { await oeffnen(); lu = await karteAbwarten(page, (x) => !!(x.ist && x.ist.felder >= 2), 8000); }
  if (!(lu.ist && lu.ist.felder >= 2)) return { statut: "FAIL", lu: { ...lu0, ist_zeile: lu.ist }, grund: "« Zeiten erfassen » n ouvre pas les deux champs von/bis" };
  const gesetzt = await page.evaluate(({ von, bis }) => {
    const k = document.querySelector(".mday.today .mcard");
    const z = [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
    const f = z ? [...z.querySelectorAll("input.w-zeit")] : [];
    if (f.length < 2) return { ok: false, grund: `${f.length} champ(s) d heure au lieu de deux` };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    [[f[0], von], [f[1], bis]].forEach(([el, v]) => {
      el.focus(); setter.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    });
    return { ok: true, von: f[0].value, bis: f[1].value };
  }, { von, bis });
  if (!gesetzt.ok) return { statut: "FAIL", lu: lu0, grund: `les heures ne se saisissent pas : ${gesetzt.grund}` };
  const speichern = await page.evaluate(() => {
    const k = document.querySelector(".mday.today .mcard");
    const z = [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
    const b = z && z.querySelector(".ist-form button.linkbtn");
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!speichern) return { statut: "FAIL", lu: lu0, grund: "aucun bouton « speichern » dans le formulaire des heures" };
  const ausgang = await (async () => {
    const fin = Date.now() + 240000;
    for (;;) {
      const b = await frageLesen(page);
      if (b) return { was: "frage", boite: b };
      const x = await karteLesen(page);
      if (traegtEcart(x) && NORM(x.ist.text) !== NORM(istVorher)) return { was: "zeile", lu: x };
      if (Date.now() >= fin) return { was: "nichts", lu: x };
      await warten(700);
    }
  })();
  if (ausgang.was === "frage") {
    await frageAbbrechen(page);
    await modalRaeumen(page);
    return { statut: "BLOCKED", lu: { ...lu0, boite: ausgang.boite },
      grund: `le mois de cette Schicht est CLOS : l ecran ouvre « ${ausgang.boite.titel} » (Klärung de paie). Rien n a ete ecrit ; le Vorspiel du conducteur doit rouvrir le mois de l horloge` };
  }
  if (ausgang.was !== "zeile") {
    return { statut: "FAIL", lu: { ...lu0, ist_zeile: ausgang.lu && ausgang.lu.ist, ist_vorher: istVorher },
      grund: `la ligne « 🕒 Ist » ne relit pas les heures posees (${von}-${bis}) en 240 s` };
  }
  const chip = ausgang.lu.ist.chip || null;
  const ambre = !!(chip && /amber/.test(chip.klassen || ""));
  const w = await schreibungenAbwarten(page, 240);
  // LE FAIT DE LA SEMENCE : la ligne « offen » (« wird geprüft »), seule a
  // ouvrir le bloc « 🕒 IST-ZEITEN BESTÄTIGEN » du Cockpit. Une pastille ambre
  // ne le prouve pas (elle compare les heures brutes) : c est le faux vert du
  // 26.09. Une ligne « bestätigt » n est pas un defaut de l app (la porte a
  // juge en net, dans la tolerance) : la semence n a pas pose sa precondition.
  const status = ausgang.lu.ist.status || null;
  if (status !== "offen") {
    return { statut: "BLOCKED", lu: { ...lu0, ist_zeile: ausgang.lu.ist, differenz_chip: chip, schreibungen: w },
      grund: `les heures ${von}-${bis} sont relues, mais la ligne est « ${status || "illisible"} » et non « offen » (wird geprüft) : `
        + `l ecart net (${lu0.netto_nach_standardpause.differenz ?? "?"} min selon la regle de pause par defaut) reste dans la tolerance du staging (stammdaten.istToleranz, ou une regle de pause propre). `
        + "Le Cockpit de l Einsatzleitung ne montrera rien ; la ligne d Ist ecrite est rendue par la restauration de la photo A" };
  }
  if (!ambre) {
    return { statut: "FAIL", lu: { ...lu0, ist_zeile: ausgang.lu.ist, schreibungen: w },
      grund: `les heures ${von}-${bis} sont relues, mais la pastille de Differenz n est pas ambre (« ${chip ? `${chip.text} · ${chip.klassen}` : "absente"} ») : l ecart de 45 min ne se lit pas` };
  }
  const n = fensterNotizSchreiben(fenster.sha, "ist_offen", { name, von, bis, baustelle: start.lu.baustelle, tag: start.lu.tag, gesetzt_am: new Date().toISOString() });
  return { statut: "PASS", lu: { ...lu0, ist_vorher: istVorher, ist_zeile: ausgang.lu.ist, ist_status: status, differenz_chip: chip, schreibungen: w, carnet: n,
    restauration: "state:ist (l Ist d origine de la campagne), state:eventlog et state:notifv2 reviennent a la photo A" } };
}

// ============================================================
//  LA TABLE DES GESTES
//
//  L ordre d execution est celui du plan (par page du PDF) : bestätigen,
//  ganze Woche, Ist-Zeit, LN, Anwesenheit, Sakra, Problem, Absage, PSA,
//  Notfall. Chaque geste fabrique lui-meme ce dont il a besoin QUAND cela ne
//  coute rien au monde, pour qu un rejeu d une seule ancre (`--anker`) reste
//  jouable ; quand la precondition ne s obtient qu en defaisant une donnee
//  trouvee (une reponse au tri-etat, un Leistungsnachweis, une Ist-Zeit deja
//  declaree), le geste ne la fabrique pas.
//
//  REJEU (17.09). Ces recettes se rejouent sur le MEME monde, tour apres
//  tour. Le tour 2 a rendu quatre rouges d une seule cause : le fait que le
//  geste voulait poser etait DEJA a l ecran (la Schicht du jour confirmee
//  par le tour d avant, son Ist declaree, son LN depose puis verifie) et la
//  recette, au lieu de le relire, tentait de le reposer — elle a d abord
//  DEFAIT la confirmation (⏳), puis s est cassee sur des boutons grises par
//  l ecriture qu elle venait elle-meme de declencher. Regle desormais, pour
//  chaque geste : AVANT de cliquer, lire l etat de la Schicht visee.
//   . Le fait est deja la (pastille « ✓ », ligne « 🕒 » avec ses heures,
//     LN depose ou verifie, semaine signee) : on ne re-clique pas, on le
//     RELIT — texte exact, pastille, heures — et on rend PASS sur cette
//     relecture, en disant dans `lu` qu il vient d un tour precedent ou de
//     la campagne, et si la recette reconnait sa propre marque. Un fait relu
//     prouve la fonction ; un fait repose par-dessus lui-meme ne prouverait
//     rien de plus, et toucherait une donnee du monde (ordre du 13.09).
//   . Le fait n est PAS la et le bouton est grise : c est l application.
//     FAIL, avec la condition du composant qui le grise (BUSY_GRUND), jamais
//     un PASS de complaisance — et jamais un clic force.
//   . Le fait n est pas la et le bouton est libre : on joue, comme avant.
//  Seul `mitarbeiter-sakra-team` reste, par construction, a la merci du
//  monde : sans Sakra dans le Kasten du jour, il n y a rien a relire.
// ============================================================
export const GESTE = {

  // ------------------------------------------------------------
  //  Plan › Schicht bestätigen / unsicher / ablehnen
  //
  //  Les TROIS reponses du tri-etat se jouent et se relisent, dans l ordre
  //  qui les rend toutes atteignables : ⏳ (le volet du refus l offre), puis
  //  ✕ (avec son motif Pflicht, dont on prouve d abord qu il ferme le
  //  bouton), puis ✓ (qui remet la Schicht dans son etat juste). Sur le
  //  chemin vert la carte finit donc « bestätigt », comme la journee d un
  //  homme qui a repondu ; un FAIL apres l etape (2) la laisse sur le refus
  //  que CETTE recette vient de poser, motif marque a son nom — c est sa
  //  propre trace, pas une reponse du monde effacee.
  //
  //  Le refus pose ici porte la marque du lancement, et c est elle qui
  //  autorise l etape (3) a en sortir : un refus TROUVE sur la carte, lui,
  //  arrete le geste des l arrivee (BLOCKED), parce qu on ne quitte un refus
  //  qu en passant par « ✓ », donc en effacant son motif.
  //
  //  REJEU. Quatre etats a l arrivee, quatre chemins :
  //   (A) « ✓ » : le fait de la fiche est deja a l ecran (un tour precedent
  //       ou la campagne l a pose). On ne re-clique pas — depuis « ✓ » le
  //       seul bouton rendu est « ✕ » (:113/:119), donc rejouer, c est
  //       d abord DEFAIRE la confirmation du monde. On RELIT : la pastille,
  //       la coherence du composant avec st === "bestaetigt" (« ✓ Bestätigen »
  //       absent, « ✕ Ablehnen » present, aucun motif), la ligne « 🕒 » qui
  //       n existe que si la porte de confirmation est ouverte (wirk.zaehlt,
  //       App.jsx:14575), la barre du bas ; et on prouve le Pflicht du motif
  //       sans rien ecrire (pflichtOhneSchreiben). Si la seconde pastille dit
  //       « in Vertretung », ce n est pas SA reponse : BLOCKED, on ne la
  //       recouvre pas.
  //   (B) « ✕ » portant NOTRE marque (BE-ABL-) : un tour precedent s est
  //       arrete entre le refus et la confirmation. C est notre trace, on en
  //       sort par « ✓ » et on relit la confirmation.
  //   (C) « ✕ » du monde : BLOCKED, comme avant.
  //   (D) « · », « ⏳ », « ⚠ » : les trois reponses, comme avant — mais
  //       chaque clic attend que le tri-etat soit libre (bstFreiAbwarten), et
  //       un tri-etat qui ne se libere pas est nomme, puis la page est
  //       rechargee pour ne pas empoisonner les gestes suivants.
  // ------------------------------------------------------------
  "mitarbeiter-schicht-bestaetigen": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    const schicht = { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, funktion: start.lu.funktion, tag: start.lu.tag };

    // (A) LE FAIT EST DEJA A L ECRAN.
    if (pilleIst(start.lu.bst_pille, "bestaetigt")) {
      if (start.lu.bst_vertretung) {
        return {
          statut: "BLOCKED", lu: start.lu,
          grund: `la Schicht du jour est confirmee, mais PAR UN AUTRE : la seconde pastille dit « ${start.lu.bst_vertretung} » (stellvertretend, SchichtBestaetigung.jsx:102-107, §3.4). Ce n est pas la reponse du Mitarbeiter que la fiche decrit, et la reposer lui-meme obligerait a passer d abord par « ✕ » (seul bouton rendu sur « ✓ », :113/:119), donc a effacer une signature de l Einsatzleitung (ordre du 13.09)`,
        };
      }
      // Coherence du composant avec st === "bestaetigt".
      const okFehlt = !start.lu.bst_knoepfe.some((b) => /\bbst-ok\b/.test(b.klassen));
      const neinDa = start.lu.bst_knoepfe.some((b) => /\bbst-nein\b/.test(b.klassen));
      const grundLeer = !start.lu.bst_grund;
      const pflicht = await pflichtOhneSchreiben(page, o);
      const nach = await karteLesen(page);
      const bleibt = pilleIst(nach.bst_pille, "bestaetigt");
      const koharent = okFehlt && neinDa && grundLeer && bleibt;
      const w = await schreibungenAbwarten(page, 30);
      return {
        statut: koharent ? "PASS" : "FAIL",
        lu: {
          schicht,
          herkunft: "la confirmation etait deja a l ecran AVANT tout clic de ce tour : posee par un tour precedent de cette recette (etape 3 du chemin vert) ou par la campagne VT2609 ; aucune reponse n a ete reposee, rien recouvert (ordre du 13.09). La pastille ne porte aucune marque : on ne peut pas dire lequel des deux, et le fait prouve la fonction quand meme",
          pille_relue: start.lu.bst_pille,
          in_vertretung: start.lu.bst_vertretung || "non (aucune seconde pastille : la reponse est la sienne)",
          komponente_koharent: {
            bestaetigen_knopf_abwesend: okFehlt,   // :113 — « ✓ » n est plus rendu sur bestaetigt
            ablehnen_knopf_da: neinDa,             // :119 — « ✕ » l est encore
            kein_motiv: grundLeer,                 // :111 — .bst-grund seulement sur abgelehnt / stellvertretend
            knoepfe: start.lu.bst_knoepfe,
          },
          ist_zeile_da: !!start.lu.ist,           // App.jsx:14575 — n existe que si wirk.zaehlt : porte ouverte
          ist_zeile: start.lu.ist && start.lu.ist.text,
          cbar: start.lu.cbar,
          plan_bestaetigt: start.lu.cok,
          pflicht_des_motivs: pflicht,
          pille_nach_relecture: nach.bst_pille,
          refus_nicht_gespielt: "le refus n est pas rejoue : la seule Schicht du jour porte la confirmation du monde, et la refuser l effacerait ; sa part prouvable sans ecriture (le bouton ferme tant que le motif est vide) est dans pflicht_des_motivs",
          schreibungen: w,
        },
        grund: koharent ? undefined : `la pastille dit « ✓ » mais l ecran n est pas coherent avec st === "bestaetigt" : bouton ✓ absent = ${okFehlt} (:113), bouton ✕ present = ${neinDa} (:119), motif vide = ${grundLeer} (:111), pastille inchangee apres la relecture = ${bleibt} (lue : « ${nach.bst_pille} »)`,
      };
    }

    // (B) NOTRE REFUS, D UN TOUR PRECEDENT.
    if (pilleIst(start.lu.bst_pille, "abgelehnt") && String(start.lu.bst_grund || "").includes(MEINE_ABL_MARKE)) {
      const best = await tristatSetzen(page, o, "bestaetigt", { meineAblehnung: MEINE_ABL_MARKE });
      if (!best.ok) {
        const reinigung = best.busy ? await seiteErneuern(page) : null;
        return { statut: "FAIL", lu: { start: start.lu, best, seite_erneuert: reinigung }, grund: `la sortie de notre propre refus (motif « ${start.lu.bst_grund} ») par « ✓ » n est pas relue : ${best.grund}${reinigung ? ` ; la page a ete rechargee pour les gestes suivants, pastille apres rechargement : « ${reinigung.pille_nach_reload} »` : ""}` };
      }
      const pflicht = await pflichtOhneSchreiben(page, o);
      const w = await schreibungenAbwarten(page, 60);
      return {
        statut: "PASS",
        lu: {
          schicht,
          herkunft: `la carte portait a l arrivee un refus signe de CETTE recette (marque ${MEINE_ABL_MARKE}, motif « ${start.lu.bst_grund} ») : un tour precedent s est arrete entre son etape (2) et son etape (3). C est notre trace, pas une reponse du monde ; on en est sorti par « ✓ », seul chemin rendu sur un refus (:119)`,
          pille_am_anfang: start.lu.bst_pille,
          motiv_vorher: start.lu.bst_grund,
          sortie_du_refus: best.schritte,
          pille_am_ende: best.lu.bst_pille,
          pflicht_des_motivs: pflicht,
          cbar: best.lu.cbar,
          schreibungen: w,
        },
      };
    }

    // (C) UN REFUS DU MONDE.
    if (pilleIst(start.lu.bst_pille, "abgelehnt")) {
      return {
        statut: "BLOCKED", lu: start.lu,
        grund: `la Schicht du jour porte deja un REFUS du monde (pastille « ${start.lu.bst_pille} », motif « ${start.lu.bst_grund} »). Jouer les trois reponses obligerait a en sortir par « ✓ Bestätigen » — la bascule « ✕ » n est pas rendue sur un refus (SchichtBestaetigung.jsx:119) — ce qui effacerait ce motif, previendrait l Einsatzleitung et ferait bouger les « bestätigte Minuten » de la paie. Ce geste demande une Schicht encore ouverte (« · »), « ⏳ » ou « ⚠ »`,
      };
    }

    // (D) LES TROIS REPONSES, sur une Schicht qui attend encore la sienne.
    const schritte = [];
    const zeichen = marke("ABL");
    const motif = `${zeichen} · Kundentermin verschoben`;
    // Un tri-etat qui ne se libere pas empoisonne la page : on le nomme, on
    // nettoie (seiteErneuern) et on le dit. Le verdict reste rouge.
    const rot = async (etappe, r, text) => {
      const reinigung = r && r.busy ? await seiteErneuern(page) : null;
      return { statut: "FAIL", lu: { start: start.lu, schritte, seite_erneuert: reinigung }, grund: `${text}${reinigung ? ` ; le tri-etat ne s est pas libere, la page a ete rechargee pour ne pas empoisonner les gestes suivants (pastille apres rechargement : « ${reinigung.pille_nach_reload} »)` : ""}` };
    };

    // (1) ⏳ unsicher.
    const pendeln = await tristatSetzen(page, o, "pendeln");
    schritte.push({ etappe: "unsicher", ok: pendeln.ok, schon: !!pendeln.schon, pille: pendeln.lu && pendeln.lu.bst_pille, schritte: pendeln.schritte });
    if (!pendeln.ok) return rot("unsicher", pendeln, `l etat « unsicher » n est pas relu : ${pendeln.grund}`);

    // (2) ✕ ablehnen, motif Pflicht. On PROUVE d abord le Pflicht : le volet
    //     ouvert, le bouton solide doit etre FERME tant que le motif est vide.
    //     On le mesure, on ne le clique pas : un refus sans motif n existe pas.
    //     La bascule attend que l ecriture de (1) ait rendu la main : c est
    //     elle qui tenait « ✕ Ablehnen » grise au tour 2.
    let lu = await karteLesen(page);
    if (!lu.bst_form) {
      const frei = await bstFreiAbwarten(page, o, "bestaetigen-volet");
      if (!frei.ok) return rot("volet", { busy: true }, `le volet du refus ne s ouvre pas : la bascule « ✕ Ablehnen » reste grisee apres ${frei.sekunden} s (${frei.gesperrt.join(" ; ")}) alors que la pastille dit deja « ${lu.bst_pille} » : ${BUSY_GRUND}`);
      const b = await karteKlickG(page, ".bst-row button.bst-nein");
      if (!b.ok) return rot("volet", { busy: /desactive/.test(String(b.grund)) }, `le volet du refus ne s ouvre pas : ${b.grund}`);
      await warten(400);
      lu = await karteLesen(page);
    }
    const pflicht = { volet: !!lu.bst_form, bouton_ferme_sans_motif: !!(lu.bst_form && lu.bst_form.solid_zu), phrase: lu.bst_form && lu.bst_form.hinweis };
    schritte.push({ etappe: "pflicht du motif", ...pflicht });
    const abgelehnt = await tristatSetzen(page, o, "abgelehnt", { grund: motif });
    schritte.push({ etappe: "ablehnen", ok: abgelehnt.ok, pille: abgelehnt.lu && abgelehnt.lu.bst_pille, motiv_gelesen: abgelehnt.lu && abgelehnt.lu.bst_grund, schritte: abgelehnt.schritte });
    if (!abgelehnt.ok) return rot("ablehnen", abgelehnt, `le refus n est pas relu : ${abgelehnt.grund}`);
    const motivRelu = String((abgelehnt.lu && abgelehnt.lu.bst_grund) || "").includes(zeichen);
    if (!motivRelu) {
      return { statut: "FAIL", lu: { start: start.lu, schritte }, grund: `la pastille dit « ✕ » mais le motif saisi ne se relit pas dans « .bst-grund » (lu : « ${abgelehnt.lu && abgelehnt.lu.bst_grund} »)` };
    }

    // (3) ✓ bestätigen : l etat juste, et celui que la suite du lot attend.
    //     La marque du lancement est relue a l instant dans « .bst-grund » :
    //     c est NOTRE refus, et c est la seule raison qui autorise a en sortir.
    const best = await tristatSetzen(page, o, "bestaetigt", { meineAblehnung: zeichen });
    schritte.push({ etappe: "bestätigen", ok: best.ok, pille: best.lu && best.lu.bst_pille, schritte: best.schritte });
    if (!best.ok) return rot("bestaetigen", best, `la confirmation n est pas relue : ${best.grund}`);

    const w = await schreibungenAbwarten(page, 60);
    return {
      statut: "PASS",
      lu: {
        schicht,
        herkunft: "les trois reponses ont ete posees par CE tour, sur une Schicht qui attendait encore la sienne",
        pille_am_anfang: start.lu.bst_pille,
        drei_antworten: schritte,
        pflicht_des_motivs: pflicht,
        motiv_relu: abgelehnt.lu.bst_grund,
        pille_am_ende: best.lu.bst_pille,
        cbar: best.lu.cbar,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Ganze Woche bestätigen
  //
  //  Deux portes appellent le meme `wocheOk()`. Le bandeau `.bst-woche` ne
  //  parait qu a partir de DEUX Schichten dues (GanzeWocheLeiste : `sammel =
  //  anzahl >= 2`) ; le bouton de la barre du bas parait des une. La fiche
  //  nomme ce dernier dans ses Etapes, et c est lui qu on joue ; l absence du
  //  bandeau se MESURE avec le nombre de Schichten dues de la semaine, elle
  //  ne se devine pas.
  //
  //  AUCUNE PRECONDITION N EST FABRIQUEE. Rendre une Schicht « due » voudrait
  //  dire defaire une reponse deja donnee : depuis « ✕ » le seul chemin passe
  //  par « ✓ » et efface le motif du refus ; depuis « ✓ » un retour a « ⏳ »
  //  ne serait remis en place que sur le chemin vert, et un FAIL laisserait
  //  la semaine defaite. Si la semaine ne porte aucun travail pour ce bouton,
  //  le geste rend BLOCKED en nommant l etat de chaque carte.
  //
  //  L EFFET SE MESURE SUR LES SCHICHTEN DUES, pas sur `.cok` : la barre ne
  //  rend `.cok` que sous `alleGruen` (TOUTE la semaine verte), alors que la
  //  porte ne signe que les `faellige`. Le compteur du bouton — « (N) », le
  //  seul morceau non traduit de son libelle — dit combien de pastilles
  //  doivent passer au vert. `.cok` reste releve, en mesure seconde.
  //
  //  REJEU. La barre du bas (App.jsx:14652-14663) n a que cinq visages, et
  //  chacun dit ce que la semaine est :
  //   (A) `.cok` « ✓ Plan bestätigt » (:14657, alleGruen) : la semaine est
  //       signee — le fait est a l ecran, on le relit (toutes les pastilles
  //       « ✓ ») et on rend PASS sans cliquer.
  //   (B) `.cbtn` avec « (N) », libre (:14659) : N Schichten dues, on joue.
  //   (C) `.cbtn` avec « (N) », GRISE : ce bouton n est grise que par
  //       bstBusy (:14659). Le fait n est PAS a l ecran (N Schichten encore
  //       dues) ; on attend le retour de l ecriture precedente, on ne force
  //       rien, et un bouton qui reste grise est un FAIL nomme.
  //   (D) `.cbtn` SANS compteur : « Diese Woche keine Einsätze » (:14656),
  //       toujours disabled, aucune Schicht ne compte — BLOCKED du monde.
  //   (E) ni bouton ni `.cok` : que des avis (:14650-14651, 14661-14663).
  //       faellige = 0 et pas alleGruen. Si chaque carte non verte est sur
  //       un jour que la barre NOMME comme « nicht bestätigbar » (vorbei /
  //       zaehlt_nicht) et qu au moins une carte est « ✓ », la porte de la
  //       semaine n aurait RIEN a signer : la semaine est confirmee autant
  //       que le Mitarbeiter le peut — c est exactement l etat ou le chemin
  //       vert d un tour precedent la laisse (« cok_fehlt_wegen »). On la
  //       relit, PASS. Une carte non verte que la barre ne nomme pas (« ✕ »,
  //       « ⚠ ») laisse le geste BLOCKED, comme avant : on ne la defait pas.
  // ------------------------------------------------------------
  "mitarbeiter-ganze-woche": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };

    let vor = await wocheLesen(page);
    const etats = (w) => w.karten.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit} → « ${k.pille} »`);
    const gruenVon = (w) => w.karten.filter((k) => pilleIst(k.pille, "bestaetigt"));
    const herkunft = "la semaine etait deja signee AVANT tout clic de ce tour : par un tour precedent de cette recette ou par la campagne VT2609 (aucune marque ne distingue les deux) ; rien n a ete reclique, rien defait (ordre du 13.09)";

    // (A) « ✓ Plan bestätigt » : toute la semaine est verte (alleGruen).
    //     alleGruen (legacyProjektion) ne juge que les Schichten qui COMPTENT ;
    //     une carte sans pastille (storno : SchichtBestaetigung rend null) ne
    //     compte ni pour ni contre.
    if (vor.cok) {
      const nichtGruen = vor.karten.filter((k) => k.pille && !pilleIst(k.pille, "bestaetigt"));
      const gruen = gruenVon(vor);
      const stimmig = gruen.length > 0 && !nichtGruen.length;
      return {
        statut: stimmig ? "PASS" : "FAIL",
        lu: { herkunft, plan_bestaetigt: vor.cok, karten: vor.karten, gruen: gruen.length, barre: vor.cbar, cbar_hinweise: vor.hinweise, bandeau_ganze_woche: vor.woche_leiste, bouton: vor.cbtn },
        grund: stimmig ? undefined : `la barre affiche « ${vor.cok} » (alleGruen, App.jsx:14657) mais les cartes ne le disent pas : ${gruen.length} verte(s), ${nichtGruen.length} non verte(s) (${etats(vor).join(" ; ") || "aucune carte"})`,
      };
    }

    // (D) Le bouton inerte sans compteur : aucune Schicht ne compte.
    let n = anzahlAusKnopf(vor.cbtn);
    if (vor.cbtn && n == null) {
      return {
        statut: "BLOCKED", lu: { woche: vor },
        grund: `la barre ne rend que le bouton inerte « ${vor.cbtn.text} » (App.jsx:14656 : aucune Schicht de la semaine ne compte, \`!eins.some(e => e.wirk.zaehlt || e.unbestaetigt)\`). Il n y a rien a signer ni a relire. Cartes lues : ${etats(vor).join(" ; ") || "aucune"}`,
      };
    }

    // (C) Le bouton avec son compteur, GRISE : bstBusy seul (:14659).
    if (vor.cbtn && vor.cbtn.aus) {
      const frei = await bstFreiAbwarten(page, o, "ganze-woche", 45);
      vor = await wocheLesen(page);
      n = anzahlAusKnopf(vor.cbtn);
      if (vor.cok) {
        // L ecriture en vol etait une confirmation : la semaine est devenue
        // verte pendant l attente. On la relit, sans avoir clique.
        const gruen = gruenVon(vor);
        const nichtGruen = vor.karten.filter((k) => k.pille && !pilleIst(k.pille, "bestaetigt"));
        const stimmig = gruen.length > 0 && !nichtGruen.length;
        return { statut: stimmig ? "PASS" : "FAIL", lu: { herkunft: "la semaine est passee au vert pendant l attente du retour d une ecriture precedente ; rien n a ete clique par ce geste", plan_bestaetigt: vor.cok, karten: vor.karten, attente: frei }, grund: stimmig ? undefined : `« ${vor.cok} » affiche, mais ${nichtGruen.length} carte(s) non verte(s) (${etats(vor).join(" ; ")})` };
      }
      if (vor.cbtn && vor.cbtn.aus) {
        return {
          statut: "FAIL", lu: { woche: vor, attente: frei },
          grund: `« ${vor.cbtn.text} » reste grise apres ${frei.sekunden} s (${frei.gesperrt.join(" ; ")}) alors que la semaine porte encore ${n != null ? n : "?"} Schicht(en) due(s) : ${etats(vor).join(" ; ")}. Ce n est pas une semaine deja signee, c est un bouton ${BUSY_GRUND_WOCHE}`,
        };
      }
      // Libere : on joue (B). Disparu sans `.cok` : l ecriture en vol a
      // change ce qui etait du, la barre ne rend plus que des avis — (E).
    }

    // (E) Ni bouton ni `.cok` : la barre ne rend que des avis.
    if (!vor.cbtn) {
      const nennt = (k) => !!k.tagname && vor.hinweise.some((h) => String(h).toLowerCase().includes(String(k.tagname).toLowerCase()));
      const gruen = gruenVon(vor);
      const rest = vor.karten.filter((k) => !pilleIst(k.pille, "bestaetigt"));
      const unerklaert = rest.filter((k) => !nennt(k));
      if (gruen.length && !unerklaert.length) {
        return {
          statut: "PASS",
          lu: {
            herkunft,
            gelesen: "aucun bouton et aucun « ✓ Plan bestätigt » : faellige = 0 (App.jsx:14658) et pas alleGruen (:14657). Chaque carte non verte est sur un jour que la barre nomme « nicht bestätigbar » (vorbei / zaehlt_nicht, :14650-14651) : la porte de la semaine n aurait rien a signer, la semaine est confirmee autant que le Mitarbeiter le peut",
            gruen: gruen.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit} « ${k.pille} »`),
            nicht_bestaetigbar: rest.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit} « ${k.pille} » — nomme par la barre`),
            cbar_hinweise: vor.hinweise,
            barre: vor.cbar,
            plan_bestaetigt: vor.cok,
            cok_fehlt_wegen: `« ✓ Plan bestätigt » ne parait que sous alleGruen (App.jsx:14657) ; ${rest.length} carte(s) non verte(s) l en empechent, et la barre les nomme`,
            bandeau_ganze_woche: vor.woche_leiste,
            bandeau_absent_parce_que: vor.woche_leiste ? null : "GanzeWocheLeiste ne parait qu a partir de deux Schichten dues (sammel = anzahl >= 2) ; 0 due lue",
          },
        };
      }
      return {
        statut: "BLOCKED", lu: { woche: vor },
        grund: `la barre du bas n offre aucun bouton « Wochenplan bestätigen » (faellige = 0, App.jsx:14658) et pas de « ✓ Plan bestätigt » (pas alleGruen, :14657). ${gruen.length ? `${unerklaert.length} carte(s) non verte(s) que la barre ne nomme pas comme « nicht bestätigbar » : ${unerklaert.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit} « ${k.pille} »`).join(" ; ")}` : "aucune carte verte a relire"}. Cette recette ne defait pas une reponse deja donnee pour se fabriquer une Schicht due. Cartes lues : ${etats(vor).join(" ; ") || "aucune"}. Barre : « ${vor.cbar} »${vor.hinweise.length ? ` ; avis : ${vor.hinweise.join(" | ")}` : ""}`,
      };
    }

    // (B) Le bouton avec son compteur, libre : on joue.
    if (!n) {
      return {
        statut: "BLOCKED", lu: { woche: vor },
        grund: `le compteur du bouton de la semaine ne se lit pas dans « ${vor.cbtn.text} » : sans lui, on ne sait pas combien de pastilles doivent passer au vert, et le verdict ne mesurerait rien`,
      };
    }
    const faelligeVorher = vor.karten.filter(istFaellig);

    const clic = await seiteKlickG(page, ".cbar button.cbtn");
    if (!clic.ok) return { statut: "FAIL", lu: { woche: vor }, grund: `le bouton de la semaine ne se clique pas : ${clic.grund}` };

    // L effet, jamais le clic : les N Schichten dues doivent porter « ✓ ».
    const r = await faktAbwarten(page, o, "ganze-woche", (x) => neuGruen(vor, x).length >= n, { ms: 20000, lese: wocheLesen });
    const gruen = neuGruen(vor, r.lu);
    if (!r.ok) {
      const bleiben = faelligeVorher.filter((a) => !gruen.some((g) => g.schluessel === a.schluessel));
      return {
        statut: "FAIL", lu: { woche_vorher: vor, woche_nachher: r.lu, clic, neu_gruen: gruen },
        grund: `le bouton annoncait ${n} Schicht(en) a signer, ${gruen.length} pastille(s) seulement sont passees a « ✓ ». Restent dues : ${bleiben.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit}`).join(" ; ") || "aucune"}. Barre du bas : « ${r.lu && r.lu.cbar} »`,
      };
    }
    const w = await schreibungenAbwarten(page, 60);
    const nichtGruen = (r.lu.karten || []).filter((k) => k.pille && !pilleIst(k.pille, "bestaetigt"));
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        bouton_avant: vor.cbtn,
        angekuendigt: n,
        faellige_vorher: faelligeVorher,
        neu_gruen: gruen,
        barre_apres: r.lu.cbar,
        // Mesure SECONDE : `.cok` demande toute la semaine verte (alleGruen),
        // pas seulement les Schichten que ce geste a signees.
        plan_bestaetigt: r.lu.cok,
        cok_fehlt_wegen: r.lu.cok ? null : (nichtGruen.length
          ? `la semaine porte encore ${nichtGruen.length} Schicht(en) non verte(s) — ${nichtGruen.map((k) => `${k.tag} · ${k.baustelle} ${k.uhrzeit} « ${k.pille} »`).join(" ; ")} — et « ✓ Plan bestätigt » ne parait que sous alleGruen`
          : "aucune carte non verte lue, et pourtant pas de « ✓ Plan bestätigt » : a verifier a l ecran"),
        cbar_hinweise: r.lu.hinweise,
        bandeau_ganze_woche: r.lu.woche_leiste,
        bandeau_absent_parce_que: r.lu.woche_leiste ? null
          : `GanzeWocheLeiste ne parait qu a partir de deux Schichten dues (sammel = anzahl >= 2) ; ${faelligeVorher.length} due(s) lue(s) sur la semaine affichee`,
        relu: r.wie,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Ist-Zeit erfassen
  //
  //  La ligne « 🕒 Ist » n existe que si la Schicht COMPTE (wirk.zaehlt),
  //  donc seulement une fois confirmee : la precondition se fabrique ici —
  //  sauf sur une Schicht refusee, qu on ne traverse pas (voir tristatSetzen).
  //  Les heures posees sont celles du PLAN, lues sur la carte (decision du
  //  pupitre, REZEPTE §7.2) : l ecart vaut zero, la paie ne bouge pas, et
  //  l Ampel de cloture est servie. Si la boite « Monat abgeschlossen »
  //  s ouvre, on l ANNULE et on rend BLOCKED en nommant la serrure : une
  //  recette n ouvre pas une Klärung de paie sans qu on le lui demande.
  //
  //  UNE IST DEJA DECLAREE NE SE RECOUVRE PAS, ELLE SE RELIT. Deux raisons de
  //  ne pas la reposer, chacune suffisante. (1) Elle appartient au monde : la
  //  recouvrir effacerait une declaration d heures qui part au Lohn. (2) Si
  //  elle vaut deja von–bis du plan, `istMeldung` rend `neu:false` et
  //  `saveIst` n ecrit RIEN (ni setIst, ni « ist_gemeldet », ni cloche) —
  //  seul le toast part ; un PASS pris sur ce clic serait paye par une
  //  ecriture qui n a pas eu lieu (9e forme du faux vert). Mais le FAIT de la
  //  fiche — des heures reelles declarees, comptees, et leur Differenz
  //  affichee (App.jsx:14586-14589) — est A L ECRAN : on le relit tel quel et
  //  on rend PASS sur cette relecture (rejeu, 17.09). Si l Ist relue vaut
  //  exactement le plan, c est la signature de cette recette (REZEPTE §7.2,
  //  Differenz ±0:00) : tres probablement la sienne, d un tour precedent.
  //  Quand la ligne est vierge (« wie geplant », sans couple d heures), la
  //  preuve reste double : les heures posees, ET une ligne qui a CHANGE.
  //
  //  ORDRE DES LECTURES (rejeu) : on regarde la ligne « 🕒 » AVANT de toucher
  //  au tri-etat. Le tour 2 faisait l inverse — il fabriquait d abord la
  //  confirmation — et s est casse sur un bouton grise alors que la ligne,
  //  avec son Ist, etait deja la.
  // ------------------------------------------------------------
  "mitarbeiter-ist-zeit": async (page, o) => {
    // 24.09.2026 — SEQUENCE FINALE : l Ist se declare AVEC un ecart de 45 min
    // (voir `istOffenSaeen`). Sans la variable, rien ne change ici.
    const fensterI = fensterPruefen(page);
    if (fensterI.armiert) {
      if (!fensterI.ok) return { statut: "BLOCKED", lu: null, grund: `mitarbeiter-ist-zeit (sequence finale) : ${fensterI.grund}` };
      return istOffenSaeen(page, o, fensterI);
    }
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    const schicht = { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag };
    const paar = (s) => /(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/.exec(String(s || ""));
    const planPaar = paar(start.lu.uhrzeit);

    // Une Ist deja declaree se reconnait par sa STRUCTURE : la ligne porte un
    // couple d heures (`rec.von–rec.bis`, App.jsx:14586) la ou une ligne
    // vierge n affiche que le mot « wie geplant » (:14587), qui est traduit
    // et ne se cherche donc pas.
    const istRelecture = (lu, wie) => {
      const s = paar(lu.ist.text);
      const wiePlan = !!planPaar && s[1] === planPaar[1] && s[2] === planPaar[2];
      return {
        statut: "PASS",
        lu: {
          schicht,
          herkunft: `l Ist etait deja declaree ${wie} : ${wiePlan ? "elle vaut exactement les heures du plan, ce que cette recette pose (REZEPTE §7.2, Differenz ±0:00) — tres probablement la sienne, d un tour precedent" : "elle differe du plan, elle vient donc de la campagne VT2609 ou d un autre geste"} ; aucune ecriture posee par ce tour, rien recouvert (ordre du 13.09), et saveIst n aurait de toute facon rien ecrit sur des heures identiques (istMeldung.neu = false)`,
          ist_gelesen: `${s[1]}-${s[2]}`,
          plan_gelesen: planPaar ? `${planPaar[1]}-${planPaar[2]}` : null,
          wie_plan: wiePlan,
          ist_zeile: lu.ist,
          differenz_chip: lu.ist.chip,   // App.jsx:14588 — green = gleich, amber = ecart
          formulaire_ferme: lu.ist.felder === 0,
          pille_der_schicht: lu.bst_pille,
          korrektur_nach_abschluss: "non jouee : le mois de la Schicht du jour est ouvert, et la branche close ouvrirait une Klärung chez le Lohn",
        },
      };
    };
    if (start.lu.ist && paar(start.lu.ist.text)) return istRelecture(start.lu, "a l arrivee, avant tout clic de ce tour");

    // La ligne manque : elle demande une Schicht comptee (dd <= now &&
    // e.wirk.zaehlt, App.jsx:14575), donc confirmee. La precondition se
    // fabrique ici — sauf depuis un refus du monde (tristatSetzen refuse).
    if (!start.lu.ist) {
      const best = await tristatSetzen(page, o, "bestaetigt");
      if (!best.ok) {
        const reinigung = best.busy ? await seiteErneuern(page) : null;
        return {
          statut: best.busy ? "FAIL" : "BLOCKED", lu: { start: start.lu, best, seite_erneuert: reinigung },
          grund: `la ligne « 🕒 Ist » ne parait que sur une Schicht confirmee (wirk.zaehlt, App.jsx:14575), et la confirmation n a pas abouti : ${best.grund}${reinigung ? ` ; la page a ete rechargee pour les gestes suivants (pastille apres rechargement : « ${reinigung.pille_nach_reload} »)` : ""}`,
        };
      }
    }
    let lu = await karteAbwarten(page, (x) => !!x.ist, 10000);
    if (!lu.ist) {
      return {
        statut: "BLOCKED", lu,
        grund: `aucune ligne « 🕒 Ist » sur la carte du jour (pastille « ${lu.bst_pille} », horaire « ${lu.uhrzeit} ») : la ligne demande une Schicht passee ou en cours ET comptee (dd <= now && e.wirk.zaehlt, App.jsx:14575)`,
      };
    }
    // La ligne vient d apparaitre avec la confirmation, et elle porte deja
    // une Ist (ist[e.id] existait avant que la Schicht ne compte) : meme
    // relecture, meme verdict.
    if (paar(lu.ist.text)) return istRelecture(lu, "des que la ligne est apparue avec la confirmation");
    const m = planPaar;
    if (!m) return { statut: "BLOCKED", lu, grund: `l horaire de la carte ne se lit pas (« ${lu.uhrzeit} ») : impossible de poser une Ist egale au plan` };
    const [, von, bis] = m;

    const istVorher = lu.ist.text;
    // ATTENTION : DEUX lignes portent la classe `.mc-ln` (le LN et l Ist).
    // Un `.mc-ln button.linkbtn` de rang 0 tombe sur le bouton du LN, pas sur
    // « Zeiten erfassen » : on s enferme donc d abord dans la ligne « 🕒 ».
    const oeffnen2 = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
      const b = z && z.querySelector("button.linkbtn");
      if (!b) return { ok: false, grund: "aucun bouton « Zeiten erfassen » dans la ligne Ist" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, text: (b.innerText || "").trim() };
    });
    if (!oeffnen2.ok) return { statut: "BLOCKED", lu, grund: `le formulaire des heures ne s ouvre pas : ${oeffnen2.grund}` };
    lu = await karteAbwarten(page, (x) => !!(x.ist && x.ist.felder >= 2), 8000);
    if (!(lu.ist && lu.ist.felder >= 2)) {
      // Ce bouton est une BASCULE : trouve deja ouvert par un tour precedent,
      // le premier clic l a referme. On le rouvre une fois, sans rien conclure.
      await page.evaluate(() => {
        const k = document.querySelector(".mday.today .mcard");
        const z = k && [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
        const b = z && z.querySelector("button.linkbtn");
        if (b) b.click();
      });
      lu = await karteAbwarten(page, (x) => !!(x.ist && x.ist.felder >= 2), 8000);
    }
    if (!(lu.ist && lu.ist.felder >= 2)) {
      return { statut: "FAIL", lu, grund: `le clic sur « Zeiten erfassen » n a pas ouvert les deux champs von/bis (champs lus : ${lu.ist && lu.ist.felder})` };
    }

    const gesetzt = await page.evaluate(({ von, bis }) => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
      const f = z ? [...z.querySelectorAll("input.w-zeit")] : [];
      if (f.length < 2) return { ok: false, grund: `${f.length} champ(s) d heure au lieu de deux` };
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      [[f[0], von], [f[1], bis]].forEach(([el, v]) => {
        el.focus(); setter.call(el, v);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      });
      return { ok: true, von: f[0].value, bis: f[1].value };
    }, { von, bis });
    if (!gesetzt.ok) return { statut: "FAIL", lu, grund: `les heures ne se saisissent pas : ${gesetzt.grund}` };

    const speichern = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /🕒/.test(x.innerText || ""));
      const b = z && z.querySelector(".ist-form button.linkbtn");
      if (!b) return { ok: false, grund: "aucun bouton « speichern » dans le formulaire des heures" };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, text: (b.innerText || "").trim() };
    });
    if (!speichern.ok) return { statut: "FAIL", lu, grund: speichern.grund };

    // La ligne relit « 08:00–12:58 · <statut> » une fois le formulaire ferme.
    // Le tiret de l ecran est un demi-cadratin : on compare sur des chiffres.
    // Et la ligne doit avoir CHANGE : une relecture identique a l avant-geste
    // ne mesure rien (elle etait deja vraie avant le clic).
    const traegt = (x) => !!(x && x.ist && x.ist.felder === 0
      && String(x.ist.text).includes(von) && String(x.ist.text).includes(bis)
      && NORM(x.ist.text) !== NORM(istVorher));

    // DEUX sorties possibles apres « speichern », et on attend l ALTERNATIVE,
    // jamais un delai : la boite « Monat abgeschlossen » ne s ouvre qu APRES
    // un aller-retour serveur (abschlussRepository.istGeschlossen), et sur un
    // bord lent elle arrive bien au-dela de trois secondes. Une attente trop
    // courte la laissait s ouvrir DERRIERE le verdict, et le geste suivant du
    // lot commencait sous un « .modal-bg » qui avale tous ses clics.
    const ausgang = await (async () => {
      const fin = Date.now() + 30000;
      for (;;) {
        const b = await frageLesen(page);
        if (b) return { was: "frage", boite: b };
        const x = await karteLesen(page);
        if (traegt(x)) return { was: "zeile", lu: x };
        if (Date.now() >= fin) return { was: "nichts", lu: x };
        await warten(500);
      }
    })();

    // La branche du mois clos : la boite demande un motif et ouvre une
    // Klärung au Lohn. On ne la joue pas de notre propre chef.
    if (ausgang.was === "frage") {
      await frageAbbrechen(page);
      const rest = await modalRaeumen(page);
      return {
        statut: "BLOCKED", lu: { ist_zeile: lu.ist, boite: ausgang.boite, modal_geraeumt: rest },
        grund: `le mois de cette Schicht est CLOS (Monatssperre) : l ecran ouvre « ${ausgang.boite.titel} » avec motif obligatoire et ouvrirait une Klärung chez le Lohn. La boite a ete annulee, rien n a ete ecrit ; la branche « correction apres cloture » attend une decision du pupitre${rest && rest.bleibt ? ". ATTENTION : une boite reste ouverte a l ecran, les gestes suivants du lot sont a lire avec cette reserve" : ""}`,
      };
    }

    const r = ausgang.was === "zeile"
      ? { ok: true, lu: ausgang.lu, wie: "a l ecran" }
      : await faktAbwarten(page, o, "ist-zeit", traegt, { ms: 15000 });
    const zeile = r.lu && r.lu.ist ? r.lu.ist : null;
    const relu = traegt(r.lu);
    if (!relu) {
      const rest = await modalRaeumen(page);
      return {
        statut: "FAIL", lu: { ist_zeile: zeile, ist_zeile_vorher: istVorher, plan: `${von}-${bis}`, modal_geraeumt: rest },
        grund: `la ligne « 🕒 Ist » ne relit pas les heures posees (${von}-${bis}) : « ${zeile && zeile.text} » (avant le geste : « ${istVorher} »)${rest ? `. Une boite etait restee ouverte a l ecran (${JSON.stringify(rest.gefunden)}) : elle a ${rest.bleibt ? "resiste a" : "cede a"} l annulation` : ""}`,
      };
    }
    const offen = await modalRaeumen(page);
    const w = await schreibungenAbwarten(page, 60);
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        plan_gelesen: `${von}-${bis}`,
        ist_zeile_vorher: istVorher,
        ist_zeile: zeile,
        zeile_hat_sich_geaendert: NORM(zeile && zeile.text) !== NORM(istVorher),
        differenz_chip: zeile.chip,
        modal_am_ende: offen || "aucune boite restee ouverte",
        korrektur_nach_abschluss: "non jouee : le mois de la Schicht du jour est ouvert, et la branche close ouvrirait une Klärung chez le Lohn",
        relu: r.wie,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Leistungsnachweis hochladen / digital erfasst / entfernen
  //
  //  Les TROIS gestes de la fiche, dans l ordre qui les rend tous jouables :
  //  « digital erfasst ✓ » (l alternative sans piece), « entfernen » (la
  //  boite de danger avec son mot a taper), puis « hochladen » avec une
  //  vraie piece jointe. Sur le chemin vert, la carte finit avec son LN
  //  depose : c est l etat juste apres une Schicht faite, et le grand bandeau
  //  rouge s eteint.
  //
  //  LE GESTE EXIGE UNE LIGNE « fehlt » A L ARRIVEE et rend BLOCKED sinon.
  //  Il ne retire QUE le rec « digital » qu il vient de poser lui-meme : un
  //  LN trouve sur la Schicht est une piece du monde, et « entfernen »
  //  l efface definitivement — pour tous les jours de la periode a la fois,
  //  puisque `upLn` a ecrit le meme fileId sur chacun.
  //
  //  Les etats du LN se lisent par la STRUCTURE, jamais par le mot (traduit) :
  //  pas de `.wchip` et deux boutons = « fehlt » ; un `.wchip.amber` =
  //  « hochgeladen » ; un `.wchip` sans amber ni red et UN bouton = « digital
  //  erfasst » ; un `.wchip.red` avec les deux portes de depot = « abgelehnt »
  //  (un refus du LN-Management, qui ne se recouvre pas) ; une pastille sans
  //  aucun bouton = « geprüft ».
  // ------------------------------------------------------------
  "mitarbeiter-ln": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (!start.lu.ln) {
      return {
        statut: "BLOCKED", lu: start.lu,
        grund: `aucune ligne « 📄 LN » sur la carte du jour. Elle demande que l homme REPONDE du LN (darfLn : etre le Sakra de la Schicht, ou faire partie d une equipe sans Sakra) et que la Schicht soit planifiee. Lu sur la carte : Sakra « ${start.lu.sakra} », collegues « ${start.lu.kollegen} »`,
      };
    }
    const etappen = [];
    // Les etats du LN, lus par la STRUCTURE : « fehlt » (aucune pastille, deux
    // boutons), « hochgeladen » (pastille amber, un seul bouton : entfernen),
    // « digital » (pastille sans amber ni red, un seul bouton), « abgelehnt »
    // (pastille red, et les DEUX boutons de depot reviennent — App.jsx:14436,
    // `(!rec || rec.st === "abgelehnt")`), « geprüft » (pastille, aucun bouton :
    // plus rien a faire cote Mitarbeiter).
    const leer = (x) => !!(x && x.ln) && !x.ln.chip && x.ln.knoepfe.length >= 2;
    const amber = (x) => !!(x && x.ln && x.ln.chip && /amber/.test(x.ln.chip.klassen));

    // (0) L ETAT DE DEPART, et rien d autre. Cette recette ne retire que le
    //     rec « digital » qu elle pose elle-meme a l etape (1) — c est ce que
    //     fait l etape (2), et cela suffit a jouer les trois gestes de la
    //     fiche. Un LN TROUVE sur la Schicht appartient au monde VT2609 :
    //     c est la piece qui commande la facturation du chantier (fiche, « Et
    //     ensuite »), « entfernen » la detruit « endgültig », et `upLn` ayant
    //     ecrit le MEME fileId sur tous les jours de la periode, une seule
    //     suppression les vide tous. Un refus du LN-Management, lui, porte
    //     une pastille rouge ET les deux portes de depot : le recouvrir par
    //     « digital erfasst » remplacerait le rec en bloc (motif et fileId
    //     compris, le blob restant orphelin). Dans tous ces cas : on NOMME et
    //     on s arrete.
    const lu = await karteLesen(page);
    if (!leer(lu)) {
      const z = lu.ln || {};
      const chip = z.chip || null;
      const klassen = String((chip && chip.klassen) || "");
      const anzahl = (z.knoepfe || []).length;
      // L etat, lu par la STRUCTURE (App.jsx:14538-14541 pour la pastille,
      // :14544 et :14571 pour les boutons).
      const zustand = !chip ? "unbekannt"
        : /\bred\b/.test(klassen) ? "abgelehnt"
          : anzahl === 0 ? "geprueft"
            : /\bamber\b/.test(klassen) ? "hochgeladen"
              : anzahl === 1 ? "digital" : "unbekannt";

      // REJEU (17.09) : UN LN DEPOSE — a fortiori VERIFIE — EST LE FAIT DE LA
      // FICHE, DEJA A L ECRAN. « hochgeladen » et « digital erfasst » sont
      // les deux etats que le chemin vert de cette recette laisse derriere
      // lui ; « geprüft » est ce que la fiche decrit sous « Ce que voit
      // l autre cote » : le LN-Management l a verifie et « la pastille verte
      // remonte cote Mitarbeiter ». C est la meilleure preuve que le depot a
      // fonctionne. Le composant ne rend alors plus AUCUN bouton (:14544
      // « entfernen » seulement sur hochgeladen/digital ; :14571 « hochladen »
      // et « digital erfasst » seulement sans rec ou sur abgelehnt) : les
      // trois gestes ne se rejouent pas ici, et ils n ont pas a l etre. On
      // relit, on ne touche rien (ordre du 13.09). Le nom du fichier n est
      // pas sur la carte du Mitarbeiter (:14538 ne rend que la pastille) ;
      // il se lit cote LN-Management (lnName, App.jsx:9479).
      if (zustand === "geprueft" || zustand === "hochgeladen" || zustand === "digital") {
        const bandeau = lu.warn_gross || null;
        const bandeauNenntBaustelle = !!(bandeau && lu.baustelle && bandeau.includes(lu.baustelle));
        const herkunft = zustand === "geprueft"
          ? "LN depose (hochladen ou digital erfasst) par un tour precedent de cette recette ou par la campagne VT2609, puis VERIFIE par le LN-Management (rz-be-lnb) : la pastille verte est remontee cote Mitarbeiter, exactement ce que la fiche decrit. Aucune marque ne dit lequel des deux l a depose ; le fait prouve la fonction quand meme"
          : zustand === "hochgeladen"
            ? "LN deja depose avec sa piece (pastille amber, un seul bouton : entfernen) par un tour precedent ou par la campagne ; il attend le LN-Management. On ne le retire pas : entfernen effacerait le fichier « endgültig », et pour tous les jours de la periode"
            : "LN deja marque « digital erfasst » (pastille bleue, un seul bouton : entfernen) par un tour precedent ou par la campagne. On ne le retire pas";
        return {
          statut: "PASS",
          lu: {
            schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
            zustand,
            herkunft,
            ln_zeile: z.text,
            pastille: chip,
            knoepfe: z.knoepfe,
            knoepfe_erklaert: zustand === "geprueft"
              ? "aucun bouton : App.jsx:14544 (entfernen) et :14571 (hochladen, digital erfasst) n en rendent aucun sur geprueft — plus rien a faire cote Mitarbeiter"
              : "un seul bouton (entfernen, :14544) : le depot est fait, seule la suppression reste offerte",
            dateiname: "non affiche sur la carte du Mitarbeiter (App.jsx:14538 ne rend que la pastille) ; il se lit cote LN-Management (lnName, App.jsx:9479)",
            bandeau_ln_fehlt: bandeau || "absent (MaGrosseWarnung ne rend rien quand aucun LN ne manque, App.jsx:13413)",
            bandeau_nennt_diese_baustelle: bandeauNenntBaustelle,
            drei_gesten_nicht_gespielt: "hochladen / digital erfasst / entfernen ne se rejouent pas sur cet etat : le fait qu ils posent est a l ecran, et les rejouer detruirait une piece du monde VT2609 (ordre du 13.09)",
          },
        };
      }
      const was = zustand === "unbekannt"
        ? `un etat inattendu : ${chip ? `une pastille ${JSON.stringify(chip)} avec ${anzahl} bouton(s)` : `aucune pastille, mais ${anzahl} bouton(s) au lieu des deux portes de depot`}`
        : "un REFUS du LN-Management (pastille rouge, avec son motif). Le recouvrir par « digital erfasst » ou « hochladen » remplacerait le rec en bloc : le motif du refus et le fileId de la piece deposee disparaitraient, et le fichier resterait orphelin";
      return {
        statut: "BLOCKED", lu,
        grund: `la ligne « 📄 LN » de la Schicht du jour porte ${was}. Lu : « ${z.text} », pastille ${JSON.stringify(chip)}, ${anzahl} bouton(s). Les trois gestes de la fiche demandent une ligne « fehlt » ; les jouer ici detruirait une piece du monde VT2609 (ordre du 13.09)`,
      };
    }

    // (1) « digital erfasst ✓ » : le second des deux boutons de la ligne.
    const digital = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /📄/.test(x.innerText || ""));
      const b = z ? [...z.querySelectorAll("button")] : [];
      if (b.length < 2) return { ok: false, grund: `la ligne LN porte ${b.length} bouton(s) au lieu de deux (hochladen, digital erfasst)` };
      b[1].scrollIntoView({ block: "center", behavior: "instant" }); b[1].click();
      return { ok: true, text: (b[1].innerText || "").trim() };
    });
    etappen.push({ etappe: "digital erfasst", ...digital });
    if (!digital.ok) return { statut: "FAIL", lu: { etappen, ln: lu.ln }, grund: digital.grund };
    // Un LN « abgelehnt » porte DEJA une pastille (rouge) : exiger « une
    // pastille » rendrait vert un ecran qui n a pas bouge. L etat « digital »
    // se reconnait a sa pastille NON rouge et a la porte de depot qui se
    // referme, ne laissant que « entfernen ».
    const rDigital = await faktAbwarten(page, o, "ln-digital",
      (x) => !!(x && x.ln && x.ln.chip && !/red/.test(x.ln.chip.klassen) && x.ln.knoepfe.length === 1), { ms: 15000 });
    if (!rDigital.ok) return { statut: "FAIL", lu: { etappen, ln: rDigital.lu && rDigital.lu.ln }, grund: `la ligne LN ne relit pas l etat « digital erfasst » (lu : « ${rDigital.lu && rDigital.lu.ln && rDigital.lu.ln.text} », pastille ${JSON.stringify(rDigital.lu && rDigital.lu.ln && rDigital.lu.ln.chip)})` };
    const chipDigital = rDigital.lu.ln.chip;

    // (2) « entfernen », protege par la boite de danger et son mot a taper.
    const entf = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /📄/.test(x.innerText || ""));
      const b = z ? [...z.querySelectorAll("button")] : [];
      if (!b.length) return { ok: false, grund: "aucun bouton « entfernen » dans la ligne LN" };
      b[0].scrollIntoView({ block: "center", behavior: "instant" }); b[0].click();
      return { ok: true, text: (b[0].innerText || "").trim() };
    });
    etappen.push({ etappe: "entfernen", ...entf });
    if (!entf.ok) return { statut: "FAIL", lu: { etappen }, grund: entf.grund };
    // La boite de ce geste garde son MOT a taper (App.jsx:14604,
    // `wort:tt("LÖSCHEN")`) et peut gagner le motif obligatoire : le
    // remplisseur traite les deux sans que ce geste ait a les distinguer.
    const mEntf = marke("LN-ENTF");
    const antwortEntf = await frageBeantworten(page, spur("mitarbeiter-ln", mEntf, "digital erfasster LN der Abnahme wieder entfernt"), { sekunden: 8 });
    if (antwortEntf.keine_box) return { statut: "FAIL", lu: { etappen }, grund: "« entfernen » n ouvre aucune boite de la maison : la suppression d une piece de paie doit demander le mot a taper, et son motif" };
    etappen.push({
      etappe: "boite de danger", titel: antwortEntf.boite.titel,
      ferme_sans_saisie: antwortEntf.zu_ohne_eingabe, champs: antwortEntf.boite.felder,
      rempli: antwortEntf.gefuellt, spur: antwortEntf.spur_gesetzt || null, clic_ok: antwortEntf.ok,
    });
    if (!antwortEntf.ok) {
      return {
        statut: antwortEntf.bleibt_zu ? "BLOCKED" : "FAIL",
        lu: { etappen, boite: antwortEntf.boite, apres_saisie: antwortEntf.nach },
        grund: antwortEntf.grund,
      };
    }
    const rEntf = await faktAbwarten(page, o, "ln-entfernen", leer, { ms: 15000 });
    if (!rEntf.ok) return { statut: "FAIL", lu: { etappen, ln: rEntf.lu && rEntf.lu.ln }, grund: `la ligne LN ne revient pas a « fehlt » apres la suppression (lu : « ${rEntf.lu && rEntf.lu.ln && rEntf.lu.ln.text} »)` };

    // (3) « hochladen » : le formulaire, puis une vraie piece jointe.
    const hoch = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      const z = [...k.querySelectorAll(".mc-ln")].find((x) => /📄/.test(x.innerText || ""));
      const b = z ? [...z.querySelectorAll("button")] : [];
      if (b.length < 2) return { ok: false, grund: `la ligne LN porte ${b.length} bouton(s) au lieu de deux` };
      b[0].scrollIntoView({ block: "center", behavior: "instant" }); b[0].click();
      return { ok: true, text: (b[0].innerText || "").trim() };
    });
    etappen.push({ etappe: "hochladen", ...hoch });
    if (!hoch.ok) return { statut: "FAIL", lu: { etappen }, grund: hoch.grund };
    let formular = null;
    for (let i = 0; i < 20 && !formular; i++) {
      formular = await page.evaluate(() => {
        const m = [...document.querySelectorAll(".modal-bg .modal")].find((x) => !x.classList.contains("frage-box"));
        if (!m) return null;
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        return {
          titel: n((m.querySelector(".modal-h b") || {}).textContent),
          felder: [...m.querySelectorAll("input")].map((i2) => ({ wert: i2.value, nurlesen: !!i2.readOnly })),
          knoepfe: [...m.querySelectorAll(".m-actions button")].map((b) => n(b.innerText)),
        };
      });
      if (!formular) await warten(400);
    }
    if (!formular) return { statut: "FAIL", lu: { etappen }, grund: "« hochladen » n ouvre pas le formulaire (Baustelle, A-Nummer, Leistungszeitraum)" };
    etappen.push({ etappe: "formulaire du LN", ...formular });

    const eingabe = await page.$("input[type=file][accept*='pdf']") || await page.$("input[type=file]");
    if (!eingabe) return { statut: "FAIL", lu: { etappen, formular }, grund: "aucun champ de fichier (input[type=file]) dans l ecran du Plan : la piece ne peut pas etre jointe" };
    const datei = pngSchreiben("ln");
    await eingabe.uploadFile(datei);
    const rHoch = await faktAbwarten(page, o, "ln-hochladen", amber, { ms: 25000 });
    if (!rHoch.ok) {
      return {
        statut: "FAIL", lu: { etappen, ln: rHoch.lu && rHoch.lu.ln, toasts: rHoch.lu && rHoch.lu.toasts },
        grund: `la piece est jointe mais la ligne LN ne relit pas « hochgeladen » (pastille lue : ${JSON.stringify(rHoch.lu && rHoch.lu.ln && rHoch.lu.ln.chip)})`,
      };
    }
    const w = await schreibungenAbwarten(page, 240);
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        etappen,
        chip_digital: chipDigital,
        chip_hochgeladen: rHoch.lu.ln.chip,
        ln_zeile_am_ende: rHoch.lu.ln.text,
        relu: rHoch.wie,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Anwesenheit melden (unterwegs / vor Ort / Feierabend)
  //
  //  Les trois boutons n existent que le jour meme. Chacun ECRASE le
  //  precedent (un seul etat a la fois) : la preuve est donc la classe
  //  « on » qui se deplace, relue apres chaque clic, et non trois etats
  //  cumules. On finit sur « 🏁 Feierabend », l etat de fin de journee.
  // ------------------------------------------------------------
  "mitarbeiter-anwesenheit": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (!start.lu.anw || start.lu.anw.length < 3) {
      return {
        statut: "BLOCKED", lu: start.lu,
        grund: `la zone de presence (.anw-btns) n est pas sur la carte du jour (${start.lu.anw ? start.lu.anw.length : 0} bouton(s)) : elle n existe que le jour meme (isToday). Jour lu : « ${start.lu.tag} »`,
      };
    }
    const etappen = [];
    const pictos = ["🚗", "🟢", "🏁"];
    for (let i = 0; i < 3; i++) {
      const clic = await karteKlickG(page, ".mc-actions .anw-btns button.anw", i);
      if (!clic.ok) return { statut: "FAIL", lu: { etappen }, grund: `le bouton de presence n° ${i} ne se clique pas : ${clic.grund}` };
      const r = await faktAbwarten(page, o, `anwesenheit-${i}`, (x) => !!(x.anw && x.anw[i] && x.anw[i].on && x.anw.filter((b) => b.on).length === 1), { ms: 12000 });
      etappen.push({ rang: i, picto_attendu: pictos[i], bouton: clic.text, tombe_sur_le_bouton: clic.getroffen, etat_relu: r.lu && r.lu.anw, ok: r.ok, relu: r.wie });
      if (!r.ok) {
        return {
          statut: "FAIL", lu: { etappen },
          grund: `l etat « ${pictos[i]} » ne se relit pas sur la carte apres le clic (boutons lus : ${JSON.stringify(r.lu && r.lu.anw)})`,
        };
      }
    }
    const w = await schreibungenAbwarten(page, 60);
    const fin = await karteLesen(page);
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        drei_meldungen: etappen,
        etat_final: fin.anw,
        schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › Team melden (Sakra)
  //
  //  Trois conditions, toutes dans le code : isToday, etre le Sakra DESIGNE
  //  de ce Kasten (une fonction 150 SA ou 175 SA W dans le meme bloc et le
  //  meme jour, woche.js#sakraOf : la PREMIERE ligne Sakra du bloc ce jour la),
  //  et que le Kasten porte au moins un autre homme.
  //
  //  24.09.2026 — LE BLOC NE SE JOUE PLUS QUE SUR LE KASTEN MARQUE DU LOT
  //  einsatzleiter-2, ET A SON JOUR. Les quatre tours ont rendu le meme
  //  BLOCKED : au 07.10 (horloge du lauf) la seule carte de M01 est la Schicht
  //  d Ausgleich de la CAMPAGNE (VT2609-B05, 100 SI, seul dans son Kasten).
  //  Deux chemins etaient ecartes :
  //   . fabriquer un Sakra le 07.10 : c est ecrire une Schicht neuve un jour
  //     de la campagne (24.09-07.10), pour des hommes du monde et leur paie ;
  //   . jouer la carte de « demain » : le bloc n est rendu que sous `isToday`
  //     (App.jsx, `{isToday&&sak&&gleicherName(sak.name,name)&&...}`), la
  //     carte du 08.10 vue le 07.10 ne le porte jamais.
  //  Le Kasten « BE-EL2 Probekasten 2026-10-07 » (einsatzleiter-2) vit le
  //  JEUDI 08.10 et porte M01 et M02. La recette y va donc A SON JOUR : elle
  //  avance l horloge de LA PAGE au 08.10 10:00 par `window.__josanUhr.setzen`
  //  (schirm.mjs, la porte que les rz-frei-* empruntent deja), recharge, joue
  //  le bloc sur la carte qui porte la marque « BE-EL2 Probekasten » et sur
  //  elle seule, relit apres un rechargement, puis REND l horloge telle
  //  qu elle l a trouvee (decalage ET cible de sessionStorage) et verifie que
  //  la colonne du jour est redevenue celle d avant. Une horloge non rendue
  //  ne laisse jamais un PASS : les ancres suivantes joueraient un autre jour.
  //
  //  CE QUE LE KASTEN DOIT PORTER (le moyeu, SAAT « be-hub » d einsatzleiter-2) :
  //  M01 en « 150 SA » (ou 175 SA W) et en PREMIERE ligne Sakra du jour, M02
  //  sous une fonction qui n est PAS Sakra. La fonction se pose A LA POSE du
  //  Kasten : la changer ensuite remet la Schicht « geaendert » (le
  //  fingerprint de bestaetigung/logic.js porte la fonction).
  //
  //  CE QUI RESTE DANS LE MONDE apres un PASS, et seulement sur l objet
  //  marque : `anwesen[<ligne du coequipier>] = { st: "anwesend", von:
  //  "sakra" }` sur BE-EL2 le 08.10, et deux lignes de Verlauf
  //  « praesenz_sakra_gemeldet » (🔴 puis 🟢). Rien sur une Schicht de la
  //  campagne. Ils partent avec le Kasten du lot (sa cascade, au pupitre).
  // ------------------------------------------------------------
  "mitarbeiter-sakra-team": async (page, o, g) => {
    const vor = await vorbereiten(page);
    if (!vor.ok) return { statut: "BLOCKED", lu: null, grund: `l ecran du Plan n est pas atteint : ${vor.grund}` };
    const heuteVorher = await heuteZahl(page);
    const alt = await uhrLesen(page);
    if (!alt.da || typeof alt.offset !== "number") {
      return { statut: "BLOCKED", lu: { uhr: alt },
        grund: "l horloge de test n est pas installee dans la page (window.__josanUhr absent, schirm.mjs) : sans elle le jour du Kasten BE-EL2 (jeudi 08.10) ne s atteint pas, et cette recette ne joue le bloc Sakra sur AUCUNE Schicht de la campagne" };
    }
    const etappen = { heute_vorher: heuteVorher, uhr_vorher: alt };
    let ergebnis = null;
    try {
      ergebnis = await sakraAmKasten(page, o, g, etappen);
    } catch (e) {
      ergebnis = { statut: "FAIL", lu: null, grund: `exception pendant le geste au 08.10 : ${String((e && e.message) || e).slice(0, 200)}` };
    } finally {
      etappen.uhr_zurueck = await uhrHeimholen(page, alt, heuteVorher);
    }
    const lu = { ...(ergebnis.lu || {}), uhr: etappen };
    if (!etappen.uhr_zurueck.ok) {
      return { statut: ergebnis.statut === "PASS" ? "BLOCKED" : ergebnis.statut, lu,
        grund: `l horloge de la page n a pas pu etre rendue au jour du lauf apres le geste au 08.10 (${etappen.uhr_zurueck.grund}) : les ancres suivantes de ce lot joueraient le mauvais jour, le PASS n est donc pas rendu${ergebnis.grund ? ` ; geste : ${ergebnis.grund}` : ` ; le geste lui-meme avait abouti (${ergebnis.statut})`}` };
    }
    return { ...ergebnis, lu };
  },

  // ------------------------------------------------------------
  //  Plan › Problem auf dieser Baustelle melden
  //
  //  Le message n a AUCUNE trace sur la carte : il part dans `state:msgs`
  //  avec le theme « problem ». Sa seule relecture cote Mitarbeiter est le
  //  fil « Disposition » de l onglet Chat, et c est la qu on va la chercher.
  //  Le texte porte un marqueur unique : un rejeu ne relit pas le message du
  //  tour precedent.
  // ------------------------------------------------------------
  "mitarbeiter-problem-melden": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (!start.lu.problem_knoepfe.length) {
      return { statut: "BLOCKED", lu: start.lu, grund: "aucun bouton « .btn-problem » sur la carte du jour : ces deux portes ne paraissent que sur une Schicht qui a reellement lieu (geplanteSchicht)" };
    }
    const m = marke("PROBLEM");
    const text = `${m} · Absperrmaterial defekt, Zufahrt halbseitig blockiert`;
    const clic = await karteKlickG(page, "button.btn-problem", 0);
    if (!clic.ok) return { statut: "FAIL", lu: start.lu, grund: `le bouton « Problem melden » ne se clique pas : ${clic.grund}` };

    let modal = null;
    for (let i = 0; i < 20 && !modal; i++) {
      modal = await page.evaluate(() => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const mm = [...document.querySelectorAll(".modal-bg .modal")].find((x) => !x.classList.contains("frage-box") && x.querySelector("textarea"));
        if (!mm) return null;
        return { titel: n((mm.querySelector(".modal-h b") || {}).textContent), label: n((mm.querySelector(".lbl") || {}).textContent), knoepfe: [...mm.querySelectorAll(".m-actions button")].map((b) => n(b.innerText)) };
      });
      if (!modal) await warten(400);
    }
    if (!modal) {
      const boite = await frageLesen(page);
      if (boite) await frageAbbrechen(page);
      return { statut: "FAIL", lu: { clic, boite }, grund: `le premier « .btn-problem » n a pas ouvert le modal libre du Problem${boite ? ` mais la boite « ${boite.titel} » (annulee)` : ""}` };
    }
    const gefuellt = await page.evaluate((t) => {
      const mm = [...document.querySelectorAll(".modal-bg .modal")].find((x) => !x.classList.contains("frage-box") && x.querySelector("textarea"));
      const ta = mm && mm.querySelector("textarea");
      if (!ta) return { ok: false, grund: "aucun champ de texte dans le modal du Problem" };
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
      ta.focus(); setter.call(ta, t);
      ta.dispatchEvent(new Event("input", { bubbles: true }));
      ta.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    }, text);
    if (!gefuellt.ok) return { statut: "FAIL", lu: { modal }, grund: gefuellt.grund };
    await warten(300);
    const senden = await seiteKlickG(page, ".modal-bg .modal .m-actions .btn-prim");
    if (!senden.ok) return { statut: "FAIL", lu: { modal }, grund: `le bouton « Jetzt melden » ne se clique pas : ${senden.grund}` };

    const zu = await page.evaluate(() => !document.querySelector(".modal-bg")).catch(() => false);
    const w = await schreibungenAbwarten(page, 60);
    const blase = await imFilPruefen(page, m, 25);
    if (!blase.ok) {
      return {
        statut: "FAIL", lu: { modal, envoye: senden, modal_ferme: zu, dernieres_bulles: blase.letzte },
        grund: `le message ne se relit pas dans le fil « Disposition » du Mitarbeiter (${blase.anzahl} bulle(s) lues) : le marqueur « ${m} » est introuvable`,
      };
    }
    return {
      statut: "PASS",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        modal, texte_pose: text, bulle_relue: blase.treffer, schreibungen: w,
      },
    };
  },

  // ------------------------------------------------------------
  //  Plan › « Kann nicht — Einsatzleitung informieren » (Absage)
  //
  //  Le second « .btn-problem » de la carte. Motif Pflicht : on PROUVE que
  //  le bouton reste ferme tant que le champ est vide, puis on saisit, puis
  //  on envoie. Et on relit deux faits, pas un : le message dans le fil, ET
  //  la pastille de la Schicht INCHANGEE, puisque la fiche dit que ce geste
  //  n ecrit rien dans state:conf2.
  // ------------------------------------------------------------
  "mitarbeiter-kann-nicht": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (start.lu.problem_knoepfe.length < 2) {
      return {
        statut: "BLOCKED", lu: start.lu,
        grund: `la carte du jour ne porte que ${start.lu.problem_knoepfe.length} bouton « .btn-problem » : « Kann nicht » est le second, et il ne parait que sur une Schicht qui a reellement lieu`,
      };
    }
    const pilleVorher = start.lu.bst_pille;
    const m = marke("ABSAGE");
    const clic = await karteKlickG(page, "button.btn-problem", 1);
    if (!clic.ok) return { statut: "FAIL", lu: start.lu, grund: `le bouton « Kann nicht » ne se clique pas : ${clic.grund}` };
    // Le motif porte le marqueur unique `m` : c est LUI que le fil relira
    // (blaseAbwarten), et c est lui qui distingue ce tour du precedent.
    const antwort = await frageBeantworten(page, spur("mitarbeiter-kann-nicht", m, "Auto in der Werkstatt, ich schaffe es nicht bis zur Baustelle"), { sekunden: 10 });
    if (antwort.keine_box) {
      return { statut: "FAIL", lu: { clic }, grund: "« Kann nicht » n ouvre aucune boite de la maison : le motif est pourtant obligatoire (frage + eingabe.pflicht)" };
    }
    const pflicht = { titel: antwort.boite.titel, bouton_ferme_sans_motif: antwort.zu_ohne_eingabe, champs: antwort.boite.felder, rempli: antwort.gefuellt, spur: antwort.spur_gesetzt || null };
    const nach = antwort.nach;
    if (!antwort.ok) {
      return {
        statut: antwort.bleibt_zu ? "BLOCKED" : "FAIL",
        lu: { pflicht, apres_saisie: nach }, grund: antwort.grund,
      };
    }
    const w = await schreibungenAbwarten(page, 60);
    const blase = await imFilPruefen(page, m, 25);
    if (!blase.ok) {
      return {
        statut: "FAIL", lu: { pflicht, apres_saisie: nach, dernieres_bulles: blase.letzte },
        grund: `l Absage ne se relit pas dans le fil « Disposition » (${blase.anzahl} bulle(s)) : le marqueur « ${m} » est introuvable`,
      };
    }
    // La carte, relue APRES le retour du fil : une lecture faite sur un plan
    // pas encore rendu dirait « pastille vide » et accuserait l app d avoir
    // change un statut qu elle n a pas touche.
    const fin = await karteAbwarten(page, (x) => !!x.gefunden, 10000);
    if (!fin.gefunden) {
      return {
        statut: "BLOCKED",
        lu: { pflicht_du_motif: pflicht, bulle_relue: blase.treffer, carte: fin },
        grund: `l Absage se relit dans le fil, mais la carte du jour n est plus lisible pour verifier que le statut de la Schicht n a PAS bouge : ${fin.grund}`,
      };
    }
    const pilleGleich = NORM(fin.bst_pille) === NORM(pilleVorher);
    return {
      statut: pilleGleich ? "PASS" : "FAIL",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        pflicht_du_motif: pflicht,
        bouton_apres_saisie: nach && { ok_text: nach.ok_text, ok_zu: nach.ok_zu },
        bulle_relue: blase.treffer,
        pille_avant: pilleVorher,
        pille_apres: fin.bst_pille,
        schreibungen: w,
      },
      grund: pilleGleich ? undefined : `l Absage a change le statut de la Schicht (« ${pilleVorher} » puis « ${fin.bst_pille} ») : la fiche dit que ce geste n ecrit PAS dans state:conf2, c est une alerte texte`,
    };
  },

  // ------------------------------------------------------------
  //  Plan › PSA & Kleidung, case « vollständig »
  //
  //  La coche est persistee (state:psaq) : la preuve n est donc pas la case
  //  qui devient noire, c est la case qui est ENCORE noire apres un
  //  rechargement de la page, volet rouvert. C est la seule lecture qui
  //  distingue une ecriture partie d un etat local qui n a jamais quitte le
  //  navigateur.
  // ------------------------------------------------------------
  "mitarbeiter-psa": async (page, o) => {
    const start = await karteHolen(page);
    if (!start.ok) return { statut: "BLOCKED", lu: start.lu, grund: start.grund };
    if (!start.lu.psa.volets.length) {
      return { statut: "BLOCKED", lu: start.lu, grund: "aucun volet « .mc-acc button.acc » sur la carte du jour : le volet PSA & Kleidung n est pas rendu" };
    }
    const oeffnen = async () => {
      const auf = await page.evaluate(() => {
        const k = document.querySelector(".mday.today .mcard");
        const b = k && k.querySelector(".mc-acc button.acc");
        if (!b) return { ok: false, grund: "aucun volet PSA" };
        if (!b.classList.contains("open")) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
        return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
      });
      await warten(600);
      return auf;
    };
    const auf = await oeffnen();
    if (!auf.ok) return { statut: "BLOCKED", lu: start.lu, grund: auf.grund };
    let lu = await karteAbwarten(page, (x) => !!(x.psa && x.psa.haken.da), 8000);
    if (!(lu.psa && lu.psa.haken.da)) {
      return { statut: "FAIL", lu: { psa: lu.psa }, grund: "le volet PSA s ouvre mais ne porte aucune case « PSA vollständig » (.mc-acc label.chk input[type=checkbox])" };
    }
    const liste = await page.evaluate(() => {
      const k = document.querySelector(".mday.today .mcard");
      return [...k.querySelectorAll(".mc-acc .acc-list li")].map((l) => (l.innerText || "").replace(/\s+/g, " ").trim()).slice(0, 20);
    });

    // Un rejeu retrouve la case deja cochee : on la decoche, on relit, puis
    // on la recoche. Le geste de la fiche est le meme, et la preuve devient
    // un CHANGEMENT relu, jamais un etat trouve tel quel.
    const etappen = [];
    if (lu.psa.haken.an) {
      const c = await karteKlickG(page, ".mc-acc label.chk input[type=checkbox]");
      etappen.push({ etappe: "decocher (rejeu)", ...c });
      lu = await karteAbwarten(page, (x) => !!(x.psa && x.psa.haken.da && !x.psa.haken.an), 8000);
      if (!lu.psa || lu.psa.haken.an) return { statut: "FAIL", lu: { psa: lu.psa, etappen }, grund: "la case cochee ne se decoche pas" };
    }
    const c = await karteKlickG(page, ".mc-acc label.chk input[type=checkbox]");
    etappen.push({ etappe: "cocher", ...c });
    if (!c.ok) return { statut: "FAIL", lu: { psa: lu.psa, etappen }, grund: c.grund };
    const r = await faktAbwarten(page, o, "psa", (x) => !!(x.psa && x.psa.haken.da && x.psa.haken.an), { ms: 12000 });
    if (!r.ok) return { statut: "FAIL", lu: { psa: r.lu && r.lu.psa, etappen }, grund: "la case ne se relit pas cochee apres le clic" };
    const labelMitHaken = r.lu.psa.haken.label;
    const w = await schreibungenAbwarten(page, 60);

    // La preuve de persistance : rechargement, volet rouvert, case relue.
    let nachReload = null;
    try {
      await page.reload({ waitUntil: "networkidle2" });
      await warten(1500);
      const v = await vorbereiten(page);
      if (v.ok) { await oeffnen(); nachReload = (await karteAbwarten(page, (x) => !!(x.psa && x.psa.haken.da), 10000)).psa; }
      else nachReload = { fehler: v.grund };
    } catch (e) { nachReload = { fehler: String((e && e.message) || e).slice(0, 120) }; }

    const bleibt = !!(nachReload && nachReload.haken && nachReload.haken.an);
    return {
      statut: bleibt ? "PASS" : "FAIL",
      lu: {
        schicht: { baustelle: start.lu.baustelle, uhrzeit: start.lu.uhrzeit, tag: start.lu.tag },
        volet: auf.text,
        psa_liste: liste,
        etappen,
        case_apres_clic: r.lu.psa.haken,
        label_avec_haken: labelMitHaken,
        case_apres_rechargement: nachReload,
        schreibungen: w,
      },
      grund: bleibt ? undefined : `la case est cochee a l ecran mais ne se relit pas apres rechargement (lu : ${JSON.stringify(nachReload)}) : l ecriture de state:psaq n a pas pris`,
    };
  },

  // ------------------------------------------------------------
  //  Plan › Notfall (112, GF anrufen, Standort senden)
  //
  //  Les deux numeros sont des LIENS : on les relit, on ne les compose pas
  //  (un « tel: » ouvrirait un programme hors de l app). Le troisieme geste,
  //  lui, ecrit : il demande la position au navigateur et envoie un message
  //  « problem » avec un lien de carte. On donne donc une position au
  //  navigateur de mesure (Emulation, jamais l app), on clique, et on relit
  //  le message dans le fil de la Disposition. Sans position accordee, le
  //  geste rend BLOCKED en nommant ce qui manque, jamais un vert.
  //
  //  PRUDENCE SUR LES DONNEES : le numero de la Geschäftsführung n est pas
  //  recopie dans le rapport ; on note sa PRESENCE et rien d autre.
  // ------------------------------------------------------------
  "mitarbeiter-notfall": async (page, o) => {
    const vor = await vorbereiten(page);
    if (!vor.ok) return { statut: "BLOCKED", lu: null, grund: `l ecran du Plan n est pas atteint : ${vor.grund}` };
    const bloc = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = document.querySelector(".notfall");
      if (!b) return null;
      const liens = [...b.querySelectorAll("a")].map((a) => ({ href: String(a.getAttribute("href") || ""), text: n(a.innerText) }));
      const knopf = b.querySelector("button");
      return {
        titel: n((b.querySelector("b") || {}).innerText),
        notruf: liens.find((l) => l.href === "tel:112") || null,
        gf_link_vorhanden: liens.some((l) => /^tel:\+/.test(l.href)),
        gf_link_text: n((liens.find((l) => /^tel:\+/.test(l.href)) || {}).text) || null,
        knopf: knopf ? { text: n(knopf.innerText), aus: !!knopf.disabled } : null,
      };
    });
    if (!bloc) return { statut: "BLOCKED", lu: null, grund: "aucune section « .notfall » en bas de l onglet Plan" };
    if (!bloc.notruf) {
      return { statut: "FAIL", lu: bloc, grund: "la section Notfall ne porte aucun lien « tel:112 » : le numero d urgence n est pas composable" };
    }
    if (!bloc.knopf) {
      return { statut: "BLOCKED", lu: bloc, grund: "la section Notfall ne porte aucun bouton « 📍 Meinen Standort senden »" };
    }
    if (bloc.knopf.aus) {
      return { statut: "BLOCKED", lu: bloc, grund: `le bouton d envoi de position est desactive (« ${bloc.knopf.text} ») : c est le verrou de la vue empruntee (n°303), le compte joue n est pas le sien` };
    }

    // La position vient du navigateur de mesure, pas de l application. Elle
    // porte un dernier chiffre qui change a chaque lancement : c est lui qui
    // distingue CE message du « NOTFALL-STANDORT » d un tour precedent.
    // `String(lat)` et non `toFixed` : l app ecrit la coordonnee telle que JS
    // l imprime, et « 49.87400 » ne se lirait pas dans « 49.874 ».
    const lat = Number((49.8728 + (Date.now() % 900) / 100000).toFixed(5));
    const lon = 8.6512;
    const latText = String(lat);
    const koordinaten = `${latText},${lon}`;
    let position = { ok: false };
    try {
      const ctx = page.browserContext();
      const origine = new URL(o.base).origin;
      //  24.09.2026 — `setPermission` n accorde QUE la geolocalisation.
      //  `overridePermissions` refuse tout ce qu il ne nomme pas
      //  (Browser.grantPermissions, puppeteer-core 25.5), et ce refus tenait
      //  jusqu a la fin du lauf : mitarbeiter-push (S20, joue apres ce S13)
      //  aurait lu « verweigert » et accuse le profil du joueur. L ancien
      //  appel reste le repli d un puppeteer sans setPermission.
      if (ctx && typeof ctx.setPermission === "function") await ctx.setPermission(origine, { permission: { name: "geolocation" }, state: "granted" });
      else if (ctx && ctx.overridePermissions) await ctx.overridePermissions(origine, ["geolocation"]);
      await page.setGeolocation({ latitude: lat, longitude: lon, accuracy: 20 });
      position = { ok: true, lat: latText, lon };
    } catch (e) {
      position = { ok: false, fehler: String((e && e.message) || e).slice(0, 140) };
    }

    const clic = await seiteKlickG(page, ".notfall button");
    if (!clic.ok) return { statut: "FAIL", lu: { bloc, position }, grund: `le bouton d envoi de position ne se clique pas : ${clic.grund}` };
    await warten(1500);
    const toasts = await page.evaluate(() => [...document.querySelectorAll(".toasts .toast")].map((t) => ({ text: (t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") })));
    const w = await schreibungenAbwarten(page, 60);
    // On cherche la bulle par les COORDONNEES de ce lancement, pas par le mot
    // « NOTFALL-STANDORT » : celui-la, un tour precedent l a peut-etre deja
    // ecrit, et la recette relirait son propre passe (REZEPTE §7.17).
    const blase = await imFilPruefen(page, koordinaten, 25);
    const juste = blase.ok && /NOTFALL-STANDORT/.test(String(blase.treffer.text));
    if (!juste) {
      if (!position.ok || toasts.some((t) => t.typ === "warn")) {
        return {
          statut: "BLOCKED",
          lu: { bloc, position, toasts, dernieres_bulles: blase.letzte },
          grund: `le navigateur de mesure n a pas rendu de position au geste (${position.ok ? "position posee par Emulation" : "position refusee : " + position.fehler}) ; l ecran a repondu ${JSON.stringify(toasts)}. Les deux numeros sont relus, l envoi de position reste a jouer sur un navigateur qui accorde la geolocalisation`,
        };
      }
      return {
        statut: "FAIL",
        lu: { bloc, position, toasts, dernieres_bulles: blase.letzte },
        grund: `la position a ete accordee et le clic pose, mais aucun message « NOTFALL-STANDORT » portant ${latText} ne se relit dans le fil de la Disposition (${blase.anzahl} bulle(s))`,
      };
    }
    return {
      statut: "PASS",
      lu: {
        titre: bloc.titel,
        notruf_112: bloc.notruf,
        gf_anrufen: { lien_present: bloc.gf_link_vorhanden, libelle: bloc.gf_link_text, numero: "non recopie (donnee de la maison)" },
        bouton_position: bloc.knopf,
        position_posee: position,
        bulle_relue: blase.treffer,
        toasts,
        schreibungen: w,
      },
    };
  },
};

// ------------------------------------------------------------
//  LE SAKRA AU JOUR DE SON KASTEN (24.09.2026)
//
//  La marque visible du Kasten, sa date, et l heure du lauf ce jour-la. La
//  marque est le NOM de la Baustelle (`.mc-t b`), une DONNEE jamais passee a
//  `tt()` : lisible dans les six langues. Le nom complet est celui que pose
//  einsatzleiter-2 (`titelVon`, « BE-EL2 Probekasten <jour du geste> ») ; on
//  compare sur le prefixe, le jour du geste pouvant changer avec l horloge.
// ------------------------------------------------------------
const SAKRA_KASTEN_MARKE = "BE-EL2 Probekasten";
const SAKRA_UHR = "2026-10-08T10:00:00+02:00";
const SAKRA_TAG_ZAHL = "08";
/** 240 s par element (regle du lot, tour 3 du 23.09). */
const SAKRA_WARTE_S = 240;

/** Le quantieme que porte la colonne du jour (« 07 », « 08 »…), lu dans
 *  `.mday.today .mday-date b` : un chiffre, jamais traduit. */
const heuteZahl = (page) => page.evaluate(() => {
  const b = document.querySelector(".mday.today .mday-date b");
  return b ? String(b.textContent || "").trim() : null;
}).catch(() => null);

/** L horloge de la page telle qu on la trouve : le decalage vivant et la
 *  cible gardee en sessionStorage (`__josanUhrZiel`, posee par schirm.mjs
 *  apres une connexion dans la fenetre). Les deux se rendent a la fin. */
const uhrLesen = (page) => page.evaluate(() => {
  let ziel = null;
  try { ziel = sessionStorage.getItem("__josanUhrZiel"); } catch (e) { ziel = null; }
  const u = window.__josanUhr;
  return { da: !!u, offset: u ? u.offset() : null, ziel, jetzt: new Date().toISOString() };
}).catch(() => ({ da: false, offset: null, ziel: null, jetzt: null }));

/** Rend l horloge : le MEME decalage dans cette page, et la MEME cible de
 *  sessionStorage (ou son absence) pour les rechargements qui suivront. */
const uhrZuruecksetzen = (page, alt) => page.evaluate((a) => {
  const u = window.__josanUhr;
  if (!u) return { ok: false, grund: "window.__josanUhr absent" };
  u.setzen(new Date(u.echt() + a.offset).toISOString());
  try {
    if (a.ziel == null) sessionStorage.removeItem("__josanUhrZiel");
    else sessionStorage.setItem("__josanUhrZiel", a.ziel);
  } catch (e) { return { ok: false, grund: `sessionStorage : ${String(e && e.message || e)}` }; }
  return { ok: true, jetzt: new Date().toISOString(), ziel: a.ziel };
}, alt).catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 160) }));

/** Recharge SANS couper une ecriture : la file d abord (240 s), le
 *  rechargement ensuite, puis le Plan et la colonne du jour. */
async function sakraNeuLaden(page) {
  const w = await schreibungenAbwarten(page, SAKRA_WARTE_S);
  if (!w.ok) return { ok: false, schreibungen: w, grund: `${w.inFlight} ecriture(s) encore en vol apres ${SAKRA_WARTE_S} s : on ne recharge pas par-dessus` };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture tranche */ }
  const vor = await vorbereiten(page);
  return { ok: !!vor.ok, schreibungen: w, grund: vor.ok ? "" : `le Plan n est pas atteint apres le rechargement : ${vor.grund}` };
}

/** Le retour de l horloge, VERIFIE : la colonne du jour doit redevenir
 *  celle d avant le saut. Joue dans le `finally` du geste, meme sur un
 *  echec : une page laissee au 08.10 fausserait toutes les ancres suivantes. */
async function uhrHeimholen(page, alt, heuteVorher) {
  const w = await schreibungenAbwarten(page, SAKRA_WARTE_S);
  const zurueck = await uhrZuruecksetzen(page, alt);
  if (!zurueck.ok) return { ok: false, schreibungen: w, zurueck, grund: zurueck.grund };
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture tranche */ }
  const vor = await vorbereiten(page);
  const heute = await heuteZahl(page);
  const ok = !!vor.ok && heute === heuteVorher;
  return { ok, schreibungen: w, zurueck, heute, erwartet: heuteVorher,
    grund: ok ? "" : `apres le retour et un rechargement, la colonne du jour porte « ${heute} » (attendu « ${heuteVorher} »)${vor.ok ? "" : ` ; ${vor.grund}`}` };
}

/** Les cartes de la colonne du jour, avec ce que chacune dit de son Sakra. */
const sakraLage = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sp = document.querySelector(".mday.today");
  if (!sp) return { karten: [], tag: null };
  return {
    tag: n((sp.querySelector(".mday-h") || {}).textContent),
    karten: [...sp.querySelectorAll(".mcard")].map((k, i) => ({
      i,
      baustelle: n((k.querySelector(".mc-t b") || {}).textContent),
      uhrzeit: n((k.querySelector(".mc-time") || {}).textContent),
      funktion: n((k.querySelector(".tagfn") || {}).textContent),
      sakra: n((k.querySelector(".mc-sakra") || {}).textContent) || null,
      ich_bin_sakra: !!k.querySelector(".mc-sakra.self"),
      kollegen: n((k.querySelector(".mc-kollegen") || {}).textContent) || null,
      bst_pille: n((k.querySelector(".bst-pill") || {}).textContent) || null,
      team_block: !!k.querySelector(".mc-team-meldung"),
      zeilen: [...k.querySelectorAll(".mc-team-row")].length,
    })),
  };
});

/** Une ligne d equipe de la carte `i` du jour, reperee par le NOM du
 *  coequipier (`wer`, une donnee) quand on le connait, sinon la premiere. */
const sakraZeile = (page, i, wer = null) => page.evaluate(({ i, wer }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const k = [...document.querySelectorAll(".mday.today .mcard")][i];
  if (!k) return null;
  const reihen = [...k.querySelectorAll(".mc-team-row")];
  const nameVon = (r) => n([...((r.querySelector("span") || {}).childNodes || [])].filter((t) => t.nodeType === 3).map((t) => t.textContent).join(""));
  const r = wer ? reihen.find((x) => nameVon(x) === wer) : reihen[0];
  if (!r) return null;
  return {
    wer: nameVon(r),
    knoepfe: [...r.querySelectorAll("button.anw")].map((b) => ({ text: n(b.textContent), on: b.classList.contains("on"), aus: !!b.disabled })),
  };
}, { i, wer });

/** Le geste lui-meme, horloge deja a sauter. Rend { statut, lu, grund }. */
async function sakraAmKasten(page, o, g, etappen) {
  // 1. le saut : jamais par-dessus une ecriture
  const w0 = await schreibungenAbwarten(page, SAKRA_WARTE_S);
  etappen.schreibungen_vor_dem_sprung = w0;
  if (!w0.ok) return { statut: "BLOCKED", lu: null, grund: `${w0.inFlight} ecriture(s) encore en vol apres ${SAKRA_WARTE_S} s : le saut d horloge exige un rechargement, on ne recharge pas par-dessus une ecriture` };
  etappen.uhr_gesetzt = await page.evaluate((z) => {
    if (!window.__josanUhr) return null;
    window.__josanUhr.setzen(z);
    return new Date().toISOString();
  }, SAKRA_UHR).catch(() => null);
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la relecture tranche */ }
  const vor = await vorbereiten(page);
  if (!vor.ok) return { statut: "BLOCKED", lu: null, grund: `au 08.10, l ecran du Plan n est pas atteint : ${vor.grund}` };
  const tag = await heuteZahl(page);
  etappen.heute_am_kasten = tag;
  if (tag !== SAKRA_TAG_ZAHL) return { statut: "BLOCKED", lu: null, grund: `apres le saut d horloge au ${SAKRA_UHR}, la colonne du jour porte « ${tag} » et non « ${SAKRA_TAG_ZAHL} » : la page n a pas pris l heure` };

  // 2. la carte MARQUEE, et elle seule
  const lage = await sakraLage(page);
  const ziel = lage.karten.find((k) => k.baustelle.includes(SAKRA_KASTEN_MARKE));
  if (!ziel) {
    return { statut: "BLOCKED", lu: lage,
      grund: `aucune carte « ${SAKRA_KASTEN_MARKE} … » dans la colonne du jeudi 08.10 de cet homme (${lage.karten.length} carte(s) : ${lage.karten.map((k) => `« ${k.baustelle} ${k.uhrzeit} »`).join(", ") || "aucune"}). Le moyeu BE-EL2 doit porter M01 ce jour-la (semoir SAAT « be-hub » de be/einsatzleiter-2.mjs, joue par le conducteur en tete de tour). Aucune carte de la campagne n est prise a sa place` };
  }
  if (!ziel.team_block || !ziel.zeilen) {
    const warum = !ziel.sakra
      ? `aucun Sakra designe dans ce Kasten ce jour-la (M01 y porte « ${ziel.funktion} ») : le moyeu (SAAT « be-hub », einsatzleiter-2 : hubSakraSichern) doit poser M01 en « 150 SA », AVANT ses confirmations — la changer apres remet la Schicht « geaendert »`
      : !ziel.ich_bin_sakra
        ? `le Sakra designe est un autre (« ${ziel.sakra} ») : sakraOf (woche.js) prend la PREMIERE ligne Sakra du bloc ; le moyeu (SAAT « be-hub ») doit poser M01 en premiere ligne Sakra, et M02 sous une fonction qui n est pas Sakra (M02 sait « 175 SA W »)`
        : !ziel.kollegen
          ? "M01 est Sakra, mais le Kasten ne porte aucun autre homme ce jour-la (l equipe est vide, le bloc ne se rend pas)"
          : "Sakra et collegues presents, et pourtant aucun « .mc-team-meldung »";
    return { statut: "BLOCKED", lu: { lage, ziel },
      grund: `la carte « ${ziel.baustelle} ${ziel.uhrzeit} » du 08.10 ne rend pas le bloc « ⭐ Team melden (Sakra) » : ${warum}. Le bloc n est rendu que sous isToday && sak && gleicherName(sak.name, name) et team.length > 0 (App.jsx, MaPlan)` };
  }

  // 3. la porte de retour, MESUREE AVANT le premier clic : les deux boutons
  //    de la ligne, libres. 🔴 ne se joue que si 🟢 peut le defaire.
  const vorher = await sakraZeile(page, ziel.i);
  etappen.zeile_vorher = vorher;
  if (!vorher || vorher.knoepfe.length < 2 || vorher.knoepfe.some((k) => k.aus)) {
    return { statut: "BLOCKED", lu: { lage, ziel, zeile: vorher },
      grund: `la ligne d equipe n offre pas ses deux boutons 🟢 / 🔴 libres (lu : ${JSON.stringify(vorher)}) : sans le 🟢 qui ramene, on ne pose pas le 🔴` };
  }
  const wer = vorher.wer;
  const abwarten = async (rang, ms) => {
    const fin = Date.now() + ms;
    let z = await sakraZeile(page, ziel.i, wer);
    const gut = (x) => !!(x && x.knoepfe[rang] && x.knoepfe[rang].on);
    while (!gut(z) && Date.now() < fin) { await warten(500); z = await sakraZeile(page, ziel.i, wer); }
    return { ok: gut(z), zeile: z };
  };

  // 4. 🔴 puis 🟢 : on finit sur « anwesend », l etat juste d un present.
  const meldungen = [];
  for (const [rang, picto] of [[1, "🔴"], [0, "🟢"]]) {
    const clic = await page.evaluate(({ i, rang, wer }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".mday.today .mcard")][i];
      const nameVon = (r) => n([...((r.querySelector("span") || {}).childNodes || [])].filter((t) => t.nodeType === 3).map((t) => t.textContent).join(""));
      const r = k ? [...k.querySelectorAll(".mc-team-row")].find((x) => nameVon(x) === wer) : null;
      const b = r ? [...r.querySelectorAll("button.anw")][rang] : null;
      if (!b) return { ok: false, grund: `aucun bouton de rang ${rang} sur la ligne de « ${wer} »` };
      if (b.disabled) return { ok: false, grund: `le bouton de rang ${rang} de « ${wer} » est desactive` };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true, text: n(b.textContent) };
    }, { i: ziel.i, rang, wer });
    if (!clic.ok) return { statut: "FAIL", lu: { lage, ziel, meldungen }, grund: clic.grund };
    let r = await abwarten(rang, 12000);
    if (!r.ok) {
      const attente = await schreibungenAbwarten(page, SAKRA_WARTE_S);
      if (o && o.mesure) o.mesure(`be:sakra-team-${rang}:schreibungen`, attente);
      r = await abwarten(rang, 8000);
    }
    meldungen.push({ rang, picto, bouton: clic.text, ligne_relue: r.zeile, ok: r.ok });
    if (!r.ok) return { statut: "FAIL", lu: { lage, ziel, meldungen }, grund: `la ligne d equipe de « ${wer} » ne relit pas l etat « ${picto} » apres le clic (lu : ${JSON.stringify(r.zeile)})` };
  }

  // 5. la relecture qui compte : APRES un rechargement, toujours au 08.10
  //    (la cible de sessionStorage tient l horloge a travers le rechargement).
  const neu = await sakraNeuLaden(page);
  if (!neu.ok) return { statut: "BLOCKED", lu: { lage, ziel, meldungen, neu }, grund: `les deux Meldungen se relisaient a l ecran, mais la relecture apres rechargement n a pas pu se faire : ${neu.grund}` };
  const lage2 = await sakraLage(page);
  const ziel2 = lage2.karten.find((k) => k.baustelle.includes(SAKRA_KASTEN_MARKE));
  const nachher = ziel2 ? await sakraZeile(page, ziel2.i, wer) : null;
  if (!nachher || !nachher.knoepfe[0] || !nachher.knoepfe[0].on) {
    return { statut: "FAIL", lu: { lage, ziel, meldungen, nach_neuladen: nachher },
      grund: `apres le rechargement, la ligne de « ${wer} » sur « ${ziel.baustelle} » ne relit pas « 🟢 anwesend » (lu : ${JSON.stringify(nachher)}) : la Meldung du Sakra n a pas tenu` };
  }
  return { statut: "PASS", lu: { carte: ziel, coequipier: wer, deux_meldungen: meldungen, nach_neuladen: nachher, schreibungen: neu.schreibungen } };
}
