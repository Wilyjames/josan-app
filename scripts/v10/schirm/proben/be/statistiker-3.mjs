// ============================================================
//  BLOC BE · statistiker · lot 3 — 9 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S157  statistiker-eigene-kosten-loeschen  Kostenmodell › Eigene Kosten löschen (→ Papierkorb)
//   S157  statistiker-eigene-kosten-wiederherstellen  Kostenmodell › Eigene Kosten wiederherstellen
//   S158  statistiker-remontees  Kostenmodell › Remontées aus den Abteilungen (lecture)
//   S158  statistiker-defizit  Defizit-Analyse › choisir une Baustelle et lire les Maßnahmen chiffrées
//   S158  statistiker-finanzen-rechnung  Kosten & Erlöse (Finanzen) › Rechnungs-Nr. am Kasten setzen / manuelle Rechnung erfassen
//   S159  statistiker-bilanz  Wochenbilanz › lire les neuf blocs (dont le bloc 04, Kraftstoff en euros)
//   S159  statistiker-projekte-lecture  Projekte & Nachträge › lecture seule
//   S159  statistiker-mitteilungen  Mitteilungen › un onglet sans sujet assigné
//   S160  statistiker-socle-lecture  Wochenplan, Baustellen-Postfach, Datencenter › lecture seule (le socle STATS_BASE)
// ============================================================
//
//  SEPT ECRANS, ET DEUX SEULS PORTENT UNE ECRITURE.
//
//  Ce lot est le bout de la carte du Statistiker : deux gestes d argent
//  (supprimer une position de cout, la ramener de la corbeille) et sept
//  fonctions qui se LISENT — une remontee, une analyse, un bilan, un
//  dossier de projets verrouille, un onglet vide par construction, et le
//  socle commun `STATS_BASE`. Les ecrans vivent dans quatre endroits :
//   · `StatistikBereich.jsx` (vues `statkosten` et `defizit`, groupe de menu
//     « STATISTIK ») pour les quatre premieres ancres ;
//   · `src/legacy/App.jsx` pour la Wochenbilanz (`bilanz`), les Finanzen
//     (`finanzen`), les Mitteilungen (`msgs`) et le Wochenplan (`plan`) ;
//   · `ProjekteBereich.jsx` (vue `projekte`) ;
//   · `BaustellenPostfach.jsx` et `DatencenterView.jsx` pour les deux
//     dernieres vues du socle.
//
//  ON VISE LE PICTOGRAMME ET LA CLASSE, JAMAIS LE LIBELLE. Tous les titres
//  de section et tous les libelles de bouton passent par `tt()` : un poste
//  laisse dans une autre langue (Wortlaut n°208, `josan:anzeige`) rendrait
//  « PAPIERKORB », « Wiederherstellen » ou « Defizitär » en turc, et la
//  recette chercherait un mot qui n existe plus. Les pictogrammes de
//  `.sec-n` (➕ 📋 🗑 ↗ 🚨 🔎 et les chiffres 01 a 09 de la Wochenbilanz) ne
//  se traduisent pas, et les boutons se distinguent par leur CLASSE :
//      `.st-actions button.btn.ghost.sm` = « Löschen » (carte 📋)
//      `.st-actions button.btn.ok.sm`    = « ↩ Wiederherstellen » (carte 🗑)
//      `.frage-box .m-actions button.btn-prim` = le OUI de la boite.
//
//  CE QUE CE LOT ECRIT DANS LE MONDE, ET SOUS QUEL NOM.
//  Les deux ancres de la corbeille ne touchent QUE des positions que la
//  recette a fabriquees elle-meme, a 1,00 €, sous deux noms qui n
//  appartiennent qu a elle :
//      « BE-ST3 Loeschen »   — l ancre `…-loeschen` la met a la corbeille et
//                              l y laisse (c est l etat que la fiche annonce
//                              dans « Et ensuite ») ;
//      « BE-ST3 Zurueck »    — l ancre `…-wiederherstellen` la met a la
//                              corbeille puis la ramene ; elle finit dans
//                              📋 EIGENE KOSTEN, comme avant le geste.
//  Aucune des 63 positions de cout de la campagne VT2609 n est supprimee,
//  ramenee, ni meme ouverte : les cartes du monde se lisent, jamais plus.
//
//  ET CES DEUX POSITIONS NE SE POSENT SUR AUCUN CHANTIER. Elles se
//  fabriquent « — Pauschal / global — » (aucune Baustelle) et
//  « nicht umlegen » : `wirkungFuer` rend alors « nicht_umlegen » et pas un
//  centime n entre dans les `kosten`, le `gewinn`, la `marge`, le tableau
//  « Kostenposten vs mediane » ni la colonne Kosten de Rentabilität je
//  Baustelle. Elles etaient auparavant posees en « direkt » SUR une
//  Baustelle de la campagne : la recette ne detruisait rien, mais elle
//  decalait durablement un chiffre que d autres ancres du lauf mesurent —
//  ce qui est la meme faute, plus lente. « BE-ST3 Zurueck » reste donc en
//  place apres le lot, et c est sans consequence sur aucun compte.
//
//  Les sept autres ancres n ecrivent RIEN du tout — leurs seules traces
//  sont la selection d une Baustelle dans le `sessionStorage` de l onglet
//  (`statistik:defizit:baustelle`) et le choix d une semaine dans le
//  selecteur de la Wochenbilanz, deux etats d affichage qui ne quittent pas
//  le poste.
//
//  CHAQUE ANCRE SE REJOUE SEULE. Les deux ancres d argent retrouvent leur
//  position par son nom, dans 📋 ou dans 🗑, et la refabriquent quand elle
//  manque ; elles remettent d abord leur objet dans l etat que leur geste
//  exige (une position a la corbeille se ramene avant d etre supprimee a
//  nouveau). ET SI UN REJEU A LAISSE UN HOMONYME — une session perdue entre
//  la fabrication et le geste — la precondition s ARRETE et le nomme :
//  choisir a l aveugle entre deux cartes du meme nom ferait porter le geste
//  sur l une et la relecture sur l autre. Le compte se fait par nom exact,
//  jamais sur le prefixe « BE-ST3 » : apres un lot entier, « Loeschen » dort
//  dans 🗑 pendant que « Zurueck » vit dans 📋, et c est l etat normal.
//
//  L ANCRE QUI RESTE BLOQUEE, ET POURQUOI CE N EST PAS UN DEFAUT.
//  `statistiker-finanzen-rechnung` ne se joue PAS. Ses deux voies d ecriture
//  (`setKasten` pour le champ « Rechnungs-Nr. (Kasten) », `add` pour la
//  saisie manuelle) appellent toutes deux `reSync` (App.jsx l.11676-11681),
//  qui RECALCULE le drapeau « RE » de CHAQUE jour du Kasten a partir des
//  seules factures qui le couvrent : un jour dont la croix RE ne serait pas
//  adossee a une facture la perd, et le retrait de notre propre saisie ne la
//  rend pas. Le code le dit lui-meme : « Consequence assumee : une croix RE
//  posee a la main sans aucune facture derriere ne survit pas a une saisie
//  de facture sur ce bloc ». Les Kasten de la campagne portent quatorze
//  jours de croix RE posees par le module LN ; une recette ne peut ni les
//  photographier depuis cet ecran (le Statistiker n a pas la vue `ln`), ni
//  les reposer si le recalcul les emportait. L ancre atteint donc l ecran,
//  RELIT tout ce que la fiche nomme (l onglet « Baustellen », la carte d un
//  Kasten, le champ du numero, la pastille du registre, le formulaire
//  manuel replie) et rend BLOCKED en nommant precisement ce qui manque :
//  non pas une porte absente, mais l impossibilite de defaire.
//
//  LES MONTANTS ET LES DATES. `eur()` ecrit « 1,00 € » avec un blanc
//  INSECABLE devant l euro : `String.includes("1,00 €")` ne le lit pas.
//  Mais chercher « 1,00 € » SANS FRONTIERE ne vaut guere mieux sur un
//  montant de 1 : la chaine accroche aussi la fin de « 21,00 € » et de
//  « 1 001,00 € ». Ce lot lit donc ses montants avec `betragGenau`, qui
//  exige que le caractere precedent ne soit ni un chiffre ni un separateur.
//  Et `dateLabel` ecrit l annee sur DEUX chiffres sur les cartes de cout
//  (« 07.10.26 ») : aucun verdict de ce lot ne repose sur une date lue en
//  toutes lettres, les dates ne sont que RAPPORTEES dans `lu`.
//
//  LA PREUVE DE GARDE. Le Statistiker n a pas la vue `verlauf` (roles.js
//  l.210) : les lignes de journal que les fiches nomment
//  (`eigene_kosten_geloescht`, `eigene_kosten_wiederhergestellt`) ne peuvent
//  pas etre relues a l ecran sous ce compte. La preuve, ici, est l etat de
//  l ecran APRES RECHARGEMENT : c est lui, et lui seul, qui distingue
//  « React affiche » de « le serveur a garde ».
// ============================================================
import {
  warten, schreibungenAbwarten, zahl,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
// CLAUSE 459 — le selecteur de la maison : il lit la FORME de la liste de
// choix et joue le geste de cette forme, en le NOMMANT dans son verdict.
import { wocheSetzen, waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : les listes de `.st-form` sont des JosanWahl
// (StatistikBereich.jsx l.1360 a l.1480) ; `f.querySelectorAll("select")`
// rendait une liste vide et la position ne se fabriquait plus. Meme
// conversion que be/statistiker-1 : Kategorie par son rang dans
// EIGEN_KATEGORIEN (statistik/logic.js l.1520) ; Baustelle « » = le rang 0,
// « — Pauschal / global — » (l.1404), sinon le nom exact ; Verteilung par
// le rang de sa Wirkung dans KOSTEN_WIRKUNG (l.186), relue au pictogramme.
const ST3_EIGEN_KATEGORIEN = ["steuern", "psa_kleidung", "verpflegung", "ausbildung", "leasing", "material", "fremdleistung", "verwaltung", "frei"];
const ST3_WIRKUNG_REGEL = ["pro_kopf_tag", "umsatzanteil", "schichtenanteil", "gleichverteilung", "direkt", "aufteilen", "nicht_umlegen"];
const ST3_WIRKUNG_IC = ["⚖", "📊", "🔢", "🟰", "🎯", "✂", "∅"];
const ST3_FORM = (i) => ({ innerhalb: ".st-form", index: i });
const st3FormJw = (page) => page.evaluate(() => {
  const f = document.querySelector(".st-form");
  return !!(f && !f.querySelector("select") && f.querySelector(".jw-knopf"));
});

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;

/** Les pictogrammes des sections (jamais traduits, contrairement aux titres). */
const SEK = {
  erfassen: "➕",      // EIGENE KOSTEN ERFASSEN (vue statkosten)
  eigene: "📋",        // EIGENE KOSTEN (vue statkosten)
  papierkorb: "🗑",    // PAPIERKORB — GELÖSCHTE EIGENE KOSTEN (vue statkosten)
  abteilungen: "↗",    // KOSTEN AUS DEN ABTEILUNGEN (vue statkosten)
  vorschlaege: "📥",   // KOSTEN-ZUORDNUNG — VORSCHLÄGE (vue statzuord)
  erledigt: "✅",      // BEREITS ZUGEORDNET (vue statzuord)
  uebersicht: "🚨",    // DEFIZIT — GESAMTÜBERSICHT (vue defizit)
  defizit: "🔎",       // DEFIZIT-ANALYSE (vue defizit)
};

/** Les onze ecrans du lot, par leur groupe de menu, leur entree et leur vue.
 *  L entree se traduit ; la vue, elle, est l identifiant unique du menu
 *  (`data-view`, pose dans App.jsx le 06.09) et sert de repli. */
const SCHIRM = {
  kosten: { gruppe: "STATISTIK", eintrag: "Kostenmodell", vue: "statkosten" },
  zuordnung: { gruppe: "STATISTIK", eintrag: "Kosten-Zuordnung", vue: "statzuord" },
  defizit: { gruppe: "STATISTIK", eintrag: "Defizit-Analyse", vue: "defizit" },
  rentab: { gruppe: "STATISTIK", eintrag: "Rentabilität je Baustelle", vue: "rentab" },
  finanzen: { gruppe: "STEUERUNG", eintrag: "Kosten & Erlöse", vue: "finanzen" },
  bilanz: { gruppe: "PLANUNG", eintrag: "Wochenbilanz", vue: "bilanz" },
  plan: { gruppe: "PLANUNG", eintrag: "Wochenplan", vue: "plan" },
  postfach: { gruppe: "PLANUNG", eintrag: "Baustellen-Postfach", vue: "postfach" },
  datencenter: { gruppe: "PLANUNG", eintrag: "Datencenter", vue: "datencenter" },
  projekte: { gruppe: "PROJEKTMANAGEMENT", eintrag: "Projekte & Nachträge", vue: "projekte" },
  msgs: { gruppe: "KOMMUNIKATION", eintrag: "Mitteilungen", vue: "msgs" },
};

/** Les deux positions que ce lot fabrique. Le prefixe les distingue des 63
 *  positions du monde : rien de ce que ces deux ancres suppriment ou
 *  ramenent n appartient a la campagne. 1,00 € : le geste doit etre
 *  lisible, l argent deplace doit etre negligeable. */
const POS_WEG = "BE-ST3 Loeschen";
const POS_ZURUECK = "BE-ST3 Zurueck";
const POS_PRAEFIX = "BE-ST3";
const POS_BETRAG = 1;
/** La categorie de la position fabriquee. « verwaltung » n est PAS un cout
 *  de paie (`lib/lohn.js#lohnMonatSperrtKosten`) : la garde du mois clos ne
 *  se pose donc pas sur elle, meme si sa date tombait en septembre. */
const POS_KATEGORIE = "verwaltung";
/** LA POSITION FABRIQUEE NE TOUCHE AUCUNE BAUSTELLE DU MONDE.
 *  Elle se pose « — Pauschal / global — » (l option de valeur vide du
 *  selecteur Baustelle, StatistikBereich.jsx l.1365) et sur la regle
 *  `nicht_umlegen` (`WIRKUNG_META.nicht_umlegen.regel`, logic.js l.197).
 *  `wirkungFuer` (logic.js l.240-254) rend alors « nicht_umlegen » : le
 *  montant n entre NI dans les `kosten` d un chantier, NI dans son `gewinn`,
 *  NI dans sa `marge`, NI dans le tableau « Kostenposten vs mediane » de la
 *  Defizit-Analyse, NI dans la colonne Kosten de Rentabilität je Baustelle.
 *  Avec « direkt » + une Baustelle nommee, c est exactement l inverse qui se
 *  produisait : 1,00 € restait colle a un vrai chantier que d autres ancres
 *  de la campagne mesurent. La porte accepte cette saisie sans Baustelle —
 *  `eigeneKostenFehler` (logic.js l.1587-1606) n en exige aucune, et
 *  `aufteilungFehler` ne mord que sur « aufteilen ». */
const POS_BAUSTELLE = "";
const POS_VERTEILUNG = "nicht_umlegen";

/** LE MOTIF EST LA SIGNATURE DU LOT, PAS UNE FORMALITE. Le champ « Grund »
 *  que les boites destructeurs exigent desormais devient la TRACE de ce geste
 *  dans le Verlauf et au pied des cartes : la marque du lot, l ancre jouee et
 *  LE JOUR de la campagne. C est ce qui permet a un tour suivant de retrouver
 *  SON propre geste au lieu d en poser un second — l idempotence que ces
 *  ancres viennent de recevoir se lit alors a l ecran, et pas seulement dans
 *  le code de la recette. La marque reste EN TETE de la phrase : le pied de
 *  carte peut couper la fin, jamais le debut. */
const GRUND = (was, g) => `BE-Lauf statistiker Los 3 · ${was} · ${tagVon(g)} · Nachweis der Funktion`;
/** Le fragment du motif que le pied de la carte de corbeille doit redire. Le
 *  reste de la phrase peut etre coupe par l ecran ; ces quatre mots, non. */
const GRUND_MARKE = "BE-Lauf statistiker Los 3";

/** « 1,00 € » se lit-il dans ce texte COMME UN MONTANT ENTIER ?
 *  `hatBetrag` du module commun cherche la chaine « 1,00 € » sans frontiere :
 *  elle accroche aussi la fin de « 21,00 € » et de « 1 001,00 € ». Sur un
 *  montant de 1, ce n est pas une mesure, c est une loterie. On exige donc
 *  que le caractere qui precede ne soit ni un chiffre ni un separateur de
 *  milliers ou de decimale. Le blanc devant l euro reste libre : `eur()`
 *  ecrit une espace INSECABLE (U+00A0) ou fine (U+202F) selon la plateforme,
 *  et `\s` les couvre toutes les deux. */
function betragGenau(text, n) {
  const m = Number(n).toFixed(2).replace(".", ",").replace(/[.,]/g, "[$&]");
  return new RegExp(`(^|[^0-9.,])${m}\\s*€`).test(String(text || ""));
}

// ------------------------------------------------------------
//  NAVIGATION, ATTENTE ET RECHARGEMENT
// ------------------------------------------------------------
/** Ouvre une vue. `naviZu` juge sur le LIBELLE actif, qui est traduit :
 *  quand il refuse, on relit l etat par `data-view`, le seul nom unique du
 *  menu, avant de conclure que l ecran manque. */
async function zumSchirm(page, o, wohin) {
  const { gruppe, eintrag, vue } = wohin;
  const nav = await naviZu(page, o, gruppe, eintrag, { vue });
  if (nav.ok) { await warten(900); return { ok: true, wo: nav.aktiv, vue }; }
  const aktiv = (await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items button[data-view="${v}"]`);
    return b ? { da: true, on: b.classList.contains("on"), text: (b.innerText || "").replace(/\s+/g, " ").trim() } : { da: false };
  }, vue).catch(() => null)) || { da: false, unlesbar: true };
  if (aktiv.da && aktiv.on) { await warten(900); return { ok: true, wo: aktiv.text, vue, uebersetzt: true }; }
  return { ok: false,
    grund: `ecran « ${eintrag} » (vue ${vue}) hors d atteinte : ${nav.grund || "entree inactive"}`
      + (aktiv.da ? "" : ` ; aucun bouton de menu ne porte la vue « ${vue} » (droit du profil ?)`) };
}

/** Attend que la page ait fini d ecrire (REZEPTE §7.16), recharge, et rend la
 *  main quand la barre laterale est revenue. C est LUI qui fait la difference
 *  entre « React affiche » et « le serveur a garde ». */
async function neuLaden(page) {
  const schreib = await schreibungenAbwarten(page, 120);
  await page.reload({ waitUntil: "domcontentloaded" });
  for (let i = 0; i < 60; i++) {
    await warten(500);
    const da = await page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false);
    if (da) return { ok: true, schreibungen: schreib };
  }
  return { ok: false, schreibungen: schreib, grund: "la barre laterale n est pas revenue 30 s apres le rechargement" };
}

/** Attend un FAIT, jamais une duree (REZEPTE §7.7). `lies` rend la mesure,
 *  `passt` dit si elle convient. Rend { ok, letzte, gewartet_s }. */
async function warteBis(lies, passt, { sekunden = 45, pas = 800 } = {}) {
  const t0 = Date.now();
  let letzte = null;
  for (;;) {
    letzte = await lies();
    if (passt(letzte)) return { ok: true, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, letzte, gewartet_s: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** Le depart commun d une ancre : on arme le collecteur de toasts et on vide
 *  ce qui trainait du geste precedent. Un refus de porte ne laisse souvent
 *  QUE ca (trois secondes de toast), et sans lui une recette dirait « rien ne
 *  s est passe » sans jamais pouvoir dire pourquoi. */
async function anfangLot(page) {
  await toastsHorchen(page).catch(() => null);
  await toastsHolen(page).catch(() => []);
}

const toasts = (page) => toastsHolen(page).catch(() => []);
const toastText = (liste) => (liste || []).map((t) => t.text).join(" | ");

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`frage()` · Bestaetigen.jsx)
// ------------------------------------------------------------
/** Ce que la boite ouverte DIT : son titre, son texte, SES CHAMPS et ses deux
 *  boutons. `null` quand aucune boite n est ouverte.
 *
 *  DEUX CHAMPS PORTENT LA MEME CLASSE `.frage-voll`, ET LES CONFONDRE EST UNE
 *  ECRITURE AU MAUVAIS ENDROIT. `Bestaetigen.jsx` rend le champ du MOTIF
 *  (l.104-112, `<textarea>` quand `eingabe.mehrzeilig`, sinon `<input>`) et le
 *  champ du MOT de securite (l.120-124, `<input>`) avec exactement la meme
 *  classe. Les separer par leur libelle serait les chercher en allemand : tout
 *  y passe par `tt()` et la maison parle six langues (de, tr, fr, en, ro, pl).
 *  On les separe donc par leur STRUCTURE, qui ne se traduit pas :
 *    · le champ du MOT est TOUJOURS un `<input>` portant
 *      `autocapitalize="characters"` (l.121) ;
 *    · le champ du MOTIF est un `<textarea>`, ou un `<input>` SANS cet
 *      attribut ;
 *    · et dans le DOM le bloc du motif vient TOUJOURS avant celui du mot
 *      (l.98-126), ce qui rend l ordre de lecture sur — mais c est l attribut,
 *      pas le rang, qui porte la decision.
 *
 *  `hatEingabe` a toujours voulu dire « cette boite exige un MOTIF » : c est
 *  ainsi que les deux ancres d argent s en servent pour rendre leur verdict.
 *  Tant qu aucune boite ne portait deux champs, `!!.frage-voll` suffisait.
 *  Le jour ou une boite ne demande QUE le mot, ce test-la rendrait vrai, et la
 *  recette taperait son motif dans le champ du mot : un verdict faux et une
 *  saisie au mauvais endroit, d un seul coup. */
const frageLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  const alle = [...b.querySelectorAll(".frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const motiv = alle.find((el) => !istWort(el)) || null;
  const wortFeld = alle.find(istWort) || null;
  return {
    titel: nu((b.querySelector(".modal-h b") || {}).innerText),
    text: nu((b.querySelector(".frage-t") || {}).innerText),
    details: nu((b.querySelector(".frage-det") || {}).innerText) || null,
    hatEingabe: !!motiv,
    motivMehrzeilig: !!motiv && motiv.tagName === "TEXTAREA",
    // Le libelle du champ est RAPPORTE, jamais juge : il est traduit.
    motivMarke: motiv ? nu(motiv.getAttribute("aria-label") || motiv.placeholder || "") : null,
    motivWert: motiv ? String(motiv.value || "") : null,
    hatWort: !!wortFeld,
    // Le mot a taper est le `placeholder` du champ : c est le `wort` lui-meme
    // (l.124), une constante de l appelant, pas une chaine passee par `tt()`.
    wort: wortFeld ? String(wortFeld.placeholder || "") : null,
    wortWert: wortFeld ? String(wortFeld.value || "") : null,
    felder: alle.length,
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({ text: nu(x.innerText), klassen: x.className, aus: !!x.disabled })),
    ganz: nu(b.innerText).slice(0, 500),
  };
});

/** Attend que la boite s ouvre (elle nait d un `await` : elle n est jamais la
 *  a la milliseconde du clic). */
const frageAbwarten = (page, sekunden = 8) =>
  warteBis(() => frageLesen(page), (f) => !!f, { sekunden, pas: 300 });

/** Remplit TOUT ce que la boite demande : le motif, le mot de securite, ou
 *  les deux (« Bewertungsregeln auf Standard zurücksetzen? » et « Fahrzeug
 *  wirklich löschen? » portent les DEUX depuis la bascule du motif
 *  obligatoire ; `frei` exige alors `wortStimmt` ET `textOk`, Bestaetigen.jsx
 *  l.46-47).
 *
 *  CES CHAMPS SONT CONTROLES PAR REACT. Poser `.value` ne suffit pas : React
 *  garde sa propre valeur et la repeint par-dessus. Il faut le setter NATIF du
 *  prototype, puis un evenement `input` qui bouillonne — c est le geste que
 *  `feldSetzen` (`_rz-el-gemeinsam.mjs` l.177-200) applique partout ailleurs,
 *  repris ici parce que la boite n a pas de racine stable a passer.
 *
 *  ON NE CONTOURNE RIEN. La fonction rend `ok:false` avec un motif nomme des
 *  qu un champ ne peut pas etre rempli ; elle n ecrit jamais dans le champ du
 *  mot ce qui appartient au motif, et ne devine jamais un mot que l ecran
 *  n affiche pas. */
async function frageFelderFuellen(page, { grund = null, wort = null } = {}) {
  return page.evaluate(({ grund, wort }) => {
    const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
    if (!b) return { ok: false, grund: "la boite s est refermee avant d avoir pu etre remplie" };
    const alle = [...b.querySelectorAll(".frage-voll")];
    const istWort = (el) => el.tagName === "INPUT"
      && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
    const setzen = (el, wert) => {
      const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      el.focus();
      setter.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      // On RELIT le champ : un setter qui n a pas pris laisse le champ vide et
      // le bouton ferme, et la recette accuserait alors la mauvaise chose.
      return String(el.value || "") === String(wert);
    };
    const motiv = alle.find((el) => !istWort(el)) || null;
    const wortFeld = alle.find(istWort) || null;
    const getan = [];
    if (motiv) {
      if (grund == null || !String(grund).trim()) {
        return { ok: false, grund: "la boite porte un champ de motif et la recette n en a fourni aucun" };
      }
      if (!setzen(motiv, grund)) {
        return { ok: false, grund: `le champ du motif (${motiv.tagName.toLowerCase()}.frage-voll) n a pas garde la valeur posee` };
      }
      getan.push("motif");
    }
    if (wortFeld) {
      // Le mot vient du `placeholder` du champ lui-meme : il EST le `wort` de
      // l appelant (l.124). On ne le traduit pas, on ne l invente pas.
      const mot = String(wort || wortFeld.placeholder || "");
      if (!mot) {
        return { ok: false, grund: "la boite exige un mot de securite mais son champ n en affiche aucun (placeholder vide) : la recette ne devine pas un mot" };
      }
      if (!setzen(wortFeld, mot)) {
        return { ok: false, grund: `le champ du mot de securite n a pas garde « ${mot} »` };
      }
      getan.push(`mot « ${mot} »`);
    }
    return { ok: true, getan, felder: alle.length };
  }, { grund, wort });
}

/** Confirme la boite ouverte, APRES avoir rempli tout ce qu elle demande — le
 *  motif desormais obligatoire sur les gestes destructeurs, et le mot de
 *  securite quand elle en garde un. Le bouton de confirmation est
 *  `.m-actions button.btn-prim` — une CLASSE ; son libelle, lui, change a
 *  chaque geste et se traduit.
 *  LE QUATRIEME FAUX VERT (la boite avalee) meurt ici : sans ce passage, le
 *  geste s arrete sur la question, rien n est pose, et la recette ne recoit
 *  ni erreur ni compte.
 *  ET ON NE FORCE JAMAIS UN BOUTON FERME. Un `.btn-prim` encore `disabled`
 *  APRES le remplissage est un FAIT a dire : la fonction nomme le ou les
 *  champs restes vides et le titre que le bouton donne lui-meme de son refus
 *  (Bestaetigen.jsx l.146-149). Cliquer quand meme, ou appeler la porte du
 *  magasin par-dessus l ecran, rendrait un vert sur un geste que l ecran
 *  refusait. */
async function frageBestaetigen(page, grund = null, { wort = null } = {}) {
  const f = await frageLesen(page);
  if (!f) return { ok: false, grund: "aucune boite de question n est ouverte (.frage-box absent)" };
  if (f.hatEingabe && !grund) {
    return { ok: false, grund: "la boite exige un motif et la recette n en a pas fourni", frage: f };
  }
  let gefuellt = null;
  if (f.hatEingabe || f.hatWort) {
    gefuellt = await frageFelderFuellen(page, { grund, wort });
    if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund, frage: f };
    // La boite recalcule `frei` sur le rendu suivant : on laisse React repeindre
    // le bouton avant de le lire.
    await warten(350);
  }
  const klick = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "le bouton de confirmation (.btn-prim) est absent de la boite" };
    if (b.disabled) {
      const istWort = (el) => el.tagName === "INPUT"
        && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
      const leer = [...document.querySelectorAll(".frage-box .frage-voll")]
        .filter((el) => !String(el.value || "").trim())
        .map((el) => (istWort(el) ? `le mot de securite (« ${el.placeholder || "—"} »)` : "le motif"));
      return { ok: false, leer,
        grund: `le bouton de confirmation reste FERME apres le remplissage — il dit lui-meme « ${nu(b.title) || "aucun titre"} »`
          + (leer.length
            ? ` ; ${leer.length} champ(s) de la boite sont encore vides : ${leer.join(", ")}`
            : " ; tous les champs de la boite sont pourtant remplis, la condition qui ferme le bouton est ailleurs") };
    }
    b.click();
    return { ok: true };
  });
  if (!klick.ok) return { ...klick, frage: f, gefuellt };
  // On mesure l EFFET du clic : la boite s est-elle refermee ?
  const zu = await warteBis(() => frageLesen(page), (x) => !x, { sekunden: 20, pas: 300 });
  return { ok: true, frage: f, gefuellt, geschlossen: zu.ok };
}

/** Referme une boite restee ouverte (nettoyage apres un refus de la recette).
 *  Sans ca, la boite suivante tomberait sur un ecran deja occupe. */
const frageAbbrechen = (page) => page.evaluate(() => {
  const b = document.querySelector(".frage-box .m-actions button.btn-ghost")
    || document.querySelector(".frage-box .m-x");
  if (!b) return false;
  b.click();
  return true;
}).catch(() => false);

// ------------------------------------------------------------
//  LECTURE DES SECTIONS ET DES CARTES
// ------------------------------------------------------------
/** Le titre et le compteur d une section reperee par son pictogramme.
 *  Le compteur vit entre parentheses a la fin du `.sec-t` — c est une MESURE,
 *  jamais un verdict (REZEPTE §7.17). */
const sektionLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  const titel = nu((s.querySelector(".sec-t") || {}).innerText);
  const m = /\((\d+)\)\s*$/.exec(titel);
  return {
    titel,
    zahl: m ? Number(m[1]) : null,
    karten: s.querySelectorAll(".kf-liste .kf-item").length,
    leer: !!s.querySelector(".sec-b .empty"),
    text: nu(s.innerText).slice(0, 900),
  };
}, sigel);

/** Les pictogrammes de toutes les sections de l ecran, dans l ordre. Un
 *  releve de cadre : il dit ce que l ecran porte quand une section manque. */
const sigelListe = (page) => page.evaluate(() => [...document.querySelectorAll("section.sec .sec-n")]
  .map((x) => (x.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 40));

/** Les cartes d une section reperee par son pictogramme. `chipKlassen` porte
 *  la couleur du statut : c est ELLE qui fait foi, jamais le libelle d un
 *  bouton qui PROPOSE l action. */
const kartenLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  return [...s.querySelectorAll(".kf-liste .kf-item")].map((k, i) => {
    const chip = k.querySelector(".kf-item-h .kf-chip");
    const zeilen = [...k.querySelectorAll(".kf-item-z span")].map((x) => nu(x.innerText));
    return {
      i,
      titel: nu((k.querySelector(".kf-item-t") || {}).innerText),
      klassen: String(k.className || ""),
      chip: nu(chip && chip.innerText),
      chipKlassen: chip ? String(chip.className) : "",
      zeilen,
      fuss: nu((k.querySelector(".kf-item-g") || {}).innerText) || null,
      knoepfe: [...k.querySelectorAll(".st-actions button")].map((b) => ({ text: nu(b.innerText), klassen: String(b.className), aus: !!b.disabled })),
    };
  });
}, sigel);

/** La carte dont le titre contient `teil`, dans la section `sigel`.
 *  `sektion` dit si la section EXISTE : une section absente et une section
 *  vide ne sont pas le meme fait. */
async function karteVon(page, sigel, teil) {
  const alle = await kartenLesen(page, sigel);
  if (!alle) return { sektion: false, karte: null, alle: null };
  return { sektion: true, karte: alle.find((k) => k.titel.includes(teil)) || null, alle };
}

/** Clique un bouton d une carte, vise par sa CLASSE. On refuse de cliquer
 *  quand la rangee d actions n existe pas : c est le signe que le domaine
 *  « kosten » est refuse a ce profil, et c est un BLOCKED, pas un echec. */
const karteGeste = (page, sigel, teil, selektor) => page.evaluate(({ sigel, teil, selektor }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return { ok: false, grund: `section « ${sigel} » absente de l ecran` };
  const k = [...s.querySelectorAll(".kf-liste .kf-item")]
    .find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
  if (!k) return { ok: false, grund: `aucune carte « ${teil} » dans la section « ${sigel} »` };
  const actions = k.querySelector(".st-actions");
  if (!actions) return { ok: false, grund: `la carte « ${teil} » n offre aucune action (domaine « kosten » refuse a ce profil ?)` };
  const b = actions.querySelector(selektor);
  if (!b) {
    return { ok: false, grund: `le bouton « ${selektor} » est absent de la carte « ${teil} »`,
      vorhanden: [...actions.querySelectorAll("button")].map((x) => ({ text: nu(x.innerText), klassen: String(x.className) })) };
  }
  if (b.disabled) return { ok: false, grund: `le bouton « ${selektor} » de la carte « ${teil} » est ferme` };
  // LE CLIC TOMBE SUR LA FEUILLE : `b` est le BUTTON lui-meme, jamais son
  // emballage — un `div.st-actions` au meme texte ne recoit rien.
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText), klassen: String(b.className) };
}, { sigel, teil, selektor });

/** Les deux gestes de la corbeille, par leur CLASSE (StatistikBereich.jsx
 *  l.1510-1513 pour 📋, l.1547 pour 🗑). */
const GESTE_KARTE = {
  loeschen: "button.btn.ghost.sm",
  wiederherstellen: "button.btn.ok.sm",
};

// ------------------------------------------------------------
//  FABRIQUER UNE POSITION DE COUT (vue « Kostenmodell »)
// ------------------------------------------------------------
/** Pose la categorie du formulaire ➕ EIGENE KOSTEN ERFASSEN. On la pose EN
 *  PREMIER et seule : avec « frei », un champ de plus apparait, et l ordre
 *  des champs texte changerait sous les doigts de `formularFuellen`. */
const formularKategorie = async (page, kategorie) => {
  if (!(await st3FormJw(page))) return formularKategorieNativ(page, kategorie);
  const i = ST3_EIGEN_KATEGORIEN.indexOf(kategorie);
  if (i < 0) return { ok: false, grund: `la categorie « ${kategorie} » n est pas dans EIGEN_KATEGORIEN` };
  const r = await waehlen(page, null, ST3_FORM(0), i, { marke: "st3-form-kategorie" });
  return r.ok ? { ok: true, art: "hauswahl" } : { ok: false, grund: `la categorie « ${kategorie} » ne se pose pas : ${r.grund}` };
};
const formularKategorieNativ = (page, kategorie) => page.evaluate((kategorie) => {
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN n est pas rendu (.st-form absent)" };
  const sel = f.querySelector("select");
  if (!sel) return { ok: false, grund: "aucun selecteur de categorie dans le formulaire" };
  if (![...sel.options].some((x) => x.value === kategorie)) {
    return { ok: false, grund: `la categorie « ${kategorie} » n est pas proposee (${[...sel.options].map((x) => x.value).join(", ")})` };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, kategorie);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, kategorie);

/** Remplit le formulaire. Les champs sont vises par leur POSITION et leur
 *  TYPE dans `.st-form` : un `<label>` se traduit, pas un ordre
 *  (StatistikBereich.jsx l.1320-1454). Le champ « Betrag » est un
 *  `inputMode=decimal` SANS `type` — donc un input texte pour le DOM. */
const formularFuellen = async (page, d) => {
  const r = await formularFuellenRoh(page, d);
  if (!r.hauswahl) return r;
  if (d.baustelle != null) {
    const w = await waehlen(page, null, ST3_FORM(2), d.baustelle === "" ? 0 : String(d.baustelle),
      { genau: d.baustelle !== "", marke: "st3-form-baustelle" });
    r.getan.baustelle = !!w.ok;
    await warten(300);
  }
  if (d.verteilung != null) {
    const i = ST3_WIRKUNG_REGEL.indexOf(String(d.verteilung));
    const w = i >= 0 ? await waehlen(page, null, ST3_FORM(3), i, { marke: "st3-form-verteilung" }) : { ok: false };
    r.getan.verteilung = !!(w.ok && String(w.text || "").trim().startsWith(ST3_WIRKUNG_IC[i] + " "));
    await warten(300);
  }
  const fehlt = Object.entries(r.getan).filter(([, v]) => !v).map(([k]) => k);
  return { ...r, ok: !fehlt.length, fehlt };
};
const formularFuellenRoh = (page, d) => page.evaluate((d) => {
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire ➕ EIGENE KOSTEN ERFASSEN n est pas rendu (.st-form absent)" };
  const setzen = (el, wert, wahl = false) => {
    if (!el) return false;
    if (wahl) {
      const opt = [...el.options].find((x) => x.value === String(wert))
        || [...el.options].find((x) => String(x.text || "").replace(/\s+/g, " ").trim() === String(wert));
      if (!opt) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(el, opt.value);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  };
  // Les textes : [0] Bezeichnung, [1] Betrag. La date a son propre type.
  const texte = [...f.querySelectorAll("input")].filter((i) => !i.type || i.type === "text");
  const datum = f.querySelector("input[type=date]");
  // Les listes : [0] Kategorie, [1] Kostenart, [2] Baustelle, [3] Verteilung,
  // [4] Rhythmus — l ordre du JSX quand la Kostenart est « Fester Betrag ».
  const listen = [...f.querySelectorAll("select")];
  const hauswahl = !listen.length && !!f.querySelector(".jw-knopf");
  const getan = {};
  if (d.bezeichnung != null) getan.bezeichnung = setzen(texte[0], d.bezeichnung);
  if (d.betrag != null) getan.betrag = setzen(texte[1], d.betrag);
  if (d.datum != null) getan.datum = setzen(datum, d.datum);
  if (!hauswahl && d.baustelle != null) getan.baustelle = setzen(listen[2], d.baustelle, true);
  if (!hauswahl && d.verteilung != null) getan.verteilung = setzen(listen[3], d.verteilung, true);
  const fehlt = Object.entries(getan).filter(([, v]) => !v).map(([k]) => k);
  return { ok: !fehlt.length, getan, fehlt, hauswahl,
    felder: { texte: texte.length, datum: !!datum, listen: listen.length } };
}, d);

const formularSpeichern = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const f = document.querySelector(".st-form");
  if (!f) return { ok: false, grund: "le formulaire n est plus rendu" };
  const b = f.querySelector("button.btn.ok");
  if (!b) return { ok: false, grund: "le bouton « Speichern » est absent du formulaire : domaine « kosten » refuse a ce profil",
    hinweis: nu((f.querySelector(".hint") || {}).innerText) || null };
  if (b.disabled) return { ok: false, grund: "le bouton « Speichern » est ferme" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
});

/** Fabrique la position `bezeichnung` dans 📋 EIGENE KOSTEN.
 *  Idempotente : elle ne repose pas ce qui est deja la. */
async function positionErzeugen(page, o, g, bezeichnung) {
  const da = await karteVon(page, SEK.eigene, bezeichnung);
  if (!da.sektion) return { ok: false, grund: "la section 📋 EIGENE KOSTEN n est pas rendue sur l ecran Kostenmodell" };
  if (da.karte) return { ok: true, schon: true, karte: da.karte };

  const kat = await formularKategorie(page, POS_KATEGORIE);
  if (!kat.ok) return { ok: false, art: "BLOCKED", grund: kat.grund };
  await warten(500);
  const gefuellt = await formularFuellen(page, {
    bezeichnung, betrag: String(POS_BETRAG), datum: tagVon(g),
    baustelle: POS_BAUSTELLE, verteilung: POS_VERTEILUNG,
  });
  if (!gefuellt.ok) {
    return { ok: false, grund: `le formulaire des Eigene Kosten ne prend pas ses champs (${gefuellt.fehlt.join(", ")})`, lu: gefuellt };
  }
  const klick = await formularSpeichern(page);
  if (!klick.ok) return { ok: false, art: "BLOCKED", grund: klick.grund };
  const kam = await warteBis(() => karteVon(page, SEK.eigene, bezeichnung), (x) => !!x.karte, { sekunden: 45 });
  if (!kam.ok) {
    return { ok: false, grund: `la position « ${bezeichnung} » n est pas relue dans 📋 EIGENE KOSTEN 45 s apres « Speichern »`,
      toasts: toastText(await toasts(page)) };
  }
  return { ok: true, schon: false, karte: kam.letzte.karte, gewartet_s: kam.gewartet_s };
}

/** Supprime une position FABRIQUEE PAR CE LOT (jamais une du monde) et
 *  attend qu elle ait quitte 📋. */
async function positionWegwerfen(page, bezeichnung, was, g) {
  const klick = await karteGeste(page, SEK.eigene, bezeichnung, GESTE_KARTE.loeschen);
  if (!klick.ok) return { ok: false, art: "BLOCKED", grund: klick.grund };
  const boite = await frageAbwarten(page);
  if (!boite.ok) return { ok: false, grund: "« Löschen » n a ouvert aucune boite de confirmation" };
  const ja = await frageBestaetigen(page, GRUND(was, g));
  if (!ja.ok) { await frageAbbrechen(page); return { ok: false, grund: ja.grund, frage: boite.letzte }; }
  const weg = await warteBis(() => karteVon(page, SEK.eigene, bezeichnung), (x) => !x.karte, { sekunden: 45 });
  return { ok: weg.ok, frage: boite.letzte,
    grund: weg.ok ? undefined : `la position « ${bezeichnung} » est encore dans 📋 EIGENE KOSTEN 45 s apres « Löschen »` };
}

/** Ramene une position FABRIQUEE PAR CE LOT depuis 🗑 et attend son retour
 *  dans 📋. */
async function positionZurueckholen(page, bezeichnung, was, g) {
  const klick = await karteGeste(page, SEK.papierkorb, bezeichnung, GESTE_KARTE.wiederherstellen);
  if (!klick.ok) return { ok: false, art: "BLOCKED", grund: klick.grund };
  const boite = await frageAbwarten(page);
  if (!boite.ok) return { ok: false, grund: "« ↩ Wiederherstellen » n a ouvert aucune boite de confirmation" };
  const ja = await frageBestaetigen(page, GRUND(was, g));
  if (!ja.ok) { await frageAbbrechen(page); return { ok: false, grund: ja.grund, frage: boite.letzte }; }
  const da = await warteBis(() => karteVon(page, SEK.eigene, bezeichnung), (x) => !!x.karte, { sekunden: 45 });
  return { ok: da.ok, frage: boite.letzte, karte: da.letzte && da.letzte.karte,
    grund: da.ok ? undefined : `la position « ${bezeichnung} » n est pas revenue dans 📋 EIGENE KOSTEN 45 s apres « ↩ Wiederherstellen »` };
}

/** Met la position dans l etat que l ancre exige AVANT son geste, sans
 *  jamais toucher a autre chose qu elle :
 *   · `wo: "eigene"`     — elle doit etre dans 📋 (on la ramene de 🗑, ou on
 *                          la fabrique) ;
 *   · `wo: "papierkorb"` — elle doit etre dans 🗑 (on l y envoie depuis 📋,
 *                          en la fabriquant d abord si elle manque partout).
 *  C est ce qui permet a chaque ancre de se rejouer SEULE, sans jamais
 *  laisser deux homonymes dans la corbeille. */
async function vorbedingung(page, o, g, bezeichnung, wo) {
  const auf = await zumSchirm(page, o, SCHIRM.kosten);
  if (!auf.ok) return { ok: false, art: "BLOCKED", grund: auf.grund };
  const inEigene = await karteVon(page, SEK.eigene, bezeichnung);
  if (!inEigene.sektion) return { ok: false, art: "BLOCKED", grund: "la section 📋 EIGENE KOSTEN n est pas rendue sur l ecran Kostenmodell" };
  const inKorb = await karteVon(page, SEK.papierkorb, bezeichnung);
  const schritte = [];

  // UN HOMONYME OUBLIE SE NOMME, IL NE SE RECOUVRE PAS. Un rejeu tombe entre
  // la fabrication et le geste (page fermee, session perdue) laisse une
  // position de plus sous le MEME nom : `karteVon` en prendrait alors une au
  // hasard — la premiere — et le geste porterait sur une carte que la relecture
  // ne suit pas. On compte les cartes de CE nom dans les deux sections ; deux
  // ou plus, la recette s arrete et dit laquelle nettoyer a la main. Le compte
  // se fait par NOM exact, jamais sur le prefixe « BE-ST3 » : apres un lot
  // entier, « BE-ST3 Loeschen » dort dans 🗑 pendant que « BE-ST3 Zurueck »
  // vit dans 📋, et c est l etat normal.
  const zaehle = (paquet) => ((paquet && paquet.alle) || []).filter((k) => k.titel.includes(bezeichnung)).length;
  const doppelt = zaehle(inEigene) + zaehle(inKorb);
  if (doppelt > 1) {
    return { ok: false, art: "BLOCKED",
      grund: `${doppelt} positions portent deja le nom « ${bezeichnung} » (📋 : ${zaehle(inEigene)}, 🗑 : ${zaehle(inKorb)}) :`
        + " un rejeu precedent en a laisse un residu. La recette refuse de choisir a l aveugle entre deux homonymes ;"
        + ` ce qui manque au pupitre : supprimer a la main les ${doppelt - 1} position(s) « ${bezeichnung} » en trop`
        + " (ce sont des objets fabriques par ce lot, a 1,00 €, sans Baustelle — aucun n appartient a la campagne)." };
  }

  if (wo === "eigene") {
    if (inEigene.karte) return { ok: true, schritte: ["deja dans 📋"], karte: inEigene.karte };
    if (inKorb.karte) {
      const zurueck = await positionZurueckholen(page, bezeichnung, "Vorbedingung — eigene Prüfposition zurückholen", g);
      if (!zurueck.ok) return { ok: false, art: zurueck.art, grund: `precondition impossible : ${zurueck.grund}` };
      schritte.push("ramenee de 🗑 (position fabriquee par ce lot)");
      return { ok: true, schritte, karte: zurueck.karte };
    }
    const neu = await positionErzeugen(page, o, g, bezeichnung);
    if (!neu.ok) return { ok: false, art: neu.art, grund: `precondition impossible : ${neu.grund}`, lu: neu.lu };
    schritte.push("fabriquee a l ecran (1,00 €, sans Baustelle)");
    return { ok: true, schritte, karte: neu.karte };
  }

  // wo === "papierkorb"
  if (inKorb.karte && !inEigene.karte) {
    // Elle y est deja : on n a PAS vu son gabarit de 📋 avant la suppression,
    // et la comparaison complete du retour ne sera donc pas possible. On le dit
    // au lieu de laisser croire qu elle a ete faite.
    return { ok: true, schritte: ["deja dans 🗑"], karte: inKorb.karte, eigeneVorher: null };
  }
  if (!inEigene.karte) {
    const neu = await positionErzeugen(page, o, g, bezeichnung);
    if (!neu.ok) return { ok: false, art: neu.art, grund: `precondition impossible : ${neu.grund}`, lu: neu.lu };
    schritte.push("fabriquee a l ecran (1,00 €, sans Baustelle)");
  }
  // LA PHOTO D AVANT, dans le gabarit de 📋. C est elle, et elle seule, qui
  // permettra de juger « la ligne revient EXACTEMENT comme avant » : la carte
  // de 🗑 est rendue par un AUTRE gabarit (son troisieme span dit toujours
  // « 🎯 Baustelle | Pauschal / global », la l.1537-1539, quand celui de 📋 dit
  // la regle de ventilation effective, l.1494-1506). Comparer les deux
  // sections l une a l autre ne prouverait donc rien — et rendrait meme FAUX
  // pour une position « nicht umlegen », qui est justement la notre.
  const vorherEigene = await karteVon(page, SEK.eigene, bezeichnung);
  const weg = await positionWegwerfen(page, bezeichnung, "Vorbedingung — eigene Prüfposition in den Papierkorb", g);
  if (!weg.ok) return { ok: false, art: weg.art, grund: `precondition impossible : ${weg.grund}` };
  schritte.push("mise a la corbeille (position fabriquee par ce lot)");
  const korb = await karteVon(page, SEK.papierkorb, bezeichnung);
  return { ok: true, schritte, karte: korb.karte, eigeneVorher: vorherEigene.karte || null };
}

// ============================================================
//  LES NEUF ANCRES
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S157 · Kostenmodell › Eigene Kosten löschen (→ Papierkorb).
  //
  //  Fiche : bouton « Löschen » sur une carte de 📋 EIGENE KOSTEN, question
  //  `frage()` avec `gefahr:true` qui NOMME le libelle, le montant et la
  //  date exacts et annonce « bleibt im Papierkorb und kann mit Grund
  //  zurückgeholt werden » ; motif OBLIGATOIRE ; la porte
  //  `eigeneKostenLoeschen` retire la position ET sa decision de Zuordnung
  //  liee, et les met TOUTES DEUX de cote ENTIERES dans `papierkorb`. « Et
  //  ensuite » : la position reste visible dans la section PAPIERKORB.
  //
  //  CE QUI EST SUPPRIME EST A NOUS. La position porte le nom
  //  « BE-ST3 Loeschen », elle vaut 1,00 €, et c est la recette qui l a
  //  fabriquee (ou ramenee de la corbeille) juste avant. Aucune des 63
  //  positions de la campagne n est touchee : les supprimer, meme une
  //  seconde, changerait la rentabilite de vrais chantiers.
  //
  //  TROIS FAITS SONT RELUS, pas un clic — ET LES TROIS SONT DES VERDICTS.
  //  Ils etaient nommes ici mais seulement DEPOSES dans `lu` : la boite
  //  pouvait ne nommer aucun montant, et le pied de carte avoir perdu
  //  l auteur, la date ou le motif — ce qui etait precisement le defaut
  //  repare le 04.09 — sans que l ancre cesse de rendre PASS.
  //   ① la boite demande un motif ET nomme le montant (1,00 €, lu avec une
  //      frontiere : « 1,00 € » ne doit pas s attraper dans « 21,00 € ») ;
  //   ② la carte a QUITTE 📋 et se retrouve dans 🗑 AVEC son montant dans sa
  //      pastille et NOTRE motif dans son pied de carte ;
  //   ③ tout cela survit au RECHARGEMENT — seule preuve que le serveur a
  //      garde, la vue `verlauf` n etant pas ouverte a ce profil.
  // ----------------------------------------------------------
  "statistiker-eigene-kosten-loeschen": async (page, o, g) => {
    await anfangLot(page);
    const vor = await vorbedingung(page, o, g, POS_WEG, "eigene");
    if (!vor.ok) return { statut: vor.art || "FAIL", lu: { vorbedingung: vor.schritte, ...(vor.lu ? { formular: vor.lu } : {}) }, grund: vor.grund };

    const vorher = await karteVon(page, SEK.eigene, POS_WEG);
    if (!vorher.karte) {
      return { statut: "FAIL", lu: { vorbedingung: vor.schritte, eigene: vorher.alle },
        grund: `la position « ${POS_WEG} » n est pas dans 📋 EIGENE KOSTEN apres la precondition` };
    }
    const korbVorher = await sektionLesen(page, SEK.papierkorb);

    const klick = await karteGeste(page, SEK.eigene, POS_WEG, GESTE_KARTE.loeschen);
    if (!klick.ok) {
      return { statut: "BLOCKED", lu: { karte: vorher.karte }, grund: klick.grund };
    }
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { karte: vorher.karte },
        grund: "« Löschen » n a ouvert AUCUNE boite de confirmation : la suppression d un montant part sans un mot (StatistikBereich.jsx l.1279-1291)" };
    }
    const frage = boite.letzte;
    if (!frage.hatEingabe) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { karte: vorher.karte, frage },
        grund: "la boite de suppression n exige AUCUN motif : la fiche et la porte le rendent obligatoire (« Grund », pflicht)" };
    }
    // ① LA QUESTION NOMME LE MONTANT — et c est un VERDICT, plus une note.
    // La fiche veut que la boite redise « libelle · montant · date » avant
    // qu on tranche : une boite qui demande « supprimer ? » sans dire combien
    // fait signer a l aveugle. On lit le montant avec une frontiere (voir
    // `betragGenau`), pour que « 1,00 € » ne se confonde pas avec la fin de
    // « 21,00 € » venue d une autre ligne de la boite.
    const nenntBetrag = betragGenau(frage.ganz, POS_BETRAG);
    if (!nenntBetrag) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { karte: vorher.karte, frage },
        grund: `la boite de suppression ne NOMME pas le montant de la position (${POS_BETRAG.toFixed(2).replace(".", ",")} €) :`
          + ` elle dit « ${frage.text || frage.ganz} », et la fiche veut « Bezeichnung · Betrag · Datum » (StatistikBereich.jsx l.1285-1288)` };
    }
    const ja = await frageBestaetigen(page, GRUND("Eigene Kosten löschen", g));
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { karte: vorher.karte, frage }, grund: ja.grund }; }

    // ② l ecran REDIT le fait : la carte a quitte 📋 et se lit dans 🗑.
    const posiert = await warteBis(async () => ({
      eigene: await karteVon(page, SEK.eigene, POS_WEG),
      korb: await karteVon(page, SEK.papierkorb, POS_WEG),
    }), (x) => !x.eigene.karte && !!x.korb.karte, { sekunden: 45 });
    const gesehen = await toasts(page);
    if (!posiert.ok) {
      const l = posiert.letzte;
      return { statut: "FAIL",
        lu: { karte: vorher.karte, frage, nachher: { inEigene: !!(l.eigene && l.eigene.karte), inKorb: !!(l.korb && l.korb.karte) }, toasts: toastText(gesehen) },
        grund: (l.eigene && l.eigene.karte)
          ? `la position « ${POS_WEG} » est encore dans 📋 EIGENE KOSTEN 45 s apres la confirmation`
          : `la position « ${POS_WEG} » a quitte 📋 mais ne se lit PAS dans 🗑 PAPIERKORB : elle n est plus nulle part`
            + (gesehen.length ? ` ; l ecran dit : « ${toastText(gesehen)} »` : "") };
    }

    // ③ le serveur a-t-il garde ? Seul le rechargement le dit.
    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { karte: vorher.karte, nachSofort: posiert.letzte.korb.karte }, grund: neu.grund };
    const auf2 = await zumSchirm(page, o, SCHIRM.kosten);
    if (!auf2.ok) return { statut: "FAIL", lu: { karte: vorher.karte }, grund: auf2.grund };
    const nachLaden = await warteBis(async () => ({
      eigene: await karteVon(page, SEK.eigene, POS_WEG),
      korb: await karteVon(page, SEK.papierkorb, POS_WEG),
    }), (x) => !x.eigene.karte && !!x.korb.karte, { sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL",
        lu: { karte: vorher.karte, frage, nachSofort: posiert.letzte.korb.karte,
          nachLaden: { inEigene: !!(nachLaden.letzte.eigene && nachLaden.letzte.eigene.karte), inKorb: !!(nachLaden.letzte.korb && nachLaden.letzte.korb.karte) },
          schreibungen: neu.schreibungen },
        grund: "la suppression a ete relue a l ecran puis le rechargement l a defaite : l ecriture n a pas ete gardee" };
    }
    const korbKarte = nachLaden.letzte.korb.karte;
    const korbNachher = await sektionLesen(page, SEK.papierkorb);

    // ② LA CARTE DE 🗑 REDIT LE FAIT ENTIER, et chacun de ses morceaux est
    // juge. C etait exactement le defaut repare le 04.09 : la position
    // supprimee n etait plus nulle part, le journal ne gardant que
    // `kategorie` + `betrag` — de quoi constater la baisse, jamais de quoi
    // re-saisir la ligne. Une corbeille qui perdrait le montant, l auteur, la
    // date ou le motif rendrait ce correctif muet sans que rien ne le dise.
    const betragImPapierkorb = betragGenau(korbKarte && korbKarte.chip, POS_BETRAG);
    if (!betragImPapierkorb) {
      return { statut: "FAIL", lu: { karte: vorher.karte, frage, karteImPapierkorb: korbKarte },
        grund: `la carte de 🗑 PAPIERKORB ne porte pas le montant de la position : sa pastille dit « ${(korbKarte && korbKarte.chip) || "—"} »`
          + ` la ou la fiche attend ${POS_BETRAG.toFixed(2).replace(".", ",")} € (StatistikBereich.jsx l.1533-1535)` };
    }
    const korbFuss = korbKarte ? korbKarte.fuss : null;
    // Le motif que la recette vient de donner est la SEULE trace relisible
    // sous ce profil : la vue `verlauf` lui est fermee (roles.js l.210). S il
    // n est pas dans le pied de carte, la suppression est anonyme a l ecran.
    if (!korbFuss || !korbFuss.includes(GRUND_MARKE)) {
      return { statut: "FAIL", lu: { karte: vorher.karte, frage, karteImPapierkorb: korbKarte, korbFuss },
        grund: "le pied de la carte de 🗑 ne redit pas le motif donne a la boite"
          + ` (il porte « ${korbFuss || "rien du tout"} », on y cherchait « ${GRUND_MARKE} ») :`
          + " l auteur, la date et le motif sont ce que le correctif du 04.09 a ajoute a la corbeille,"
          + " et ce profil n a pas la vue `verlauf` pour les relire ailleurs" };
    }

    return { statut: "PASS", lu: {
      position: POS_WEG,
      vorbedingung: vor.schritte,
      karteVorher: vorher.karte,
      frage: { titel: frage.titel, text: frage.text, details: frage.details, motivPflicht: frage.hatEingabe,
        motivMehrzeilig: frage.motivMehrzeilig, motivMarke: frage.motivMarke,
        // La boite garde-t-elle AUSSI un mot de securite ? Le rapport le dit,
        // pour que le pupitre sache ce que la recette a eu a remplir.
        wortPflicht: frage.hatWort, wort: frage.wort, felder: frage.felder,
        motivGegeben: (ja.gefuellt && ja.gefuellt.getan) || null, nenntBetrag },
      karteImPapierkorb: korbKarte,
      // Le pied de la carte de corbeille porte l auteur, la date et LE MOTIF
      // que la recette vient de donner : c est la trace que l ecran redit, et
      // les trois lignes ci-dessus l ont EXIGEE, pas seulement notee.
      korbFuss,
      betragImPapierkorb,
      papierkorbVorher: korbVorher ? { titel: korbVorher.titel, zahl: korbVorher.zahl } : null,
      papierkorbNachher: korbNachher ? { titel: korbNachher.titel, zahl: korbNachher.zahl } : null,
      toasts: toastText(gesehen),
      schreibungen: neu.schreibungen,
      gewartet_s: posiert.gewartet_s,
      // La fiche : « Et ensuite — la position reste visible dans PAPIERKORB,
      // prete pour la fonction suivante ». On l y laisse donc, et c est le
      // seul residu de cette ancre : un objet a nous, qui ne compte dans
      // aucune rentabilite.
      hinterlassen: `« ${POS_WEG} » reste dans 🗑 PAPIERKORB (objet fabrique par ce lot, 1,00 €, sans Baustelle et « nicht umlegen »)`,
    } };
  },

  // ----------------------------------------------------------
  //  S157 · Kostenmodell › Eigene Kosten wiederherstellen.
  //
  //  Fiche : section « PAPIERKORB » → « ↩ Wiederherstellen » sur une
  //  position ; question `frage()` qui dit « Der Betrag zählt wieder in der
  //  Rentabilität mit » ; motif OBLIGATOIRE (« Wiederherstellen braucht
  //  einen Grund », repository.js l.568) ; la porte remet la ligne ET sa
  //  Zuordnung d origine, refuse si un id identique existe deja. Cloche
  //  `an:"dispo:statistiker"`. « Et ensuite » : la position reapparait
  //  immediatement dans la Rentabilite.
  //
  //  L OBJET RAMENE EST A NOUS, ET IL NE TIENT A AUCUN CHANTIER.
  //  « BE-ST3 Zurueck » est fabrique puis mis a la corbeille par la
  //  precondition de cette ancre elle-meme, sans Baustelle et en
  //  « nicht umlegen ». La corbeille de la campagne, si elle en porte, n est
  //  ni lue ni touchee : ramener une position supprimee par un humain
  //  remettrait son montant dans la rentabilite d un vrai chantier.
  //
  //  QUATRE FAITS SE RELISENT, ET CHACUN EST UN VERDICT :
  //   ① la carte REAPPARAIT dans 📋 EIGENE KOSTEN et DISPARAIT de 🗑 — lire
  //      seulement le retour laisserait passer un doublon (la porte promet
  //      justement de ne pas en faire), lire seulement la disparition
  //      laisserait passer une perte ;
  //   ② sa pastille porte a nouveau le MONTANT ;
  //   ③ ses lignes sont celles d AVANT la suppression, comparees a la photo
  //      prise dans 📋 par la precondition — jamais a la carte de 🗑, qui est
  //      rendue par un autre gabarit ;
  //   ④ la position REPARAIT dans la file de Kosten-Zuordnung, batie sur
  //      `st.alleKosten`, d ou la corbeille est exclue : c est la seule
  //      relecture, ouverte a ce profil, du « elle recompte » de la fiche.
  //  Tout cela apres RECHARGEMENT pour les trois premiers.
  // ----------------------------------------------------------
  "statistiker-eigene-kosten-wiederherstellen": async (page, o, g) => {
    await anfangLot(page);
    const vor = await vorbedingung(page, o, g, POS_ZURUECK, "papierkorb");
    if (!vor.ok) return { statut: vor.art || "FAIL", lu: { vorbedingung: vor.schritte, ...(vor.lu ? { formular: vor.lu } : {}) }, grund: vor.grund };

    const korbVorher = await karteVon(page, SEK.papierkorb, POS_ZURUECK);
    if (!korbVorher.sektion) {
      return { statut: "BLOCKED", lu: { vorbedingung: vor.schritte, sigel: await sigelListe(page) },
        grund: "la section 🗑 PAPIERKORB — GELÖSCHTE EIGENE KOSTEN n est pas rendue : elle n existe que si la corbeille porte au moins une position (StatistikBereich.jsx l.1520)" };
    }
    if (!korbVorher.karte) {
      return { statut: "FAIL", lu: { vorbedingung: vor.schritte, korb: korbVorher.alle },
        grund: `la position « ${POS_ZURUECK} » n est pas dans 🗑 PAPIERKORB apres la precondition` };
    }
    const eigeneVorher = await sektionLesen(page, SEK.eigene);

    const klick = await karteGeste(page, SEK.papierkorb, POS_ZURUECK, GESTE_KARTE.wiederherstellen);
    if (!klick.ok) {
      return { statut: "BLOCKED", lu: { karte: korbVorher.karte }, grund: klick.grund };
    }
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { karte: korbVorher.karte },
        grund: "« ↩ Wiederherstellen » n a ouvert AUCUNE boite : remettre un montant dans la rentabilite est une decision, elle doit etre confirmee et motivee (StatistikBereich.jsx l.1297-1304)" };
    }
    const frage = boite.letzte;
    if (!frage.hatEingabe) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { karte: korbVorher.karte, frage },
        grund: "la boite de restauration n exige AUCUN motif, alors que la porte le refuse sans (« Wiederherstellen braucht einen Grund », repository.js l.568)" };
    }
    // La boite dit « Bezeichnung · Betrag » puis « Der Betrag zählt wieder in
    // der Rentabilität mit » : ce qu on remet a compter doit etre CHIFFRE
    // devant celui qui signe. C est un verdict, pas une note.
    const nenntBetrag = betragGenau(frage.ganz, POS_BETRAG);
    if (!nenntBetrag) {
      await frageAbbrechen(page);
      return { statut: "FAIL", lu: { karte: korbVorher.karte, frage },
        grund: `la boite de restauration ne NOMME pas le montant qui va recompter (${POS_BETRAG.toFixed(2).replace(".", ",")} €) :`
          + ` elle dit « ${frage.text || frage.ganz} » (StatistikBereich.jsx l.1299-1302)` };
    }
    const ja = await frageBestaetigen(page, GRUND("Eigene Kosten wiederherstellen", g));
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { karte: korbVorher.karte, frage }, grund: ja.grund }; }

    const posiert = await warteBis(async () => ({
      eigene: await karteVon(page, SEK.eigene, POS_ZURUECK),
      korb: await karteVon(page, SEK.papierkorb, POS_ZURUECK),
    }), (x) => !!x.eigene.karte && !x.korb.karte, { sekunden: 45 });
    const gesehen = await toasts(page);
    if (!posiert.ok) {
      const l = posiert.letzte;
      return { statut: "FAIL",
        lu: { karte: korbVorher.karte, frage, nachher: { inEigene: !!(l.eigene && l.eigene.karte), inKorb: !!(l.korb && l.korb.karte) }, toasts: toastText(gesehen) },
        grund: (l.eigene && l.eigene.karte)
          ? `la position « ${POS_ZURUECK} » est revenue dans 📋 mais reste AUSSI dans 🗑 : elle est comptee deux fois`
          : `la position « ${POS_ZURUECK} » n est pas revenue dans 📋 EIGENE KOSTEN 45 s apres la confirmation`
            + (gesehen.length ? ` ; l ecran dit : « ${toastText(gesehen)} »` : "") };
    }

    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { karte: korbVorher.karte, nachSofort: posiert.letzte.eigene.karte }, grund: neu.grund };
    const auf2 = await zumSchirm(page, o, SCHIRM.kosten);
    if (!auf2.ok) return { statut: "FAIL", lu: { karte: korbVorher.karte }, grund: auf2.grund };
    const nachLaden = await warteBis(async () => ({
      eigene: await karteVon(page, SEK.eigene, POS_ZURUECK),
      korb: await karteVon(page, SEK.papierkorb, POS_ZURUECK),
    }), (x) => !!x.eigene.karte && !x.korb.karte, { sekunden: 30 });
    if (!nachLaden.ok) {
      return { statut: "FAIL",
        lu: { karte: korbVorher.karte, frage, nachSofort: posiert.letzte.eigene.karte,
          nachLaden: { inEigene: !!(nachLaden.letzte.eigene && nachLaden.letzte.eigene.karte), inKorb: !!(nachLaden.letzte.korb && nachLaden.letzte.korb.karte) },
          schreibungen: neu.schreibungen },
        grund: "la restauration a ete relue a l ecran puis le rechargement l a defaite : l ecriture n a pas ete gardee" };
    }
    const zurueck = nachLaden.letzte.eigene.karte;
    const eigeneNachher = await sektionLesen(page, SEK.eigene);

    // ① LE MONTANT EST REVENU. « Der Betrag zählt wieder mit » : si la
    // pastille ne porte plus le montant, la ligne est revenue vide et la
    // promesse de la porte (« la ligne ET sa Zuordnung, entieres ») est fausse.
    const betragZurueck = betragGenau(zurueck && zurueck.chip, POS_BETRAG);
    if (!betragZurueck) {
      return { statut: "FAIL", lu: { karte: korbVorher.karte, frage, karteZurueck: zurueck },
        grund: `la position est revenue dans 📋 EIGENE KOSTEN SANS son montant : sa pastille dit « ${(zurueck && zurueck.chip) || "—"} »`
          + ` la ou la corbeille portait ${POS_BETRAG.toFixed(2).replace(".", ",")} €` };
    }

    // ② LA LIGNE REVIENT « EXACTEMENT COMME AVANT ». La comparaison se fait
    // contre la photo prise dans 📋 AVANT la suppression, jamais contre la
    // carte de 🗑 : les deux sections ont des gabarits differents (le
    // troisieme span de 🗑 dit toujours la Baustelle ou « Pauschal / global »,
    // celui de 📋 dit la regle de ventilation effective). Comparer 🗑 a 📋
    // rendrait FAUX pour une position « nicht umlegen » — la notre — et les
    // deux premiers spans seuls, eux, sont identiques PAR CONSTRUCTION dans
    // les deux gabarits : les comparer ne prouvait rien.
    const vorherKarte = vor.eigeneVorher || null;
    const zeilenGleich = vorherKarte && zurueck
      ? JSON.stringify(zurueck.zeilen) === JSON.stringify(vorherKarte.zeilen)
      : null;
    if (zeilenGleich === false) {
      return { statut: "FAIL", lu: { karte: korbVorher.karte, frage, karteZurueck: zurueck, karteVorLoeschung: vorherKarte },
        grund: "la ligne est revenue AUTREMENT qu elle n etait : 📋 disait "
          + `« ${vorherKarte.zeilen.join(" | ")} » avant la suppression et dit « ${zurueck.zeilen.join(" | ")} » apres le retour.`
          + " La fiche promet la ligne ET sa Zuordnung d origine, entieres (repository.js l.566-604)" };
    }

    // ③ « ET ENSUITE : la position reapparait immediatement dans la
    // Rentabilite, avec la Zuordnung qu elle portait. » Cet effet-la ne se lit
    // PAS sur l ecran Kostenmodell. La file de Kosten-Zuordnung, elle, est
    // batie sur `st.alleKosten` (StatistikBereich.jsx l.363-366), d ou la
    // corbeille est exclue (hooks.js l.140-151) : une position rendue y
    // REPARAIT, une position restee de cote non. C est la seule relecture de
    // cet effet ouverte a ce profil.
    let zuordnung = null;
    const aufZu = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!aufZu.ok) {
      zuordnung = { gemessen: false, grund: aufZu.grund };
    } else {
      const inFile = await warteBis(async () => {
        const offen = (await kartenLesen(page, SEK.vorschlaege)) || [];
        const erledigt = (await kartenLesen(page, SEK.erledigt)) || [];
        return [...offen, ...erledigt].find((k) => k.titel.includes(POS_ZURUECK)) || null;
      }, (k) => !!k, { sekunden: 30 });
      if (!inFile.ok) {
        return { statut: "FAIL", lu: { karte: korbVorher.karte, frage, karteZurueck: zurueck },
          grund: `la position « ${POS_ZURUECK} » est bien revenue dans 📋 EIGENE KOSTEN, mais elle ne reparait PAS dans la file de`
            + " Kosten-Zuordnung 30 s apres : elle ne compte donc nulle part. La fiche annonce l inverse"
            + " (« sie erscheint sofort wieder in der Rentabilität, mit ihrer Zuordnung »)" };
      }
      // Le statut se lit dans sa pastille et sa CLASSE de couleur, jamais dans
      // le libelle d un bouton qui PROPOSE la decision.
      zuordnung = { gemessen: true, titel: inFile.letzte.titel, chip: inFile.letzte.chip,
        chipKlassen: inFile.letzte.chipKlassen, zeilen: inFile.letzte.zeilen };
    }

    return { statut: "PASS", lu: {
      position: POS_ZURUECK,
      vorbedingung: vor.schritte,
      karteImPapierkorb: korbVorher.karte,
      karteVorLoeschung: vorherKarte,
      frage: { titel: frage.titel, text: frage.text, details: frage.details, motivPflicht: frage.hatEingabe,
        motivMehrzeilig: frage.motivMehrzeilig, motivMarke: frage.motivMarke,
        // La boite garde-t-elle AUSSI un mot de securite ? Le rapport le dit,
        // pour que le pupitre sache ce que la recette a eu a remplir.
        wortPflicht: frage.hatWort, wort: frage.wort, felder: frage.felder,
        motivGegeben: (ja.gefuellt && ja.gefuellt.getan) || null, nenntBetrag },
      karteZurueck: zurueck,
      betragZurueck,
      zeilenGleich,
      // Quand la precondition a trouve la position DEJA dans 🗑, aucune photo
      // de 📋 n a pu etre prise : on le dit, au lieu de laisser croire que la
      // comparaison complete a eu lieu.
      vergleichVollstaendig: zeilenGleich != null,
      ...(zeilenGleich == null
        ? { vergleichHinweis: "la position etait deja dans 🗑 au depart : la ligne d avant la suppression n a pas pu etre photographiee, seul le montant a pu etre juge" }
        : {}),
      ausPapierkorbVerschwunden: true,
      zuordnungNachRueckgabe: zuordnung,
      eigeneVorher: eigeneVorher ? { titel: eigeneVorher.titel, zahl: eigeneVorher.zahl } : null,
      eigeneNachher: eigeneNachher ? { titel: eigeneNachher.titel, zahl: eigeneNachher.zahl } : null,
      toasts: toastText(gesehen),
      schreibungen: neu.schreibungen,
      gewartet_s: posiert.gewartet_s,
      hinterlassen: `« ${POS_ZURUECK} » reste dans 📋 EIGENE KOSTEN (objet fabrique par ce lot, 1,00 €, sans Baustelle et « nicht umlegen » : il ne compte dans la rentabilite d aucun chantier)`,
    } };
  },

  // ----------------------------------------------------------
  //  S158 · Kostenmodell › Remontées aus den Abteilungen (lecture).
  //
  //  Fiche : lecture PURE, aucun droit d ecriture ici. La section liste
  //  `st.verwaltungKosten` + `st.fuhrparkKosten` (n°413 a corrige l oubli
  //  des couts Fuhrpark) ; `useStatistik()` assemble SIX sources
  //  (Verwaltung, Fuhrpark, Material, Kraftstoff, Unterkunft, plus les
  //  Kosten propres) ; chaque source affiche sa provenance REELLE
  //  (`kostenQuelleLabel`) — « Fuhrpark », « Kraftstoff », « Material »,
  //  « Unterkunft », « Statistiker (selbst) » ou « Verwaltung » — « jamais
  //  un booleen a deux issues » (correctif n°414).
  //
  //  UNE LECTURE SE JOUE SUR DEUX ECRANS, parce que la fiche nomme deux
  //  choses qui ne vivent pas au meme endroit :
  //   ① la LISTE, dans la section ↗ de la vue « Kostenmodell » — son
  //      compteur est la somme des deux familles, et chaque carte porte sa
  //      categorie, sa date et sa cible ;
  //   ② les PROVENANCES, sur les cartes de la vue « Kosten-Zuordnung », ou
  //      chaque position remontee devient un Vorschlag et affiche « ↗ » +
  //      son libelle de source (StatistikBereich.jsx l.599, l.620).
  //  Le titre allemand de la section a change le 11.09 (« REMONTÉES » etait
  //  une clef i18n francaise qui donnait un contresens en polonais et en
  //  turc) : on ne cherche donc AUCUN mot, on vise le pictogramme ↗.
  //
  //  DEUX CONTROLES ETAIENT VRAIS D AVANCE, ET ILS ONT ETE REMPLACES.
  //  ① Le compteur de l en-tete ne pouvait PAS differer du nombre de cartes :
  //     l en-tete ecrit `st.verwaltungKosten.length + st.fuhrparkKosten.length`
  //     (l.1557) et la liste juste en dessous rend
  //     `[...st.verwaltungKosten, ...st.fuhrparkKosten].map(...)` — le MEME
  //     tableau, compte deux fois. Comparer l un a l autre revenait a comparer
  //     une chose a elle-meme.
  //  ② « chaque carte porte une provenance non vide » ne pouvait pas etre faux
  //     non plus : `ZuordnungItem` rend `<span>↗ {quelleLabel}</span>` SANS
  //     condition (l.620) et `kostenQuelleLabel` (logic.js l.1618-1629) finit
  //     par `return "Verwaltung"` — elle ne rend jamais la chaine vide.
  //  Ce controle-la reste (il attrape la disparition du span lui-meme, qui est
  //  une vraie regression de rendu), mais il ne porte plus le verdict.
  //
  //  CE QUI PORTE LE VERDICT MAINTENANT : un CROISEMENT. La section ↗ est
  //  batie sur `verwaltungKosten + fuhrparkKosten` ; la file de
  //  Kosten-Zuordnung, elle, part de `st.alleKosten` (l.363-366), qui contient
  //  ces deux familles PLUS les Kosten propres et les positions derivees. La
  //  file est donc, par construction, un SUR-ENSEMBLE de la section ↗ : tout
  //  titre lu dans ↗ doit se retrouver dans la file, et un titre qui manque
  //  est nomme. C est exactement la forme du defaut n°413 — la section ↗ ne
  //  lisait que `verwaltungKosten` et perdait toute la famille Fuhrpark — et
  //  c est ce croisement, non un compteur qui se compare a lui-meme, qui
  //  l aurait vu.
  //
  //  LE n°414 NE SE JUGE PAS ICI, ET LE RAPPORT LE DIT. La file peut n offrir
  //  qu une seule provenance sans que rien ne soit casse : un monde qui ne
  //  porte que des couts de la Verwaltung en est un cas legitime, et rien, sur
  //  CET ecran, ne permet de distinguer « une seule famille dans le monde » de
  //  « six familles etiquetees pareil ». Le lot rapporte donc les provenances
  //  distinctes ET dit explicitement quand le controle n est pas applicable,
  //  au lieu de rendre un PASS muet sur une mesure qui ne mesure rien.
  // ----------------------------------------------------------
  "statistiker-remontees": async (page, o) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.kosten);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const kopf = await sektionLesen(page, SEK.abteilungen);
    if (!kopf) {
      return { statut: "BLOCKED", lu: { sigel: await sigelListe(page) },
        grund: "la section ↗ KOSTEN AUS DEN ABTEILUNGEN n est pas rendue sur l ecran Kostenmodell (StatistikBereich.jsx l.1556-1597)" };
    }
    const karten = (await kartenLesen(page, SEK.abteilungen)) || [];
    // Le compteur reste RAPPORTE — il dit ce que l ecran affiche — mais il
    // n est plus compare aux cartes : l en-tete et la liste lisent le meme
    // tableau (voir l en-tete de l ancre).
    // Le hint sous le titre : la fiche le nomme comme le renvoi explicite
    // (« Zuordnung im Reiter Kosten-Zuordnung »). On le RAPPORTE, on ne le
    // juge pas : il est traduit.
    const hinweis = await page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => nu((x.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "↗");
      return s ? nu((s.querySelector(".sec-b .hint") || {}).innerText).slice(0, 220) : null;
    });
    // Aucune ecriture ne part de cette section : elle ne doit porter AUCUN
    // bouton d action sur ses cartes (la fiche : « Rien — aucune ecriture
    // n emane de cette section »).
    const knoepfe = karten.reduce((n, k) => n + k.knoepfe.length, 0);

    // ② l autre ecran : la file de Kosten-Zuordnung. C est LUI qui permet de
    // juger la section ↗ sans la comparer a elle-meme.
    const auf2 = await zumSchirm(page, o, SCHIRM.zuordnung);
    let quellen = null, zuordnungKarten = 0, ohneQuelle = 0, fehlende = [];
    if (auf2.ok) {
      const offen = (await kartenLesen(page, SEK.vorschlaege)) || [];
      const erledigt = (await kartenLesen(page, SEK.erledigt)) || [];
      const alle = [...offen, ...erledigt];
      zuordnungKarten = alle.length;
      const gelesen = alle.map((k) => (k.zeilen.find((z) => z.startsWith("↗")) || "").replace(/^↗\s*/, "").trim());
      ohneQuelle = gelesen.filter((q) => !q).length;
      quellen = [...new Set(gelesen.filter(Boolean))];
      // LE CROISEMENT. Les deux ecrans rendent le titre par la MEME fonction
      // (`💶 ` + `kostenPositionLabel`), et la file part d un sur-ensemble :
      // un titre de ↗ absent de la file est une famille perdue en chemin.
      const inDerFile = new Set(alle.map((k) => k.titel));
      fehlende = karten.map((k) => k.titel).filter((t) => !inDerFile.has(t));
    }
    if (auf2.ok && karten.length > 0 && zuordnungKarten > 0 && fehlende.length) {
      return { statut: "FAIL",
        lu: { kopf, kartenAbteilungen: karten.length, zuordnungKarten, fehlende: fehlende.slice(0, 12), quellen },
        grund: `${fehlende.length} position(s) de la section ↗ ne se retrouvent PAS dans la file de Kosten-Zuordnung`
          + ` (${fehlende.slice(0, 5).join(" ; ")}${fehlende.length > 5 ? " …" : ""}) :`
          + " la file est batie sur `st.alleKosten`, qui contient les deux familles de la section ↗ — une position visible ici"
          + " et absente la-bas est un cout qui a perdu sa file de Zuordnung (la forme du defaut n°413)" };
    }
    if (auf2.ok && zuordnungKarten > 0 && ohneQuelle > 0) {
      return { statut: "FAIL",
        lu: { kopf, kartenAbteilungen: karten.length, zuordnungKarten, ohneQuelle, quellen },
        grund: `${ohneQuelle} carte(s) de la file de Zuordnung sur ${zuordnungKarten} n affichent AUCUNE provenance (« ↗ … ») : le correctif n°414 veut que chaque cout dise d ou il vient` };
    }

    // Le n°414 : ce qui est mesurable ici, et ce qui ne l est pas. On NE rend
    // PAS un PASS muet sur une mesure inapplicable (voir l en-tete).
    const n414 = !auf2.ok
      ? { anwendbar: false, grund: `la file de Kosten-Zuordnung n a pas pu etre ouverte : ${auf2.grund}` }
      : !zuordnungKarten
        ? { anwendbar: false, grund: "la file de Kosten-Zuordnung est vide : aucune provenance a lire" }
        : (quellen || []).length > 1
          ? { anwendbar: true, erfuellt: true, quellen }
          : { anwendbar: false, quellen,
            grund: `les ${zuordnungKarten} carte(s) de la file portent toutes la MEME provenance (« ${(quellen || [])[0] || "—"} »).`
              + " Cet ecran ne permet pas de dire si le monde ne porte qu une seule famille de couts (cas legitime) ou si les six"
              + " sources sont retombees sur une seule etiquette (le defaut n°414) : le controle n est pas applicable, il n est PAS reussi" };

    return { statut: "PASS", lu: {
      sektion: { titel: kopf.titel, zahl: kopf.zahl, leer: kopf.leer },
      hinweis,
      kartenGelesen: karten.length,
      aktionsknoepfe: knoepfe,
      nurLesen: knoepfe === 0,
      beispiele: karten.slice(0, 8).map((k) => ({ titel: k.titel, betrag: k.chip, zeilen: k.zeilen })),
      // Le croisement qui porte le verdict : toutes les positions de ↗ se
      // retrouvent dans la file, nommement.
      abgleichMitZuordnung: auf2.ok
        ? { gemessen: true, karten: zuordnungKarten, fehlende: fehlende.length, alleWiedergefunden: !fehlende.length }
        : { gemessen: false, grund: auf2.grund },
      // Les six sources que `useStatistik()` assemble se LISENT ici sous
      // forme de libelles de provenance : on rapporte l ensemble distinct.
      zuordnung: auf2.ok ? { karten: zuordnungKarten, quellen } : { fehler: auf2.grund },
      n414,
    } };
  },

  // ----------------------------------------------------------
  //  S158 · Defizit-Analyse › choisir une Baustelle et lire les Maßnahmen.
  //
  //  Fiche : « DEFIZIT — GESAMTÜBERSICHT » (Netto-Ergebnis, Gesamt-
  //  Fehlbetrag, nombres defizitär/profitabel, Ø Marge) puis la liste des
  //  chantiers deficitaires, pire d abord, chacun CLIQUABLE ; la selection
  //  appelle `defizitAnalyse(row, zeilen)` et rend un verdict a TROIS
  //  branches (defizitär / unvollständig « pas d Erlös » / profitabel —
  //  « jamais une coche verte sur une perte », correctif n°87) ; le tableau
  //  « Kostenposten vs mediane comparable » ; et « MASSNAHMEN & HEBEL ».
  //  Lecture pure : aucune ecriture ne part de cet ecran.
  //
  //  LA CIBLE DOIT ETRE UNE AUTRE BAUSTELLE, ET LE CHANGEMENT DOIT SE VOIR.
  //  L ancienne version choisissait la cible par
  //  `karten.find((k) => !k.titel.includes(jetzt)) || karten[0]` : quand UNE
  //  SEULE Baustelle est deficitaire — le cas courant, et justement celle que
  //  `DefizitTab` selectionne au depart (l.1610) — `find` ne trouvait rien et
  //  le repli rendait la carte DEJA choisie. Le clic etait alors un no-op, la
  //  condition d attente etait vraie a la premiere lecture, et l ancre rendait
  //  PASS sur un geste qui n avait rien change. Meme piege avec un `jetzt`
  //  vide : `String(jetzt || " ")` valait un ESPACE, que tout titre
  //  « ▼ NOM » contient. La cible se choisit donc par EGALITE STRICTE du nom,
  //  et si le monde n offre qu une seule ligne, l ancre rend BLOCKED en le
  //  disant — un BLOCKED honnete vaut mieux qu un vert sur un geste nul.
  //
  //  ET LE CHANGEMENT SE LIT SUR CE QUE REACT SEUL PEINT. `gewaehlt` est
  //  `sel.value` : dans la voie du selecteur, c est EXACTEMENT la valeur que
  //  la recette vient d y poser avec le setter natif, et un `<select>`
  //  controle (l.1676) la garde meme si React n a jamais traite l evenement.
  //  La preuve est donc ailleurs :
  //   · quand la cible est une des cartes 🚨, sa classe « on » — posee par
  //     React depuis l etat `sel` (l.1654), jamais par nous — doit passer sur
  //     elle et QUITTER la carte precedente ;
  //   · sinon, le bandeau `.st-verdict` ou le tableau des postes doivent
  //     DIFFERER de ce qu ils disaient avant le geste.
  //  Sans l un de ces deux faits, c est un FAIL, pas un PASS.
  //
  //  ET LE CORRECTIF n°87 SE MESURE VRAIMENT, PAR LE SELECTEUR. Le controle
  //  d avant lisait la classe de `.st-verdict` sur une cible prise dans la
  //  liste des cartes — or ces cartes sont `zeilen.filter((r) => r.defizit)`
  //  (l.1618) et le bandeau se peint avec le MEME drapeau
  //  (`row.defizit ? "neg" : row.erloesFehlt ? "warn" : "pos"`, l.1712) : une
  //  ligne venue des cartes porte « neg » par construction, dans le code
  //  corrige COMME dans celui d avant le n°87. Le controle ne pouvait donc
  //  jamais se declencher sur le chemin reellement emprunte.
  //  Le selecteur, lui, rend la MEME regle a trois branches sous une autre
  //  forme : « ▼ » deficitaire, « ◻ » sans Erlös, « ▲ » profitable, suivi du
  //  Gewinn entre parentheses (l.1681). On balaie donc TOUTES ses options, en
  //  lecture seule, et toute option « ▲ » portant un Gewinn negatif est un
  //  FAIL nomme — une fleche montante devant une perte, mot pour mot le n°87.
  //  Le controle sur `.st-verdict` reste, il ne coute rien.
  // ----------------------------------------------------------
  "statistiker-defizit": async (page, o) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.defizit);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    /** L etat complet de l ecran d analyse. */
    // 09.10.2026, audit lot 1 : le selecteur de l en-tete 🔎 est une
    // JosanWahl (StatistikBereich.jsx l.1713). Sa valeur (la Baustelle nue)
    // et ses options ne sont plus dans le DOM ferme : `gewaehlt` se deduit du
    // libelle « <▼|◻|▲> <Baustelle> (<eur>) » (l.1718) sans le signe ni la
    // derniere parenthese, et les options se lisent dans la feuille, une
    // seule fois (`mitOptionen`), jamais pendant une attente.
    const ohneHabit = (t) => String(t || "").replace(/\s+/g, " ").trim().replace(/^[▼◻▲]\s*/u, "").replace(/\s*\([^()]*\)$/, "").trim();
    const analyseLesen = async (mitOptionen = false) => {
      const r = await analyseLesenRoh();
      if (!r || !r.analyse || !r.analyse.hauswahl) return r;
      r.analyse.gewaehlt = r.analyse.gewaehltText != null ? ohneHabit(r.analyse.gewaehltText) : null;
      if (mitOptionen) {
        const o2 = await wahlOptionenLesen(page, { innerhalb: "[data-be-ziel=\"st3-defizit\"]", index: 0 });
        r.analyse.optionen = o2.ok ? (o2.optionen || []).map((x) => ({ wert: ohneHabit(x.text), text: String(x.text || "").replace(/\s+/g, " ").trim() })) : [];
      }
      return r;
    };
    const analyseLesenRoh = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")];
      const parSigel = (sg) => secs.find((x) => nu((x.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === sg) || null;
      const ueber = parSigel("🚨");
      const ana = parSigel("🔎");
      const verdict = ana && ana.querySelector(".st-verdict");
      const tab = ana && ana.querySelector("table.tbl.tbl-karten");
      const sel = ana && ana.querySelector(".sec-act select");
      const jw = !sel && ana ? ana.querySelector(".sec-act .jw-knopf") : null;
      if (jw) {
        document.querySelectorAll("[data-be-ziel=\"st3-defizit\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
        ana.querySelector(".sec-act").setAttribute("data-be-ziel", "st3-defizit");
      }
      return {
        uebersicht: ueber ? {
          chips: [...ueber.querySelectorAll(".kf-chip")].map((c) => ({ text: nu(c.innerText), klassen: String(c.className) })),
          karten: [...ueber.querySelectorAll(".kf-liste .kf-item")].map((k, i) => ({
            i,
            titel: nu((k.querySelector(".kf-item-t") || {}).innerText),
            gewinn: nu((k.querySelector(".kf-item-h .kf-chip.rot") || {}).innerText),
            fuss: nu((k.querySelector(".kf-item-g") || {}).innerText).slice(0, 220),
            aktiv: k.classList.contains("on"),
          })),
          leer: !!ueber.querySelector(".sec-b .empty"),
        } : null,
        analyse: ana ? {
          gewaehlt: sel ? sel.value : null,
          hauswahl: !!jw,
          gewaehltText: jw ? nu((jw.querySelector(".jw-wert") || {}).textContent) : null,
          optionen: sel ? [...sel.options].map((x) => ({ wert: x.value, text: nu(x.text) })) : [],
          verdict: verdict ? { text: nu(verdict.innerText).slice(0, 300), klassen: String(verdict.className) } : null,
          posten: tab ? [...tab.querySelectorAll("tbody tr")].map((tr) => {
            const td = [...tr.querySelectorAll("td")].map((x) => nu(x.innerText));
            return { posten: td[0], betrag: td[1], anteil: td[2], median: td[3], abweichung: td[4], ueber: tr.classList.contains("st-neg") };
          }) : null,
          massnahmen: [...ana.querySelectorAll(".kf-liste .kf-item.orange")].map((k) => ({
            text: nu((k.querySelector(".kf-item-t") || {}).innerText),
            betrag: nu((k.querySelector(".kf-chip") || {}).innerText) || null,
          })),
          keineHebel: !!ana.querySelector(".sec-b .empty"),
          periode: nu((ana.querySelector(".st-period .st-nav b.tnum") || {}).innerText) || null,
        } : null,
      };
    });

    const vorher = await analyseLesen(true);
    if (!vorher.analyse) {
      return { statut: "BLOCKED", lu: { sigel: await sigelListe(page), vorher },
        grund: "la section 🔎 DEFIZIT-ANALYSE n est pas rendue : l ecran ne porte peut-etre aucune Baustelle en activite sur la periode (« Keine Baustellen mit Aktivität in diesem Zeitraum »)" };
    }
    if (!vorher.analyse.optionen.length) {
      return { statut: "BLOCKED", lu: { vorher },
        grund: "le selecteur de Baustelle de la Defizit-Analyse ne propose aucune ligne : aucun chantier n a d activite sur la periode affichee" };
    }

    // LE n°87, AVANT MEME DE TOUCHER A QUOI QUE CE SOIT. Le selecteur porte
    // la regle a trois branches sous sa forme la plus courte : un prefixe et
    // un montant, pour CHAQUE Baustelle de la periode. On la lit en entier,
    // sans changer la selection — donc sans rien poser, pas meme un etat
    // d affichage. Une fleche montante « ▲ » devant un Gewinn negatif est le
    // n°87 mot pour mot.
    const zeichenFehler = vorher.analyse.optionen
      .map((x) => ({ text: x.text, wert: x.wert,
        zeichen: (String(x.text || "").match(/^[▼◻▲]/) || [])[0] || null,
        gewinn: zahl((String(x.text || "").match(/\(([^)]*)\)\s*$/) || [])[1]) }))
      .filter((x) => x.zeichen === "▲" && x.gewinn != null && x.gewinn < 0);
    if (zeichenFehler.length) {
      return { statut: "FAIL", lu: { optionen: vorher.analyse.optionen, verletzungen: zeichenFehler },
        grund: `${zeichenFehler.length} Baustelle(n) portent la fleche MONTANTE « ▲ » (profitabel) devant un Gewinn NEGATIF : `
          + zeichenFehler.map((x) => `« ${x.text} »`).join(" ; ")
          + " — c est exactement le defaut n°87 (StatistikBereich.jsx l.1681), une coche verte sur une perte" };
    }

    // La cible : une AUTRE Baustelle que celle deja choisie, pour que le
    // changement se VOIE. Les cartes deficitaires d abord (le geste que la
    // fiche decrit), le selecteur en repli. L EGALITE EST STRICTE, ET IL N Y A
    // PLUS DE REPLI SUR LA LIGNE COURANTE : cliquer la carte deja selectionnee
    // et appeler cela un changement etait le faux vert de cette ancre.
    const jetzt = vorher.analyse.gewaehlt;
    const karten = (vorher.uebersicht && vorher.uebersicht.karten) || [];
    const kartenName = (k) => String(k.titel || "").replace(/^▼\s*/, "").trim();
    const karteZiel = karten.find((k) => kartenName(k) && kartenName(k) !== String(jetzt || "")) || null;
    const optZiel = vorher.analyse.optionen.find((x) => x.wert !== jetzt) || null;
    if (!karteZiel && !optZiel) {
      return { statut: "BLOCKED",
        lu: { vorher, gewaehlt: jetzt, optionen: vorher.analyse.optionen, defizitKarten: karten.length },
        grund: `la periode affichee n offre qu UNE seule ligne (« ${jetzt || "—"} ») : changer de Baustelle, qui EST le geste de la`
          + " fiche, ne peut pas se mesurer — il n y a rien vers quoi aller, et le selecteur ne propose aucune autre valeur."
          + " Ce qui manque au pupitre : une periode portant au moins deux Baustellen en activite." };
    }

    let weg = null, ziel = null;
    if (karteZiel) {
      weg = "carte de la liste 🚨 (le geste de la fiche)";
      ziel = karteZiel.titel.replace(/^▼\s*/, "").trim();
      const klick = await page.evaluate((i) => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => nu((x.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "🚨");
        const b = s && [...s.querySelectorAll(".kf-liste .kf-item")][i];
        if (!b) return { ok: false, grund: `la carte n° ${i} de la liste 🚨 n existe plus` };
        if (b.disabled) return { ok: false, grund: `la carte n° ${i} est fermee` };
        b.scrollIntoView({ block: "center", behavior: "instant" });
        b.click();
        return { ok: true, titel: nu((b.querySelector(".kf-item-t") || {}).innerText) };
      }, karteZiel.i);
      if (!klick.ok) return { statut: "BLOCKED", lu: { vorher }, grund: klick.grund };
    } else {
      weg = karten.length
        ? "selecteur ▼ de l en-tete 🔎 (la seule carte 🚨 est celle qui est DEJA choisie : la cliquer ne changerait rien)"
        : "selecteur ▼ de l en-tete 🔎 (aucune Baustelle deficitaire a cliquer)";
      ziel = optZiel.wert;
      // 09.10.2026 : sous la JosanWahl, l option se choisit a son rang dans
      // la feuille lue avant le geste (`vorher.analyse.optionen`).
      const gesetzt = vorher.analyse.hauswahl ? await (async () => {
        const rang = vorher.analyse.optionen.findIndex((x) => x.wert === ziel);
        if (rang < 0) return { ok: false, grund: `la Baustelle « ${ziel} » n est pas proposee` };
        const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"st3-defizit\"]", index: 0 }, rang, { marke: "st3-defizit" });
        return w.ok ? { ok: true } : { ok: false, grund: w.grund };
      })() : await page.evaluate((wert) => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => nu((x.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "🔎");
        const sel = s && s.querySelector(".sec-act select");
        if (!sel) return { ok: false, grund: "le selecteur de Baustelle est absent de l en-tete 🔎" };
        if (![...sel.options].some((x) => x.value === wert)) return { ok: false, grund: `la Baustelle « ${wert} » n est pas proposee` };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
        setter.call(sel, wert);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: true };
      }, ziel);
      if (!gesetzt.ok) return { statut: "BLOCKED", lu: { vorher }, grund: gesetzt.grund };
    }

    // L EFFET, JAMAIS LE CLIC — ET JAMAIS NON PLUS LA VALEUR QU ON VIENT DE
    // POSER. `gewaehlt` est `sel.value` : dans la voie du selecteur, c est
    // exactement ce que le setter natif a ecrit, et un `<select>` controle par
    // React le garde meme si l evenement `change` n a jamais ete traite. La
    // preuve tient donc a un SECOND fait, que React seul peut produire :
    //  · la classe « on » de la carte 🚨 de la cible (posee depuis l etat
    //    `sel`, l.1654) doit etre venue sur elle et AVOIR QUITTE la
    //    precedente — c est la mesure quand la cible est une carte ;
    //  · sinon, le bandeau `.st-verdict` ou le tableau des postes doivent
    //    DIFFERER de ce qu ils disaient avant le geste.
    const vorVerdict = ((vorher.analyse || {}).verdict || {}).text || null;
    const vorPosten = JSON.stringify((vorher.analyse || {}).posten || null);
    /** Le second fait, lu sur la mesure `x` rendue par `analyseLesen`. */
    const umgeschaltet = (x) => {
      if (!x || !x.analyse) return { ok: false, art: null };
      const karten2 = (x.uebersicht && x.uebersicht.karten) || [];
      const zielKarte = karten2.find((k) => kartenName(k) === ziel) || null;
      if (zielKarte) {
        const altKarte = karten2.find((k) => kartenName(k) === String(jetzt || "")) || null;
        return { ok: !!zielKarte.aktiv && !(altKarte && altKarte.aktiv), art: "classe « on » de la carte 🚨 (peinte par React depuis l etat `sel`)" };
      }
      const neuVerdict = (x.analyse.verdict || {}).text || null;
      const neuPosten = JSON.stringify(x.analyse.posten || null);
      return { ok: neuVerdict !== vorVerdict || neuPosten !== vorPosten,
        art: "bandeau `.st-verdict` ou tableau des postes recalcule (la cible n est pas une carte 🚨)" };
    };
    const nach = await warteBis(() => analyseLesen(),
      (x) => !!(x.analyse && x.analyse.gewaehlt === ziel && x.analyse.verdict) && umgeschaltet(x).ok,
      { sekunden: 20, pas: 500 });
    if (!nach.ok) {
      const l = nach.letzte || {};
      const la = l.analyse || {};
      const zweiter = umgeschaltet(l);
      return { statut: "FAIL", lu: { vorher, weg, ziel, nachher: l, zweiterNachweis: zweiter },
        grund: la.gewaehlt !== ziel
          ? `l ecran ne s est pas repositionne sur « ${ziel} » 20 s apres le geste : l analyse montre encore « ${la.gewaehlt} »`
          : `le selecteur porte bien « ${ziel} », mais RIEN de ce que React repeint ne l a suivi 20 s apres le geste`
            + ` (${zweiter.art}) : le bandeau disait « ${vorVerdict} » et dit « ${(la.verdict || {}).text} ».`
            + " Une valeur relue dans le `<select>` ou la recette vient de l ecrire ne prouve pas que l analyse a change de Baustelle." };
    }
    const a = nach.letzte.analyse;
    const zweiterNachweis = umgeschaltet(nach.letzte);
    if (!a.posten || !a.posten.length) {
      return { statut: "FAIL", lu: { vorher, weg, ziel, nachher: nach.letzte },
        grund: `le tableau « Kostenposten vs Median » est vide pour « ${ziel} » : la fiche le veut rempli poste par poste (Lohn, Kraftstoff, Material, Sonstige, Pauschal-Umlage)` };
    }

    // Le correctif n°87, second etage : la CLASSE du bandeau contre le Gewinn
    // de la meme ligne. Sur la voie des cartes, ce controle ne peut PAS se
    // declencher (une carte vient de `zeilen.filter((r) => r.defizit)` et le
    // bandeau se peint avec le meme drapeau) — le vrai balayage du n°87 a eu
    // lieu plus haut, sur toutes les options du selecteur. Celui-ci reste : il
    // couvre la voie du selecteur, ou la cible peut etre `erloesFehlt`.
    // Sous la JosanWahl, la lecture d apres n ouvre pas la feuille : les
    // options sont celles lues avant le geste (la periode n a pas change).
    const zeile = (a.optionen.length ? a.optionen : vorher.analyse.optionen).find((x) => x.wert === ziel);
    const gewinn = zeile ? zahl((zeile.text.match(/\(([^)]*)\)\s*$/) || [])[1]) : null;
    const klassen = a.verdict ? a.verdict.klassen : "";
    const istPos = /\bpos\b/.test(klassen);
    if (gewinn != null && gewinn < 0 && istPos) {
      return { statut: "FAIL", lu: { vorher, weg, ziel, gewinn, verdict: a.verdict, posten: a.posten },
        grund: `« ${ziel} » affiche un Gewinn de ${gewinn} et le bandeau porte le verdict VERT (.st-verdict pos) : c est exactement le defaut n°87, une coche verte sur une perte` };
    }

    return { statut: "PASS", lu: {
      weg,
      baustelle: ziel,
      vorherGewaehlt: jetzt,
      // Ce qui a prouve le changement, en toutes lettres.
      zweiterNachweis: zweiterNachweis.art,
      verdictVorher: vorVerdict,
      // Le balayage du n°87 sur TOUTES les Baustellen de la periode, pas
      // seulement sur la cible.
      zeichenGeprueft: vorher.analyse.optionen.length,
      zeichenVerletzungen: 0,
      uebersicht: nach.letzte.uebersicht ? {
        chips: nach.letzte.uebersicht.chips.map((c) => c.text),
        defizitaere: nach.letzte.uebersicht.karten.length,
        leer: nach.letzte.uebersicht.leer,
      } : null,
      verdict: a.verdict,
      verdictZweig: /\bneg\b/.test(klassen) ? "defizitär" : /\bwarn\b/.test(klassen) ? "unvollständig" : istPos ? "profitabel" : "unbekannt",
      gewinnDerZeile: gewinn,
      // Les cinq postes compares a la mediane, tels que l ecran les rend.
      posten: a.posten,
      postenUeberMedian: a.posten.filter((p) => p.ueber).map((p) => p.posten),
      massnahmen: a.massnahmen,
      keineHebel: a.keineHebel,
      periode: a.periode,
      nurLesen: true,
    } };
  },

  // ----------------------------------------------------------
  //  S158 · Kosten & Erlöse (Finanzen) › Rechnungs-Nr. am Kasten setzen.
  //
  //  24.09.2026 — L ANCRE SE JOUE, ET SUR UN OBJET DU BLOC BE SEULEMENT.
  //
  //  Jusqu ici elle restait BLOCKED, et le motif etait juste : `setKasten`
  //  (App.jsx, ancre `const setKasten=(r,nr)=>`) ecrit `blocks[bi].rechnr`
  //  PUIS appelle `reSync`, qui RECALCULE la croix « RE » de chaque jour du
  //  Kasten a partir des seules factures qui le couvrent — les croix RE que
  //  le module LN a posees sur les Kästen de la campagne auraient ete
  //  retirees, et le Statistiker n a pas la vue `ln` pour les relever avant.
  //
  //  LA CIBLE EST DESORMAIS UNE CARTE DU MOYEU (lot einsatzleiter-2), dans cet
  //  ordre : l Anforderungskasten (aucun LN, aucune facture : `reSync` n y a
  //  rien a retirer), puis le Zielkasten, puis le Probekasten — et seulement
  //  une carte dont le champ « Rechnungs-Nr. (Kasten) » est VIDE, si bien que
  //  le retrait rend exactement l etat trouve. Une carte de la campagne n est
  //  jamais visee. La voie manuelle (`add()`) n est PAS jouee : elle ecrirait
  //  dans `fin.rechnungen`, le registre que les Erlöse de tout le monde lisent.
  //
  //  LE GESTE, SON RETRAIT, ET LE PASS DEPEND DES DEUX :
  //   1. « BE-ST-RE-<lauf> » dans le champ, blur (`onBlur` → `setKasten`) :
  //      la puce « Nr. … nicht im Register » de LA carte porte ce numero ;
  //   2. le champ vide, blur : la puce disparait ;
  //   3. `schreibungenAbwarten(page, 240)`, UN rechargement : le champ de la
  //      carte relu est vide et aucune puce ne porte le numero.
  //  Chaque attente se fait par element, 240 s au plus.
  // ----------------------------------------------------------
  "statistiker-finanzen-rechnung": async (page, o) => {
    await anfangLot(page);
    const lauf = new Date().toISOString().replace(/[-:]/g, "").slice(4, 15);
    const nr = `BE-ST-RE-${lauf}`;
    const REIHE = ["BE-EL2 Anforderungskasten", "BE-EL2 Zielkasten", "BE-EL2 Probekasten"];
    const lu = { nr, reihenfolge: REIHE };

    const oeffnen = async () => {
      const auf = await zumSchirm(page, o, SCHIRM.finanzen);
      if (!auf.ok) return { ok: false, grund: auf.grund };
      const reiter = await page.evaluate(() => {
        const seg = document.querySelector(".seg2");
        const b = seg ? [...seg.querySelectorAll("button")] : [];
        if (!b.length) return { ok: false, grund: "la barre d onglets (.seg2) de Kosten & Erlöse n est pas rendue" };
        if (!b[0].classList.contains("on")) { b[0].scrollIntoView({ block: "center", behavior: "instant" }); b[0].click(); }
        return { ok: true };
      });
      if (!reiter.ok) return reiter;
      const karten = await warteBis(() => page.evaluate(() => document.querySelectorAll(".bst-card").length), (n) => n > 0, { sekunden: 240 });
      return karten.ok ? { ok: true, wo: auf.wo } : { ok: false, grund: "l onglet « Baustellen » ne rend aucune carte .bst-card en 240 s" };
    };
    /** Les cartes du moyeu, avec la valeur de leur champ et les puces de
     *  leur rangee « 1 · Automatisch ». Aucun libelle n y decide. */
    const moyeuLesen = () => page.evaluate((reihe) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      return [...document.querySelectorAll(".bst-card")].map((c, i) => {
        const titel = nu((c.querySelector(".bst-h .b") || {}).innerText);
        const r = c.querySelector(".bst-r");
        const feld = r && r.querySelector("input.inp.cell");
        return { i, titel, rang: reihe.findIndex((t) => titel.includes(t)),
          wert: feld ? String(feld.value || "") : null, feld: !!feld, aus: feld ? !!feld.disabled : null,
          chips: r ? [...r.querySelectorAll(".wchip")].map((w) => nu(w.textContent)) : [] };
      }).filter((k) => k.rang >= 0);
    }, REIHE);
    /** Ecrit `wert` dans le champ de la carte `titel`, puis le blur que
     *  `onBlur` attend. La carte se retrouve par son TITRE, jamais par son rang. */
    const setzen = (titel, wert) => page.evaluate(({ titel, wert }) => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const c = [...document.querySelectorAll(".bst-card")].find((x) => nu((x.querySelector(".bst-h .b") || {}).innerText) === titel);
      const feld = c && c.querySelector(".bst-r input.inp.cell");
      if (!feld || feld.disabled) return { ok: false, grund: "le champ « Rechnungs-Nr. (Kasten) » est absent ou ferme sur la carte" };
      feld.scrollIntoView({ block: "center", behavior: "instant" });
      feld.focus();
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(feld, String(wert));
      feld.dispatchEvent(new Event("input", { bubbles: true }));
      feld.dispatchEvent(new Event("change", { bubbles: true }));
      feld.blur();
      return { ok: true };
    }, { titel, wert });

    const auf = await oeffnen();
    if (!auf.ok) return { statut: "BLOCKED", lu, grund: auf.grund };
    const vorher = await moyeuLesen();
    lu.moyeu_vorher = vorher;
    const ziel = vorher.filter((k) => k.feld && !k.aus && k.wert === "").sort((a, b) => a.rang - b.rang)[0] || null;
    if (!ziel) {
      return { statut: "BLOCKED", lu,
        grund: vorher.length
          ? `les cartes du moyeu (${vorher.map((k) => `${k.titel} : « ${k.wert} »`).join(" · ")}) portent toutes deja une Rechnungs-Nr. ou un champ ferme : poser puis vider rendrait un etat qui n est pas celui trouve`
          : "aucune carte du moyeu « BE-EL2 … » n est rendue dans « Kosten & Erlöse › Baustellen » : precondition, le moyeu du lot einsatzleiter-2 (Anforderungskasten avec un homme, voir « be_el2_hub »). Les cartes de la campagne ne sont jamais visees : `reSync` y retirerait les croix RE du module LN" };
    }
    lu.karte = ziel.titel;

    // ① poser, relire la puce qui porte le numero.
    await toasts(page);
    const s1 = await setzen(ziel.titel, nr);
    if (!s1.ok) return { statut: "BLOCKED", lu, grund: s1.grund };
    const gesetzt = await warteBis(moyeuLesen, (l) => (l.find((k) => k.titel === ziel.titel) || { chips: [] }).chips.some((c) => c.includes(nr)), { sekunden: 240 });
    lu.gesetzt = { gewartet_s: gesetzt.gewartet_s, chips: ((gesetzt.letzte || []).find((k) => k.titel === ziel.titel) || {}).chips, toasts: toastText(await toasts(page)) };
    if (!gesetzt.ok) {
      const rest = await setzen(ziel.titel, "");
      return { statut: "FAIL", lu: { ...lu, menage: rest },
        grund: `la Rechnungs-Nr. « ${nr} » a ete saisie sur « ${ziel.titel} » et aucune puce de la carte ne la redit en ${gesetzt.gewartet_s} s (toasts : ${lu.gesetzt.toasts || "aucun"}) ; le champ a ete revide par la meme porte` };
    }

    // ② vider, relire la disparition.
    const s2 = await setzen(ziel.titel, "");
    if (!s2.ok) return { statut: "FAIL", lu, grund: `le numero « ${nr} » est pose et ne peut plus etre retire : ${s2.grund}. A retirer au pupitre sur « ${ziel.titel} »` };
    const weg = await warteBis(moyeuLesen, (l) => {
      const k = l.find((x) => x.titel === ziel.titel);
      return !!k && !k.chips.some((c) => c.includes(nr));
    }, { sekunden: 240 });
    lu.geleert = { gewartet_s: weg.gewartet_s, toasts: toastText(await toasts(page)) };
    if (!weg.ok) return { statut: "FAIL", lu, grund: `le champ a ete vide, et la carte « ${ziel.titel} » porte encore une puce « ${nr} » ${weg.gewartet_s} s apres : le retrait ne se relit pas` };

    // ③ un seul rechargement, et la relecture qui fait foi.
    const schreib = await schreibungenAbwarten(page, 240);
    await page.reload({ waitUntil: "domcontentloaded" });
    const seite = await warteBis(() => page.evaluate(() => !!document.querySelector(".side-nav")).catch(() => false), (x) => x, { sekunden: 60, pas: 500 });
    lu.schreibungen = schreib;
    if (!seite.ok) return { statut: "FAIL", lu, grund: "la barre laterale ne revient pas apres le rechargement : l etat final ne se relit pas" };
    const wieder = await oeffnen();
    if (!wieder.ok) return { statut: "FAIL", lu, grund: `apres rechargement : ${wieder.grund}` };
    const end = await warteBis(moyeuLesen, (l) => !!l.find((x) => x.titel === ziel.titel), { sekunden: 240 });
    const k = (end.letzte || []).find((x) => x.titel === ziel.titel);
    lu.nach_neuladen = k || null;
    if (!k) return { statut: "FAIL", lu, grund: `apres rechargement, la carte « ${ziel.titel} » n est plus rendue : l etat final ne se relit pas` };
    if (k.wert !== "" || k.chips.some((c) => c.includes(nr))) {
      return { statut: "FAIL", lu, grund: `apres rechargement, la carte « ${ziel.titel} » porte encore « ${k.wert} » ou une puce « ${nr} » : le serveur n a pas garde le retrait` };
    }
    lu.laesst_im_monde = "deux lignes de Verlauf (Zuordnung posee, puis retiree : `auditZuordnung`) ; les croix RE de la carte du moyeu recalculees par `reSync` (aucune facture ne la couvre : aucune croix)";
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  "statistiker-bilanz": async (page, o) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.bilanz);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const bilanzLesen = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const secs = [...document.querySelectorAll("section.sec")].map((s) => ({
        n: nu((s.querySelector(".sec-n") || {}).innerText),
        t: nu((s.querySelector(".sec-t") || {}).innerText),
        text: nu(s.innerText),
        // LE CORPS SEUL, SANS LE SOUS-TITRE. `Sec` (App.jsx l.455-458) pose
        // `.sec-sub` DANS la `<section>`, a cote de `.sec-b` : le texte de la
        // section entiere contient donc la prose de l en-tete. Pour le bloc
        // 04, cette prose porte « Kosten = Liter × 2,00 € » EN DUR
        // (App.jsx l.7653, `euro(sd.preis)`) — un montant en euros present
        // meme sur une semaine parfaitement vide. Toute mesure d euros faite
        // sur `s.innerText` etait donc vraie d avance.
        body: nu((s.querySelector(".sec-b") || {}).innerText),
        // Les euros LA OU ILS SONT DES DONNEES : la colonne « Kosten » du
        // tableau du bloc (`<td className="r pet">{euro(kosten)}</td>`,
        // App.jsx l.7679 et la ligne de somme l.7688), et celle du volet
        // BESONDERE FAHRTEN (l.7702, l.7705). C est la, et nulle part
        // ailleurs, que le Statistiker lit le carburant de la semaine.
        kostenZellen: [...s.querySelectorAll("table.tbl td.pet")].map((td) => nu(td.innerText)).slice(0, 60),
      }));
      // CLAUSE 459 — la liste de semaine peut etre une JosanWahl : on lit
      // alors la LIGNE AFFICHEE, et `anzahl` vaut null (la feuille est fermee,
      // ses options n existent pas ; ce releve n ouvre rien).
      const wp = document.querySelector(".wp select");
      const wpKnopf = wp ? null : document.querySelector(".wp .jw-knopf");
      const vier = secs.find((s) => s.n === "04") || null;
      return {
        bloecke: secs.filter((s) => /^0\d$/.test(s.n)).map((s) => ({ n: s.n, t: s.t })),
        alleSigel: secs.map((s) => s.n).filter(Boolean),
        vierText: vier ? vier.text : null,
        vierBody: vier ? vier.body : null,
        vierKosten: vier ? vier.kostenZellen : null,
        woche: wp ? { art: "nativ", wert: wp.value, label: nu([...wp.options].find((x) => x.value === wp.value) ? [...wp.options].find((x) => x.value === wp.value).text : ""), anzahl: wp.options.length }
          : (wpKnopf ? { art: "hauswahl", wert: null, label: nu((wpKnopf.querySelector(".jw-wert") || wpKnopf).innerText), anzahl: null } : null),
        kpis: (secs.find((s) => s.n === "01") || {}).text || null,
      };
    });

    let st = await bilanzLesen();
    if (!st.bloecke.length) {
      return { statut: "BLOCKED", lu: { sigel: st.alleSigel },
        grund: "l ecran Wochenbilanz ne rend AUCUN bloc numerote (`<Sec n=\"0x\">`) : il n a peut-etre pas fini de charger, ou la semaine affichee est vide" };
    }
    const erwartet = ["01", "02", "03", "04", "05", "06", "07", "08", "09"];
    const da = st.bloecke.map((b) => b.n);
    const fehlen = erwartet.filter((n) => !da.includes(n));
    if (fehlen.length) {
      return { statut: "FAIL", lu: { gelesen: da, titel: st.bloecke, woche: st.woche },
        grund: `la Wochenbilanz du Statistiker ne rend que ${da.length} bloc(s) sur neuf : il manque ${fehlen.join(", ")}`
          + (fehlen.includes("04") ? " — dont le bloc 04 « AUTO · KRAFTSTOFF », le seul qui porte des euros de carburant et que la fiche lui accorde nommement" : "") };
    }

    // Les euros du bloc 04 : une mesure, et elle se prend dans les CELLULES
    // de la colonne « Kosten », jamais dans le texte de la section — dont le
    // sous-titre porte un montant en dur (voir `bilanzLesen`).
    const euroImBlock = (x) => (x.vierKosten || []).some(hatEuro);
    let mitEuro = euroImBlock(st) ? (st.woche && st.woche.label) : null;
    const besucht = [];
    if (!mitEuro && st.woche && st.woche.anzahl > 1) {
      const start = st.woche.wert;
      for (let i = 0; i < Math.min(st.woche.anzahl, 8) && !mitEuro; i++) {
        if (String(i) === String(start)) continue;
        const ok = await wocheWaehlen(page, i);
        if (!ok) break;
        await warten(1200);
        st = await bilanzLesen();
        besucht.push(st.woche && st.woche.label);
        if (euroImBlock(st)) mitEuro = st.woche && st.woche.label;
      }
      if (!mitEuro) { await wocheWaehlen(page, Number(start)); await warten(900); st = await bilanzLesen(); }
    }

    return { statut: "PASS", lu: {
      bloecke: st.bloecke,
      anzahl: st.bloecke.length,
      neunVonNeun: true,
      blockVierTitel: (st.bloecke.find((b) => b.n === "04") || {}).t || null,
      blockVierText: st.vierText ? st.vierText.slice(0, 400) : null,
      // Les cellules sur lesquelles la mesure a ete prise, pour que le pupitre
      // voie CE QUI A ETE LU et non une affirmation.
      blockVierKostenZellen: (st.vierKosten || []).slice(0, 12),
      // La mesure, jamais le verdict : le carburant de la semaine affichee
      // peut etre nul sans que la fonction soit en defaut. Elle porte
      // desormais sur la colonne « Kosten » du tableau, pas sur le sous-titre.
      eurosImBlock04: !!mitEuro,
      wocheMitEuro: mitEuro,
      besuchteWochen: besucht,
      woche: st.woche,
      erstesBlockText: st.kpis ? st.kpis.slice(0, 260) : null,
      nurLesen: true,
    } };
  },

  // ----------------------------------------------------------
  //  S159 · Projekte & Nachträge › lecture seule.
  //
  //  Fiche : la vue `projekte` est dans son DISPO_ALLOW, mais TOUT le
  //  formulaire y est `disabled={!darfSchreiben}`, avec
  //  `darfSchreiben = rechteDienst.darf("nachtrag", drole)` — et le domaine
  //  `nachtrag` ne liste que master, chefin, teamleiter, projektmanager
  //  (roles.js l.715 ; ProjekteBereich.jsx l.140). « Bords : aucun message
  //  d erreur explicite au clic — les controles sont simplement disabled,
  //  donc inertes plutot que refuses bruyamment. »
  //
  //  ON NE CLIQUE AUCUN BOUTON D ECRITURE, et c est deliberé : le seul
  //  bouton encore RENDU pour lui est « ➕ … » sur un Vorschlag de projet
  //  (`onClick={() => darfSchreiben && anlegen(v)}`, l.518). Le cliquer
  //  pour prouver son inertie ferait naitre un projet nomme d apres une
  //  A-Nummer de la campagne le jour ou ce garde tomberait : on mesure
  //  l INERTIE la ou elle se lit sans risque — l absence du bouton
  //  « ➕ Neues Projekt » (rendu sous `darfSchreiben &&`, l.410-412) et, sur
  //  la fiche d un projet, le `disabled` de CHAQUE champ du bloc
  //  🎯 SOLL (Budget, Personal, Anforderungen, Zeitraum, Soll-h, Preis).
  //
  //  Le verdict n est donc pas « la page existe » : il est « la page existe
  //  ET pas un seul de ses champs d ecriture n est ouvert a ce profil ».
  // ----------------------------------------------------------
  "statistiker-projekte-lecture": async (page, o) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.projekte);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    // LA SECTION ARRIVE APRES L ECRAN. ProjekteBereich est un morceau charge
    // a la demande (App.jsx:309, `faul`) : lue une seule fois juste apres la
    // navigation, la section n existait pas encore et le second tour rendait
    // « ne rend pas sa section 📁 ». On l attend jusqu a 40 s, comme le
    // Schwarzes Brett dans unterkunft-2.
    const lireListe = () => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const s = [...document.querySelectorAll("section.sec")]
        .find((x) => nu((x.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "📁");
      if (!s) return null;
      return {
        titel: nu((s.querySelector(".sec-t") || {}).innerText),
        neuKnopf: !!s.querySelector(".sec-act button"),
        neuFormular: !!s.querySelector(".fgrid"),
        projekte: [...s.querySelectorAll(".kf-liste .kf-item, .pj-karte")].map((k, i) => ({
          i, titel: nu((k.querySelector(".kf-item-t, b") || {}).innerText).slice(0, 120),
        })).slice(0, 12),
        register: !!s.querySelector(".kf-item .inp.w-kurz"),
        text: nu(s.innerText).slice(0, 400),
      };
    });
    let liste = null;
    const t0 = Date.now();
    for (const fin = t0 + 40000; !liste && Date.now() < fin;) {
      liste = await lireListe();
      if (!liste) await new Promise((r) => setTimeout(r, 700));
    }
    if (!liste) {
      const skelett = await page.evaluate(() => ({
        skel: !!document.querySelector(".skel-lade"),
        fehler: String((document.querySelector(".err, .fehler, [role=alert]") || {}).innerText || "").slice(0, 160),
      }));
      return { statut: "BLOCKED", lu: { sigel: await sigelListe(page), skelett, gewartet_s: Math.round((Date.now() - t0) / 1000) },
        grund: `l ecran Projekte & Nachträge ne rend pas sa section 📁 PROJEKTE & NACHTRÄGE apres 40 s (morceau charge a la demande : ${skelett.skel ? "squelette encore affiche" : skelett.fehler ? `bandeau « ${skelett.fehler} »` : "ni squelette ni bandeau"})` };
    }
    if (liste.neuKnopf || liste.neuFormular) {
      return { statut: "FAIL", lu: { liste },
        grund: "l en-tete de 📁 PROJEKTE & NACHTRÄGE porte le bouton « ➕ Neues Projekt » (ou son formulaire) : il n est rendu que sous `darfSchreiben`, que le domaine `nachtrag` refuse au Statistiker (roles.js l.715)" };
    }

    // Deuxieme etage, quand un projet existe : la fiche nomme « budget,
    // Soll/Ist, catalogue de prestations — tous les champs verrouilles ».
    let fiche = null;
    if (liste.projekte.length) {
      const klick = await page.evaluate((i) => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => nu((x.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "📁");
        const k = s && [...s.querySelectorAll(".kf-liste .kf-item, .pj-karte")][i];
        if (!k) return { ok: false, grund: `la carte de projet n° ${i} n existe plus` };
        // LE CLIC VISE LA CARTE ELLE-MEME. Elle porte `role="button"` et son
        // `onClick` (ProjekteBereich.jsx l.479-481) ; viser un bouton INTERNE
        // (le bloc du montant, un jeton) ouvrirait autre chose, ou rien.
        const ziel = (k.matches("button, a") || k.getAttribute("role") === "button" || k.classList.contains("klickbar"))
          ? k : (k.querySelector("button, a") || k);
        ziel.scrollIntoView({ block: "center", behavior: "instant" });
        ziel.click();
        return { ok: true, auf: String(ziel.className || ziel.tagName) };
      }, 0);
      if (klick.ok) {
        await warten(1400);
        fiche = await page.evaluate(() => {
          const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const secs = [...document.querySelectorAll("section.sec")];
          const soll = secs.find((x) => nu((x.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "🎯");
          if (!soll) return { offen: false, sigel: secs.map((x) => nu((x.querySelector(".sec-n") || {}).innerText)).filter(Boolean) };
          const felder = [...soll.querySelectorAll("input, select, textarea")];
          return {
            offen: true,
            titel: nu((secs[0].querySelector(".sec-t") || {}).innerText),
            sigel: secs.map((x) => nu((x.querySelector(".sec-n") || {}).innerText)).filter(Boolean),
            felder: felder.length,
            gesperrt: felder.filter((f) => f.disabled).length,
            offeneFelder: felder.filter((f) => !f.disabled)
              .map((f) => nu(f.getAttribute("aria-label") || f.placeholder || f.name || f.className)).slice(0, 8),
            loeschKnopf: !!secs[0].querySelector(".sec-act button.danger"),
          };
        });
      }
    }
    if (fiche && fiche.offen && fiche.felder > 0 && fiche.gesperrt !== fiche.felder) {
      return { statut: "FAIL", lu: { liste, fiche },
        grund: `${fiche.felder - fiche.gesperrt} champ(s) du bloc 🎯 SOLL sont OUVERTS a ce profil (${(fiche.offeneFelder || []).join(", ")}) : la fiche les veut tous `
          + "`disabled={!darfSchreiben}` (ProjekteBereich.jsx l.745-775)" };
    }

    return { statut: "PASS", lu: {
      sektion: liste.titel,
      projekte: liste.projekte.length,
      neuKnopfAbwesend: !liste.neuKnopf,
      neuFormularAbwesend: !liste.neuFormular,
      baustellenRegister: liste.register,
      projektfiche: fiche,
      alleFelderGesperrt: fiche && fiche.offen ? fiche.gesperrt === fiche.felder : null,
      // Quand la campagne ne porte aucun projet, le second etage n existe
      // pas : on le DIT, au lieu de laisser croire qu il a ete lu.
      hinweis: liste.projekte.length
        ? null
        : "aucun projet dans le monde VT2609 : seul le premier etage a pu etre lu, et sa preuve d ecriture fermee est l absence du bouton « ➕ Neues Projekt »",
      nurLesen: true,
    } };
  },

  // ----------------------------------------------------------
  //  S159 · Mitteilungen › un onglet sans sujet assigné.
  //
  //  Fiche : l onglet existe dans son menu depuis l audit du 08.08, mais
  //  reste STRUCTURELLEMENT VIDE. Le fil se filtre par
  //  `ROLE_TOPICS[drole] || Object.keys(TOPICS)` — et
  //  `ROLE_TOPICS.statistiker = []`, un tableau VIDE, donc TRUTHY : le repli
  //  sur « tous les sujets » ne s applique jamais a lui. « Aucun message
  //  allgemein, problem, lohn, kraftstoff, material ou ln ne lui parvient
  //  par ce canal. » C est un etat STABLE, pas un refus.
  //
  //  CETTE ANCRE EST LA SEULE DU LOT DONT LE FAIT SOIT UNE ABSENCE, et
  //  c est aussi celle qui a deja coute le plus cher : le defaut n°51, mesure
  //  a l ecran le 10.08, faisait lire au Statistiker le fil prive d un
  //  salarie, arret maladie compris, parce qu une liste vide etait lue comme
  //  « pas de restriction ». Le verdict porte donc exactement la-dessus :
  //  la LISTE des salaries (`.msgs-list`, `.msgs-item`) et le fil
  //  (`.msgs-layout`) doivent etre ABSENTS, et la phrase d explication
  //  presente a leur place. Un seul `.msgs-item` rendu = FAIL, et le rapport
  //  nomme le salarie dont le fil s est ouvert.
  //
  //  On lit la CLASSE, pas le texte : la phrase d explication passe par
  //  `tt()` et se traduit en cinq langues. ET ON VISE `.sec`, PAS
  //  `section.sec` : le cadre du n°51 est un `<div className="sec">`
  //  (App.jsx l.8717-8721), pas une `<section>`. Le selecteur d avant ne le
  //  trouvait donc JAMAIS et ecrivait « aucune explication » dans chaque
  //  rapport — le symptome du n°51 rapporte sur une application saine.
  //
  //  LES DEUX MOITIES SONT DES VERDICTS : un seul `.msgs-item` rendu est un
  //  FAIL qui nomme le salarie, et l absence de la phrase en est un autre.
  // ----------------------------------------------------------
  "statistiker-mitteilungen": async (page, o) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.msgs);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const st = await warteBis(() => page.evaluate(() => {
      const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const items = [...document.querySelectorAll(".msgs-item")];
      return {
        layout: !!document.querySelector(".msgs-layout"),
        liste: !!document.querySelector(".msgs-list"),
        faeden: items.length,
        namen: items.map((x) => nu((x.querySelector(".mi-body b") || {}).innerText)).slice(0, 6),
        bubbles: document.querySelectorAll(".bub").length,
        // Le corps rendu a la place : un cadre SANS en-tete, avec un `.hint`
        // qui explique. ON VISE LA CLASSE, PAS LA BALISE : le correctif n°51
        // est rendu par `<div className="sec"><div className="sec-b"><div
        // className="hint">` (App.jsx l.8717-8721) — un DIV, pas un
        // `<section>`. Le selecteur `section.sec …` ne l attrapait jamais, et
        // `erklaerungDa: false` partait dans CHAQUE rapport de cette ancre
        // alors que l app disait exactement ce qu elle devait dire : le
        // pupitre lisait « l ecran reste muet », le symptome meme du n°51, sur
        // une application saine.
        hinweise: [...document.querySelectorAll(".sec .sec-b > .hint")].map((x) => nu(x.innerText).slice(0, 240)).slice(0, 4),
        // Idem : `sektionen` ne comptait que le Schwarzes Brett, la seule vraie
        // `<section class="sec">` de l ecran. La garde qui s appuie dessus
        // mesurait donc la presence du Brett, pas celle de l explication.
        sektionen: [...document.querySelectorAll(".sec")].length,
        echteSektionen: [...document.querySelectorAll("section.sec")].length,
        // Les deux canaux qui, eux, RESTENT ouverts a lui.
        brett: !!document.querySelector(".sb-liste, .brett, [class*=anschlag]"),
        seite: nu((document.querySelector(".content") || document.body).innerText).slice(0, 260),
      };
    }), (x) => x.sektionen > 0 || x.layout, { sekunden: 15, pas: 600 });

    const m = st.letzte || {};
    if (m.layout || m.faeden > 0) {
      return { statut: "FAIL", lu: m,
        grund: `l ecran Mitteilungen rend la liste des fils de salaries pour le Statistiker (${m.faeden} entree(s)`
          + (m.namen && m.namen.length ? ` : ${m.namen.join(", ")}` : "")
          + `) : c est le defaut n°51, une liste de sujets VIDE relue comme « pas de restriction » (ROLE_TOPICS.statistiker = [])` };
    }
    if (!m.sektionen) {
      return { statut: "BLOCKED", lu: m,
        grund: "l ecran Mitteilungen ne rend AUCUN cadre `.sec` 15 s apres la navigation : ni le fil, ni la phrase qui explique l absence de sujets" };
    }
    // LA PHRASE EST UN VERDICT, PLUS UNE NOTE. Le n°51 tient en deux moities :
    // les fils des Mitarbeiter ne doivent pas s ouvrir (teste plus haut), ET
    // l absence doit SE DIRE — « une liste vide doit se dire », faute de quoi
    // le profil croit a une panne. `ohneThemen` (App.jsx l.8597) est vrai pour
    // le Statistiker par construction (`ROLE_TOPICS.statistiker = []`) : la
    // phrase est donc due a coup sur. On n en juge que la PRESENCE, jamais les
    // mots — elle passe par `tt()` et se traduit en cinq langues.
    if (!(m.hinweise || []).length) {
      return { statut: "FAIL", lu: m,
        grund: "l ecran Mitteilungen n ouvre aucun fil — c est bien — mais il ne rend AUCUNE phrase d explication (`.sec .sec-b > .hint`)"
          + " a la place : le profil lit un ecran muet et ne peut pas distinguer « aucun sujet ne m est assigne » d une panne."
          + " C est la seconde moitie du correctif n°51 (App.jsx l.8717-8721)" };
    }

    return { statut: "PASS", lu: {
      schirm: auf.wo,
      msgsLayout: m.layout,
      msgsListe: m.liste,
      fadenZahl: m.faeden,
      blasen: m.bubbles,
      sektionen: m.sektionen,
      echteSektionen: m.echteSektionen,
      // La fiche : « c est la LISTE DES SUJETS qui est vide, pas un refus ».
      // L ecran le DIT au lieu de rester muet (correctif n°51) — et la ligne
      // ci-dessus l EXIGE, elle ne se contente plus de le noter.
      hinweise: m.hinweise,
      erklaerungDa: true,
      schwarzesBrett: m.brett,
      seitenanfang: m.seite,
    } };
  },

  // ----------------------------------------------------------
  //  S160 · Wochenplan, Baustellen-Postfach, Datencenter › lecture seule.
  //
  //  Fiche : ces trois vues sont dans `STATS_BASE` (« tout les profils
  //  doivent avoir la vue du plannung general et les statistiques »,
  //  roles.js l.129-135), donc ouvertes a tous. L ECRITURE, elle, reste
  //  fermee : le domaine `plan` ne nomme que master/chefin/teamleiter/
  //  einsatzleiter, et le domaine `dateien` (Postfach et statut du
  //  Datencenter) ne compte pas le Statistiker parmi ses profils.
  //   · Wochenplan : la grille s affiche, tout geste d edition est
  //     neutralise (PlanEdit gele la mutation) ;
  //   · Baustellen-Postfach : dossier chantier en lecture ;
  //   · Datencenter : il VOIT les pieces, ne peut pas en changer le statut
  //     (`dateienRepository.statusSetzen`) ni en supprimer.
  //
  //  TROIS ECRANS, TROIS PREUVES QUI NE SONT PAS « LA PAGE EXISTE » :
  //   ① le Wochenplan rend son bandeau « 🔒 » (App.jsx l.6778, rendu SOUS
  //      `nurLesen`) et n offre ni « + Baustelle » (`button.btn-dark`), ni
  //      « + Mitarbeiter » (`button.btn-addp`) ;
  //   ② le Postfach rend son cadre `.ln-mgmt` et son selecteur de chantier,
  //      SANS le panneau d actions (« ➕ DOKUMENT HINZUFÜGEN », rendu sous
  //      `kannSchreiben = darfSchreiben("dateien", drole)`) ;
  //   ③ le Datencenter rend sa section 🗄 avec son compteur et ses quatre
  //      KPI de traitement.
  //  Un ecran manquant nomme LEQUEL ; une ecriture ouverte la ou la fiche la
  //  dit fermee est un FAIL nomme.
  //
  //  RIEN N EST ECRIT ICI. Le `<select>` d etat de traitement du Datencenter
  //  est bien rendu (la porte, elle, refuse en silence pour un role hors du
  //  domaine `dateien`) : on le COMPTE, on ne le touche pas — le poser sur
  //  une piece de la campagne serait ecrire sur un objet trouve, et
  //  « ↩ Wieder in Arbeit » n effacerait pas la trace de l auteur.
  // ----------------------------------------------------------
  "statistiker-socle-lecture": async (page, o) => {
    await anfangLot(page);
    const lu = {};
    const fehlt = [];

    // ① Wochenplan
    const aufPlan = await zumSchirm(page, o, SCHIRM.plan);
    if (!aufPlan.ok) { fehlt.push(`Wochenplan : ${aufPlan.grund}`); lu.plan = { erreicht: false }; }
    else {
      lu.plan = await page.evaluate(() => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const hints = [...document.querySelectorAll(".hint")].map((x) => nu(x.innerText));
        return {
          erreicht: true,
          // CLAUSE 459 : `option:checked` n existe pas dans une JosanWahl —
          // la semaine affichee se lit sur le bouton.
          woche: nu((document.querySelector(".wp select option:checked") || document.querySelector(".wp .jw-wert") || {}).innerText) || null,
          kaesten: document.querySelectorAll(".k2, .k2-karte, .plan-kasten").length,
          zeilen: document.querySelectorAll("table tbody tr").length,
          schloss: hints.find((h) => h.startsWith("🔒")) || null,
          neueBaustelle: document.querySelectorAll("button.btn-dark").length,
          neuerMitarbeiter: document.querySelectorAll("button.btn-addp").length,
          loeschKnoepfe: document.querySelectorAll("button.edp-del").length,
          text: nu((document.querySelector(".content") || document.body).innerText).slice(0, 200),
        };
      });
      if (lu.plan.neueBaustelle > 0 || lu.plan.neuerMitarbeiter > 0) {
        return { statut: "FAIL", lu,
          grund: `le Wochenplan offre au Statistiker ${lu.plan.neueBaustelle} bouton(s) « + Baustelle » et ${lu.plan.neuerMitarbeiter} bouton(s) « + Mitarbeiter » : ils sont rendus sous `
            + "`!nurLesen`, et le domaine `plan` ne nomme que master/chefin/teamleiter/einsatzleiter (roles.js l.546, l.703)" };
      }
    }

    // ② Baustellen-Postfach
    const aufPost = await zumSchirm(page, o, SCHIRM.postfach);
    if (!aufPost.ok) { fehlt.push(`Baustellen-Postfach : ${aufPost.grund}`); lu.postfach = { erreicht: false }; }
    else {
      lu.postfach = await warteBis(() => page.evaluate(() => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const wurzel = document.querySelector(".ln-mgmt");
        const sel = document.querySelector(".plan-toolbar select");
        const sigel = [...document.querySelectorAll("section.sec .sec-n")].map((x) => nu(x.innerText)).filter(Boolean);
        return {
          erreicht: !!wurzel,
          // 09.10.2026 : sous la JosanWahl (clause 459), le nombre d options
          // n est pas dans le DOM ferme (null) et le choix se lit au bouton.
          baustellen: sel ? sel.options.length : (document.querySelector(".plan-toolbar .jw-knopf") ? null : 0),
          gewaehlt: sel ? nu([...sel.options].find((x) => x.selected) ? [...sel.options].find((x) => x.selected).text : "")
            : (nu((document.querySelector(".plan-toolbar .jw-knopf .jw-wert") || {}).textContent) || null),
          kopf: nu((document.querySelector(".ln-card .ln-card-t") || {}).innerText) || null,
          sigel,
          // Le panneau d actions n est rendu que sous `kannSchreiben`.
          hinzufuegen: sigel.includes("➕"),
          abschnitte: sigel.length,
          leer: nu((document.querySelector(".empty") || {}).innerText) || null,
        };
      }), (x) => x.erreicht || x.leer, { sekunden: 20, pas: 800 }).then((r) => r.letzte);
      if (lu.postfach && lu.postfach.hinzufuegen) {
        return { statut: "FAIL", lu,
          grund: "le Baustellen-Postfach rend la section « ➕ DOKUMENT HINZUFÜGEN » pour le Statistiker : elle n est rendue que sous "
            + "`kannSchreiben = darfSchreiben(\"dateien\", drole)`, et la fiche dit ce domaine ferme pour lui (roles.js l.805-812)" };
      }
      if (lu.postfach && !lu.postfach.erreicht) fehlt.push("Baustellen-Postfach : le cadre `.ln-mgmt` n est pas rendu 20 s apres la navigation");
    }

    // ③ Datencenter
    const aufDz = await zumSchirm(page, o, SCHIRM.datencenter);
    if (!aufDz.ok) { fehlt.push(`Datencenter : ${aufDz.grund}`); lu.datencenter = { erreicht: false }; }
    else {
      lu.datencenter = await warteBis(() => page.evaluate(() => {
        const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const s = [...document.querySelectorAll("section.sec")]
          .find((x) => nu((x.querySelector(".sec-n") || {}).innerText).replace(/️/g, "") === "🗄");
        if (!s) return { erreicht: false, sigel: [...document.querySelectorAll("section.sec .sec-n")].map((x) => nu(x.innerText)) };
        return {
          erreicht: true,
          titel: nu((s.querySelector(".sec-t") || {}).innerText),
          kpis: [...s.querySelectorAll(".kpis .kpi")].map((k) => nu(k.innerText)).slice(0, 6),
          kopfKnoepfe: [...s.querySelectorAll(".sec-h button")].map((b) => nu(b.innerText)).slice(0, 4),
          zeilen: s.querySelectorAll("tbody tr, .dz-zeile, .kf-item").length,
          // Le selecteur d etat est RENDU, la porte refuse : on le compte,
          // on ne le touche pas.
          statusWahlen: s.querySelectorAll("select.inp.sm, .jw.inp.sm > .jw-knopf").length,
        };
      }), (x) => x.erreicht, { sekunden: 20, pas: 800 }).then((r) => r.letzte);
      if (lu.datencenter && !lu.datencenter.erreicht) fehlt.push("Datencenter : la section 🗄 DATENCENTER n est pas rendue 20 s apres la navigation");
    }

    if (fehlt.length) {
      return { statut: "BLOCKED", lu,
        grund: `le socle STATS_BASE n est pas entier a l ecran pour ce profil : ${fehlt.join(" ; ")}` };
    }

    return { statut: "PASS", lu: {
      ...lu,
      dreiSchirme: ["plan", "postfach", "datencenter"],
      schreibenGeschlossen: {
        plan: lu.plan && !!lu.plan.schloss && lu.plan.neueBaustelle === 0 && lu.plan.neuerMitarbeiter === 0,
        postfach: lu.postfach ? !lu.postfach.hinzufuegen : null,
        // La fiche ne promet PAS l absence du selecteur d etat, seulement que
        // la porte refuse : on rapporte le compte, on n en fait pas un verdict.
        datencenter_statuswahlen: lu.datencenter ? lu.datencenter.statusWahlen : null,
      },
      nurLesen: true,
    } };
  },
};

// ------------------------------------------------------------
//  DEUX AIDES DE LA SEULE WOCHENBILANZ
// ------------------------------------------------------------
/** Un montant en euros se lit-il dans ce texte ? On ne cherche pas un
 *  chiffre precis (le carburant depend de la semaine) mais la PRESENCE d un
 *  montant : « 123,45 € », avec le blanc insecable que `euro()` ecrit. */
function hatEuro(text) {
  return /\d[\d.]*,\d{2}[\s  ]*€/.test(String(text || ""));
}

/** Choisit la semaine n° `i` dans le selecteur `.wp`. Etat d affichage : rien
 *  n est ecrit dans le monde. */
const wocheWaehlen = async (page, i) => {
  // CLAUSE 459 — par le RANG, qui vaut sous les deux formes.
  const r = await wocheSetzen(page, i);
  return r.ok;
};
