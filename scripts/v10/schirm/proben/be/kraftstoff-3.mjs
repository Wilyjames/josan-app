// ============================================================
//  BLOC BE · kraftstoff · lot 3 — 8 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S129  kraftstoff-bericht  Leitstand › Bericht › Σ Bericht — Baustellen vs Besonderheiten
//   S129  kraftstoff-abweichungen  Leitstand › Bericht › ⚖️ Kraftstoff — Abweichungen (Vorschlag ≠ gesendet)
//   S130  kraftstoff-auswertung-berechnen  Kraftstoff › Auswertung (Wochen-Tabelle) › berechnen
//   S130  kraftstoff-whatsapp-bericht  Kraftstoff › Auswertung › 📲 WhatsApp-Bericht (Woche / Monat) à la Chefin
//   S130  kraftstoff-parametres  Kraftstoff › Auswertung › Adressen & Budget (Parameter)
//   S131  kraftstoff-postfach-hochladen  Baustellen-Postfach › 📎 Tankbeleg hochladen (dépôt direct)
//   S131  kraftstoff-postfach-entfernen  Baustellen-Postfach › 🗑 Tankbeleg entfernen
//   S131  kraftstoff-fuhrpark-lecture  Fuhrpark (onze écrans, dont Kfz-Kosten) — Nur-Lesen
// ============================================================
//
//  CE QUI GUIDE CE LOT, ecrit une fois pour les huit gestes.
//
//  1. TROIS TERRITOIRES, ET ILS NE SE RESSEMBLENT PAS. Les cinq premieres
//     fonctions vivent sur la vue `fuel` (App.jsx : KraftstoffFuelView), qui
//     porte DEUX barres d onglets imbriquees et homonymes :
//       · la barre du DEHORS, fille directe de la vue, deux boutons
//         « ⛽ Leitstand (Anfragen & Belege) » et « 📊 Auswertung
//         (Wochen-Tabelle) » ;
//       · la barre du DEDANS, celle du Leitstand v2, dans `div.kf-lt`, cinq
//         boutons dont le premier commence AUSSI par « ⛽ ».
//     Une recette qui cherche « le premier .seg2.wide dont le texte commence
//     par ⛽ » tombe donc tantot sur l une, tantot sur l autre. Ici les deux
//     sont nommees par leur PLACE : `ausserhalb` = un `.seg2.wide` qui n a
//     pas d ancetre `.kf-lt`, `innerhalb` = un `.seg2.wide` qui en a un. Les
//     deux dernieres fonctions vivent ailleurs : `postfach` (le dossier du
//     chantier) et les onze ecrans du groupe FUHRPARK.
//
//  2. UN ONGLET CLIQUE N EST PAS UN ONGLET ATTEINT. Les libelles passent tous
//     par tt() et le poste peut rendre une autre langue (REZEPTE, lecon 6) :
//     on clique par l EMOJI ou par le RANG, et on ne conclut qu apres avoir vu
//     la MARQUE de l ecran vise. Les marques de ce lot, toutes muettes en
//     matiere de langue :
//       · Bericht (Leitstand)   → une `section.sec` dont `.sec-n` vaut « Σ »,
//                                 et ses lignes `tr.kf-ber-z`
//       · Abweichungen          → une `section.sec` dont `.sec-n` commence
//                                 par « ⚖ », ses cartes `.kf-item`
//       · Verlauf & Bericht v1  → une `section.sec` dont `.sec-n` vaut « ↔ »
//                                 (le tableau des semaines) et une autre dont
//                                 `.sec-n` vaut « M » (le rapport du mois)
//       · Adressen v1           → une `section.sec` dont `.sec-n` vaut « 📍 »
//       · Postfach              → la section `.sec-n` « ➕ » (le depot) et la
//                                 section `.sec-n` « ⛽ » (les Tankbelege)
//       · Fuhrpark en lecture   → `fieldset[disabled]` et son bandeau « 👁 »
//
//  3. ON MESURE L EFFET, JAMAIS LE CLIC. Deux gestes de ce lot passent par une
//     porte qui ne rend rien par elle-meme : le retrait d un Tankbeleg ouvre
//     la boite de la maison (`frage()`, `.modal-bg .modal.frage-box`) et il
//     faut y repondre AVANT de relire la liste ; le bouton « ＋ Kfz-Kosten »
//     du Fuhrpark, lui, est cense ne RIEN faire, et cela se prouve en cliquant
//     puis en constatant qu aucun formulaire ne s ouvre.
//
//  4. UN BOUTON INERTE PAR SON FIELDSET N EST PAS `disabled`. `<fieldset
//     disabled>` rend ses descendants inertes SANS poser l attribut sur eux :
//     `bouton.disabled` vaut donc `false` alors que le bouton ne repond plus.
//     La seule lecture juste est `bouton.matches(":disabled")`, que le
//     navigateur calcule sur l etat REEL. Ce lot ne lit jamais `.disabled`
//     seul sur l ecran du Fuhrpark, et il garde les deux mesures cote a cote
//     pour que la difference se voie.
//
//  5. LE RAPPORT WHATSAPP SORT DE L APP, ET C EST LA TOUTE LA MESURE.
//     `sendWA` appelle `window.open(waLink(chefTel, msg))` : rien n est envoye,
//     rien n est ecrit, aucune trace ne reste dans la maison (le Verlauf n est
//     pas dans les vues du profil kraftstoff). Le seul fait mesurable est
//     L ADRESSE OUVERTE et le message qu elle porte. On pose donc, AVANT le
//     clic, un enregistreur sur `window.open` qui garde ses arguments et rend
//     `null` au lieu d ouvrir : un onglet WhatsApp ouvert emmenerait la session
//     hors de la maison, et la recette suivante retrouverait un navigateur sur
//     wa.me. Ce n est pas une simulation du geste, c est sa LECTURE : le
//     message relu est celui que l application vient de composer, mot pour mot,
//     et c est lui que la Chefin aurait recu. L enregistreur est retire des que
//     la fonction a fini, et le fait qu il ait joue est ecrit dans `lu`
//     (`window_open_aufgezeichnet`).
//
//  6. CE QUE CE LOT ECRIT DANS LE MONDE, ET CE QU IL Y REMET.
//     · le calcul d une semaine (`state:fuelwk`) : il n est joue que sur une
//       semaine ENCORE NON CALCULEE, et il AJOUTE un enregistrement la ou il
//       n y en avait aucun. Si toutes les semaines du tableau sont deja
//       calculees, le geste rend BLOCKED : « ↻ neu » appelle `calcFuelWeek`,
//       qui remplace `state:fuelwk[wt]` sans garder l ancien, et une route
//       manquante y ecrit 0,0 km. Un releve de la campagne ne se recalcule
//       pas depuis une recette (ordre du 13.09) ;
//     · l adresse d un chantier et le budget mensuel (`app:stammdaten`) : ce
//       sont des objets TROUVES. Ils sont poses, relus APRES un rechargement
//       de page, puis REMIS a la valeur trouvee — par un `finally` qui joue
//       sur TOUS les chemins de sortie, y compris les BLOCKED et les FAIL, et
//       qui RELIT ce qu il vient de reposer. Ce que la remise ne parvient pas
//       a reposer est nomme dans `grund`, interdit le vert, et reste au
//       pupitre. La recette ne promet donc pas que la maison finit toujours
//       dans l etat trouve : elle promet de tout tenter, de le verifier, et de
//       le DIRE quand elle n y arrive pas ;
//     · un Tankbeleg direkt de 42,50 € marque au tampon du lancement : il est
//       cree par la fonction `hochladen` dans un dossier NOMME (jamais « le
//       premier de la liste ») et retire par la fonction `entfernen`, qui va
//       le rechercher dans les autres dossiers plutot que de l abandonner.
//       Aucune piece de la campagne n est touchee.
//
//  7. CE QUE CE LOT NE JOUE PAS, ET POURQUOI. La fiche de « 🗑 Tankbeleg
//     entfernen » decrit DEUX cas : le Beleg direkt (qui part au Papierkorb
//     avec sa piece) et le Beleg issu d une Anfrage du Mitarbeiter (dont seule
//     la Zuordnung est levee). Le second detacherait de son chantier une piece
//     de la campagne, donc de l argent que l oracle attend : il n est PAS joue
//     (ordre du 13.09, « ne pas effacer les donnees de test »). Le geste joue
//     le cas direkt, relit la boite pour VERIFIER qu elle nomme bien ce
//     cas-la, et `lu` dit en toutes lettres que l autre variante est laissee
//     au pupitre.
//
//  8. SEPTEMBRE EST PROBABLEMENT CLOS, ET AUCUN GESTE DE CE LOT NE LE TOUCHE.
//     Le calcul d une semaine EXIGE une semaine non calculee et renonce sinon ;
//     le budget et les adresses sont des parametres sans mois ; le Tankbeleg
//     direkt est pose sur la periode que le dossier ouvert propose lui-meme.
//     Si une porte oppose malgre tout la Monatssperre, le geste rend BLOCKED
//     en la nommant.
//
//  9. CE QUI COMPTE DANS LE VERDICT, ET CE QUI NE COMPTE PAS. Toute mesure
//     ecrite dans `lu` et nommee par la fiche pese sur le statut : la touche
//     Entree du Bericht, les QUATRE periodes du PeriodSwitch, le mot de la
//     boite avant un retrait, les TROIS sorties du rapport WhatsApp, le
//     bandeau « 👁 » et l inertie REELLE des controles du Fuhrpark. Une
//     lecture qui ne change jamais aucune couleur n est pas une preuve, c est
//     une decoration : elle n a rien a faire dans une recette.
// ============================================================
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  warten, schreibungenAbwarten, hatBetrag, zahl, baustelleName, DATENSATZ,
} from "../_vt2609-kampagne.mjs";
import { naviZu, evaluateGeduldig } from "../_a9-navi.mjs";

/** Le tampon de CE lancement : ce que le lot fabrique le porte, pour qu on le
 *  reconnaisse a l ecran et qu on ne le confonde jamais avec une piece de la
 *  campagne. */
const LAUF = new Date().toISOString().slice(5, 19).replace(/[-:T]/g, "");
const MARKE = `BE-KS3 ${LAUF}`;
/** Le montant du Tankbeleg temoin. Il n appartient a aucune Anfrage du monde. */
const TEMOIN_BETRAG = 42.5;

const ICI = dirname(fileURLToPath(import.meta.url));
/** `scripts/v10/tmp` — le dossier de travail des sondes (gitignore). */
const TMP = resolve(ICI, "..", "..", "..", "tmp");
const TEMOIN_NAME = "vt2609-be-ks3-tankbeleg.png";
/** Un PNG d un pixel : la piece jointe du Tankbeleg temoin. */
const PNG_1PX = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  "base64");
function temoinSchreiben() {
  mkdirSync(TMP, { recursive: true });
  const p = join(TMP, TEMOIN_NAME);
  writeFileSync(p, PNG_1PX);
  return p;
}

// ------------------------------------------------------------
//  LES OUTILS DE CE LOT. Tout ce qui lit vise une classe ou un emoji, jamais
//  un mot traduit.
// ------------------------------------------------------------

/** Une lecture de page qui survit a une navigation (REZEPTE, lecon du 11.09 :
 *  « Execution context was destroyed » n est pas un defaut de l app). */
const ev = (page, fn, ...args) => evaluateGeduldig(page, fn, ...args);

/** Attend qu une lecture devienne vraie ; rend la derniere valeur lue.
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

/** Les toasts visibles (App.jsx l.1892 : `.toasts > [data-testid=toast]`). */
const toastsLesen = (page) => ev(page, () => [...document.querySelectorAll('[data-testid="toast"]')]
  .map((t) => ({ text: (t.innerText || "").replace(/\s+/g, " ").trim(), typ: t.getAttribute("data-typ") || "" })));

/** Guette les toasts jusqu a `sekunden` et rend TOUS ceux vus, dedoublonnes.
 *  Un toast ne dure que quelques secondes : une lecture unique trop tard ne
 *  voit rien, et ce silence ne serait pas une preuve. */
async function toastsSammeln(page, sekunden = 8) {
  const fin = Date.now() + sekunden * 1000;
  const vus = new Map();
  for (;;) {
    let l = [];
    try { l = await toastsLesen(page); } catch { l = []; }
    for (const t of l) if (t.text) vus.set(t.typ + "|" + t.text, t);
    if (Date.now() > fin) break;
    await warten(350);
  }
  const alle = [...vus.values()];
  return { alle, fehler: alle.filter((t) => t.typ === "err"), warnungen: alle.filter((t) => t.typ === "warn") };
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
    details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 400),
    okLabel: n((ok || {}).innerText),
    okFrei: !!ok && !ok.disabled,
    hatEingabe: !!m.querySelector(".frage-voll"),
  };
});

const boxOffen = (page) => ev(page, () => !!document.querySelector(".modal-bg .modal.frage-box"));
/** La boite nait apres un `await` de React : on la guette, on ne la suppose pas. */
const boxAbwarten = (page, sekunden = 10) => bisWahr(() => boxOffen(page), (x) => x === true, sekunden, 300);
/** Confirme la boite. Rend false si le bouton reste ferme (champ Pflicht vide). */
const boxOk = (page) => ev(page, () => {
  const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-prim");
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
});

/** Le texte d une `section.sec` designee par le caractere de son `.sec-n`.
 *  `anfang` = true : le `.sec-n` COMMENCE par ce caractere (les emojis a
 *  selecteur de variante, comme « ⚖️ », ne se comparent pas a l identique). */
const sekLesen = (page, zeichen, anfang = false) => ev(page, ({ z, a }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")].find((x) => {
    const k = n((x.querySelector(".sec-n") || {}).innerText);
    return a ? k.startsWith(z) : k === z;
  });
  if (!s) return null;
  return {
    titel: n((s.querySelector(".sec-t") || {}).innerText),
    text: n(s.innerText).slice(0, 900),
  };
}, { z: zeichen, a: anfang });

/** La section existe-t-elle ? (la marque d un ecran atteint) */
const sekDa = async (page, zeichen, anfang = false) => !!(await sekLesen(page, zeichen, anfang));

// ------------------------------------------------------------
//  ATTEINDRE LES ECRANS.
// ------------------------------------------------------------

/** L ecran « Kraftstoff » (vue `fuel`). Le groupe a change de nom au fil des
 *  versions : on nomme PLANUNG, et `naviZu` retombe seul sur le menu entier. */
async function zumKraftstoff(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Kraftstoff", { vue: "fuel" });
  if (!nav.ok) return { ok: false, grund: `ecran « Kraftstoff » non atteint : ${nav.grund || "?"}`, nav };
  const barre = await bisWahr(
    () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const aussen = [...document.querySelectorAll(".seg2.wide")].filter((x) => !x.closest(".kf-lt"))[0];
      return {
        da: !!aussen,
        labels: aussen ? [...aussen.querySelectorAll("button")].map((b) => n(b.innerText)) : [],
        aktiv: aussen ? n(((aussen.querySelector("button.on")) || {}).innerText) : "",
        kfLt: !!document.querySelector(".kf-lt"),
      };
    }),
    (x) => x.da && x.labels.length >= 2, 30);
  if (!barre.ok) {
    return { ok: false, lu: barre.wert,
      grund: "la barre d onglets de la vue Kraftstoff (un .seg2.wide hors de .kf-lt, deux boutons) ne s est pas rendue"
        + " — le profil n a peut-etre pas le Leitstand (App.jsx : kann = master/chefin/kraftstoff)" };
  }
  return { ok: true, leiste: barre.wert };
}

/** Un onglet de la barre du DEHORS, par l emoji qui ouvre son libelle. */
async function ausserOnglet(page, emoji) {
  return ev(page, (e) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const aussen = [...document.querySelectorAll(".seg2.wide")].filter((x) => !x.closest(".kf-lt"))[0];
    if (!aussen) return { ok: false, grund: "aucune barre .seg2.wide hors de .kf-lt" };
    const b = [...aussen.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(e));
    if (!b) return { ok: false, grund: `aucun onglet ne commence par « ${e} »`, labels: [...aussen.querySelectorAll("button")].map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, emoji);
}

/** Un onglet de la barre du DEDANS (le Leitstand v2), par son emoji. */
async function innenOnglet(page, emoji) {
  return ev(page, (e) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const innen = [...document.querySelectorAll(".kf-lt .seg2.wide")][0];
    if (!innen) return { ok: false, grund: "aucune barre .seg2.wide dans .kf-lt (le Leitstand n est pas monte)" };
    const b = [...innen.querySelectorAll("button")].find((x) => n(x.innerText).startsWith(e));
    if (!b) return { ok: false, grund: `aucun onglet du Leitstand ne commence par « ${e} »`, labels: [...innen.querySelectorAll("button")].map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, emoji);
}

/** L onglet « Σ Bericht » du Leitstand, MARQUE comprise. */
async function zumBericht(page, o) {
  const kf = await zumKraftstoff(page, o);
  if (!kf.ok) return kf;
  const aussen = await ausserOnglet(page, "⛽");
  if (!aussen.ok) return { ok: false, grund: `onglet « Leitstand » : ${aussen.grund}`, lu: aussen };
  await warten(900);
  const innen = await innenOnglet(page, "Σ");
  if (!innen.ok) return { ok: false, grund: `onglet « Σ Bericht » : ${innen.grund}`, lu: innen };
  const marke = await bisWahr(() => sekDa(page, "Σ"), (x) => x === true, 25);
  if (!marke.ok) return { ok: false, grund: "l onglet « Σ » a ete clique mais aucune section.sec dont .sec-n vaut « Σ » ne parait" };
  return { ok: true, aussen: aussen.label, innen: innen.label };
}

/** Un onglet de la barre v1 (`.plan-toolbar .seg2` : Woche / Verlauf & Bericht
 *  / 📍 Adressen), par son RANG. Le libelle est traduit, le rang ne l est pas. */
async function v1Onglet(page, rang) {
  return ev(page, (r) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    // La barre v1 est celle dont un bouton porte l epingle : aucune autre
    // `.plan-toolbar` de l ecran ne la porte, et l emoji ne se traduit pas.
    const leiste = [...document.querySelectorAll(".plan-toolbar .seg2")]
      .find((x) => [...x.querySelectorAll("button")].some((b) => n(b.innerText).includes("📍")));
    if (!leiste) return { ok: false, grund: "aucune barre .plan-toolbar .seg2 ne porte l onglet « 📍 » de l Auswertung v1" };
    const b = [...leiste.querySelectorAll("button")][r];
    if (!b) return { ok: false, grund: `aucun onglet au rang ${r}`, labels: [...leiste.querySelectorAll("button")].map((x) => n(x.innerText)) };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText), anzahl: leiste.querySelectorAll("button").length };
  }, rang);
}

/** L Auswertung v1, sur l onglet `rang` (0 Woche, 1 Verlauf & Bericht,
 *  2 📍 Adressen), avec la MARQUE de l ecran vise. */
async function zurAuswertung(page, o, rang, marke, markeAnfang = false) {
  const kf = await zumKraftstoff(page, o);
  if (!kf.ok) return kf;
  const aussen = await ausserOnglet(page, "📊");
  if (!aussen.ok) return { ok: false, grund: `onglet « Auswertung (Wochen-Tabelle) » : ${aussen.grund}`, lu: aussen };
  const barre = await bisWahr(
    () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const l = [...document.querySelectorAll(".plan-toolbar .seg2")]
        .find((x) => [...x.querySelectorAll("button")].some((b) => n(b.innerText).includes("📍")));
      return { da: !!l, labels: l ? [...l.querySelectorAll("button")].map((b) => n(b.innerText)) : [] };
    }),
    (x) => x.da, 25);
  if (!barre.ok) return { ok: false, grund: "la barre d onglets de l Auswertung v1 (Woche / Verlauf & Bericht / 📍 Adressen) ne parait pas", lu: barre.wert };
  const clique = await v1Onglet(page, rang);
  if (!clique.ok) return { ok: false, grund: clique.grund, lu: clique };
  const da = await bisWahr(() => sekDa(page, marke, markeAnfang), (x) => x === true, 25);
  if (!da.ok) {
    return { ok: false, lu: { ...clique, barre: barre.wert },
      grund: `l onglet « ${clique.label} » a ete clique mais la marque « ${marke} » (section.sec > .sec-n) de son ecran ne parait pas` };
  }
  return { ok: true, onglet: clique.label, barre: barre.wert };
}

/** L ecran « Baustellen-Postfach » (vue `postfach`). */
async function zumPostfach(page, o) {
  const nav = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach", { vue: "postfach" });
  if (!nav.ok) return { ok: false, grund: `ecran « Baustellen-Postfach » non atteint : ${nav.grund || "?"}`, nav };
  const da = await bisWahr(
    () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sel = [...document.querySelectorAll(".plan-toolbar select.inp")][0];
      return {
        waehler: !!sel,
        anzahl: sel ? sel.options.length : 0,
        gewaehlt: sel ? n((sel.options[sel.selectedIndex] || {}).text) : "",
        leer: /Keine Baustelle vorhanden/i.test(n(document.body.innerText)),
      };
    }),
    (x) => x.waehler || x.leer, 30);
  if (!da.ok || !da.wert || !da.wert.waehler) {
    return { ok: false, lu: da.wert, grund: "le selecteur de Baustelle du Postfach (.plan-toolbar select) ne parait pas" };
  }
  return { ok: true, waehler: da.wert };
}

/** Choisit dans le Postfach le dossier dont le libelle contient `teil`.
 *
 *  AUCUN REPLI SUR « LE PREMIER DE LA LISTE ». Cette fonction posait autrefois
 *  `opts.find(...) || opts[0]` et rendait `ok:true` : quand le libelle cherche
 *  ne se lisait pas (nom tronque, liste pas encore chargee), le Tankbeleg
 *  temoin partait dans le dossier d UN AUTRE chantier de la campagne, et le
 *  rapport annoncait le chantier demande. Un dossier qu on ne nomme pas ne se
 *  choisit pas : on rend `ok:false` et l appelante BLOQUE. */
async function baustelleWaehlen(page, teil) {
  return ev(page, (t) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sel = [...document.querySelectorAll(".plan-toolbar select.inp")][0];
    if (!sel) return { ok: false, grund: "aucun selecteur de Baustelle" };
    const opts = [...sel.options];
    if (!opts.length) return { ok: false, grund: "le selecteur de Baustelle est vide" };
    const o = opts.find((x) => n(x.text).includes(t));
    if (!o) {
      return { ok: false,
        grund: `aucun dossier du selecteur ne porte « ${t} » (${opts.length} option(s)) — on ne depose rien dans un dossier choisi par defaut`,
        optionen: opts.slice(0, 8).map((x) => n(x.text)), anzahl: opts.length };
    }
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(sel, o.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gewaehlt: n(o.text), key: o.value, getroffen: true, anzahl: opts.length };
  }, teil);
}

/** Les libelles du selecteur de Baustelle, dans l ordre. */
const baustellenListe = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sel = [...document.querySelectorAll(".plan-toolbar select.inp")][0];
  if (!sel) return null;
  return [...sel.options].map((o) => ({ text: n(o.text), key: o.value }));
});

/** Choisit le dossier a la position `i` du selecteur (pour le balayage). */
const baustelleNachRang = (page, i) => ev(page, (k) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sel = [...document.querySelectorAll(".plan-toolbar select.inp")][0];
  const o = sel ? sel.options[k] : null;
  if (!o) return { ok: false, grund: `aucune option au rang ${k}` };
  const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
  setter.call(sel, o.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: n(o.text) };
}, i);

// ------------------------------------------------------------
//  LE BLOC-NOTES DE `window.open` (voir le point 5 de l en-tete).
// ------------------------------------------------------------

const wodkaSetzen = (page) => ev(page, () => {
  const W = window;
  if (!W.__beKs3Wa) {
    W.__beKs3Wa = { rufe: [], echt: W.open };
    W.open = function (url, ziel) {
      try { W.__beKs3Wa.rufe.push({ url: String(url || ""), ziel: String(ziel || "") }); } catch { /* jamais gener le geste */ }
      // On N OUVRE PAS : un onglet wa.me emmenerait la session hors de la
      // maison, et la fonction suivante ne retrouverait pas son ecran.
      return null;
    };
  }
  W.__beKs3Wa.rufe.length = 0;
  return true;
});

const wodkaLesen = (page) => ev(page, () => (window.__beKs3Wa ? window.__beKs3Wa.rufe.slice(0, 6) : null));

const wodkaLoesen = (page) => ev(page, () => {
  const W = window;
  if (W.__beKs3Wa && W.__beKs3Wa.echt) { W.open = W.__beKs3Wa.echt; delete W.__beKs3Wa; return true; }
  return false;
});

/** Le message d un lien wa.me, decode. */
function waTextVon(url) {
  const s = String(url || "");
  const i = s.indexOf("text=");
  if (i < 0) return "";
  try { return decodeURIComponent(s.slice(i + 5).replace(/\+/g, " ")); } catch { return s.slice(i + 5); }
}

// ------------------------------------------------------------
//  LIRE LES DEUX SECTIONS DU BERICHT.
// ------------------------------------------------------------

/** Le tableau du Bericht : le PeriodSwitch, les trois KPI, les lignes et leur
 *  detail ouvert. Tout se lit par classes (LeitstandBericht.jsx). */
const berichtLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
  if (!sek) return null;
  const perioden = [...sek.querySelectorAll('.seg2[role="tablist"] button')]
    .map((b) => ({ label: n(b.innerText), aktiv: b.classList.contains("on"), gewaehlt: b.getAttribute("aria-selected") === "true" }));
  const kpis = [...sek.querySelectorAll(".kpi")].map((k) => ({
    wert: n((k.querySelector(".kv") || {}).innerText),
    label: n(k.innerText).replace(n((k.querySelector(".kv") || {}).innerText), "").trim().slice(0, 120),
  }));
  const zeilen = [...sek.querySelectorAll("tr.kf-ber-z")].map((tr, i) => {
    const td = [...tr.querySelectorAll("td")].map((x) => n(x.innerText));
    return { i, label: td[0] || "", zellen: td.slice(1), offen: tr.classList.contains("on"), gespannt: tr.getAttribute("aria-expanded") };
  });
  const summe = sek.querySelector("tr.totrow2");
  const det = sek.querySelector(".kf-ber-detail");
  return {
    perioden, kpis, zeilen,
    anzahlZeilen: zeilen.length,
    summe: summe ? [...summe.querySelectorAll("td")].map((x) => n(x.innerText)) : null,
    leerHinweis: /Keine Kraftstoff-Anfragen/i.test(n(sek.innerText)),
    detail: det ? {
      lbl: n((det.querySelector(".lbl") || {}).innerText),
      fahrten: [...det.querySelectorAll(".kf-fahrt")].slice(0, 4).map((f) => ({
        wer: n((f.querySelector(".kf-item-t") || {}).innerText),
        art: n((f.querySelector(".kf-item-g") || {}).innerText),
        betraege: n((f.querySelector(".kf-item-d") || {}).innerText),
        punkte: [...f.querySelectorAll(".kf-route .kf-pt")].map((p) => n(p.innerText)).slice(0, 8),
      })),
      anzahlFahrten: det.querySelectorAll(".kf-fahrt").length,
      keineFahrten: /Keine Fahrten in diesem Zeitraum/i.test(n(det.innerText)),
    } : null,
  };
});

/** La section des Abweichungen (KraftstoffAbweichungen.jsx), en lecture pure. */
const abweichungenLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText).startsWith("⚖"));
  if (!sek) return null;
  const kopf = n((sek.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)\s*$/.exec(kopf);
  const bet = [...sek.querySelectorAll(".sec-b > .kf-lt-betraege .kf-lt-b")].map((b) => ({
    k: n((b.querySelector(".kf-k") || {}).innerText), v: n((b.querySelector("b") || {}).innerText),
  }));
  const posten = [...sek.querySelectorAll(".kf-liste .kf-item")].map((it) => {
    const drei = [...it.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((b) => ({
      k: n((b.querySelector(".kf-k") || {}).innerText), v: n((b.querySelector("b") || {}).innerText),
    }));
    const ohne = it.querySelector(".kf-abl");
    const notiz = [...it.querySelectorAll(".hint")].map((h) => n(h.innerText)).find((t) => t.startsWith("📝")) || "";
    return {
      wer: n((it.querySelector(".kf-item-t") || {}).innerText),
      baustelle: n((it.querySelector(".kf-chip.grau") || {}).innerText),
      datum: n((it.querySelector(".kf-item-d") || {}).innerText),
      klasse: it.className,
      vorschlag: (drei[0] || {}).v || "", gesendet: (drei[1] || {}).v || "", differenz: (drei[2] || {}).v || "",
      notiz, ohneBegruendung: !!ohne, ohneText: ohne ? n(ohne.innerText) : "",
    };
  });
  return {
    kopf, kopfZahl: m ? Number(m[1]) : null,
    laedt: !!sek.querySelector(".kf-laden"),
    summen: bet,
    posten,
    anzahl: posten.length,
    keineAbweichung: !!sek.querySelector(".okrow"),
    hinweis: n((sek.querySelector(".sec-b > .hint") || {}).innerText).slice(0, 220),
  };
});

// ------------------------------------------------------------
//  LIRE L AUSWERTUNG v1.
// ------------------------------------------------------------

/** Le tableau « VERBRAUCHS-VERLAUF — WOCHE FÜR WOCHE » (section « ↔ »).
 *  Sept cellules par ligne : semaine, n, km, litres, cout, [berechnen],
 *  [📲 Bericht] (App.jsx, KraftstoffView). */
const wochenLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "↔");
  if (!sek) return null;
  const t = sek.querySelector("table.tbl");
  if (!t) return { da: false, zeilen: [] };
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr, i) => {
    const td = [...tr.querySelectorAll("td")];
    const knoepfe = [...tr.querySelectorAll("button.linkbtn")].map((b) => ({ text: n(b.innerText), zu: !!b.disabled }));
    return {
      i,
      woche: n((td[0] || {}).innerText),
      einsaetze: n((td[1] || {}).innerText),
      km: n((td[2] || {}).innerText),
      liter: n((td[3] || {}).innerText),
      kosten: n((td[4] || {}).innerText),
      berechnet: n((td[2] || {}).innerText) !== "–",
      knopfRechnen: knoepfe[0] || null,
      knopfBericht: knoepfe[1] || null,
    };
  });
  return { da: true, anzahl: zeilen.length, zeilen, kopf: n((sek.querySelector(".sec-sub") || {}).innerText).slice(0, 220) };
});

/** Clique le bouton `rang` (0 = berechnen, 1 = 📲 Bericht) de la ligne `i`. */
const wochenKnopf = (page, i, rang) => ev(page, ({ k, r }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "↔");
  const t = sek && sek.querySelector("table.tbl");
  const tr = t ? [...t.querySelectorAll("tbody tr")][k] : null;
  if (!tr) return { ok: false, grund: `aucune ligne au rang ${k} du tableau des semaines` };
  const b = [...tr.querySelectorAll("button.linkbtn")][r];
  if (!b) return { ok: false, grund: `la ligne ${k} ne porte pas de bouton au rang ${r}` };
  if (b.disabled || b.matches(":disabled")) return { ok: false, grund: `le bouton « ${n(b.innerText)} » de la ligne ${k} est inerte` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r1 = b.getBoundingClientRect();
  b.click();
  return { ok: true, label: n(b.innerText), sichtbar: r1.width > 0 && r1.height > 0 && r1.top < (window.innerHeight + r1.height) };
}, { k: i, r: rang });

// ------------------------------------------------------------
//  LES DEUX PARAMETRES (adresse de chantier, budget mensuel), ET LEUR
//  REMISE EN PLACE. Elles vivent ici, hors du geste, parce que la remise doit
//  pouvoir jouer depuis un `finally` — y compris sur les chemins de sortie que
//  le geste ne prevoit pas.
// ------------------------------------------------------------

/** Le tableau « 📍 BAUSTELLEN-ADRESSEN » (App.jsx, KraftstoffView). */
const adressenLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📍");
  if (!sek) return null;
  const t = sek.querySelector("table.tbl");
  if (!t) return { da: false, leer: /Noch keine Baustellen/i.test(n(sek.innerText)), zeilen: [] };
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr, i) => {
    const td = [...tr.querySelectorAll("td")];
    const inp = tr.querySelector("input.inp.cell");
    const chip = tr.querySelector(".wchip");
    const knopf = [...tr.querySelectorAll("button.linkbtn")][0];
    return {
      i,
      baustelle: n((td[0] || {}).innerText),
      adresse: inp ? inp.value : null,
      platzhalter: inp ? inp.placeholder : null,
      pruefung: chip ? { text: n(chip.innerText), klasse: chip.className } : null,
      pruefKnopf: knopf ? n(knopf.innerText) : null,
      einsaetze: n((td[3] || {}).innerText),
    };
  });
  return { da: true, anzahl: zeilen.length, zeilen, pille: n((document.querySelector(".plan-toolbar .conf-pill") || {}).innerText) };
});

/** Pose une adresse sur la ligne `i`, puis SORT du champ par une vraie
 *  tabulation : l ecriture se declenche sur le `onBlur`, jamais sur la frappe
 *  (App.jsx : `onBlur={e=>{if(clean(...)!==clean(...))setAdr(...)}}` — reposer
 *  la valeur trouvee n ecrit donc rien du tout). */
async function adresseSchreiben(page, i, wert) {
  const r = await ev(page, ({ k, w }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📍");
    const t = sek && sek.querySelector("table.tbl");
    const tr = t ? [...t.querySelectorAll("tbody tr")][k] : null;
    const inp = tr && tr.querySelector("input.inp.cell");
    if (!inp) return { ok: false, grund: `la ligne ${k} ne porte pas de champ d adresse` };
    if (inp.matches(":disabled")) return { ok: false, grund: "le champ d adresse est inerte (droit canParam refuse)" };
    inp.scrollIntoView({ block: "center", behavior: "instant" });
    inp.focus();
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    setter.call(inp, String(w));
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, imFeld: inp.value };
  }, { k: i, w: wert });
  if (!r.ok) return r;
  await page.keyboard.press("Tab");
  await warten(900);
  return r;
}

/** Le champ « Monats-Budget € » de la section « M » et ses KPI. */
const budgetLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
  if (!sek) return null;
  const inp = [...sek.querySelectorAll("input")].find((x) => x.type === "number");
  const kpis = [...sek.querySelectorAll(".kpi")].map((k) => ({
    wert: n((k.querySelector(".kv") || {}).innerText), label: n((k.querySelector(".kl") || {}).innerText),
  }));
  return {
    feld: !!inp, wert: inp ? inp.value : null, platzhalter: inp ? inp.placeholder : null,
    inert: inp ? inp.matches(":disabled") : null,
    marke: n((inp && inp.closest("label") || {}).innerText).slice(0, 40),
    kpis,
  };
});

/** Pose le budget mensuel (`onChange` : l ecriture part a la frappe). */
const budgetSchreiben = (page, wert) => ev(page, (w) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
  const inp = sek ? [...sek.querySelectorAll("input")].find((x) => x.type === "number") : null;
  if (!inp) return { ok: false, grund: "champ du budget introuvable" };
  inp.scrollIntoView({ block: "center", behavior: "instant" });
  inp.focus();
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(inp, String(w));
  inp.dispatchEvent(new Event("input", { bubbles: true }));
  inp.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, imFeld: inp.value };
}, wert);

/** REMET CE QUI A ETE TROUVE, sur TOUS les chemins de sortie.
 *
 *  `stand` ne porte que ce qui a REELLEMENT ete ecrit : tant qu une ecriture
 *  n a pas eu lieu, il n y a rien a remettre. Chaque remise refait sa propre
 *  navigation (le geste a pu sortir de n importe quel ecran, y compris apres
 *  un rechargement de page), et le tout est RELU APRES UN NOUVEAU
 *  RECHARGEMENT : `ok:true` veut dire « la valeur d origine est revenue de la
 *  maison », jamais « la recette a repose ce qu elle venait d ecrire ». Ce que
 *  la remise ne parvient pas a reposer est nomme, et interdit le PASS. */
async function parameterZurueck(page, o, stand) {
  const z = { adresse: null, budget: null };
  if (!stand.adresse && !stand.budget) return z;

  // ① reposer l adresse
  if (stand.adresse) {
    const s = stand.adresse;
    try {
      const wo = await zurAuswertung(page, o, 2, "📍");
      if (!wo.ok) {
        z.adresse = { ok: false, wieder: s.alt, baustelle: s.baustelle, grund: `l onglet « 📍 Adressen » n est pas retrouve : ${wo.grund}` };
      } else {
        const jetzt = await bisWahr(() => adressenLesen(page), (x) => !!x && x.da, 25);
        const zeile = jetzt.wert ? (jetzt.wert.zeilen.find((x) => x.baustelle === s.baustelle) || null) : null;
        if (!zeile) {
          z.adresse = { ok: false, wieder: s.alt, baustelle: s.baustelle, grund: `la ligne « ${s.baustelle} » n est plus dans le tableau des adresses` };
        } else {
          const r = await adresseSchreiben(page, zeile.i, s.alt);
          z.adresse = { ok: false, gesetzt: r, wieder: s.alt, baustelle: s.baustelle };
        }
      }
    } catch (e) {
      z.adresse = { ok: false, wieder: s.alt, baustelle: s.baustelle, grund: String((e && e.message) || e) };
    }
  }
  // ② reposer le budget
  if (stand.budget) {
    const s = stand.budget;
    try {
      const wo = await zurAuswertung(page, o, 1, "M");
      if (!wo.ok) {
        z.budget = { ok: false, wieder: s.alt, grund: `l onglet « Verlauf & Bericht » n est pas retrouve : ${wo.grund}` };
      } else {
        const r = await budgetSchreiben(page, s.alt);
        await warten(900);
        z.budget = { ok: false, gesetzt: r, wieder: s.alt };
      }
    } catch (e) {
      z.budget = { ok: false, wieder: s.alt, grund: String((e && e.message) || e) };
    }
  }
  // ③ LA PREUVE DE LA REMISE PASSE PAR LE MEME RECHARGEMENT QUE LA PREUVE DE
  //    L ECRITURE. Le champ d adresse est monte en `defaultValue` : relire
  //    `input.value` juste apres l avoir ecrit ne prouverait que ce que la
  //    recette vient d y poser. Une valeur remise ne vaut que si elle revient.
  try {
    await page.reload({ waitUntil: "networkidle2" });
    await warten(2500);
    if (z.budget) {
      const wo = await zurAuswertung(page, o, 1, "M");
      const jetzt = wo.ok ? (await bisWahr(() => budgetLesen(page), (x) => !!x && x.feld, 25)).wert : null;
      const gelesen = jetzt ? String(jetzt.wert == null ? "" : jetzt.wert) : null;
      z.budget.gelesen = gelesen;
      z.budget.ok = gelesen != null && gelesen === String(stand.budget.alt);
      if (!wo.ok) z.budget.grund = `apres remise, l onglet « Verlauf & Bericht » n est pas retrouve : ${wo.grund}`;
    }
    if (z.adresse) {
      const wo = await zurAuswertung(page, o, 2, "📍");
      const jetzt = wo.ok ? (await bisWahr(() => adressenLesen(page), (x) => !!x && x.da, 25)).wert : null;
      const zeile = jetzt ? (jetzt.zeilen.find((x) => x.baustelle === stand.adresse.baustelle) || null) : null;
      const gelesen = zeile ? String(zeile.adresse == null ? "" : zeile.adresse) : null;
      z.adresse.gelesen = gelesen;
      z.adresse.ok = gelesen != null && gelesen.trim() === String(stand.adresse.alt).trim();
      if (!wo.ok) z.adresse.grund = `apres remise, l onglet « 📍 Adressen » n est pas retrouve : ${wo.grund}`;
    }
    z.geprueft = "apres rechargement de la page";
  } catch (e) {
    z.geprueft = null;
    z.fehler = String((e && e.message) || e);
  }
  return z;
}

/** Ce que la remise laisse derriere elle, en une phrase pour le pupitre. */
function zurueckOffen(stand, zurueck) {
  const offen = [];
  if (stand.adresse && !(zurueck.adresse && zurueck.adresse.ok)) {
    offen.push(`adresse de « ${stand.adresse.baustelle} » a remettre a « ${stand.adresse.alt} »`
      + (zurueck.adresse && zurueck.adresse.grund ? ` (${zurueck.adresse.grund})` : "")
      + (zurueck.adresse && zurueck.adresse.gelesen != null ? ` — lu a l ecran : « ${zurueck.adresse.gelesen} »` : ""));
  }
  if (stand.budget && !(zurueck.budget && zurueck.budget.ok)) {
    offen.push(`Monats-Budget a remettre a « ${stand.budget.alt} »`
      + (zurueck.budget && zurueck.budget.grund ? ` (${zurueck.budget.grund})` : "")
      + (zurueck.budget && zurueck.budget.gelesen != null ? ` — lu a l ecran : « ${zurueck.budget.gelesen} »` : ""));
  }
  return offen;
}

// ------------------------------------------------------------
//  LIRE LE DOSSIER DU CHANTIER (Postfach).
// ------------------------------------------------------------

/** Le panneau « ➕ DOKUMENT HINZUFÜGEN » : ses modes, sa cible, ses champs. */
const depotLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
  if (!sek) return null;
  const chip = [...sek.querySelectorAll(".wchip")].find((c) => n(c.innerText).startsWith("🎯"));
  const knopf = [...sek.querySelectorAll("button.btn-dark")][0];
  return {
    titel: n((sek.querySelector(".sec-t") || {}).innerText),
    modi: [...sek.querySelectorAll(".seg button")].map((b) => ({ label: n(b.innerText), aktiv: b.classList.contains("on") })),
    ziel: chip ? { text: n(chip.innerText), titel: n(chip.getAttribute("title")), klasse: chip.className } : null,
    zeitraum: [...sek.querySelectorAll("input")].filter((x) => x.type !== "file")
      .map((x) => ({ marke: n((x.closest("label") || {}).innerText).slice(0, 40), wert: x.value, art: x.type, klasse: x.className })),
    knopf: knopf ? { text: n(knopf.innerText), zu: knopf.matches(":disabled") } : null,
    dateiEingabe: !!sek.querySelector('input[type="file"]'),
  };
});

/** La section « ⛽ KRAFTSTOFF & TANKBELEGE » du dossier. */
const tankbelegeLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "⛽");
  if (!sek) return null;
  const kpis = [...sek.querySelectorAll(".kpi")].map((k) => ({
    wert: n((k.querySelector(".kv") || {}).innerText), label: n((k.querySelector(".kl") || {}).innerText),
  }));
  const zeilen = [...sek.querySelectorAll(".sec-b > .drow")].map((d, i) => ({
    i,
    wer: n((d.querySelector(".b.w150") || {}).innerText),
    betrag: n((d.querySelector(".mono") || {}).innerText),
    note: n((d.querySelector(".grow.fns") || {}).innerText),
    text: n(d.innerText),
    hatPapierkorb: [...d.querySelectorAll("button.linkbtn")].some((b) => n(b.innerText).includes("🗑")),
  }));
  return {
    chip: n((sek.querySelector(".sec-h .wchip") || {}).innerText),
    kpis, zeilen, anzahl: zeilen.length,
    keine: /Keine Tankbelege/i.test(n(sek.innerText)),
  };
});

/** Le 🗑 de la ligne `i` de la section des Tankbelege. */
const tankbelegLoeschenKlick = (page, i) => ev(page, (k) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "⛽");
  const d = sek ? [...sek.querySelectorAll(".sec-b > .drow")][k] : null;
  if (!d) return { ok: false, grund: `aucune ligne de Tankbeleg au rang ${k}` };
  const b = [...d.querySelectorAll("button.linkbtn")].find((x) => n(x.innerText).includes("🗑"));
  if (!b) return { ok: false, grund: "la ligne ne porte pas de bouton 🗑 (DARF_TANK ou le droit dateien manque)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, grund: "le bouton 🗑 n a aucune surface a l ecran" };
  b.click();
  return { ok: true, titel: n(b.getAttribute("title")) };
}, i);

// ------------------------------------------------------------
//  LIRE UN ECRAN DU FUHRPARK EN NUR-LESEN.
// ------------------------------------------------------------

/** Ce que le Fuhrpark rend a un profil qui ne peut rien y ecrire. Le point 4
 *  de l en-tete dit pourquoi `:disabled` et `.disabled` sont lus tous les deux. */
const fuhrparkLesen = (page) => ev(page, () => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const c = document.querySelector(".content") || document.querySelector(".main") || document.body;
  const band = [...c.querySelectorAll(".hint")].find((h) => n(h.innerText).startsWith("👁"));
  const fs = c.querySelector("fieldset[disabled]");
  const steuer = [...c.querySelectorAll("button, input, select, textarea")];
  //  LE PERIMETRE QUI SE JUGE : l enveloppe que FuhrparkBereich rend lui-meme
  //  (le div qui porte le bandeau « 👁 » ET le `<fieldset disabled>`), jamais
  //  la page entiere — la barre de la maison vit hors du module et ses boutons
  //  ont le droit de repondre. DANS cette enveloppe, en revanche, un controle
  //  qui repond encore a echappe au fieldset : section remontee hors de
  //  l enveloppe, commande montee ailleurs. C est exactement le trou que le
  //  commentaire de FuhrparkBereich pretend fermer (« aucun bouton d ecriture
  //  ne peut etre oublie »), et il ne se voit que la.
  const huelle = fs ? fs.parentElement : null;
  const imBereich = huelle ? [...huelle.querySelectorAll("button, input, select, textarea")] : [];
  const wach = imBereich.filter((x) => !x.matches(":disabled"));
  return {
    bandeau: band ? n(band.innerText).slice(0, 200) : null,
    fieldset: !!fs,
    steuerung: steuer.length,
    inert: steuer.filter((x) => x.matches(":disabled")).length,
    attributDisabled: steuer.filter((x) => x.disabled === true).length,
    bereichSteuerung: imBereich.length,
    bereichInert: imBereich.filter((x) => x.matches(":disabled")).length,
    bereichWach: wach.slice(0, 8).map((x) => ({
      art: x.tagName.toLowerCase(), text: n(x.innerText || x.value || x.placeholder || "").slice(0, 60),
      klasse: String(x.className || "").slice(0, 60), imFieldset: !!(fs && fs.contains(x)),
    })),
    sektionen: [...c.querySelectorAll("section.sec .sec-t")].map((x) => n(x.innerText)).slice(0, 6),
    tabellen: c.querySelectorAll("table").length,
    zeilen: c.querySelectorAll("table tbody tr").length,
    text: n(c.innerText).slice(0, 260),
  };
});

/** LE GESTE DES PARAMETRES, JOUE. Tout ce qu il ECRIT est inscrit dans `stand`
 *  a l instant meme ou l ecriture part, pour que la remise en place du
 *  `finally` sache quoi reposer, quelle que soit la sortie. */
async function parameterSpielen(page, o, stand) {
  // ---- ① l onglet des adresses
  const woA = await zurAuswertung(page, o, 2, "📍");
  if (!woA.ok) return { statut: "BLOCKED", lu: woA.lu || woA.nav || null, grund: woA.grund };

  const adrVor = await bisWahr(() => adressenLesen(page), (x) => !!x, 25);
  if (!adrVor.wert) return { statut: "BLOCKED", lu: null, grund: "la section « 📍 » (BAUSTELLEN-ADRESSEN) ne se rend pas" };
  if (!adrVor.wert.da || !adrVor.wert.anzahl) {
    return { statut: "BLOCKED", lu: adrVor.wert,
      grund: "le tableau des adresses de chantier est vide (« Noch keine Baustellen ») : aucun champ d adresse a poser" };
  }

  // La cible : une Baustelle du monde, la premiere qu on retrouve a l ecran.
  const welt = (DATENSATZ.baustellen || []);
  let ziel = null, weltAdresse = "";
  for (const b of welt) {
    const z = adrVor.wert.zeilen.find((x) => x.baustelle === b.name || x.baustelle.includes(b.name));
    if (z) { ziel = z; weltAdresse = String(b.adresse || ""); break; }
  }
  if (!ziel) { ziel = adrVor.wert.zeilen[0]; weltAdresse = ""; }
  const altAdresse = ziel.adresse == null ? "" : String(ziel.adresse);
  const basis = weltAdresse || altAdresse || "Bahnhofstr. 1, 67655 Kaiserslautern";
  const neuAdresse = basis.trim() === altAdresse.trim() ? `${basis} (${MARKE})` : basis;

  //  L ECRITURE EST INSCRITE AVANT DE PARTIR. Le champ ecrit sur son `onBlur` :
  //  entre la frappe et la tabulation, une sortie de la recette laisserait une
  //  valeur posee sans que rien ne sache la remettre.
  stand.adresse = { baustelle: ziel.baustelle, alt: altAdresse, gesetzt: neuAdresse };
  const gesetzt = await adresseSchreiben(page, ziel.i, neuAdresse);
  if (!gesetzt.ok) {
    // Rien n est parti : le champ n a pas accepte la frappe.
    stand.adresse = null;
    return { statut: "BLOCKED", lu: { ziel, gesetzt }, grund: `champ d adresse : ${gesetzt.grund}` };
  }

  // La verification OpenStreetMap, sur la meme ligne.
  const pruefKlick = await ev(page, (i) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📍");
    const t = sek && sek.querySelector("table.tbl");
    const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
    const b = tr ? [...tr.querySelectorAll("button.linkbtn")][0] : null;
    if (!b) return { ok: false, grund: "aucun bouton de verification sur cette ligne" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, label: n(b.innerText) };
  }, ziel.i);
  let pruefung = { versucht: pruefKlick, ergebnis: null };
  if (pruefKlick.ok) {
    const p = await bisWahr(
      () => ev(page, (i) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📍");
        const t = sek && sek.querySelector("table.tbl");
        const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
        const c = tr ? tr.querySelector(".wchip") : null;
        return c ? { text: n(c.innerText), klasse: c.className } : null;
      }, ziel.i),
      (x) => !!x && (/green|amber/.test(x.klasse)), 45);
    pruefung = { versucht: pruefKlick, ergebnis: p.wert, entschieden: p.ok };
  }

  // ---- ② le budget mensuel, sur l onglet « Verlauf & Bericht »
  const woV = await zurAuswertung(page, o, 1, "M");
  if (!woV.ok) {
    return { statut: "BLOCKED", lu: { adresse: { alt: altAdresse, neu: neuAdresse }, wo: woV.lu }, grund: woV.grund };
  }

  const budVor = await bisWahr(() => budgetLesen(page), (x) => !!x, 20);
  if (!budVor.wert || !budVor.wert.feld) {
    return { statut: "BLOCKED", lu: { budget: budVor.wert, adresse: { alt: altAdresse, neu: neuAdresse } },
      grund: "le champ « Monats-Budget € » n est pas rendu : canParam (master/chefin/kraftstoff) refuse ce profil, ou la section « M » a change" };
  }
  const altBudget = String(budVor.wert.wert == null ? "" : budVor.wert.wert);
  const neuBudget = String((Number(altBudget) || 0) + 1500);
  stand.budget = { alt: altBudget, gesetzt: neuBudget };
  const budGesetzt = await budgetSchreiben(page, neuBudget);
  if (!budGesetzt.ok) {
    stand.budget = null;
    return { statut: "BLOCKED", lu: { budGesetzt }, grund: `champ du budget : ${budGesetzt.grund}` };
  }
  await warten(900);
  const budSofort = await budgetLesen(page);
  const schreib1 = await schreibungenAbwarten(page, 240);
  const toasts1 = await toastsSammeln(page, 3);

  // ---- ③ LE RECHARGEMENT : une valeur qui ne revient pas n a jamais ete ecrite.
  await page.reload({ waitUntil: "networkidle2" });
  await warten(2500);
  const woV2 = await zurAuswertung(page, o, 1, "M");
  if (!woV2.ok) {
    //  Un ecran qu on ne retrouve pas apres le rechargement n est pas une
    //  valeur perdue : c est une navigation ratee, et l ecrire en FAIL
    //  accuserait l application de ce que la recette n a pas su refaire.
    return { statut: "BLOCKED",
      lu: { adresse: { baustelle: ziel.baustelle, alt: altAdresse, gesetzt: neuAdresse, pruefung },
        budget: { alt: altBudget, gesetzt: neuBudget, sofort: budSofort ? budSofort.wert : null },
        schreibungen: [schreib1], toasts: toasts1.alle.map((t) => `${t.typ}:${t.text}`), wo: woV2.lu },
      grund: `apres le rechargement, l ecran « Auswertung › Verlauf & Bericht » n est pas retrouve : ${woV2.grund}` };
  }
  const budNach = await bisWahr(() => budgetLesen(page), (x) => !!x && x.feld, 25);
  const woA2 = await zurAuswertung(page, o, 2, "📍");
  const adrNach = woA2.ok ? await bisWahr(() => adressenLesen(page), (x) => !!x && x.da, 25) : { ok: false, wert: null };
  const zeileNach = adrNach.wert ? (adrNach.wert.zeilen.find((z) => z.baustelle === ziel.baustelle) || null) : null;

  const budgetHaelt = !!(budNach.wert && String(budNach.wert.wert) === neuBudget);
  const adresseHaelt = !!(zeileNach && String(zeileNach.adresse || "").trim() === neuAdresse.trim());

  const lu = {
    adresse: {
      baustelle: ziel.baustelle, alt: altAdresse, gesetzt: neuAdresse,
      nach_reload: zeileNach ? zeileNach.adresse : null, haelt: adresseHaelt,
      pruefung,
      quelle_welt: !!weltAdresse,
    },
    budget: {
      alt: altBudget, gesetzt: neuBudget,
      sofort: budSofort ? budSofort.wert : null,
      nach_reload: budNach.wert ? budNach.wert.wert : null, haelt: budgetHaelt,
      kpis_nach: budNach.wert ? budNach.wert.kpis : null,
    },
    schreibungen: [schreib1],
    toasts: toasts1.alle.map((t) => `${t.typ}:${t.text}`),
    tabelle: { adressen: adrVor.wert.anzahl, pille: adrVor.wert.pille },
  };
  if (!budgetHaelt && !adresseHaelt) {
    return { statut: "FAIL", lu,
      grund: "ni le budget ni l adresse ne reviennent apres le rechargement de la page : les deux ecritures de parametres n ont pas quitte l ecran" };
  }
  if (!budgetHaelt) {
    return { statut: "FAIL", lu,
      grund: `le budget pose (${neuBudget}) ne revient pas apres rechargement (lu : ${budNach.wert ? budNach.wert.wert : "rien"})` };
  }
  if (!adresseHaelt) {
    return { statut: "FAIL", lu,
      grund: `l adresse posee sur « ${ziel.baustelle} » ne revient pas apres rechargement (lu : ${zeileNach ? zeileNach.adresse : "ligne absente"})` };
  }
  return { statut: "PASS", lu };
}

// ============================================================
//  LES HUIT GESTES. L ordre de la table est celui des pages du document :
//  le calcul d une semaine precede le rapport qui en vit, le depot d un
//  Tankbeleg precede son retrait.
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S129 · Leitstand › Bericht › Σ Bericht — Baustellen vs Besonderheiten
  //
  //  La fiche nomme trois faits : le PeriodSwitch qui regroupe autrement
  //  (Tag / Woche / Monat / Jahr), les DEUX montants toujours cote a cote
  //  (Vorschlag et Freigegeben) dans les deux volets, et la ligne qui s ouvre
  //  A LA SOURIS COMME AU CLAVIER (correction du 05.09) sur le detail
  //  « 🧭 FAHRTEN IM ZEITRAUM ». Les trois sont joues, et le clavier l est par
  //  une VRAIE touche (page.keyboard), jamais par un evenement fabrique : un
  //  KeyboardEvent construit a la main prouverait le gestionnaire de React,
  //  pas la touche que l homme enfonce.
  //
  //  LES TROIS PESENT SUR LE VERDICT. Les QUATRE periodes doivent suivre leur
  //  clic — et chacune est attendue SUR SON PROPRE RANG, parce qu une periode
  //  est toujours active et qu une lecture « une periode est active » rendrait
  //  l ecran d AVANT le geste. La touche Entree doit ouvrir le detail, apres
  //  qu on a PROUVE qu il etait ferme : sinon la touche le refermerait et la
  //  mesure dirait le contraire de ce qui s est passe.
  // ----------------------------------------------------------
  "kraftstoff-bericht": async (page, o) => {
    const wo = await zumBericht(page, o);
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    // ① Les quatre periodes, chacune relue.
    const perioden = [];
    let letzte = null;
    for (let r = 0; r < 4; r++) {
      const clique = await ev(page, (rang) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
        const b = sek ? [...sek.querySelectorAll('.seg2[role="tablist"] button')][rang] : null;
        if (!b) return { ok: false };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, label: n(b.innerText) };
      }, r);
      if (!clique.ok) { perioden.push({ rang: r, ok: false, grund: "aucun bouton de periode a ce rang" }); continue; }
      //  ON ATTEND LE FAIT DE **CE** CLIC, PAS « qu une periode soit active ».
      //  Une periode l est TOUJOURS (useState("woche"), LeitstandBericht.jsx) :
      //  `some(p => p.aktiv)` etait vrai des la premiere lecture, donc avant
      //  que le clic ait produit son effet — la recette mesurait l ecran
      //  d avant le geste.
      const lu = await bisWahr(() => berichtLesen(page),
        (x) => !!x && (((x.perioden || [])[r] || {}).aktiv === true), 15);
      letzte = lu.wert;
      perioden.push({
        rang: r, label: clique.label,
        aktiv: lu.wert ? (lu.wert.perioden.find((p) => p.aktiv) || {}).label : null,
        zeilen: lu.wert ? lu.wert.anzahlZeilen : null,
        ersteZeile: lu.wert && lu.wert.zeilen[0] ? lu.wert.zeilen[0].label : null,
        summe: lu.wert ? lu.wert.summe : null,
      });
      await warten(350);
    }
    //  LES QUATRE, PAS DEUX. La fiche nomme « Tag / Woche / Monat / Jahr »
    //  (PERIODEN_UI) et ne fait de reserve sur aucune : un PeriodSwitch casse
    //  sur Tag et Jahr n a aucune raison d etre vert.
    const geschaltet = perioden.filter((p) => p.aktiv && p.label && p.aktiv === p.label).length;
    if (geschaltet < 4) {
      return { statut: "FAIL", lu: { perioden, letzte },
        grund: `le PeriodSwitch ne suit pas le clic : ${geschaltet}/4 periodes se sont rendues actives apres avoir ete cliquees`
          + ` — ${perioden.filter((p) => !(p.aktiv && p.label && p.aktiv === p.label)).map((p) => `rang ${p.rang} « ${p.label || "?"} » (actif lu : « ${p.aktiv || "rien"} »)`).join(" · ")}` };
    }

    // ② On revient sur « Woche » (le defaut de l ecran) pour la suite.
    await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
      const b = sek ? [...sek.querySelectorAll('.seg2[role="tablist"] button')][1] : null;
      if (b) b.click();
    });
    await warten(700);
    const tabelle = (await bisWahr(() => berichtLesen(page), (x) => !!x, 15)).wert;
    if (!tabelle) return { statut: "FAIL", lu: { perioden }, grund: "la section « Σ » a disparu entre deux lectures" };
    if (!tabelle.anzahlZeilen) {
      return { statut: "BLOCKED", lu: { perioden, tabelle },
        grund: tabelle.leerHinweis
          ? "le Bericht ne porte AUCUNE ligne (« Keine Kraftstoff-Anfragen ») : sans Anfrage relue, la ligne a ouvrir n existe pas"
          : "le Bericht ne rend aucune ligne tr.kf-ber-z" };
    }

    // ③ Le detail, A LA SOURIS.
    const maus = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
      const tr = sek ? sek.querySelector("tr.kf-ber-z") : null;
      if (!tr) return { ok: false };
      tr.scrollIntoView({ block: "center", behavior: "instant" }); tr.click();
      return { ok: true, label: n((tr.querySelector("td") || {}).innerText) };
    });
    const nachMaus = await bisWahr(() => berichtLesen(page), (x) => !!x && !!x.detail, 15);
    if (!maus.ok || !nachMaus.ok) {
      return { statut: "FAIL", lu: { perioden, tabelle, maus, nach: nachMaus.wert },
        grund: "la ligne du Bericht a ete cliquee a la souris mais aucun detail « 🧭 FAHRTEN IM ZEITRAUM » (.kf-ber-detail) ne s ouvre" };
    }

    // ④ On referme, puis on rouvre A LA TOUCHE — c est la correction du 05.09.
    //    LA FERMETURE EST UNE PRECONDITION, PAS UNE FORMALITE : si le detail
    //    reste ouvert, l Entree le REFERME et la mesure du clavier dirait
    //    « ne s ouvre pas » alors que la touche a parfaitement joue. On
    //    reclique une fois, puis on renonce plutot que de mesurer a faux.
    const schliessen = async () => ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
      const tr = sek ? sek.querySelector("tr.kf-ber-z") : null;
      if (tr) tr.click();
      return !!tr;
    });
    await schliessen();
    let zu = await bisWahr(() => berichtLesen(page), (x) => !!x && !x.detail, 10);
    if (!zu.ok) {
      await schliessen();
      zu = await bisWahr(() => berichtLesen(page), (x) => !!x && !x.detail, 10);
    }
    if (!zu.ok) {
      return { statut: "BLOCKED", lu: { perioden, tabelle, maus, detail_offen: zu.wert ? zu.wert.detail : null },
        grund: "le detail ouvert a la souris ne se referme pas au second clic : la touche Entree le refermerait au lieu de l ouvrir,"
          + " et la mesure du clavier (correction du 05.09) ne voudrait rien dire" };
    }
    const fokus = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "Σ");
      const tr = sek ? sek.querySelector("tr.kf-ber-z") : null;
      if (!tr) return { ok: false };
      tr.scrollIntoView({ block: "center", behavior: "instant" });
      tr.focus();
      return { ok: document.activeElement === tr, tabIndex: tr.tabIndex };
    });
    //  LA CORRECTION DU 05.09 EST UN CRITERE, PLUS UNE NOTE DANS `lu`.
    //  La fiche nomme exactement ceci : « Clic sur une ligne (souris OU
    //  clavier — Entree/Espace, correction du 05.09 "la ligne ne s ouvrait
    //  qu a la souris") ». Le composant la porte (tabIndex={0} + onKeyDown).
    //  Si elle disparait, ce geste doit rougir — il restait vert.
    if (!fokus.ok) {
      return { statut: "FAIL", lu: { perioden, tabelle, maus, fokus },
        grund: "la ligne tr.kf-ber-z ne prend pas le focus (tabIndex absent ou vole) : le clavier ne peut plus l ouvrir"
          + " — la correction du 05.09 a disparu" };
    }
    await page.keyboard.press("Enter");
    const nachTaste = await bisWahr(() => berichtLesen(page), (x) => !!x && !!x.detail, 12);
    const tastatur = { fokus, geoeffnet: nachTaste.ok, detail: nachTaste.wert ? nachTaste.wert.detail : null };
    if (!tastatur.geoeffnet) {
      return { statut: "FAIL", lu: { perioden, tabelle, maus, tastatur },
        grund: "la ligne s ouvre a la souris mais PAS a la touche Entree, le detail etant ferme avant la frappe :"
          + " la correction du 05.09 (onKeyDown Enter/Espace) a disparu" };
    }

    const detail = (tastatur.detail || nachMaus.wert.detail);
    return {
      statut: "PASS",
      lu: {
        onglets: { aussen: wo.aussen, innen: wo.innen },
        perioden,
        kpis: tabelle.kpis,
        zeilen: tabelle.anzahlZeilen,
        ersteZeilen: tabelle.zeilen.slice(0, 3),
        summe: tabelle.summe,
        detail_maus: { geoeffnet: true, lbl: nachMaus.wert.detail.lbl, fahrten: nachMaus.wert.detail.anzahlFahrten },
        detail_tastatur: { fokus: tastatur.fokus, geoeffnet: tastatur.geoeffnet },
        erste_fahrt: detail && detail.fahrten && detail.fahrten[0] ? detail.fahrten[0] : null,
        // La fiche : une Anfrage refusee ne coute rien et n entre JAMAIS dans
        // les sommes. On ne peut pas le prouver ici sans refuser une Anfrage
        // de la campagne ; on note ce que l ecran en DIT, a relire au besoin.
        randbemerkung: "les Anfragen abgelehnt sont exclues par berichtAggregat (logic.js) ; l ecran le redit dans son hint, non joue ici",
      },
    };
  },

  // ----------------------------------------------------------
  //  S129 · Leitstand › Bericht › ⚖️ Kraftstoff — Abweichungen
  //
  //  Lecture pure, sur le MEME onglet que la fonction precedente (la section
  //  vit sous le tableau du Bericht). La fiche promet deux choses verifiables
  //  a l ecran : un tri par ECART ABSOLU DECROISSANT, et une note obligatoire
  //  dont l absence se voit dans une pastille rouge « ⚠ Keine Begründung
  //  hinterlegt ». Les deux sont relues, et le tri est CONTROLE : s il est
  //  faux, c est l ecran qui contredit sa fiche, donc un FAIL.
  // ----------------------------------------------------------
  "kraftstoff-abweichungen": async (page, o) => {
    const wo = await zumBericht(page, o);
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    const lu = await bisWahr(() => abweichungenLesen(page), (x) => !!x && !x.laedt, 30);
    if (!lu.wert) {
      return { statut: "BLOCKED", lu: null,
        grund: "aucune section.sec dont .sec-n commence par « ⚖ » sous le tableau du Bericht (KraftstoffAbweichungen.jsx non monte)" };
    }
    const a = lu.wert;
    if (a.laedt) return { statut: "FAIL", lu: a, grund: "la section des Abweichungen est restee en squelette (.kf-laden) plus de 30 s" };

    if (!a.anzahl) {
      //  UN VIDE NE SE PEINT EN VERT QUE S IL EST PROUVE.
      //  `KraftstoffAbweichungen` monte son PROPRE `useLeitstand` : tant que
      //  cette requete rend une liste vide — cache invalide par un geste
      //  precedent, droit qui vide les Anfragen — `abw` est vide et le `.okrow`
      //  « ✓ Keine Abweichungen » s affiche quand meme. Un tel vert serait
      //  indiscernable d un vert obtenu sur une liste pleine et juste, et
      //  aucune des deux promesses de la fiche (tri par |ecart| decroissant,
      //  pastille « ⚠ Keine Begründung hinterlegt ») n aurait ete exercee.
      //  Le fait qui tranche est a portee : le tableau Σ du MEME onglet.
      const sigma = await berichtLesen(page);
      const anfragenDa = !!(sigma && (sigma.anzahlZeilen > 0 || (sigma.kpis || []).some((k) => (zahl(k.wert) || 0) > 0)));
      if (!a.keineAbweichung) {
        return { statut: "FAIL", lu: { ...a, bericht: sigma ? { zeilen: sigma.anzahlZeilen, kpis: sigma.kpis } : null },
          grund: "la liste est vide et l ecran n affiche pas non plus la ligne « ✓ Keine Abweichungen » qui devrait la remplacer" };
      }
      if (!anfragenDa) {
        return { statut: "BLOCKED", lu: { ...a, bericht: sigma ? { zeilen: sigma.anzahlZeilen, kpis: sigma.kpis, leerHinweis: sigma.leerHinweis } : null },
          grund: "la section des Abweichungen est vide ET le tableau « Σ » du meme onglet ne porte aucune Anfrage :"
            + " rien ne permet de dire si le tri par ecart absolu et la note obligatoire tiennent" };
      }
      // Le Bericht porte des Anfragen, et AUCUNE ne s ecarte de son Vorschlag :
      // c est une lecture complete, pas un vide.
      return {
        statut: "PASS",
        lu: { ...a, gelesen: "aucun ecart", bericht: { zeilen: sigma.anzahlZeilen, kpis: sigma.kpis } },
        grund: "",
      };
    }

    // Le tri : |differenz| decroissant (freigabeAbweichungen, logic.js).
    const werte = a.posten.map((p) => Math.abs(zahl(p.differenz) || 0));
    const sortiert = werte.every((v, i) => i === 0 || werte[i - 1] + 0.005 >= v);
    if (!sortiert) {
      return { statut: "FAIL", lu: { ...a, absolute: werte },
        grund: `la liste n est pas triee par ecart absolu decroissant : ${JSON.stringify(werte.slice(0, 8))}` };
    }
    // Chaque ligne porte-t-elle bien ses TROIS montants ?
    const unvollstaendig = a.posten.filter((p) => !p.vorschlag || !p.gesendet || !p.differenz);
    if (unvollstaendig.length) {
      return { statut: "FAIL", lu: a,
        grund: `${unvollstaendig.length} ligne(s) d Abweichung ne portent pas les trois montants Vorschlag / Gesendet / Differenz` };
    }
    // La coherence du chiffre du titre avec la liste rendue.
    const kopfStimmt = a.kopfZahl == null || a.kopfZahl === a.anzahl;

    return {
      statut: "PASS",
      lu: {
        kopf: a.kopf, kopfZahl: a.kopfZahl, kopfStimmt,
        anzahl: a.anzahl,
        summen: a.summen,
        sortiert: true,
        absolute: werte.slice(0, 10),
        ohneBegruendung: a.posten.filter((p) => p.ohneBegruendung).map((p) => ({ wer: p.wer, differenz: p.differenz, text: p.ohneText })),
        mitNotiz: a.posten.filter((p) => !p.ohneBegruendung).slice(0, 6).map((p) => ({ wer: p.wer, baustelle: p.baustelle, vorschlag: p.vorschlag, gesendet: p.gesendet, differenz: p.differenz, notiz: p.notiz })),
        hinweis: a.hinweis,
      },
    };
  },

  // ----------------------------------------------------------
  //  S130 · Kraftstoff › Auswertung (Wochen-Tabelle) › berechnen
  //
  //  Le tableau v1 (state:fuelwk), celui qui coexiste avec le Leitstand sans
  //  jamais s y meler. Le geste EXIGE une semaine ENCORE NON CALCULEE : sur une
  //  telle ligne, les trois colonnes km / Liter / Kosten affichent « – » et le
  //  bouton dit « berechnen ». Apres le calcul elles portent des chiffres et le
  //  bouton dit « ↻ neu » : le fait est visible sans rien deviner.
  //
  //  IL NE RECALCULE JAMAIS UNE SEMAINE DEJA CALCULEE. `calcFuelWeek`
  //  (src/lib/geld.js) finit par `setFuelwk({...fuelwk,[wt]:rec})` sans
  //  condition : le releve trouve serait remplace, sans copie nulle part. Et
  //  comme chaque route manquante compte `fails` et ecrit 0 km / 0 l / 0 €, un
  //  recalcul peut mettre a zero une semaine de la campagne, la ligne KW du
  //  Monats-Bericht, la Summe du mois et la barre « X % verbraucht » — sous un
  //  vert, « 0.0 » n etant pas « – ». Toutes les semaines calculees : BLOCKED.
  //
  //  ET UN ENREGISTREMENT A ZERO N EST PAS UNE MESURE. `calcFuelWeek` appelle
  //  un geocodeur (lib/geo.js) pour chaque Einsatz « mit Auto ». Sans reseau,
  //  ou sans adresse de chantier, il compte `fails` et ecrit 0,0 km. Quand
  //  TOUS les Einsatz sont « ohne Route », le geste rend BLOCKED en le disant :
  //  l enregistrement est valide, mais la route que la fiche decrit n a pas ete
  //  calculee, et ce n est pas l application qui a failli.
  // ----------------------------------------------------------
  "kraftstoff-auswertung-berechnen": async (page, o) => {
    const wo = await zurAuswertung(page, o, 1, "↔");
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    const vorher = await bisWahr(() => wochenLesen(page), (x) => !!x && x.da && x.anzahl > 0, 25);
    if (!vorher.wert || !vorher.wert.da || !vorher.wert.anzahl) {
      return { statut: "BLOCKED", lu: vorher.wert,
        grund: "le tableau « VERBRAUCHS-VERLAUF » ne porte aucune ligne de semaine (aucun Wochenplan importe)" };
    }
    const zeilen = vorher.wert.zeilen;
    const offen = zeilen.filter((z) => !z.berechnet);
    if (!offen.length) {
      //  LE RECALCUL EST UNE DESTRUCTION, ET IL N EST PAS JOUE.
      //  `calcFuelWeek` (src/lib/geld.js) finit par `setFuelwk({...fuelwk,
      //  [wt]:rec})` SANS condition : le releve trouve est remplace, il n est
      //  sauvegarde nulle part, et la recette ne saurait pas le remettre. Or
      //  chaque Einsatz sans adresse ou sans route rendue par le geocodeur
      //  compte `fails` et ecrit 0 km / 0 l / 0 € : une semaine de la campagne
      //  peut donc tomber a zero, et avec elle la ligne KW du Monats-Bericht,
      //  la Summe du mois et la barre « X % verbraucht ». Ordre du 13.09 :
      //  « ne pas effacer les donnees de test ».
      return { statut: "BLOCKED",
        lu: { wochen: zeilen.length, berechnet: zeilen.length, letzte: zeilen.slice(-3) },
        grund: `les ${zeilen.length} semaines du tableau sont DEJA calculees : « ↻ neu » ecraserait le releve d une semaine de la campagne`
          + " (calcFuelWeek remplace state:fuelwk[wt] sans garder l ancien, et une route manquante y ecrit 0,0 km)."
          + " Le geste demande une semaine encore non calculee ; il reste au pupitre (ordre du 13.09)" };
    }
    const ziel = offen[offen.length - 1];
    const neuRechnung = true;

    const klick = await wochenKnopf(page, ziel.i, 0);
    if (!klick.ok) return { statut: "BLOCKED", lu: { ziel, klick }, grund: `le bouton de calcul de la semaine ${ziel.woche} : ${klick.grund}` };

    // On attend le FAIT : le bouton quitte l etat « berechne … » ET la ligne
    // porte des chiffres. Le calcul interroge une route par Einsatz : large.
    const nach = await bisWahr(
      async () => {
        const t = await wochenLesen(page);
        const z = t && t.zeilen[ziel.i];
        return z ? { z, laeuft: !!(z.knopfRechnen && z.knopfRechnen.zu) } : null;
      },
      (x) => x && !x.laeuft && x.z.berechnet, 240, 1500);
    const toasts = await toastsSammeln(page, 3);
    const schreib = await schreibungenAbwarten(page, 60);

    const z = nach.wert ? nach.wert.z : null;
    if (!z || !z.berechnet) {
      return { statut: "FAIL", lu: { vorher: ziel, nachher: z, toasts: toasts.alle, schreib },
        grund: `la semaine ${ziel.woche} a ete envoyee au calcul mais ses colonnes km / Liter / Kosten restent « – » apres 240 s` };
    }
    const knopfWort = z.knopfRechnen ? z.knopfRechnen.text : "";
    const toastRechnung = toasts.alle.find((t) => /Kraftstoff/i.test(t.text) && /km/.test(t.text));

    //  « 0.0 » N EST PAS « – », ET CE N EST PAS UNE MESURE.
    //  Quand le geocodeur ne rend AUCUNE route, `calcFuelWeek` ecrit un
    //  enregistrement a zero : les trois colonnes cessent d afficher « – » et
    //  la relecture dirait « berechnet ». L enregistrement est valide, mais il
    //  ne prouve pas la fonction que la fiche decrit (« calcul de route reelle
    //  … sur toutes les Schichten mit Auto »). On ne le peint pas en vert : ce
    //  n est pas l application qui a failli, c est la route qui manque.
    const ohneRoute = toastRechnung ? Number((/(\d+)\s+ohne Route/i.exec(toastRechnung.text) || [])[1] || 0) : 0;
    const einsaetze = Number(zahl(z.einsaetze) || 0);
    const alleOhneRoute = einsaetze > 0 && ohneRoute >= einsaetze;
    if (alleOhneRoute || (einsaetze > 0 && Number(zahl(z.km) || 0) === 0)) {
      return { statut: "BLOCKED",
        lu: { woche: z.woche, vorher: { km: ziel.km, liter: ziel.liter, kosten: ziel.kosten },
          nachher: { km: z.km, liter: z.liter, kosten: z.kosten, einsaetze: z.einsaetze },
          toast: toastRechnung ? toastRechnung.text : null, ohne_route: ohneRoute, schreibungen: schreib },
        grund: `la semaine ${z.woche} a bien ete calculee mais AUCUNE route n a ete rendue`
          + ` (${ohneRoute}/${einsaetze || "?"} « ohne Route », km lu « ${z.km} ») :`
          + " l enregistrement vaut 0,0 km / 0,0 l / 0,00 € — le geocodeur ou les adresses de chantier manquent,"
          + " et un vert ici dirait que la route a ete calculee alors qu elle ne l a pas ete" };
    }

    return {
      statut: "PASS",
      lu: {
        woche: z.woche,
        neu_berechnet: neuRechnung,
        vorher: { km: ziel.km, liter: ziel.liter, kosten: ziel.kosten, knopf: ziel.knopfRechnen ? ziel.knopfRechnen.text : "" },
        nachher: { km: z.km, liter: z.liter, kosten: z.kosten, einsaetze: z.einsaetze, knopf: knopfWort },
        // Le bouton dit « ↻ neu » des qu un enregistrement existe : c est la
        // seconde ecriture du meme fait, a cote des trois colonnes.
        knopf_wechselt: !!knopfWort && knopfWort !== (ziel.knopfRechnen ? ziel.knopfRechnen.text : ""),
        toast: toastRechnung ? toastRechnung.text : null,
        ohne_route: toastRechnung && /ohne Route/i.test(toastRechnung.text) ? toastRechnung.text : null,
        fehler_toasts: toasts.fehler.map((t) => t.text),
        schreibungen: schreib,
      },
    };
  },

  // ----------------------------------------------------------
  //  S130 · Kraftstoff › Auswertung › 📲 WhatsApp-Bericht (Woche / Monat)
  //
  //  La seule sortie de l app vers le dehors. Le point 5 de l en-tete dit
  //  pourquoi `window.open` est ENREGISTRE plutot qu ouvert, et ce que cela
  //  prouve : le message relu est celui que l application vient de composer.
  //  Trois portes sont jouees, parce que la fiche les nomme toutes les trois :
  //  le « 📲 Bericht » d une ligne de semaine, le « WhatsApp Monats-Bericht »,
  //  et le repli « Kopieren » quand WhatsApp ne s ouvre pas. LES TROIS PESENT
  //  SUR LE VERDICT : le rapport du mois doit ouvrir une adresse (on lui
  //  choisit d abord un mois qui porte des chiffres, sinon `moBericht` rend
  //  null et le bouton ne peut qu avertir), et le « Kopieren » doit laisser
  //  son toast — le presse-papiers n etant pas lisible, c est son seul effet
  //  mesurable.
  // ----------------------------------------------------------
  "kraftstoff-whatsapp-bericht": async (page, o) => {
    const wo = await zurAuswertung(page, o, 1, "↔");
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    const t = await bisWahr(() => wochenLesen(page), (x) => !!x && x.da && x.anzahl > 0, 25);
    if (!t.wert || !t.wert.anzahl) {
      return { statut: "BLOCKED", lu: t.wert, grund: "le tableau des semaines est vide : aucune ligne ne porte le bouton « 📲 Bericht »" };
    }
    const berechnet = t.wert.zeilen.filter((z) => z.berechnet);
    if (!berechnet.length) {
      return { statut: "BLOCKED", lu: { zeilen: t.wert.zeilen.slice(0, 4) },
        grund: "aucune semaine n est calculee : sans enregistrement, sendWA rend le toast « Erst berechnen — keine Daten » et n ouvre rien"
          + " (la fonction kraftstoff-auswertung-berechnen doit avoir joue avant)" };
    }
    const zeile = berechnet[berechnet.length - 1];

    await wodkaSetzen(page);
    try {
      // ① Le rapport de la SEMAINE.
      const klick = await wochenKnopf(page, zeile.i, 1);
      if (!klick.ok) return { statut: "BLOCKED", lu: { zeile, klick }, grund: `le bouton « 📲 Bericht » de la semaine ${zeile.woche} : ${klick.grund}` };
      const rufeW = await bisWahr(() => wodkaLesen(page), (x) => Array.isArray(x) && x.length > 0, 12);
      const toastsW = await toastsSammeln(page, 3);
      if (!rufeW.ok) {
        return { statut: "FAIL", lu: { zeile, toasts: toastsW.alle },
          grund: "« 📲 Bericht » a ete clique et aucune adresse n a ete ouverte (window.open jamais appele)"
            + (toastsW.warnungen.length ? ` — l ecran a rendu : ${toastsW.warnungen.map((x) => x.text).join(" / ")}` : "") };
      }
      const urlW = rufeW.wert[0].url;
      const msgW = waTextVon(urlW);
      const wochenMarken = {
        haus: /JOSAN-BAHNBETRIEB/.test(msgW),
        kw: /\bKW \d{2}\b/.test(msgW),
        km: /\d+[.,]\d+ km/.test(msgW),
        liter: /\d+[.,]\d+ l\b/.test(msgW),
        wa: /^https:\/\/wa\.me\//.test(urlW),
        monatszeile: /📅/.test(msgW),
        woche: msgW.includes(zeile.woche),
        betrag: hatBetrag(msgW, zahl(zeile.kosten)),
      };

      // ② Le rapport du MOIS.
      //    ON CHOISIT D ABORD UN MOIS QUI A DE QUOI RAPPORTER. `moBericht(mk)`
      //    rend `null` quand aucune semaine de ce mois n est calculee, et
      //    `sendWA(null)` se contente alors d un toast d avertissement : le
      //    bouton serait clique, rien ne s ouvrirait, et ce ne serait pas un
      //    defaut. Le mois qui porte des chiffres se reconnait sans traduction :
      //    la section « M » rend ses `.kpi` au lieu du bloc vide.
      await ev(page, () => { if (window.__beKs3Wa) window.__beKs3Wa.rufe.length = 0; });
      const monatSek = await sekLesen(page, "M");
      const monatsWahl = await (async () => {
        const liste = await ev(page, () => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sek = [...document.querySelectorAll("section.sec")]
            .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
          const sel = sek ? sek.querySelector("select.inp") : null;
          if (!sel) return null;
          return { anzahl: sel.options.length, gewaehlt: sel.selectedIndex, labels: [...sel.options].map((x) => n(x.text)) };
        });
        if (!liste || !liste.anzahl) return { ok: false, grund: "la section « M » ne rend pas le selecteur de mois", liste };
        const kpiDa = async () => {
          const b = await budgetLesen(page);
          return !!(b && (b.kpis || []).length);
        };
        if (await kpiDa()) {
          return { ok: true, monat: liste.labels[liste.gewaehlt] || "", gewechselt: false, monate: liste.anzahl };
        }
        for (let i = liste.anzahl - 1; i >= 0; i--) {
          if (i === liste.gewaehlt) continue;
          await ev(page, (k) => {
            const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
            const sek = [...document.querySelectorAll("section.sec")]
              .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
            const sel = sek ? sek.querySelector("select.inp") : null;
            if (!sel) return false;
            const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
            setter.call(sel, sel.options[k].value);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
            return true;
          }, i);
          await warten(700);
          if (await kpiDa()) return { ok: true, monat: liste.labels[i] || "", gewechselt: true, monate: liste.anzahl };
        }
        return { ok: false, grund: "aucun mois du selecteur ne porte de semaine calculee", liste };
      })();
      if (!monatsWahl.ok) {
        return { statut: "BLOCKED", lu: { woche: { zeile: zeile.woche, marken: wochenMarken }, monatsWahl },
          grund: `le rapport du MOIS n est pas jouable : ${monatsWahl.grund}`
            + " — sans mois calcule, moBericht rend null et le bouton ne peut qu avertir (App.jsx : sendWA)" };
      }
      const klickM = await ev(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
        if (!sek) return { ok: false, grund: "aucune section.sec « M » (MONATS-BERICHT AN DIE CHEFIN)" };
        const b = sek.querySelector("button.btn-wa");
        if (!b || b.matches(":disabled")) return { ok: false, grund: "le bouton « WhatsApp Monats-Bericht » (button.btn-wa) est absent ou inerte" };
        const sel = sek.querySelector("select.inp");
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, monat: sel ? n((sel.options[sel.selectedIndex] || {}).text) : "", monate: sel ? sel.options.length : 0 };
      });
      let monat = { versucht: klickM };
      if (klickM.ok) {
        const rufeM = await bisWahr(() => wodkaLesen(page), (x) => Array.isArray(x) && x.length > 0, 12);
        const toastsM = await toastsSammeln(page, 3);
        const urlM = rufeM.ok ? rufeM.wert[0].url : "";
        const msgM = waTextVon(urlM);
        monat = {
          versucht: klickM, geoeffnet: rufeM.ok,
          marken: {
            haus: /JOSAN-BAHNBETRIEB/.test(msgM),
            summe: /\*/.test(msgM) && /KW \d{2}/.test(msgM),
            wa: /^https:\/\/wa\.me\//.test(urlM),
          },
          auszug: msgM.slice(0, 320),
          warnungen: toastsM.warnungen.map((x) => x.text),
          toasts: toastsM.alle.map((x) => `${x.typ}|${x.text}`),
        };
      }

      // ③ Le repli « Kopieren » : il ne passe pas par window.open, son effet
      //    est le toast « Bericht kopiert » (le presse-papiers du navigateur
      //    n est pas lisible sans permission, et ce n est pas la preuve).
      const klickK = await ev(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "M");
        const b = sek ? [...sek.querySelectorAll(".fin-form button.btn-ghost")][0] : null;
        if (!b || b.matches(":disabled")) return { ok: false, grund: "le bouton de repli « Kopieren » est absent ou inerte" };
        b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
        return { ok: true, label: n(b.innerText) };
      });
      const toastsK = klickK.ok ? await toastsSammeln(page, 6) : { alle: [], warnungen: [], fehler: [] };
      //  Un toast encore a l ecran depuis le geste d avant ne prouve rien de
      //  CE clic : on ne garde que ce qui n avait pas deja ete vu.
      const schonGesehen = new Set([
        ...toastsW.alle.map((x) => `${x.typ}|${x.text}`),
        ...((monat && monat.toasts) || []),
      ]);
      const neueToastsK = toastsK.alle.filter((x) => !schonGesehen.has(`${x.typ}|${x.text}`));

      const wochenOk = wochenMarken.wa && wochenMarken.haus && wochenMarken.kw && wochenMarken.km;
      if (!wochenOk) {
        return { statut: "FAIL", lu: { url_anfang: urlW.slice(0, 60), nachricht: msgW.slice(0, 400), marken: wochenMarken, monat },
          grund: "l adresse ouverte par « 📲 Bericht » ne porte pas le message attendu (maison, KW, km) : "
            + JSON.stringify(wochenMarken) };
      }
      //  LES TROIS PORTES SONT JOUEES : LES TROIS PESENT.
      //  Le verdict ne tenait qu a la semaine. Un mois qui n ouvre rien — le
      //  cas ou `sendWA` se contente d un toast — et un « Kopieren » muet
      //  laissaient le vert intact, alors que ce sont les deux sorties que la
      //  Chefin recoit vraiment.
      if (!klickM.ok) {
        return { statut: "FAIL", lu: { woche: { zeile: zeile.woche, marken: wochenMarken }, monat, monatsWahl },
          grund: `le bouton « WhatsApp Monats-Bericht » n a pas pu etre joue : ${klickM.grund}` };
      }
      if (!monat.geoeffnet) {
        return { statut: "FAIL", lu: { woche: { zeile: zeile.woche, marken: wochenMarken }, monat, monatsWahl },
          grund: `le bouton « WhatsApp Monats-Bericht » a ete clique sur un mois qui porte des chiffres (${monatsWahl.monat})`
            + " et AUCUNE adresse n a ete ouverte (window.open jamais appele)"
            + (monat.warnungen && monat.warnungen.length ? ` — l ecran a dit : ${monat.warnungen.join(" / ")}` : "") };
      }
      if (!monat.marken.wa || !monat.marken.haus) {
        return { statut: "FAIL", lu: { monat, monatsWahl },
          grund: "l adresse ouverte par le rapport du mois ne porte pas le message attendu (wa.me, en-tete de la maison) : "
            + JSON.stringify(monat.marken) };
      }
      if (!klickK.ok) {
        return { statut: "FAIL", lu: { woche: { zeile: zeile.woche, marken: wochenMarken }, monat, kopieren: { versucht: klickK } },
          grund: `le repli « Kopieren » de la section « M » n a pas pu etre joue : ${klickK.grund}` };
      }
      if (!neueToastsK.length) {
        //  Le presse-papiers n est pas lisible sans permission : le SEUL effet
        //  mesurable de ce bouton est son toast (« Bericht kopiert », ou
        //  l avertissement « Erst Wochen berechnen »). Aucun toast NOUVEAU = le
        //  bouton n a rien fait et ne l a pas dit.
        return { statut: "FAIL",
          lu: { woche: { zeile: zeile.woche, marken: wochenMarken }, monat,
            kopieren: { versucht: klickK, toasts: toastsK.alle.map((x) => x.text), schon_gesehen: [...schonGesehen] } },
          grund: "le repli « Kopieren » a ete clique et l ecran n a rendu AUCUN toast nouveau en 6 s :"
            + " ni « Bericht kopiert », ni l avertissement — rien ne dit que le rapport est parti quelque part" };
      }
      return {
        statut: "PASS",
        lu: {
          window_open_aufgezeichnet: true,
          warum: "un onglet wa.me ouvert emmenerait la session hors de la maison ; l enregistreur garde l adresse et le message, puis rend null",
          woche: {
            zeile: zeile.woche, kosten_im_tableau: zeile.kosten,
            url_anfang: urlW.slice(0, 48), marken: wochenMarken,
            nachricht: msgW.slice(0, 400),
          },
          monat: { ...monat, sektion: monatSek ? monatSek.titel : null, wahl: monatsWahl },
          kopieren: { versucht: klickK, toasts: toastsK.alle.map((x) => x.text), neue_toasts: neueToastsK.map((x) => x.text) },
          nichts_gesendet: "waLink ne fait qu ouvrir WhatsApp avec le texte pre-rempli ; rien ne part de l app",
        },
      };
    } finally {
      await wodkaLoesen(page).catch(() => null);
    }
  },

  // ----------------------------------------------------------
  //  S130 · Kraftstoff › Auswertung › Adressen & Budget (Parameter)
  //
  //  Les deux seuls reglages que le profil Kraftstoff touche directement
  //  (canParam = master / chefin / kraftstoff). Le geste les pose TOUS LES
  //  DEUX, les relit APRES UN RECHARGEMENT de la page — une valeur qui ne
  //  survit pas au rechargement n a jamais quitte l ecran — puis remet ce
  //  qu il a trouve (point 6 de l en-tete).
  //
  //  La verification OpenStreetMap (« ✓ geprüft » / « ⚠ nicht gefunden ») est
  //  jouee elle aussi : c est la troisieme promesse de la fiche, et elle ne
  //  bloque jamais, elle DIT seulement ce qu elle sait.
  // ----------------------------------------------------------
  "kraftstoff-parametres": async (page, o) => {
    //  CE GESTE ECRIT DEUX PARAMETRES DE LA CAMPAGNE, ET IL LES REMET.
    //  `sd.baustellenAdr[nom]` nourrit l estimation km de TOUTES les Anfragen,
    //  `sd.fuelBudget` la barre « X % verbraucht » du rapport mensuel : ce sont
    //  des objets TROUVES dans le monde, pas des pieces fabriquees par la
    //  recette. La preuve exige l ecriture (une valeur qui ne survit pas au
    //  rechargement n a jamais quitte l ecran), l ordre du 13.09 exige que rien
    //  ne se perde. Les deux ne tiennent ensemble que si la remise joue sur
    //  TOUS les chemins de sortie — d ou le `finally`, et non une remise
    //  suspendue a la reussite de la derniere navigation. Ce que la remise ne
    //  parvient pas a reposer INTERDIT le vert et se lit en toutes lettres.
    const stand = { adresse: null, budget: null };
    let ergebnis = null;
    let zurueck = { adresse: null, budget: null };
    try {
      ergebnis = await parameterSpielen(page, o, stand);
    } catch (e) {
      ergebnis = { statut: "FAIL", lu: null, grund: `la recette s est interrompue : ${String((e && e.message) || e)}` };
    } finally {
      try { zurueck = await parameterZurueck(page, o, stand); } catch (e) {
        zurueck = { adresse: null, budget: null, fehler: String((e && e.message) || e) };
      }
    }
    const offen = zurueckOffen(stand, zurueck);
    const lu = {
      ...(ergebnis.lu || {}),
      geschrieben: stand,
      zurueckgestellt: zurueck,
      nicht_zurueckgestellt: offen,
    };
    if (offen.length) {
      return {
        statut: ergebnis.statut === "PASS" ? "BLOCKED" : ergebnis.statut,
        lu,
        grund: [ergebnis.grund,
          `LA MAISON N EST PAS DANS L ETAT TROUVE — ${offen.join(" · ")}`
          + " (ordre du 13.09 : ces valeurs RESTENT a remettre par le pupitre)"].filter(Boolean).join(" — "),
      };
    }
    return { statut: ergebnis.statut, lu, grund: ergebnis.grund || "" };
  },


  // ----------------------------------------------------------
  //  S131 · Baustellen-Postfach › 📎 Tankbeleg hochladen (depot direct)
  //
  //  Le seul geste d ECRITURE que le Postfach ouvre au profil Kraftstoff :
  //  DARF_TANK le nomme, DARF_LN, DARF_RECH et DARF_FOTO l excluent. Le
  //  panneau ne lui rend donc qu UN mode (« ⛽ Tankbeleg »), et c est une
  //  preuve en soi : on la relit.
  //
  //  Le fichier passe par le `<input type=file>` cache du panneau, servi
  //  directement (uploadFile) : c est la meme porte que le clic sur
  //  « 📎 Tankbeleg hochladen » declenche, sans passer par le selecteur de
  //  fichiers du systeme, que personne ne peut piloter.
  //
  //  Deux portes jouent a la suite (tankbelegDirektAnlegen puis
  //  tankbelegMehrfachZuordnen) et l ecran ne redit le fait qu a la fin : la
  //  ligne parait dans « ⛽ KRAFTSTOFF & TANKBELEGE » avec son montant et sa
  //  note. C est cette ligne qu on attend, jamais le toast seul.
  // ----------------------------------------------------------
  "kraftstoff-postfach-hochladen": async (page, o) => {
    const wo = await zumPostfach(page, o);
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };

    const gewaehlt = await baustelleWaehlen(page, baustelleName("B01"));
    if (!gewaehlt.ok) return { statut: "BLOCKED", lu: gewaehlt, grund: `le dossier du chantier : ${gewaehlt.grund}` };
    await warten(2000);

    const panneau = await bisWahr(() => depotLesen(page), (x) => !!x && !!x.dateiEingabe, 25);
    if (!panneau.wert) {
      return { statut: "BLOCKED", lu: { gewaehlt },
        grund: "le panneau « ➕ DOKUMENT HINZUFÜGEN » n est pas rendu : kannSchreiben est faux"
          + " (updateWeek absent, ou darfSchreiben(\"dateien\", kraftstoff) refuse)" };
    }
    const p = panneau.wert;
    // Le mode « ⛽ Tankbeleg » : seul mode ouvert a ce profil, et deja actif.
    const modeTank = (p.modi || []).find((m) => m.label.startsWith("⛽"));
    if (!modeTank) {
      return { statut: "BLOCKED", lu: p,
        grund: `le panneau ne propose pas le mode « ⛽ Tankbeleg » (modes rendus : ${JSON.stringify((p.modi || []).map((m) => m.label))})` };
    }
    if (!modeTank.aktiv) {
      await ev(page, () => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sek = [...document.querySelectorAll("section.sec")]
          .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
        const b = sek ? [...sek.querySelectorAll(".seg button")].find((x) => n(x.innerText).startsWith("⛽")) : null;
        if (b) b.click();
      });
      await warten(700);
    }
    const nachModus = await depotLesen(page);
    if (!nachModus || !nachModus.ziel) {
      return { statut: "BLOCKED", lu: { p, nachModus }, grund: "le panneau ne rend pas la pastille de cible « 🎯 n Baustelle(n) »" };
    }
    const zielZahl = Number((/(\d+)/.exec(nachModus.ziel.text) || [])[1] || 0);
    if (!zielZahl) {
      return { statut: "BLOCKED", lu: nachModus,
        grund: `aucune cible pour l Einsatzzeitraum propose : « ${nachModus.ziel.text} » (${nachModus.ziel.titel || "sans motif"})` };
    }

    const vorher = await tankbelegeLesen(page);
    if (!vorher) return { statut: "BLOCKED", lu: nachModus, grund: "la section « ⛽ KRAFTSTOFF & TANKBELEGE » du dossier n est pas rendue" };
    const schonDa = vorher.zeilen.filter((z) => z.text.includes(MARKE)).length;

    // Le montant et la note : la note porte le tampon du lancement, c est par
    // elle qu on retrouvera CETTE piece et aucune autre.
    const felder = await ev(page, ({ betrag, note }) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
      if (!sek) return { ok: false, grund: "panneau absent" };
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      const bel = sek.querySelector("input.num.w-betrag");
      const not = [...sek.querySelectorAll("input.inp.w-text")].filter((x) => x.type !== "file").pop();
      if (!bel) return { ok: false, grund: "le champ « Betrag (€) » (input.num.w-betrag) est absent" };
      bel.focus(); setter.call(bel, String(betrag)); bel.dispatchEvent(new Event("input", { bubbles: true }));
      if (not) { not.focus(); setter.call(not, String(note)); not.dispatchEvent(new Event("input", { bubbles: true })); }
      return { ok: true, betrag: bel.value, note: not ? not.value : null, notizFeld: !!not };
    }, { betrag: String(TEMOIN_BETRAG).replace(".", ","), note: MARKE });
    if (!felder.ok) return { statut: "BLOCKED", lu: { nachModus, felder }, grund: `les champs du Tankbeleg : ${felder.grund}` };

    const pfad = temoinSchreiben();
    //  LE RANG DE L ENTREE DE FICHIER, PAS LA PREMIERE VENUE. L ecran peut
    //  porter d autres `input[type=file]` (apercu, importateur) : on demande a
    //  la page LEQUEL appartient au panneau « ➕ », et on sert celui-la.
    const rangDatei = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "➕");
      if (!sek) return -1;
      const alle = [...document.querySelectorAll('input[type="file"]')];
      return alle.findIndex((x) => sek.contains(x));
    });
    const eingaben = await page.$$('input[type="file"]');
    const eingabe = rangDatei >= 0 ? eingaben[rangDatei] : null;
    if (!eingabe) {
      return { statut: "BLOCKED", lu: { nachModus, felder, dateiEingaben: eingaben.length, rangDatei },
        grund: "le <input type=file> du depot (BaustellenPostfach.jsx : tbFile, cache dans la section « ➕ ») est introuvable a l ecran" };
    }
    await eingabe.uploadFile(pfad);

    // On attend LA LIGNE, jamais le toast seul : deux portes jouent a la suite.
    const nach = await bisWahr(
      async () => {
        const t = await tankbelegeLesen(page);
        if (!t) return null;
        const meine = t.zeilen.filter((z) => z.text.includes(MARKE));
        return { t, meine };
      },
      (x) => x && x.meine.length > schonDa, 90, 1500);
    const toasts = await toastsSammeln(page, 4);
    const schreib = await schreibungenAbwarten(page, 240);

    if (!nach.ok) {
      return { statut: "FAIL",
        lu: { vorher, nachher: nach.wert ? nach.wert.t : null, felder, ziel: nachModus.ziel, toasts: toasts.alle, schreib, datei: { pfad, name: TEMOIN_NAME } },
        grund: `le Tankbeleg de ${String(TEMOIN_BETRAG).replace(".", ",")} € marque « ${MARKE} » n apparait pas dans « ⛽ KRAFTSTOFF & TANKBELEGE » apres 90 s`
          + (toasts.fehler.length ? ` — l ecran a dit : ${toasts.fehler.map((x) => x.text).join(" / ")}` : "") };
    }
    const meine = nach.wert.meine[nach.wert.meine.length - 1];
    //  ON COMPARE DES NOMBRES, PAS DES CHAINES.
    //  La ligne est ecrite par le `eur` local du Postfach :
    //  `toLocaleString(activeLocale(), …) + " €"`. La virgule decimale n est
    //  garantie que pour une locale qui en emploie une ; sous une locale a
    //  point, la ligne rend « 42.50 € » et `hatBetrag` — qui cherche
    //  litteralement « 42,50 » suivi d un blanc et d un € — rendait FAIL en
    //  accusant l application d avoir mal enregistre un montant parfaitement
    //  enregistre. C est la forme que la maison a deja payee trois fois : « un
    //  format qui ne colle pas se lit comme une absence ». `zahl` lit les deux
    //  ecritures ; `hatBetrag` ne sert plus qu a la redaction du rapport.
    const gelesenerBetrag = zahl(meine.betrag);
    const betragStimmt = gelesenerBetrag != null && Math.abs(gelesenerBetrag - TEMOIN_BETRAG) < 0.005;
    const komma = hatBetrag(meine.betrag, TEMOIN_BETRAG) || hatBetrag(meine.text, TEMOIN_BETRAG);
    if (!betragStimmt) {
      return { statut: "FAIL", lu: { zeile: meine, gelesen: gelesenerBetrag, nachher: nach.wert.t, toasts: toasts.alle },
        grund: `la ligne du Tankbeleg parait mais son montant ne vaut pas ${TEMOIN_BETRAG.toFixed(2)} €`
          + ` (lu a l ecran : « ${meine.betrag} », compris comme ${gelesenerBetrag == null ? "rien" : gelesenerBetrag})` };
    }

    return {
      statut: "PASS",
      lu: {
        baustelle: nachModus.ziel.text,
        ziele: nachModus.ziel.titel,
        zeitraum: (nachModus.zeitraum || []).filter((z) => z.art !== "file").map((z) => z.wert),
        modi_angeboten: (nachModus.modi || []).map((m) => m.label),
        nur_tankbeleg: (nachModus.modi || []).length === 1,
        datei: { name: TEMOIN_NAME, octets: PNG_1PX.length },
        gesetzt: felder,
        zeile: meine,
        betrag: { erwartet: TEMOIN_BETRAG, gelesen: gelesenerBetrag, wie_geschrieben: meine.betrag, schreibweise_mit_komma: komma },
        tankbelege_vorher: vorher.anzahl, tankbelege_nachher: nach.wert.t.anzahl,
        kpis_nachher: nach.wert.t.kpis,
        chip_kraftstoff: nach.wert.t.chip,
        toasts: toasts.alle.map((t) => `${t.typ}:${t.text}`),
        schreibungen: schreib,
        marke: MARKE,
        bleibt: "cette piece est retiree par la fonction suivante (kraftstoff-postfach-entfernen) ; elle n appartient a aucune Anfrage de la campagne",
      },
    };
  },

  // ----------------------------------------------------------
  //  S131 · Baustellen-Postfach › 🗑 Tankbeleg entfernen
  //
  //  Le point 7 de l en-tete dit pourquoi seule la variante DIREKT est jouee.
  //  La fiche insiste sur un point precis (correctif A2-13 du 04.09) : la
  //  boite de confirmation DIT LEQUEL des deux gestes va avoir lieu, jamais le
  //  meme mot pour les deux. On relit donc le texte de la boite AVANT de
  //  confirmer, et CE QU ON Y LIT DECIDE : la boite qui nomme la Zuordnung
  //  levee sur une piece deposee direkt est refermee et rend FAIL ; celle qui
  //  ne nomme ni l un ni l autre est refermee et rend BLOCKED. On ne confirme
  //  pas un retrait dont on n a pas lu la portee.
  //
  //  Le bord que la fiche signale comme « a corriger » (le mot
  //  « unwiderruflich » alors que la piece part au Papierkorb) a ete corrige
  //  depuis : la boite parle desormais du Papierkorb. `lu` porte le texte
  //  exact, pour que le pupitre voie lequel des deux etats le staging sert.
  // ----------------------------------------------------------
  "kraftstoff-postfach-entfernen": async (page, o) => {
    const wo = await zumPostfach(page, o);
    if (!wo.ok) return { statut: "BLOCKED", lu: wo.lu || wo.nav || null, grund: wo.grund };
    const gewaehlt = await baustelleWaehlen(page, baustelleName("B01"));
    if (!gewaehlt.ok) return { statut: "BLOCKED", lu: gewaehlt, grund: `le dossier du chantier : ${gewaehlt.grund}` };
    await warten(2000);

    let vorher = await bisWahr(() => tankbelegeLesen(page), (x) => !!x, 25);
    if (!vorher.wert) return { statut: "BLOCKED", lu: null, grund: "la section « ⛽ KRAFTSTOFF & TANKBELEGE » du dossier n est pas rendue" };
    let meine = vorher.wert.zeilen.filter((z) => z.text.includes(MARKE));
    //  LA PIECE QUE LA RECETTE A FABRIQUEE SE REPREND LA OU ELLE EST.
    //  Si le depot a atterri ailleurs (dossier renomme, liste servie dans un
    //  autre ordre), l abandonner laisserait 42,50 € dans les Kosten
    //  Kraftstoff d un chantier VT2609 — un montant que l oracle n attend pas.
    //  On BALAYE donc les autres dossiers, EN LECTURE, a la recherche de la
    //  seule marque de ce lancement. Aucun autre Beleg n est touche.
    let gesucht = null;
    if (!meine.length) {
      const liste = await baustellenListe(page);
      const besucht = [];
      for (let i = 0; liste && i < liste.length && i < 40; i++) {
        const w = await baustelleNachRang(page, i);
        if (!w.ok) continue;
        await warten(1400);
        const t = await bisWahr(() => tankbelegeLesen(page), (x) => !!x, 12);
        const treffer = t.wert ? t.wert.zeilen.filter((z) => z.text.includes(MARKE)) : [];
        besucht.push({ dossier: w.gewaehlt, tankbelege: t.wert ? t.wert.anzahl : null, marke: treffer.length });
        if (treffer.length) { vorher = t; meine = treffer; gesucht = { gefunden: true, dossier: w.gewaehlt, besucht }; break; }
      }
      if (!gesucht) gesucht = { gefunden: false, besucht };
    }
    if (!meine.length) {
      return { statut: "BLOCKED", lu: { tankbelege: vorher.wert.anzahl, zeilen: vorher.wert.zeilen.slice(0, 5), gesucht },
        grund: `aucune ligne marquee « ${MARKE} » dans le dossier, ni dans aucun autre dossier du selecteur :`
          + " la piece temoin n a pas ete deposee"
          + " (la fonction kraftstoff-postfach-hochladen doit avoir joue avant, dans le MEME lancement)."
          + " Aucune piece de la campagne n est retiree a la place : le cas « Beleg d une Anfrage MA » reste au pupitre (§7 de l en-tete du lot)" };
    }
    const ziel = meine[meine.length - 1];
    if (!ziel.hatPapierkorb) {
      return { statut: "BLOCKED", lu: ziel,
        grund: "la ligne du Tankbeleg ne porte pas le bouton 🗑 : DARF_TANK ou le droit d ecriture « dateien » manque a ce profil" };
    }

    const klick = await tankbelegLoeschenKlick(page, ziel.i);
    if (!klick.ok) return { statut: "BLOCKED", lu: { ziel, klick }, grund: `le bouton 🗑 : ${klick.grund}` };

    const da = await boxAbwarten(page, 12);
    if (!da.ok) {
      return { statut: "FAIL", lu: { ziel, klick },
        grund: "le 🗑 a ete clique et aucune boite de confirmation (.modal-bg .modal.frage-box) ne s ouvre : le retrait se ferait sans question" };
    }
    const box = await boxLesen(page);
    // La boite doit NOMMER le cas direkt (la piece part avec son fichier), pas
    // le cas de la simple Zuordnung levee. Les deux mots qui les separent sont
    // « Papierkorb » (ou « unwiderruflich », le texte d avant le 04.09) d un
    // cote, « Zuordnung … aufgehoben » de l autre.
    const direktWort = /Papierkorb|unwiderruflich|vollständig gelöscht/i.test(box ? box.details : "");
    const zuordnungWort = /nur die Zuordnung/i.test(box ? box.details : "");
    const betragInBox = box ? hatBetrag(box.text, TEMOIN_BETRAG) : false;
    const zumachen = () => ev(page, () => {
      const b = document.querySelector(".modal-bg .modal.frage-box .m-actions .btn-ghost");
      if (b) { b.click(); return true; }
      return false;
    });

    if (!box || !box.okFrei) {
      await zumachen();
      return { statut: "FAIL", lu: { ziel, box },
        grund: "la boite de confirmation s ouvre mais son bouton de confirmation reste ferme" };
    }
    //  ON NE CONFIRME PAS UNE SUPPRESSION DONT ON N A PAS LU LA PORTEE.
    //  L en-tete du lot (point 7) promet que la boite est RELUE pour verifier
    //  qu elle nomme le cas direkt — le correctif A2-13 du 04.09 tient a ce
    //  que les deux branches ne partagent jamais le meme mot
    //  (BaustellenPostfach.jsx, `delTankbeleg`). Ces trois lectures ne
    //  partaient que dans `lu`, et `boxOk` confirmait quoi qu elles disent :
    //  les deux textes auraient pu redevenir un seul sans que rien ne rougisse.
    if (zuordnungWort) {
      await zumachen();
      return { statut: "FAIL", lu: { ziel, box, nennt_die_zuordnung: true },
        grund: "la boite nomme le cas « seule la Zuordnung est levee » alors que la piece visee est un Beleg DIREKT"
          + " depose par ce lancement : les deux branches ne disent plus laquelle va avoir lieu (correctif A2-13 du 04.09)."
          + " Rien n a ete confirme" };
    }
    if (!direktWort) {
      await zumachen();
      return { statut: "BLOCKED", lu: { ziel, box },
        grund: "la boite ne nomme NI le Papierkorb (cas direkt) NI la Zuordnung levee (cas Anfrage MA) :"
          + " le texte a change, ou le poste rend une autre langue que celle des deux motifs cherches."
          + " On ne confirme pas un retrait dont on n a pas lu la portee ; la boite a ete refermee et rien n a ete supprime" };
    }
    const bestaetigt = await boxOk(page);
    if (!bestaetigt) return { statut: "FAIL", lu: { ziel, box }, grund: "le bouton de confirmation de la boite n a pas pu etre clique" };

    // L EFFET : la ligne quitte le dossier, et le compteur des Tankbelege baisse.
    const nach = await bisWahr(
      async () => {
        const t = await tankbelegeLesen(page);
        if (!t) return null;
        return { t, meine: t.zeilen.filter((z) => z.text.includes(MARKE)) };
      },
      (x) => x && x.meine.length < meine.length, 90, 1500);
    const toasts = await toastsSammeln(page, 5);
    const schreib = await schreibungenAbwarten(page, 240);

    if (!nach.ok) {
      return { statut: "FAIL",
        lu: { ziel, box, vorher: vorher.wert.anzahl, nachher: nach.wert ? nach.wert.t.anzahl : null, toasts: toasts.alle, schreib },
        grund: `la confirmation a ete donnee mais la ligne « ${MARKE} » est toujours dans « ⛽ KRAFTSTOFF & TANKBELEGE » apres 90 s`
          + (toasts.fehler.length ? ` — l ecran a dit : ${toasts.fehler.map((x) => x.text).join(" / ")}` : "") };
    }

    return {
      statut: "PASS",
      lu: {
        zeile_entfernt: { wer: ziel.wer, betrag: ziel.betrag, note: ziel.note },
        box: {
          kopf: box.kopf, text: box.text, details: box.details, okLabel: box.okLabel,
          nennt_den_fall_direkt: direktWort,
          nennt_die_zuordnung: zuordnungWort,
          betrag_in_der_box: betragInBox,
        },
        dossier_gesucht: gesucht,
        tankbelege_vorher: vorher.wert.anzahl,
        tankbelege_nachher: nach.wert.t.anzahl,
        kpis_nachher: nach.wert.t.kpis,
        chip_kraftstoff: nach.wert.t.chip,
        toasts: toasts.alle.map((t) => `${t.typ}:${t.text}`),
        schreibungen: schreib,
        nicht_gespielt: "la seconde variante (Beleg issu d une Anfrage MA : seule la Zuordnung est levee) detacherait de l argent"
          + " que l oracle attend sur un chantier de la campagne ; elle reste au pupitre (ordre du 13.09)",
      },
    };
  },

  // ----------------------------------------------------------
  //  S131 · Fuhrpark (onze ecrans, dont Kfz-Kosten) — Nur-Lesen
  //
  //  Wortlaut 24.07 (23) : « le kraftstoff manager doit avoir completement
  //  acces au fuhrpark en mode lesen uniquement nur ». Deux faits a prouver, et
  //  ils ne se prouvent pas au meme endroit :
  //   ① les ONZE ecrans sont ATTEINTS (la lecture est complete, pas partielle) ;
  //   ② rien n y est ecrivable — et cela se lit sur `fieldset[disabled]`, sur
  //      le bandeau « 👁 » et sur `:disabled` des controles, JAMAIS sur
  //      l attribut `disabled` que le fieldset ne pose pas (point 4 de
  //      l en-tete). LES TROIS SONT DES CRITERES : un ecran sans bandeau rougit,
  //      et un ecran dont un controle repond encore DANS l enveloppe du module
  //      rougit aussi — c est ainsi qu on voit une commande sortie du fieldset.
  //      Le perimetre juge est cette enveloppe (le div qui porte le bandeau et
  //      le fieldset), jamais la page entiere : la barre de la maison vit
  //      dehors et ses boutons ont le droit de repondre.
  //      Sur Kfz-Kosten, le bouton « ＋ Kfz-Kosten » est visible :
  //      on le CLIQUE, et on prouve qu il ne se passe rien — aucun formulaire
  //      ne s ouvre. C est la mesure de l EFFET, pas du clic.
  // ----------------------------------------------------------
  "kraftstoff-fuhrpark-lecture": async (page, o) => {
    const ECRANS = [
      ["Fahrzeugliste", "fzliste"],
      ["Auto ↔ Mitarbeiter", "fzzuord"],
      ["Übergabe-Protokolle", "fzprotokoll"],
      ["Fahrzeugpostfach", "fzpostfach"],
      ["Führerscheine", "fzfuehrerschein"],
      ["ADAC", "fzadac"],
      ["TÜV & Wartung", "fzwartung"],
      ["Ereignisse", "fzereignis"],
      ["Fahrten je Fahrzeug", "fzfahrten"],
      ["Versicherung", "fzversicherung"],
      ["Kfz-Kosten", "fzkosten"],
    ];
    const gesehen = [];
    for (const [eintrag, vue] of ECRANS) {
      const nav = await naviZu(page, o, "FUHRPARK", eintrag, { vue });
      if (!nav.ok) { gesehen.push({ eintrag, vue, erreicht: false, grund: nav.grund || "?" }); continue; }
      const lu = await bisWahr(() => fuhrparkLesen(page), (x) => !!x && (x.fieldset || x.steuerung > 0), 25);
      gesehen.push({
        eintrag, vue, erreicht: true,
        bandeau: lu.wert ? lu.wert.bandeau : null,
        fieldset: !!(lu.wert && lu.wert.fieldset),
        steuerung: lu.wert ? lu.wert.steuerung : null,
        inert: lu.wert ? lu.wert.inert : null,
        attributDisabled: lu.wert ? lu.wert.attributDisabled : null,
        bereichSteuerung: lu.wert ? lu.wert.bereichSteuerung : null,
        bereichInert: lu.wert ? lu.wert.bereichInert : null,
        bereichWach: lu.wert ? lu.wert.bereichWach : null,
        sektionen: lu.wert ? lu.wert.sektionen : null,
        zeilen: lu.wert ? lu.wert.zeilen : null,
      });
      await warten(250);
    }
    const erreicht = gesehen.filter((x) => x.erreicht);
    const fehlend = gesehen.filter((x) => !x.erreicht);
    if (fehlend.length) {
      return { statut: "BLOCKED", lu: { gesehen },
        grund: `${fehlend.length} ecran(s) du groupe FUHRPARK ne sont pas atteints : ${fehlend.map((x) => `${x.eintrag} (${x.grund})`).join(" · ")}` };
    }
    const ohneBandeau = erreicht.filter((x) => !x.bandeau);
    const ohneFieldset = erreicht.filter((x) => !x.fieldset);
    if (ohneFieldset.length) {
      return { statut: "FAIL", lu: { gesehen },
        grund: `${ohneFieldset.length} ecran(s) du Fuhrpark ne sont PAS enveloppes dans <fieldset disabled> : ${ohneFieldset.map((x) => x.eintrag).join(", ")}`
          + " — le profil pourrait y ecrire alors que la regle le lui refuse" };
    }
    //  LA PRESENCE DU FIELDSET NE PROUVE PAS QU IL COUVRE TOUT.
    //  `bereichInert` etait compte puis jete : un ecran dont une commande vit
    //  DANS l enveloppe du module mais HORS du fieldset repondait encore, et
    //  rien ne rougissait. C est le second des deux faits que l en-tete promet.
    const teilweise = erreicht.filter((x) => (x.bereichSteuerung || 0) > 0 && x.bereichInert < x.bereichSteuerung);
    if (teilweise.length) {
      return { statut: "FAIL", lu: { gesehen },
        grund: `${teilweise.length} ecran(s) du Fuhrpark portent des controles qui repondent encore malgre le <fieldset disabled> : `
          + teilweise.map((x) => `${x.eintrag} ${x.bereichInert}/${x.bereichSteuerung}`).join(" · ")
          + " — le fieldset ne couvre pas tout ce que l enveloppe du module rend" };
    }
    //  Le bandeau « 👁 » est la TROISIEME etape de la fiche, pas une remarque :
    //  c est la seule phrase qui DIT a l homme pourquoi rien ne repond.
    if (ohneBandeau.length) {
      return { statut: "FAIL", lu: { gesehen },
        grund: `${ohneBandeau.length} ecran(s) du Fuhrpark ne portent pas le bandeau « 👁 Nur-Lese-Zugriff » : `
          + ohneBandeau.map((x) => x.eintrag).join(", ")
          + " — l ecran est inerte sans dire pourquoi" };
    }

    // ---- Kfz-Kosten : le bouton visible et pourtant inerte, mesure par l EFFET.
    const nav = await naviZu(page, o, "FUHRPARK", "Kfz-Kosten", { vue: "fzkosten" });
    if (!nav.ok) return { statut: "BLOCKED", lu: { gesehen }, grund: `retour sur « Kfz-Kosten » : ${nav.grund || "?"}` };
    await warten(1200);
    const kosten = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = document.querySelector(".content") || document.body;
      const sek = [...c.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "💶");
      if (!sek) return null;
      const b = [...sek.querySelectorAll(".sec-h button")].find((x) => n(x.innerText).startsWith("＋"));
      return {
        titel: n((sek.querySelector(".sec-t") || {}).innerText),
        summen: [...sek.querySelectorAll(".kf-lt-betraege .kf-lt-b")].map((x) => n(x.innerText)).slice(0, 8),
        zeilen: sek.querySelectorAll("tbody tr").length,
        knopf: b ? {
          text: n(b.innerText),
          // La difference qui compte : l attribut n est PAS pose, l etat l est.
          attributDisabled: b.disabled === true,
          wirklichInert: b.matches(":disabled"),
          sichtbar: (() => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; })(),
        } : null,
        formularVorher: !!sek.querySelector(".kf-item.blau"),
      };
    });
    if (!kosten || !kosten.knopf) {
      return { statut: "FAIL", lu: { gesehen, kosten },
        grund: "l ecran « KFZ-KOSTEN » ne rend pas le bouton « ＋ Kfz-Kosten » que la fiche decrit comme visible et grise" };
    }
    // On CLIQUE quand meme, et on mesure que rien ne s ouvre.
    await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "💶");
      const b = sek ? [...sek.querySelectorAll(".sec-h button")].find((x) => n(x.innerText).startsWith("＋")) : null;
      if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
    });
    await warten(1800);
    const nachKlick = await ev(page, () => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "💶");
      return {
        formular: !!(sek && sek.querySelector(".kf-item.blau")),
        speichern: !!(sek && [...sek.querySelectorAll("button")].some((b) => n(b.innerText) && b.classList.contains("btn-prim"))),
      };
    });
    const toasts = await toastsSammeln(page, 3);
    if (nachKlick.formular) {
      return { statut: "FAIL", lu: { gesehen, kosten, nachKlick },
        grund: "le clic sur « ＋ Kfz-Kosten » a OUVERT le formulaire de saisie : l ecran du Fuhrpark n est pas inerte pour ce profil" };
    }

    const parc = gesehen.find((x) => x.vue === "fzliste");
    return {
      statut: "PASS",
      lu: {
        ecrans: gesehen.length,
        atteints: erreicht.length,
        ohne_bandeau: ohneBandeau.map((x) => x.eintrag),
        bandeau: (erreicht.find((x) => x.bandeau) || {}).bandeau,
        fieldset_partout: true,
        bandeau_partout: true,
        alles_inert_im_bereich: true,
        parc: parc ? { sektionen: parc.sektionen, zeilen: parc.zeilen, controles: parc.steuerung, inertes: parc.inert } : null,
        kfz_kosten: {
          titel: kosten.titel, summen: kosten.summen, zeilen: kosten.zeilen,
          knopf: kosten.knopf,
          nach_klick_kein_formular: !nachKlick.formular,
          toasts: toasts.alle.map((t) => t.text),
        },
        detail: gesehen.map((x) => ({
          eintrag: x.eintrag, fieldset: x.fieldset,
          controles: x.steuerung, inertes: x.inert, attribut_disabled: x.attributDisabled,
          im_bereich: x.bereichSteuerung, im_bereich_inertes: x.bereichInert,
        })),
        keine_spur: "la fiche le dit : le Fuhrpark ne sait pas que Kraftstoff a regarde ; aucune cloche, aucun Verlauf, rien a relire ailleurs",
      },
    };
  },
};
