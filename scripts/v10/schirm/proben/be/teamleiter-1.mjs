// ============================================================
//  BLOC BE · teamleiter · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S53  teamleiter-koord-cockpit  Koordinations-Cockpit (koord › accueil)
//   S54  teamleiter-aufgabe-zuweisen  Alle Aufgaben › ＋ Aufgabe zuweisen
//   S54  teamleiter-aufgabe-statut  Alle Aufgaben › ligne d'une tâche — cycle de statut
//   S54  teamleiter-aufgabe-pruefung  Alle Aufgaben › Abschließen (geprüft) / Unzureichend
//   S55  teamleiter-aufgabe-pruefung-aufheben  Alle Aufgaben › Prüfung aufheben
//   S55  teamleiter-aufgabe-organisation  Überwachung › Organisation akzeptieren
//   S55  teamleiter-aufgabe-organisation-zurueck  Überwachung › Organisation zurücknehmen
//   S56  teamleiter-aufgabe-loeschen  Alle Aufgaben › 🗑 (corbeille d'une tâche)
//   S56  teamleiter-aufgabe-kommentare  Alle Aufgaben › 💬 Kommentare
//   S56  teamleiter-ziel-anlegen  Ziele › ＋ Ziel anlegen
// ============================================================
//
//  CE QUE CE LOT MESURE, ET POURQUOI DE CETTE FACON.
//
//  1) NEUF DES DIX ANCRES SONT DES ETAPES D UN SEUL CYCLE. Une Aufgabe naît
//     (zuweisen), avance (statut), se rend (erledigt), se juge (pruefung), se
//     dejuge (pruefung-aufheben), s organise (organisation), se desorganise
//     (organisation-zurueck), se commente (kommentare) et se detruit
//     (loeschen). Aucune de ces fonctions n est jouable sans la precedente.
//     Le lot fabrique donc SA PROPRE precondition A L ECRAN, jamais par la
//     base : chaque ancre CREE la tache dont elle a besoin par le formulaire
//     « ＋ Aufgabe zuweisen », l amene au statut exact que sa fiche exige, et
//     joue alors son geste. Une ancre reste ainsi rejouable seule, dans la
//     passe des rouges, sans dependre de l ordre du lauf.
//
//  2) LA TACHE FABRIQUEE EST ASSIGNEE A « teamleiter » LUI-MEME. Trois
//     raisons, toutes mesurees dans le code :
//      · `KOORD_ROLLEN` (logic.js l.33-47) nomme explicitement teamleiter,
//        chefin et master comme cibles valides (« ce sont eux qui coordonnent,
//        mais ils peuvent en PORTER une ») : ce n est donc pas un detournement.
//      · La cloche `aufgabeZugewiesenNotif` part vers `dispo:<Abteilung>`
//        (repository.js l.207-209). L adresser a une autre Abteilung pendant la
//        campagne poserait des cloches etrangeres sur l ecran d un autre lot.
//      · « Organisation vorschlagen » n existe QUE chez le PORTEUR (l ecran
//        `todos`, TodoEcke.jsx l.554-563). Le Teamleiter doit donc porter la
//        tache pour pouvoir proposer l organisation qu il va ensuite accepter
//        et reprendre. Sans cela, les deux ancres « organisation » seraient
//        BLOCKED faute d une Abteilung qui joue son tour.
//
//  3) LE TITRE EST UNIQUE PAR LANCEMENT (« rejouer ecrase et duplique »). Il
//     porte l ancre, le jour de l horloge de la page et un rang compte A
//     L ECRAN parmi les lignes qui portent deja LE MEME PREFIXE — les Aufgaben
//     comme le Ziel, qui comptait jusqu au 17.09 toutes les cartes de son
//     ecran et pouvait donc refabriquer un titre deja pris. Le rang tient sur
//     TROIS chiffres (« #001 »), et la ligne se retrouve par la FIN de son
//     titre : « #1 » etait une sous-chaine de « #10 », et des le dixieme
//     lancement d une marque le meme jour la recette lisait — et cliquait —
//     une autre ligne que la sienne. Une ancre rejouee ne relit donc jamais la
//     ligne d un tour precedent, et ne prend jamais une ligne de la campagne
//     pour la sienne. Quand deux lignes repondent malgre tout au meme titre,
//     AUCUN geste n est joue : on le dit, on ne choisit pas.
//
//  4) LE STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON. La ligne
//     `AufgabeZeile` porte son etat dans `.drow > .w150.dchip > .wchip`, dont
//     la couleur vient de `WCHIP_FARBE` (TeamleiterBereich.jsx l.363) :
//     offen et unzureichend = `amber`, in_arbeit = `blue`, blockiert = `red`,
//     erledigt et geprueft = `green`, storniert = `slate`. Deux couples se
//     confondent donc a la couleur seule, et le lot les separe par un FAIT
//     de plus, jamais par un libelle traduit :
//      · erledigt / geprueft  → la marque `.taa-marken .kf-chip.gruen` qui
//        porte « 🔎 » et le nom du prüfer (elle n existe que sur geprueft) ;
//      · offen / unzureichend → le bandeau `.hint.orange` « ↩ Nachzubessern »
//        (il n existe que sur unzureichend).
//
//  5) AUCUN LIBELLE TRADUIT NE SERT DE CIBLE. Les ecrans se visent par
//     `data-view` PUIS par une ancre de la PAGE (`ANSICHT_ANKER`), les boutons
//     d une ligne par leur PICTOGRAMME de tete (▶ ⛔ ✓ ↩ ↺ ✕ 💬 🗑 — U+25B6,
//     U+26D4, U+2713, U+21A9, U+21BA, U+2715, U+1F4AC, U+1F5D1, releves dans
//     le fichier source), les formulaires par leur classe (`.taa-form`,
//     `.koo-form`, `.td-org`), les pastilles par la leur. ET LES DATES NE SE
//     DEVINENT PAS : `dateLabel` suit `activeLocale()`, donc ni l ordre des
//     trois nombres ni le separateur ne sont garantis ; on prend le groupe qui
//     suit le « 📅 » et on compare des NOMBRES (`datumSteht`). Le compte
//     teamleiter joue en allemand, l instrument n en depend nulle part — et le
//     reglage d affichage vit sur l appareil, pas dans l entreprise.
//
//  6) UN GESTE QUI PASSE PAR UNE QUESTION SE PROUVE AVEC SA BOITE, ET LA BOITE
//     EST IDENTIFIEE AVANT D ETRE CONFIRMEE. Cinq des dix fonctions ouvrent
//     une `frage()` : Stornieren, Unzureichend, Prüfung aufheben, Organisation
//     zurücknehmen et la corbeille. Toutes les boites de la maison sont baties
//     sur le meme gabarit (Bestaetigen.jsx) : « Ziel löschen? » et « Wirklich
//     löschen? » portent exactement le meme `.modal-bg .m-actions
//     button.btn-prim`. Confirmer la premiere boite venue, c etait pouvoir
//     detruire un objet TROUVE dans le monde en croyant defaire le sien. Le
//     lot exige donc trois choses : aucune boite ouverte quand une ancre
//     commence (sinon elle est fermee par « Abbrechen », JAMAIS par OK, et
//     c est dit dans `lu`) ; le `.frage-t` de la boite doit NOMMER l objet du
//     geste, sans quoi rien n est clique et l ancre rend BLOCKED ; et une
//     boite qui n a pas pu etre confirmee est refermee avant de rendre.
//
//     23.09 — CES BOITES DEMANDENT DESORMAIS UN MOTIF, et la corbeille d une
//     Aufgabe (`aufgabeLoeschenMitFrage`, TodoEcke.jsx) est celle du lot qui
//     le gagne : son bouton reste ferme tant que rien n est ecrit. Le lot ne
//     contourne pas ce champ, il s en sert : `frageBestaetigen` remplit tout
//     ce que la boite demande — le motif, le mot de securite, ou les deux —
//     et y ecrit la MARQUE du lot (`spur()` : ancre, jour, objet). Ce motif
//     est conserve par la porte : il se relit au Verlauf, dans la cloche du
//     delegant et sur les cartes, si bien que le tour suivant reconnait SON
//     propre geste au lieu d en poser un second. Et si le bouton reste ferme
//     APRES le remplissage, rien n est force : le verdict NOMME le champ
//     reste vide et le titre du bouton ferme.
//
//  7) LES EFFETS QUE LA FICHE NOMME ET QUE L ECRAN PORTE SONT RELUS. Pour
//     « ＋ Aufgabe zuweisen », la fiche annonce trois effets : la ligne, la
//     trace `aufgabe_angelegt` au Verlauf et la cloche vers l Abteilung. Les
//     trois sont lus. Un canal qu on n a pas su OUVRIR n est pas un effet
//     manquant : il rend `messbar: false` avec son motif, et ne fait pas
//     verdict — un rouge d instrument ne se lit pas comme une porte muette.
//
//  CE QUE LE LOT LAISSE DERRIERE LUI. Neuf Aufgaben de recette portant le
//  prefixe « BE-TL » (celle de l ancre `loeschen` se detruit elle-meme) et un
//  Ziel du jour, tous sur l Abteilung Teamleitung. LE LOT NE REMET RIEN EN
//  ETAT et ne le promet pas : il ne defait que ce qu il a lui-meme fabrique,
//  sous sa propre marque, et ce qu il laisse reste. Il ne supprime, n annule,
//  ne rouvre ni n ecrase aucun objet TROUVE dans le monde — ni pour jouer une
//  fonction, ni pour se fabriquer une precondition, ni pour faire le menage.
//  Il ne touche ni la paie, ni le plan, ni aucun montant que l oracle attend.
// ============================================================
import { warten, schreibungenAbwarten, tagLabelsVon } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : les listes de `.taa-form` et de `.koo-form`
// sont des JosanWahl (TeamleiterBereich.jsx l.531, l.536, l.1293, l.1299).
// `wertSetzen(".taa-form select", …)` ne trouvait aucun champ et le
// formulaire sortait « n offre pas tous ses champs ». Les valeurs ne sont
// plus dans le DOM : chaque liste se pose par son RANG, lu dans les
// catalogues de koordination/logic.js (KOORD_ROLLEN l.33, TODO_PRIO l.78),
// derriere l option vide quand il y en a une (« — wählen — », « — alle — »).
const TL1_KOORD_ROLLEN = ["einsatzleiter", "statistiker", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "teamleiter", "chefin", "master"];
const TL1_TODO_PRIO = ["info", "wichtig", "kritisch"];
const TL1_PERIODE = ["tag", "woche"];
/** Pose la liste n° `index` de `wurzel` au rang de `wert` dans `katalog`
 *  (decale de `vorne` options vides). Meme forme de reponse que wertSetzen. */
async function listeSetzen(page, wurzel, index, katalog, wert, vorne = 0) {
  const i = katalog.indexOf(String(wert));
  if (i < 0) return { ok: false, grund: `« ${wert} » n est pas dans le catalogue (${katalog.join(", ")})` };
  const r = await waehlen(page, null, { innerhalb: wurzel, index }, vorne + i, { marke: `${wurzel}-${index}` });
  return r.ok ? { ok: true, gesetzt: String(wert), sichtbar: r.text } : { ok: false, grund: r.grund };
}

// ------------------------------------------------------------
//  LES PICTOGRAMMES DE TETE DES BOUTONS D UNE LIGNE. Ecrits en points de
//  code : ils ne dependent ni de l encodage de ce fichier, ni d une police.
// ------------------------------------------------------------
const IC = {
  weiter: "▶",      // ▶  In Bearbeitung / Weiter
  blockiert: "⛔",   // ⛔  Blockiert
  haken: "✓",       // ✓  Erledigt · Abschließen (geprüft) · Organisation akzeptieren
  zurueck: "↩",     // ↩  Unzureichend
  kreis: "↺",       // ↺  Wieder öffnen · Prüfung · Organisation · Zurücknehmen
  storno: "✕",      // ✕  Stornieren
  reden: "\u{1F4AC}",    // 💬 Kommentare
  korb: "\u{1F5D1}",     // 🗑  corbeille
  plus: "＋",        // ＋ Aufgabe zuweisen · Ziel anlegen
  lupe: "\u{1F50E}",     // 🔎 la marque du prüfer
};

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT (locaux expres : un lot ne modifie aucun fichier
//  partage, et n en depend que pour ce qui existe deja).
// ------------------------------------------------------------

/** Relit la page jusqu a ce que `fn` rende quelque chose de vrai, ou jusqu au
 *  cap. Une navigation en cours tue un evaluate (« Execution context was
 *  destroyed ») : ce n est pas un resultat, c est une page qui bouge — on
 *  reessaie au lieu de conclure. */
async function abwarten(page, fn, arg = null, sekunden = 15, korb = null) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let r = null;
    try { r = await page.evaluate(fn, arg); } catch { r = null; }
    await toastsAufsammeln(page, korb);
    if (r) return r;
    if (Date.now() > fin) return null;
    await warten(400);
  }
}

/** Ce que les toasts de la maison disent en ce moment (App.jsx l.1892). Un
 *  refus de porte (mois clos, droit retire, collision d ecriture) passe par
 *  la, et par rien d autre. */
const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toasts [data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: (t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

/** LE PANIER A TOASTS, ET POURQUOI IL EXISTE. La pile de la maison s efface
 *  toute seule : 2,6 s pour un « ok », 7 s pour un avertissement, 9 s pour une
 *  erreur (TOAST_MS, App.jsx). Une attente qui dure vingt-cinq secondes rend
 *  donc TOUJOURS une pile vide quand elle echoue, et le motif du refus —
 *  « Titel ist Pflicht », « zwischenzeitlich geaendert », un mois clos, un
 *  droit retire — est perdu au moment exact ou il servait. On releve PENDANT
 *  l attente, et on garde le PREMIER instantane non vide. */
function toastKorb() { return { erste: null, alle: [] }; }

/** 24.09.2026 (tour 5) — 240 s PAR ELEMENT, la regle du lot BE. Les etats
 *  d une ligne d « Alle Aufgaben » se relisaient en 20 s : au tour 5, apres
 *  « ▶ In Bearbeitung », la ligne est restee « OFFEN » (wchip amber) et AUCUN
 *  toast n est tombe en 20 s — ni « ✓ Aufgabe aktualisiert » (TeamleiterBereich
 *  .jsx:551-560, qui ne part qu APRES `await ko.todoStatus`), ni refus. La
 *  porte n avait pas encore rendu la main : sa file (sSeriell, par cle) passe
 *  derriere les ecritures de la tache neuve (la tache, sa trace au Verlauf,
 *  sa cloche). Le 17.09 le meme cycle avait tenu ses quatre pas en 20 s, et
 *  le meme jour « ✓ Erledigt » avait rendu son toast de succes sans que la
 *  ligne se relise dans les 20 s. On attend donc le FAIT jusqu a 240 s, et un
 *  refus de la porte (toast `err`) arrete l attente et se cite. */
const ELEMENT_S = 240;

async function toastsAufsammeln(page, korb) {
  if (!korb) return;
  let t = null;
  try { t = await toastsLesen(page); } catch { t = null; } // une page qui bouge n est pas un resultat
  if (!t || !t.length) return;
  if (!korb.erste) korb.erste = t;
  for (const x of t) {
    if (!korb.alle.some((y) => y.text === x.text && y.typ === x.typ)) korb.alle.push(x);
  }
}

/** Le jour LOCAL de l horloge de la page, en ISO (yyyy-mm-dd). L horloge du
 *  lauf est posee au jour du geste : on ne devine pas la date, on la lit. */
const heuteIso = (page) => page.evaluate(() => {
  const d = new Date();
  const p2 = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
});

/** LA MARQUE QUE LE MOTIF PORTE, ET POURQUOI ELLE EST UN GAIN.
 *
 *  Depuis le 23.09 les boites des gestes destructeurs exigent un motif. Ce
 *  champ n est pas un peage : ce que la recette y ecrit est CONSERVE par la
 *  porte, et se relit ensuite dans le Verlauf, dans la cloche du delegant et
 *  sur les cartes. On y met donc la marque du lot, l ANCRE qui joue et le JOUR
 *  de l horloge — la forme que ce fichier emploie deja pour ses titres
 *  (« BE-TL <marke> <tag> #NNN »).
 *
 *  Le gain est direct pour l idempotence que ces lots viennent de recevoir :
 *  au tour suivant, une recette reconnait SON propre geste au lieu d en poser
 *  un second, et un objet detruit laisse derriere lui une trace qui dit QUI
 *  l a detruit et POURQUOI — ce que « VT2609 · bloc BE » tout court ne disait
 *  pas. L objet est nomme quand il disparait avec le geste : la trace est
 *  alors le seul endroit ou son titre subsiste. */
function spur(anker, tag, objekt = null) {
  return `VT2609 · BE-TL · ${anker} · ${tag}` + (objekt ? ` · ${objekt}` : "");
}

/** Atteindre un ecran du menu lateral. `naviZu` conclut sur l EGALITE du
 *  libelle actif, qui est traduit ; quand il refuse, on relit `data-view`, le
 *  seul nom unique du menu (App.jsx l.3072) — un rouge d instrument ne doit
 *  pas se lire comme un ecran absent. */
async function zurAnsicht(page, o, gruppe, eintrag, vue) {
  const schon = await page.evaluate((v) => {
    const b = document.querySelector(".side-grp-items button.on");
    return !!b && b.getAttribute("data-view") === v;
  }, vue);
  if (schon) return { ok: true, wie: "deja active", aktiv: eintrag };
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

/** L ANCRE DE CHAQUE ECRAN — le fait de la PAGE, pas du menu.
 *
 *  `data-view` est pose sur le BOUTON du menu lateral, jamais sur la page.
 *  Tant que `ko.laedt` est vrai, le bereich rend son squelette (`.koo-skel`)
 *  quelle que soit la vue demandee : le menu dit « todosall » et l ecran ne
 *  porte ni `.taa-kopf-akt`, ni une seule `.taa-zeile`. Conclure apres une
 *  duree devinee, c est rendre « le bouton ＋ n est pas offert » sur un ecran
 *  parfaitement sain, simplement pas encore peint. */
const ANSICHT_ANKER = {
  todosall: ".taa-kopf-akt",       // l en-tete d « Alle Aufgaben » et son ＋
  ziele: "button.koo-sec-btn",     // le ＋ Ziel anlegen de l ecran Ziele
  ueberwachung: ".koo-liste-w",    // la liste des taches assignees
  todos: ".kf-lt-betraege",        // les quatre chiffres de « Meine Aufgaben »
  koord: ".koo-betraege",          // les quatre chiffres de « LAGE HEUTE »
  verlauf: ".vlf-filter",          // la rangee de filtres du journal
};

/** Atteindre un ecran PUIS attendre que sa page existe vraiment. Rend un motif
 *  qui distingue les trois echecs : le menu n a pas bouge, l ecran est reste
 *  sur son squelette, l ecran est peint mais sans son ancre. */
async function zurAnsichtGemalt(page, o, gruppe, eintrag, vue, sekunden = 30) {
  const nav = await zurAnsicht(page, o, gruppe, eintrag, vue);
  if (!nav.ok) return { ...nav, gemalt: false };
  const anker = ANSICHT_ANKER[vue] || null;
  if (!anker) return { ...nav, gemalt: true, anker: null };
  const da = await abwarten(page, (s) => {
    if (document.querySelector(".koo-skel")) return null;
    return document.querySelector(s) ? { anker: s } : null;
  }, anker, sekunden);
  if (da) return { ...nav, gemalt: true, anker };
  const skel = await page.evaluate(() => !!document.querySelector(".koo-skel"));
  return { ...nav, ok: false, gemalt: false, anker, skelett: skel,
    grund: skel
      ? `l ecran « ${eintrag} » (vue ${vue}) est reste sur son squelette (.koo-skel) plus de ${sekunden} s : la page n a jamais ete peinte`
      : `l ecran « ${eintrag} » (vue ${vue}) est peint et ne porte pas son ancre « ${anker} » apres ${sekunden} s` };
}

/** CE QUE LA BOITE OUVERTE DIT — sans rien confirmer.
 *
 *  DEUX CHAMPS DIFFERENTS PORTENT LA MEME CLASSE `.frage-voll`
 *  (Bestaetigen.jsx l.104-125), et les confondre est une faute grave :
 *    · le champ du MOTIF (`eingabe`) est un `textarea` quand
 *      `eingabe.mehrzeilig`, sinon un `input` ORDINAIRE ;
 *    · le champ du MOT de securite (`wort`) est TOUJOURS un `input` portant
 *      `autocapitalize="characters"`, et son `placeholder` EST le mot exige.
 *  Ecrire la marque du lot dans le champ du mot, ce serait laisser le bouton
 *  ferme pour toujours en croyant avoir rempli ce qu on demandait.
 *
 *  LE DISCRIMINATEUR NE DEPEND D AUCUNE LANGUE : ni le libelle (traduit par
 *  `tt()`, six langues dans la maison), ni le mot lui-meme (« LÖSCHEN »,
 *  « SİL »…) ne servent de cible — seuls la balise et l attribut tranchent.
 *  L ordre du DOM (motif AVANT mot) n est utilise nulle part comme preuve :
 *  il ne ferait que confirmer ce que l attribut dit deja.
 *
 *  La fonction est declaree A PART et passee telle quelle a `page.evaluate` :
 *  la boite se lit au meme endroit, de la meme facon, partout dans ce lot. */
function boxAmSchirm() {
  const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
  if (!b) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const istWortFeld = (e) => e.tagName === "INPUT"
    && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const felder = [...b.querySelectorAll(".frage-voll")];
  const motivFeld = felder.find((e) => !istWortFeld(e)) || null;
  const wortFeld = felder.find(istWortFeld) || null;
  const prim = b.querySelector(".m-actions button.btn-prim");
  return {
    titel: n((b.querySelector(".modal-h b") || b.querySelector(".modal-h") || {}).innerText).slice(0, 160),
    text: n((b.querySelector(".frage-t") || {}).innerText).slice(0, 200),
    details: n((b.querySelector(".frage-det") || {}).innerText).slice(0, 240),
    // `eingabe` garde son sens d origine : la boite demande-t-elle un TEXTE.
    eingabe: !!motivFeld,
    motiv_art: motivFeld ? motivFeld.tagName.toLowerCase() : null,
    motiv_label: motivFeld ? motivFeld.getAttribute("aria-label") : null,
    motiv_wert: motivFeld ? motivFeld.value : null,
    wort_verlangt: wortFeld ? (wortFeld.placeholder || "") : null,
    wort_wert: wortFeld ? wortFeld.value : null,
    felder: felder.length,
    ok_zu: prim ? !!prim.disabled : null,
    ok_titel: prim ? (prim.getAttribute("title") || "") : null,
  };
}

const boxLesen = (page) => page.evaluate(boxAmSchirm);

/** REMPLIR TOUT CE QUE LA BOITE DEMANDE — le motif, le mot, ou les deux —
 *  AVANT de toucher son bouton.
 *
 *  Ces champs sont CONTROLES par React : poser `.value` ne suffit pas, la
 *  valeur est reecrite au rendu suivant et `frei` reste faux. On passe donc
 *  par le setter natif du prototype puis par un `input` qui bouillonne (le
 *  geste `feldSetzen` de `_rz-el-gemeinsam.mjs`), ici en local parce qu un lot
 *  ne modifie aucun fichier partage.
 *
 *  LE MOT NE S INVENTE PAS : il est lu dans le `placeholder` du champ, qui
 *  vaut exactement `wort` (Bestaetigen.jsx l.124). Quand ce placeholder est
 *  vide, le mot n est lisible nulle part a l ecran — on le DIT au lieu de
 *  deviner, et le bouton restera ferme, ce qui est le fait a rapporter. */
async function boxFelderFuellen(page, motiv) {
  const r = await page.evaluate((m) => {
    const b = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    if (!b) return { ok: false, grund: "la boite s est refermee avant d avoir pu etre remplie" };
    const istWortFeld = (e) => e.tagName === "INPUT"
      && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const setzen = (el, v) => {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.focus();
      setter.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return el.value;
    };
    const felder = [...b.querySelectorAll(".frage-voll")];
    const motivFeld = felder.find((e) => !istWortFeld(e)) || null;
    const wortFeld = felder.find(istWortFeld) || null;
    const aus = { ok: true, felder: felder.length, motiv: null, wort: null };
    if (motivFeld) {
      aus.motiv = { art: motivFeld.tagName.toLowerCase(),
        label: motivFeld.getAttribute("aria-label"), gesetzt: setzen(motivFeld, m) };
    }
    if (wortFeld) {
      const w = wortFeld.placeholder || "";
      aus.wort = w
        ? { verlangt: w, gesetzt: setzen(wortFeld, w) }
        : { verlangt: null, gesetzt: null,
          grund: "le champ du mot de securite ne porte aucun placeholder : le mot exige n est lisible nulle part a l ecran" };
    }
    return aus;
  }, motiv);
  await warten(450);
  return r;
}

/** FERMER UNE BOITE SANS RIEN COMMETTRE. Jamais le `.btn-prim` : dans la boite
 *  de la maison c est LUI qui detruit. On sort par la croix (`.m-x`) ou par
 *  « Abbrechen » (`.m-actions button.btn-ghost`) — les deux appellent
 *  `onAbbrechen`, et rien d autre (Bestaetigen.jsx l.77 et l.133). */
async function boxSchliessen(page) {
  const r = await page.evaluate(() => {
    const b = document.querySelector(".modal-bg") || document.querySelector(".frage-box");
    if (!b) return { ok: true, wie: "aucune boite" };
    const aus = b.querySelector(".m-actions button.btn-ghost") || b.querySelector(".modal-h button.m-x");
    if (!aus) return { ok: false, grund: "la boite n offre ni « Abbrechen » ni croix (boite a secret ?)" };
    aus.scrollIntoView({ block: "center", behavior: "instant" }); aus.click();
    return { ok: true, wie: (aus.className || "").includes("m-x") ? "croix" : "Abbrechen" };
  });
  await warten(700);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { ...r, geschlossen: !reste };
}

/** AUCUNE BOITE NE DOIT TRAINER QUAND UNE ANCRE COMMENCE.
 *
 *  Toutes les boites de la maison sont baties sur le meme gabarit : « Ziel
 *  loeschen? », « Aufgabe stornieren? », « Schicht … » portent exactement le
 *  meme `.modal-bg .m-actions button.btn-prim`. Une boite laissee ouverte par
 *  ce qui precede serait donc prise pour la notre — et son bouton primaire
 *  detruirait un objet TROUVE dans le monde. On la ferme par « Abbrechen »,
 *  jamais par OK, et on le DIT dans le rapport. */
async function boxFreiMachen(page) {
  const da = await boxLesen(page);
  if (!da) return { war_offen: false };
  const zu = await boxSchliessen(page);
  return { war_offen: true, gelesen: da, geschlossen: !!zu.geschlossen, wie: zu.wie || null,
    grund: zu.geschlossen ? "" : `une boite « ${da.titel} » etait deja ouverte et n a pas pu etre refermee sans confirmer` };
}

/** La boite de la maison (components/Bestaetigen.jsx) : son titre, son texte,
 *  son champ obligatoire s il y en a un, et sa validation.
 *
 *  ELLE EST IDENTIFIEE AVANT D ETRE CONFIRMEE. `frageBestaetigen` prenait la
 *  PREMIERE `.modal-bg` du document, quelle qu elle fut, et cliquait son bouton
 *  primaire sans jamais comparer ce qu elle lisait a l objet du geste en cours.
 *  Toutes ces boites se ressemblent au pixel pres ; celle des Ziele detruit
 *  sans corbeille de restauration. `erwarteterTitel` est donc OBLIGATOIRE
 *  partout ou l on confirme quelque chose : le `.frage-t` porte le titre de
 *  l objet (Bestaetigen.jsx l.80, et les cinq `frage()` de ce cycle y mettent
 *  toutes `t.titel`). Si la boite nomme autre chose, on N Y TOUCHE PAS : on la
 *  ferme par « Abbrechen » et on rend le geste abandonne. */
async function frageBestaetigen(page, { grund = null, erwarteterTitel = null, sekunden = 8 } = {}) {
  const offen = await abwarten(page, boxAmSchirm, null, sekunden);
  if (!offen) return { boite: null, valide: false, boite_reste: false,
    grund: "aucune boite frage() ne s est ouverte (.modal-bg .modal.frage-box absent)" };

  // LE CONTROLE D IDENTITE, AVANT LE MOINDRE CLIC.
  if (erwarteterTitel && !String(offen.text || "").includes(erwarteterTitel)) {
    const zu = await boxSchliessen(page);
    return { boite: offen, valide: false, fremd: true, geschlossen: !!zu.geschlossen,
      boite_reste: !zu.geschlossen,
      grund: `la boite ouverte nomme « ${offen.text} », pas « ${erwarteterTitel} » — geste abandonne sans rien confirmer`
        + (zu.geschlossen ? " (elle a ete refermee par Abbrechen)" : " ET ELLE N A PAS PU ETRE REFERMEE") };
  }

  // TOUT CE QUE LA BOITE DEMANDE EST REMPLI AVANT QUE SON BOUTON NE SOIT
  // TOUCHE — le motif, le mot, ou LES DEUX. `frei` les exige ensemble
  // (Bestaetigen.jsx l.47) : n en remplir qu un laisse le bouton ferme.
  // On ne contourne rien. Si le bouton reste ferme APRES avoir rempli tout ce
  // que la boite demande, c est un FAIT, et il est dit plus bas avec le nom du
  // champ reste vide et le titre du bouton ferme.
  const gefuellt = (offen.eingabe || offen.wort_verlangt !== null)
    ? await boxFelderFuellen(page, grund || spur("ohne-anker", "tag-unbekannt"))
    : { ok: true, felder: 0, motiv: null, wort: null };
  // Le bouton de droite (`.btn-prim`) porte un libelle traduit ; sa PLACE et
  // sa classe, elles, ne le sont pas. Un bouton ferme n est jamais « clique » :
  // il dit pourquoi dans son `title` (n°55), et on le rapporte tel quel —
  // avec, depuis le 23.09, le NOM des champs restes vides malgre le
  // remplissage. Dire « bouton ferme » sans dire LEQUEL des deux champs
  // manque, ce serait refaire le defaut n°55 un etage plus haut.
  const valide = await page.evaluate(() => {
    const boite = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".frage-box");
    const b = boite && boite.querySelector(".m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton .btn-prim dans la boite" };
    if (b.disabled) {
      const istWortFeld = (e) => e.tagName === "INPUT"
        && String(e.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const leer = [...boite.querySelectorAll(".frage-voll")]
        .filter((e) => !String(e.value || "").trim())
        .map((e) => (istWortFeld(e)
          ? `le champ du mot de securite (placeholder « ${e.placeholder || ""} »)`
          : `le champ du motif « ${e.getAttribute("aria-label") || ""} »`));
      return { ok: false, leer,
        grund: `bouton ferme : ${b.getAttribute("title") || "sans motif"}`
          + (leer.length
            ? ` — reste(nt) vide(s) APRES remplissage : ${leer.join(" ; ")}`
            : " — et pourtant tous les champs de la boite portent une valeur") };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
  });
  await warten(900);
  // UNE BOITE QU ON N A PAS PU CONFIRMER NE RESTE PAS OUVERTE. Elle serait
  // reprise par l ancre suivante comme si elle etait la sienne.
  let geschlossen = null;
  if (!valide.ok) geschlossen = await boxSchliessen(page);
  const reste = await page.evaluate(() => !!document.querySelector(".modal-bg"));
  return { boite: offen, valide: !!valide.ok, geklickt: valide.text || null,
    // CE QUI A ETE ECRIT DANS LA BOITE EST RAPPORTE. La marque du lot posee
    // dans le motif se retrouve ensuite dans le Verlauf et sur les cartes :
    // le rapport doit dire ce qu on y a mis, sans quoi la trace est illisible.
    gefuellt, leer_geblieben: valide.leer || null,
    grund: valide.ok ? "" : valide.grund, abbruch: geschlossen, boite_reste: reste };
}

/** Pose une valeur dans un champ vise par un SELECTEUR (pas par un libelle) et
 *  reveille React par les deux evenements qu il ecoute. */
const wertSetzen = (page, selektor, wert, index = 0) => page.evaluate(({ s, w, i }) => {
  const els = [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length > 0);
  const el = els[i];
  if (!el) return { ok: false, grund: `aucun champ « ${s} » d index ${i} (${els.length} vus)` };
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
    const opt = [...el.options].find((x) => x.value === String(w));
    if (!opt) return { ok: false, grund: `aucune option de valeur « ${w} » dans « ${s} »`, optionen: [...el.options].map((x) => x.value) };
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gesetzt: opt.value, sichtbar: (opt.text || "").trim() };
  }
  el.focus(); setter.call(el, String(w));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gesetzt: el.value };
}, { s: selektor, w: wert, i: index });

/** Clique le premier bouton VISIBLE et ACTIF dont le texte commence par `ic`,
 *  dans le perimetre `selektor`. On vise la FEUILLE (un `button`), jamais son
 *  emballage, et on rend le rectangle du clic : un element hors ecran reste
 *  « clique » sans effet, et il faut pouvoir le dire. */
async function icKlick(page, selektor, ic, { index = 0 } = {}) {
  const r = await page.evaluate(({ s, g, i }) => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const wurzel = document.querySelector(s);
    if (!wurzel) return { ok: false, grund: `perimetre « ${s} » absent de l ecran` };
    const alle = [...wurzel.querySelectorAll("button")];
    const kand = alle.filter((b) => n(b.innerText).startsWith(g) && !b.disabled && b.getClientRects().length > 0);
    if (!kand.length) {
      return { ok: false, grund: `aucun bouton actif commencant par « ${g} » dans « ${s} »`,
        vorhanden: alle.map((b) => ({ text: n(b.innerText).slice(0, 40), zu: !!b.disabled })) };
    }
    const b = i < 0 ? kand[kand.length - 1] : kand[i];
    if (!b) return { ok: false, grund: `le bouton d index ${i} n existe pas`, kandidaten: kand.map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    b.click();
    return { ok: true, geklickt: n(b.innerText),
      kandidaten: kand.map((x) => n(x.innerText)),
      rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) },
      im_bild: q.width > 0 && q.height > 0 && q.bottom > 0 && q.top < (window.innerHeight || 0) };
  }, { s: selektor, g: ic, i: index });
  await warten(600);
  return r;
}

// ------------------------------------------------------------
//  L ECRAN « ALLE AUFGABEN » — lire une ligne, cliquer un bouton de ligne.
// ------------------------------------------------------------

/** Tout ce que la ligne d une tache DIT, sans rien interpreter.
 *
 *  LA LIGNE SE TROUVE PAR LA FIN DE SON TITRE, jamais par `includes`. Le
 *  `.taa-t` vaut `{q.ic} {t.titel}` (AufgabeZeile) : il FINIT donc par le
 *  titre. Avec `includes`, « … #1 » attrapait « … #10 », « #11 », « #12 » — la
 *  premiere ligne du DOM, qui n est pas triee par ordre de creation. On
 *  compte aussi les lignes qui repondent : deux reponses ne valent pas une
 *  cible, et le dire vaut mieux que prendre la premiere. */
const zeileLesen = (page, titel) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alle = [...document.querySelectorAll(".taa-zeile")];
  const treffer = alle.filter((x) => n((x.querySelector(".taa-t") || {}).innerText).endsWith(t));
  const z = treffer[0];
  if (!z) return { da: false, zeilen_auf_dem_schirm: alle.length, treffer: 0,
    titel_auf_dem_schirm: alle.slice(0, 12).map((x) => n((x.querySelector(".taa-t") || {}).innerText).slice(0, 60)) };
  if (treffer.length > 1) return { da: false, mehrdeutig: true, treffer: treffer.length,
    zeilen_auf_dem_schirm: alle.length,
    titel_auf_dem_schirm: treffer.map((x) => n((x.querySelector(".taa-t") || {}).innerText).slice(0, 60)) };
  const chip = z.querySelector(".drow .dchip .wchip");
  const verlauf = [...z.children].map((x) => n(x.innerText)).find((x) => x.startsWith("\u{1F553}")) || null;
  return {
    da: true,
    treffer: treffer.length,
    titel: n((z.querySelector(".taa-t") || {}).innerText),
    status_text: chip ? n(chip.innerText) : null,
    status_klasse: chip ? String(chip.className) : null,
    zeile_klasse: String(z.className),
    meta: n((z.querySelector(".drow-sub") || {}).innerText).slice(0, 200),
    marken: [...z.querySelectorAll(".taa-marken .kf-chip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) })),
    beschreibung: n((z.querySelector(".kf-item-g") || {}).innerText).slice(0, 160) || null,
    nachbesserung: n((z.querySelector(".hint.orange") || {}).innerText).slice(0, 200) || null,
    status_verlauf: verlauf,
    knoepfe: [...z.querySelectorAll(".taa-akt button")].map((b) => ({ text: n(b.innerText).slice(0, 40), zu: !!b.disabled })),
    textfelder: [...z.querySelectorAll(".taa-akt input.w-text")].map((i) => ({ aria: i.getAttribute("aria-label"), platz: i.placeholder, wert: i.value })),
    faden_offen: !!z.querySelector(".td-thread"),
    faden: [...z.querySelectorAll(".td-thread .td-msg")].map((m) => n(m.innerText).slice(0, 160)),
  };
}, titel);

/** Clique un bouton de LA LIGNE qui porte ce titre — par son pictogramme.
 *  Meme regle que `zeileLesen` : la fin du titre, et UNE SEULE ligne. Cliquer
 *  la premiere de plusieurs homonymes, c est jouer le geste sur la tache d un
 *  autre tour — et, pour la corbeille, la detruire.
 *
 *  23.09.2026, tour 5 — UNE LIGNE FRAICHEMENT CREEE PEUT MANQUER UN INSTANT.
 *  `zeileLesen`/`zustandAbwarten` reessaient deja avant de conclure ; ce clic
 *  concluait sur UNE SEULE lecture. `teamleiter-aufgabe-statut` cree sa tache,
 *  la voit « offen » (zustandAbwarten a reussi juste avant), puis clique
 *  « In Bearbeitung » et trouve ZERO ligne — meme ecran, meme session, aucune
 *  navigation entre les deux clics : le rouge « aucune ligne … #003 » (tour 4,
 *  BEWEIS-BE-teamleiter.jsonl) n est jamais un « mehrdeutig ». La ligne n est
 *  pas partie : une liste qui se reconcilie apres sa propre ecriture peut la
 *  faire disparaitre un instant du DOM avant de revenir. On reessaie donc une
 *  ligne ABSENTE comme on reessaie sa lecture ; une ligne AMBIGUE ou un bouton
 *  absent sur une ligne trouvee restent des faits immediats, jamais reessayes. */
async function zeileKlick(page, titel, ic, { index = 0, sekunden = 8 } = {}) {
  const fin = Date.now() + sekunden * 1000;
  let r;
  for (;;) {
    r = await page.evaluate(({ t, g, i }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const treffer = [...document.querySelectorAll(".taa-zeile")]
        .filter((x) => n((x.querySelector(".taa-t") || {}).innerText).endsWith(t));
      if (treffer.length > 1) {
        return { ok: false, mehrdeutig: true,
          grund: `${treffer.length} lignes portent le titre « ${t} » sur « Alle Aufgaben » : aucun geste n est joue sur une cible ambigue` };
      }
      const z = treffer[0];
      if (!z) return { ok: false, absente: true, grund: `aucune ligne « ${t} » sur l ecran « Alle Aufgaben »` };
      const alle = [...z.querySelectorAll(".taa-akt button")];
      const kand = alle.filter((b) => n(b.innerText).startsWith(g) && !b.disabled && b.getClientRects().length > 0);
      if (!kand.length) {
        return { ok: false, grund: `aucun bouton actif commencant par « ${g} » sur la ligne « ${t} »`,
          vorhanden: alle.map((b) => ({ text: n(b.innerText).slice(0, 40), zu: !!b.disabled })) };
      }
      const b = i < 0 ? kand[kand.length - 1] : kand[i];
      if (!b) return { ok: false, grund: `le bouton d index ${i} n existe pas`, kandidaten: kand.map((x) => n(x.innerText)) };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const q = b.getBoundingClientRect();
      b.click();
      return { ok: true, geklickt: n(b.innerText), kandidaten: kand.map((x) => n(x.innerText)),
        rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) } };
    }, { t: titel, g: ic, i: index });
    if (r.ok || !r.absente || Date.now() > fin) break;
    await warten(500);
  }
  await warten(700);
  return r;
}

/** La ligne dit-elle CET etat ? On ne compare jamais un libelle traduit : la
 *  couleur de la pastille, plus le fait qui separe les deux couples que la
 *  couleur confond (geprueft ⇄ erledigt, unzureichend ⇄ offen). */
function zustandStimmt(l, zustand) {
  if (!l || !l.da) return false;
  const k = String(l.status_klasse || "");
  const hatLupe = (l.marken || []).some((m) => String(m.text || "").startsWith(IC.lupe));
  const hatNachbesserung = !!l.nachbesserung;
  switch (zustand) {
    case "offen":        return /\bamber\b/.test(k) && !hatNachbesserung;
    case "in_arbeit":    return /\bblue\b/.test(k);
    case "blockiert":    return /\bred\b/.test(k);
    case "erledigt":     return /\bgreen\b/.test(k) && !hatLupe;
    case "geprueft":     return /\bgreen\b/.test(k) && hatLupe;
    case "unzureichend": return /\bamber\b/.test(k) && hatNachbesserung;
    case "storniert":    return /\bslate\b/.test(k);
    default:             return false;
  }
}

/** Attend que la ligne relise CET etat. La doctrine B laisse une ecriture
 *  mettre quelques secondes a se relire : on relit en boucle avant de
 *  conclure, jamais une fois apres un delai devine. */
async function zustandAbwarten(page, titel, zustand, sekunden = ELEMENT_S, korb = null) {
  const fin = Date.now() + sekunden * 1000;
  const debut = Date.now();
  // Les toasts deja au panier avant CETTE attente ne l arretent pas : un refus
  // d un pas precedent a deja ete juge par son pas.
  const schon = korb ? korb.alle.length : 0;
  let l = null;
  for (;;) {
    l = await zeileLesen(page, titel);
    // Le motif du refus vit dans un toast qui s efface en quelques secondes :
    // on le releve ICI, pas a la fin d une attente de vingt-cinq secondes.
    await toastsAufsammeln(page, korb);
    const s = Math.round((Date.now() - debut) / 100) / 10;
    if (zustandStimmt(l, zustand)) return { ok: true, zeile: l, toasts: korb ? korb.erste : null, sekunden: s };
    const refus = korb ? korb.alle.slice(schon).find((t) => t.typ === "err") : null;
    if (refus) return { ok: false, zeile: l, toasts: korb.erste, refus, sekunden: s };
    if (Date.now() > fin) return { ok: false, zeile: l, toasts: korb ? korb.erste : null, sekunden: s };
    await warten(500);
  }
}

// ------------------------------------------------------------
//  LA DATE TELLE QUE L ECRAN L ECRIT.
// ------------------------------------------------------------

/** La sous-ligne d une tache et la ligne d un Ziel ecrivent leur date par
 *  `dateLabel`, qui passe par `activeLocale()` : ni l ORDRE des trois nombres
 *  ni le separateur ne sont garantis (« 17.09.26 », « 09/17/26 », « 26. 09.
 *  17. »). Deviner quatre formes possibles, c est rendre FAIL sur un ecran
 *  juste des que le poste sert une autre langue — et l affichage vit sur
 *  l APPAREIL, pas dans l entreprise. On ne devine donc rien : on prend le
 *  groupe qui suit le « 📅 », on en extrait les nombres, et on verifie qu ils
 *  DISENT ce jour-la, dans n importe quel ordre. */
function datumSteht(text, iso) {
  const [y, m, d] = String(iso || "").split("-").map((x) => parseInt(x, 10));
  if (!y || !m || !d) return { ok: false, gefunden: [], grund: `date ISO illisible : « ${iso} »` };
  const stuecke = String(text || "").split("\u{1F4C5}").slice(1).map((s) => s.split("·")[0]);
  const gefunden = [];
  for (const s of stuecke) {
    const zahlen = (s.match(/\d+/g) || []).map((x) => parseInt(x, 10)).slice(0, 3);
    if (zahlen.length < 3) continue;
    gefunden.push(zahlen.join("|"));
    const rest = [...zahlen];
    const nimm = (v) => { const i = rest.indexOf(v); if (i < 0) return false; rest.splice(i, 1); return true; };
    // L annee d abord (deux ou quatre chiffres), puis le mois, puis le jour :
    // un 03.03 ne doit pas compter le meme nombre deux fois.
    if ((nimm(y) || nimm(y % 100)) && nimm(m) && nimm(d)) return { ok: true, gefunden: zahlen };
  }
  return { ok: false, gefunden,
    grund: gefunden.length
      ? `aucun groupe apres « 📅 » ne dit le ${iso} — nombres lus : ${gefunden.join(" / ")}`
      : "aucun groupe de trois nombres apres un « 📅 » dans ce texte" };
}

// ------------------------------------------------------------
//  FABRIQUER LA PRECONDITION — A L ECRAN, PAR LE FORMULAIRE DE LA MAISON.
// ------------------------------------------------------------

/** Le titre de la tache de recette : l ancre, le jour de l horloge, et un rang
 *  compte A L ECRAN parmi les lignes qui portent deja le meme prefixe. Deux
 *  lancements du meme jour ne se relisent donc jamais l un l autre
 *  (« rejouer ecrase et duplique »).
 *
 *  LE RANG EST ECRIT SUR TROIS CHIFFRES. « #1 » est une sous-chaine de « #10 »
 *  et de « #11 » : des le dixieme lancement d une meme marque le meme jour, une
 *  recherche par contenu attrapait la mauvaise ligne. « #001 » n est le debut
 *  d aucun autre rang. */
async function titelBauen(page, marke, tag) {
  const praefix = `BE-TL ${marke} ${tag}`;
  const schon = await page.evaluate((p) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".taa-zeile .taa-t")]
      .map((x) => n(x.innerText)).filter((x) => x.includes(p)).length;
  }, praefix);
  return `${praefix} #${String(schon + 1).padStart(3, "0")}`;
}

/** LE GESTE DE L ANCRE « zuweisen », reutilise comme precondition par les
 *  autres ancres du cycle. Ouvre le formulaire, le remplit, enregistre, et
 *  RELIT la ligne née. Rend tout ce qui a ete lu en chemin. */
async function aufgabeAnlegen(page, o, { marke, tag, beschreibung, prioritaet = "wichtig", frist = null }) {
  const nav = await zurAnsichtGemalt(page, o, "KOORDINATION", "Alle Aufgaben", "todosall");
  if (!nav.ok) return { ok: false, grund: `ecran « Alle Aufgaben » (todosall) non atteint : ${nav.grund}`, nav };

  const titel = await titelBauen(page, marke, tag);

  // Le bouton de l en-tete : `.sec-act.taa-kopf-akt` ne porte qu un seul
  // bouton commencant par « ＋ » (les deux autres sont le segment 📅/≣ et la
  // remise a zero des filtres « ✕ »).
  //
  // IL N EST RENDU QUE SANS FORMULAIRE OUVERT (TeamleiterBereich.jsx:825,
  // `{!form && …}`), et sans autre condition : aucun droit ne le cache. Le
  // second tour rendait sept BLOCKED « aucun bouton actif commencant par ＋ »
  // parce qu un formulaire `.taa-form` d un geste precedent (ou d un essai
  // interrompu) etait reste ouvert. On attend d abord l en-tete (l ecran
  // peut arriver apres la navigation), puis on referme un formulaire ouvert
  // par son « Abbrechen » (le seul `.btn-ghost.sm` du formulaire, l.483,
  // ferme tant que `busy`) et on attend que le ＋ revienne.
  const kopfBereit = await (async () => {
    const fin = Date.now() + 30000;
    let lu = null;
    while (Date.now() < fin) {
      lu = await page.evaluate(() => {
        const kopf = document.querySelector(".taa-kopf-akt");
        if (!kopf) return { kopf: false, form: false, plus: false };
        const form = document.querySelector(".taa-form");
        const plus = [...kopf.querySelectorAll("button")].some((b) => !b.disabled && String(b.innerText || "").trim().startsWith("＋"));
        if (form && !plus) {
          const ab = form.querySelector("button.btn-ghost.sm");
          if (ab && !ab.disabled) { ab.scrollIntoView({ block: "center", behavior: "instant" }); ab.click(); return { kopf: true, form: true, plus: false, geschlossen: true }; }
          return { kopf: true, form: true, plus: false, busy: !!(ab && ab.disabled) };
        }
        return { kopf: true, form: !!form, plus };
      });
      if (lu.kopf && lu.plus) break;
      await new Promise((r) => setTimeout(r, 600));
    }
    return lu;
  })();
  if (!kopfBereit || !kopfBereit.kopf) return { ok: false, grund: "l en-tete « Alle Aufgaben » (.taa-kopf-akt) ne s est pas rendu en 30 s", kopf: kopfBereit };
  if (!kopfBereit.plus) return { ok: false, grund: `le bouton « ＋ Aufgabe zuweisen » n est pas revenu en 30 s : ${kopfBereit.form ? (kopfBereit.busy ? "un formulaire est ouvert et son « Abbrechen » est ferme (busy : une ecriture n a pas rendu la main)" : "un formulaire .taa-form reste ouvert") : "aucun formulaire ouvert, et pourtant aucun ＋ actif"}`, kopf: kopfBereit };
  const auf = await icKlick(page, ".taa-kopf-akt", IC.plus);
  if (!auf.ok) return { ok: false, grund: `le bouton « ＋ Aufgabe zuweisen » n est pas offert : ${auf.grund}`, nav, auf, titel };

  const form = await abwarten(page, () => (document.querySelector(".taa-form") ? { da: true } : null), null, 10);
  if (!form) return { ok: false, grund: "le formulaire AufgabeFormular (.taa-form) ne s est pas ouvert apres le clic sur « ＋ Aufgabe zuweisen »", nav, auf, titel };

  // Abteilung, priorite, Frist, titre, description. Les deux `select` se
  // visent par leur RANG dans le formulaire (Abteilung puis Priorität) et par
  // la VALEUR de l option, jamais par son libelle traduit.
  const felder = {
    abteilung: await listeSetzen(page, ".taa-form .fp-form", 0, TL1_KOORD_ROLLEN, "teamleiter", 1),
    prioritaet: await listeSetzen(page, ".taa-form .fp-form", 1, TL1_TODO_PRIO, prioritaet),
    frist: frist ? await wertSetzen(page, ".taa-form input[type=date]", frist, 0) : { ok: true, gesetzt: null },
    titel: await wertSetzen(page, ".taa-form input.inp:not([type=file]):not([type=date])", titel, 0),
    beschreibung: await wertSetzen(page, ".taa-form textarea.inp", beschreibung, 0),
  };
  const fehlt = Object.entries(felder).filter(([, v]) => !v.ok);
  if (fehlt.length) {
    return { ok: false, titel, nav, auf, felder,
      grund: `le formulaire n offre pas tous ses champs : ${fehlt.map(([k, v]) => `${k} — ${v.grund}`).join(" ; ")}` };
  }
  await warten(400);

  const speichern = await page.evaluate(() => {
    const b = document.querySelector(".taa-form .taa-form-akt button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton .btn-prim dans .taa-form-akt" };
    if (b.disabled) return { ok: false, grund: `bouton « Zuweisen » ferme : ${b.getAttribute("title") || "sans motif"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
  });
  if (!speichern.ok) return { ok: false, titel, nav, auf, felder, speichern, grund: speichern.grund };

  // LA RELECTURE : la ligne existe-t-elle vraiment, et au bon etat ?
  //
  // LE PANIER SUIT L ATTENTE. Un toast d erreur vit neuf secondes ; l attente
  // en dure vingt-cinq. Lus apres coup, ils sont TOUJOURS vides — et la
  // reprise sur collision promise au §6 ne partait donc jamais.
  const korb = toastKorb();
  let zu = await zustandAbwarten(page, titel, "offen", ELEMENT_S, korb);
  if (!zu.ok) {
    // §6 du contrat : une collision d ecriture n est pas un defaut. On relit
    // l etat reel apres un rechargement, et on rejoue UNE fois.
    const kollision = (korb.alle || []).some((t) => /zwischenzeitlich|neue Version/i.test(t.text));
    if (kollision) {
      await schreibungenAbwarten(page, 60);
      await page.reload({ waitUntil: "networkidle2" });
      await warten(2500);
      zu = await zustandAbwarten(page, titel, "offen", ELEMENT_S, korb);
    }
  }
  const toasts = korb.alle;
  if (!zu.ok) {
    return { ok: false, titel, nav, auf, felder, speichern, toasts, toasts_sofort: korb.erste, zeile: zu.zeile,
      grund: `« Zuweisen » a ete clique et aucune ligne « ${titel} » a l etat offen n a ete relue en ${ELEMENT_S} s sur « Alle Aufgaben »`
        + (zu.zeile && zu.zeile.mehrdeutig ? ` — ${zu.zeile.treffer} lignes portent ce titre` : "")
        + (toasts.length ? ` — toasts releves pendant l attente : ${JSON.stringify(toasts).slice(0, 240)}` : " — aucun toast pendant l attente") };
  }
  await schreibungenAbwarten(page, 45);
  return { ok: true, titel, nav, auf, felder, speichern, toasts, toasts_sofort: korb.erste, zeile: zu.zeile };
}

/** Amene une tache fraiche jusqu au statut demande, par les seuls boutons de
 *  sa ligne. Rend la suite des etats relus : la preuve du chemin, pas du clic. */
async function bisZustand(page, titel, ziel) {
  const schritte = [];
  const korb = toastKorb();
  const pfad = { erledigt: [[IC.haken, "erledigt"]],
    geprueft: [[IC.haken, "erledigt"], [IC.haken, "geprueft"]] };
  for (const [ic, zustand] of (pfad[ziel] || [])) {
    const k = await zeileKlick(page, titel, ic);
    if (!k.ok) return { ok: false, schritte, grund: k.grund, letzter_klick: k, toasts: korb.alle };
    const z = await zustandAbwarten(page, titel, zustand, ELEMENT_S, korb);
    schritte.push({ geklickt: k.geklickt, kandidaten: k.kandidaten, erwartet: zustand,
      gelesen: z.zeile && { status_text: z.zeile.status_text, status_klasse: z.zeile.status_klasse, marken: z.zeile.marken } });
    if (!z.ok) {
      return { ok: false, schritte, toasts: korb.alle,
        grund: `apres « ${k.geklickt} » la ligne ne relit pas l etat « ${zustand} »`
          + (korb.alle.length ? ` — toasts releves pendant l attente : ${JSON.stringify(korb.alle).slice(0, 240)}` : "") };
    }
  }
  await schreibungenAbwarten(page, 45);
  return { ok: true, schritte, toasts: korb.alle };
}

// ------------------------------------------------------------
//  L ECRAN « MEINE AUFGABEN » — la carte du PORTEUR, et sa proposition
//  d organisation (le seul endroit de l app ou elle se pose).
// ------------------------------------------------------------
const karteLesen = (page, titel) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const alle = [...document.querySelectorAll(".kf-item")];
  const k = alle.find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
  if (!k) return { da: false, karten: alle.length };
  return {
    da: true,
    titel: n((k.querySelector(".kf-item-t") || {}).innerText),
    chips: [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) })),
    zeile: n((k.querySelector(".kf-item-z") || {}).innerText).slice(0, 220),
    org_block: !!k.querySelector(".td-org"),
    org_text: n((k.querySelector(".td-org .fns") || {}).innerText),
    org_datum: (k.querySelector(".td-org input[type=date]") || {}).value || null,
    knoepfe: [...k.querySelectorAll("button")].map((b) => n(b.innerText).slice(0, 40)).filter(Boolean),
  };
}, titel);

/** Le porteur propose son organisation : la date dans le champ de `.td-org`,
 *  puis « 📤 An Auftraggeber:in melden » (le seul bouton de ce bloc). */
async function organisationVorschlagen(page, o, titel, datum) {
  const nav = await zurAnsichtGemalt(page, o, "MEINE AUFGABEN", "Meine Aufgaben", "todos");
  if (!nav.ok) return { ok: false, grund: `ecran « Meine Aufgaben » (todos) non atteint : ${nav.grund}`, nav };

  const vorher = await abwarten(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
    return k ? { da: true, org: !!k.querySelector(".td-org") } : null;
  }, titel, 20);
  if (!vorher) return { ok: false, nav, grund: `la tache « ${titel} » n apparait pas dans « Meine Aufgaben » du Teamleiter (aucune carte .kf-item ne porte ce titre en 20 s)` };
  if (!vorher.org) {
    const k = await karteLesen(page, titel);
    return { ok: false, nav, karte: k,
      grund: "la carte est la mais ne porte aucun bloc `.td-org` : « Organisation vorschlagen » n est offert que sur une tache `quelle=zugewiesen`, non encore acceptee, au statut offen ou in_arbeit (TodoEcke.jsx l.554)" };
  }

  const gesetzt = await page.evaluate(({ t, d }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
    const f = k && k.querySelector(".td-org input[type=date]");
    if (!f) return { ok: false, grund: "aucun champ de date dans le bloc .td-org" };
    f.scrollIntoView({ block: "center", behavior: "instant" });
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    f.focus(); setter.call(f, String(d));
    f.dispatchEvent(new Event("input", { bubbles: true }));
    f.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gesetzt: f.value };
  }, { t: titel, d: datum });
  if (!gesetzt.ok) return { ok: false, nav, grund: gesetzt.grund };
  await warten(400);

  const melden = await page.evaluate((t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
    const b = k && k.querySelector(".td-org button");
    if (!b) return { ok: false, grund: "aucun bouton dans le bloc .td-org" };
    if (b.disabled) return { ok: false, grund: `bouton ferme : ${b.getAttribute("title") || "sans motif"}` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: n(b.innerText) };
  }, titel);
  if (!melden.ok) return { ok: false, nav, gesetzt, grund: melden.grund };

  // La carte du porteur doit relire « Organisation: vorgeschlagen ».
  const nachher = await abwarten(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll(".kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
    if (!k) return null;
    const z = n((k.querySelector(".kf-item-z") || {}).innerText);
    return z.includes("\u{1F5C2}") ? { zeile: z.slice(0, 220) } : null;
  }, titel, 25);
  await schreibungenAbwarten(page, 45);
  if (!nachher) {
    return { ok: false, nav, gesetzt, melden, karte: await karteLesen(page, titel),
      grund: `« ${melden.text} » a ete clique et la carte du porteur ne relit aucune ligne « 🗂 Organisation » en 25 s`,
      toasts: await toastsLesen(page) };
  }
  return { ok: true, nav, gesetzt, melden, karte_nachher: nachher };
}

// ------------------------------------------------------------
//  L ECRAN « ÜBERWACHUNG » — la carte d une tache assignee, cote demandeur.
// ------------------------------------------------------------
const ueberwachungLesen = (page, titel) => page.evaluate((t) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // La section des taches assignees se reconnait a son pictogramme (👁️) :
  // son titre, lui, est traduit.
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText).startsWith("\u{1F441}"));
  const wurzel = sec || document;
  const alle = [...wurzel.querySelectorAll(".kf-liste .kf-item")];
  const k = alle.find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
  if (!k) return { da: false, karten: alle.length, sektion: !!sec,
    titel_auf_dem_schirm: alle.slice(0, 12).map((x) => n((x.querySelector(".kf-item-t") || {}).innerText).slice(0, 60)) };
  const akt = [...k.querySelectorAll(".kf-lt-akt button")].map((b) => ({ text: n(b.innerText).slice(0, 40), klasse: String(b.className), zu: !!b.disabled }));
  return {
    da: true,
    titel: n((k.querySelector(".kf-item-t") || {}).innerText),
    chips: [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) })),
    zeile: n((k.querySelector(".kf-item-z") || {}).innerText).slice(0, 240),
    wartet: !!k.querySelector(".koo-wartet"),
    knoepfe: akt,
    // Deux faits d ecran que la langue ne traduit pas : le bouton PRIMAIRE
    // d acceptation n existe que sur « vorgeschlagen », le bloc de reprise
    // (OrganisationRuecknahme) n existe que sur « akzeptiert ».
    annahme_knopf: akt.some((b) => /btn-prim/.test(b.klasse)),
    ruecknahme_knopf: akt.some((b) => /btn-ghost/.test(b.klasse)),
    textfelder: [...k.querySelectorAll(".kf-lt-akt input.w-text")].map((i) => ({ aria: i.getAttribute("aria-label"), wert: i.value })),
  };
}, titel);

/** Clique un bouton de la carte d Überwachung, par son pictogramme. */
async function ueberwachungKlick(page, titel, ic, { index = 0 } = {}) {
  const r = await page.evaluate(({ t, g, i }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((s) => n((s.querySelector(".sec-n") || {}).innerText).startsWith("\u{1F441}"));
    const wurzel = sec || document;
    const k = [...wurzel.querySelectorAll(".kf-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
    if (!k) return { ok: false, grund: `aucune carte « ${t} » dans « ÜBERWACHUNG — ZUGEWIESENE AUFGABEN »` };
    const alle = [...k.querySelectorAll(".kf-lt-akt button")];
    const kand = alle.filter((b) => n(b.innerText).startsWith(g) && !b.disabled && b.getClientRects().length > 0);
    if (!kand.length) {
      return { ok: false, grund: `aucun bouton actif commencant par « ${g} » sur la carte « ${t} »`,
        vorhanden: alle.map((b) => ({ text: n(b.innerText).slice(0, 40), zu: !!b.disabled })) };
    }
    const b = i < 0 ? kand[kand.length - 1] : kand[i];
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    b.click();
    return { ok: true, geklickt: n(b.innerText), kandidaten: kand.map((x) => n(x.innerText)),
      rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) } };
  }, { t: titel, g: ic, i: index });
  await warten(700);
  return r;
}

/** La chaine complete qui met une tache en « Organisation vorgeschlagen » :
 *  on la cree, le porteur (le Teamleiter lui-meme) propose sa date, et on
 *  revient sur l Überwachung du demandeur. */
async function bisVorgeschlagen(page, o, marke, tag) {
  const neu = await aufgabeAnlegen(page, o, { marke, tag,
    beschreibung: "VT2609 · bloc BE — cycle Organisation, joue a l ecran.", frist: tag });
  if (!neu.ok) return { ok: false, etappe: "anlegen", ...neu };
  const vor = await organisationVorschlagen(page, o, neu.titel, tag);
  if (!vor.ok) return { ok: false, etappe: "vorschlagen", titel: neu.titel, anlegen: neu, vorschlag: vor, grund: vor.grund };
  const nav = await zurAnsichtGemalt(page, o, "KOORDINATION", "Überwachung", "ueberwachung");
  if (!nav.ok) return { ok: false, etappe: "ueberwachung", titel: neu.titel, anlegen: neu, vorschlag: vor,
    grund: `ecran « Überwachung » (ueberwachung) non atteint : ${nav.grund}` };
  const karte = await abwarten(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const k = [...document.querySelectorAll("section.sec .kf-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
    if (!k) return null;
    return k.querySelector(".kf-lt-akt button.btn-prim") ? { bereit: true } : null;
  }, neu.titel, 25);
  if (!karte) {
    return { ok: false, etappe: "annahme-knopf", titel: neu.titel, anlegen: neu, vorschlag: vor,
      karte: await ueberwachungLesen(page, neu.titel),
      grund: `la carte « ${neu.titel} » ne porte aucun bouton primaire d acceptation en 25 s sur l Überwachung : l organisation n a pas ete relue « vorgeschlagen » par cet ecran` };
  }
  return { ok: true, titel: neu.titel, anlegen: neu, vorschlag: vor };
}

// ------------------------------------------------------------
//  LES DEUX AUTRES EFFETS QUE LA FICHE NOMME — la trace et la cloche.
//
//  La fiche de « ＋ Aufgabe zuweisen » annonce TROIS effets : la ligne dans
//  state:koordination, la trace `aktion:"aufgabe_angelegt"` au Verlauf, et la
//  cloche `aufgabeZugewiesenNotif` vers `dispo:<Abteilung>`. Le lot ne lisait
//  que le premier : une regression qui aurait casse `melde()` ou `spure()`
//  laissait les dix ancres vertes.
//
//  ET ILS SONT LISIBLES ICI, sans changer de compte : le §2 assigne la tache a
//  « teamleiter » LUI-MEME, donc la cloche arrive sur le profil qui joue ; et
//  « verlauf » est dans son menu (roles.js l.182, « Verlauf global »).
//
//  UN CANAL QU ON N ATTEINT PAS N EST PAS UN FAIT MANQUANT. Les deux lectures
//  rendent `messbar: false` avec leur motif quand l ecran ne s ouvre pas — un
//  rouge d instrument ne doit pas se lire comme une porte muette.
// ------------------------------------------------------------

/** LA CLOCHE. Le panneau de `NotificationBell` groupe au-dela de six lignes et
 *  les groupes naissent REPLIES : on les deplie tous (un repli est un geste
 *  d ecran, il n ecrit rien) avant de chercher. Le texte de la cloche porte le
 *  titre de la tache (`aufgabeZugewiesenNotif`, ereignisse.js l.971). */
async function glockeLesen(page, titel) {
  const auf = await page.evaluate(() => {
    const b = document.querySelector(".nbell-wrap button.nbell");
    if (!b) return { ok: false, grund: "aucune cloche (.nbell-wrap button.nbell) dans la barre" };
    const badge = b.querySelector(".nbell-badge");
    if (!document.querySelector(".nbell-panel")) b.click();
    return { ok: true, badge: badge ? (badge.innerText || "").trim() : "0" };
  });
  if (!auf.ok) return { messbar: false, grund: auf.grund };
  const panel = await abwarten(page, () => (document.querySelector(".nbell-panel") ? { da: true } : null), null, 8);
  if (!panel) return { messbar: false, badge: auf.badge, grund: "le panneau de la cloche (.nbell-panel) ne s est pas ouvert en 8 s" };
  // Deplier tous les groupes replies (« ▸ ») — au plus trois passes.
  for (let i = 0; i < 3; i++) {
    const n = await page.evaluate(() => {
      const zu = [...document.querySelectorAll(".nbell-panel .nc-gruppe-h")]
        .filter((h) => ((h.querySelector(".nc-gruppe-pf") || {}).innerText || "").includes("▸"));
      zu.forEach((h) => h.click());
      return zu.length;
    });
    if (!n) break;
    await warten(400);
  }
  const gelesen = await page.evaluate((t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const p = document.querySelector(".nbell-panel");
    if (!p) return null;
    const items = [...p.querySelectorAll(".nc-item")].map((x) => n(x.innerText).slice(0, 220));
    return { eintraege: items.length, treffer: items.filter((x) => x.includes(t)),
      erste: items.slice(0, 6), gruppen: p.querySelectorAll(".nc-gruppe").length };
  }, titel);
  await page.evaluate(() => {
    const b = document.querySelector(".nbell-wrap button.nbell");
    if (b && document.querySelector(".nbell-panel")) b.click();
  });
  await warten(400);
  if (!gelesen) return { messbar: false, badge: auf.badge, grund: "le panneau de la cloche s est referme avant d avoir ete lu" };
  return { messbar: true, badge: auf.badge, ...gelesen, gefunden: gelesen.treffer.length > 0 };
}

/** LE VERLAUF. On atteint l ecran, on ECRIT le titre dans sa recherche (elle
 *  lit `nachher`, ou `spure()` a pose le titre — konsequenzen.js l.192) et on
 *  relit les lignes trouvees. On RELEVE le libelle de l acte sans le juger :
 *  `aktionLabel` est traduit, et §5 interdit de viser un libelle traduit. Ce
 *  qui est juge, c est qu une ligne EXISTE pour cette tache. */
async function verlaufSpurLesen(page, o, titel) {
  const nav = await zurAnsichtGemalt(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)", "verlauf");
  if (!nav.ok) return { messbar: false, nav, grund: `ecran « Verlauf » non atteint : ${nav.grund}` };
  const gesetzt = await wertSetzen(page, "input.vlf-such", titel, 0);
  if (!gesetzt.ok) return { messbar: false, nav, grund: `le champ de recherche du Verlauf est absent : ${gesetzt.grund}` };
  await warten(900);
  const gelesen = await abwarten(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const alle = [...document.querySelectorAll(".vlf-e")];
    const treffer = alle.filter((x) => n(x.innerText).includes(t));
    if (!treffer.length) return null;
    return { zeilen: alle.length,
      treffer: treffer.map((x) => ({
        aktion: n((x.querySelector(".vlf-akt") || {}).innerText).slice(0, 60),
        text: n(x.innerText).slice(0, 240) })) };
  }, titel, 20);
  if (!gelesen) {
    const leer = await page.evaluate(() => ({
      zeilen: document.querySelectorAll(".vlf-e").length,
      zahl: (document.querySelector(".vlf-zahl") || {}).innerText || "" }));
    return { messbar: true, gefunden: false, nav, suche: gesetzt.gesetzt, ...leer };
  }
  return { messbar: true, gefunden: true, nav, suche: gesetzt.gesetzt, ...gelesen };
}

// ============================================================
//  24.09.2026 — LE SEMOIR « aufgabe-gestern » (DECISION N°30 DU PUPITRE,
//  ENTSCHEIDUNG_30 de teamleiter-2.mjs, TRANCHEE PAR LE PROPRIÉTAIRE LE 24.09).
//
//  LA PANNE. be-lauf pose l horloge de la page a `${TAG}T10:00:00+02:00` a
//  CHAQUE lancement — la meme pour poser une Aufgabe et pour la relire.
//  teamleiter-eskalation-aufgabe-fallige (teamleiter-2.mjs) exige une Aufgabe
//  ASSIGNEE, encore ouverte, SANS Organisation, et NEE DEPUIS PLUS DE 24 H
//  (koordination/logic.js, eskalationsFaelligeAufgaben : `createdAt` compare
//  a `now`, tous deux lus par `new Date()` DANS LA PAGE — donc par l horloge
//  simulee). Dans un seul lancement, l age est toujours nul : la regle ne se
//  franchit jamais, quel que soit ce que la recette ecrirait.
//
//  LA REPARATION, DECIDEE PAR LE PROPRIÉTAIRE : semer la tache sous une horloge
//  ANTERIEURE. BE-SEMOIRE.json porte sur cette entree un champ optionnel
//  « uhr » (2026-10-06T08:00:00+02:00, 26 h avant l horloge normale du
//  07.10 10:00) ; be-treiben.mjs (saatSpielen) le relaie a
//  `be-lauf --uhr`, deja generique des le 24.09 (arg("uhr", …), passe tel
//  quel a rezeptSpielen → JOSAN_V10_UHR → window.__josanUhr.setzen). La
//  tache nait donc a 2026-10-06 08:00 ; l ancre consommatrice, jouee plus
//  tard a l horloge normale du tour, la trouve agee de plus de 24 h.
//
//  LE GESTE REUTILISE `aufgabeAnlegen` (S54, ci-dessus) tel quel : meme
//  formulaire « ＋ Aufgabe zuweisen », meme Abteilung « teamleiter » (la
//  raison en est ecrite en tete de ce fichier — KOORD_ROLLEN la nomme, la
//  cloche reste locale, et « Organisation vorschlagen » exige le porteur).
//  Rien ne touche ensuite a son statut : ni Organisation proposee, ni
//  cycle avance — l ancre consommatrice le dit elle-meme, « elle DESIGNE,
//  elle ne juge rien et ne change aucun statut » : la tache reste offene
//  jusqu au retrait de son poseur, « aufgabe-gestern-abbau ».
//
//  IDEMPOTENT (comme kraftstoff-saat) : une ligne « BE-TL eskal … » deja
//  presente est relue par son PREFIXE — jamais reposee. Le rang et le jour
//  exacts du titre varient d un lancement a l autre (titelBauen), jamais le
//  prefixe : c est donc lui qui identifie la marque de ce semoir, la ou
//  `zeileLesen`/`zeileKlick` du lot (fin de titre exacte) ne conviennent pas.
// ============================================================
const AUFGABE_ESKAL_PRAEFIX = "BE-TL eskal ";
const ESKAL_SEK = 240;

// ============================================================
//  24.09.2026 — LE PREFIXE NE SE LISAIT JAMAIS : LE TITRE A L ECRAN PORTE
//  L ICONE DE SA SOURCE.
//
//  MESURE. Tour 5 : « « BE-TL eskal 2026-10-06 #001 » a ete cree mais ne se
//  relit pas par son prefixe ». Le registre SAAT-BE-teamleiter.jsonl dit
//  pourquoi, dans `lu.anlegen.zeile.titel` : « 📌 BE-TL eskal 2026-10-06
//  #001 ». `.taa-t` rend `{q.ic} {t.titel}` (TeamleiterBereich.jsx,
//  AufgabeZeile ; `quelleInfo` de koordination/logic.js : 📌 zugewiesen,
//  🤖 auto_vorschlag, ✍️ selbst) — ce lot l ecrit lui-meme plus haut, au-dessus
//  de `zeileLesen` (« il FINIT donc par le titre »). `startsWith(praefix)` ne
//  pouvait donc etre vrai sur AUCUNE ligne : la relecture « ratait » une ligne
//  bien posee. Le « double espace » du motif (« BE-TL eskal  ») n est que le
//  gabarit « ${PRAEFIX} » qui rend l espace final du prefixe : il n est pour
//  rien dans l echec. Tour 6 : ne voyant pas #001, le semis a pose #002.
//
//  LA REPARATION. Le prefixe se compare au TITRE, icone de source retiree
//  (tout ce qui precede la premiere lettre ou le premier chiffre). La ligne
//  qui sert l ancre consommatrice se reconnait a des FAITS DE CLASSE, jamais a
//  un mot : l icone 📌 (source « zugewiesen », exigee par
//  `eskalationsFaelligeAufgaben`) et une pastille `amber` (offen/zugewiesen,
//  l etat « unberuehrt » que la regle demande). Plusieurs lignes marquees ne
//  sont plus une ambiguite pour le SEMIS : il n agit sur aucune, il constate
//  que la precondition existe ; toutes sont listees dans `lu`, et le retrait
//  les retire UNE PAR UNE par leur titre EXACT (rang #001, #002… : unique),
//  chaque boite controlee sur ce titre. `zeileKlick` garde sa propre garde
//  d ambiguite : deux lignes au meme titre exact ne recoivent aucun clic.
// ============================================================
/** Les lignes « BE-TL eskal … » de « Alle Aufgaben », lues dans le DOM.
 *  Declaree a part : `page.evaluate` et `abwarten` la recoivent telle quelle. */
function eskalZeilenAmSchirm(praefix) {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohneIcon = (s) => n(s).replace(/^[^\p{L}\p{N}]+/u, "");
  const alle = [...document.querySelectorAll(".taa-zeile")];
  const zeilen = alle.map((z) => {
    const roh = n((z.querySelector(".taa-t") || {}).innerText);
    const titel = ohneIcon(roh);
    if (!titel.startsWith(praefix)) return null;
    const chip = z.querySelector(".drow .dchip .wchip");
    const klasse = chip ? String(chip.className) : "";
    return {
      titel, roh,
      zugewiesen: roh.startsWith("\u{1F4CC}"),
      unberuehrt: /(^|\s)amber(\s|$)/.test(klasse),
      status_klasse: klasse || null,
      meta: n((z.querySelector(".drow-sub") || {}).innerText).slice(0, 200),
    };
  }).filter(Boolean);
  return { zeilen_auf_dem_schirm: alle.length, zeilen };
}
const aufgabeGesternZeilen = (page) => page.evaluate(eskalZeilenAmSchirm, AUFGABE_ESKAL_PRAEFIX);

/** Recharge UNE fois (ecritures parties d abord) et revient a « Alle
 *  Aufgaben » peinte. Rend { ok, grund?, schreibungen }. */
async function eskalNeuLaden(page, o) {
  const schreibungen = await schreibungenAbwarten(page, ESKAL_SEK);
  try { await page.reload({ waitUntil: "networkidle2" }); } catch { /* la navigation suivante tranche */ }
  const nav = await zurAnsichtGemalt(page, o, "KOORDINATION", "Alle Aufgaben", "todosall", ESKAL_SEK);
  return nav.ok ? { ok: true, schreibungen } : { ok: false, schreibungen, grund: `apres le rechargement, « Alle Aufgaben » : ${nav.grund}` };
}

/** LE SEMIS : relit une ligne deja posee (rien d ecrit), sinon en fabrique
 *  une neuve par le formulaire de l ancre « zuweisen » et la relit par son
 *  titre exact, par element (240 s), puis apres UN rechargement. */
async function aufgabeGesternSaeen(page, o) {
  const nav = await zurAnsichtGemalt(page, o, "KOORDINATION", "Alle Aufgaben", "todosall");
  if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `ecran « Alle Aufgaben » (todosall) non atteint : ${nav.grund}` };
  const tag = await heuteIso(page);
  const vorher = await aufgabeGesternZeilen(page);
  const tauglich = vorher.zeilen.filter((z) => z.zugewiesen && z.unberuehrt);
  if (tauglich.length) {
    return { statut: "PASS", lu: { tag, zeilen: vorher.zeilen,
      wie: `${tauglich.length} ligne(s) « BE-TL eskal … » assignee(s) (📌) et encore ouverte(s) (pastille amber) : relue(s), rien d ecrit`
        + (vorher.zeilen.length > 1 ? ` ; ${vorher.zeilen.length} lignes marquees en tout (residu des tours 5 et 6, ou la relecture ratait l icone) : aufgabe-gestern-abbau les retire toutes` : "") } };
  }
  const a = await aufgabeAnlegen(page, o, { marke: "eskal", tag,
    beschreibung: "VT2609 · bloc BE — semoir aufgabe-gestern (decision n°30 du pupitre) : Aufgabe posee sous une horloge anterieure pour que teamleiter-eskalation-aufgabe-fallige la trouve agee de plus de 24 h.",
    frist: null });
  if (!a.ok) return { statut: "BLOCKED", lu: { tag, vorher: vorher.zeilen, ...a }, grund: `precondition impossible : ${a.grund}` };
  const suche = { praefix: AUFGABE_ESKAL_PRAEFIX, titel: a.titel };
  const treffer = (arg) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const z = [...document.querySelectorAll(".taa-zeile")].find((x) =>
      n((x.querySelector(".taa-t") || {}).innerText).replace(/^[^\p{L}\p{N}]+/u, "") === arg.titel);
    if (!z || !arg.titel.startsWith(arg.praefix)) return null;
    const chip = z.querySelector(".drow .dchip .wchip");
    return { titel: arg.titel, roh: n((z.querySelector(".taa-t") || {}).innerText), status_klasse: chip ? String(chip.className) : null };
  };
  const gesehen = await abwarten(page, treffer, suche, ESKAL_SEK);
  if (!gesehen) {
    return { statut: "FAIL", lu: { tag, anlegen: a, nachher: await aufgabeGesternZeilen(page) },
      grund: `« ${a.titel} » a ete cree mais ne se relit pas, par son titre sans l icone de source, ${ESKAL_SEK} s apres` };
  }
  const neu = await eskalNeuLaden(page, o);
  if (!neu.ok) return { statut: "FAIL", lu: { tag, titel: a.titel, zeile: gesehen, schreibungen: neu.schreibungen }, grund: neu.grund };
  const gehalten = await abwarten(page, treffer, suche, ESKAL_SEK);
  if (!gehalten) {
    return { statut: "FAIL", lu: { tag, titel: a.titel, zeile: gesehen, schreibungen: neu.schreibungen },
      grund: `« ${a.titel} » se relisait avant le rechargement, plus apres (${ESKAL_SEK} s) : le serveur ne l a pas gardee` };
  }
  return { statut: "PASS", lu: { tag, titel: a.titel, zeile: gehalten, schreibungen: neu.schreibungen,
    wie: "aucune ligne « BE-TL eskal … » assignee et ouverte : une Aufgabe assignee, sans Organisation, est posee sous l horloge de ce semoir, relue apres un rechargement" } };
}

/** LE RETRAIT : le 🗑 du poseur sur CHACUNE de ses lignes (titre exact,
 *  motif marque, comme teamleiter-aufgabe-loeschen), chaque absence relue
 *  par element, puis UN rechargement et plus aucune ligne au prefixe.
 *  Aucune ligne a nous sur un ecran peint : PASS par relecture. */
async function aufgabeGesternAbbauen(page, o) {
  const nav = await zurAnsichtGemalt(page, o, "KOORDINATION", "Alle Aufgaben", "todosall");
  if (!nav.ok) return { statut: "BLOCKED", lu: { nav }, grund: `ecran « Alle Aufgaben » (todosall) non atteint : ${nav.grund}` };
  const tag = await heuteIso(page);
  const vorher = await aufgabeGesternZeilen(page);
  if (!vorher.zeilen.length) {
    return { statut: "PASS", lu: { tag, zeilen_auf_dem_schirm: vorher.zeilen_auf_dem_schirm,
      wie: `aucune ligne « ${AUFGABE_ESKAL_PRAEFIX}… » sur « Alle Aufgaben » peinte : rien a retirer` } };
  }
  const retirees = [];
  for (const zeile of vorher.zeilen) {
    const titel = zeile.titel;
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei, retirees, zeile }, grund: frei.grund };
    const k = await zeileKlick(page, titel, IC.korb);
    if (!k.ok) {
      return { statut: "BLOCKED", lu: { box: frei, titel, zeile, retirees, klick: k },
        grund: `le bouton « 🗑 » n est pas offert sur la ligne « ${titel} » : ${k.grund}` };
    }
    const box = await frageBestaetigen(page, { erwarteterTitel: titel,
      grund: spur("aufgabe-gestern-abbau", tag, titel) });
    if (!box.valide || box.boite_reste) {
      return { statut: "FAIL", lu: { titel, zeile, retirees, klick: k, boite: box },
        grund: `la question de danger s est ouverte sur « ${titel} » et n a pas pu etre confirmee : ${box.grund}` };
    }
    const weg = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zahl = [...document.querySelectorAll(".taa-zeile .taa-t")]
        .filter((x) => n(x.innerText).replace(/^[^\p{L}\p{N}]+/u, "") === t).length;
      return zahl === 0 ? { weg: t } : null;
    }, titel, ESKAL_SEK);
    if (!weg) {
      return { statut: "FAIL", lu: { titel, retirees, boite: box },
        grund: `la boite a ete confirmee et la ligne « ${titel} » se relit encore ${ESKAL_SEK} s apres` };
    }
    retirees.push(titel);
  }
  const neu = await eskalNeuLaden(page, o);
  if (!neu.ok) return { statut: "FAIL", lu: { tag, retirees, schreibungen: neu.schreibungen }, grund: neu.grund };
  const nachher = await aufgabeGesternZeilen(page);
  if (nachher.zeilen.length) {
    return { statut: "FAIL", lu: { tag, retirees, reste: nachher.zeilen },
      grund: `apres le rechargement, ${nachher.zeilen.length} ligne(s) « ${AUFGABE_ESKAL_PRAEFIX}… » se relisent encore : ${nachher.zeilen.map((z) => z.titel).join(", ")}` };
  }
  return { statut: "PASS", lu: { tag, retirees, schreibungen: neu.schreibungen, retire: true } };
}

export const GESTE = {
  // ============================================================
  //  S53 · Koordinations-Cockpit — l ecran d atterrissage du profil.
  //
  //  UNE LECTURE SE JOUE COMME UN GESTE : on va a l ecran et on relit ce que
  //  la fiche annonce. Quatre chiffres tabulaires, le radar des escalades avec
  //  les noms qu il porte, la boite des Berichte. Et le seul geste que ce
  //  cockpit offre vraiment — « Öffnen » d une escalade — est joue quand il y
  //  a une escalade a ouvrir : on mesure alors la vue OU l on arrive, puis on
  //  revient. Sans escalade, ce fait n est pas mesurable, et on le DIT au lieu
  //  de fabriquer un vert.
  // ============================================================
  "teamleiter-koord-cockpit": async (page, o) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const nav = await zurAnsicht(page, o, "KOORDINATION", "Koordination", "koord");
    if (!nav.ok) {
      return { statut: "BLOCKED", lu: { nav },
        grund: `ecran Koordination (vue koord) non atteint : ${nav.grund}` };
    }
    await warten(1500);

    // Le squelette (`KoordSkelett`) precede les chiffres tant que `ko.laedt` :
    // on attend le CONTENU, jamais une duree devinee.
    const cockpit = await abwarten(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      if (document.querySelector(".koo-skel")) return null;
      const betraege = [...document.querySelectorAll(".koo-betraege .kf-lt-b")].map((b) => ({
        etikett: n((b.querySelector(".lbl") || {}).innerText),
        wert: n((b.querySelector("b") || {}).innerText),
        klasse: String(((b.querySelector("b") || {}).className) || ""),
      }));
      if (betraege.length < 4) return null;
      const sek = [...document.querySelectorAll("section.sec")].map((s) => ({
        ic: n((s.querySelector(".sec-n") || {}).innerText),
        titel: n((s.querySelector(".sec-t") || {}).innerText).slice(0, 70),
      }));
      const esk = [...document.querySelectorAll(".esk-liste .kf-item")].map((k) => ({
        text: n((k.querySelector(".kf-item-t") || {}).innerText).slice(0, 120),
        schwere: String(k.className),
        objekte: n((k.querySelector(".kf-item-g") || {}).innerText).slice(0, 160) || null,
        oeffnen: !!k.querySelector("button"),
      }));
      const radar = sek.find((s) => s.ic === "\u{1F6A8}") || null;
      return {
        betraege, sektionen: sek, eskalationen: esk,
        eskalationen_kopf: radar ? radar.titel : null,
        ok_zeile: n((document.querySelector(".okrow") || {}).innerText).slice(0, 140) || null,
        warn_zeile: n((document.querySelector(".koo-warn") || {}).innerText).slice(0, 160) || null,
        berichte_da: [...document.querySelectorAll("section.sec .sec-n")].some((x) => n(x.innerText) === "\u{1F4E5}" || n(x.innerText) === "\u{1F5C2}"),
      };
    }, null, 30);

    if (!cockpit) {
      const skel = await page.evaluate(() => !!document.querySelector(".koo-skel"));
      return { statut: "FAIL", lu: { nav, skelett: skel },
        grund: skel
          ? "le Koordinations-Cockpit est reste sur son squelette (.koo-skel) plus de 30 s : ko.laedt n est jamais retombe"
          : "l ecran Koordination ne rend pas les quatre chiffres de « LAGE HEUTE » (.koo-betraege .kf-lt-b < 4) en 30 s" };
    }

    // LE SEUL GESTE DE CET ECRAN : « Öffnen » mene a la vue ou le fait se
    // traite (goto(e.ziel), TeamleiterBereich.jsx l.331-332).
    let oeffnen = { messbar: false, grund: "aucune escalade ne porte de bouton « Öffnen » : le radar est vide ou aucune de ses lignes n a de vue atteignable pour ce profil — la porte n est pas mesurable ici" };
    const mitKnopf = cockpit.eskalationen.findIndex((e) => e.oeffnen);
    if (mitKnopf >= 0) {
      // LA CIBLE SE RESOUT DANS LE CLIC, PAR SON TEXTE — jamais par le rang
      // d une lecture qui peut dater de trente secondes. `eskalationen()`
      // RETRIE la liste par gravite a chaque recalcul du cache : sur un staging
      // vivant, l index 3 ne designe plus la meme ligne, et le rapport nommait
      // alors une escalade que la recette n avait pas ouverte.
      const zielZeile = cockpit.eskalationen[mitKnopf].text;
      const k = await page.evaluate((t) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const it = [...document.querySelectorAll(".esk-liste .kf-item")]
          .find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).slice(0, 120) === t);
        if (!it) return { ok: false, verschwunden: true, grund: "la ligne d escalade relevee n est plus a l ecran (le radar s est retrie entre la lecture et le clic)" };
        const b = it.querySelector("button");
        if (!b) return { ok: false, grund: "la ligne d escalade retrouvee ne porte plus de bouton « Öffnen »" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, text: n(b.innerText) };
      }, zielZeile);
      if (!k.ok) {
        // Le radar a bouge entre la lecture et le clic : rien n a ete clique,
        // et il n y a donc rien a juger. On le DIT au lieu d attribuer un
        // verdict a une ligne qu on n a pas ouverte.
        oeffnen = { messbar: false, zeile: zielZeile, grund: k.grund };
      } else {
        await warten(2500);
        const wohin = await abwarten(page, () => {
          const b = document.querySelector(".side-grp-items button.on");
          return b ? { view: b.getAttribute("data-view"), eintrag: (b.innerText || "").replace(/\s+/g, " ").trim() } : null;
        }, null, 12);
        oeffnen = { messbar: true, zeile: zielZeile, geklickt: k.text || null,
          angekommen: wohin, verlassen: !!wohin && wohin.view !== "koord" };
        const zurueck = await zurAnsicht(page, o, "KOORDINATION", "Koordination", "koord");
        oeffnen.rueckkehr = zurueck.ok;
        await warten(1200);
      }
    }

    const lu = { box: frei, nav, ...cockpit, oeffnen };
    const etiketten = cockpit.betraege.map((b) => b.etikett).join(" | ");
    if (cockpit.betraege.length !== 4) {
      return { statut: "FAIL", lu, grund: `« LAGE HEUTE » rend ${cockpit.betraege.length} chiffres au lieu des quatre que la fiche nomme (Ziele heute, Ziele Woche, Aufgaben offen, überfällig) : ${etiketten}` };
    }
    if (cockpit.betraege.some((b) => !b.wert)) {
      return { statut: "FAIL", lu, grund: `un des quatre chiffres de « LAGE HEUTE » est vide : ${JSON.stringify(cockpit.betraege)}` };
    }
    if (oeffnen.messbar && !oeffnen.verlassen) {
      return { statut: "FAIL", lu, grund: `« ${oeffnen.geklickt} » a ete clique sur une escalade et la barre laterale reste sur « koord » : goto(e.ziel) n a mene nulle part` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S54 · ＋ Aufgabe zuweisen — la naissance d une tache.
  //
  //  Le formulaire est rempli champ par champ (Abteilung, priorite, Frist,
  //  titre, description), enregistre, puis la LIGNE est relue sur l ecran :
  //  son titre, sa pastille d etat, sa sous-ligne (source · von · Frist ·
  //  priorite). Un bouton clique sans ligne relue n est pas un PASS.
  //
  //  ET LES DEUX AUTRES EFFETS DE LA FICHE SONT RELUS AUSSI : la cloche
  //  `aufgabeZugewiesenNotif` dans le panneau de la barre, et la trace
  //  `aufgabe_angelegt` au Verlauf. Ils sont lisibles sans changer de compte
  //  (la tache est assignee au Teamleiter lui-meme, §2), et sans eux une
  //  regression de `melde()` ou de `spure()` laisserait ce lot tout vert.
  // ============================================================
  "teamleiter-aufgabe-zuweisen": async (page, o, g) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);
    const neu = await aufgabeAnlegen(page, o, { marke: "zuweisen", tag,
      beschreibung: "VT2609 · bloc BE — Aufgabe zugewiesen und am Schirm nachgelesen.",
      prioritaet: "wichtig", frist: tag });
    if (!neu.ok) {
      const blockierend = /non atteint|n est pas offert|ne s est pas ouvert|n offre pas|squelette/.test(String(neu.grund || ""));
      return { statut: blockierend ? "BLOCKED" : "FAIL", lu: { box: frei, ...neu }, grund: neu.grund };
    }
    const z = neu.zeile;
    // La sous-ligne DIT la source et le demandeur : c est le fait que la
    // fiche nomme (`quelle:"zugewiesen"`, `zugewiesenVon:akteur`).
    const frist = datumSteht(z.meta, tag);

    // LES DEUX AUTRES CANAUX. La cloche d abord (elle est dans la barre, donc
    // sans navigation), le Verlauf ensuite — il quitte « Alle Aufgaben », ce
    // qui ne coute rien : la ligne a deja ete relue.
    const glocke = await glockeLesen(page, neu.titel);
    const verlauf = await verlaufSpurLesen(page, o, neu.titel);

    const lu = { box: frei, titel: neu.titel, frist_gesetzt: neu.felder.frist.gesetzt,
      abteilung_gesetzt: neu.felder.abteilung, zeile: z, toasts: neu.toasts,
      frist_in_der_zeile: frist.ok, frist_gelesen: frist.gefunden,
      frist_formen_zum_vergleich: tagLabelsVon(tag),
      glocke, verlauf };
    if (!String(z.titel || "").endsWith(neu.titel)) {
      return { statut: "FAIL", lu, grund: `la ligne relue porte « ${z.titel} » et non le titre saisi « ${neu.titel} »` };
    }
    if (!/\bamber\b/.test(String(z.status_klasse || ""))) {
      return { statut: "FAIL", lu, grund: `la tache naît avec la pastille « ${z.status_klasse} » : le statut de naissance est « offen », dont la couleur de la maison est amber (WCHIP_FARBE)` };
    }
    if (!frist.ok) {
      return { statut: "FAIL", lu, grund: `la Frist ${tag} a ete saisie et la sous-ligne de la tache ne la relit pas : « ${z.meta} » (${frist.grund})` };
    }
    // Un canal qu on n a pas su ouvrir ne vaut pas un refus de la porte : on le
    // releve, et le verdict ne porte que sur ce qui a pu etre lu.
    if (glocke.messbar && !glocke.gefunden) {
      return { statut: "FAIL", lu, grund: `la tache « ${neu.titel} » est a l ecran et AUCUNE cloche ne la nomme dans le panneau (${glocke.eintraege} entree(s) lues, badge « ${glocke.badge} ») : la fiche annonce aufgabeZugewiesenNotif vers dispo:teamleiter` };
    }
    if (verlauf.messbar && !verlauf.gefunden) {
      return { statut: "FAIL", lu, grund: `la tache « ${neu.titel} » est a l ecran et le Verlauf ne porte AUCUNE ligne a son nom : la fiche annonce la trace aktion:"aufgabe_angelegt" (recherche posee : « ${verlauf.suche} », ${verlauf.zeilen} ligne(s) affichees)` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S54 · Le cycle de statut d une ligne — les cinq boutons de la fiche.
  //
  //  DEUX TACHES, parce que « Stornieren » est sans retour sur cet ecran (la
  //  boite le dit en toutes lettres) : la premiere parcourt In Bearbeitung →
  //  Blockiert → Weiter → Erledigt, la seconde sert au seul Stornieren, avec
  //  sa question de danger. Chaque pas est relu dans la PASTILLE avant le
  //  suivant, et le dernier pas de `statusVerlauf` est relu sur la ligne.
  //
  //  UNE SUBTILITE MESUREE DANS LE CODE : au statut « blockiert », DEUX
  //  boutons commencent par « ▶ » (In Bearbeitung reste offert, et Weiter
  //  s ajoute). Les deux appellent `setStatus("in_arbeit")` : l effet est le
  //  meme. On clique le dernier, on NOMME les deux dans `lu`, et c est l etat
  //  relu qui tranche — jamais le libelle du bouton.
  // ============================================================
  "teamleiter-aufgabe-statut": async (page, o, g) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);
    const a = await aufgabeAnlegen(page, o, { marke: "statut", tag,
      beschreibung: "VT2609 · bloc BE — cycle de statut, joue bouton par bouton.", frist: tag });
    if (!a.ok) return { statut: "BLOCKED", lu: { box: frei, ...a }, grund: `precondition impossible : ${a.grund}` };

    const schritte = [];
    const zyklusKorb = toastKorb();
    const folge = [
      { ic: IC.weiter, index: 0, erwartet: "in_arbeit", was: "In Bearbeitung" },
      { ic: IC.blockiert, index: 0, erwartet: "blockiert", was: "Blockiert" },
      { ic: IC.weiter, index: -1, erwartet: "in_arbeit", was: "Weiter" },
      { ic: IC.haken, index: 0, erwartet: "erledigt", was: "Erledigt" },
    ];
    for (const s of folge) {
      const k = await zeileKlick(page, a.titel, s.ic, { index: s.index });
      if (!k.ok) {
        return { statut: "BLOCKED", lu: { titel: a.titel, schritte, letzter_klick: k },
          grund: `« ${s.was} » n est pas offert sur la ligne : ${k.grund}` };
      }
      const z = await zustandAbwarten(page, a.titel, s.erwartet, ELEMENT_S, zyklusKorb);
      schritte.push({ was: s.was, geklickt: k.geklickt, kandidaten: k.kandidaten, rechteck: k.rechteck,
        erwartet: s.erwartet,
        gelesen: z.zeile && { status_text: z.zeile.status_text, status_klasse: z.zeile.status_klasse,
          zeile_klasse: z.zeile.zeile_klasse, status_verlauf: z.zeile.status_verlauf } });
      if (!z.ok) {
        return { statut: "FAIL", lu: { box: frei, titel: a.titel, schritte, toasts: zyklusKorb.alle },
          grund: `apres « ${k.geklickt} » la ligne ne relit pas l etat « ${s.erwartet} » en ${z.sekunden} s${z.refus ? ` — la porte a refuse : « ${z.refus.text} »` : ""} (pastille lue : ${z.zeile && z.zeile.status_klasse})`
            + (zyklusKorb.alle.length ? ` — toasts releves pendant l attente : ${JSON.stringify(zyklusKorb.alle).slice(0, 240)}` : "") };
      }
    }
    await schreibungenAbwarten(page, 45);

    // LE CINQUIEME BOUTON, sur une tache neuve : il est sans retour.
    const b = await aufgabeAnlegen(page, o, { marke: "storno", tag,
      beschreibung: "VT2609 · bloc BE — Stornieren et sa question de danger.", frist: tag });
    let storno = { gespielt: false, grund: b.grund || "" };
    if (b.ok) {
      const k = await zeileKlick(page, b.titel, IC.storno);
      if (!k.ok) {
        storno = { gespielt: false, grund: `« Stornieren » n est pas offert : ${k.grund}` };
      } else {
        // La boite est IDENTIFIEE par le titre de NOTRE tache avant d etre
        // confirmee : « Aufgabe stornieren? » porte `t.titel` dans son
        // `.frage-t` (TeamleiterBereich.jsx l.641-645). Et le motif, si la
        // boite en demande un, porte la marque du lot : une annulation se
        // relit ensuite avec le nom de l ancre qui l a posee.
        const box = await frageBestaetigen(page, { erwarteterTitel: b.titel,
          grund: spur("statut-stornieren", tag, b.titel) });
        const stornoKorb = toastKorb();
        const z = box.valide
          ? await zustandAbwarten(page, b.titel, "storniert", ELEMENT_S, stornoKorb)
          : { ok: false, zeile: await zeileLesen(page, b.titel) };
        storno = { gespielt: true, titel: b.titel, geklickt: k.geklickt, boite: box,
          gelesen: z.zeile && { status_text: z.zeile.status_text, status_klasse: z.zeile.status_klasse,
            knoepfe: (z.zeile.knoepfe || []).map((x) => x.text) },
          toasts: stornoKorb.alle, erreicht: z.ok };
        await schreibungenAbwarten(page, 45);
      }
    }

    const lu = { box: frei, zyklus: { titel: a.titel, schritte, toasts: zyklusKorb.alle }, stornieren: storno };
    if (!storno.gespielt) {
      return { statut: "FAIL", lu, grund: `les quatre pas du cycle sont relus, mais « Stornieren » n a pas pu etre joue : ${storno.grund}` };
    }
    if (!storno.boite.boite) {
      return { statut: "FAIL", lu, grund: "« Stornieren » a ete clique et aucune question de danger ne s est ouverte : la fiche exige la boite qui dit « Eine stornierte Aufgabe kann auf diesem Bildschirm nicht wieder geöffnet werden »" };
    }
    if (storno.boite.fremd) {
      return { statut: "BLOCKED", lu, grund: `la boite ouverte apres « ✕ Stornieren » ne nomme pas la tache de la recette : ${storno.boite.grund} — rien n a ete confirme` };
    }
    if (!storno.boite.valide || storno.boite.boite_reste) {
      return { statut: "FAIL", lu, grund: `la question de danger s est ouverte et n a pas pu etre confirmee : ${storno.boite.grund}` };
    }
    if (!storno.erreicht) {
      return { statut: "FAIL", lu, grund: `la question de danger a ete confirmee et la ligne ne relit pas l etat « storniert » (pastille lue : ${storno.gelesen && storno.gelesen.status_klasse})` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S54 · Abschließen (geprüft) / Unzureichend — les deux reponses du poseur.
  //
  //  DEUX TACHES, pour une raison de mesure : au statut « unzureichend » la
  //  ligne porte DEUX boutons « ✓ » (Erledigt reste offert, Abschließen
  //  s ajoute), et au statut « erledigt » elle n en porte qu UN. On joue donc
  //  chaque reponse depuis « erledigt », ou le pictogramme est sans ambiguite.
  //  Le renvoi passe par sa boite a texte OBLIGATOIRE : sans texte, la porte
  //  n est jamais appelee — on remplit, on confirme, et on relit le bandeau
  //  « ↩ Nachzubessern » qui reste sous les yeux du porteur.
  // ============================================================
  "teamleiter-aufgabe-pruefung": async (page, o, g) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);

    // ① L ENDABNAHME.
    const a = await aufgabeAnlegen(page, o, { marke: "geprueft", tag,
      beschreibung: "VT2609 · bloc BE — Endabnahme d une Aufgabe rendue.", frist: tag });
    if (!a.ok) return { statut: "BLOCKED", lu: { box: frei, ...a }, grund: `precondition impossible : ${a.grund}` };
    const bisErledigt = await bisZustand(page, a.titel, "erledigt");
    if (!bisErledigt.ok) {
      return { statut: "BLOCKED", lu: { titel: a.titel, weg: bisErledigt },
        grund: `la tache n a pas pu etre amenee a « erledigt » : ${bisErledigt.grund}` };
    }
    const kA = await zeileKlick(page, a.titel, IC.haken);
    if (!kA.ok) {
      return { statut: "BLOCKED", lu: { titel: a.titel, weg: bisErledigt, klick: kA },
        grund: `« ✓ Abschließen (geprüft) » n est pas offert sur une tache « erledigt » : ${kA.grund}` };
    }
    const korbA = toastKorb();
    const zA = await zustandAbwarten(page, a.titel, "geprueft", ELEMENT_S, korbA);
    await schreibungenAbwarten(page, 45);

    // ② LE RENVOI MOTIVE, sur une seconde tache rendue.
    const b = await aufgabeAnlegen(page, o, { marke: "unzureich", tag,
      beschreibung: "VT2609 · bloc BE — renvoi motive d une Aufgabe rendue.", frist: tag });
    let renvoi = { gespielt: false, grund: b.grund || "" };
    // LE MOTIF PORTE LA MARQUE DU LOT, et reste court : il est RELU sur la
    // ligne, dans le bandeau « ↩ Nachzubessern » que `zeileLesen` coupe a 200
    // caracteres. Le titre de la tache n y est donc pas repete — la tache
    // survit au geste et le bandeau vit deja sur sa ligne.
    const motif = spur("pruefung-unzureichend", tag) + " — es fehlt der Nachweis der Durchfuehrung.";
    if (b.ok) {
      const bisB = await bisZustand(page, b.titel, "erledigt");
      if (!bisB.ok) {
        renvoi = { gespielt: false, grund: `la seconde tache n a pas pu etre amenee a « erledigt » : ${bisB.grund}`, weg: bisB };
      } else {
        const kB = await zeileKlick(page, b.titel, IC.zurueck);
        if (!kB.ok) {
          renvoi = { gespielt: false, grund: `« ↩ Unzureichend » n est pas offert : ${kB.grund}` };
        } else {
          // « Aufgabe zurückgeben? » porte `t.titel` dans son `.frage-t`
          // (TeamleiterBereich.jsx l.492-494) : la boite est identifiee avant
          // que son bouton primaire ne soit touche.
          const box = await frageBestaetigen(page, { grund: motif, erwarteterTitel: b.titel });
          const korbB = toastKorb();
          const zB = box.valide
            ? await zustandAbwarten(page, b.titel, "unzureichend", ELEMENT_S, korbB)
            : { ok: false, zeile: await zeileLesen(page, b.titel) };
          renvoi = { gespielt: true, titel: b.titel, geklickt: kB.geklickt, boite: box, motif,
            gelesen: zB.zeile && { status_text: zB.zeile.status_text, status_klasse: zB.zeile.status_klasse,
              nachbesserung: zB.zeile.nachbesserung, knoepfe: (zB.zeile.knoepfe || []).map((x) => x.text) },
            toasts: korbB.alle, erreicht: zB.ok };
          await schreibungenAbwarten(page, 45);
        }
      }
    }

    const lu = {
      box: frei,
      endabnahme: { titel: a.titel, weg: bisErledigt.schritte, geklickt: kA.geklickt, kandidaten: kA.kandidaten,
        gelesen: zA.zeile && { status_text: zA.zeile.status_text, status_klasse: zA.zeile.status_klasse,
          marken: zA.zeile.marken, knoepfe: (zA.zeile.knoepfe || []).map((x) => x.text) },
        toasts: korbA.alle, erreicht: zA.ok },
      renvoi,
    };
    if (!zA.ok) {
      return { statut: "FAIL", lu, grund: `« ${kA.geklickt} » a ete clique et la ligne ne porte pas la marque de l Endabnahme : la fiche exige le jeton « 🔎 <prüfer> » (.taa-marken .kf-chip.gruen) sur une tache geprueft — marques lues : ${JSON.stringify(zA.zeile && zA.zeile.marken)}` };
    }
    if (!renvoi.gespielt) {
      return { statut: "FAIL", lu, grund: `l Endabnahme est relue, mais « Unzureichend » n a pas pu etre joue : ${renvoi.grund}` };
    }
    if (!renvoi.boite.boite) {
      return { statut: "FAIL", lu, grund: "« ↩ Unzureichend » a ete clique et aucune boite « Aufgabe zurückgeben? » ne s est ouverte : le champ « Was ist nachzubessern? » est obligatoire, sans lui la porte n est jamais appelee" };
    }
    if (renvoi.boite.fremd) {
      return { statut: "BLOCKED", lu, grund: `la boite ouverte apres « ↩ Unzureichend » ne nomme pas la tache de la recette : ${renvoi.boite.grund} — rien n a ete confirme` };
    }
    if (!renvoi.boite.valide || renvoi.boite.boite_reste) {
      return { statut: "FAIL", lu, grund: `le motif a ete saisi et la boite n a pas pu etre confirmee : ${renvoi.boite.grund}` };
    }
    if (!renvoi.erreicht) {
      return { statut: "FAIL", lu, grund: `le motif a ete saisi et confirme, et la ligne ne relit pas l etat « unzureichend » avec son bandeau « ↩ Nachzubessern » (lu : ${renvoi.gelesen && renvoi.gelesen.nachbesserung})` };
    }
    if (!String(renvoi.gelesen.nachbesserung || "").includes("Nachweis")) {
      return { statut: "FAIL", lu, grund: `le bandeau de la ligne ne relit pas le motif saisi : « ${renvoi.gelesen.nachbesserung} » au lieu de « ${motif} »` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S55 · Prüfung aufheben — defaire une Endabnahme posee par erreur.
  //
  //  Trois temps, et le premier est un ECRAN qui s ouvre : le bouton « ↺
  //  Prüfung » fait apparaitre le champ « Begründung » (la ligne passe de UN
  //  champ texte a DEUX : le motif, puis « + Unteraufgabe »). On mesure cette
  //  apparition, on saisit le motif, on reclique, on confirme la question de
  //  danger, et on relit que le jeton « 🔎 » a DISPARU — la fiche le dit :
  //  « l ecran cesse d affirmer une Endabnahme qui n existe plus ».
  // ============================================================
  "teamleiter-aufgabe-pruefung-aufheben": async (page, o, g) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);
    const a = await aufgabeAnlegen(page, o, { marke: "aufheben", tag,
      beschreibung: "VT2609 · bloc BE — Endabnahme puis sa levee motivee.", frist: tag });
    if (!a.ok) return { statut: "BLOCKED", lu: { box: frei, ...a }, grund: `precondition impossible : ${a.grund}` };

    const weg = await bisZustand(page, a.titel, "geprueft");
    if (!weg.ok) {
      return { statut: "BLOCKED", lu: { titel: a.titel, weg },
        grund: `la tache n a pas pu etre amenee a « geprueft » : ${weg.grund}` };
    }
    const vorher = await zeileLesen(page, a.titel);
    const felderVorher = (vorher.textfelder || []).length;

    const auf = await zeileKlick(page, a.titel, IC.kreis);
    if (!auf.ok) {
      return { statut: "BLOCKED", lu: { titel: a.titel, weg, zeile_vorher: vorher },
        grund: `« ↺ Prüfung » n est pas offert sur une tache geprueft : ${auf.grund}` };
    }
    const mitFeld = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".taa-zeile")].find((x) => n((x.querySelector(".taa-t") || {}).innerText).endsWith(t));
      if (!z) return null;
      const f = [...z.querySelectorAll(".taa-akt input.w-text")];
      return f.length >= 2 ? { felder: f.length, aria: f.map((x) => x.getAttribute("aria-label")) } : null;
    }, a.titel, 10);
    if (!mitFeld) {
      return { statut: "FAIL", lu: { titel: a.titel, weg, zeile_vorher: vorher, felder_vorher: felderVorher, klick: auf, zeile: await zeileLesen(page, a.titel) },
        grund: "« ↺ Prüfung » a ete clique et aucun champ « Begründung » n est apparu sur la ligne (le compte de .taa-akt input.w-text n a pas augmente)" };
    }

    const motif = "VT2609 · bloc BE — Endabnahme irrtuemlich gesetzt.";
    const gesetzt = await page.evaluate(({ t, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".taa-zeile")].find((x) => n((x.querySelector(".taa-t") || {}).innerText).endsWith(t));
      const f = z && z.querySelector(".taa-akt input.w-text");
      if (!f) return { ok: false, grund: "aucun champ .w-text sur la ligne" };
      f.scrollIntoView({ block: "center", behavior: "instant" });
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      f.focus(); setter.call(f, m);
      f.dispatchEvent(new Event("input", { bubbles: true }));
      f.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, wert: f.value, aria: f.getAttribute("aria-label") };
    }, { t: a.titel, m: motif });
    if (!gesetzt.ok) {
      return { statut: "FAIL", lu: { titel: a.titel, weg, klick: auf, feld: gesetzt }, grund: gesetzt.grund };
    }
    await warten(500);

    const los = await zeileKlick(page, a.titel, IC.kreis);
    if (!los.ok) {
      return { statut: "FAIL", lu: { titel: a.titel, weg, klick: auf, feld: gesetzt, zweiter_klick: los, zeile: await zeileLesen(page, a.titel) },
        grund: `le motif est saisi et le bouton « ↺ Prüfung » reste ferme ou absent : ${los.grund}` };
    }
    // « Endabnahme dieser Aufgabe aufheben? » porte `t.titel` dans son
    // `.frage-t` (TeamleiterBereich.jsx l.519-521). Le motif de la LIGNE a
    // deja ete saisi ci-dessus ; si la BOITE en demande un a son tour, il
    // porte la marque du lot — les deux ne se remplacent pas l un l autre.
    const box = await frageBestaetigen(page, { erwarteterTitel: a.titel,
      grund: spur("pruefung-aufheben", tag, a.titel) });
    const korb = toastKorb();
    const nach = box.valide
      ? await zustandAbwarten(page, a.titel, "erledigt", ELEMENT_S, korb)
      : { ok: false, zeile: await zeileLesen(page, a.titel) };
    await schreibungenAbwarten(page, 45);

    const lu = { box: frei, titel: a.titel, weg: weg.schritte, toasts: korb.alle,
      zeile_vorher: { status_klasse: vorher.status_klasse, marken: vorher.marken, textfelder: felderVorher },
      oeffnen: auf, feld_erschienen: mitFeld, motif, feld: gesetzt, zweiter_klick: los, boite: box,
      zeile_nachher: nach.zeile && { status_text: nach.zeile.status_text, status_klasse: nach.zeile.status_klasse,
        marken: nach.zeile.marken, knoepfe: (nach.zeile.knoepfe || []).map((x) => x.text) } };
    if (!box.boite) {
      return { statut: "FAIL", lu, grund: "le motif est saisi, « ↺ Prüfung » est clique et aucune question de danger ne s est ouverte : la fiche exige la boite « Endabnahme dieser Aufgabe aufheben? »" };
    }
    if (box.fremd) {
      return { statut: "BLOCKED", lu, grund: `la boite ouverte apres « ↺ Prüfung » ne nomme pas la tache de la recette : ${box.grund} — rien n a ete confirme` };
    }
    if (!box.valide || box.boite_reste) {
      return { statut: "FAIL", lu, grund: `la question de danger s est ouverte et n a pas pu etre confirmee : ${box.grund}` };
    }
    if (!nach.ok) {
      return { statut: "FAIL", lu, grund: `la levee a ete confirmee et la ligne ne relit pas l etat « erledigt » sans la marque « 🔎 » en ${ELEMENT_S} s (pastille : ${nach.zeile && nach.zeile.status_klasse}, marques : ${JSON.stringify(nach.zeile && nach.zeile.marken)})` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S55 · Überwachung › Organisation akzeptieren.
  //
  //  LA PRECONDITION SE FABRIQUE A L ECRAN, EN TROIS ECRANS : la tache naît
  //  sur « Alle Aufgaben », le PORTEUR (ici le Teamleiter lui-meme) propose sa
  //  date sur « Meine Aufgaben » — c est le seul endroit de l app qui offre ce
  //  geste —, et le DEMANDEUR l accepte sur « Überwachung ».
  //
  //  Le fait se lit a DEUX endroits qui ne se traduisent pas : la ligne
  //  « 🗂 Organisation » de la carte, et la disparition du bouton PRIMAIRE
  //  d acceptation au profit du bloc de reprise.
  //
  //  CE QUE CE LOT NE MESURE PAS, ET IL FAUT LE DIRE. La fiche nomme aussi
  //  l idempotence (« organisationAkzeptiertAm une seule fois — le double clic
  //  relit la marque sans re-ecrire »). Le lot affirmait la mettre a l epreuve
  //  par un SECOND clic : c etait une preuve creuse. Le seul bouton « ✓ » de
  //  cette carte EST le `.btn-prim` dont l absence vient de faire le verdict
  //  quatre lignes plus haut ; ce second clic ne pouvait donc rien rendre
  //  d autre que ce que le premier avait deja dit. Et l ecran n offre AUCUN
  //  chemin pour re-accepter une organisation deja acceptee : l idempotence de
  //  la porte n est pas mesurable a l ecran. Ce qui est mesure ici est ce que
  //  la carte MONTRE : la ligne « 🗂 Organisation » reste ecrite et garde la
  //  date proposee, inchangee. `zweiter_klick` reste un simple releve dans
  //  `lu` — il ne fait plus verdict.
  // ============================================================
  "teamleiter-aufgabe-organisation": async (page, o, g) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);
    const vor = await bisVorgeschlagen(page, o, "orga", tag);
    if (!vor.ok) {
      return { statut: "BLOCKED", lu: { box: frei, ...vor },
        grund: `precondition « Organisation vorgeschlagen » impossible (etape ${vor.etappe}) : ${vor.grund}` };
    }
    const vorher = await ueberwachungLesen(page, vor.titel);

    const k = await ueberwachungKlick(page, vor.titel, IC.haken);
    if (!k.ok) {
      return { statut: "BLOCKED", lu: { titel: vor.titel, karte_vorher: vorher, klick: k },
        grund: `« ✓ Organisation akzeptieren » n est pas offert sur la carte : ${k.grund}` };
    }
    const nach = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const kk = [...document.querySelectorAll("section.sec .kf-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
      if (!kk) return null;
      // Le fait : plus aucun bouton primaire d acceptation sur cette carte.
      return kk.querySelector(".kf-lt-akt button.btn-prim") ? null : { zeile: n((kk.querySelector(".kf-item-z") || {}).innerText).slice(0, 240) };
    }, vor.titel, 25);
    await schreibungenAbwarten(page, 45);
    const nachher = await ueberwachungLesen(page, vor.titel);

    // UN RELEVE, PAS UNE EPREUVE (voir l en-tete) : on note qu aucun bouton
    // d acceptation n est plus offert, sans en faire un critere — c est le
    // meme fait que celui deja juge juste au-dessus.
    const zweiterKlick = await ueberwachungKlick(page, vor.titel, IC.haken);

    // LE FAIT QUE LA CARTE ECRIT (TeamleiterBereich.jsx l.1337) : la ligne
    // « Organisation » et la date proposee par le porteur, qui est celle du
    // jour du geste. Elle doit etre relue TELLE QUELLE apres l acceptation.
    const orgZeileVorher = String((vorher && vorher.zeile) || "");
    const orgZeileNachher = String((nachher && nachher.zeile) || "");
    const datumVorher = datumSteht(orgZeileVorher, tag);
    const datumNachher = datumSteht(orgZeileNachher, tag);

    const lu = { box: frei, titel: vor.titel, kette: { anlegen: vor.anlegen.zeile, vorschlag: vor.vorschlag.karte_nachher },
      karte_vorher: vorher, geklickt: k.geklickt, rechteck: k.rechteck,
      karte_nachher: nachher, annahme_relue: !!nach,
      org_zeile_vorher: orgZeileVorher.slice(0, 240), org_zeile_nachher: orgZeileNachher.slice(0, 240),
      org_datum_vorher: datumVorher, org_datum_nachher: datumNachher,
      zweiter_klick: { ok: zweiterKlick.ok, grund: zweiterKlick.grund || null },
      toasts: await toastsLesen(page) };
    if (!nach) {
      return { statut: "FAIL", lu, grund: `« ${k.geklickt} » a ete clique et la carte porte toujours son bouton primaire d acceptation apres 25 s : l organisation n a pas ete relue « akzeptiert »` };
    }
    if (!nachher.da) {
      return { statut: "FAIL", lu, grund: `la carte « ${vor.titel} » a disparu de l Überwachung apres l acceptation : elle devrait y rester, acceptee` };
    }
    if (!orgZeileNachher.includes("🗂")) {
      return { statut: "FAIL", lu, grund: `la carte n ecrit plus sa ligne « 🗂 Organisation » apres l acceptation : elle dit « ${orgZeileNachher} »` };
    }
    if (datumVorher.ok && !datumNachher.ok) {
      return { statut: "FAIL", lu, grund: `la date proposee (${tag}) etait relue AVANT l acceptation (« ${orgZeileVorher} ») et ne l est plus apres (« ${orgZeileNachher} ») : l acceptation a re-date l organisation au lieu de se contenter de la marquer` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S55 · Überwachung › Organisation zurücknehmen.
  //
  //  Le geste que le message d erreur promettait depuis le 02.09 sans qu il
  //  existe. Il se joue sur une organisation ACCEPTEE : on refait donc la
  //  chaine complete (naissance, proposition, acceptation), puis « ↺
  //  Organisation » ouvre le champ Begründung, « ↺ Zurücknehmen » ouvre la
  //  question de danger, et la carte doit RELIRE que le bouton primaire
  //  d acceptation est REVENU — l organisation est repassee « vorgeschlagen ».
  // ============================================================
  "teamleiter-aufgabe-organisation-zurueck": async (page, o, g) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);
    const vor = await bisVorgeschlagen(page, o, "orgaweg", tag);
    if (!vor.ok) {
      return { statut: "BLOCKED", lu: { box: frei, ...vor },
        grund: `precondition « Organisation vorgeschlagen » impossible (etape ${vor.etappe}) : ${vor.grund}` };
    }
    const annahme = await ueberwachungKlick(page, vor.titel, IC.haken);
    if (!annahme.ok) {
      return { statut: "BLOCKED", lu: { titel: vor.titel, klick: annahme, karte: await ueberwachungLesen(page, vor.titel) },
        grund: `precondition « Organisation akzeptiert » impossible : ${annahme.grund}` };
    }
    const akzeptiert = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const kk = [...document.querySelectorAll("section.sec .kf-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
      if (!kk) return null;
      return kk.querySelector(".kf-lt-akt button.btn-prim") ? null : { zeile: n((kk.querySelector(".kf-item-z") || {}).innerText).slice(0, 240) };
    }, vor.titel, 25);
    if (!akzeptiert) {
      return { statut: "BLOCKED", lu: { titel: vor.titel, klick: annahme, karte: await ueberwachungLesen(page, vor.titel) },
        grund: "la precondition « Organisation akzeptiert » n a pas ete relue sur la carte en 25 s" };
    }
    await schreibungenAbwarten(page, 45);
    const vorher = await ueberwachungLesen(page, vor.titel);

    // ① Le bloc OrganisationRuecknahme ne se rend QUE si le droit est la
    //    (`darfOrganisationZuruecknehmen`, la regle pure lue par l ecran) :
    //    son absence est un refus de droit, pas un ecran casse.
    const auf = await ueberwachungKlick(page, vor.titel, IC.kreis);
    if (!auf.ok) {
      return { statut: "BLOCKED", lu: { titel: vor.titel, karte_vorher: vorher, klick: auf },
        grund: `« ↺ Organisation » n est pas offert sur la carte acceptee : ${auf.grund} — le composant OrganisationRuecknahme ne se rend que si darfOrganisationZuruecknehmen(todo, akteur) est vrai (celui qui a accepte, zugewiesenVon, ou KOORD_UEBER)` };
    }
    const mitFeld = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const kk = [...document.querySelectorAll("section.sec .kf-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
      const f = kk && kk.querySelector(".kf-lt-akt input.w-text");
      return f ? { aria: f.getAttribute("aria-label"), platz: f.placeholder } : null;
    }, vor.titel, 10);
    if (!mitFeld) {
      return { statut: "FAIL", lu: { titel: vor.titel, karte_vorher: vorher, klick: auf, karte: await ueberwachungLesen(page, vor.titel) },
        grund: "« ↺ Organisation » a ete clique et aucun champ « Begründung » n est apparu sur la carte (.kf-lt-akt input.w-text absent)" };
    }

    const motif = "VT2609 · bloc BE — Frist wurde vorschnell angenommen.";
    const gesetzt = await page.evaluate(({ t, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const kk = [...document.querySelectorAll("section.sec .kf-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
      const f = kk && kk.querySelector(".kf-lt-akt input.w-text");
      if (!f) return { ok: false, grund: "aucun champ .w-text sur la carte" };
      f.scrollIntoView({ block: "center", behavior: "instant" });
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      f.focus(); setter.call(f, m);
      f.dispatchEvent(new Event("input", { bubbles: true }));
      f.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, wert: f.value };
    }, { t: vor.titel, m: motif });
    if (!gesetzt.ok) {
      return { statut: "FAIL", lu: { titel: vor.titel, klick: auf, feld: gesetzt }, grund: gesetzt.grund };
    }
    await warten(500);

    // ② Le second « ↺ » est « Zurücknehmen » : ferme tant que le motif manque.
    const los = await ueberwachungKlick(page, vor.titel, IC.kreis, { index: -1 });
    if (!los.ok) {
      return { statut: "FAIL", lu: { titel: vor.titel, klick: auf, feld: gesetzt, zweiter_klick: los, karte: await ueberwachungLesen(page, vor.titel) },
        grund: `le motif est saisi et le bouton « ↺ Zurücknehmen » reste ferme ou absent : ${los.grund}` };
    }
    // « Übernahme der Organisation zurücknehmen? » porte `todo.titel` dans son
    // `.frage-t` (TeamleiterBereich.jsx l.1175-1177).
    const box = await frageBestaetigen(page, { erwarteterTitel: vor.titel,
      grund: spur("organisation-zurueck", tag, vor.titel) });

    // ③ LA RELECTURE : le bouton PRIMAIRE d acceptation est revenu.
    const zurueck = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const kk = [...document.querySelectorAll("section.sec .kf-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
      if (!kk) return null;
      return kk.querySelector(".kf-lt-akt button.btn-prim") ? { zeile: n((kk.querySelector(".kf-item-z") || {}).innerText).slice(0, 240) } : null;
    }, vor.titel, 25);
    await schreibungenAbwarten(page, 45);

    const lu = { box: frei, titel: vor.titel, annahme: { geklickt: annahme.geklickt, relue: !!akzeptiert },
      karte_vorher: vorher, oeffnen: auf, feld_erschienen: mitFeld, motif, feld: gesetzt,
      zweiter_klick: los, boite: box, karte_nachher: await ueberwachungLesen(page, vor.titel),
      annahme_knopf_zurueck: !!zurueck, toasts: await toastsLesen(page) };
    if (!box.boite) {
      return { statut: "FAIL", lu, grund: "le motif est saisi, « ↺ Zurücknehmen » est clique et aucune question de danger ne s est ouverte : la fiche exige la boite « Übernahme der Organisation zurücknehmen? »" };
    }
    if (box.fremd) {
      return { statut: "BLOCKED", lu, grund: `la boite ouverte apres « ↺ Zurücknehmen » ne nomme pas la tache de la recette : ${box.grund} — rien n a ete confirme` };
    }
    if (!box.valide || box.boite_reste) {
      return { statut: "FAIL", lu, grund: `la question de danger s est ouverte et n a pas pu etre confirmee : ${box.grund}` };
    }
    if (!zurueck) {
      return { statut: "FAIL", lu, grund: "la reprise a ete confirmee et la carte ne relit pas une organisation « vorgeschlagen » : le bouton primaire « ✓ Organisation akzeptieren » n est pas revenu en 25 s" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S56 · La corbeille d une tache.
  //
  //  Le geste passe par `aufgabeLoeschenMitFrage` : la boite NOMME la tache
  //  avant de confirmer. On relit ensuite deux faits : la ligne a disparu de
  //  « Alle Aufgaben », et le compte de lignes portant ce titre est retombe a
  //  zero. La fiche precise qu il n existe aucune corbeille de restauration
  //  pour ce module : on ne cherche donc rien a restaurer.
  // ============================================================
  "teamleiter-aufgabe-loeschen": async (page, o, g) => {
    // LE GESTE LE PLUS DANGEREUX DU LOT commence par verifier qu aucune boite
    // etrangere ne traine : elle serait prise pour la sienne, et son bouton
    // primaire detruirait un objet du monde — sans corbeille de restauration.
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);
    const a = await aufgabeAnlegen(page, o, { marke: "korb", tag,
      beschreibung: "VT2609 · bloc BE — Aufgabe wird am Schirm geloescht.", frist: tag });
    if (!a.ok) return { statut: "BLOCKED", lu: { box: frei, ...a }, grund: `precondition impossible : ${a.grund}` };

    const vorher = await zeileLesen(page, a.titel);
    const k = await zeileKlick(page, a.titel, IC.korb);
    if (!k.ok) {
      return { statut: "BLOCKED", lu: { titel: a.titel, zeile_vorher: vorher, klick: k },
        grund: `le bouton « 🗑 » n est pas offert sur la ligne : ${k.grund}` };
    }
    // LE CONTROLE D IDENTITE AVANT LE CLIC, et non apres. La boite
    // « Wirklich löschen? » porte `t.titel` dans son `.frage-t`
    // (aufgabeLoeschenMitFrage, TodoEcke.jsx l.402-408). Comparer APRES avoir
    // confirme, c est constater la destruction au lieu de l empecher.
    //
    // 23.09 — CETTE BOITE-LA GAGNE UN MOTIF OBLIGATOIRE : `Grund der Löschung
    // (Pflicht)`, avec `eingabe: { pflicht: true }` (TodoEcke.jsx,
    // `aufgabeLoeschenMitFrage`). Le bouton reste donc ferme tant que rien n y
    // est ecrit. Et ce motif VOYAGE : la porte previent le `zugewiesenVon`,
    // qui lira la raison de la suppression. La marque du lot y nomme l ancre,
    // le jour et la tache detruite — c est le seul endroit ou son titre
    // subsiste apres le geste.
    const box = await frageBestaetigen(page, { erwarteterTitel: a.titel,
      grund: spur("aufgabe-loeschen", tag, a.titel) });
    const weg = box.valide ? await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zahl = [...document.querySelectorAll(".taa-zeile .taa-t")].filter((x) => n(x.innerText).endsWith(t)).length;
      return zahl === 0 ? { zeilen_mit_diesem_titel: 0 } : null;
    }, a.titel, 25) : null;
    await schreibungenAbwarten(page, 45);

    const lu = { box: frei, titel: a.titel, zeile_vorher: { status_klasse: vorher.status_klasse, titel: vorher.titel },
      geklickt: k.geklickt, rechteck: k.rechteck, boite: box,
      zeile_nachher: await zeileLesen(page, a.titel), toasts: await toastsLesen(page) };
    if (!box.boite) {
      return { statut: "FAIL", lu, grund: "« 🗑 » a ete clique et aucune boite « Wirklich löschen? » ne s est ouverte : la fiche exige la question qui NOMME la tache avant de confirmer" };
    }
    if (box.fremd) {
      // Rien n a ete supprime : la boite a ete refermee par Abbrechen.
      return { statut: "BLOCKED", lu, grund: `la boite ouverte apres « 🗑 » nomme un AUTRE objet que la tache de la recette : ${box.grund}` };
    }
    if (!String(box.boite.text || "").includes(a.titel)) {
      return { statut: "FAIL", lu, grund: `la boite de confirmation ne nomme pas la tache : elle porte « ${box.boite.text} » au lieu de « ${a.titel} »` };
    }
    if (!box.valide || box.boite_reste) {
      return { statut: "FAIL", lu, grund: `la boite nomme bien la tache et n a pas pu etre confirmee : ${box.grund}` };
    }
    if (!weg) {
      return { statut: "FAIL", lu, grund: `la suppression a ete confirmee et la ligne « ${a.titel} » est toujours sur l ecran « Alle Aufgaben » apres 25 s` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S56 · 💬 Kommentare — le fil d une tache.
  //
  //  Le bouton DEPLIE le fil (`.td-thread`) ; le message part a la touche
  //  Entree, jamais par un bouton. On mesure donc trois faits : le fil s ouvre,
  //  le message apparait dans le fil avec son auteur, et le compte du bouton
  //  passe de rien a « (1) ». La fiche precise qu AUCUNE cloche n accompagne
  //  un message : on n en cherche pas.
  // ============================================================
  "teamleiter-aufgabe-kommentare": async (page, o, g) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);
    const a = await aufgabeAnlegen(page, o, { marke: "reden", tag,
      beschreibung: "VT2609 · bloc BE — Kommentarfaden einer Aufgabe.", frist: tag });
    if (!a.ok) return { statut: "BLOCKED", lu: { box: frei, ...a }, grund: `precondition impossible : ${a.grund}` };

    const k = await zeileKlick(page, a.titel, IC.reden);
    if (!k.ok) {
      return { statut: "BLOCKED", lu: { titel: a.titel, klick: k },
        grund: `le bouton « 💬 Kommentare » n est pas offert sur la ligne : ${k.grund}` };
    }
    const faden = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".taa-zeile")].find((x) => n((x.querySelector(".taa-t") || {}).innerText).endsWith(t));
      const f = z && z.querySelector(".td-thread .td-msg-in input");
      return f ? { offen: true, platz: f.placeholder } : null;
    }, a.titel, 10);
    if (!faden) {
      return { statut: "FAIL", lu: { titel: a.titel, klick: k, zeile: await zeileLesen(page, a.titel) },
        grund: "« 💬 Kommentare » a ete clique et aucun fil ne s est deplie (.td-thread .td-msg-in input absent)" };
    }

    const text = `VT2609 · bloc BE — bitte den Stand bis ${tag} melden.`;
    const getippt = await page.evaluate(({ t, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".taa-zeile")].find((x) => n((x.querySelector(".taa-t") || {}).innerText).endsWith(t));
      const f = z && z.querySelector(".td-thread .td-msg-in input");
      if (!f) return { ok: false, grund: "aucun champ de saisie dans le fil" };
      f.scrollIntoView({ block: "center", behavior: "instant" });
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      f.focus(); setter.call(f, m);
      f.dispatchEvent(new Event("input", { bubbles: true }));
      return { ok: true, wert: f.value };
    }, { t: a.titel, m: text });
    if (!getippt.ok) {
      return { statut: "FAIL", lu: { titel: a.titel, klick: k, faden, saisie: getippt }, grund: getippt.grund };
    }
    await warten(400);
    // Le fil n a pas de bouton d envoi : la touche Entree EST le geste.
    await page.keyboard.press("Enter");

    const gelesen = await abwarten(page, ({ t, m }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const z = [...document.querySelectorAll(".taa-zeile")].find((x) => n((x.querySelector(".taa-t") || {}).innerText).endsWith(t));
      if (!z) return null;
      const msg = [...z.querySelectorAll(".td-thread .td-msg")].map((x) => n(x.innerText));
      const treffer = msg.filter((x) => x.includes(m.slice(0, 40)));
      if (!treffer.length) return null;
      const knopf = [...z.querySelectorAll(".taa-akt button")].map((b) => n(b.innerText)).find((x) => x.startsWith("\u{1F4AC}")) || null;
      return { nachrichten: msg.slice(0, 6), treffer, knopf_text: knopf };
    }, { t: a.titel, m: text }, 25);
    await schreibungenAbwarten(page, 45);

    const lu = { box: frei, titel: a.titel, geklickt: k.geklickt, faden, gesendet: text, saisie: getippt,
      gelesen, zeile: await zeileLesen(page, a.titel), toasts: await toastsLesen(page) };
    if (!gelesen) {
      return { statut: "FAIL", lu, grund: `le message a ete saisi et « Entree » frappee, et le fil ne relit aucune ligne portant ce texte en 25 s : ${JSON.stringify((lu.zeile && lu.zeile.faden) || [])}` };
    }
    if (!/\(1\)/.test(String(gelesen.knopf_text || ""))) {
      return { statut: "FAIL", lu, grund: `le message est dans le fil et le bouton ne compte pas son message : il rend « ${gelesen.knopf_text} » au lieu de « 💬 Kommentare (1) »` };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S56 · Ziele › ＋ Ziel anlegen.
  //
  //  La periode, la date et le titre sont obligatoires (`zielFehler`). On pose
  //  un objectif du JOUR (periode « tag ») a la date de l horloge de la page,
  //  sur l Abteilung Teamleitung, puis on relit la ligne du Ziel dans le bloc
  //  des Tagesziele : son titre, sa pastille d etat (« offen » = grau), le
  //  jeton de l Abteilung visee et sa date. Les deux `select` se visent par la
  //  VALEUR de leur option (« tag », « teamleiter »), jamais par un libelle.
  // ============================================================
  "teamleiter-ziel-anlegen": async (page, o, g) => {
    const frei = await boxFreiMachen(page);
    if (frei.war_offen && !frei.geschlossen) return { statut: "BLOCKED", lu: { box: frei }, grund: frei.grund };
    const tag = (g && g.tag) || await heuteIso(page);
    const nav = await zurAnsichtGemalt(page, o, "KOORDINATION", "Ziele", "ziele");
    if (!nav.ok) {
      return { statut: "BLOCKED", lu: { box: frei, nav }, grund: `ecran Ziele non atteint : ${nav.grund} — la vue « ziele » est reservee a master, chefin et teamleiter (DISPO_ALLOW)` };
    }

    // Le bouton porte une CLASSE propre (`koo-sec-btn`, TeamleiterBereich.jsx
    // l.1105) : sur la vue `ziele` elle n appartient qu a lui. On relit son
    // pictogramme de tete pour dire qu on a bien vise « ＋ Ziel anlegen ».
    const auf = await page.evaluate((ic) => {
      const b = document.querySelector("button.koo-sec-btn");
      if (!b) return { ok: false, grund: "aucun bouton .koo-sec-btn sur l ecran Ziele" };
      if (b.disabled) return { ok: false, grund: `bouton ferme : ${b.getAttribute("title") || "sans motif"}` };
      const t = (b.innerText || "").replace(/\s+/g, " ").trim();
      if (!t.startsWith(ic)) return { ok: false, grund: `le bouton .koo-sec-btn porte « ${t} » et non un « ＋ »`, text: t };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      const q = b.getBoundingClientRect();
      b.click();
      return { ok: true, geklickt: t, rechteck: { x: Math.round(q.x), y: Math.round(q.y), b: Math.round(q.width), h: Math.round(q.height) } };
    }, IC.plus);
    await warten(600);
    if (!auf.ok) {
      return { statut: "BLOCKED", lu: { box: frei, nav, klick: auf },
        grund: `le bouton « ＋ Ziel anlegen » n est pas offert sur l ecran Ziele : ${auf.grund}` };
    }
    const form = await abwarten(page, () => (document.querySelector(".koo-form") ? { da: true } : null), null, 10);
    if (!form) {
      return { statut: "FAIL", lu: { box: frei, nav, klick: auf },
        grund: "le formulaire du Ziel (.koo-form) ne s est pas ouvert apres le clic sur « ＋ Ziel anlegen »" };
    }

    // LE RANG COMPTE LES HOMONYMES, PAS LES VOISINS. Il comptait TOUS les
    // `.kf-item-t` de l ecran — Tagesziele et Wochenziele, tous poseurs
    // confondus. Ce nombre n est pas monotone : il retombe au changement de
    // semaine, quand un Ziel sort de la periode ou qu un autre profil en
    // retire un. Deux lancements du meme jour fabriquaient alors le MEME
    // titre, et la relecture trouvait le Ziel du tour PRECEDENT — verte sans
    // qu aucune ecriture du tour en cours ait ete relue. Meme regle que
    // `titelBauen` : on compte le PREFIXE, et le rang tient sur trois chiffres.
    const praefix = `BE-TL ziel ${tag}`;
    const schon = await page.evaluate((pfx) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".kf-item-t")].map((x) => n(x.innerText))
        .filter((x) => x.includes(pfx)).length;
    }, praefix);
    const titel = `${praefix} #${String(schon + 1).padStart(3, "0")}`;
    const felder = {
      periode: await listeSetzen(page, ".koo-form .fp-form", 0, TL1_PERIODE, "tag"),
      datum: await wertSetzen(page, ".koo-form input[type=date]", tag, 0),
      abteilung: await listeSetzen(page, ".koo-form .fp-form", 1, TL1_KOORD_ROLLEN, "teamleiter", 1),
      titel: await wertSetzen(page, ".koo-form input.inp:not([type=date])", titel, 0),
      beschreibung: await wertSetzen(page, ".koo-form textarea.inp", "VT2609 · bloc BE — Tagesziel am Schirm gesetzt.", 0),
    };
    const fehlt = Object.entries(felder).filter(([, v]) => !v.ok);
    if (fehlt.length) {
      return { statut: "FAIL", lu: { box: frei, nav, klick: auf, felder },
        grund: `le formulaire du Ziel n offre pas tous ses champs : ${fehlt.map(([k, v]) => `${k} — ${v.grund}`).join(" ; ")}` };
    }
    await warten(400);

    const speichern = await page.evaluate(() => {
      const b = document.querySelector(".koo-form .koo-akt button.btn-prim") || document.querySelector(".koo-form button.btn-prim");
      if (!b) return { ok: false, grund: "aucun bouton .btn-prim dans le formulaire du Ziel" };
      if (b.disabled) return { ok: false, grund: `bouton « Speichern » ferme : ${b.getAttribute("title") || "sans motif"}` };
      b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
      return { ok: true, text: (b.innerText || "").replace(/\s+/g, " ").trim() };
    });
    if (!speichern.ok) {
      return { statut: "FAIL", lu: { box: frei, nav, klick: auf, felder, speichern }, grund: speichern.grund };
    }
    const korb = toastKorb();

    const gelesen = await abwarten(page, (t) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")];
      for (let i = 0; i < sek.length; i++) {
        const k = [...sek[i].querySelectorAll(".kf-liste .kf-item")].find((x) => n((x.querySelector(".kf-item-t") || {}).innerText).endsWith(t));
        if (!k) continue;
        return {
          sektion_index: i,
          sektion_titel: n((sek[i].querySelector(".sec-t") || {}).innerText).slice(0, 60),
          titel: n((k.querySelector(".kf-item-t") || {}).innerText),
          karte_klasse: String(k.className),
          chips: [...k.querySelectorAll(".kf-item-h .kf-chip")].map((c) => ({ text: n(c.innerText), klasse: String(c.className) })),
          datum_zeile: n((k.querySelector(".kf-item-z") || {}).innerText).slice(0, 160),
          beschreibung: n((k.querySelector(".kf-item-g") || {}).innerText).slice(0, 160) || null,
          knoepfe: [...k.querySelectorAll(".kf-lt-akt button")].map((b) => n(b.innerText).slice(0, 40)),
        };
      }
      return null;
    }, titel, 25, korb);
    await schreibungenAbwarten(page, 45);

    const datum = datumSteht(gelesen && gelesen.datum_zeile, tag);
    const lu = { box: frei, nav, titel, tag, rang_vorher: schon, felder, speichern, ziel: gelesen,
      datum_gelesen: datum, datum_formen_zum_vergleich: tagLabelsVon(tag),
      toasts: korb.alle, toasts_sofort: korb.erste };
    if (!gelesen) {
      return { statut: "FAIL", lu, grund: `« Speichern » a ete clique et aucun Ziel « ${titel} » n a ete relu sur l ecran Ziele en 25 s`
        + (korb.alle.length ? ` — toasts releves pendant l attente : ${JSON.stringify(korb.alle).slice(0, 240)}` : " — aucun toast pendant l attente") };
    }
    if (!datum.ok) {
      return { statut: "FAIL", lu, grund: `le Ziel est relu mais ne porte pas la date ${tag} : sa ligne dit « ${gelesen.datum_zeile} » (${datum.grund})` };
    }
    // LE STATUT SE LIT SUR LA CARTE, PAS DANS UN JETON QUE LA RECETTE A POSE.
    // Le test visait `chips.some(grau)` — or le PREMIER jeton de l en-tete est
    // celui de l Abteilung (`<span className="kf-chip grau">{rolleLabel(z.rolle)}
    // </span>`, ZielBlock), que la recette pose elle-meme a chaque lancement et
    // qui est TOUJOURS grau. Le critere etait donc vrai quelle que soit la
    // couleur de la VRAIE pastille d etat, qui est la seconde : un Ziel qui
    // naitrait « erreicht » (gruen), « verfehlt » (rot) ou « gemeldet » (blau)
    // passait en vert. Et le second garde-fou (`chips.length < 2`) etait
    // satisfait par ce meme jeton d Abteilung. La couleur d etat, SEULE, vit
    // sur la carte : `className={"kf-item " + si.farbe}`.
    if (!/\bgrau\b/.test(String(gelesen.karte_klasse || ""))) {
      return { statut: "FAIL", lu, grund: `le Ziel naît avec la carte « ${gelesen.karte_klasse} » : le statut de naissance est « offen », dont la couleur de la maison est grau (zielStatusInfo) — pastilles lues : ${JSON.stringify(gelesen.chips)}` };
    }
    // Le jeton de l Abteilung reste un RELEVE : il dit que le Ziel a ete pose
    // sur une Abteilung, il ne dit rien de son etat.
    if (!gelesen.chips.some((c) => /\bgrau\b/.test(String(c.klasse || "")))) {
      return { statut: "FAIL", lu, grund: `le Ziel a ete pose sur l Abteilung Teamleitung et sa ligne ne porte aucun jeton d Abteilung — pastilles lues : ${JSON.stringify(gelesen.chips)}` };
    }
    return { statut: "PASS", lu };
  },
};

// ============================================================
//  LE SEMOIR DU LOT (24.09.2026, DECISION N°30 DU PUPITRE) — table SAAT,
//  jamais comptee dans les 469. « aufgabe-gestern » se joue sous une horloge
//  ANTERIEURE (BE-SEMOIRE.json porte « uhr », relayee par be-treiben a
//  `be-lauf --uhr`) pour que teamleiter-eskalation-aufgabe-fallige
//  (teamleiter-2.mjs) trouve, a l horloge normale du tour, une Aufgabe agee
//  de plus de 24 h ; « aufgabe-gestern-abbau » la retire (🗑 + motif) quand
//  cette ancre est PASS au registre.
// ============================================================
export const SAAT = {
  "aufgabe-gestern": async (page, o) => {
    try { return await aufgabeGesternSaeen(page, o); }
    catch (e) { return { statut: "FAIL", lu: null, grund: String((e && e.message) || e).slice(0, 220) }; }
  },
  "aufgabe-gestern-abbau": async (page, o) => {
    try { return await aufgabeGesternAbbauen(page, o); }
    catch (e) { return { statut: "FAIL", lu: null, grund: String((e && e.message) || e).slice(0, 220) }; }
  },
};
