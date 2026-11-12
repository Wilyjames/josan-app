// ============================================================
//  BLOC BE · lohn · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S72  lohn-nachweis-pdf  Nachweis › générer le Stundenzettel (PDF Vorlage)
//   S72  lohn-nachweis-azk  Nachweis › AZK Vormonat (la chaîne du compte-temps)
//   S72  lohn-nachweis-buero-baustelle  Nachweis › Baustelle/Büro — deux documents indépendants
//   S73  lohn-verlauf-exports  Mitarbeiter-Verlauf › exports (PDF Vorlage, Übersicht, CSV)
//   S73  lohn-buero-eintragen  Büro › saisir une heure (eintragen)
//   S73  lohn-buero-bearbeiten  Büro › corriger une écriture (bearbeiten)
//   S73  lohn-buero-pruefen  Büro › valider une ligne ou tout le mois (pruefen / monatPruefen)
//   S74  lohn-buero-pruefung-aufheben  Büro › reprendre une validation (pruefungAufheben)
//   S74  lohn-buero-corbeille  Büro › supprimer / restaurer une écriture (corbeille)
//   S74  lohn-buero-konditionen  Büro › régler la condition d'un homme (Fixgehalt/Soll)
// ============================================================
//
//  CE QUE CE LOT POSE DANS LE MONDE, ET CE QU IL REFUSE DE TOUCHER.
//
//  Les six fonctions « Büro » forment UNE CHAINE sur une seule ecriture, la
//  notre : un Büro-Tag du 07.10.2026 pour le dernier Mitarbeiter du monde,
//  marque par sa Notiz (BE_MARKE). Chaque geste commence par S ASSURER que
//  cette ecriture existe et qu elle est dans l etat dont il a besoin : joue
//  dans l ordre, ou seul, le resultat est le meme. Le geste « eintragen »
//  pose en plus une ligne JETABLE (BE_PROBE) qu il reprend lui-meme : sans
//  elle, il rendrait vert sans jamais appeler la porte (voir plus bas).
//
//  AUCUN GESTE NE DECIDE A LA PLACE DU MONDE. Trois refus explicites, poses
//  le 17.09.2026 apres la revue du lot :
//   1) « valider tout le mois » (monatPruefen) pose le haken sur CHAQUE
//      ecriture Büro ouverte du mois — celles de la campagne comprises, et
//      « seules les heures geprueft entrent dans bueroLohnMonat, donc dans le
//      Brutto paye et dans le DATEV Büro » (fiche lohn-buero-pruefen). La
//      recette ne clique cette barre que si les SEULES lignes ouvertes du
//      mois sont les siennes ; sinon BLOCKED, en nommant combien de lignes
//      etrangeres elle aurait tranchees.
//   2) le Vormonat AZK : `azkMerkSchreiben` (nachweis.js:842-845) REECRIT
//      l entree entiere — `autor`, `datum` et `grund` retombent sur la sonde
//      et sur le libelle par defaut. La recette ne joue donc ce geste que sur
//      un couple homme/mois encore AUTOMATIQUE (chip bleu) ; devant une
//      correction du monde, elle rend BLOCKED sans y toucher.
//   3) la condition Büro : `konditionSetzen` (buero.js:434-438) CREE la cle
//      si elle n existe pas, et aucune porte ne la retire. La recette ne joue
//      donc ce geste que sur un homme qui porte DEJA une condition ; sinon
//      BLOCKED.
//
//  LE PAPIERKORB BÜRO, ET LE DEFAUT D APP QUI L EFFACE. `eintragen`
//  (buero.js:187-189), `pruefen` (321), `monatPruefen` (336) et
//  `pruefungAufheben` (379) lisent `_roh.liste()` — qui exclut les lignes
//  `geloescht` — puis REECRIVENT tout `state:buero` : chaque appel efface
//  DEFINITIVEMENT la corbeille du Büro, sans toast et sans ligne de Verlauf.
//  Ce n est pas un defaut de la recette et elle ne peut pas le corriger ; ce
//  qu elle peut, c est ne pas s en servir en silence. Avant toute ecriture,
//  `papierkorbWache` releve la corbeille des mois habites (la periode du jeu
//  de donnees, plus le mois de la recette) et rend BLOCKED des qu elle y
//  trouve une piece qui n est pas la sienne.
//  CE QUE CETTE GARDE NE COUVRE PAS, ET IL FAUT LE DIRE : l ecran ne montre
//  QUE la corbeille du mois affiche (BueroTab.jsx:299). Une piece jetee dans
//  un mois hors de cette liste reste invisible, et les quatre portes
//  ci-dessus l effaceraient sans que rien ne le dise.
//
//  L ETAT LAISSE APRES LE LAUF : une ecriture Büro de plus, le 07.10, NON
//  VALIDEE — la chaine la rouvre a chaque sortie, y compris sur FAIL et sur
//  BLOCKED (le retour est joue dans un `finally`, et son echec descend le
//  verdict a FAIL). Non validee, elle n entre pas dans bueroLohnMonat : elle
//  ne deplace donc aucun euro de la paie d octobre. Le meme `finally` remet
//  la ligne jetable a la corbeille. Ce que la recette ne peut PAS promettre :
//  si le navigateur meurt entre deux appels, la ligne peut rester validee ou
//  la ligne jetable rester dans le tableau ; le tour suivant les reprend.
//  Les deux gestes qui touchent un reglage — le Vormonat AZK et la condition
//  Büro — RENDENT la valeur d avant avant de rendre leur verdict, et la
//  relecture de ce retour fait partie de la preuve : un retour manque n est
//  pas une courtoisie oubliee, c est un reglage laisse derriere soi, donc un
//  FAIL.
//
//  LA LANGUE ET LES PICTOGRAMMES. Les libelles d ecran sont traduits, les
//  pictogrammes non : on vise « ✎ », « ↩ », « 🗑 », la classe CSS ou la
//  structure (le select, l input[type=date], le placeholder « 09:00 ») et
//  jamais un mot allemand quand une prise plus sure existe.
//
//  CE QUE CE LOT N A PAS PU PROUVER AUTREMENT QUE PAR LE TOAST. Les trois
//  exports (Nachweis PDF, Verlauf PDF/Übersicht/CSV) sortent un FICHIER : la
//  maison n en garde que la piece, au Datencenter, et la trace au Verlauf —
//  deux ecrans que le profil `lohn` ne porte pas (roles.js : ni `verlauf`, ni
//  `datencenter` dans ses vues). La preuve d ecran est donc : le document est
//  RENDU a l ecran pour cet homme et ce mois (c est ce que le PDF recopie),
//  le bouton existe et n est pas ferme, et l app REDIT le succes par son
//  toast — le toast d echec (« PDF fehlgeschlagen », « Export fehlgeschlagen »)
//  et le toast de bord (« Keine Einsätze für diesen Mitarbeiter ») sont lus
//  et distingues, et ils donnent FAIL ou BLOCKED avec leur texte.
// ============================================================
import { DATENSATZ, maName, warten } from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix, joue le geste de cette forme, et la NOMME dans son verdict.
import { waehlen, monatSetzen } from "../_hauswahl.mjs";

// ------------------------------------------------------------
//  LE MONDE, NOMME PAR SON SOL — jamais un nom ecrit en dur.
// ------------------------------------------------------------
const MAENNER = (DATENSATZ.mitarbeiter || []).map((m) => m.id);
/** L homme de la chaine Büro : le DERNIER du monde (m15), pour ne pas
 *  croiser les lots qui prennent le premier. */
const MA_BUERO = MAENNER[MAENNER.length - 1];
/** L homme des lectures du Nachweis : le PREMIER du monde (m01). Les trois
 *  gestes du Nachweis ne posent rien de durable sur lui. */
const MA_NACHWEIS = MAENNER[0];
/** Les cinq premiers, pour la porte du Verlauf-PDF qui ne sort QUE les mois
 *  liberes : si le premier homme n a aucun mois libere, on en essaie d autres
 *  et on NOMME celui qui a servi. */
const MA_EXPORT = MAENNER.slice(0, 5);

const BE_MONAT = "2026-10";
const BE_TAG = "2026-10-07";
const BE_VON = "08:00";
const BE_BIS = "12:00";
/** La marque qui rend NOTRE ecriture reconnaissable dans le tableau du mois
 *  (colonne Notiz) sans jamais se confondre avec une ligne du monde. */
const BE_MARKE = "BE-LOHN3";
/** La marque de la ligne JETABLE du geste « eintragen ». Elle ne contient pas
 *  BE_MARKE : les deux lignes vivent le meme jour, et une recherche par
 *  `includes` confondrait l une avec l autre. */
const BE_PROBE = "BE-L3P";
/** Le motif de mise a la corbeille : il se relit DANS la corbeille, qui
 *  n affiche pas la Notiz mais bien le motif. */
const BE_KORB_GRUND = `${BE_MARKE} · Papierkorb geprüft`;
const BE_PROBE_GRUND = `${BE_PROBE} · Erfassung zurückgenommen`;
/** Une ligne (du tableau ou de la corbeille) APPARTIENT-ELLE a la recette ?
 *  Une recette a le droit de defaire ce qu elle a fabrique elle-meme, et rien
 *  d autre : c est cette fonction qui trace la frontiere. */
const unsereMarke = (txt) => {
  const s = String(txt || "");
  return s.includes(BE_MARKE) || s.includes(BE_PROBE);
};
/** LES MOIS OU LE MONDE HABITE. La corbeille de l ecran ne montre que le mois
 *  affiche : la garde ne peut relever que des mois NOMMES. Ce sont ceux de la
 *  campagne (datensatz.json › periode.monate) plus celui de la recette. */
const BE_MONATE_BEWOHNT = [...new Set([
  ...(((DATENSATZ.periode || {}).monate) || []), BE_MONAT,
].filter(Boolean))].sort();
/** Les heures posees par la correction : un NOMBRE direct, jamais von/bis —
 *  ainsi la relecture ne depend d aucune Pausenregel du monde. */
const BE_KORR_STUNDEN = "5.25";
const BE_KORR_ANZEIGE = "5,25";

const N = (s) => String(s || "").replace(/\s+/g, " ").trim();
/** Un nombre lu a l ecran, en allemand (« 5,25 » → 5.25 ; « — » → null). */
function zahlDe(t) {
  const s = N(t).replace(/[−–]/g, "-").replace(/[^0-9,.-]/g, "");
  if (!s) return null;
  const v = Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s);
  return Number.isFinite(v) ? v : null;
}

/** Attendre LE FAIT, jamais une duree (REZEPTE §7.7) : `lire` rend une valeur
 *  vraie, ou l on s arrete au plafond en disant ce qu on a lu en dernier. */
async function aufFakt(lire, sekunden = 30, pas = 700) {
  const t0 = Date.now();
  for (;;) {
    let w = null;
    try { w = await lire(); } catch { w = null; }
    if (w) return { ok: true, wert: w, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, wert: w, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Les toasts VUS pendant `sekunden` — un toast « ok » ne vit que 2,6 s
 *  (App.jsx, TOAST_MS) : une lecture unique apres le clic le rate. On releve
 *  toutes les 250 ms et on s arrete des que `treffer` est la. */
async function toastsSammeln(page, { sekunden = 10, treffer = null } = {}) {
  const t0 = Date.now();
  const vus = [];
  for (;;) {
    let l = [];
    try {
      l = await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"], .toast')]
        .map((t) => ({ t: String(t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));
    } catch { l = []; }
    for (const x of l) if (x.t && !vus.some((v) => v.t === x.t)) vus.push(x);
    if (treffer && vus.some((v) => treffer.test(v.t))) break;
    if (Date.now() - t0 > sekunden * 1000) break;
    await warten(250);
  }
  return vus;
}

/** CE QUE LES TOASTS DISENT D UN EXPORT, sans se reposer sur un mot allemand
 *  pour dire OUI. Trois cas, et le troisieme est le plus dangereux :
 *   · « fehler »  — l app dit que le fichier n est pas sorti (« … fehlgeschlagen »,
 *                   ou un toast de type `err`) ;
 *   · « bord »    — l app dit qu il n y avait rien a sortir (« Keine Einsätze … »),
 *                   ce qui est un BORD de la fiche, pas un succes ;
 *   · « gut »     — l app a parle et ce n est ni l un ni l autre ;
 *   · « stumm »   — l app n a RIEN dit : un clic sans reponse n est pas un fait.
 *  Les deux refus se lisent au mot parce qu ils NOMMENT une cause ; le succes,
 *  lui, ne depend d aucune langue. */
function urteilToast(toasts) {
  const texte = (toasts || []).map((t) => t.t);
  if (!texte.length) return { klasse: "stumm", texte };
  const fehler = (toasts || []).find((t) => t.typ === "err" || /fehlgeschlagen|Fehler/i.test(t.t));
  if (fehler) return { klasse: "fehler", texte, satz: fehler.t };
  const bord = (toasts || []).find((t) => /Keine Eins[äa]tze|Keine validierten/i.test(t.t));
  if (bord) return { klasse: "bord", texte, satz: bord.t };
  return { klasse: "gut", texte, satz: texte[texte.length - 1] };
}

/** AVANT DE CLIQUER UN EXPORT, ATTENDRE QUE L ECRAN N AIT PLUS RIEN A DIRE.
 *  Un toast « ok » vit 2,6 s : celui de l export precedent est encore la
 *  quand on clique le suivant, et « exportiert » se lirait deux fois pour un
 *  seul fichier sorti (le onzieme faux vert de la maison : relire le rapport
 *  d un tour precedent comme celui du tour en cours). On attend donc la page
 *  MUETTE, et le prochain toast lu est forcement le notre. */
async function toastsLeeren(page, sekunden = 10) {
  const t0 = Date.now();
  for (;;) {
    let n = 0;
    try { n = await page.evaluate(() => document.querySelectorAll('[data-testid="toast"], .toast').length); } catch { n = 0; }
    if (!n) return { leer: true, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { leer: false, sekunden, rest: n };
    await warten(300);
  }
}

// ------------------------------------------------------------
//  ATTEINDRE L ECRAN : le menu, puis l onglet du bandeau `.seg2`.
// ------------------------------------------------------------
const tabKlicken = (page, label) => page.evaluate((label) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const knoepfe = [...document.querySelectorAll(".seg2 button")];
  const b = knoepfe.find((x) => n(x.innerText) === label);
  if (!b) return { ok: false, gesehen: knoepfe.map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true };
}, label);

const aktiverTab = (page) => page.evaluate(() => {
  const b = document.querySelector(".seg2 button.on");
  return b ? String(b.innerText || "").replace(/\s+/g, " ").trim() : null;
});

/** L ecran « Lohn (automatisch) », onglet `label`. Rend { ok, grund }. */
async function zumTab(page, o, label) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  if (!nav.ok) {
    const motif = nav.grund || `l'entrée active est « ${nav.aktiv} »`;
    return { ok: false, grund: `l'écran « Lohn (automatisch) » n'est pas atteint : ${motif}` };
  }
  await o.attendre(1500);
  const k = await tabKlicken(page, label);
  if (!k.ok) return { ok: false, grund: `l'onglet « ${label} » est absent du bandeau .seg2 (vus : ${JSON.stringify(k.gesehen || [])})` };
  const fait = await aufFakt(async () => (await aktiverTab(page)) === label ? true : null, 20, 500);
  if (!fait.ok) return { ok: false, grund: `l'onglet actif n'est pas « ${label} » 20 s après le clic (actif : « ${await aktiverTab(page)} »)` };
  await o.attendre(1200);
  return { ok: true };
}

// ------------------------------------------------------------
//  L ONGLET BÜRO — ses cartes, son tableau, sa corbeille.
//  On vise la STRUCTURE (un select, un input[type=date], un bouton primaire)
//  et les pictogrammes, jamais un titre allemand : le meme code lira l ecran
//  d une maison qui aurait change de langue.
// ------------------------------------------------------------
const BUERO_DOM = `
  const n = (s) => String(s || "").replace(/\\s+/g, " ").trim();
  const karten = () => [...document.querySelectorAll(".uk-karte")];
  const erfassenKarte = () => karten().find((k) => k.querySelector('input[type="date"]') && k.querySelector("button.btn-prim"));
  const kondiKarte = () => karten().find((k) => k.querySelectorAll("select, .jw-knopf").length >= 2 && !k.querySelector('input[type="date"]'));
  const korrKarte = () => karten().find((k) => { const h = k.querySelector(".uk-name"); return h && /\\u270e/.test(h.innerText || ""); });
  const korbKarte = () => karten().find((k) => { const h = k.querySelector(".uk-name"); return h && /\\ud83d\\uddd1/.test(h.innerText || ""); });
  const eintragTabelle = () => {
    const ts = [...document.querySelectorAll("table")];
    return ts.find((t) => t.querySelector("tbody button.edp-del"))
      || ts.find((t) => [...t.querySelectorAll("thead th")].some((x) => /Notiz/i.test(n(x.innerText))));
  };
  const zeilen = () => {
    const t = eintragTabelle();
    if (!t) return [];
    return [...t.querySelectorAll("tbody > tr")].filter((tr) => tr.querySelectorAll("td").length >= 6);
  };
  const zeileVon = (datum, marke) => zeilen().find((tr) => {
    const tds = [...tr.querySelectorAll("td")];
    return n(tds[0].innerText) === datum && n(tds[3].innerText).includes(marke);
  });
  const zeileLesen = (tr) => {
    const tds = [...tr.querySelectorAll("td")];
    const val = tds[5];
    const chip = val ? val.querySelector(".wchip.green") : null;
    return { zellen: tds.map((td) => n(td.innerText)),
      geprueft: !!chip, chip: chip ? n(chip.innerText) : null,
      validierenKnopf: !!(val && val.querySelector("button.btn-mini")),
      zurueckKnopf: !!(val && val.querySelector("button.linkbtn")),
      loeschKnopf: !!tr.querySelector("button.edp-del") };
  };
`;

/** Tout ce que l onglet Büro montre : les cartes presentes, le tableau du
 *  mois ligne par ligne, la corbeille. Une seule lecture, pour que le `lu`
 *  d un refus dise ce que l ecran portait vraiment. */
const bueroLesen = (page) => page.evaluate(new Function(`${BUERO_DOM}
  const t = eintragTabelle();
  return {
    erfassenKarte: !!erfassenKarte(),
    kondiKarte: !!kondiKarte(),
    kartenNamen: karten().map((k) => { const h = k.querySelector(".uk-name"); return h ? n(h.innerText) : ""; }).filter(Boolean),
    monat: (document.querySelector('input[type="month"]') || {}).value || null,
    tabelle: !!t,
    kopf: t ? [...t.querySelectorAll("thead th")].map((x) => n(x.innerText)) : [],
    zeilen: zeilen().map(zeileLesen),
    korb: korbKarte() ? [...korbKarte().querySelectorAll(".rowbtns")].map((r) => n(r.innerText)) : null,
  };
`));

/** Le mois affiche par l onglet Büro (input[type=month] de l en-tete). */
const bueroMonatSetzen = (page, monat) => page.evaluate((monat) => {
  const el = document.querySelector('input[type="month"]');
  if (!el) return { ok: false, grund: "aucun sélecteur de mois (input[type=month]) dans l'en-tête du Büro" };
  if (el.value === monat) return { ok: true, schon: true };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(el, monat);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, schon: false };
}, monat);

// ------------------------------------------------------------
//  CLAUSE 459 — LES LISTES DE CHOIX DU BÜRO SONT DES JosanWahl.
//
//  BueroTab.jsx l.489 (le Mitarbeiter des Konditionen), l.494 (le Modus) et
//  l.566 (le Mitarbeiter de la carte de saisie) : trois boutons, aucune ancre,
//  et leurs options n existent dans le DOM qu une fois la feuille ouverte. Les
//  deux cartes ne portent pas de nom non plus — les sondes les reconnaissaient
//  par ce qu elles ONT et par ce qu elles N ONT PAS. C est dit ici une fois.
//
//  ET LE « ⚙ » DE LA LISTE DES KONDITIONEN. L option d un homme qui porte
//  deja une condition s ecrit « nom ⚙ » (BueroTab.jsx l.491) : le nom du
//  cahier n a pas cette roue. L egalite du selecteur partage la retire, aux
//  deux bouts, et le niveau rendu le DIT (ohne-zeichen) — ce n est pas une
//  inclusion, c est le meme nom.
//
//  LE MODUS SE PREND PAR SON RANG : ses deux libelles passent par tt()
//  (0 = Stundenlohn, 1 = Fixgehalt, dans l ordre du JSX) et un mot traduit ne
//  se cherche pas.
// ------------------------------------------------------------
const ERFASSEN_KARTE = { sel: ".uk-karte", hat: 'input[type="date"]' };
const KONDI_KARTE = { sel: ".uk-karte", ohne: 'input[type="date"]', hatMind: { sel: "select, .jw-knopf", n: 2 } };

/** La liste de choix n° `idx` d une des deux cartes du Büro. `ziel` est un
 *  libelle, un rang, ou { wert, text }. */
async function bueroWahl(page, karte, idx, ziel, opts = {}) {
  const r = await waehlen(page, null, { innerhalb: karte, index: idx }, ziel, opts);
  if (!r.ok) return { ok: false, art: r.art || null, grund: r.grund, optionen: r.optionen || undefined };
  return { ok: true, art: r.art, gelesen: r.wert, text: r.text, treffer: r.treffer };
}

/** UN champ de la carte de saisie, pose SEUL (React ne voit l etat precedent
 *  qu entre deux `evaluate` : tout poser dans un meme bloc synchrone ferait
 *  lire a chaque onChange le `form` d AVANT, et seul le dernier champ
 *  survivrait — lecon de rz-lohn-buero.schirm.mjs). */
const erfassenFeld = (page, welches, wert) => page.evaluate(new Function("welches", "wert", `${BUERO_DOM}
  const k = erfassenKarte();
  if (!k) return { ok: false, grund: "la carte de saisie du Büro-Tag est absente (droit refusé sur le domaine buero, ou mois clos)" };
  let el = null;
  if (welches === "ma") el = k.querySelector("select");
  else if (welches === "datum") el = k.querySelector('input[type="date"]');
  else if (welches === "von") el = k.querySelector('input[placeholder="09:00"]');
  else if (welches === "bis") el = k.querySelector('input[placeholder="17:00"]');
  else if (welches === "stunden") el = k.querySelector('input[type="number"]');
  else if (welches === "notiz") el = [...k.querySelectorAll('input:not([type="date"]):not([type="number"])')]
    .filter((x) => x.placeholder !== "09:00" && x.placeholder !== "17:00").pop();
  if (!el) return { ok: false, grund: "le champ « " + welches + " » est absent de la carte de saisie" };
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
    const opt = [...el.options].find((o) => o.value === wert);
    if (!opt) return { ok: false, grund: "le Mitarbeiter « " + wert + " » est absent du sélecteur",
      optionen: [...el.options].map((o) => o.value).filter(Boolean).slice(0, 30) };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gelesen: el.value, text: n(opt.text) };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: el.value };
`), welches, wert);

/** Le MEME geste que `erfassenFeld`, mais pour sa liste de choix : le
 *  Mitarbeiter de la carte de saisie. L ID est passe tel quel (il sert encore
 *  sur un <select> natif) ET le NOM, le seul que la feuille de la maison
 *  porte. Toutes les sondes passent par ici : voir `erfassenFelder`. */
const erfassenMaWahl = (page, maId) =>
  bueroWahl(page, ERFASSEN_KARTE, 0, { wert: maId, text: maName(maId) },
    { genau: true, marke: "buero_erfassen_ma" });

/** Le MEME geste que `kondiFeld` pour ses deux listes. */
const kondiMaWahl = (page, maId) =>
  bueroWahl(page, KONDI_KARTE, 0, { wert: maId, text: maName(maId) },
    { genau: true, marke: "buero_kondi_ma" });
const kondiModusWahl = (page, modus) =>
  bueroWahl(page, KONDI_KARTE, 1, (String(modus) === "fix" ? 1 : 0), { marke: "buero_kondi_modus" });

/** LA PORTE UNIQUE des deux poseurs : une liste de choix part au selecteur de
 *  la maison, un champ reste sur son setter. Les sondes n ont pas a savoir
 *  laquelle est laquelle. */
const erfassenFeldH = (page, welches, wert) =>
  (welches === "ma" ? erfassenMaWahl(page, wert) : erfassenFeld(page, welches, wert));
const kondiFeldH = (page, welches, wert) =>
  (welches === "ma" ? kondiMaWahl(page, wert)
    : welches === "modus" ? kondiModusWahl(page, wert)
      : kondiFeld(page, welches, wert));

const erfassenKlick = (page) => page.evaluate(new Function(`${BUERO_DOM}
  const k = erfassenKarte();
  if (!k) return { ok: false, grund: "la carte de saisie du Büro-Tag est absente" };
  const b = k.querySelector("button.btn-prim");
  if (!b || b.disabled) return { ok: false, grund: "le bouton de saisie est absent ou fermé" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
`));

/** Un bouton de NOTRE ligne, vise par sa place dans la ligne et non par son
 *  libelle : « validieren » = le seul bouton de la cellule Validiert quand
 *  elle ne porte pas encore de pastille ; « zuruecknehmen » = son lien quand
 *  elle en porte une ; « korrigieren » = le lien de la cellule d actions ;
 *  « loeschen » = son `.edp-del`. */
const zeileKlick = (page, { datum, marke, was }) => page.evaluate(new Function("datum", "marke", "was", `${BUERO_DOM}
  const tr = zeileVon(datum, marke);
  if (!tr) return { ok: false, grund: "aucune ligne " + datum + " portant la marque « " + marke + " » dans le tableau du mois",
    zeilen: zeilen().map((x) => zeileLesen(x).zellen) };
  const tds = [...tr.querySelectorAll("td")];
  let el = null;
  if (was === "validieren") el = tds[5] && tds[5].querySelector("button.btn-mini");
  else if (was === "zuruecknehmen") el = tds[5] && tds[5].querySelector("button.linkbtn");
  else if (was === "aufheben-bestaetigen") el = tds[5] && tds[5].querySelector("button.btn-mini");
  else if (was === "korrigieren") el = tds[6] && tds[6].querySelector("button.linkbtn");
  else if (was === "loeschen") el = tr.querySelector("button.edp-del");
  if (!el || el.disabled) return { ok: false, grund: "le bouton « " + was + " » est absent ou fermé sur cette ligne",
    zeile: zeileLesen(tr) };
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.click();
  return { ok: true, text: n(el.innerText) };
`), datum, marke, was);

/** Le motif de la reprise de validation : le textarea vit DANS la cellule
 *  Validiert de la ligne, et le bouton de confirmation a cote. */
const aufhebenGrundSetzen = (page, { datum, marke, grund }) => page.evaluate(new Function("datum", "marke", "grund", `${BUERO_DOM}
  const tr = zeileVon(datum, marke);
  if (!tr) return { ok: false, grund: "la ligne a disparu du tableau" };
  const ta = [...tr.querySelectorAll("td")][5].querySelector("textarea");
  if (!ta) return { ok: false, grund: "la cellule de validation n'offre pas de champ de motif (textarea)" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
  ta.focus();
  setter.call(ta, grund);
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: ta.value };
`), datum, marke, grund);

/** Un champ de la carte de correction (« ✎ »), pose seul. */
const korrFeld = (page, welches, wert) => page.evaluate(new Function("welches", "wert", `${BUERO_DOM}
  const k = korrKarte();
  if (!k) return { ok: false, grund: "la carte de correction (✎) ne s'est pas ouverte" };
  let el = null;
  if (welches === "stunden") el = k.querySelector('input[type="number"]');
  else if (welches === "grund") el = k.querySelector("textarea");
  else if (welches === "datum") el = k.querySelector('input[type="date"]');
  if (!el) return { ok: false, grund: "le champ « " + welches + " » est absent de la carte de correction" };
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: el.value };
`), welches, wert);

const korrSpeichern = (page) => page.evaluate(new Function(`${BUERO_DOM}
  const k = korrKarte();
  if (!k) return { ok: false, grund: "la carte de correction (✎) n'est pas ouverte" };
  const b = [...k.querySelectorAll("button.btn-mini")][0];
  if (!b) return { ok: false, grund: "la carte de correction n'offre pas de bouton d'enregistrement" };
  if (b.disabled) return { ok: false, grund: "le bouton d'enregistrement de la correction reste fermé — le motif est obligatoire (Grund ist Pflicht)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
`));

/** Le bouton « valider tout le mois » : la barre `.rowbtns` de la section,
 *  premier bouton (le second, quand il existe, ferme le mois — on n y touche
 *  JAMAIS dans ce lot : fermer octobre est l affaire du lot 4). */
const monatPruefenKlick = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => s.querySelector("table") && s.querySelector(".rowbtns.no-print"));
  const barre = sec ? sec.querySelector(".rowbtns.no-print") : null;
  if (!barre) return { ok: false, grund: "la barre « valider le mois » n'est pas rendue (aucune écriture, droit refusé, ou mois clos)" };
  const b = [...barre.querySelectorAll("button")][0];
  if (!b || b.disabled) return { ok: false, grund: "le bouton de validation du mois est absent ou fermé",
    knoepfe: [...barre.querySelectorAll("button")].map((x) => n(x.innerText)) };
  if (/\u{1F512}/u.test(n(b.innerText))) return { ok: false, grund: `le premier bouton de la barre est celui qui FERME le mois (« ${n(b.innerText)} ») : on ne le touche pas` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
});

/** La boite `frage()` de la maison : ce qu elle dit, et ses boutons. */
const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".frage-box");
  if (!b) return null;
  return { texte: n(b.innerText).slice(0, 400), hatEingabe: !!b.querySelector(".frage-voll"),
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({ text: n(x.innerText), zu: !!x.disabled })) };
});

/** Ecrit le motif dans la boite et confirme. Un clic qui ouvre une question
 *  ne rend ni erreur ni compte (§7 de la doctrine) : on repond, puis on
 *  relit la liste. */
async function frageMitGrund(page, grund) {
  const pose = await page.evaluate((grund) => {
    const el = document.querySelector(".frage-box .frage-voll");
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus();
    setter.call(el, grund);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, grund);
  if (!pose) return { ok: false, grund: "la boîte de question n'offre pas de champ de motif (.frage-voll)" };
  await warten(400);
  const ok = await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "la boîte de question n'a pas de bouton de confirmation" };
    if (b.disabled) return { ok: false, grund: "le bouton de confirmation reste fermé malgré le motif saisi" };
    b.click();
    return { ok: true };
  });
  return ok;
}

/** La ligne de la ventilation pour un homme : sa derniere cellule porte le
 *  Büro-Soll du mois. */
const ventilationZeile = (page, name) => page.evaluate((name) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll("table")].find((x) => {
    const th = [...x.querySelectorAll("thead th")].map((y) => n(y.innerText));
    return th.length >= 5 && th.some((y) => /Soll/i.test(y)) && !th.some((y) => /Notiz/i.test(y));
  });
  if (!t) return { tabelle: false };
  const kopf = [...t.querySelectorAll("thead th")].map((y) => n(y.innerText));
  const tr = [...t.querySelectorAll("tbody tr")].find((r) => {
    const c = r.querySelector("td");
    return c && n(c.innerText).includes(name);
  });
  return { tabelle: true, kopf, zeile: tr ? [...tr.querySelectorAll("td")].map((td) => n(td.innerText)) : null };
}, name);

// ------------------------------------------------------------
//  LA CARTE DES KONDITIONEN — deux selects, aucun champ de date.
// ------------------------------------------------------------
const kondiFeld = (page, welches, wert) => page.evaluate(new Function("welches", "wert", `${BUERO_DOM}
  const k = kondiKarte();
  if (!k) return { ok: false, grund: "la carte des Büro-Konditionen est absente (droit refusé sur le domaine buero)" };
  const labels = [...k.querySelectorAll(".fgrid > label")];
  const zahlen = [...k.querySelectorAll('input[type="number"]')];
  let el = null;
  if (welches === "ma") el = k.querySelector("select");
  else if (welches === "modus") el = [...k.querySelectorAll("select")][1];
  else if (welches === "fix") el = zahlen[0];
  else if (welches === "sollTag") el = zahlen[1];
  else if (welches === "sollWoche") el = zahlen[2];
  else if (welches === "sollMonat") el = zahlen[3];
  if (!el) return { ok: false, grund: "le champ « " + welches + " » est absent de la carte des Konditionen (" + zahlen.length + " champ(s) numérique(s), " + labels.length + " label(s))" };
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
    const opt = [...el.options].find((o) => o.value === wert);
    if (!opt) return { ok: false, grund: "la valeur « " + wert + " » est absente du sélecteur",
      optionen: [...el.options].map((o) => o.value).slice(0, 30) };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gelesen: el.value, text: n(opt.text) };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: el.value };
`), welches, wert);

/** Ce que la carte des Konditionen PORTE en ce moment : de quoi noter la
 *  valeur d avant, et la rendre a la fin. */
const kondiLesen = (page) => page.evaluate(new Function(`${BUERO_DOM}
  const k = kondiKarte();
  if (!k) return { ok: false };
  const zahlen = [...k.querySelectorAll('input[type="number"]')].map((x) => x.value);
  // CLAUSE 459 — sur une JosanWahl il n y a PAS de valeur dans le DOM : ce
  // releve rend ce que l ecran MONTRE, et il dit sous quelle forme il l a lu.
  // maId et modus gardent leur nom mais portent le LIBELLE quand la liste
  // est une hauswahl : un champ qui ne peut plus dire la valeur le DIT, au
  // lieu de rendre "" comme s il n y avait rien de choisi.
  const listen = [...k.querySelectorAll("select, .jw-knopf")].map((x) => (x.tagName === "SELECT"
    ? { art: "nativ", wert: x.value, text: n((x.options[x.selectedIndex] || {}).text) }
    : { art: "hauswahl", wert: null, text: n((x.querySelector(".jw-wert") || x).innerText) }));
  const fns = [...k.querySelectorAll(".fns")].map((x) => n(x.innerText)).filter(Boolean);
  return { ok: true, listen,
    maId: listen[0] ? (listen[0].wert !== null ? listen[0].wert : listen[0].text) : "",
    modus: listen[1] ? (listen[1].wert !== null ? listen[1].wert : listen[1].text) : "",
    fix: zahlen[0], sollTag: zahlen[1],
    sollWoche: zahlen[2], sollMonat: zahlen[3], zuletzt: fns[0] || null };
`));

const kondiSpeichern = (page) => page.evaluate(new Function(`${BUERO_DOM}
  const k = kondiKarte();
  if (!k) return { ok: false, grund: "la carte des Büro-Konditionen est absente" };
  const b = k.querySelector(".fakt button.btn-mini") || k.querySelector("button.btn-mini");
  if (!b || b.disabled) return { ok: false, grund: "le bouton d'enregistrement des Konditionen est absent ou fermé" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
`));

/** Le bouton neuf « ✕ Kondition entfernen » (24.09.2026, VT2609, BE|lohn|
 *  lohn-buero-konditionen) : vise par son data-testid stable, jamais par son
 *  texte traduit. Absent tant qu'aucune condition n'existe pour l'homme
 *  choisi dans la carte (BueroTab.jsx), ou que le profil n'a pas le droit
 *  d'ecrire dans le domaine « buero ». */
const kondiEntfernenKlick = (page) => page.evaluate(new Function(`${BUERO_DOM}
  const k = kondiKarte();
  if (!k) return { ok: false, grund: "la carte des Büro-Konditionen est absente" };
  const b = k.querySelector('[data-testid="buero-kondition-entfernen"]');
  if (!b) return { ok: false, grund: "n'est pas rendu (aucune condition pour cet homme, ou droit refusé)" };
  if (b.disabled) return { ok: false, grund: "est fermé" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
`));

// ------------------------------------------------------------
//  L ONGLET NACHWEIS — les deux selects, le champ AZK, les deux documents.
// ------------------------------------------------------------
/** CLAUSE 459 — les deux listes de la barre du Nachweis sont des JosanWahl
 *  (NachweisTab.jsx l.295 et l.302), dans l ordre du JSX : 0 l homme,
 *  1 le mois.
 *
 *  L HOMME passe sans peine : son option porte `value={m.name}` — la valeur et
 *  le libelle sont le MEME texte.
 *
 *  LE MOIS est le cas que le propriétaire a vu tomber le 08.10 (vt2609-buero-monat).
 *  Son option porte `value="2026-09"` et le libelle `monthLabel(m)`, calcule
 *  par `toLocaleDateString(activeLocale(), { month: "long", year: "numeric" })`
 *  (src/lib/dates.js l.199). La valeur n est plus dans le DOM, mais le libelle
 *  se RECALCULE — et `monatSetzen` l essaie dans les six langues de la maison,
 *  en EGALITE. Ce n est pas une devinette : la meme formule, chez son
 *  producteur. */
const NACHWEIS_BAR = ".kf-lt-akt";
const nachweisWahl = async (page, welches, wert) => {
  if (welches === "monat") {
    const r = await monatSetzen(page, null, { innerhalb: NACHWEIS_BAR, index: 1 }, wert, { marke: "nachweis_monat" });
    return r.ok ? { ok: true, art: r.art, gewaehlt: r.text, marke: r.marke }
      : { ok: false, art: r.art, grund: `le mois du Nachweis : ${r.grund}` };
  }
  const r = await waehlen(page, null, { innerhalb: NACHWEIS_BAR, index: 0 }, { wert, text: wert },
    { genau: true, marke: "nachweis_ma" });
  return r.ok ? { ok: true, art: r.art, gewaehlt: r.text, treffer: r.treffer }
    : { ok: false, art: r.art, grund: `le Mitarbeiter du Nachweis : ${r.grund}`, optionen: r.optionen };
};

/** Ce que le Stundenzettel montre a l ecran : son en-tete, ses tableaux, le
 *  panneau AZK, et la bascule Baustelle/Büro. C est exactement ce que le PDF
 *  recopie : le relire, c est relire le document. */
const nachweisLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const panels = [...document.querySelectorAll(".ln-panel")].map((p) => {
    const t = p.querySelector(".ln-panel-t");
    const zeilen = [...p.querySelectorAll("table tbody tr")].map((tr) => [...tr.querySelectorAll("td,th")].map((c) => n(c.innerText)));
    return { titel: t ? n(t.innerText) : "", zeilen };
  });
  const azk = {};
  const azkPanel = panels.find((p) => p.titel === "AZK");
  if (azkPanel) for (const z of azkPanel.zeilen) if (z.length >= 2) azk[z[0]] = z[1];
  const tabellen = [...document.querySelectorAll("table")].map((t) => ({
    kopf: [...t.querySelectorAll("thead th")].map((x) => n(x.innerText)).slice(0, 4),
    spalten: t.querySelectorAll("thead th").length,
    zeilen: t.querySelectorAll("tbody tr").length,
  }));
  const anw = [...document.querySelectorAll(".anw-btns .anw")].map((b) => ({ text: n(b.innerText), aktiv: /\bon\b/.test(b.className) }));
  const azkFeld = (() => {
    const lab = [...document.querySelectorAll("label.fns")].find((l) => l.querySelector('input[type="number"]'));
    if (!lab) return null;
    const inp = lab.querySelector('input[type="number"]');
    return { wert: inp.value, automatisch: !!lab.querySelector(".wchip.blue"), zu: !!inp.disabled };
  })();
  const pdfKnopf = (() => {
    const h = [...document.querySelectorAll(".sec-h")].find((x) => /STUNDENZETTEL|Stundenzettel/.test(n(x.innerText)))
      || document.querySelector(".sec-h");
    if (!h) return null;
    const b = [...h.querySelectorAll("button")].find((x) => /⬇/.test(n(x.innerText)));
    return b ? { text: n(b.innerText), zu: !!b.disabled } : null;
  })();
  const kopfPanel = panels[0] || null;
  const kopfText = (() => {
    const p = document.querySelector(".ln-panel");
    return p ? n(p.innerText).slice(0, 300) : null;
  })();
  return { panels: panels.map((p) => p.titel), azk, azkFeld, anw, tabellen, pdfKnopf,
    kopf: kopfPanel ? kopfPanel.titel : null, kopfText };
});

/** Le bouton « ⬇ PDF (Vorlage) » de l en-tete du Stundenzettel. Le voisin
 *  « 🖨 Drucken » ouvre la boite d impression du navigateur : on ne le touche
 *  jamais, elle fige la page. */
const nachweisPdfKlick = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const h = [...document.querySelectorAll(".sec-h")].find((x) => [...x.querySelectorAll("button")].some((b) => /⬇/.test(n(b.innerText))));
  if (!h) return { ok: false, grund: "aucun en-tête ne porte le bouton de téléchargement (⬇) : le document n'est pas rendu pour ce couple Mitarbeiter/mois" };
  const b = [...h.querySelectorAll("button")].find((x) => /⬇/.test(n(x.innerText)));
  if (!b || b.disabled) return { ok: false, grund: "le bouton « ⬇ PDF (Vorlage) » est absent ou fermé" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
});

/** Le champ « AZK Vormonat (h) », FRAPPE seulement. La decision (poser, ou
 *  rendre la main a la chaine) se prend au BLUR, jamais a la frappe
 *  (NachweisTab.jsx, n°228) — et le blur part dans un SECOND appel : frapper
 *  et quitter dans le meme bloc synchrone ferait lire au gestionnaire de blur
 *  l etat d AVANT la frappe (la lecon « un geste par appel »). */
const azkFeldTippen = (page, wert) => page.evaluate((wert) => {
  const lab = [...document.querySelectorAll("label.fns")].find((l) => l.querySelector('input[type="number"]'));
  if (!lab) return { ok: false, grund: "le champ « AZK Vormonat (h) » est absent de la barre du Nachweis" };
  const el = lab.querySelector('input[type="number"]');
  if (el.disabled) return { ok: false, grund: "le champ « AZK Vormonat (h) » est fermé : aucun Mitarbeiter n'est choisi" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  return { ok: true, gelesen: el.value };
}, wert);

/** Quitter le champ : c'est CE geste qui décide.
 *
 *  `el.blur()` SUR UN ELEMENT QUI N A PLUS LE FOCUS NE DECLENCHE RIEN, et
 *  rendait pourtant `{ok:true}`. Entre la frappe et le depart il y a une
 *  attente et un re-rendu React du panneau AZK : si le focus a bouge, aucun
 *  `onBlur` ne part, `vormonatUebernehmen` n'est jamais appele, et le geste
 *  accusait ensuite l'app de ne pas relire une valeur que personne n'avait
 *  posee. Le focus se VERIFIE avant de rendre — meme forme que le clic hors
 *  ecran : le geste etait compte, l'effet ne l'etait pas. */
const azkFeldVerlassen = (page) => page.evaluate(() => {
  const lab = [...document.querySelectorAll("label.fns")].find((l) => l.querySelector('input[type="number"]'));
  if (!lab) return { ok: false, grund: "le champ « AZK Vormonat (h) » a disparu avant d'être quitté" };
  const el = lab.querySelector('input[type="number"]');
  if (document.activeElement !== el) {
    return { ok: false, fokus: false,
      grund: "le champ AZK n'avait plus le focus au moment de le quitter : le blur n'aurait rien déclenché (onBlur=vormonatUebernehmen)" };
  }
  const vorher = el.value;
  el.blur();
  return { ok: true, fokus: true, gelesen: vorher };
});

/** Frapper, puis quitter — les deux gestes, dans deux appels. Si le focus a
 *  ete vole entre les deux, on REFRAPPE et on repart : un defaut d instrument
 *  ne doit pas sortir un rouge au compte de l app. */
async function azkFeldSetzen(page, wert) {
  let letzte = null;
  for (let versuch = 1; versuch <= 2; versuch++) {
    const t = await azkFeldTippen(page, wert);
    if (!t.ok) return t;
    await warten(400);
    const v = await azkFeldVerlassen(page);
    if (v.ok) return { ok: true, getippt: t.gelesen, gelesen: v.gelesen, versuch };
    letzte = v;
    if (v.fokus !== false) return v;   // une vraie absence de champ : inutile d'insister
  }
  return letzte;
}

/** La bascule « 🛠 Nachweis Baustelle » / « 🏢 Nachweis Büro » : deux boutons
 *  `.anw`, dans cet ordre (NachweisTab.jsx) — on clique par la PLACE, pas par
 *  le libelle, qui est traduit. */
const bereichKlick = (page, index) => page.evaluate((index) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bs = [...document.querySelectorAll(".anw-btns .anw")];
  if (!bs.length) return { ok: false, grund: "la bascule Baustelle/Büro n'est pas rendue : cet homme ne fait pas RÉELLEMENT les deux ce mois-ci (hatBeides faux)" };
  const b = bs[index];
  if (!b) return { ok: false, grund: `la bascule ne porte que ${bs.length} bouton(s)`, gesehen: bs.map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, index);

// ------------------------------------------------------------
//  L ONGLET MITARBEITER-VERLAUF — le choix de l homme, la periode, les trois
//  exports.
// ------------------------------------------------------------
/** CLAUSE 459 — la liste du Mitarbeiter-Verlauf est une JosanWahl. Sa valeur
 *  est le NOM lui-meme : la valeur et le libelle sont le meme texte, et le
 *  geste passe des deux cotes sans rien perdre. */
const verlaufWahl = async (page, name) => {
  const bar = await page.evaluate(() => (document.querySelector(".sec-act.kf-lt-akt") ? ".sec-act.kf-lt-akt"
    : (document.querySelector(".kf-lt-akt") ? ".kf-lt-akt" : null)));
  if (!bar) return { ok: false, grund: "la barre du Mitarbeiter-Verlauf est absente" };
  const r = await waehlen(page, null, { innerhalb: bar, index: 0 }, { wert: name, text: name },
    { genau: true, marke: "verlauf_ma" });
  return r.ok ? { ok: true, art: r.art, gewaehlt: r.text, treffer: r.treffer }
    : { ok: false, art: r.art, grund: `le Mitarbeiter du Verlauf : ${r.grund}`, optionen: r.optionen };
};

/** Les trois boutons d export de la barre, dans l ordre du composant :
 *  0 = PDF (Vorlage), 1 = Übersicht, 2 = CSV (LohnBereich.jsx:1398-1400). */
const verlaufExportKlick = (page, index) => page.evaluate((index) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bar = document.querySelector(".sec-act.kf-lt-akt") || document.querySelector(".kf-lt-akt");
  if (!bar) return { ok: false, grund: "la barre du Mitarbeiter-Verlauf est absente" };
  const bs = [...bar.querySelectorAll("button")];
  const b = bs[index];
  if (!b || b.disabled) return { ok: false, grund: `le bouton d'export #${index} est absent ou fermé`,
    gesehen: bs.map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
}, index);

/** La periode du Verlauf (PeriodSwitch, PERIODEN = tag/woche/monat/jahr) :
 *  on clique la PLACE, jamais le libelle traduit. */
const periodeKlick = (page, index) => page.evaluate((index) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bs = [...document.querySelectorAll(".st-period .seg button")];
  const b = bs[index];
  if (!b) return { ok: false, grund: `le sélecteur de période ne porte que ${bs.length} bouton(s)`, gesehen: bs.map((x) => n(x.innerText)) };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText), aktiv: bs.map((x) => /\bon\b/.test(x.className)) };
}, index);

/** LA PERIODE ACTIVE, LUE ET NON SUPPOSEE. Le depart etait « supposé monat »
 *  par le seul nom d une variable ; on le LIT, par la PLACE du bouton `on`
 *  dans PERIODEN (tag · woche · monat · jahr, logic.js:80). */
const periodeLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const bs = [...document.querySelectorAll(".st-period .seg button")];
  return { anzahl: bs.length, index: bs.findIndex((x) => /\bon\b/.test(x.className)),
    gesehen: bs.map((x) => n(x.innerText)) };
});

/** Le tableau du Verlauf : son en-tete et sa premiere colonne. Une periode
 *  « Woche » lui ajoute la colonne « Ziel » — un fait de structure, qu aucune
 *  langue ne traduit. */
const verlaufTabelle = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = [...document.querySelectorAll("table")].find((x) => x.querySelectorAll("thead th").length >= 8);
  if (!t) return { tabelle: false, text: n((document.querySelector(".content") || document.body).innerText).slice(0, 300) };
  return { tabelle: true,
    kopf: [...t.querySelectorAll("thead th")].map((x) => n(x.innerText)),
    spalten: t.querySelectorAll("thead th").length,
    zeilen: [...t.querySelectorAll("tbody tr")].map((tr) => n((tr.querySelector("td") || {}).innerText)).slice(0, 8) };
});

// ------------------------------------------------------------
//  LA GARDE DU PAPIERKORB — ELLE PASSE AVANT TOUTE ECRITURE.
//
//  `eintragen` (buero.js:187-189), `pruefen` (321), `monatPruefen` (336) et
//  `pruefungAufheben` (379) font tous la meme chose : ils lisent
//  `_roh.liste()` — qui EXCLUT les lignes `geloescht` — et reecrivent tout
//  `state:buero` par-dessus. Chacun de ces quatre appels efface donc la
//  corbeille du Büro, definitivement, sans toast et sans ligne de Verlauf ;
//  `loeschen`, `wiederherstellen` et `bearbeiten`, eux, lisent `_roh.alle()`
//  et ne perdent rien. La recette ne peut pas corriger l app — mais elle
//  n a pas le droit de se servir d une porte qui detruit en silence une
//  piece qu elle n a pas fabriquee.
//
//  CE QUE LA GARDE VOIT, ET CE QU ELLE NE VOIT PAS. L ecran ne rend QUE la
//  corbeille du mois affiche (BueroTab.jsx:299 : `papierkorb` filtre sur
//  `monat`). La garde parcourt donc les mois NOMMES — ceux de la campagne
//  plus celui de la recette — et le dit dans son `lu`. Une piece jetee dans
//  un autre mois reste hors de sa portee.
// ------------------------------------------------------------
async function papierkorbWache(page, o) {
  const gesehen = {};
  const tabellen = {};
  for (const monat of BE_MONATE_BEWOHNT) {
    const m = await bueroMonatSetzen(page, monat);
    if (!m.ok) return { ok: false, gesehen, grund: `la corbeille de ${monat} ne peut pas être relevée : ${m.grund}` };
    // UNE CORBEILLE VIDE ET UNE CORBEILLE PAS ENCORE CHARGÉE SE LISENT PAREIL.
    // Tant que la requête BUERO_QK n'a pas rendu, `liste` et `papierkorb` sont
    // vides et l'écran ne porte ni tableau ni carte 🗑 — exactement l'image
    // d'un mois propre. Le relevé se prend donc DEUX FOIS, à 1,2 s d'écart, et
    // il faut que les deux disent la même chose : une donnée qui arrive entre
    // les deux lectures les fait diverger, et on recommence.
    const da = await aufFakt(async () => {
      const a = await bueroLesen(page);
      if (!a || a.monat !== monat) return null;
      await warten(1200);
      const b = await bueroLesen(page);
      if (!b || b.monat !== monat) return null;
      const gleich = JSON.stringify([a.korb, a.tabelle, (a.zeilen || []).length])
        === JSON.stringify([b.korb, b.tabelle, (b.zeilen || []).length]);
      return gleich ? b : null;
    }, 45, 800);
    if (!da.ok) {
      return { ok: false, gesehen,
        grund: `l'onglet Büro ne se pose pas sur ${monat} (ou son contenu bouge encore) 45 s après le choix : la corbeille de ce mois n'a pas pu être relevée avant d'écrire` };
    }
    gesehen[monat] = da.wert.korb || [];
    tabellen[monat] = { tabelle: da.wert.tabelle, zeilen: (da.wert.zeilen || []).length };
  }
  const fremd = [];
  for (const [monat, zeilen] of Object.entries(gesehen)) {
    for (const t of zeilen) if (!unsereMarke(t)) fremd.push(`${monat} · ${t}`);
  }
  // Retour au mois de la recette — la garde ne laisse pas l'écran ailleurs.
  const zurueck = await bueroMonatSetzen(page, BE_MONAT);
  if (!zurueck.ok) return { ok: false, gesehen, fremd, grund: zurueck.grund };
  await o.attendre(900);
  if (fremd.length) {
    return { ok: false, gesehen, tabellen, fremd, geprueft: BE_MONATE_BEWOHNT,
      grund: `le Papierkorb Büro porte ${fremd.length} écriture(s) que la recette n'a pas jetée(s) — ${JSON.stringify(fremd.slice(0, 6))}. Les portes eintragen/pruefen/monatPruefen/pruefungAufheben (buero.js:187/321/336/379) lisent _roh.liste() et réécrivent state:buero sans elles : jouer ce geste les effacerait définitivement, sans toast et sans ligne de Verlauf` };
  }
  // Les mois relevés sont NOMMÉS : l'écran ne montre que la corbeille du mois
  // affiché, et une pièce jetée hors de cette liste reste hors de portée.
  return { ok: true, gesehen, tabellen, fremd, geprueft: BE_MONATE_BEWOHNT,
    ungedeckt: "l'écran ne rend que la corbeille du mois affiché : un Papierkorb Büro dans un autre mois que ceux relevés n'est pas visible d'ici" };
}

// ------------------------------------------------------------
//  LA PRECONDITION DE LA CHAINE BÜRO : notre ecriture du 07.10 existe.
//  Idempotente — elle ne repose jamais ce qui est la (REZEPTE §7.17).
// ------------------------------------------------------------
/** NOTRE ligne, dans un etat d ecran deja lu. */
const findeZeile = (etat, marke, datum = BE_TAG) =>
  ((etat && etat.zeilen) || []).find((z) => z.zellen[0] === datum && String(z.zellen[3] || "").includes(marke));

/** La saisie, champ par champ puis le bouton — un champ par appel, parce que
 *  React ne voit l etat pose qu entre deux `evaluate`. */
async function zeileErfassen(page, o, { datum = BE_TAG, notiz, von = BE_VON, bis = BE_BIS }) {
  const schirm = await bueroLesen(page);
  if (!schirm || !schirm.erfassenKarte) {
    return { ok: false, klasse: "BLOCKED", schirm,
      grund: `la carte de saisie du Büro-Tag n'est pas offerte sur ${BE_MONAT} : soit le domaine « buero » est refusé à ce profil, soit le mois du bureau est clos (cartes vues : ${JSON.stringify((schirm && schirm.kartenNamen) || [])})` };
  }
  for (const [welches, wert] of [["ma", MA_BUERO], ["datum", datum], ["von", von], ["bis", bis], ["notiz", notiz]]) {
    const r = await erfassenFeldH(page, welches, wert);
    o.mesure(`be_lohn3_feld_${welches}`, r);
    if (!r.ok) return { ok: false, klasse: "BLOCKED", grund: r.grund };
    await o.attendre(350);
  }
  const clic = await erfassenKlick(page);
  o.mesure("be_lohn3_erfassen", clic);
  if (!clic.ok) return { ok: false, klasse: "BLOCKED", grund: clic.grund };
  const toasts = await toastsSammeln(page, { sekunden: 8, treffer: /erfasst|✓|geschlossen|freigegeben/i });
  // Une porte qui refuse parle par un toast d'erreur, jamais par une exception :
  // mois clos (wennOffen) ou paie déjà libérée (freigabeSperre). C'est un refus
  // de l'écran, donc BLOCKED avec la phrase de la porte, jamais un FAIL.
  const refus = toasts.find((t) => t.typ === "err");
  if (refus) return { ok: false, klasse: "BLOCKED", toasts, grund: `la porte refuse la saisie : « ${refus.t} »` };

  const kommt = await aufFakt(async () => {
    const l = await bueroLesen(page);
    const z = findeZeile(l, notiz, datum);
    return z ? { z, l } : null;
  }, 60, 1000);
  if (!kommt.ok) {
    return { ok: false, klasse: "FAIL", toasts,
      grund: `la ligne ${datum} · ${maName(MA_BUERO)} · « ${notiz} » n'apparaît pas dans le tableau du mois 60 s après la saisie (toast(s) : ${JSON.stringify(toasts.map((t) => t.t))})` };
  }
  return { ok: true, zeile: kommt.wert.z, schirm: kommt.wert.l, toasts, wartezeit_s: kommt.sekunden };
}

/** Le bouton « ↩ Wiederherstellen » d une piece de LA RECETTE dans la
 *  corbeille (elle s y reconnait a son motif, jamais a sa Notiz : le bloc
 *  corbeille n affiche pas la Notiz). */
const korbZurueckholen = (page, marke) => page.evaluate(new Function("marke", `${BUERO_DOM}
  const k = korbKarte();
  if (!k) return { ok: false, leer: true, grund: "la carte de la corbeille n'est pas rendue pour ce mois" };
  const zeile = [...k.querySelectorAll(".rowbtns")].find((r) => n(r.innerText).includes(marke));
  if (!zeile) return { ok: false, grund: "aucune écriture portant « " + marke + " » dans la corbeille de ce mois",
    gesehen: [...k.querySelectorAll(".rowbtns")].map((r) => n(r.innerText)).slice(0, 8) };
  const b = zeile.querySelector("button.btn-mini");
  if (!b || b.disabled) return { ok: false, grund: "la corbeille n'offre aucun bouton de restauration sur cette écriture" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, text: n(b.innerText) };
`), marke);

/** Notre ecriture existe dans le tableau du mois.
 *
 *  TROIS CHEMINS, ET LE DEUXIEME EST LE PLUS IMPORTANT : si le tour precedent
 *  s est interrompu entre la mise a la corbeille et la restauration, la ligne
 *  est DANS la corbeille. Ressaisir sans regarder la detruirait (la porte
 *  `eintragen` reecrit le magasin sans les lignes jetees) et
 *  « Wiederherstellen » ne la ramenerait jamais : on la reprend d abord. */
async function zeileSichern(page, o, { marke = BE_MARKE, korbGrund = BE_KORB_GRUND } = {}) {
  const zu = await zumTab(page, o, "Büro");
  if (!zu.ok) return { ok: false, klasse: "BLOCKED", grund: zu.grund };

  // Avant TOUTE écriture : la corbeille du monde est-elle vide ?
  const wache = await papierkorbWache(page, o);
  o.mesure("be_lohn3_papierkorb_wache", wache);
  if (!wache.ok) return { ok: false, klasse: "BLOCKED", wache, grund: wache.grund };

  const da = await aufFakt(async () => {
    const l = await bueroLesen(page);
    return l && l.monat === BE_MONAT && l.tabelle ? l : null;
  }, 45, 1000);
  const schirm = da.wert || (await bueroLesen(page));
  const zeile = findeZeile(schirm, marke);
  if (zeile) return { ok: true, zeile, neu: false, schirm, wache };

  // Chemin 2 : la ligne attend dans la corbeille — on la reprend, on ne la
  // ressaisit pas (une ressaisie la détruirait au passage).
  if (((schirm && schirm.korb) || []).some((t) => t.includes(korbGrund))) {
    const zurueck = await korbZurueckholen(page, korbGrund);
    if (!zurueck.ok) {
      return { ok: false, klasse: "BLOCKED", schirm, wache,
        grund: `l'écriture de la recette attend dans la corbeille et ne s'en laisse pas reprendre : ${zurueck.grund}` };
    }
    const wieder = await aufFakt(async () => {
      const l = await bueroLesen(page);
      const z = findeZeile(l, marke);
      return z ? { z, l } : null;
    }, 60, 1000);
    if (!wieder.ok) {
      return { ok: false, klasse: "FAIL", schirm, wache,
        grund: `l'écriture de la recette ne reprend pas sa place dans le tableau 60 s après « Wiederherstellen » (corbeille : ${JSON.stringify((await bueroLesen(page)).korb)})` };
    }
    return { ok: true, zeile: wieder.wert.z, neu: false, ausKorb: true, schirm: wieder.wert.l, wache };
  }

  // Chemin 3 : elle n'existe nulle part — on la saisit.
  const neu = await zeileErfassen(page, o, { notiz: marke });
  if (!neu.ok) return { ...neu, wache };
  return { ok: true, zeile: neu.zeile, neu: true, toasts: neu.toasts, wartezeit_s: neu.wartezeit_s, wache };
}

/** L etat courant d UNE de nos lignes, relu a l ecran. */
async function zeileLesen(page, marke = BE_MARKE) {
  const l = await bueroLesen(page);
  return { schirm: l, zeile: findeZeile(l, marke) || null };
}

/** Attend qu UNE de nos lignes satisfasse `pruef`, jusqu a `sekunden`. */
async function zeileAbwarten(page, pruef, sekunden = 45, marke = BE_MARKE) {
  return aufFakt(async () => {
    const { zeile } = await zeileLesen(page, marke);
    return zeile && pruef(zeile) ? zeile : null;
  }, sekunden, 900);
}

/** LES LIGNES OUVERTES DU MOIS QUI NE SONT PAS LES NOTRES. C est ce compte
 *  qui autorise — ou interdit — la barre « valider tout le mois ». */
const fremdeOffene = (schirm) => ((schirm && schirm.zeilen) || [])
  .filter((z) => !z.geprueft && !unsereMarke(z.zellen[3]))
  .map((z) => z.zellen.slice(0, 5).join(" | "));

/** Notre ligne, VALIDEE — precondition de la reprise de validation. */
async function zeileGeprueftSichern(page, o, marke = BE_MARKE) {
  const s = await zeileSichern(page, o, { marke });
  if (!s.ok) return s;
  if (s.zeile.geprueft) return { ok: true, zeile: s.zeile, schon: true, wache: s.wache };
  const clic = await zeileKlick(page, { datum: BE_TAG, marke, was: "validieren" });
  if (!clic.ok) return { ok: false, klasse: "BLOCKED", grund: clic.grund };
  const f = await zeileAbwarten(page, (z) => z.geprueft, 45, marke);
  if (!f.ok) return { ok: false, klasse: "FAIL", grund: `la pastille verte n'apparaît pas 45 s après « Validieren » (ligne lue : ${JSON.stringify(f.wert)})` };
  return { ok: true, zeile: f.wert, schon: false, wache: s.wache };
}

/** NOTRE ligne, OUVERTE — la reprise de validation jouee sur une ligne a nous.
 *  C est la symetrie de `zeileGeprueftSichern` : sans elle, le clic
 *  « Validieren » se saute des le deuxieme Lauf et le geste rend vert sur un
 *  etat qui etait deja vrai avant lui. */
async function zeileOeffnen(page, o, { marke = BE_MARKE, grund } = {}) {
  const { zeile } = await zeileLesen(page, marke);
  if (!zeile) return { ok: false, grund: `la ligne « ${marke} » n'est plus dans le tableau du mois` };
  if (!zeile.geprueft) return { ok: true, schon: true, zeile };
  const k1 = await zeileKlick(page, { datum: BE_TAG, marke, was: "zuruecknehmen" });
  if (!k1.ok) return { ok: false, grund: `la ligne validée n'offre pas la reprise de décision (↩) : ${k1.grund}` };
  await o.attendre(800);
  const g = await aufhebenGrundSetzen(page, { datum: BE_TAG, marke, grund: grund || `${marke} · Prüfung zurückgenommen` });
  if (!g.ok) return { ok: false, grund: g.grund };
  await o.attendre(400);
  const k2 = await zeileKlick(page, { datum: BE_TAG, marke, was: "aufheben-bestaetigen" });
  if (!k2.ok) return { ok: false, grund: `le bouton de reprise reste hors d'atteinte malgré le motif saisi : ${k2.grund}` };
  const toasts = await toastsSammeln(page, { sekunden: 12, treffer: /zurückgenommen|Pflicht|Nur |geschlossen/i });
  const refus = toasts.find((t) => t.typ === "err");
  if (refus) return { ok: false, toasts: toasts.map((t) => t.t), grund: `la porte refuse la reprise : « ${refus.t} »` };
  const f = await zeileAbwarten(page, (z) => !z.geprueft && z.validierenKnopf, 60, marke);
  if (!f.ok) {
    return { ok: false, toasts: toasts.map((t) => t.t),
      grund: `la pastille verte reste sur la ligne « ${marke} » 60 s après la reprise de décision (lu : ${JSON.stringify(f.wert)})` };
  }
  return { ok: true, schon: false, zeile: f.wert, toasts: toasts.map((t) => t.t) };
}

/** UNE DE NOS LIGNES, remise a la corbeille — le retour du geste « eintragen ».
 *  Le « × » pose une QUESTION : un clic qui ouvre une boite ne rend ni erreur
 *  ni compte, on repond PUIS on relit la liste. */
async function zeileInKorb(page, o, { marke, grund }) {
  const { zeile } = await zeileLesen(page, marke);
  if (!zeile) return { ok: true, schon: true };
  const clic = await zeileKlick(page, { datum: BE_TAG, marke, was: "loeschen" });
  if (!clic.ok) return { ok: false, grund: clic.grund };
  const frage = await aufFakt(async () => await frageLesen(page), 15, 500);
  if (!frage.ok) return { ok: false, grund: "le « × » n'ouvre aucune question : la boîte de la maison (.frage-box) ne se rend pas" };
  const antwort = await frageMitGrund(page, grund);
  if (!antwort.ok) return { ok: false, grund: antwort.grund };
  const toasts = await toastsSammeln(page, { sekunden: 12, treffer: /Papierkorb|Nur |geschlossen/i });
  const refus = toasts.find((t) => t.typ === "err");
  if (refus) return { ok: false, toasts: toasts.map((t) => t.t), grund: `la porte refuse la mise à la corbeille : « ${refus.t} »` };
  const weg = await aufFakt(async () => {
    const l = await bueroLesen(page);
    return findeZeile(l, marke) ? null : l;
  }, 60, 1000);
  if (!weg.ok) return { ok: false, toasts: toasts.map((t) => t.t), grund: `la ligne « ${marke} » reste dans le tableau du mois 60 s après la mise à la corbeille` };
  return { ok: true, korb: weg.wert.korb, toasts: toasts.map((t) => t.t) };
}

// ============================================================
//  LA TABLE DES GESTES. L ordre est celui de la chaine : les lectures du
//  Nachweis d abord, puis la saisie qui cree, puis ce qui la corrige, la
//  valide, la reprend, la jette et la ramene, et la condition pour finir.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S72 — Nachweis › générer le Stundenzettel (PDF Vorlage).
  //  Étapes de la fiche : choisir un Mitarbeiter et un mois, puis « ⬇ PDF
  //  (Vorlage) ». La preuve : le document EST rendu a l ecran pour cet homme
  //  et ce mois (c est lui que `nachweisMonat` remplit et que le PDF
  //  recopie), le bouton existe, et l app redit le succes par son toast.
  // ----------------------------------------------------------
  "lohn-nachweis-pdf": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_NACHWEIS), monat: BE_MONAT };
    const zu = await zumTab(page, o, "Nachweis");
    if (!zu.ok) return { statut: "BLOCKED", lu, grund: zu.grund };

    const wMa = await nachweisWahl(page, "ma", maName(MA_NACHWEIS));
    lu.wahl_mitarbeiter = wMa;
    if (!wMa.ok) return { statut: "BLOCKED", lu, grund: wMa.grund };
    await o.attendre(1200);
    const wMonat = await nachweisWahl(page, "monat", BE_MONAT);
    lu.wahl_monat = wMonat;
    if (!wMonat.ok) return { statut: "BLOCKED", lu, grund: wMonat.grund };

    const doc = await aufFakt(async () => {
      const d = await nachweisLesen(page);
      return d && d.pdfKnopf ? d : null;
    }, 30, 800);
    lu.dokument = doc.wert || (await nachweisLesen(page));
    if (!doc.ok) {
      return { statut: "BLOCKED", lu,
        grund: `le Stundenzettel n'est pas rendu pour ${maName(MA_NACHWEIS)} · ${BE_MONAT} : aucun bouton « ⬇ PDF (Vorlage) » 30 s après le choix (panneaux lus : ${JSON.stringify((lu.dokument || {}).panels || [])})` };
    }
    if (!String(lu.dokument.kopfText || "").includes(maName(MA_NACHWEIS))) {
      return { statut: "FAIL", lu,
        grund: `l'en-tête du document ne nomme pas ${maName(MA_NACHWEIS)} : « ${String(lu.dokument.kopfText || "").slice(0, 160)} »` };
    }

    // La page MUETTE avant le clic — et ce relevé se JUGE. Sans cela, un
    // toast survivant du geste précédent serait relu comme la réponse au clic
    // courant, et `urteilToast` le classerait « gut » sans que l'app ait rien
    // dit de ce document-ci (le onzième faux vert de la maison).
    lu.stille_vor_klick = await toastsLeeren(page, 8);
    if (!lu.stille_vor_klick.leer) {
      return { statut: "BLOCKED", lu,
        grund: `l'écran portait encore ${lu.stille_vor_klick.rest} toast(s) au moment du clic : le toast relu ne serait pas le nôtre` };
    }
    const clic = await nachweisPdfKlick(page);
    lu.klick = clic;
    if (!clic.ok) return { statut: "BLOCKED", lu, grund: clic.grund };
    const urteil = urteilToast(await toastsSammeln(page, { sekunden: 20, treffer: /PDF|fehlgeschlagen/i }));
    lu.toasts = urteil.texte;
    if (urteil.klasse === "fehler") return { statut: "FAIL", lu, grund: `l'écran refuse le document : « ${urteil.satz} »` };
    if (urteil.klasse === "bord") return { statut: "BLOCKED", lu, grund: `l'écran n'a rien à imprimer pour ce couple : « ${urteil.satz} »` };
    if (urteil.klasse === "stumm") {
      return { statut: "FAIL", lu,
        grund: "le bouton « ⬇ PDF (Vorlage) » a été cliqué et l'app n'a rien redit en 20 s (aucun toast, ni succès ni échec)" };
    }
    lu.bestaetigung = urteil.satz;
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S72 — Nachweis › AZK Vormonat (la chaîne du compte-temps).
  //  Le champ memorise une saisie MANUELLE qui « arrête » la remontée
  //  automatique (chip bleu « automatisch » tant qu aucune main n est
  //  intervenue) ; vider le champ rend la main a la chaine, PAS a zero.
  //
  //  POURQUOI CE GESTE REFUSE UN COMPTE DÉJÀ CORRIGÉ. `azkMerkSchreiben`
  //  (nachweis.js:842-845) ne modifie pas un champ : il RÉÉCRIT l'entrée
  //  entière — `{ azkVormonat, autor, datum, grund }`. Reposer « la valeur
  //  qu'on a trouvée » rend bien le NOMBRE, mais `autor` devient le compte de
  //  la sonde, `datum` l'instant du Lauf et `grund` le libellé par défaut
  //  (« AZK Vormonat von Hand gesetzt ») : la correction manuelle du monde
  //  perd son auteur et son motif, alors que la fiche insiste — « une
  //  correction manuelle est un MOUVEMENT du journal AZK : elle porte son
  //  auteur, sa date et son motif ». Le champ resterait rempli, la provenance
  //  serait perdue, et rien ne le dirait.
  //  Le geste ne se joue donc QUE sur un couple homme/mois encore AUTOMATIQUE
  //  (chip bleu). Là, le retour est exact : `eingabe === ""` SUPPRIME la clé
  //  (nachweis.js:836-840), et le monde repart au mot près comme il était.
  //  Devant une correction du monde : BLOCKED, sans y toucher. C'est aussi le
  //  seul compte sur lequel le bord nommé par la fiche — « champ vide = retour
  //  à la chaîne automatique, pas à zéro » — se prouve.
  // ----------------------------------------------------------
  "lohn-nachweis-azk": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_NACHWEIS), monat: BE_MONAT };
    const zu = await zumTab(page, o, "Nachweis");
    if (!zu.ok) return { statut: "BLOCKED", lu, grund: zu.grund };
    const wMa = await nachweisWahl(page, "ma", maName(MA_NACHWEIS));
    if (!wMa.ok) return { statut: "BLOCKED", lu, grund: wMa.grund };
    await o.attendre(1200);
    const wMonat = await nachweisWahl(page, "monat", BE_MONAT);
    if (!wMonat.ok) return { statut: "BLOCKED", lu, grund: wMonat.grund };

    const erst = await aufFakt(async () => {
      const d = await nachweisLesen(page);
      return d && d.azkFeld && !d.azkFeld.zu ? d : null;
    }, 30, 800);
    lu.vorher = erst.wert ? { feld: erst.wert.azkFeld, azk: erst.wert.azk } : (await nachweisLesen(page)).azkFeld;
    if (!erst.ok) {
      return { statut: "BLOCKED", lu,
        grund: "le champ « AZK Vormonat (h) » n'est pas offert (absent ou fermé) une fois l'homme et le mois choisis" };
    }
    const autoWert = zahlDe(erst.wert.azkFeld.wert) || 0;
    const posiert = Math.round(autoWert) + 1;
    lu.automatisch_vorher = erst.wert.azkFeld.automatisch;
    lu.wert_automatisch = autoWert;
    lu.wert_hand = posiert;

    // LE MONDE A-T-IL DÉJÀ MIS LA MAIN ICI ? Si oui, on n'y touche pas : la
    // porte réécrit l'entrée entière et emporterait l'auteur et le motif.
    if (!erst.wert.azkFeld.automatisch) {
      return { statut: "BLOCKED", lu,
        grund: `le Vormonat de ${maName(MA_NACHWEIS)} · ${BE_MONAT} porte déjà une correction du monde (${erst.wert.azkFeld.wert} h, pas de chip « automatisch ») : la reposer effacerait son auteur, sa date et son motif (azkMerkSchreiben réécrit l'entrée entière, nachweis.js:842-845). Ce geste ne se joue que sur un compte encore automatique` };
    }

    const pose = await azkFeldSetzen(page, posiert);
    lu.pose = pose;
    if (!pose.ok) return { statut: "BLOCKED", lu, grund: pose.grund };

    // La main a parlé : le chip bleu « automatisch » doit tomber, et le
    // panneau AZK porter la valeur posée.
    const nach = await aufFakt(async () => {
      const d = await nachweisLesen(page);
      const v = zahlDe(d.azk && (d.azk["AZK Vormonat"] || Object.entries(d.azk).map(([k, x]) => (/Vormonat/i.test(k) ? x : null)).filter(Boolean)[0]));
      return d.azkFeld && !d.azkFeld.automatisch && v === posiert ? d : null;
    }, 40, 900);
    lu.nach_hand = nach.wert ? { feld: nach.wert.azkFeld, azk: nach.wert.azk } : (await nachweisLesen(page)).azk;
    if (!nach.ok) {
      return { statut: "FAIL", lu,
        grund: `le Vormonat posé à la main (${posiert}) ne se relit pas dans le panneau AZK 40 s après le champ quitté (lu : ${JSON.stringify(lu.nach_hand)})` };
    }

    // ------------------------------------------------------------
    //  LE RETOUR — ET C'EST LE BORD DE LA FICHE EN MÊME TEMPS.
    //  Le compte était AUTOMATIQUE en arrivant (sans quoi le geste aurait
    //  rendu BLOCKED plus haut) : vider le champ SUPPRIME la clé de
    //  `state:nachweis` (nachweis.js:836-840) et la chaîne reprend la main —
    //  jamais zéro. Le monde repart donc exactement comme il était, cette
    //  fois pour de bon : rien de la recette ne reste dans le journal AZK.
    // ------------------------------------------------------------
    lu.retour_wert = "(champ vidé : retour à la chaîne automatique)";
    const leer = await azkFeldSetzen(page, "");
    lu.retour = leer;
    if (!leer.ok) {
      return { statut: "FAIL", lu,
        grund: `la valeur manuelle se relit, mais le champ ne se laisse plus reprendre : le Vormonat de ${maName(MA_NACHWEIS)} · ${BE_MONAT} reste sur ${posiert}, à vider à la main — ${leer.grund}` };
    }
    const zurueck = await aufFakt(async () => {
      const d = await nachweisLesen(page);
      return d.azkFeld && d.azkFeld.automatisch ? d : null;
    }, 40, 900);
    lu.nach_retour = zurueck.wert ? { feld: zurueck.wert.azkFeld, azk: zurueck.wert.azk } : (await nachweisLesen(page)).azkFeld;
    if (!zurueck.ok) {
      return { statut: "FAIL", lu,
        grund: `le chip « automatisch » ne revient pas après avoir vidé le champ : la chaîne automatique n'a pas repris la main, et le Vormonat de ${maName(MA_NACHWEIS)} · ${BE_MONAT} reste posé à la main (lu : ${JSON.stringify(lu.nach_retour)})` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S72 — Nachweis › Baustelle/Büro, deux documents indépendants.
  //  La fiche promet : la bascule n apparait QUE pour qui fait reellement
  //  les deux, et les deux documents ne se melangent jamais. On relit donc
  //  les DEUX, et on prouve qu ils different.
  // ----------------------------------------------------------
  "lohn-nachweis-buero-baustelle": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_NACHWEIS), monat: BE_MONAT };
    const zu = await zumTab(page, o, "Nachweis");
    if (!zu.ok) return { statut: "BLOCKED", lu, grund: zu.grund };
    const wMa = await nachweisWahl(page, "ma", maName(MA_NACHWEIS));
    if (!wMa.ok) return { statut: "BLOCKED", lu, grund: wMa.grund };
    await o.attendre(1200);
    const wMonat = await nachweisWahl(page, "monat", BE_MONAT);
    if (!wMonat.ok) return { statut: "BLOCKED", lu, grund: wMonat.grund };

    const da = await aufFakt(async () => {
      const d = await nachweisLesen(page);
      return d && (d.anw || []).length >= 2 ? d : null;
    }, 30, 800);
    if (!da.ok) {
      const d = await nachweisLesen(page);
      lu.gelesen = d;
      return { statut: "BLOCKED", lu,
        grund: `la bascule Baustelle/Büro n'est pas rendue pour ${maName(MA_NACHWEIS)} · ${BE_MONAT} : cet homme ne porte pas les deux documents ce mois-ci (hatBeides faux), ou aucun jour Büro validé ne lui est rattaché` };
    }
    lu.bascule = da.wert.anw;

    // ATTENDRE LE FAIT DES DEUX CÔTÉS, PAS UNE DURÉE D'UN CÔTÉ. Ce document-ci
    // se lisait sur 1 800 ms fixes, sans vérifier que la bascule portait bien
    // sa classe « on » — alors que la moitié Büro, vingt lignes plus bas,
    // attend le fait. Or le recalcul repasse par `azkVormonatAuto`, qui remonte
    // la chaîne mois par mois : sur quinze hommes et quatorze jours, 1,8 s
    // n'est garanti par rien. Si l'écran portait encore le document Büro au
    // moment de la lecture, les deux relevés devenaient identiques et le geste
    // accusait l'app d'une régression du n°143 sur une milliseconde.
    const klickBaustelle = await bereichKlick(page, 0);
    lu.klick_baustelle = klickBaustelle;
    if (!klickBaustelle.ok) return { statut: "BLOCKED", lu, grund: klickBaustelle.grund };
    const aufBaustelle = await aufFakt(async () => {
      const d = await nachweisLesen(page);
      const b = (d.anw || [])[0];
      return b && b.aktiv ? d : null;
    }, 30, 800);
    const baustelle = aufBaustelle.wert || (await nachweisLesen(page));
    lu.baustelle = { aktiv: baustelle.anw, azk: baustelle.azk, kopf: baustelle.kopfText,
      tabellen: baustelle.tabellen.map((t) => ({ spalten: t.spalten, zeilen: t.zeilen })) };
    if (!aufBaustelle.ok) {
      return { statut: "FAIL", lu,
        grund: "le bouton « 🛠 Nachweis Baustelle » a été cliqué et le premier document ne devient pas actif (la bascule ne porte pas la classe « on ») 30 s après" };
    }

    const klickBuero = await bereichKlick(page, 1);
    lu.klick_buero = klickBuero;
    if (!klickBuero.ok) return { statut: "BLOCKED", lu, grund: klickBuero.grund };
    const umgeschaltet = await aufFakt(async () => {
      const d = await nachweisLesen(page);
      const b = (d.anw || [])[1];
      return b && b.aktiv ? d : null;
    }, 30, 800);
    const buero = umgeschaltet.wert || (await nachweisLesen(page));
    lu.buero = { aktiv: buero.anw, azk: buero.azk, kopf: buero.kopfText,
      tabellen: buero.tabellen.map((t) => ({ spalten: t.spalten, zeilen: t.zeilen })) };
    if (!umgeschaltet.ok) {
      return { statut: "FAIL", lu,
        grund: "le bouton « 🏢 Nachweis Büro » a été cliqué et le second document ne devient pas actif (la bascule ne porte pas la classe « on »)" };
    }
    const gleich = JSON.stringify(lu.baustelle.tabellen) === JSON.stringify(lu.buero.tabellen)
      && JSON.stringify(lu.baustelle.azk) === JSON.stringify(lu.buero.azk);
    if (gleich) {
      return { statut: "FAIL", lu,
        grund: "les deux documents rendent EXACTEMENT les mêmes tableaux et le même compte AZK : l'écran ne montre pas deux documents indépendants (n°143)" };
    }
    // On laisse l'écran sur le document du chantier, celui qu'un lecteur
    // attend par défaut — et ce retour aussi se RELIT : un clic dont personne
    // n'attend ni ne mesure l'effet n'est pas un état posé.
    const zurueck = await bereichKlick(page, 0);
    lu.klick_zurueck = zurueck;
    if (zurueck.ok) {
      const wieder = await aufFakt(async () => {
        const d = await nachweisLesen(page);
        const b = (d.anw || [])[0];
        return b && b.aktiv ? d : null;
      }, 25, 700);
      lu.zurueck_auf_baustelle = wieder.ok;
      if (!wieder.ok) {
        return { statut: "FAIL", lu,
          grund: "les deux documents sont prouvés distincts, mais l'écran ne revient pas sur le document du chantier : la bascule reste sur le document Büro" };
      }
    } else {
      return { statut: "FAIL", lu,
        grund: `les deux documents sont prouvés distincts, mais la bascule ne se laisse pas remettre sur le chantier : ${zurueck.grund}` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S73 — Mitarbeiter-Verlauf › exports (PDF Vorlage, Übersicht, CSV).
  //  La fiche nomme TROIS boutons et le PeriodSwitch. On joue les quatre —
  //  et les quatre PORTENT le statut : une étape rangée dans `lu` dont aucun
  //  verdict ne se sert n'existe pas.
  //
  //  L ORDRE : les exports D ABORD. Le PeriodSwitch se prouve par la colonne
  //  « Ziel » que la semaine ajoute au tableau, et ce tableau n'existe pas
  //  tant que l'homme affiché n'a aucune ligne (LohnBereich.jsx:1408). On
  //  choisit donc l'homme par l'export, puis on joue la période SUR LUI.
  //  Le PDF (Vorlage) ne sort QUE les mois liberes : quand aucun mois de
  //  l homme ne l est, l app rend son bord (« Keine Einsätze für diesen
  //  Mitarbeiter ») et l on change d homme avant de conclure.
  // ----------------------------------------------------------
  "lohn-verlauf-exports": async (page, o, g) => {
    const lu = {};
    const zu = await zumTab(page, o, "Mitarbeiter-Verlauf");
    if (!zu.ok) return { statut: "BLOCKED", lu, grund: zu.grund };
    await o.attendre(1500);

    // ---- les trois exports, homme par homme si le premier n'a rien ----
    let gewaehlt = null;
    const versuche = [];
    for (const maId of MA_EXPORT) {
      const w = await verlaufWahl(page, maName(maId));
      if (!w.ok) { versuche.push({ maId, grund: w.grund }); continue; }
      await o.attendre(1600);
      const stille = await toastsLeeren(page, 8);
      if (!stille.leer) {
        lu.versuche = versuche;
        lu.stille_vor_pdf = stille;
        return { statut: "BLOCKED", lu,
          grund: `l'écran portait encore ${stille.rest} toast(s) avant l'export PDF de ${maName(maId)} : le toast relu ne serait pas le nôtre` };
      }
      const clic = await verlaufExportKlick(page, 0);
      if (!clic.ok) { versuche.push({ maId, grund: clic.grund }); continue; }
      const u = urteilToast(await toastsSammeln(page, { sekunden: 20, treffer: /exportiert|Eins[äa]tze|fehlgeschlagen/i }));
      versuche.push({ maId, toasts: u.texte, klasse: u.klasse, knopf: clic.text });
      if (u.klasse === "gut") { gewaehlt = maId; lu.pdf_vorlage = u.texte; break; }
      if (u.klasse === "fehler") {
        lu.versuche = versuche;
        return { statut: "FAIL", lu, grund: `l'export PDF (Vorlage) échoue à l'écran : « ${u.satz} »` };
      }
    }
    lu.versuche = versuche;
    if (!gewaehlt) {
      return { statut: "BLOCKED", lu,
        grund: `aucun des ${MA_EXPORT.length} premiers Mitarbeiter n'a un mois libéré : le PDF (Vorlage) ne sort que des mois freigegeben et rend son bord « Keine Einsätze für diesen Mitarbeiter » (toasts lus : ${JSON.stringify(versuche.map((v) => v.toasts || v.grund))})` };
    }
    lu.mitarbeiter = maName(gewaehlt);

    lu.stille_vor_uebersicht = await toastsLeeren(page, 10);
    if (!lu.stille_vor_uebersicht.leer) {
      return { statut: "BLOCKED", lu,
        grund: `l'écran portait encore ${lu.stille_vor_uebersicht.rest} toast(s) au moment de l'export « Übersicht » : le toast relu ne serait pas le nôtre` };
    }
    const uebersicht = await verlaufExportKlick(page, 1);
    lu.klick_uebersicht = uebersicht;
    if (!uebersicht.ok) return { statut: "BLOCKED", lu, grund: uebersicht.grund };
    const uU = urteilToast(await toastsSammeln(page, { sekunden: 20, treffer: /exportiert|fehlgeschlagen/i }));
    lu.uebersicht = uU.texte;
    if (uU.klasse !== "gut") {
      return { statut: uU.klasse === "bord" ? "BLOCKED" : "FAIL", lu,
        grund: `l'export « Übersicht » n'est pas confirmé par l'écran (${uU.klasse} : ${JSON.stringify(uU.texte)})` };
    }

    lu.stille_vor_csv = await toastsLeeren(page, 10);
    if (!lu.stille_vor_csv.leer) {
      return { statut: "BLOCKED", lu,
        grund: `l'écran portait encore ${lu.stille_vor_csv.rest} toast(s) au moment de l'export CSV : le toast relu ne serait pas le nôtre` };
    }
    const csv = await verlaufExportKlick(page, 2);
    lu.klick_csv = csv;
    if (!csv.ok) return { statut: "BLOCKED", lu, grund: csv.grund };
    const uC = urteilToast(await toastsSammeln(page, { sekunden: 20, treffer: /CSV|exportiert|fehlgeschlagen/i }));
    lu.csv = uC.texte;
    if (uC.klasse !== "gut") {
      return { statut: uC.klasse === "bord" ? "BLOCKED" : "FAIL", lu,
        grund: `l'export CSV n'est pas confirmé par l'écran (${uC.klasse} : ${JSON.stringify(uC.texte)})` };
    }

    // ---- le PeriodSwitch, sur l'homme choisi : la semaine ajoute « Ziel » ----
    const p0 = await periodeLesen(page);
    lu.periode_am_anfang = p0;
    if (p0.anzahl < 4) {
      return { statut: "BLOCKED", lu,
        grund: `le PeriodSwitch ne porte que ${p0.anzahl} bouton(s) : la période nommée par la fiche (Tag/Woche/Monat/Jahr) n'est pas offerte` };
    }
    if (p0.index !== 2) {
      const zumMonat = await periodeKlick(page, 2);
      if (!zumMonat.ok) return { statut: "BLOCKED", lu, grund: zumMonat.grund };
      const gesetzt = await aufFakt(async () => ((await periodeLesen(page)).index === 2 ? true : null), 20, 500);
      if (!gesetzt.ok) {
        return { statut: "FAIL", lu,
          grund: `la période « Monat » (place 2 de PERIODEN) ne devient pas active 20 s après le clic (actif : place ${(await periodeLesen(page)).index})` };
      }
      await o.attendre(1000);
    }
    const monat0 = await verlaufTabelle(page);
    lu.periode_monat = { spalten: monat0.spalten, kopf: monat0.kopf, zeilen: monat0.zeilen };
    if (!monat0.tabelle) {
      return { statut: "BLOCKED", lu,
        grund: `le Verlauf de ${lu.mitarbeiter} ne rend aucun tableau sur la période « Monat » : la colonne « Ziel » de la semaine ne se prouve contre rien (écran lu : « ${String(monat0.text || "").slice(0, 160)} »)` };
    }
    const pWoche = await periodeKlick(page, 1);
    lu.klick_woche = pWoche;
    if (!pWoche.ok) return { statut: "BLOCKED", lu, grund: pWoche.grund };
    // Le FAIT de structure, qu'aucune langue ne traduit : une colonne de plus,
    // exactement une. « > 0 » aurait accepté n'importe quel tableau.
    const woche = await aufFakt(async () => {
      const p = await periodeLesen(page);
      const t = await verlaufTabelle(page);
      return p.index === 1 && t.tabelle && t.spalten === monat0.spalten + 1 ? t : null;
    }, 25, 600);
    lu.periode_woche = woche.wert ? { spalten: woche.wert.spalten, kopf: woche.wert.kopf, zeilen: woche.wert.zeilen }
      : await verlaufTabelle(page);
    lu.periode_wechselt = woche.ok;
    if (!woche.ok) {
      return { statut: "FAIL", lu,
        grund: `la période « Woche » n'ajoute pas sa colonne « Ziel » : le tableau porte ${(lu.periode_woche || {}).spalten} colonne(s) contre ${monat0.spalten} en « Monat », et la place active est ${(await periodeLesen(page)).index} (attendu 1)` };
    }
    const zurueckMonat = await periodeKlick(page, 2);
    lu.klick_zurueck_monat = zurueckMonat;
    if (!zurueckMonat.ok) return { statut: "FAIL", lu, grund: `la période ne revient pas sur « Monat » : ${zurueckMonat.grund}` };
    const wiederMonat = await aufFakt(async () => {
      const p = await periodeLesen(page);
      const t = await verlaufTabelle(page);
      return p.index === 2 && t.tabelle && t.spalten === monat0.spalten ? t : null;
    }, 25, 600);
    lu.periode_zurueck = wiederMonat.wert ? { spalten: wiederMonat.wert.spalten } : await verlaufTabelle(page);
    if (!wiederMonat.ok) {
      return { statut: "FAIL", lu,
        grund: `la colonne « Ziel » ne disparaît pas au retour sur « Monat » : le tableau porte ${(lu.periode_zurueck || {}).spalten} colonne(s) contre ${monat0.spalten} au départ` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S73 — Büro › saisir une heure (eintragen).
  //
  //  CE GESTE DOIT APPELER LA PORTE, PAS LA TROUVER DÉJÀ PASSÉE. La forme
  //  idempotente (« si la ligne est là, on ne repose rien ») est la bonne
  //  pour les CINQ autres fonctions, qui ont besoin de la ligne comme
  //  précondition. Ici la ligne EST la preuve : dès le deuxième Lauf elle
  //  existait, aucun champ n'était posé, « Erfassen » n'était jamais cliqué,
  //  et une régression de la porte (droit `buero` retiré, freigabeSperre,
  //  mois clos) serait restée verte indéfiniment.
  //
  //  Ce geste pose donc SA propre ligne, jetable, marquée BE_PROBE — jamais
  //  la ligne de chaîne — et la remet à la corbeille dans un `finally`, par
  //  tous les chemins de sortie. Ce qui reste derrière : une pièce de la
  //  recette dans le Papierkorb, que le premier `eintragen` du tour suivant
  //  effacera (buero.js:187-189 réécrit le magasin sans les lignes jetées).
  //  C'est notre propre pièce : la recette a le droit de défaire ce qu'elle a
  //  fabriqué, et rien d'autre.
  // ----------------------------------------------------------
  "lohn-buero-eintragen": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_BUERO), datum: BE_TAG, von: BE_VON, bis: BE_BIS, marke: BE_PROBE };
    // `zeileSichern` porte la garde du Papierkorb et assure la ligne de chaîne
    // dont les cinq autres gestes dépendent.
    const s = await zeileSichern(page, o);
    if (!s.ok) return { statut: s.klasse || "BLOCKED", lu, grund: s.grund };
    lu.papierkorb_wache = s.wache;
    lu.kettenzeile = s.zeile.zellen;

    // Le reste d'un tour interrompu : notre propre ligne jetable est encore là.
    const rest = await zeileLesen(page, BE_PROBE);
    if (rest.zeile) {
      const weg = await zeileInKorb(page, o, { marke: BE_PROBE, grund: BE_PROBE_GRUND });
      lu.rest_aufgeraeumt = weg;
      if (!weg.ok) {
        return { statut: "BLOCKED", lu,
          grund: `la ligne jetable d'un tour précédent est encore dans le tableau et ne se laisse pas reprendre : sans elle reprise, la saisie de ce tour ne prouverait rien — ${weg.grund}` };
      }
    }

    let verdikt = null;
    try {
      const vorher = await bueroLesen(page);
      lu.zeilen_vorher = (vorher.zeilen || []).length;
      lu.probe_vorher = !!findeZeile(vorher, BE_PROBE);
      if (lu.probe_vorher) {
        verdikt = { statut: "BLOCKED", lu,
          grund: "une ligne portant la marque jetable est encore dans le tableau après le nettoyage : la saisie de ce tour ne serait pas distinguable" };
      } else {
        const neu = await zeileErfassen(page, o, { notiz: BE_PROBE });
        lu.erfassen = { ok: neu.ok, toasts: (neu.toasts || []).map((t) => t.t), wartezeit_s: neu.wartezeit_s };
        if (!neu.ok) verdikt = { statut: neu.klasse || "BLOCKED", lu, grund: neu.grund };
        else {
          lu.zeile = neu.zeile.zellen;
          lu.stunden = zahlDe(neu.zeile.zellen[2]);
          lu.zeilen_nachher = (neu.schirm.zeilen || []).length;
          if (!String(neu.zeile.zellen[1] || "").includes(maName(MA_BUERO))) {
            verdikt = { statut: "FAIL", lu, grund: `la ligne posée ne nomme pas ${maName(MA_BUERO)} : « ${neu.zeile.zellen[1]} »` };
          } else if (!(lu.stunden > 0)) {
            verdikt = { statut: "FAIL", lu, grund: `la ligne posée ne porte aucune heure nette (colonne Std. : « ${neu.zeile.zellen[2]} ») pour ${BE_VON}-${BE_BIS}` };
          } else if (neu.zeile.geprueft) {
            // « L'écriture attend d'être VALIDÉE pour faire foi » (fiche) : une
            // saisie neuve qui arrive avec son haken ferait entrer des heures
            // dans bueroLohnMonat sans que personne les ait contrôlées.
            verdikt = { statut: "FAIL", lu,
              grund: `la ligne à peine saisie porte déjà une pastille de validation (« ${neu.zeile.chip} ») : une saisie neuve doit rester ouverte` };
          } else verdikt = { statut: "PASS", lu };
        }
      }
    } finally {
      try {
        lu.rueckgabe = await zeileInKorb(page, o, { marke: BE_PROBE, grund: BE_PROBE_GRUND });
      } catch (err) { lu.rueckgabe = { ok: false, grund: `la reprise finale a levé : ${String((err && err.message) || err)}` }; }
    }
    if (lu.rueckgabe && !lu.rueckgabe.ok && !lu.rueckgabe.schon) {
      const reste = `la ligne jetable ${BE_TAG} · ${maName(MA_BUERO)} · « ${BE_PROBE} » reste dans le tableau du mois, à mettre à la corbeille à la main — ${lu.rueckgabe.grund}`;
      if (!verdikt || verdikt.statut === "PASS") return { statut: "FAIL", lu, grund: reste };
      return { ...verdikt, grund: `${verdikt.grund} — et ${reste}` };
    }
    return verdikt;
  },

  // ----------------------------------------------------------
  //  S73 — Büro › corriger une écriture (bearbeiten).
  //  La ligne SURVIT, le chiffre bouge, le motif est obligatoire et le haken
  //  tombe. On pose un NOMBRE d heures direct (jamais von/bis) : la
  //  relecture ne depend alors d aucune Pausenregel du monde.
  // ----------------------------------------------------------
  "lohn-buero-bearbeiten": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_BUERO), datum: BE_TAG, ziel_stunden: BE_KORR_ANZEIGE };
    const s = await zeileSichern(page, o);
    if (!s.ok) return { statut: s.klasse || "BLOCKED", lu, grund: s.grund };
    lu.vorher = s.zeile.zellen;

    // Une correction qui ne change rien ne prouve rien : si la ligne porte
    // déjà 5,25 h, on la ramène d'abord à ses heures de saisie.
    const zielAnzeige = zahlDe(s.zeile.zellen[2]) === zahlDe(BE_KORR_ANZEIGE) ? "4" : BE_KORR_STUNDEN;
    const zielGelesen = zielAnzeige === "4" ? "4" : BE_KORR_ANZEIGE;
    lu.ziel_stunden = zielGelesen;

    const oeffnen = await zeileKlick(page, { datum: BE_TAG, marke: BE_MARKE, was: "korrigieren" });
    lu.klick_korrigieren = oeffnen;
    if (!oeffnen.ok) return { statut: "BLOCKED", lu, grund: oeffnen.grund };
    await o.attendre(900);

    const fStunden = await korrFeld(page, "stunden", zielAnzeige);
    lu.feld_stunden = fStunden;
    if (!fStunden.ok) return { statut: "BLOCKED", lu, grund: fStunden.grund };
    await o.attendre(350);
    const fGrund = await korrFeld(page, "grund", `${BE_MARKE} · Korrektur der Stunden`);
    lu.feld_grund = fGrund;
    if (!fGrund.ok) return { statut: "BLOCKED", lu, grund: fGrund.grund };
    await o.attendre(350);

    const speichern = await korrSpeichern(page);
    lu.klick_speichern = speichern;
    if (!speichern.ok) return { statut: "BLOCKED", lu, grund: speichern.grund };
    const toasts = await toastsSammeln(page, { sekunden: 10, treffer: /korrigiert|Pflicht|Nur /i });
    lu.toasts = toasts.map((t) => t.t);
    const refus = toasts.find((t) => t.typ === "err");
    if (refus) return { statut: "BLOCKED", lu, grund: `la porte refuse la correction : « ${refus.t} »` };

    const nach = await zeileAbwarten(page, (z) => zahlDe(z.zellen[2]) === zahlDe(zielGelesen), 60);
    lu.nachher = nach.wert ? nach.wert.zellen : (await zeileLesen(page)).zeile;
    if (!nach.ok) {
      return { statut: "FAIL", lu,
        grund: `les heures de la ligne ne deviennent pas ${zielGelesen} h 60 s après « Korrektur speichern » (lu : ${JSON.stringify(lu.nachher)})` };
    }
    lu.geprueft_nachher = nach.wert.geprueft;
    if (nach.wert.geprueft) {
      return { statut: "FAIL", lu,
        grund: `la correction est passée mais la ligne garde sa pastille de validation (« ${nach.wert.chip} ») : la validation portait sur l'ANCIEN chiffre, elle ne doit pas se transporter` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S73 — Büro › valider une ligne ou tout le mois (pruefen / monatPruefen).
  //  DEUX portes, donc deux preuves — mais la seconde est UN GESTE DE MASSE,
  //  et c'est ce qui commande toute l'écriture de cette fonction.
  //
  //  CE QUE LA BARRE DU MOIS FAIT VRAIMENT. `monatPruefen(monat, wer)`
  //  (buero.js:336-345) pose `geprueft:{von,ts}` sur CHAQUE écriture Büro non
  //  validée du mois — celles de la campagne VT2609, celles des autres lots,
  //  celles que personne n'a ouvertes. La fiche dit la suite mot pour mot :
  //  « Seules les heures geprueft entrent dans bueroLohnMonat — donc dans le
  //  Brutto payé et dans le DATEV Büro », et `lohn-4` FERME ensuite octobre,
  //  ce qui fige la photo (bueroSchnappschuss) avec ces heures dedans. Un clic
  //  de sonde trancherait la paie de quinze hommes à la place de Michaela.
  //  La recette ne clique donc cette barre QUE si toutes les lignes ouvertes
  //  du mois sont les siennes ; sinon BLOCKED, en nommant ce qu'elle refuse.
  //
  //  ET LA MATIÈRE DU GESTE EST LA SIENNE. Sans rien à valider, la porte du
  //  mois n'écrit rien (n=0 : ni state:buero, ni trace buero_monat_geprueft)
  //  et le critère « plus aucune ligne ouverte » était DÉJÀ vrai avant le
  //  clic. La chaîne rouvre donc sa propre ligne juste avant, et exige SA
  //  transition de « offen » à la pastille verte.
  //
  //  LA MÊME SYMÉTRIE POUR LA PREMIÈRE PORTE : au deuxième Lauf la ligne
  //  arrive déjà validée ; sans rouverture le clic « Validieren » se sautait
  //  et le geste rendait vert sur un état vrai avant lui.
  //
  //  LE RETOUR EST JOUÉ DANS UN `finally` : la ligne repart OUVERTE par tous
  //  les chemins de sortie, et un retour manqué descend le verdict à FAIL.
  // ----------------------------------------------------------
  "lohn-buero-pruefen": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_BUERO), datum: BE_TAG };
    const s = await zeileSichern(page, o);
    if (!s.ok) return { statut: s.klasse || "BLOCKED", lu, grund: s.grund };
    lu.papierkorb_wache = s.wache;
    lu.vorher = { zellen: s.zeile.zellen, geprueft: s.zeile.geprueft };
    lu.angekommen_geprueft = !!s.zeile.geprueft;

    let verdikt = null;
    try {
      // ---- PORTE 1 : la ligne. Elle doit être OUVERTE pour que le clic soit joué.
      const auf = await zeileOeffnen(page, o, { marke: BE_MARKE, grund: `${BE_MARKE} · vor dem Prüfen geöffnet` });
      lu.vorbereitung = auf;
      if (!auf.ok) {
        verdikt = { statut: "BLOCKED", lu,
          grund: lu.angekommen_geprueft
            ? `la ligne est arrivée déjà validée et ne se laisse pas rouvrir : le clic « Validieren » serait sauté et la porte « pruefen » ne serait pas jouée du tout — ${auf.grund}`
            : `la ligne de la recette n'est pas dans l'état attendu avant le clic « Validieren » : ${auf.grund}` };
      }
      if (!verdikt) {
        const clic = await zeileKlick(page, { datum: BE_TAG, marke: BE_MARKE, was: "validieren" });
        lu.klick_validieren = clic;
        if (!clic.ok) verdikt = { statut: "BLOCKED", lu, grund: clic.grund };
        else {
          const toasts = await toastsSammeln(page, { sekunden: 8, treffer: /✓|Validiert|geschlossen/i });
          lu.toasts = toasts.map((t) => t.t);
          const refus = toasts.find((t) => t.typ === "err");
          if (refus) verdikt = { statut: "BLOCKED", lu, grund: `la porte refuse la validation : « ${refus.t} »` };
        }
      }
      if (!verdikt) {
        const nach = await zeileAbwarten(page, (z) => z.geprueft, 60);
        lu.zeile = nach.wert ? nach.wert.zellen : ((await zeileLesen(page)).zeile || {}).zellen;
        if (!nach.ok) {
          verdikt = { statut: "FAIL", lu,
            grund: `la pastille verte de validation n'apparaît pas sur la ligne 60 s après « Validieren » (lu : ${JSON.stringify(lu.zeile)})` };
        } else lu.pastille = nach.wert.chip;
      }

      // ---- PORTE 2 : tout le mois d'un coup, et seulement sur notre matière.
      if (!verdikt) {
        const wieder = await zeileOeffnen(page, o, { marke: BE_MARKE, grund: `${BE_MARKE} · vor dem Monatslauf geöffnet` });
        lu.wieder_geoeffnet = wieder;
        if (!wieder.ok) {
          verdikt = { statut: "BLOCKED", lu,
            grund: `la première porte est prouvée, mais la ligne de la recette ne se rouvre pas : sans une ligne à NOUS d'ouverte, « valider tout le mois » ne validerait que des écritures du monde — ${wieder.grund}` };
        }
      }
      if (!verdikt) {
        const vorMonat = await bueroLesen(page);
        lu.offen_vor_monat = (vorMonat.zeilen || []).filter((z) => !z.geprueft).length;
        lu.fremde_offene = fremdeOffene(vorMonat);
        lu.unsere_offene = ((vorMonat.zeilen || []).filter((z) => !z.geprueft && unsereMarke(z.zellen[3])) || []).length;
        if (lu.fremde_offene.length) {
          verdikt = { statut: "BLOCKED", lu,
            grund: `le mois ${BE_MONAT} porte ${lu.fremde_offene.length} écriture(s) que la recette n'a pas ouvertes : « valider tout le mois » trancherait leur paie (seules les heures geprueft entrent dans bueroLohnMonat, et lohn-4 fige ensuite la photo du mois). Lignes refusées : ${JSON.stringify(lu.fremde_offene.slice(0, 6))}` };
        } else if (!lu.unsere_offene) {
          verdikt = { statut: "BLOCKED", lu,
            grund: "aucune ligne de la recette n'est ouverte au moment du clic : la porte du mois n'aurait rien à valider, et son effet serait vrai avant elle" };
        }
      }
      if (!verdikt) {
        lu.stille_vor_monat = await toastsLeeren(page, 10);
        if (!lu.stille_vor_monat.leer) {
          verdikt = { statut: "BLOCKED", lu,
            grund: `l'écran portait encore ${lu.stille_vor_monat.rest} toast(s) au moment de cliquer la barre du mois : le toast relu ne serait pas le nôtre` };
        }
      }
      if (!verdikt) {
        const monat = await monatPruefenKlick(page);
        lu.klick_monat = monat;
        if (!monat.ok) {
          verdikt = { statut: "BLOCKED", lu,
            grund: `la ligne est validée et relue, mais la seconde porte (« valider tout le mois ») n'est pas offerte : ${monat.grund}` };
        } else {
          const tMonat = await toastsSammeln(page, { sekunden: 12, treffer: /Validiert|geschlossen|Nur /i });
          lu.toasts_monat = tMonat.map((t) => t.t);
          const refusM = tMonat.find((t) => t.typ === "err");
          if (refusM) verdikt = { statut: "BLOCKED", lu, grund: `la porte du mois refuse : « ${refusM.t} »` };
          else {
            // Le COMPTE de la porte, lu par sa STRUCTURE (« … : 3 ») et non par
            // un mot allemand. Zéro = la porte n'a touché aucune écriture alors
            // que la nôtre était ouverte : c'est une contradiction, pas un vert.
            const zaehler = lu.toasts_monat.map((t) => (/:\s*(\d+)\s*$/.exec(t) || [])[1]).filter((x) => x != null);
            lu.monat_anzahl = zaehler.length ? Number(zaehler[zaehler.length - 1]) : null;
            if (lu.monat_anzahl === 0) {
              verdikt = { statut: "FAIL", lu,
                grund: `la barre du mois annonce « ${lu.toasts_monat[lu.toasts_monat.length - 1]} » alors que ${lu.unsere_offene} écriture(s) de la recette étaient ouvertes : la porte n'a rien validé` };
            }
          }
        }
      }
      if (!verdikt) {
        // Le fait : NOTRE ligne passe de « offen » à la pastille verte par la
        // barre du mois — pas le compte du toast, pas un critère déjà vrai.
        const nachMonat = await zeileAbwarten(page, (z) => z.geprueft, 60);
        lu.zeile_nach_monat = nachMonat.wert ? nachMonat.wert.zellen : null;
        lu.pastille_nach_monat = nachMonat.wert ? nachMonat.wert.chip : null;
        if (!nachMonat.ok) {
          verdikt = { statut: "FAIL", lu,
            grund: `après « valider tout le mois », la ligne de la recette (ouverte juste avant le clic) reste sans pastille de validation (lu : ${JSON.stringify(lu.zeile_nach_monat)})` };
        } else {
          const l = await bueroLesen(page);
          lu.offen_nachher = (l.zeilen || []).filter((z) => !z.geprueft).length;
          verdikt = { statut: "PASS", lu };
        }
      }
    } finally {
      // LE RETOUR, PAR TOUS LES CHEMINS : la ligne de la recette repart
      // OUVERTE. Non validée, elle n'entre pas dans bueroLohnMonat et ne
      // déplace aucun euro de la paie d'octobre.
      try {
        lu.rueckgabe = await zeileOeffnen(page, o, { marke: BE_MARKE, grund: `${BE_MARKE} · Prüfung nach dem Test zurückgenommen` });
        // Ce que la ligne PORTE vraiment après la reprise : un motif de refus
        // qui devine l'état laissé derrière soi ne vaut pas mieux qu'un vert
        // qui le devine (« un verdict ne parle pas au nom de l'app »).
        lu.zeile_am_ende = ((await zeileLesen(page)).zeile || {}).zellen || null;
        lu.geprueft_am_ende = !!(((await zeileLesen(page)).zeile || {}).geprueft);
      } catch (err) { lu.rueckgabe = { ok: false, grund: `la reprise finale a levé : ${String((err && err.message) || err)}` }; }
    }
    if (lu.rueckgabe && !lu.rueckgabe.ok) {
      const reste = lu.geprueft_am_ende
        ? `la ligne ${BE_TAG} · ${maName(MA_BUERO)} reste VALIDÉE après le test et compte donc dans la paie de bureau d'octobre, à reprendre à la main (Büro › ↩ Entscheidung zurücknehmen) — ${lu.rueckgabe.grund}`
        : `la reprise finale de la ligne ${BE_TAG} · ${maName(MA_BUERO)} n'a pas abouti (état lu à la fin : ${JSON.stringify(lu.zeile_am_ende)}) — ${lu.rueckgabe.grund}`;
      if (!verdikt || verdikt.statut === "PASS") return { statut: "FAIL", lu, grund: reste };
      return { ...verdikt, grund: `${verdikt.grund} — et ${reste}` };
    }
    return verdikt;
  },

  // ----------------------------------------------------------
  //  S74 — Büro › reprendre une validation (pruefungAufheben).
  //  Le haken part, l ecriture ne bouge pas d un centime. Motif obligatoire.
  // ----------------------------------------------------------
  "lohn-buero-pruefung-aufheben": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_BUERO), datum: BE_TAG };
    const s = await zeileGeprueftSichern(page, o);
    if (!s.ok) return { statut: s.klasse || "BLOCKED", lu, grund: s.grund };
    lu.vorher = { zellen: s.zeile.zellen, pastille: s.zeile.chip };

    const oeffnen = await zeileKlick(page, { datum: BE_TAG, marke: BE_MARKE, was: "zuruecknehmen" });
    lu.klick_zuruecknehmen = oeffnen;
    if (!oeffnen.ok) {
      return { statut: "BLOCKED", lu,
        grund: `la ligne validée n'offre pas la reprise de décision (↩) : ${oeffnen.grund}` };
    }
    await o.attendre(900);
    const grund = await aufhebenGrundSetzen(page, { datum: BE_TAG, marke: BE_MARKE,
      grund: `${BE_MARKE} · Prüfung zurückgenommen` });
    lu.motif = grund;
    if (!grund.ok) return { statut: "BLOCKED", lu, grund: grund.grund };
    await o.attendre(400);
    const clic = await zeileKlick(page, { datum: BE_TAG, marke: BE_MARKE, was: "aufheben-bestaetigen" });
    lu.klick_bestaetigen = clic;
    if (!clic.ok) {
      return { statut: "BLOCKED", lu,
        grund: `le bouton de reprise reste hors d'atteinte malgré le motif saisi : ${clic.grund}` };
    }
    const toasts = await toastsSammeln(page, { sekunden: 12, treffer: /zurückgenommen|Pflicht|Nur |geschlossen/i });
    lu.toasts = toasts.map((t) => t.t);
    const refus = toasts.find((t) => t.typ === "err");
    if (refus) return { statut: "BLOCKED", lu, grund: `la porte refuse la reprise : « ${refus.t} »` };

    const nach = await zeileAbwarten(page, (z) => !z.geprueft && z.validierenKnopf, 60);
    lu.nachher = nach.wert ? nach.wert.zellen : (await zeileLesen(page)).zeile;
    if (!nach.ok) {
      return { statut: "FAIL", lu,
        grund: `la pastille verte reste sur la ligne 60 s après la reprise de décision (lu : ${JSON.stringify(lu.nachher)})` };
    }
    if (JSON.stringify(nach.wert.zellen.slice(0, 5)) !== JSON.stringify(s.zeile.zellen.slice(0, 5))) {
      return { statut: "FAIL", lu,
        grund: `la reprise a changé l'écriture elle-même : « ${s.zeile.zellen.slice(0, 5).join(" | ")} » devient « ${nach.wert.zellen.slice(0, 5).join(" | ")} » — seule la validation doit se reprendre` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S74 — Büro › supprimer / restaurer une écriture (corbeille).
  //  Le « × » pose une QUESTION (motif obligatoire) : un clic qui ouvre une
  //  boite ne rend ni erreur ni compte, on repond PUIS on relit la liste.
  //  La ligne quitte le tableau et se retrouve dans la corbeille avec son
  //  motif ; « ↩ Wiederherstellen » la ramene. On joue les deux sens.
  // ----------------------------------------------------------
  "lohn-buero-corbeille": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_BUERO), datum: BE_TAG, motiv: BE_KORB_GRUND };
    const s = await zeileSichern(page, o);
    if (!s.ok) return { statut: s.klasse || "BLOCKED", lu, grund: s.grund };
    lu.vorher = s.zeile.zellen;

    const clic = await zeileKlick(page, { datum: BE_TAG, marke: BE_MARKE, was: "loeschen" });
    lu.klick_x = clic;
    if (!clic.ok) return { statut: "BLOCKED", lu, grund: clic.grund };
    const frage = await aufFakt(async () => await frageLesen(page), 15, 500);
    lu.frage = frage.wert;
    if (!frage.ok) {
      return { statut: "FAIL", lu,
        grund: "le « × » d'une ligne qui porte de l'argent n'ouvre aucune question : la boîte de la maison (.frage-box) ne se rend pas" };
    }
    const antwort = await frageMitGrund(page, BE_KORB_GRUND);
    lu.antwort = antwort;
    if (!antwort.ok) return { statut: "BLOCKED", lu, grund: antwort.grund };
    const toasts = await toastsSammeln(page, { sekunden: 12, treffer: /Papierkorb|Nur |geschlossen/i });
    lu.toasts_loeschen = toasts.map((t) => t.t);
    const refus = toasts.find((t) => t.typ === "err");
    if (refus) return { statut: "BLOCKED", lu, grund: `la porte refuse la mise à la corbeille : « ${refus.t} »` };

    const weg = await aufFakt(async () => {
      const l = await bueroLesen(page);
      const encore = (l.zeilen || []).some((z) => z.zellen[0] === BE_TAG && String(z.zellen[3] || "").includes(BE_MARKE));
      const imKorb = (l.korb || []).some((t) => t.includes(BE_KORB_GRUND));
      return !encore && imKorb ? l : null;
    }, 60, 1000);
    const nachLoesch = weg.wert || (await bueroLesen(page));
    lu.korb = nachLoesch.korb;
    lu.noch_in_liste = (nachLoesch.zeilen || []).some((z) => z.zellen[0] === BE_TAG && String(z.zellen[3] || "").includes(BE_MARKE));
    if (!weg.ok) {
      return { statut: "FAIL", lu,
        grund: lu.noch_in_liste
          ? "la ligne reste dans le tableau du mois 60 s après la mise à la corbeille"
          : `la ligne a quitté le tableau mais ne se relit pas dans la corbeille avec son motif « ${BE_KORB_GRUND} » (corbeille lue : ${JSON.stringify(lu.korb)})` };
    }

    // Le retour : la corbeille est un dossier, pas un effacement poli.
    const zurueck = await korbZurueckholen(page, BE_KORB_GRUND);
    lu.klick_wiederherstellen = zurueck;
    if (!zurueck.ok) return { statut: "BLOCKED", lu, grund: zurueck.grund };
    const tZurueck = await toastsSammeln(page, { sekunden: 12, treffer: /hergestellt|Nur |geschlossen/i });
    lu.toasts_wiederherstellen = tZurueck.map((t) => t.t);
    const refus2 = tZurueck.find((t) => t.typ === "err");
    if (refus2) return { statut: "BLOCKED", lu, grund: `la porte refuse la restauration : « ${refus2.t} »` };

    const wieder = await aufFakt(async () => {
      const l = await bueroLesen(page);
      const da = (l.zeilen || []).find((z) => z.zellen[0] === BE_TAG && String(z.zellen[3] || "").includes(BE_MARKE));
      const nochImKorb = (l.korb || []).some((t) => t.includes(BE_KORB_GRUND));
      return da && !nochImKorb ? { l, z: da } : null;
    }, 60, 1000);
    lu.nachher = wieder.wert ? wieder.wert.z.zellen : (await zeileLesen(page)).zeile;
    lu.korb_nachher = wieder.wert ? wieder.wert.l.korb : (await bueroLesen(page)).korb;
    if (!wieder.ok) {
      return { statut: "FAIL", lu,
        grund: `l'écriture ne reprend pas sa place dans le tableau du mois 60 s après « Wiederherstellen » (ligne lue : ${JSON.stringify(lu.nachher)}, corbeille : ${JSON.stringify(lu.korb_nachher)})` };
    }
    if (JSON.stringify(lu.nachher.slice(0, 5)) !== JSON.stringify(lu.vorher.slice(0, 5))) {
      return { statut: "FAIL", lu,
        grund: `l'écriture revient CHANGÉE : « ${lu.vorher.slice(0, 5).join(" | ")} » devient « ${lu.nachher.slice(0, 5).join(" | ")} »` };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S74 — Büro › régler la condition d'un homme (Fixgehalt/Soll).
  //  On pose un SOLL/MONAT, jamais un Fixgehalt : le salaire fixe ecrase le
  //  calcul horaire dans bueroLohnMonat, et ce lot ne deplace aucun euro de
  //  la campagne. La preuve est la colonne « Büro-Soll » de la ventilation,
  //  qui redit le chiffre pose ; le geste REND ensuite la valeur d avant, et
  //  la relecture de ce retour fait partie de la preuve.
  //
  //  SUR UN HOMME QUI EN PORTE DÉJÀ UNE, le geste ne crée rien — il
  //  rafraîchit le tampon « Zuletzt gesetzt », que le Verlauf garde en
  //  historique (trace buero_kondition, avant/après), puis REND le Soll
  //  d'avant et relit ce retour.
  //
  //  24.09.2026 (VT2609) — SUR UN HOMME SANS CONDITION, LA PORTE
  //  `konditionEntfernen` EXISTE DÉSORMAIS (buero.js) : `konditionSetzen`
  //  (buero.js:434-438) fait `{ ...(vorher || {}), ...patch, von, ts }` — sur
  //  un Mitarbeiter qui n'en portait AUCUNE, il en CRÉE une de toutes
  //  pièces, modus « stunden », auteur et horodatage de la sonde — mais le
  //  bouton neuf « ✕ Kondition entfernen » (data-testid, motif obligatoire
  //  via frage()) la RETIRE : ce geste en pose une MARQUÉE, la relit dans la
  //  ventilation, puis la retire PAR CE BOUTON et relit l'ABSENCE — la clé
  //  ne reste plus pour toujours (le ⚙ devant le nom et la ligne « Zuletzt
  //  gesetzt » disparaissent, la colonne « Büro-Soll » de la ventilation
  //  revient à « — »).
  //
  //  ET UN RETOUR MANQUÉ N'EST PAS UN PASS. La doctrine du lot est que « le
  //  retour fait partie de la preuve » : un Soll/Monat ou une condition
  //  laissés derrière soi sont un réglage de paie changé, pas une
  //  courtoisie oubliée.
  // ----------------------------------------------------------
  "lohn-buero-konditionen": async (page, o, g) => {
    const lu = { mitarbeiter: maName(MA_BUERO), monat: BE_MONAT };
    const zu = await zumTab(page, o, "Büro");
    if (!zu.ok) return { statut: "BLOCKED", lu, grund: zu.grund };
    const m = await bueroMonatSetzen(page, BE_MONAT);
    if (!m.ok) return { statut: "BLOCKED", lu, grund: m.grund };
    await o.attendre(1500);

    const schirm = await bueroLesen(page);
    if (!schirm.kondiKarte) {
      lu.karten = schirm.kartenNamen;
      return { statut: "BLOCKED", lu,
        grund: `la carte des Büro-Konditionen n'est pas offerte à ce profil (cartes vues : ${JSON.stringify(schirm.kartenNamen)})` };
    }
    const wahl = await kondiFeldH(page, "ma", MA_BUERO);
    lu.wahl = wahl;
    if (!wahl.ok) return { statut: "BLOCKED", lu, grund: wahl.grund };
    await o.attendre(900);
    const vorher = await kondiLesen(page);
    lu.vorher = vorher;
    // La carte ne rend « Zuletzt gesetzt » que si `bkonfig[maId]` existe
    // (BueroTab.jsx:446-448) : c'est le signe qu'une condition est DÉJÀ là.
    lu.kondition_vorhanden = !!(vorher && vorher.zuletzt);
    if (!lu.kondition_vorhanden) {
      // 24.09.2026 (VT2609, BE|lohn|lohn-buero-konditionen) — LA PORTE
      // `konditionEntfernen` EXISTE : sur un homme SANS condition, on en
      // pose une MARQUÉE, on la relit dans la ventilation, puis on la
      // RETIRE par le bouton neuf « ✕ Kondition entfernen » (motif
      // obligatoire, frage()) et on relit l'absence — voir l'en-tête de ce
      // geste pour ce que chaque étape prouve.
      const SOLL_MARQUE = "163";
      const pose = await kondiFeldH(page, "sollMonat", SOLL_MARQUE);
      lu.pose = pose;
      if (!pose.ok) return { statut: "BLOCKED", lu, grund: pose.grund };
      await o.attendre(400);
      const clic = await kondiSpeichern(page);
      lu.klick_speichern = clic;
      if (!clic.ok) return { statut: "BLOCKED", lu, grund: clic.grund };
      const toasts = await toastsSammeln(page, { sekunden: 12, treffer: /Konditionen|geschlossen|Pflicht|wählen/i });
      lu.toasts = toasts.map((t) => t.t);
      const refus = toasts.find((t) => t.typ === "err");
      if (refus) return { statut: "BLOCKED", lu, grund: `la porte refuse la condition : « ${refus.t} »` };

      const nach = await aufFakt(async () => {
        const v = await ventilationZeile(page, maName(MA_BUERO));
        if (!v.tabelle || !v.zeile) return null;
        return zahlDe(v.zeile[v.zeile.length - 1]) === zahlDe(SOLL_MARQUE) ? v : null;
      }, 60, 1000);
      lu.ventilation_apres_pose = nach.wert || (await ventilationZeile(page, maName(MA_BUERO)));
      if (!nach.ok) {
        return { statut: "FAIL", lu,
          grund: `la colonne « Büro-Soll » de la ventilation ne redit pas le Soll/Monat posé (${SOLL_MARQUE}) 60 s après l'enregistrement (ligne lue : ${JSON.stringify((lu.ventilation_apres_pose || {}).zeile)})` };
      }
      lu.zuletzt_gesetzt_apres_pose = (await kondiLesen(page)).zuletzt;

      // LA PORTE DE RETOUR, PAR SON BOUTON : sans elle, la clé posée ici
      // resterait pour toujours — c'est exactement le défaut que ce geste
      // mesurait hier. Motif obligatoire, comme le « × » du Papierkorb.
      const ENTFERNEN_GRUND = `BE-LOHN KONDITION ENTFERNT ${LAUF}`;
      const klickEntfernen = await kondiEntfernenKlick(page);
      lu.klick_entfernen = klickEntfernen;
      if (!klickEntfernen.ok) {
        return { statut: "FAIL", lu,
          grund: `la condition marquée (Soll/Monat ${SOLL_MARQUE}) reste posée sur ${maName(MA_BUERO)} : le bouton « Kondition entfernen » ${klickEntfernen.grund}, à retirer à la main` };
      }
      const frageBox = await frageLesen(page);
      lu.frage_entfernen = frageBox;
      if (!frageBox) {
        return { statut: "FAIL", lu,
          grund: `le bouton « Kondition entfernen » n'ouvre aucune question : la condition marquée (Soll/Monat ${SOLL_MARQUE}) reste posée sur ${maName(MA_BUERO)}, à retirer à la main` };
      }
      const reponse = await frageMitGrund(page, ENTFERNEN_GRUND);
      lu.reponse_entfernen = reponse;
      if (!reponse.ok) {
        return { statut: "FAIL", lu,
          grund: `la question « Kondition entfernen » n'a pas pu être confirmée (${reponse.grund}) : la condition marquée (Soll/Monat ${SOLL_MARQUE}) reste posée sur ${maName(MA_BUERO)}, à retirer à la main` };
      }
      const toastsEntfernen = await toastsSammeln(page, { sekunden: 12, treffer: /entfernt|Berechtigung|Pflicht|geschlossen/i });
      lu.toasts_entfernen = toastsEntfernen.map((t) => t.t);
      const refusEntfernen = toastsEntfernen.find((t) => t.typ === "err");
      if (refusEntfernen) {
        return { statut: "FAIL", lu,
          grund: `la porte refuse le retrait : « ${refusEntfernen.t} » — la condition marquée (Soll/Monat ${SOLL_MARQUE}) reste posée sur ${maName(MA_BUERO)}, à retirer à la main` };
      }

      const apres = await aufFakt(async () => {
        const l = await kondiLesen(page);
        const v = await ventilationZeile(page, maName(MA_BUERO));
        return (l.ok && !l.zuletzt) ? { l, v } : null;
      }, 60, 1000);
      lu.zuletzt_apres_retrait = apres.wert ? apres.wert.l.zuletzt : (await kondiLesen(page)).zuletzt;
      lu.ventilation_apres_retrait = apres.wert ? apres.wert.v.zeile : (await ventilationZeile(page, maName(MA_BUERO))).zeile;
      if (!apres.ok) {
        return { statut: "FAIL", lu,
          grund: `après « Kondition entfernen », la carte des Konditionen redit encore « Zuletzt gesetzt » (${JSON.stringify(lu.zuletzt_apres_retrait)}) pour ${maName(MA_BUERO)} : la porte n'a pas vraiment vidé la clé, ou l'écran ne l'a pas relue` };
      }
      const sollColonne = (lu.ventilation_apres_retrait || [])[(lu.ventilation_apres_retrait || []).length - 1];
      if (sollColonne !== "—" && sollColonne !== undefined) {
        return { statut: "FAIL", lu,
          grund: `après « Kondition entfernen », la colonne « Büro-Soll » de la ventilation redit encore « ${sollColonne} » au lieu de « — » pour ${maName(MA_BUERO)} : le Soll marqué semble avoir survécu au retrait` };
      }
      return { statut: "PASS", lu };
    }
    const altSoll = String((vorher && vorher.sollMonat) || "");
    const neuSoll = zahlDe(altSoll) === 160 ? "168" : "160";
    lu.soll_alt = altSoll;
    lu.soll_neu = neuSoll;

    const pose = await kondiFeldH(page, "sollMonat", neuSoll);
    lu.pose = pose;
    if (!pose.ok) return { statut: "BLOCKED", lu, grund: pose.grund };
    await o.attendre(400);
    const clic = await kondiSpeichern(page);
    lu.klick_speichern = clic;
    if (!clic.ok) return { statut: "BLOCKED", lu, grund: clic.grund };
    const toasts = await toastsSammeln(page, { sekunden: 12, treffer: /Konditionen|geschlossen|Pflicht|wählen/i });
    lu.toasts = toasts.map((t) => t.t);
    const refus = toasts.find((t) => t.typ === "err");
    if (refus) return { statut: "BLOCKED", lu, grund: `la porte refuse la condition : « ${refus.t} »` };

    const nach = await aufFakt(async () => {
      const v = await ventilationZeile(page, maName(MA_BUERO));
      if (!v.tabelle || !v.zeile) return null;
      return zahlDe(v.zeile[v.zeile.length - 1]) === zahlDe(neuSoll) ? v : null;
    }, 60, 1000);
    lu.ventilation = nach.wert || (await ventilationZeile(page, maName(MA_BUERO)));
    if (!nach.ok) {
      return { statut: "FAIL", lu,
        grund: `la colonne « Büro-Soll » de la ventilation ne redit pas le Soll/Monat posé (${neuSoll}) 60 s après l'enregistrement (ligne lue : ${JSON.stringify((lu.ventilation || {}).zeile)})` };
    }
    lu.zuletzt_gesetzt = (await kondiLesen(page)).zuletzt;

    // Le monde repart comme il était : on rend la valeur d'avant, et on
    // relit ce retour — sans quoi ce geste laisserait un réglage derrière lui.
    const zurueck = await kondiFeldH(page, "sollMonat", altSoll);
    lu.retour = zurueck;
    if (zurueck.ok) {
      await o.attendre(400);
      const c2 = await kondiSpeichern(page);
      lu.klick_retour = c2;
      if (c2.ok) {
        const t2 = await toastsSammeln(page, { sekunden: 12, treffer: /Konditionen|geschlossen|Pflicht|wählen/i });
        lu.toasts_retour = t2.map((t) => t.t);
        const refus2 = t2.find((t) => t.typ === "err");
        if (refus2) lu.retour_refus = refus2.t;
        const r = await aufFakt(async () => {
          const v = await ventilationZeile(page, maName(MA_BUERO));
          if (!v.tabelle || !v.zeile) return null;
          const gelesen = zahlDe(v.zeile[v.zeile.length - 1]);
          const erwartet = zahlDe(altSoll);
          return gelesen === erwartet || (erwartet == null && gelesen == null) ? v : null;
        }, 60, 1000);
        lu.ventilation_retour = r.wert ? r.wert.zeile : (await ventilationZeile(page, maName(MA_BUERO))).zeile;
        lu.retour_gelesen = r.ok;
      }
    }
    if (!lu.retour_gelesen) {
      // « Le retour fait partie de la preuve. » Un Soll/Monat qui reste posé
      // n'est pas une courtoisie manquée : c'est un réglage de paie laissé
      // derrière soi sur un homme de la campagne, et il nourrit le Soll du
      // document Büro. Ce geste rendait PASS en le disant dans `grund` —
      // un vert qui annonçait lui-même que le monde n'avait pas été rendu.
      return { statut: "FAIL", lu,
        grund: `le Soll/Monat posé (${neuSoll}) se relit dans la ventilation, mais la valeur d'avant (« ${altSoll || "vide"} ») n'a PAS pu être rendue : le réglage Büro de ${maName(MA_BUERO)} reste changé et nourrit le Soll de son document Büro, à remettre à la main (Büro › Konditionen › Soll/Monat)${lu.retour_refus ? ` — la porte a refusé : « ${lu.retour_refus} »` : ""}` };
    }
    return { statut: "PASS", lu };
  },
};
