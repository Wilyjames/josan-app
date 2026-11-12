// ============================================================
//  BLOC BE · statistiker · lot 1 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S150  statistiker-kostenmodell-aendern  Kosten-Inventar › Wirkung einer Kategorie ändern (Kosten-Zuordnung › panneau du haut)
//   S150  statistiker-kostenmodell-standard  Kosten-Inventar › Auf Standard zurücksetzen
//   S151  statistiker-vorschlag-entscheiden  Kosten-Zuordnung › un Vorschlag : annehmen / manuell zuordnen / ablehnen
//   S151  statistiker-alle-annehmen  Kosten-Zuordnung › Alle offenen Vorschläge annehmen
//   S152  statistiker-masse-ablehnen  Kosten-Zuordnung › Auswahl ou Alle ablehnen → Pauschal-Umlage
//   S152  statistiker-alle-zuruecksetzen  Kosten-Zuordnung › Alle Zuordnungen zurücksetzen
//   S152  statistiker-leistungszeitraum  Rentabilität › Rechnungen — Leistungszeitraum übernehmen / ändern
//   S153  statistiker-leistungszeitraum-reset  Rentabilität › Rechnungen — Leistungszeitraum zurücksetzen
//   S153  statistiker-periode  Rentabilität / Defizit-Analyse › Zeitraum wählen (Tag/Woche/Monat/Jahr) et trier
//   S153  statistiker-rentab-export  Rentabilität › Exports (PDF/Excel Premium, CSV, DATEV)
// ============================================================
//
//  TROIS ECRANS, UN SEUL MODULE.
//
//  Les dix fonctions vivent dans `StatistikBereich.jsx` (plus son panneau
//  `KostenInventar.jsx`) et se distribuent sur trois entrees du groupe
//  « STATISTIK » du menu lateral. UNE ANCRE, PAS UN NUMERO : `src/legacy/App.jsx`
//  est reecrit en permanence par une autre fenetre, et « l.2047 » — ecrit ici
//  le 17.09 — designait deja autre chose le 23.09. La ligne se retrouve par
//  `grep -n '"STATISTIK",\[\["rentab"' src/legacy/App.jsx` :
//   · « Kosten-Zuordnung » (vue `statzuord`) porte DEUX moities sur le meme
//     ecran : en haut le 🧮 KOSTEN-INVENTAR (une ligne par categorie, le
//     selecteur de Wirkung et le bouton ↺ Standard), en bas la file 📥
//     KOSTEN-ZUORDNUNG — VORSCHLÄGE avec sa barre de gestes de masse, puis
//     ✅ BEREITS ZUGEORDNET avec « ↩ Alle Zuordnungen zurücksetzen » ;
//   · « Rentabilität je Baustelle » (vue `rentab`) porte le Wirtschafts-
//     Cockpit (lot 2), puis 🗓 RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG),
//     repliee par defaut, et 📈 RENTABILITÄT JE BAUSTELLE avec son
//     PeriodSwitch, son selecteur de tri et ses cinq exports ;
//   · « Kostenmodell » (vue `statkosten`) porte ➕ EIGENE KOSTEN ERFASSEN
//     et 📋 EIGENE KOSTEN. Aucune ancre de CE lot ne s y joue : cet ecran
//     sert uniquement a FABRIQUER les positions de cout dont les ancres de
//     Zuordnung ont besoin, et a les retirer ensuite.
//
//  ON VISE LE PICTOGRAMME ET LA CLASSE, JAMAIS LE LIBELLE. Tous les titres
//  de section et tous les libelles de bouton passent par `tt()` : un poste
//  laisse dans une autre langue (Wortlaut n°208, `josan:anzeige`) rendrait
//  « BEREITS ZUGEORDNET » ou « Vorschlag annehmen » en turc, et la recette
//  chercherait un mot qui n existe plus. Les pictogrammes de `.sec-n`
//  (🧮 📥 ✅ ➕ 📋 🗓 📈 🔎) ne se traduisent pas, et les quatre gestes d une
//  carte de Zuordnung se distinguent par leur CLASSE, qui ne se traduit pas
//  non plus (StatistikBereich.jsx l.631-653) :
//      `button.btn.ok`    = « Vorschlag annehmen » (et « Zuordnen » en
//                            mode manuel)
//      `button.btn`  seul = « Manuell zuordnen »
//      `button.btn.warn`  = « Ablehnen → pauschal »
//      `button.btn.ghost` = « Zurücksetzen » (et « Abbrechen » en mode
//                            manuel : il n y est jamais seul, on vise donc
//                            le mode par la presence du `select`)
//
//  UN STATUT SE LIT DANS SA PASTILLE, PAS DANS UN BOUTON. `zuordnungStatusInfo`
//  (logic.js l.149-158) donne la COULEUR, et c est elle qui fait foi :
//      grau = « Vorschlag offen » · gruen = « bestätigt »
//      blau = « manuell zugeordnet » · orange = « abgelehnt (pauschal) »
//  Le bouton « Ablehnen → pauschal » PROPOSE le refus, il ne le constate
//  pas ; chercher le mot « abgelehnt » dans la ligne attraperait le bouton.
//  On lit donc `.kf-item-h .kf-chip` et sa CLASSE.
//
//  CE QUE CE LOT ECRIT DANS LE MONDE, ET CE QU IL REFUSE D Y TOUCHER.
//  Six des dix ancres sont des gestes d argent : elles changent le chantier
//  d atterrissage de vrais euros de la campagne VT2609. La regle du lot est
//  donc une seule, et elle ne souffre pas d exception : UNE ANCRE NE DEFAIT
//  QUE CE QU ELLE A FABRIQUE ELLE-MEME. Quand la precondition ne peut pas
//  etre fabriquee sans emprunter un objet du monde, l ancre rend BLOCKED en
//  nommant ce qui manque — un BLOCKED honnete vaut mieux qu un vert paye par
//  une decision d humain effacee.
//   · `kostenmodell-aendern` pose une Wirkung non standard sur UNE categorie
//     choisie parmi celles qui sont DEJA au standard (aucun reglage d un
//     humain n est donc perdu), le relit apres rechargement, puis LE DEFAIT
//     ELLE-MEME par « ↺ Standard » — et son PASS depend de ce retour relu.
//     23.09.2026 : elle le laissait en place « pour que sa jumelle ait quelque
//     chose a defaire ». Mais une jumelle est une AUTRE ancre, qui peut etre
//     BLOCKED ou sautee ; entre-temps une categorie entiere de couts du monde
//     restait repartie autrement sur un rapport VERT. Le retour est complet
//     parce que la categorie etait AU STANDARD avant : « ↺ Standard » SUPPRIME
//     la cle et rend exactement l etat de depart ;
//   · `kostenmodell-standard` ne ramene au standard QUE la ligne que le lot a
//     reglee. La porte `kostenmodellZuruecksetzen` SUPPRIME la cle au lieu de
//     recopier une valeur (ancre : `grep -n "async kostenmodellZuruecksetzen"
//     src/modules/statistik/repository.js` — le numero ecrit ici le 17.09
//     pointait deja ailleurs le 23.09) : prendre la premiere
//     ligne venue effacerait sans retour le reglage d un humain — et
//     `kostenInventar` trie par montant DECROISSANT (ancre :
//     `grep -n "b.summe - a.summe" src/modules/statistik/logic.js`), donc
//     « la premiere venue » est justement la plus chere. Si le lot n a rien
//     regle, l ancre se fabrique sa propre precondition sur la categorie la
//     MOINS chere deja au standard ; si elle n y arrive pas, elle rend
//     BLOCKED ;
//   · les quatre ancres de Zuordnung travaillent sur DEUX positions de cout
//     fabriquees a l ecran par la vue « Kostenmodell », a 1,00 € chacune
//     (`BE-ST1 Zuordnung` et `BE-ST1 Masse`), et non sur les couts du monde ;
//     elles sont retirees a la fin de `alle-zuruecksetzen` ;
//   · `alle-annehmen` et `alle-zuruecksetzen` sont, eux, des gestes du TOUT :
//     l application n en offre AUCUNE variante sur une selection (ancre :
//     `grep -n "Alle Vorschläge annehmen" src/modules/statistik/components/StatistikBereich.jsx`).
//     « Annehmen » est neutre au centime pres — `effektiveZuordnung` rend le
//     meme chantier pour « vorschlag » et pour « bestaetigt » —, mais il
//     REFERME des Vorschläge que des humains avaient laisses ouverts : il
//     photographie donc lui aussi, constate sa porte de retour AVANT, et
//     ROUVRE apres coup exactement ce qu il a ferme. « Alle
//     zurücksetzen », lui, RAMENE au Vorschlag automatique des positions qui
//     etaient « bestaetigt », « manuell » ou « abgelehnt » : la ou de l argent
//     avait ete deplace a la main, il revient. L ancre photographie donc LES
//     DEUX files AVANT de defaire, refuse de jouer tant que chaque decision
//     photographiee n est pas reposable (SIGNATURE complete — le titre seul
//     ne designe rien, voir `signatur` —, statut lisible, cible manuelle
//     effectivement proposee par le selecteur, et pas deux cartes jumelles
//     portant des decisions differentes), puis repose tout CARTE PAR CARTE,
//     par groupe de signature et par compte. Jamais un bouton de masse pour
//     restaurer :
//     « ⚡ Alle Vorschläge annehmen » deciderait aussi des positions que des
//     humains avaient laissees OUVERTES. Ce que la restauration n a pas pu
//     reposer est NOMME dans `lu.wiederherstellung`, jamais tu ;
//   · `leistungszeitraum` et `leistungszeitraum-reset` ne travaillent QUE sur
//     une facture encore vierge (pastille « slate » : aucune entree
//     `regZeit`), et chacune efface en partant l entree qu elle a creee. Une
//     facture dont un humain a saisi la periode n est jamais prise : la
//     defaire est irreversible a l ecran (la porte ne rend pas l ancienne
//     valeur, elle ne la laisse qu au Verlauf). S il n existe aucune ligne
//     vierge, les deux ancres rendent BLOCKED.
//
//  UNE FRAPPE DE DATE ECRIT DEJA. `setZ` appelle `setFin` a chaque `onChange`
//  des deux champs (ancre : `grep -n "const setZ"` dans StatistikBereich.jsx), donc SANS porte, et
//  `buildGeld` (lib/geld.js l.216) ne regarde que `F.regZeit[nr].von/bis` :
//  l Erlös d une facture change de chantiers des la frappe, avant tout clic.
//  C est pour cela que les deux ancres du Leistungszeitraum n ecrivent que
//  sur une ligne vierge et retirent leur entree sur TOUS leurs chemins de
//  sortie — PASS, FAIL et BLOCKED — par « ↩ zurücksetzen », le seul geste qui
//  supprime la cle et rend a la facture son Vorschlag automatique. Ce que le
//  nettoyage n a pas pu retirer est nomme dans `lu.aufraeumen`.
//
//  LE MOIS DE SEPTEMBRE EST CLOS (REZEPTE §7.23). `monatsWache`
//  (statistik/repository.js l.124-133) refuse alors tout geste qui touche un
//  cout de PAIE de septembre, et — pour le Leistungszeitraum — tout geste sur
//  l une des deux bornes de la periode, sans distinction de categorie
//  (`monatsWache(von)` et `monatsWache(bis)` sont appeles sans categorie,
//  repository.js l.424). Or les huit Rechnungen du monde commencent toutes le
//  24.09 : « ✓ Übernehmen » sur la periode proposee telle quelle est donc
//  refuse, et c est juste. L ancre le mesure, le nomme, puis joue la seconde
//  moitie de son titre (« ändern ») en posant une periode d OCTOBRE — le
//  document demande d agir sur octobre quand le choix existe.
//
//  CE QUI N EST PAS ATTEIGNABLE SOUS CE PROFIL. Le Statistiker n a pas la
//  vue « verlauf » (roles.js l.210 : `STATS_BASE` + rentab/statzuord/
//  statkosten/defizit/projekte/finanzen/msgs/todos/konto/showroom). Les
//  lignes de journal que les fiches nomment (`kostenmodell_gesetzt`,
//  `kosten_zuordnung`, `rechnung_zeitraum_gesetzt` …) ne peuvent donc pas
//  etre relues a l ecran sous ce compte. La preuve de garde, ici, est l etat
//  de l ecran APRES RECHARGEMENT : c est lui, et lui seul, qui distingue
//  « React affiche » de « le serveur a garde ».
//
//  LES DATES NE SE COMPARENT PAS AU LIBELLE. `dateLabel` (lib/dates.js l.9)
//  ecrit l annee sur DEUX chiffres (« 07.10.26 ») sur les cartes de cout, et
//  « 07.10.2026 ».includes(« 07.10.26 ») est FAUX. Ce lot n a donc AUCUN
//  verdict qui repose sur une date lue en toutes lettres : les champs de
//  date du tableau des Rechnungen sont des `input[type=date]` et rendent
//  l ISO dans leur `value` — c est cet ISO, sans equivoque de format, que
//  les deux ancres du Leistungszeitraum comparent. La date d une carte de
//  cout est seulement RAPPORTEE dans `lu`, jamais jugee.
//
//  LES MONTANTS. `eur()` ecrit « 1,00 € » avec un blanc INSECABLE devant
//  l euro : `hatBetrag(texte, 1)` les lit, `String.includes("1,00 €")` non.
// ============================================================
import {
  warten, schreibungenAbwarten, baustelleName, hatBetrag, zahl,
} from "../_vt2609-kampagne.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
// 24.09.2026 — LA SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : la
// phase de verwaltung-1/-2, la garde d hote des lots master. Voir
// `zuruecksetzenImFenster` en fin de fichier.
import { SCHLUSS_PHASE } from "./_verwaltung-gemeinsam.mjs";
import { stagingWache } from "./_master-gemeinsam.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : LA WIRKUNG EST UNE JOSANWAHL (KostenInventar.jsx
// l.165, clause 459). `select.ki-wahl` ne trouvait plus rien : aucune ligne
// n etait « offen » et le geste sortait BLOCKED. La valeur n est pas dans le
// DOM ; le pictogramme de WIRKUNG_META (statistik/logic.js l.188) ne se
// traduit pas et la nomme, l ordre de KOSTEN_WIRKUNG (l.186) donne le rang.
// Meme table que be/gf-4.
const KOSTEN_WIRKUNG = ["pauschal_tage", "pauschal_umsatz", "pauschal_schichten", "pauschal_gleich", "direkt", "aufteilen", "nicht_umlegen"];
const WIRKUNG_IC = { pauschal_tage: "⚖", pauschal_umsatz: "📊", pauschal_schichten: "🔢", pauschal_gleich: "🟰", direkt: "🎯", aufteilen: "✂", nicht_umlegen: "∅" };
const wirkungVonText = (t) => {
  const s = String(t || "").replace(/\s+/g, " ").trim();
  return KOSTEN_WIRKUNG.find((w) => s.startsWith(WIRKUNG_IC[w] + " ")) || null;
};

// 09.10.2026, audit lot 1 : le choix de Baustelle du mode « manuell »
// d une carte de Kosten-Zuordnung est lui aussi une JosanWahl
// (StatistikBereich.jsx l.647) ; ses options ecrivent le nom tel quel
// (valeur = libelle). La carte visee recoit un repere dans l evaluate qui
// relit son identite, puis la feuille se lit ou se choisit hors de lui.
const MANUELL_ZIEL = "st1-manuell";
const MANUELL_WAHL = { innerhalb: `[data-be-ziel="${MANUELL_ZIEL}"]`, index: 0 };
const nuS = (s) => String(s || "").replace(/\s+/g, " ").trim();
/** Les noms offerts : la lecture native telle quelle, ou la feuille. */
async function manuellNamen(page, roh) {
  if (roh !== "HAUSWAHL") return roh;
  const r = await wahlOptionenLesen(page, MANUELL_WAHL);
  return r.ok ? (r.optionen || []).map((x) => nuS(x.text)) : null;
}
/** Le choix : meme loi que la voie native, l egalite d abord, puis le
 *  premier nom qui CONTIENT celui demande. */
async function manuellSetzen(page, name, roh) {
  if (!roh || !roh.ok || !roh.hauswahl) return roh;
  const namen = await manuellNamen(page, "HAUSWAHL");
  if (!namen) return { ok: false, ist: roh.ist, grund: "la liste de Baustelle du mode manuel ne se lit pas" };
  let i = namen.findIndex((x) => x === nuS(name));
  if (i < 0) i = namen.findIndex((x) => x.includes(nuS(name)));
  if (i < 0) return { ok: false, ist: roh.ist, grund: `la Baustelle « ${name} » n est pas proposee par le selecteur`, angeboten: namen.slice(0, 12) };
  const w = await waehlen(page, null, MANUELL_WAHL, i, { marke: "st1-manuell" });
  if (!w.ok) return { ok: false, ist: roh.ist, grund: w.grund };
  return { ok: true, gewaehlt: nuS(w.text), ist: roh.ist, art: "hauswahl" };
}

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT
// ------------------------------------------------------------
const STANDARD_TAG = "2026-10-07";
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;

/** Les pictogrammes des sections (jamais traduits, contrairement aux titres). */
const SEK = {
  inventar: "🧮",      // KOSTEN-INVENTAR (vue statzuord)
  vorschlaege: "📥",   // KOSTEN-ZUORDNUNG — VORSCHLÄGE (vue statzuord)
  erledigt: "✅",      // BEREITS ZUGEORDNET (vue statzuord)
  erfassen: "➕",      // EIGENE KOSTEN ERFASSEN (vue statkosten)
  eigene: "📋",        // EIGENE KOSTEN (vue statkosten)
  rechnungen: "🗓",    // RECHNUNGEN — LEISTUNGSZEITRAUM (vue rentab)
  rentab: "📈",        // RENTABILITÄT JE BAUSTELLE (vue rentab)
  defizit: "🔎",       // DEFIZIT-ANALYSE (vue defizit)
};

/** Les trois ecrans du lot, par leur vue et leur entree de menu. */
const SCHIRM = {
  zuordnung: { vue: "statzuord", eintrag: "Kosten-Zuordnung" },
  rentab: { vue: "rentab", eintrag: "Rentabilität je Baustelle" },
  kosten: { vue: "statkosten", eintrag: "Kostenmodell" },
  defizit: { vue: "defizit", eintrag: "Defizit-Analyse" },
};

/** Les deux positions de cout que ce lot fabrique. Le prefixe les distingue
 *  des 63 positions du monde : rien de ce que les ancres de Zuordnung
 *  decident ne porte un cout de la campagne. 1,00 € : le geste doit etre
 *  lisible, l argent deplace doit etre negligeable. */
const POS_EINZELN = "BE-ST1 Zuordnung";
const POS_MASSE = "BE-ST1 Masse";
const POS_BETRAG = 1;
/** La Baustelle que le Vorschlag propose (cout « direkt » qui NOMME sa cible),
 *  et celle vers laquelle la decision « manuell » le deplace. Les deux noms
 *  viennent du monde, jamais ecrits en dur. */
const BS_VORSCHLAG = baustelleName("B01");
const BS_MANUELL = baustelleName("B02");

/** La periode d octobre posee sur la Rechnung d essai — les deux bornes hors
 *  du mois clos, sinon la porte refuse sur `von` comme sur `bis`. */
const LZ_VON = "2026-10-01";
const LZ_BIS = "2026-10-07";

/** LA MARQUE DU LOT. Le motif n est pas une formalite a remplir : c est la
 *  TRACE que ce lot laisse dans le Verlauf et sur les cartes. Elle porte le
 *  lot (« BE-ST1 »), l ancre jouee et le jour de la campagne — de sorte qu au
 *  tour suivant une recette RECONNAISSE son propre geste au lieu d en poser un
 *  second (idempotence des lots BE). */
const LOS_MARKE = "BE-ST1";
const GRUND = (was, anker = null) =>
  `${LOS_MARKE} · statistiker Los 1${anker ? " · " + anker : ""} · ${was}`
  + ` · ${STANDARD_TAG} · Nachweis der Funktion`;

/** L ETAT DU LOT, d une ancre a l autre du MEME lauf.
 *  `kostenmodell` retient la ligne du 🧮 KOSTEN-INVENTAR que ce lot a reglee :
 *  c est la SEULE que « ↺ Standard » a le droit de ramener au standard, parce
 *  que la porte EFFACE la cle au lieu de recopier une valeur — un reglage
 *  d humain ainsi pris ne se retrouverait nulle part. Vide, la jumelle se
 *  fabrique sa propre precondition ou rend BLOCKED ; elle n emprunte jamais. */
const LOT = { kostenmodell: null };

// ------------------------------------------------------------
//  NAVIGATION, ATTENTE ET RECHARGEMENT
// ------------------------------------------------------------
/** Ouvre une vue du groupe STATISTIK. `naviZu` juge sur le LIBELLE actif, qui
 *  est traduit : quand il refuse, on relit l etat par `data-view`, le seul nom
 *  unique du menu, avant de conclure que l ecran manque. */
async function zumSchirm(page, o, wohin) {
  const { vue, eintrag } = wohin;
  const nav = await naviZu(page, o, "STATISTIK", eintrag, { vue });
  if (nav.ok) { await warten(900); return { ok: true, wo: nav.aktiv }; }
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

// ------------------------------------------------------------
//  LA BOITE DE LA MAISON (`frage()` · Bestaetigen.jsx)
// ------------------------------------------------------------
/** Ce que la boite ouverte DIT : son titre, son texte, son champ de motif et
 *  ses deux boutons. `null` quand aucune boite n est ouverte. */
//  DEUX CHAMPS PORTENT LA MEME CLASSE `.frage-voll`, ET ILS NE VEULENT PAS LA
//  MEME CHOSE (Bestaetigen.jsx, blocs `eingabe` puis `wort`) :
//    · LE MOTIF  : `textarea.inp.frage-voll` quand `eingabe.mehrzeilig`, sinon
//      un `input.inp.frage-voll` SANS `autocapitalize` ;
//    · LE MOT    : toujours un `input.inp.frage-voll` AVEC
//      `autocapitalize="characters"`, `autocomplete="off"`, `spellcheck="false"`
//      et `placeholder` = le mot a retaper.
//  On ne juge donc ni sur l ordre seul, ni sur le libelle (qui passe par `tt()`
//  et parle six langues) : le discriminateur est STRUCTUREL — balise + attribut.
//  L ordre du DOM (le motif vient toujours avant le mot) ne sert que de
//  garde-fou : il confirme la lecture, il ne la decide pas.
/** Ce que la boite ouverte DIT : son titre, son texte, ses DEUX champs
 *  possibles (motif et mot) et ses deux boutons. `null` quand aucune boite
 *  n est ouverte. */
const frageLesen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = document.querySelector(".modal.frage-box") || document.querySelector(".modal-bg .frage-box");
  if (!b) return null;
  const art = (el) => (el.tagName === "TEXTAREA" ? "grund"
    : String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters" ? "wort" : "grund");
  const felder = [...b.querySelectorAll(".frage-voll")].map((el, i) => ({
    i, art: art(el), tag: el.tagName.toLowerCase(),
    label: nu(el.getAttribute("aria-label")), platzhalter: nu(el.getAttribute("placeholder")),
    wert: String(el.value || ""),
  }));
  const grundFeld = felder.find((f) => f.art === "grund") || null;
  const wortFeld = felder.find((f) => f.art === "wort") || null;
  return {
    titel: nu((b.querySelector(".modal-h b") || {}).innerText),
    text: nu((b.querySelector(".frage-t") || {}).innerText),
    details: nu((b.querySelector(".frage-det") || {}).innerText) || null,
    // `hatEingabe` garde son sens d avant pour les ancres qui le lisent comme
    // verdict (« la boite ne demande AUCUN motif ») : il ne vaut VRAI que pour
    // le champ du MOTIF, jamais pour celui du mot.
    hatEingabe: !!grundFeld,
    hatWort: !!wortFeld,
    grundFeld, wortFeld, felder,
    knoepfe: [...b.querySelectorAll(".m-actions button")].map((x) => ({ text: nu(x.innerText), klassen: x.className, aus: !!x.disabled })),
    ganz: nu(b.innerText).slice(0, 500),
  };
});

/** Attend que la boite s ouvre (elle nait d un `await` : elle n est jamais la
 *  a la milliseconde du clic). */
const frageAbwarten = (page, sekunden = 8) =>
  warteBis(() => frageLesen(page), (f) => !!f, { sekunden, pas: 300 });

/** POSE UNE VALEUR DANS UN CHAMP CONTROLE PAR REACT. Ecrire `.value` ne suffit
 *  pas : React garde sa propre copie et l ecrase au rendu suivant, si bien que
 *  le bouton resterait ferme sur un champ qui a pourtant l air rempli. On passe
 *  donc par le setter natif du prototype, puis on emet un `input` qui bouillonne
 *  — c est le geste de `feldSetzen` (scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs).
 *  `art` vaut « grund » ou « wort » ; rend `true`, ou la raison du refus. */
const feldFuellen = (page, art, wert) => page.evaluate(({ art, wert }) => {
  const quelle = (el) => (el.tagName === "TEXTAREA" ? "grund"
    : String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters" ? "wort" : "grund");
  const alle = [...document.querySelectorAll(".frage-box .frage-voll")];
  if (!alle.length) return "aucun champ .frage-voll dans la boite";
  const el = alle.find((x) => quelle(x) === art);
  if (!el) return `aucun champ de type « ${art} » parmi les ${alle.length} champ(s) de la boite`;
  const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  el.focus();
  setter.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return el.value === String(wert) ? true : `le champ « ${art} » a refuse la valeur (il porte « ${el.value} »)`;
}, { art, wert });

/** Confirme la boite ouverte, en posant d abord tout ce qu elle demande — le
 *  motif, et le mot a retaper quand elle en garde un. Le bouton de confirmation
 *  est `.m-actions button.btn-prim` — une CLASSE ; son libelle, lui, change a
 *  chaque geste et se traduit. */
async function frageBestaetigen(page, grund = null) {
  const f = await frageLesen(page);
  if (!f) return { ok: false, grund: "aucune boite de question n est ouverte (.frage-box absent)" };
  // 23.09.2026 — LES BOITES DES GESTES DESTRUCTEURS EXIGENT UN MOTIF.
  // Le remplisseur sert desormais les DEUX champs possibles, et n abandonne
  // qu apres avoir rempli tout ce que la boite demande : un bouton reste
  // ferme APRES ca est un FAIT de l application, pas un manque de la recette.
  const gefuellt = { grund: false, wort: false };
  if (f.hatEingabe) {
    if (!grund) return { ok: false, grund: "la boite exige un motif et la recette n en a pas fourni", frage: f };
    const pose = await feldFuellen(page, "grund", grund);
    if (pose !== true) {
      return { ok: false, frage: f,
        grund: `le champ du MOTIF (textarea.frage-voll, ou input.frage-voll sans autocapitalize="characters")`
          + ` est introuvable dans la boite « ${f.titel} » : ${pose}` };
    }
    gefuellt.grund = true;
    await warten(350);
  }
  // LE MOT SE RETAPE TEL QUE LA BOITE LE DONNE. `wortStimmt` (src/lib/frage.js)
  // le compare au `placeholder` du champ, qui EST le mot : on ne l ecrit donc
  // jamais en dur ici — « ZURÜCKSETZEN » ou « LÖSCHEN » sont des mots de
  // l application, pas de la recette.
  if (f.hatWort) {
    const wort = (f.wortFeld && f.wortFeld.platzhalter) || "";
    if (!wort) {
      return { ok: false, frage: f,
        grund: `la boite « ${f.titel} » demande un mot a retaper mais son champ ne porte aucun placeholder :`
          + " la recette n a aucun moyen de connaitre le mot sans lire un libelle traduit" };
    }
    const pose = await feldFuellen(page, "wort", wort);
    if (pose !== true) return { ok: false, frage: f, grund: `le champ du MOT est introuvable dans la boite « ${f.titel} » : ${pose}` };
    gefuellt.wort = true;
    await warten(350);
  }
  const klick = await page.evaluate(() => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b) return { ok: false, grund: "le bouton de confirmation (.btn-prim) est absent de la boite" };
    if (b.disabled) {
      const art = (el) => (el.tagName === "TEXTAREA" ? "grund"
        : String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters" ? "wort" : "grund");
      const leer = [...document.querySelectorAll(".frage-box .frage-voll")]
        .filter((el) => !String(el.value || "").trim())
        .map((el) => (art(el) === "wort" ? "le mot a retaper" : "le motif"));
      return { ok: false, leer,
        grund: `le bouton de confirmation « ${nu(b.innerText)} » reste FERME apres remplissage`
          + ` — il dit « ${b.title || "sans titre"} »`
          + (leer.length ? ` ; champ(s) encore vide(s) : ${leer.join(", ")}` : " ; aucun champ de la boite n est vide") };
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
//  LECTURE DES SECTIONS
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
    chips: [...s.querySelectorAll(".sec-h .wchip")].map((c) => ({ text: nu(c.innerText), klassen: c.className })),
    leer: !!s.querySelector(".sec-b .empty"),
    text: nu(s.innerText).slice(0, 900),
  };
}, sigel);

// ------------------------------------------------------------
//  LE KOSTEN-INVENTAR (KostenInventar.jsx)
// ------------------------------------------------------------
/** Les lignes de l inventaire. Une ligne = une categorie :
 *   · `wahl` — la valeur du `<select>` : c est la Wirkung REGLEE de la
 *     categorie (`modellWirkung`), celle que le geste pose ;
 *   · `standardKnopf` — le bouton « ↺ Standard » n existe QUE si la ligne
 *     n est PAS au standard (ancre : `grep -n "ki-reset"` dans KostenInventar.jsx) : sa presence est
 *     donc le temoin le plus sur du reglage, plus sur que le mot du select ;
 *   · `ergebnis` — la colonne « Ergebnis », qui dit ce que le moteur fera
 *     VRAIMENT de ces euros (`wirkung`, priorite du plus precis) : elle peut
 *     ne pas suivre le reglage, et ce n est pas un defaut (BEFUND LNS-010).
 *  La cle de la ligne est la CATEGORIE ; on la retrouve par la position de la
 *  ligne dans le tableau, jamais par son libelle, qui se traduit. */
const inventarLesen = (page) => page.evaluate(({ reihe, ic }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const vonIc = (t) => { const s = nu(t); return reihe.find((w) => s.startsWith(ic[w] + " ")) || null; };
  const t = document.querySelector(".ki-tabelle");
  if (!t) return null;
  return [...t.querySelectorAll(".ki-zeile")].map((z, i) => {
    const sel = z.querySelector("select.ki-wahl");
    const jw = sel ? null : z.querySelector(".ki-wahl .jw-knopf, .ki-wahl-z .jw-knopf");
    return {
      i,
      kategorie: nu((z.querySelector(".ki-kat b") || {}).innerText),
      unterzeile: nu((z.querySelector(".ki-kat-sub") || {}).innerText),
      wahl: sel ? sel.value : (jw ? vonIc((jw.querySelector(".jw-wert") || {}).innerText) : null),
      wahlAus: sel ? !!sel.disabled : (jw ? !!jw.disabled : null),
      optionen: sel ? [...sel.options].map((x) => x.value) : (jw ? reihe.slice() : []),
      standardKnopf: !!z.querySelector(".ki-status button.ki-reset"),
      eigeneRegel: nu((z.querySelector(".ki-status .wchip.amber") || {}).innerText) || null,
      ergebnis: nu((z.querySelector(".ki-wirkt-t") || {}).innerText),
      betrag: nu((z.querySelector(".ki-betrag") || {}).innerText),
    };
  });
}, { reihe: KOSTEN_WIRKUNG, ic: WIRKUNG_IC });

/** Pose une Wirkung sur la ligne n° `i`. Le `<select>` est CONTROLE : React
 *  reposera sa valeur d avant des le prochain rendu (la question est
 *  asynchrone, et un « non » ne change aucune prop) — on ne lit donc JAMAIS
 *  le select juste apres ce geste, on lit l etat APRES la confirmation. */
const wirkungWaehlen = async (page, i, wirkung, erwarteteKategorie = null) => {
  const r = await wirkungWaehlenRoh(page, i, wirkung, erwarteteKategorie);
  if (!r.ok || !r.hauswahl) return r;
  // 09.10.2026 : la ligne porte son repere, l identite vient d etre relue ;
  // le choix se fait par le rang de la Wirkung dans KOSTEN_WIRKUNG. Le
  // bouton ne montre la nouvelle valeur qu apres la boite : la ligne
  // cliquee (`r.text`, ou `gewollt` si la relecture a devance la boite)
  // doit nommer la Wirkung voulue par son pictogramme.
  const w = await waehlen(page, null, { innerhalb: "[data-be-ziel=\"st1-ki-zeile\"]", index: 0 }, KOSTEN_WIRKUNG.indexOf(wirkung), { marke: "st1-ki-wahl" });
  const geklickt = w.ok ? w.text : w.gewollt;
  if (geklickt && wirkungVonText(geklickt) === wirkung) return { ok: true, vorher: null, kategorie: r.kategorie, art: "hauswahl" };
  return { ok: false, grund: w.grund || `la ligne choisie dans la feuille (« ${geklickt || "rien"} ») n est pas « ${wirkung} »` };
};
const wirkungWaehlenRoh = (page, i, wirkung, erwarteteKategorie = null) => page.evaluate(({ i, wirkung, erwarteteKategorie, reihe }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector(".ki-tabelle");
  const z = t && [...t.querySelectorAll(".ki-zeile")][i];
  if (!z) return { ok: false, verschoben: true, grund: `la ligne n° ${i} de l inventaire n existe plus` };
  // L IDENTITE RELUE DANS LE MEME EVALUATE QUE LE GESTE (REZEPTE §7.20).
  // `kostenInventar` trie par montant DECROISSANT (ancre :
  // `grep -n "b.summe - a.summe" src/modules/statistik/logic.js`) et huit
  // profils ecrivent des couts pendant la manche : l ordre des lignes BOUGE.
  // Un index nu ferait tomber ce `change` — qui redistribue des milliers
  // d euros — sur une autre categorie que celle qui a ete choisie. Le meme
  // soin que les cartes de Zuordnung ont recu le 23.09 (`karteGesteAn`).
  const ist = nu((z.querySelector(".ki-kat b") || {}).innerText);
  if (erwarteteKategorie != null && ist !== nu(erwarteteKategorie)) {
    return { ok: false, verschoben: true, ist, erwartet: nu(erwarteteKategorie),
      grund: `la ligne n° ${i} de l inventaire porte « ${ist} » et non « ${nu(erwarteteKategorie)} »`
        + " (le tableau s est reordonne entre la lecture et le geste) : la Wirkung n a PAS ete posee" };
  }
  const sel = z.querySelector("select.ki-wahl");
  const jw = sel ? null : z.querySelector(".ki-wahl .jw-knopf, .ki-wahl-z .jw-knopf");
  if (jw) {
    if (jw.disabled) return { ok: false, grund: "le selecteur de Wirkung est ferme (domaine « kosten » refuse a ce profil ?)" };
    if (!reihe.includes(wirkung)) return { ok: false, grund: `la Wirkung « ${wirkung} » n est pas dans la liste (${reihe.join(", ")})` };
    document.querySelectorAll("[data-be-ziel=\"st1-ki-zeile\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
    z.setAttribute("data-be-ziel", "st1-ki-zeile");
    return { ok: true, hauswahl: true, kategorie: ist };
  }
  if (!sel) return { ok: false, grund: "la ligne de l inventaire ne porte aucun selecteur de Wirkung" };
  if (sel.disabled) return { ok: false, grund: "le selecteur de Wirkung est ferme (domaine « kosten » refuse a ce profil ?)" };
  if (![...sel.options].some((x) => x.value === wirkung)) {
    return { ok: false, grund: `la Wirkung « ${wirkung} » n est pas dans la liste (${[...sel.options].map((x) => x.value).join(", ")})` };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  sel.scrollIntoView({ block: "center", behavior: "instant" });
  setter.call(sel, wirkung);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, vorher: null, kategorie: ist };
}, { i, wirkung, erwarteteKategorie, reihe: KOSTEN_WIRKUNG });

/** Clique « ↺ Standard » sur la ligne n° `i`, identite relue dans le MEME
 *  evaluate. Ce bouton-la est le plus dangereux de l ecran : la porte SUPPRIME
 *  la cle (ancre : `grep -n "async kostenmodellZuruecksetzen"
 *  src/modules/statistik/repository.js`), donc un clic tombe sur la mauvaise
 *  ligne efface SANS RETOUR le reglage d un humain — et comme le tri est
 *  decroissant, la ligne d a cote est la plus chere. */
const standardKlicken = (page, i, erwarteteKategorie = null) => page.evaluate(({ i, erwarteteKategorie }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector(".ki-tabelle");
  const z = t && [...t.querySelectorAll(".ki-zeile")][i];
  if (!z) return { ok: false, verschoben: true, grund: `la ligne n° ${i} de l inventaire n existe plus` };
  const ist = nu((z.querySelector(".ki-kat b") || {}).innerText);
  if (erwarteteKategorie != null && ist !== nu(erwarteteKategorie)) {
    return { ok: false, verschoben: true, ist, erwartet: nu(erwarteteKategorie),
      grund: `la ligne n° ${i} de l inventaire porte « ${ist} » et non « ${nu(erwarteteKategorie)} »`
        + " (le tableau s est reordonne entre la lecture et le geste) : « ↺ Standard » n a PAS ete clique" };
  }
  const b = z.querySelector(".ki-status button.ki-reset");
  if (!b) return { ok: false, ist, grund: "le bouton « ↺ Standard » est absent de la ligne : elle est deja au standard, ou le droit d ecriture est refuse" };
  if (b.disabled) return { ok: false, ist, grund: "le bouton « ↺ Standard » est ferme (envoi en cours ?)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, kategorie: ist };
}, { i, erwarteteKategorie });

/** LA LIGNE DE L INVENTAIRE SE RELIT PAR SA CATEGORIE, JAMAIS PAR SON INDEX.
 *  Le tri est par montant DECROISSANT et huit profils ecrivent des couts
 *  pendant la manche : `inv[i]` apres un rechargement complet de page peut
 *  designer une AUTRE categorie, et le verdict serait prononce sur elle. */
const zeileNachKategorie = (inv, kategorie) =>
  (inv || []).find((z) => String(z.kategorie || "") === String(kategorie || "")) || null;

/** Une Wirkung differente de celle que la ligne porte deja. */
const andereWirkung = (z) =>
  ["pauschal_schichten", "pauschal_gleich", "pauschal_umsatz", "pauschal_tage"]
    .find((w) => w !== z.wahl && z.optionen.includes(w))
  || z.optionen.find((w) => w !== z.wahl)
  || null;

/** FABRIQUE LA PRECONDITION DE « ↺ Standard », au lieu de l emprunter.
 *  Le bouton n existe que hors standard (ancre : `grep -n "ki-reset"` dans KostenInventar.jsx), et la
 *  porte EFFACE la cle : ramener au standard une categorie reglee par un
 *  humain detruirait son reglage sans retour. L ancre pose donc elle-meme une
 *  Wirkung non standard sur la categorie la MOINS chere qui est DEJA au
 *  standard — la defaire ensuite ne rend rien d autre que ce que le lot vient
 *  de poser. Rend la ligne relue, bouton present. */
async function standardVorbereiten(page, inventar) {
  const offen = (inventar || []).filter((z) => z.wahl && !z.wahlAus && !z.standardKnopf);
  if (!offen.length) {
    const zu = (inventar || []).filter((z) => z.wahlAus);
    return { ok: false, grund: zu.length === (inventar || []).length
      ? "tous les selecteurs de Wirkung sont fermes : le domaine « kosten » est refuse a ce profil"
      : "aucune categorie n est au standard : la precondition ne peut etre fabriquee que sur une ligne au standard" };
  }
  const ziel = offen.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0];
  const neueWirkung = andereWirkung(ziel);
  if (!neueWirkung) {
    return { ok: false, grund: `la ligne « ${ziel.kategorie} » ne propose aucune Wirkung differente de « ${ziel.wahl} »` };
  }
  const gewaehlt = await wirkungWaehlen(page, ziel.i, neueWirkung, ziel.kategorie);
  if (!gewaehlt.ok) return { ok: false, grund: gewaehlt.grund };
  const boite = await frageAbwarten(page);
  if (!boite.ok) {
    return { ok: false, grund: "le reglage preparatoire n a ouvert aucune boite de confirmation" };
  }
  // Le motif part MEME quand la boite n en demande pas : `frageBestaetigen` ne
  // le pose que si le champ existe, et le jour ou cette boite-la en gagne un,
  // la recette ne rougit pas pour un manque qui serait le sien.
  const ja = await frageBestaetigen(page, GRUND("Kostenmodell für die Prüfung vorbereiten", "Vorbereitung"));
  if (!ja.ok) { await frageAbbrechen(page); return { ok: false, grund: ja.grund }; }
  const da = await warteBis(async () => zeileNachKategorie(await inventarLesen(page), ziel.kategorie),
    (z) => !!z && z.wahl === neueWirkung && z.standardKnopf, { sekunden: 45 });
  if (!da.ok) {
    const ts = await toastsHolen(page).catch(() => []);
    return { ok: false,
      grund: `la ligne « ${ziel.kategorie} » ne porte pas le reglage preparatoire 45 s apres la confirmation`
        + (ts.length ? ` ; l ecran dit : « ${ts.map((t) => t.text).join(" | ")} »` : "") };
  }
  // `i` est celui de la ligne RELUE, pas celui de la photo : le tableau a pu
  // se reordonner pendant la confirmation.
  return { ok: true, zeile: da.letzte, i: da.letzte.i, kategorie: ziel.kategorie,
    vorherWirkung: ziel.wahl, neueWirkung };
}

// ------------------------------------------------------------
//  LA FILE DES ZUORDNUNGEN (ZuordnungTab)
// ------------------------------------------------------------
/** Les cartes d une des deux sections (📥 ouvertes, ✅ decidees).
 *  `chipKlassen` porte la couleur du statut : c est ELLE qui fait foi.
 *
 *  LA CIBLE NE SE LIT PAS DANS LE TEXTE DE LA LIGNE. `.kf-item-g` porte a la
 *  fois la cible (`🎯 Vorschlag: X → Y`) ET la provenance de la decision, dans
 *  un `<span class="fns"> · Auteur · Date</span>` place DANS le meme noeud
 *  (StatistikBereich.jsx l.620-626). Un `lastIndexOf(" → ")` applique au texte
 *  entier rendrait « Y · Anna Muster · 24.07.2026 », que le selecteur de
 *  Baustelle ne proposera jamais : la restauration d une decision manuelle
 *  echouerait a tous les coups. On clone donc le noeud, on en RETIRE `.fns`,
 *  et c est ce texte-la qui donne `nachPfeil`. `zielzeile` garde le texte
 *  complet, pour le rapport. */
const kartenLesen = (page, sigel) => page.evaluate((sigel) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return null;
  return [...s.querySelectorAll(".kf-liste .kf-item")].map((k, i) => {
    const chip = k.querySelector(".kf-item-h .kf-chip");
    const zeilen = [...k.querySelectorAll(".kf-item-z span")].map((x) => nu(x.innerText));
    const gEl = k.querySelector(".kf-item-g");
    const ziel = nu(gEl && gEl.innerText);
    // Le meme noeud, prive de sa ligne de provenance (`.fns`).
    let zielRein = "";
    if (gEl) {
      const c = gEl.cloneNode(true);
      const f = c.querySelector(".fns");
      if (f) f.remove();
      zielRein = nu(c.innerText || c.textContent);
    }
    const pfeil = zielRein.lastIndexOf(" → ");
    return {
      i,
      titel: nu((k.querySelector(".kf-item-t") || {}).innerText),
      chip: nu(chip && chip.innerText),
      chipKlassen: chip ? String(chip.className) : "",
      betrag: zeilen[0] || null,
      kategorie: zeilen[1] || null,
      datum: zeilen[2] || null,
      quelle: zeilen[3] || null,
      zielzeile: ziel,
      zielOhneHerkunft: zielRein,
      // LE MORCEAU QUI NE BOUGE PAS QUAND LA DECISION TOMBE. « 🎯 Vorschlag:
      // X » est ecrit pour TOUTES les cartes ; « → Ziel » et
      // « → Pauschal-Umlage » ne s ajoutent que pour « manuell » et
      // « abgelehnt » (StatistikBereich.jsx l.622-626). C est donc la partie
      // AVANT la premiere fleche — et elle seule — qui peut servir a
      // reconnaitre une carte APRES un « Alle Zuordnungen zurücksetzen ».
      vorschlagRein: (() => { const p = zielRein.indexOf(" → "); return nu(p >= 0 ? zielRein.slice(0, p) : zielRein); })(),
      // `→ X` n est pas traduit : c est le nom de la Baustelle visee par une
      // decision manuelle, ou le mot de la Pauschal-Umlage pour un refus.
      nachPfeil: pfeil >= 0 ? nu(zielRein.slice(pfeil + 3)) : null,
      gewaehlt: (() => { const c = k.querySelector(".st-wahl input[type=checkbox]"); return c ? !!c.checked : null; })(),
      knoepfe: [...k.querySelectorAll(".st-actions button")].map((b) => ({ text: nu(b.innerText), klassen: String(b.className) })),
      manuellOffen: !!k.querySelector(".st-actions select, .st-actions .jw-knopf"),
      // LE SEUL MORCEAU DU `.kf-item-g` QUI PEUT VRAIMENT MANQUER. Le gabarit
      // ecrit « 🎯 {tt("Vorschlag")}: <b>{kp.vorschlag.label}</b> » (ancre :
      // `grep -n "kf-item-g" src/modules/statistik/components/StatistikBereich.jsx`) :
      // le TEXTE du noeud vaut donc « 🎯 Vorschlag: », non vide, meme quand le
      // label est vide. C est le contenu du `<b>` — et lui seul — qui dit si la
      // carte NOMME son Vorschlag automatique.
      vorschlagLabel: (() => { const g2 = gEl && gEl.querySelector("b"); return nu(g2 && g2.innerText); })(),
      // LA PORTE DE RETOUR, MESUREE SANS LA JOUER (REGLE 2). « Zurücksetzen »
      // n est rendu que sur une carte DEJA decidee (`erledigt &&` dans le JSX,
      // meme ancre) : une carte OUVERTE ne le porte jamais. C est pour cela
      // qu une ancre qui REFERME des Vorschläge du monde doit prouver la porte
      // ailleurs — sur une carte decidee — avant de toucher a quoi que ce soit.
      zurueckKnopf: (() => {
        const b2 = k.querySelector(".st-actions button.btn.ghost");
        return b2 ? { da: true, aus: !!b2.disabled } : { da: false, aus: null };
      })(),
      // LA STRUCTURE, PAS LE TEXTE. Combien de `span` le `.kf-item-z` a
      // rendus — QUATRE sur une carte complete (montant, categorie, date,
      // source) — et si le `.kf-item-g` existe. C est sur cette preuve de
      // MAISON que `signaturVollstaendig` refuse une carte qu on ne saurait
      // plus retrouver apres le geste : un champ vide ne dit pas tout seul
      // s il est vide ou ABSENT, et aucun des six morceaux ne peut etre vide
      // sur une carte bien rendue (`kostenPositionLabel` retombe sur « — »,
      // `kostenKategorieLabel` sur la cle brute, `kostenQuelleLabel` sur
      // « Verwaltung », et `🎯 Vorschlag: <b>` porte toujours un label).
      zeilenZahl: zeilen.length,
      hatZiel: !!gEl,
    };
  });
}, sigel);

/** La couleur d une pastille, ramenee au mot de `zuordnungStatusInfo`. */
function statusVonChip(klassen) {
  const k = String(klassen || "");
  if (/\bgruen\b/.test(k)) return "bestaetigt";
  if (/\bblau\b/.test(k)) return "manuell";
  if (/\borange\b/.test(k)) return "abgelehnt";
  if (/\bgrau\b/.test(k)) return "vorschlag";
  return null;
}

/** La carte dont le titre contient `teil`, dans la section `sigel`. */
async function karteVon(page, sigel, teil) {
  const alle = await kartenLesen(page, sigel);
  if (!alle) return { sektion: false, karte: null, alle: null };
  return { sektion: true, karte: alle.find((k) => k.titel.includes(teil)) || null, alle };
}

// ------------------------------------------------------------
//  LA SIGNATURE D UNE CARTE — LE TITRE SEUL NE DESIGNE RIEN
// ------------------------------------------------------------
//  17.09.2026 · le BLOCKED du second tour sur `alle-zuruecksetzen` disait :
//  « 17 decision(s) portent un titre que la recette ne saurait pas viser sans
//  ambiguite (« Leasingrate Oktober » ; « Kfz-Versicherung Q4 » ;
//  « Leasingrate Oktober ») ». Ce n etait pas un defaut de l ecran : c est le
//  titre qui n est pas une cle. `kostenPositionLabel` (logic.js l.980-988)
//  rend la `bezeichnung` NUE, et `kostenAusFuhrpark` (hooks.js l.59) la
//  recopie telle quelle du Fuhrpark. Le monde VT2609 porte donc TROIS
//  « Leasingrate Oktober » (fz-01, fz-03, fz-05) et HUIT « Kfz-Versicherung
//  Q4 », un par vehicule — et la carte ne montre jamais le vehicule
//  (`grep -n "kf-item-t" src/modules/statistik/components/StatistikBereich.jsx`
//  n affiche que le label).
//  23.09.2026 · LES CHIFFRES ETAIENT FAUX, ET UN COMMENTAIRE DE RECETTE SE
//  LIT COMME UNE MESURE. Comptes refaits sur le monde
//  (`grep -c "Kfz-Versicherung Q4" src/__tests__/vt2609/welt/generieren.mjs`) :
//  HUIT « Kfz-Versicherung Q4 » (et non neuf), en trois montants — cinq a
//  100 €, deux a 110 €, un a 120 € ; trois « Leasingrate Oktober » a 300 € ;
//  et HUIT « Kfz-Steuer », dont SIX a 50 € le 30.09.2026. Le plus gros groupe
//  de cartes rigoureusement identiques a l ecran n est donc PAS
//  « Kfz-Versicherung Q4 » mais « Kfz-Steuer · 50,00 € · 30.09.2026 » : SIX.
//  Et aucune carte de Fuhrpark ne peut montrer « → B01 » pour la Baustelle du
//  monde : `kostenAusFuhrpark` force `baustelle: null`
//  (`grep -n "verteilungsregel: \"pro_kopf_tag\"" src/modules/statistik/hooks.js`),
//  donc la fleche n apparait QUE derriere une decision « manuell » ou un
//  refus (voir `.kf-item-g` dans StatistikBereich.jsx).
//
//  CE QUI DISTINGUE VRAIMENT DEUX CARTES, c est le titre PLUS les quatre
//  lignes du `.kf-item-z` (montant, categorie, date, source) PLUS le
//  Vorschlag automatique lu avant la fleche. Ces six morceaux sont ecrits
//  pour toute carte, decidee ou non : ils survivent au « Alle Zuordnungen
//  zurücksetzen », alors que « → Ziel » disparait avec la decision.
//
//  ET QUAND LA SIGNATURE ELLE-MEME SE REPETE ? Alors les cartes sont
//  INTERCHANGEABLES pour tout ce qui lit de l argent : meme euro, meme jour,
//  meme categorie, meme Vorschlag. Reposer « bestätigt » sur l une ou sur
//  l autre donne le MEME monde. La recette s autorise donc a reposer par
//  COMPTE dans un groupe de signature — mais seulement si toutes les
//  decisions de ce groupe partagent le MEME statut et la MEME cible : deux
//  cartes jumelles envoyees a la main vers deux chantiers differents, elles,
//  ne se rejouent pas a pile ou face, et l ancre rend BLOCKED (voir 1a).
const kurzTitel = (t) => String(t || "").replace(/^💶\s*/, "").replace(/\s+/g, " ").trim();
const nuText = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
/** Les six morceaux, dans un ordre fixe. */
function signaturTeile(k) {
  return { titel: kurzTitel(k.titel), betrag: nuText(k.betrag), kategorie: nuText(k.kategorie),
    datum: nuText(k.datum), quelle: nuText(k.quelle), vorschlag: nuText(k.vorschlagRein) };
}
const signatur = (k) => Object.values(signaturTeile(k)).join(" ¦ ");
/** La signature est-elle assez remplie pour reconnaitre la carte apres coup ?
 *  23.09.2026 — LE REFUS NE COUVRAIT QUE TROIS DES SIX MORCEAUX. Il exigeait
 *  titre + montant + date, alors que c est la signature ENTIERE qui forme les
 *  groupes, et c est l appartenance a un groupe qui autorise a reposer « par
 *  compte » (1a). Une carte dont le `.kf-item-g` ne rend pas, ou dont le
 *  `.kf-item-z` ne porte pas ses quatre `span`, passait donc le refus puis se
 *  groupait avec n importe quelle autre au meme titre, au meme euro et au
 *  meme jour — deux cartes de categories ou de Vorschläge DIFFERENTS jugees
 *  interchangeables, et un euro repose au hasard. On exige desormais les six.
 *  23.09.2026, SUITE — TROIS DES CONDITIONS AJOUTEES N ECARTAIENT RIEN, ET LE
 *  COMMENTAIRE LES SURVENDAIT. `t.vorschlag` est le TEXTE du `.kf-item-g`, que
 *  le gabarit ouvre toujours par « 🎯 Vorschlag: » : il reste truthy meme quand
 *  le label est vide. `k.zeilenZahl === 4` et `k.hatZiel` sont, eux,
 *  structurellement toujours vrais — le `.kf-item-z` rend quatre `<span>` en
 *  dur et le `.kf-item-g` est ecrit sans condition (ancre :
 *  `grep -n "kf-item-z" src/modules/statistik/components/StatistikBereich.jsx`).
 *  Ces trois-la sont donc des GARDES DE STRUCTURE : elles disent « la carte est
 *  bien rendue », non « la carte se nomme ». Le morceau qui peut VRAIMENT
 *  manquer est le label porte par le `<b>` : c est lui qu on exige en plus, et
 *  c est lui qui rend ce refus reel (REZEPTE §7.4 — le doute reste rouge). */
const signaturVollstaendig = (k) => {
  const t = signaturTeile(k);
  return !!(t.titel && t.betrag && t.kategorie && t.datum && t.quelle && t.vorschlag
    && nuText(k.vorschlagLabel)
    && k.zeilenZahl === 4 && k.hatZiel);
};
/** Les cartes d une section qui portent la signature `sig` (null si la
 *  section n est pas rendue). */
async function kartenMitSignatur(page, sigel, sig) {
  const alle = await kartenLesen(page, sigel);
  if (!alle) return null;
  return alle.filter((k) => signatur(k) === sig);
}
/** La carte `k` porte-t-elle la decision `d` ? Le statut se lit dans la
 *  CLASSE de la pastille (jamais dans un bouton — l en-tete du fichier le
 *  dit) ; pour une affectation manuelle, la cible nommee apres la fleche doit
 *  concorder elle aussi. Pour un refus, le mot apres la fleche est traduit
 *  (« Pauschal-Umlage ») : on ne le compare pas. */
const passtZuEntscheidung = (k, d) => statusVonChip(k.chipKlassen) === d.status
  && (d.status !== "manuell" || nuText(k.nachPfeil) === nuText(d.ziel));

/** Le geste d une carte, vise par la CLASSE de son bouton (les libelles se
 *  traduisent, les classes non — StatistikBereich.jsx l.631-653). */
const KARTE_GESTE = {
  annehmen: "button.btn.ok",
  manuell: "button.btn:not(.ok):not(.warn):not(.ghost):not(.sm)",
  ablehnen: "button.btn.warn",
  zuruecksetzen: "button.btn.ghost",
};

/** Clique un geste sur la carte dont le titre contient `teil`. En mode
 *  « manuell », la rangee change de contenu (un `select` + « Zuordnen » +
 *  « Abbrechen ») : on refuse alors de cliquer a l aveugle. */
const karteGeste = (page, sigel, teil, selektor, { manuellModus = false } = {}) => page.evaluate(({ sigel, teil, selektor, manuellModus }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  if (!s) return { ok: false, grund: `section « ${sigel} » absente de l ecran` };
  const k = [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
  if (!k) return { ok: false, grund: `aucune carte « ${teil} » dans la section « ${sigel} »` };
  const actions = k.querySelector(".st-actions");
  if (!actions) return { ok: false, grund: `la carte « ${teil} » n offre aucune action (droit « kosten » refuse ?)`, hinweis: nu((k.querySelector(".hint") || {}).innerText) || null };
  const imManuell = !!actions.querySelector("select, .jw-knopf");
  if (imManuell !== !!manuellModus) {
    return { ok: false, grund: imManuell
      ? `la carte « ${teil} » est en mode manuel (un selecteur de Baustelle est ouvert) : le geste demande ne s y trouve pas`
      : `la carte « ${teil} » n est pas en mode manuel : aucun selecteur de Baustelle n est ouvert` };
  }
  const b = actions.querySelector(selektor);
  if (!b) {
    return { ok: false, grund: `le bouton « ${selektor} » est absent de la carte « ${teil} »`,
      vorhanden: [...actions.querySelectorAll("button")].map((x) => ({ text: nu(x.innerText), klassen: String(x.className) })) };
  }
  if (b.disabled) return { ok: false, grund: `le bouton « ${selektor} » de la carte « ${teil} » est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
}, { sigel, teil, selektor, manuellModus });

/** En mode manuel : pose la Baustelle dans le `select` de la carte. */
const manuellBaustelle = async (page, sigel, teil, name) => manuellSetzen(page, name, await manuellBaustelleRoh(page, sigel, teil, name));
const manuellBaustelleRoh = (page, sigel, teil, name) => page.evaluate(({ sigel, teil, name, ZIEL }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ohne = (s) => nu(s).replace(/️/g, "");
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
  const k = s && [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
  const sel = k && k.querySelector(".st-actions select");
  if (!sel && k && k.querySelector(".st-actions .jw-knopf")) {
    document.querySelectorAll(`[data-be-ziel="${ZIEL}"]`).forEach((x) => x.removeAttribute("data-be-ziel"));
    k.querySelector(".st-actions").setAttribute("data-be-ziel", ZIEL);
    return { ok: true, hauswahl: true };
  }
  if (!sel) return { ok: false, grund: `la carte « ${teil} » n est pas en mode manuel (aucun selecteur de Baustelle)` };
  const opt = [...sel.options].find((x) => nu(x.value) === nu(name)) || [...sel.options].find((x) => nu(x.value).includes(nu(name)));
  if (!opt) {
    return { ok: false, grund: `la Baustelle « ${name} » n est pas proposee par le selecteur`,
      angeboten: [...sel.options].map((x) => nu(x.value)).slice(0, 12) };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: nu(opt.value) };
}, { sigel, teil, name, ZIEL: MANUELL_ZIEL });

// ------------------------------------------------------------
//  VISER UNE CARTE PAR SA PLACE, ET VERIFIER SON IDENTITE AVANT DE CLIQUER
// ------------------------------------------------------------
//  `karteGeste` vise par `titel.includes(teil)` et clique la PREMIERE carte
//  qui repond. Sur les huit « Kfz-Versicherung Q4 » du monde, ce geste
//  deplacerait de l argent sur une ligne qu on n a pas choisie. Les deux
//  fonctions ci-dessous visent donc la carte n° `index` de la section, et
//  RELISENT son identite (les six morceaux de la signature) DANS LE MEME
//  evaluate, juste avant le clic : un rendu de React survenu entre la lecture
//  et le geste ne peut plus faire tomber le clic ailleurs — il rend
//  `verschoben:true` et RIEN n est joue (REZEPTE §7.20).
/** La carte n° `index` de la section `sigel`, son identite relue et comparee a
 *  `erwartet` (les six morceaux de la signature), puis le geste `selektor`. */
const karteGesteAn = (page, sigel, index, selektor, { manuellModus = false, erwartet = null } = {}) =>
  page.evaluate(({ sigel, index, selektor, manuellModus, erwartet }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ohne = (s) => nu(s).replace(/️/g, "");
    // La MEME lecture que `kartenLesen`, faite ici pour qu elle soit dans le
    // meme evaluate que le clic : c est ca qui empeche le geste de glisser.
    const liesIdentitaet = (k) => {
      const zeilen = [...k.querySelectorAll(".kf-item-z span")].map((x) => nu(x.innerText));
      const gEl = k.querySelector(".kf-item-g");
      let rein = "";
      if (gEl) { const c = gEl.cloneNode(true); const f = c.querySelector(".fns"); if (f) f.remove(); rein = nu(c.innerText || c.textContent); }
      const p = rein.indexOf(" → ");
      return {
        titel: nu((k.querySelector(".kf-item-t") || {}).innerText).replace(/^\u{1F4B6}\s*/u, "").trim(),
        betrag: zeilen[0] || "", kategorie: zeilen[1] || "", datum: zeilen[2] || "", quelle: zeilen[3] || "",
        vorschlag: nu(p >= 0 ? rein.slice(0, p) : rein),
      };
    };
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
    if (!s) return { ok: false, grund: `section « ${sigel} » absente de l ecran` };
    const karten = [...s.querySelectorAll(".kf-liste .kf-item")];
    const k = karten[index];
    if (!k) return { ok: false, verschoben: true, grund: `la section « ${sigel} » ne porte plus de carte n° ${index} (${karten.length} carte(s))` };
    const ist = liesIdentitaet(k);
    if (erwartet) {
      const anders = Object.keys(erwartet).filter((f) => nu(erwartet[f]) !== nu(ist[f]));
      if (anders.length) {
        return { ok: false, verschoben: true, ist, erwartet,
          grund: `la carte n° ${index} de « ${sigel} » n est plus celle qui a ete lue (${anders.join(", ")} different) : le geste n a PAS ete joue` };
      }
    }
    const actions = k.querySelector(".st-actions");
    if (!actions) return { ok: false, ist, grund: `la carte n° ${index} n offre aucune action (droit « kosten » refuse ?)` };
    const imManuell = !!actions.querySelector("select, .jw-knopf");
    if (imManuell !== !!manuellModus) {
      return { ok: false, ist, grund: imManuell
        ? `la carte n° ${index} est en mode manuel (un selecteur de Baustelle est ouvert) : le geste demande ne s y trouve pas`
        : `la carte n° ${index} n est pas en mode manuel : aucun selecteur de Baustelle n est ouvert` };
    }
    const b = actions.querySelector(selektor);
    if (!b) {
      return { ok: false, ist, grund: `le bouton « ${selektor} » est absent de la carte n° ${index}`,
        vorhanden: [...actions.querySelectorAll("button")].map((x) => ({ text: nu(x.innerText), klassen: String(x.className) })) };
    }
    if (b.disabled) return { ok: false, ist, grund: `le bouton « ${selektor} » de la carte n° ${index} est ferme` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, label: nu(b.innerText), ist };
  }, { sigel, index, selektor, manuellModus, erwartet });

/** En mode manuel : pose la Baustelle dans le `select` de la carte n° `index`,
 *  identite verifiee de la meme facon, dans le meme evaluate. */
const manuellBaustelleAn = async (page, sigel, index, name, erwartet = null) =>
  manuellSetzen(page, name, await manuellBaustelleAnRoh(page, sigel, index, name, erwartet));
const manuellBaustelleAnRoh = (page, sigel, index, name, erwartet = null) =>
  page.evaluate(({ sigel, index, name, erwartet, ZIEL }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ohne = (s) => nu(s).replace(/️/g, "");
    const liesTitel = (k) => nu((k.querySelector(".kf-item-t") || {}).innerText).replace(/^\u{1F4B6}\s*/u, "").trim();
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
    const k = s && [...s.querySelectorAll(".kf-liste .kf-item")][index];
    if (!k) return { ok: false, verschoben: true, grund: `la carte n° ${index} de « ${sigel} » n est plus la` };
    const zeilen = [...k.querySelectorAll(".kf-item-z span")].map((x) => nu(x.innerText));
    const ist = { titel: liesTitel(k), betrag: zeilen[0] || "", datum: zeilen[2] || "" };
    if (erwartet) {
      const anders = ["titel", "betrag", "datum"].filter((f) => erwartet[f] != null && nu(erwartet[f]) !== nu(ist[f]));
      if (anders.length) {
        return { ok: false, verschoben: true, ist,
          grund: `la carte n° ${index} n est plus celle qui a ete lue (${anders.join(", ")} different) : la Baustelle n a PAS ete posee` };
      }
    }
    const sel = k.querySelector(".st-actions select");
    if (!sel && k.querySelector(".st-actions .jw-knopf")) {
      document.querySelectorAll(`[data-be-ziel="${ZIEL}"]`).forEach((x) => x.removeAttribute("data-be-ziel"));
      k.querySelector(".st-actions").setAttribute("data-be-ziel", ZIEL);
      return { ok: true, hauswahl: true, ist };
    }
    if (!sel) return { ok: false, ist, grund: `la carte n° ${index} n est pas en mode manuel (aucun selecteur de Baustelle)` };
    const opt = [...sel.options].find((x) => nu(x.value) === nu(name)) || [...sel.options].find((x) => nu(x.value).includes(nu(name)));
    if (!opt) {
      return { ok: false, ist, grund: `la Baustelle « ${name} » n est pas proposee par le selecteur`,
        angeboten: [...sel.options].map((x) => nu(x.value)).slice(0, 12) };
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, gewaehlt: nu(opt.value), ist };
  }, { sigel, index, name, erwartet, ZIEL: MANUELL_ZIEL });

/** Les noms que le selecteur du mode manuel propose, LUS SANS RIEN DECIDER.
 *  Ouvrir le mode manuel puis l annuler n ecrit rien : `setManuell` est un
 *  etat local du composant (StatistikBereich.jsx l.591, l.648), aucune porte
 *  n est appelee tant que « Zuordnen » n a pas ete clique. C est la seule
 *  facon de PROUVER, avant de defaire quoi que ce soit, que chaque cible
 *  photographiee pourra etre reposee. */
async function baustellenAngebot(page, sigel, teil) {
  const auf = await karteGeste(page, sigel, teil, KARTE_GESTE.manuell, { manuellModus: false });
  if (!auf.ok) return { ok: false, grund: auf.grund };
  await warten(500);
  const namen = await manuellNamen(page, await page.evaluate(({ sigel, teil, ZIEL }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ohne = (s) => nu(s).replace(/️/g, "");
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
    const k = s && [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
    const sel = k && k.querySelector(".st-actions select");
    if (!sel && k && k.querySelector(".st-actions .jw-knopf")) {
      document.querySelectorAll(`[data-be-ziel="${ZIEL}"]`).forEach((x) => x.removeAttribute("data-be-ziel"));
      k.querySelector(".st-actions").setAttribute("data-be-ziel", ZIEL);
      return "HAUSWAHL";
    }
    return sel ? [...sel.options].map((x) => nu(x.value)) : null;
  }, { sigel, teil, ZIEL: MANUELL_ZIEL }).catch(() => null));
  // « Abbrechen » : en mode manuel, c est le seul `button.btn.ghost` de la
  // rangee (l en-tete du fichier le dit).
  await karteGeste(page, sigel, teil, KARTE_GESTE.zuruecksetzen, { manuellModus: true }).catch(() => null);
  await warten(400);
  if (!namen) return { ok: false, grund: `le selecteur de Baustelle ne s est pas ouvert sur la carte « ${teil} »` };
  return { ok: true, namen };
}

/** La meme lecture, mais sur la carte n° `index` — la seule facon d ouvrir le
 *  mode manuel d une carte dont le titre est porte par plusieurs lignes du
 *  monde (« Kfz-Versicherung Q4 »). Elle n ecrit toujours rien : ouvrir puis
 *  « Abbrechen » ne touche que `setManuell`, un etat local
 *  (StatistikBereich.jsx l.591, l.648). */
async function baustellenAngebotAn(page, sigel, index, erwartet = null) {
  const auf = await karteGesteAn(page, sigel, index, KARTE_GESTE.manuell, { manuellModus: false, erwartet });
  if (!auf.ok) return { ok: false, grund: auf.grund };
  await warten(500);
  const namen = await manuellNamen(page, await page.evaluate(({ sigel, index, ZIEL }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const ohne = (s) => nu(s).replace(/️/g, "");
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => ohne((x.querySelector(".sec-n") || {}).innerText) === ohne(sigel));
    const k = s && [...s.querySelectorAll(".kf-liste .kf-item")][index];
    const sel = k && k.querySelector(".st-actions select");
    if (!sel && k && k.querySelector(".st-actions .jw-knopf")) {
      document.querySelectorAll(`[data-be-ziel="${ZIEL}"]`).forEach((x) => x.removeAttribute("data-be-ziel"));
      k.querySelector(".st-actions").setAttribute("data-be-ziel", ZIEL);
      return "HAUSWAHL";
    }
    return sel ? [...sel.options].map((x) => nu(x.value)) : null;
  }, { sigel, index, ZIEL: MANUELL_ZIEL }).catch(() => null));
  // « Abbrechen » : en mode manuel, c est le seul `button.btn.ghost` de la rangee.
  await karteGesteAn(page, sigel, index, KARTE_GESTE.zuruecksetzen, { manuellModus: true }).catch(() => null);
  await warten(400);
  if (!namen) return { ok: false, grund: `le selecteur de Baustelle ne s est pas ouvert sur la carte n° ${index} de « ${sigel} »` };
  return { ok: true, namen };
}

// ------------------------------------------------------------
//  UN RENDU DE REACT N EST PAS UN REFUS — ON RELIT, ET ON REESSAIE UNE FOIS
// ------------------------------------------------------------
//  23.09.2026 · `verschoben:true` ETAIT FATAL. `karteGesteAn` et
//  `manuellBaustelleAn` rendent `verschoben:true` quand la carte n° `index`
//  n est plus celle qui a ete lue — et dans ce cas ils n ont RIEN joue (le
//  `return` precede le `b.click()` / le `setter.call`). C est une course de
//  RENDU, pas un refus de la porte : huit profils ecrivent en meme temps sur
//  le monde VT2609 et la file se reordonne toute seule pendant les deux
//  aller-retours que la remise en etat fait avant chaque clic. Sans reessai,
//  la decision partait dans `wieder.offen` et le monde restait ampute pour
//  une seconde de React. On relit donc la file, on reprend la carte de la
//  MEME signature, et on rejoue UNE seule fois — une seule, pour qu une carte
//  vraiment partie reste rouge et ne tourne pas en boucle.
//
//  `waehle` dit LAQUELLE des cartes de la signature reprendre : hors mode
//  manuel celle qui n a pas de `select` ouvert, en mode manuel celle qui en a
//  un. Reprendre `karten[0]` a l aveugle enverrait la suite d une sequence
//  manuelle sur une carte jumelle restee fermee, et `karteGesteAn` la
//  refuserait pour un faux motif (« n est pas en mode manuel »).
const OHNE_MANUELL = (ks) => ks.find((k) => !k.manuellOffen) || null;
const IM_MANUELL = (ks) => ks.find((k) => k.manuellOffen) || null;
/** Dans la section ✅ : une carte « bestätigt » (pastille verte), la seule que
 *  la remise en etat de `alle-annehmen` ait le droit de rouvrir. */
const NUR_BESTAETIGT = (ks) => ks.find((k) => !k.manuellOffen && statusVonChip(k.chipKlassen) === "bestaetigt") || null;
/** Joue `spiel(index)` sur une carte de signature `sig` dans `sigel`, et le
 *  rejoue une fois si la carte a bouge entre la lecture et le clic. */
async function mitNachlesen(page, sigel, sig, waehle, spiel) {
  const nimm = async () => waehle((await kartenMitSignatur(page, sigel, sig)) || []);
  const k1 = await nimm();
  if (!k1) return { ok: false, karte: null, grund: `aucune carte de cette signature ne se presente dans « ${sigel} » dans l etat attendu` };
  const r1 = await spiel(k1.i);
  if (r1 && r1.ok) return { ...r1, karte: k1 };
  // Seul `verschoben` se rejoue : un bouton absent, ferme ou hors mode est un
  // fait de l ecran, pas une course, et le relire ne le changerait pas.
  if (!r1 || !r1.verschoben) return { ...(r1 || { ok: false, grund: "le geste n a rendu aucune reponse" }), karte: k1 };
  await warten(1200);
  const k2 = await nimm();
  if (!k2) {
    return { ok: false, karte: null, nachgelesen: true,
      grund: `la carte a bouge pendant le geste (${r1.grund}) et, apres relecture, aucune carte de cette signature ne se presente plus dans « ${sigel} » dans l etat attendu` };
  }
  const r2 = await spiel(k2.i);
  if (r2 && r2.ok) return { ...r2, karte: k2, nachgelesen: true };
  return { ...(r2 || { ok: false, grund: "le geste n a rendu aucune reponse" }), karte: k2, nachgelesen: true,
    grund: `${(r2 && r2.grund) || "le geste n a rendu aucune reponse"} (deja relu et rejoue une fois apres « ${r1.grund} »)` };
}

// ------------------------------------------------------------
//  CE QUE LA PORTE A DIT, LU SANS UN SEUL MOT DE LANGUE
// ------------------------------------------------------------
//  23.09.2026 · `/übersprungen/i` ETAIT AVEUGLE POUR CINQ COMPTES SUR SIX.
//  Le toast de « Alle Zuordnungen zurücksetzen » s ecrit ainsi — ancre
//  greppable : `grep -n "Zuordnungen zurückgesetzt" src/modules/statistik/components/StatistikBereich.jsx` :
//      tt("Zuordnungen zurückgesetzt") + ` (${(r.zurueck||[]).length})`
//        + [` · ⚠ ${gesperrt} ${tt("im abgeschlossenen Monat übersprungen")}`]
//        + [` · ⚠ ${tt("Server noch nicht zurückgesetzt — bitte melden")}`]
//  SEULS LES MOTS PASSENT PAR `tt`, et celui-la est traduit en six langues
//  (`grep -n "im abgeschlossenen Monat übersprungen" src/i18n.auto.js` :
//  « ignorées — mois clôturé », « skipped — month closed », « kapatılmış ayda
//  atlandı », « pominięto — miesiąc zamknięty », « omise — luna închisă ») :
//  chercher le mot ALLEMAND, c est ne rien voir sur cinq comptes.
//  LES DEUX NOMBRES, eux, sont ecrits en dur, comme la parenthese et le
//  « · ⚠ ». On lit donc la MAISON, pas la langue :
//   · `(N)` = le nombre de decisions REELLEMENT defaites ;
//   · `⚠ <nombre>` = le nombre de positions sautees par le verrou du mois.
//     Le second avertissement (serveur) porte un « ⚠ » suivi d un MOT, jamais
//     d un chiffre : les deux ne se confondent pas.
//  `gesperrt: 0` est une MESURE (« la porte n a saute aucune position »),
//  `gesperrt: null` un aveu (« la porte n a rien chiffre »).
/** Les deux nombres du toast de la porte, ou `null` quand elle n a pas parle. */
function porteGesagt(toasts) {
  let zurueck = null; let gesperrt = null; let satz = null;
  for (const t of (toasts || [])) {
    const txt = String((t && t.text) || "");
    const mZ = txt.match(/\((\d+)\)/);
    const mG = txt.match(/⚠\s*(\d+)/);
    if (!mZ && !mG) continue;
    if (mZ) zurueck = Number(mZ[1]);
    gesperrt = mG ? Number(mG[1]) : (mZ ? 0 : gesperrt);
    satz = txt;
  }
  return { zurueck, gesperrt, satz };
}

/** La cible `name` est-elle proposee ? MEME regle que `manuellBaustelle` :
 *  egalite, sinon inclusion. */
const angebotKennt = (namen, name) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const n = nu(name);
  if (!n) return false;
  return (namen || []).some((x) => nu(x) === n) || (namen || []).some((x) => nu(x).includes(n));
};

/** Coche (ou decoche) la case de selection d une carte ouverte. La case
 *  n est offerte qu a qui a le droit d ecrire (StatistikBereich.jsx l.607). */
const karteWaehlen = (page, teil, an = true) => page.evaluate(({ teil, an }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📥");
  if (!s) return { ok: false, grund: "section 📥 (KOSTEN-ZUORDNUNG — VORSCHLÄGE) absente de l ecran" };
  const k = [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
  if (!k) return { ok: false, grund: `aucune carte ouverte « ${teil} »` };
  const c = k.querySelector(".st-wahl input[type=checkbox]");
  if (!c) return { ok: false, grund: `la carte « ${teil} » n offre pas de case a cocher (droit « kosten » refuse ?)` };
  if (!!c.checked !== !!an) { c.scrollIntoView({ block: "center", behavior: "instant" }); c.click(); }
  return { ok: true, gewaehlt: !!c.checked };
}, { teil, an });

/** La barre des gestes de masse (`.st-massen`), dans la section 📥. Elle
 *  n est rendue que si au moins un Vorschlag est ouvert ET que le domaine
 *  « kosten » est accorde (StatistikBereich.jsx l.532). Les boutons sont
 *  ranges PAR CLASSE et par position : `ok[0]` = « Alle Vorschläge annehmen »,
 *  `ok[1]` = « Auswahl übernehmen » ; `warn[0]` = « Alle ablehnen »,
 *  `warn[1]` = « Auswahl ablehnen ». L ordre du JSX, jamais un libelle. */
const massenLeiste = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📥");
  if (!s) return null;
  const leiste = s.querySelector(".st-massen");
  if (!leiste) return { da: false };
  const lis = (sel) => [...leiste.querySelectorAll(sel)].map((b) => ({ text: nu(b.innerText), aus: !!b.disabled }));
  return { da: true, ok: lis("button.btn.ok"), warn: lis("button.btn.warn"), ghost: lis("button.btn.ghost"),
    hinweis: nu((leiste.querySelector(".fns") || {}).innerText) || null };
});

/** Clique le n° `nth` bouton de classe `art` de la barre de masse.
 *  LE BOUTON DIT COMBIEN DE POSITIONS IL EMPORTE, ET ON LE LIT AVANT DE
 *  CLIQUER (REGLE 3, 23.09.2026). Chacun des quatre libelles finit par le
 *  nombre qu il va traiter — `({offen.length})` pour les deux gestes globaux,
 *  `({gewaehlt.length})` pour les deux gestes de selection (ancre :
 *  `grep -n "Auswahl ablehnen → pauschal" src/modules/statistik/components/StatistikBereich.jsx`).
 *  Ce nombre vient d un etat LOCAL du composant : une carte cochee par un
 *  passage precedent sans rechargement, ou une file qui a bouge depuis la
 *  photo, et le geste emporte des positions que la recette n a ni
 *  photographiees ni prevu de reposer. `erwarteteZahl` est donc relu DANS LE
 *  MEME evaluate que le clic ; s il ne concorde pas, rien n est clique. */
const massenKlick = (page, art, nth, erwarteteZahl = null) => page.evaluate(({ art, nth, erwarteteZahl }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📥");
  const leiste = s && s.querySelector(".st-massen");
  if (!leiste) return { ok: false, grund: "la barre des gestes de masse n est pas rendue : aucun Vorschlag ouvert, ou domaine « kosten » refuse" };
  const b = [...leiste.querySelectorAll(`button.btn.${art}`)][nth];
  if (!b) return { ok: false, grund: `le bouton de masse « ${art} » n° ${nth} est absent de la barre` };
  if (b.disabled) return { ok: false, grund: `le bouton de masse « ${art} » n° ${nth} est ferme (un geste de masse est deja en cours)` };
  const label = nu(b.innerText);
  // Le nombre entre parentheses, en fin de libelle : un chiffre ne se traduit pas.
  const m = /\((\d+)\)\s*$/.exec(label);
  const gezaehlt = m ? Number(m[1]) : null;
  if (erwarteteZahl != null) {
    if (gezaehlt == null) {
      return { ok: false, verschoben: true, label,
        grund: `le bouton de masse « ${art} » n° ${nth} n annonce aucun nombre entre parentheses (« ${label} ») :`
          + ` impossible de constater avant le clic qu il n emporte que les ${erwarteteZahl} position(s) prevue(s)` };
    }
    if (gezaehlt !== erwarteteZahl) {
      return { ok: false, verschoben: true, label, gezaehlt,
        grund: `le bouton de masse « ${art} » n° ${nth} annonce ${gezaehlt} position(s) et la recette n en a prevu`
          + ` que ${erwarteteZahl} (« ${label} ») : le lot n a pas photographie les autres et ne saurait pas les`
          + " reposer. Aucun clic n a ete pose" };
    }
  }
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label, gezaehlt };
}, { art, nth, erwarteteZahl });

/** Le bouton « ↩ Alle Zuordnungen zurücksetzen » : unique `button.btn.ghost`
 *  pose directement dans le corps de la section ✅ (l.575-578). */
const alleZuruecksetzenKlick = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "✅");
  if (!s) return { ok: false, grund: "section ✅ (BEREITS ZUGEORDNET) absente de l ecran" };
  const b = s.querySelector(".sec-b > button.btn.ghost");
  if (!b) return { ok: false, grund: "le bouton « ↩ Alle Zuordnungen zurücksetzen » est absent : aucune decision prise, ou domaine « kosten » refuse" };
  if (b.disabled) return { ok: false, grund: "le bouton « ↩ Alle Zuordnungen zurücksetzen » est ferme (geste en cours)" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
});

// ------------------------------------------------------------
//  FABRIQUER UNE POSITION DE COUT (vue « Kostenmodell »)
// ------------------------------------------------------------
/** Remplit ➕ EIGENE KOSTEN ERFASSEN et enregistre. Les champs sont vises par
 *  leur POSITION et leur TYPE dans `.st-form` : un `<label>` se traduit, pas
 *  un ordre (StatistikBereich.jsx l.1320-1454). Avec une categorie autre que
 *  « frei », le champ « Freie Kategorie » disparait : on pose donc la
 *  categorie D ABORD, on laisse React repeindre, puis le reste. */
// 09.10.2026, audit lot 1 : les cinq listes de `.st-form` sont des
// JosanWahl (StatistikBereich.jsx l.1360 a l.1480). Leurs valeurs ne sont
// plus dans le DOM : la Kategorie se pose par son rang dans
// EIGEN_KATEGORIEN (statistik/logic.js l.1520), la Baustelle par son nom
// (l option l ecrit tel quel), la Verteilung par le rang de sa Wirkung dans
// KOSTEN_WIRKUNG (Kostenart « Fester Betrag », les sept sont offertes) et se
// relit par son pictogramme.
const EIGEN_KATEGORIEN = ["steuern", "psa_kleidung", "verpflegung", "ausbildung", "leasing", "material", "fremdleistung", "verwaltung", "frei"];
const REGEL_VON_WIRKUNG = { pauschal_tage: "pro_kopf_tag", pauschal_umsatz: "umsatzanteil", pauschal_schichten: "schichtenanteil", pauschal_gleich: "gleichverteilung", direkt: "direkt", aufteilen: "aufteilen", nicht_umlegen: "nicht_umlegen" };
const ST_FORM_LISTE = (i) => ({ innerhalb: ".st-form", index: i });
const formularKategorie = async (page, kategorie) => {
  const jw = await page.evaluate(() => { const f = document.querySelector(".st-form"); return !!(f && !f.querySelector("select") && f.querySelector(".jw-knopf")); });
  if (!jw) return formularKategorieNativ(page, kategorie);
  const i = EIGEN_KATEGORIEN.indexOf(kategorie);
  if (i < 0) return { ok: false, grund: `la categorie « ${kategorie} » n est pas dans EIGEN_KATEGORIEN` };
  const r = await waehlen(page, null, ST_FORM_LISTE(0), i, { marke: "st-form-kategorie" });
  return r.ok ? { ok: true, art: "hauswahl", text: r.text } : { ok: false, grund: `la categorie « ${kategorie} » ne se pose pas : ${r.grund}` };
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

const formularFuellen = async (page, d) => {
  const r = await formularFuellenRoh(page, d);
  if (!r.hauswahl) return r;
  // Les listes, chacune dans son propre geste et avec une respiration : la
  // Baustelle (rang 2) par son nom exact, la Verteilung (rang 3) par sa
  // Wirkung, relue au pictogramme.
  if (d.baustelle != null) {
    const w = await waehlen(page, null, ST_FORM_LISTE(2), String(d.baustelle), { genau: true, marke: "st-form-baustelle" });
    r.getan.baustelle = !!w.ok;
    await warten(300);
  }
  if (d.verteilung != null) {
    const key = Object.keys(REGEL_VON_WIRKUNG).find((k) => REGEL_VON_WIRKUNG[k] === String(d.verteilung));
    const w = key ? await waehlen(page, null, ST_FORM_LISTE(3), KOSTEN_WIRKUNG.indexOf(key), { marke: "st-form-verteilung" }) : { ok: false };
    r.getan.verteilung = !!(w.ok && wirkungVonText(w.text) === key);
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
  // Les textes : [0] Bezeichnung, [1] Betrag (un `inputMode=decimal` sans
  // `type`, donc un input texte pour le DOM). La date a son propre type.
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
    felder: { texte: texte.length, datum: !!datum, listen: hauswahl ? f.querySelectorAll(".jw-knopf").length : listen.length } };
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

/** Trouve la position `bezeichnung` dans 📋 EIGENE KOSTEN, ou la fabrique.
 *  Idempotente (REZEPTE §7.17) : un rejeu ne repose pas ce qui est deja la. */
async function positionSichern(page, o, g, bezeichnung) {
  const auf = await zumSchirm(page, o, SCHIRM.kosten);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const da = await karteVon(page, SEK.eigene, bezeichnung);
  if (!da.sektion) return { ok: false, grund: "la section 📋 EIGENE KOSTEN n est pas rendue sur l ecran Kostenmodell" };
  if (da.karte) return { ok: true, schon: true, karte: da.karte };

  const kat = await formularKategorie(page, "verwaltung");
  if (!kat.ok) return { ok: false, grund: kat.grund };
  await warten(500);
  const gefuellt = await formularFuellen(page, {
    bezeichnung, betrag: String(POS_BETRAG), datum: tagVon(g),
    baustelle: BS_VORSCHLAG, verteilung: "direkt",
  });
  if (!gefuellt.ok) {
    return { ok: false, grund: `le formulaire des Eigene Kosten ne prend pas ses champs (${gefuellt.fehlt.join(", ")})`, lu: gefuellt };
  }
  const klick = await formularSpeichern(page);
  if (!klick.ok) return { ok: false, art: "BLOCKED", grund: klick.grund };
  const kam = await warteBis(() => karteVon(page, SEK.eigene, bezeichnung), (x) => !!x.karte, { sekunden: 45 });
  if (!kam.ok) {
    const toasts = await toastsHolen(page).catch(() => []);
    return { ok: false, grund: `la position « ${bezeichnung} » n est pas relue dans 📋 EIGENE KOSTEN 45 s apres « Speichern »`, toasts };
  }
  return { ok: true, schon: false, karte: kam.letzte.karte, gewartet_s: kam.gewartet_s };
}

/** Retire une position fabriquee (elle part a la corbeille, avec motif). */
async function positionEntfernen(page, o, bezeichnung) {
  const auf = await zumSchirm(page, o, SCHIRM.kosten);
  if (!auf.ok) return { ok: false, grund: auf.grund };
  const da = await karteVon(page, SEK.eigene, bezeichnung);
  if (!da.sektion) return { ok: false, grund: "la section 📋 EIGENE KOSTEN n est pas rendue" };
  if (!da.karte) return { ok: true, schon_weg: true };
  const klick = await page.evaluate((teil) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const s = [...document.querySelectorAll("section.sec")]
      .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📋");
    const k = s && [...s.querySelectorAll(".kf-liste .kf-item")].find((x) => nu((x.querySelector(".kf-item-t") || {}).innerText).includes(teil));
    const b = k && k.querySelector(".st-actions button.btn.ghost");
    if (!b) return { ok: false, grund: `le bouton « Löschen » est absent de la carte « ${teil} »` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, bezeichnung);
  if (!klick.ok) return klick;
  const boite = await frageAbwarten(page);
  if (!boite.ok) return { ok: false, grund: "la boite de suppression ne s est pas ouverte" };
  const ja = await frageBestaetigen(page, GRUND("Aufräumen der Prüfposition", "Vorbereitung"));
  if (!ja.ok) { await frageAbbrechen(page); return { ok: false, grund: ja.grund }; }
  const weg = await warteBis(() => karteVon(page, SEK.eigene, bezeichnung), (x) => !x.karte, { sekunden: 45 });
  return { ok: weg.ok, grund: weg.ok ? undefined : `la position « ${bezeichnung} » est encore dans 📋 EIGENE KOSTEN 45 s apres « Löschen »` };
}

// ------------------------------------------------------------
//  LE TABLEAU DES RECHNUNGEN (RechnungZeitraumVorschlag)
// ------------------------------------------------------------
/** Deplie le panneau 🗓 (il est REPLIE pour l homme : `offen` vaut false au
 *  montage, l.676). Le bouton de l en-tete est le seul `button` du `.sec-h`. */
const rechnungPanelOeffnen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🗓");
  if (!s) return { ok: false, grund: "la section 🗓 RECHNUNGEN — LEISTUNGSZEITRAUM n est pas rendue : aucune Rechnung au registre, ou setFin absent" };
  if (s.querySelector(".sec-b")) return { ok: true, schon: true };
  const b = s.querySelector(".sec-h button");
  if (!b) return { ok: false, grund: "aucun bouton « anzeigen ▾ » dans l en-tete de la section 🗓" };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
});

/** Les lignes du tableau. Les deux champs de date sont des `input[type=date]`
 *  couverts par `DatumFeld` : leur `value` est l ISO, sans equivoque de
 *  format. La pastille de statut est un `.wchip` dont la CLASSE tranche :
 *  green = « ✓ übernommen », amber = « geändert », slate = « Vorschlag
 *  (auto) ». Les deux boutons se distinguent par leur classe : `.btn.ok.sm`
 *  confirme, `.btn.ghost.sm` defait. */
const rechnungZeilen = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🗓");
  if (!s) return null;
  if (!s.querySelector(".sec-b")) return { offen: false, zeilen: [] };
  const trs = [...s.querySelectorAll("table.tbl tbody tr")];
  return {
    offen: true,
    kopfChips: [...s.querySelectorAll(".sec-h .wchip")].map((c) => nu(c.innerText)),
    zeilen: trs.map((tr, i) => {
      const td = [...tr.querySelectorAll("td")];
      const daten = [...tr.querySelectorAll("input[type=date]")];
      const chip = tr.querySelector(".wchip");
      return {
        i,
        nr: nu(td[0] && td[0].innerText),
        kunde: nu(td[1] && td[1].innerText),
        anr: nu(td[2] && td[2].innerText),
        betrag: nu(td[3] && td[3].innerText),
        von: daten[0] ? daten[0].value : null,
        bis: daten[1] ? daten[1].value : null,
        datenAus: daten.map((d) => !!d.disabled),
        status: nu(chip && chip.innerText),
        statusKlassen: chip ? String(chip.className) : "",
        knoepfe: [...tr.querySelectorAll("td button")].map((b) => ({ text: nu(b.innerText), klassen: String(b.className) })),
        hinweis: nu((tr.querySelector(".fns") || {}).innerText) || null,
      };
    }),
  };
});

/** UNE LIGNE DE FACTURE SE VISE PAR SON NUMERO, JAMAIS PAR SA PLACE
 *  (REGLE 3, 23.09.2026). Les deux gestes ci-dessous ECRIVENT sur une
 *  Rechnung REELLE de la campagne, et ils visaient la ligne par son INDEX,
 *  lu dans un aller-retour precedent. Or le tableau se retrie (le statut de
 *  la ligne change des la premiere frappe) et huit profils ecrivent en meme
 *  temps : entre la lecture de l index et le clic, la place n° `i` peut
 *  porter une AUTRE facture — possiblement l une de celles que la recette
 *  avait justement ecartees parce qu un humain y avait saisi sa periode. Le
 *  nettoyage, lui, vise le `nr` d origine : la facture abimee ne serait ni
 *  reparee ni nommee. La ligne est donc retrouvee PAR SON `nr` DANS LE MEME
 *  evaluate que l ecriture, comme `karteGesteAn` le fait avec `erwartet`.
 *
 *  Pose une date (0 = von, 1 = bis) sur la facture `nr`.
 *  ATTENTION, ET C EST UN CONSTAT, PAS UN CONTOURNEMENT : ce geste ecrit
 *  DEJA dans `state:finanzen` (`setZ` appelle `setFin`) sans passer par la
 *  porte. Voir la note de defaut en fin de fichier. */
const rechnungDatum = (page, nr, welche, iso) => page.evaluate(({ nr, welche, iso }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🗓");
  const trs = s ? [...s.querySelectorAll("table.tbl tbody tr")] : [];
  const nrVon = (tr) => nu((tr.querySelectorAll("td")[0] || {}).innerText);
  const treffer = trs.filter((tr) => nrVon(tr) === nr);
  if (!treffer.length) {
    return { ok: false, verschoben: true, gesehen: trs.map(nrVon).slice(0, 12),
      grund: `la Rechnung ${nr} n est plus dans le tableau 🗓 : aucune date n a ete posee` };
  }
  if (treffer.length > 1) {
    return { ok: false, verschoben: true,
      grund: `${treffer.length} lignes du tableau 🗓 portent le numero ${nr} : la recette ne sait pas sur laquelle elle ecrirait` };
  }
  const tr = treffer[0];
  const el = [...tr.querySelectorAll("input[type=date]")][welche];
  if (!el) return { ok: false, grund: `le champ de date n° ${welche} est absent de la ligne ${nr}` };
  if (el.disabled) return { ok: false, grund: "le champ de date est ferme : domaine « kosten » refuse a ce profil" };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  el.scrollIntoView({ block: "center", behavior: "instant" });
  el.focus();
  setter.call(el, iso);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gelesen: el.value, platz: trs.indexOf(tr) };
}, { nr, welche, iso });

/** Clique le bouton `art` (« ok » = confirmer, « ghost » = defaire) de la
 *  facture `nr` — retrouvee par son numero dans le meme evaluate. */
const rechnungKnopf = (page, nr, art) => page.evaluate(({ nr, art }) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "🗓");
  const trs = s ? [...s.querySelectorAll("table.tbl tbody tr")] : [];
  const nrVon = (tr) => nu((tr.querySelectorAll("td")[0] || {}).innerText);
  const treffer = trs.filter((tr) => nrVon(tr) === nr);
  if (!treffer.length) {
    return { ok: false, verschoben: true, gesehen: trs.map(nrVon).slice(0, 12),
      grund: `la Rechnung ${nr} n est plus dans le tableau 🗓 : aucun bouton n a ete clique` };
  }
  if (treffer.length > 1) {
    return { ok: false, verschoben: true,
      grund: `${treffer.length} lignes du tableau 🗓 portent le numero ${nr} : la recette ne sait pas laquelle elle cliquerait` };
  }
  const tr = treffer[0];
  const b = tr.querySelector(`button.btn.${art}.sm`);
  if (!b) {
    return { ok: false, grund: `le bouton « ${art} » est absent de la ligne ${nr}`,
      vorhanden: [...tr.querySelectorAll("button")].map((x) => ({ text: nu(x.innerText), klassen: String(x.className) })),
      hinweis: nu((tr.querySelector(".fns") || {}).innerText) || null };
  }
  if (b.disabled) return { ok: false, grund: `le bouton « ${art} » de la ligne ${nr} est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText), platz: trs.indexOf(tr) };
}, { nr, art });

/** La ligne `nr`, relue. */
async function rechnungZeile(page, nr) {
  const t = await rechnungZeilen(page);
  if (!t || !t.offen) return { tabelle: t, zeile: null };
  return { tabelle: t, zeile: t.zeilen.find((z) => z.nr === nr) || null };
}

/** UN REFUS DE LA PORTE SE LIT DANS LE TYPE DU TOAST, PAS DANS SA LANGUE.
 *  23.09.2026 — CE VERDICT TENAIT SUR UN MOT ALLEMAND, ET SON COMMENTAIRE ETAIT
 *  FAUX SUR LE MECANISME. Il disait « un message d exception brut, non traduit
 *  par `tt` » ; or `toastText` fait passer TOUT toast par `tt()`, y compris un
 *  `Error.message` (ancre : `grep -n "export const toastText" src/legacy/App.jsx`).
 *  Le detecteur `/abgeschlossen/i` ne survivait que par accident : le message
 *  de `monatsWache` est COMPOSE (« Monat 2026-09 ist abgeschlossen — … », ancre :
 *  `grep -n "ist abgeschlossen" src/modules/statistik/repository.js`) et aucune
 *  clef du catalogue ne l attrape AUJOURD HUI. Le jour ou le banc i18n l ajoute,
 *  quatre verdicts de ce lot basculent en silence.
 *
 *  CE QU ON LIT A LA PLACE, ET QUI NE SE TRADUIT PAS : le TYPE du toast. Toutes
 *  les portes de ce module renvoient leur refus par
 *  `catch (e) { toast(String(e.message || e), "err") }` (ancre :
 *  `grep -n "toast(String(e.message" src/modules/statistik/components/StatistikBereich.jsx`),
 *  et le gabarit pose ce type dans un attribut : `data-typ={t.type}` (ancre :
 *  `grep -n "data-testid=\"toast\"" src/legacy/App.jsx`). Le guetteur le
 *  recopie dans `typ` (`_rz-el-gemeinsam.mjs`). Un `typ === "err"` est donc un
 *  REFUS NOMME par la maison, dans les six langues.
 *
 *  ET ON N INVENTE PAS LA CAUSE. Ce helper dit « la porte a refuse », jamais
 *  « le mois est clos » : le motif CITE le refus mot pour mot et laisse le
 *  pupitre lire la raison. Un refus nomme est BLOCKED, jamais FAIL
 *  (REZEPTE §7.4). */
const porteRefuse = (toasts) => (toasts || []).filter((t) => String((t && t.typ) || "") === "err");
/** Le texte des refus, pour le motif. */
const refusText = (toasts) => porteRefuse(toasts).map((t) => t.text).join(" | ");

/** RETIRE DU MONDE L ENTREE QUE CE LOT A POSEE sur la facture `nr`.
 *  La frappe d une date ecrit `state:finanzen` sans porte (`setZ` appelle
 *  `setFin`, ancre : `grep -n "const setZ"` dans StatistikBereich.jsx) et `buildGeld` (lib/geld.js l.216) ne
 *  regarde que `von`/`bis` : l Erlös a deja change de chantiers. Seul
 *  « ↩ zurücksetzen » SUPPRIME la cle et rend a la facture son Vorschlag
 *  automatique — reposer des dates n y suffirait pas.
 *  Idempotent : une ligne deja revenue au Vorschlag (pastille « slate », aucun
 *  bouton ↩) est rendue telle quelle. Ce geste ne s applique qu a une facture
 *  qui etait VIERGE quand le lot l a prise : la recette ne defait jamais la
 *  periode d un humain. */
async function zeitraumEntfernen(page, o, nr) {
  const auf = await zumSchirm(page, o, SCHIRM.rentab);
  if (!auf.ok) return { ok: false, grund: `ecran Rentabilität hors d atteinte pour le nettoyage : ${auf.grund}` };
  const panel = await rechnungPanelOeffnen(page);
  if (!panel.ok) return { ok: false, grund: `panneau 🗓 hors d atteinte pour le nettoyage : ${panel.grund}` };
  await warten(800);
  const r = await rechnungZeile(page, nr);
  if (!r.zeile) return { ok: false, grund: `la ligne ${nr} est introuvable : la periode posee par la recette n a pas pu etre retiree` };
  const hatGhost = r.zeile.knoepfe.some((b) => /\bghost\b/.test(b.klassen));
  if (/slate/.test(r.zeile.statusKlassen) && !hatGhost) return { ok: true, schon_weg: true };
  const klick = await rechnungKnopf(page, nr, "ghost");
  if (!klick.ok) return { ok: false, grund: `le bouton ↩ de la ligne ${nr} est hors d atteinte : ${klick.grund}` };
  const boite = await frageAbwarten(page);
  if (!boite.ok) return { ok: false, grund: `la boite de « zurücksetzen » ne s est pas ouverte sur la ligne ${nr} pendant le nettoyage` };
  const ja = await frageBestaetigen(page, GRUND("Prüfzeitraum wieder entfernen", "Vorbereitung"));
  if (!ja.ok) { await frageAbbrechen(page); return { ok: false, grund: ja.grund }; }
  const weg = await warteBis(() => rechnungZeile(page, nr),
    (x) => !!x.zeile && /slate/.test(x.zeile.statusKlassen), { sekunden: 60, pas: 1000 });
  if (!weg.ok) {
    const ts = await toastsHolen(page).catch(() => []);
    return { ok: false,
      grund: `la ligne ${nr} porte toujours « ${weg.letzte && weg.letzte.zeile ? weg.letzte.zeile.status : "ligne absente"} »`
        + ` 60 s apres le nettoyage : la periode posee par la recette reste sur une facture du monde`
        + (ts.length ? ` ; l ecran dit : « ${ts.map((t) => t.text).join(" | ")} »` : "") };
  }
  return { ok: true };
}

// ------------------------------------------------------------
//  LA BARRE DE PERIODE ET LE TABLEAU DE RENTABILITE
// ------------------------------------------------------------
/** L etat du PeriodSwitch : les quatre boutons, celui qui porte `on`, le
 *  titre de la periode, et la valeur du tri. */
// 09.10.2026, audit lot 1 : « Sortierung » est une JosanWahl
// (StatistikBereich.jsx l.1080) ; ses options suivent SORT_FELDER
// (statistik/logic.js l.1309) et ecrivent un libelle traduit. Les libelles
// se lisent UNE fois dans la feuille (ils ne changent pas pendant le geste),
// puis la valeur se retrouve par le rang du libelle que montre le bouton.
const SORT_FELDER = ["gewinn", "erloes", "kosten", "marge", "name", "kunde"];   // K20.7 : « kunde » hinten
const SORT_WAHL = { innerhalb: ".st-sortl", index: 0 };
let sortLibelle = null;
async function sortLibelleLesen(page) {
  if (sortLibelle) return sortLibelle;
  const r = await wahlOptionenLesen(page, SORT_WAHL);
  if (r.ok && (r.optionen || []).length === SORT_FELDER.length) sortLibelle = r.optionen.map((x) => nuS(x.text));
  return sortLibelle;
}
const periodeLesen = async (page) => {
  const p = await periodeLesenRoh(page);
  if (!p || p.sortText == null) return p;
  const lib = await sortLibelleLesen(page);
  const i = lib ? lib.indexOf(nuS(p.sortText)) : -1;
  return { ...p, sortierung: i >= 0 ? SORT_FELDER[i] : null, sortOptionen: SORT_FELDER.slice() };
};
const periodeLesenRoh = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const p = document.querySelector(".st-period");
  if (!p) return null;
  const knoepfe = [...p.querySelectorAll(".seg button")].map((b, i) => ({ i, text: nu(b.innerText), on: b.classList.contains("on") }));
  const sort = document.querySelector(".st-sortl select");
  const sortJw = sort ? null : document.querySelector(".st-sortl .jw-knopf .jw-wert");
  let gemerkt = null;
  try { gemerkt = window.sessionStorage.getItem("statistik:periode"); } catch { gemerkt = "__unlesbar__"; }
  return {
    knoepfe,
    aktiv: (knoepfe.find((b) => b.on) || {}).text || null,
    aktivIndex: knoepfe.findIndex((b) => b.on),
    titel: nu((p.querySelector(".st-nav b.tnum") || {}).innerText),
    heuteKnopf: !!p.querySelector(".st-heute"),
    sortierung: sort ? sort.value : null,
    sortOptionen: sort ? [...sort.options].map((x) => x.value) : [],
    sortText: sortJw ? nu(sortJw.textContent) : null,
    gemerkt,
  };
});

/** Clique le n° `i` des quatre boutons Tag/Woche/Monat/Jahr. */
const periodeKlick = (page, i) => page.evaluate((i) => {
  const p = document.querySelector(".st-period");
  if (!p) return { ok: false, grund: "la barre de periode (.st-period) n est pas rendue sur cet ecran" };
  const b = [...p.querySelectorAll(".seg button")][i];
  if (!b) return { ok: false, grund: `le bouton de periode n° ${i} est absent (la barre en porte ${p.querySelectorAll(".seg button").length})` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: (b.innerText || "").trim() };
}, i);

/** Clique une des trois navigations : « zurueck » (‹), « vor » (›), « heute ». */
const periodeNavi = (page, was) => page.evaluate((was) => {
  const p = document.querySelector(".st-period");
  if (!p) return { ok: false, grund: "la barre de periode (.st-period) n est pas rendue" };
  const nav = p.querySelector(".st-nav");
  if (!nav) return { ok: false, grund: "la navigation de periode (.st-nav) est absente" };
  const alle = [...nav.querySelectorAll("button")];
  const heute = nav.querySelector(".st-heute");
  const b = was === "heute" ? heute : alle.filter((x) => x !== heute)[was === "zurueck" ? 0 : 1];
  if (!b) return { ok: false, grund: `le bouton de navigation « ${was} » est absent` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: (b.innerText || "").trim() };
}, was);

/** Pose le tri (`gewinn`, `erloes`, `kosten`, `marge`, `name`). */
const sortierungSetzen = async (page, wert) => {
  const jw = await page.evaluate(() => !document.querySelector(".st-sortl select") && !!document.querySelector(".st-sortl .jw-knopf"));
  if (!jw) return sortierungSetzenNativ(page, wert);
  const i = SORT_FELDER.indexOf(wert);
  if (i < 0) return { ok: false, grund: `le tri « ${wert} » n est pas dans SORT_FELDER (${SORT_FELDER.join(", ")})` };
  await sortLibelleLesen(page);
  const r = await waehlen(page, null, SORT_WAHL, i, { marke: "st-sortierung" });
  return r.ok ? { ok: true, art: "hauswahl" } : { ok: false, grund: `le tri « ${wert} » ne se pose pas : ${r.grund}` };
};
const sortierungSetzenNativ = (page, wert) => page.evaluate((wert) => {
  const sel = document.querySelector(".st-sortl select");
  if (!sel) return { ok: false, grund: "le selecteur « Sortierung » n est pas rendu" };
  if (![...sel.options].some((x) => x.value === wert)) {
    return { ok: false, grund: `le tri « ${wert} » n est pas propose (${[...sel.options].map((x) => x.value).join(", ")})` };
  }
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(sel, wert);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, wert);

/** Le tableau 📈 : une ligne par Baustelle, colonnes lues par `data-lbl`
 *  quand il existe (la feuille replie chaque ligne en carte sous 620 px et
 *  garde l etiquette), sinon par position. */
const rentabTabelle = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.tbl.st-rent");
  if (!t) return null;
  const zeilen = [...t.querySelectorAll("tbody tr")].map((tr) => {
    const td = [...tr.querySelectorAll("td")];
    return {
      baustelle: nu(td[0] && td[0].innerText),
      kunde: nu(td[1] && td[1].innerText),
      erloes: nu(td[2] && td[2].innerText),
      lohn: nu(td[3] && td[3].innerText),
      kosten: nu(td[8] && td[8].innerText),
      gewinn: nu(td[9] && td[9].innerText),
      marge: nu(td[10] && td[10].innerText),
      negativ: tr.classList.contains("st-neg"),
    };
  });
  const foot = [...t.querySelectorAll("tfoot td")].map((x) => nu(x.innerText));
  return { zeilen, summe: foot };
});

/** Les cinq boutons d export de l en-tete 📈, dans l ordre du JSX
 *  (l.1046-1055) : PDF, Excel, CSV, DATEV Buchungen, DATEV Lohn. */
const exportKnoepfe = (page) => page.evaluate(() => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📈");
  if (!s) return null;
  const akt = s.querySelector(".sec-h .sec-act");
  if (!akt) return [];
  return [...akt.querySelectorAll("button.btn")].map((b, i) => ({ i, text: nu(b.innerText), titel: b.title || "", aus: !!b.disabled }));
});

// ------------------------------------------------------------
//  LES TROIS PHRASES D UN EXPORT, DANS LES SIX LANGUES
// ------------------------------------------------------------
//  23.09.2026 · UN VERDICT SE DECIDAIT SUR UN MOT ALLEMAND, ET C ETAIT LE PLUS
//  couteux du lot : `/fehlgeschlagen/i` et `/Keine .* im Zeitraum/i`. Les trois
//  phrases passent par `tt()` (ancre :
//  `grep -n "Export fehlgeschlagen" src/modules/statistik/components/StatistikBereich.jsx`)
//  et le catalogue les porte dans les cinq autres langues (ancre :
//  `grep -n "Export fehlgeschlagen" src/i18n.auto.js`). Sous un profil qui n est
//  pas en allemand, un export CASSE rendait donc `fehler = false`, `stumm =
//  false` — et l ancre rendait PASS sur cinq exports morts.
//
//  ET LE TYPE DU TOAST NE TRANCHE PAS ICI, contrairement aux portes. Les cinq
//  exports appellent `ctx.toast(msg)` SANS second argument, et le defaut est
//  « ok » (ancre : `grep -n "const toast=useCallback" src/legacy/App.jsx`) :
//  succes, echec et periode vide portent le MEME `data-typ`. Il ne reste donc
//  que la voie que la REGLE 3 autorise en second : accepter les six
//  traductions en les LISTANT.
//
//  ON EXIGE UN TEMOIN POSITIF, PAS L ABSENCE D UN NEGATIF. L ancienne forme
//  disait « ok = un toast est venu ET il ne dit pas fehlgeschlagen » : n importe
//  quel toast d un autre coin de l app aurait suffi. On demande desormais la
//  phrase de SUCCES de CET export-la.
const N6 = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().toLowerCase();
/** La phrase de succes de chacun des cinq exports, six langues (l ordre des
 *  cinq suit celui des boutons dans le JSX). */
const EXPORT_ERFOLG = [
  ["PDF exportiert", "PDF exporté", "PDF exported", "PDF dışa aktarıldı", "Wyeksportowano do pliku PDF", "PDF exportat"],
  ["Excel exportiert", "Excel exporté", "Excel exported", "Excel dışa aktarıldı", "Wyeksportowano do Excela", "Excel exportat"],
  ["CSV exportiert", "CSV exporté", "CSV exported", "CSV dışa aktarıldı", "Wyeksportowano plik CSV", "CSV exportat"],
  ["DATEV-Buchungen exportiert", "Réservations DATEV exportées", "DATEV bookings exported",
    "DATEV rezervasyonları dışa aktarıldı", "Wyeksportowano rezerwacje DATEV", "Rezervările DATEV au fost exportate"],
  ["DATEV-Lohn exportiert", "Salaires DATEV exportés", "DATEV wages exported",
    "DATEV'in maaşları ihraç edildi", "DATEV płace wyeksportowane", "Salariile DATEV au fost exportate"],
];
/** « Export fehlgeschlagen », six langues. */
const EXPORT_FEHLER = ["Export fehlgeschlagen", "Échec de l'exportation", "Export failed",
  "Dışa aktarma başarısız oldu", "Eksport nie powiódł się", "Exportul nu a reușit"];
/** Les deux « Keine … im Zeitraum », six langues chacune. */
const EXPORT_LEER = [
  "Keine Lohn-Daten im Zeitraum.", "Aucune donnée salariale sur la période.", "No wage data in the period.",
  "Döneme ait ücret verisi yok.", "Brak danych o wynagrodzeniach w tym okresie.",
  "Nu există date privind salariile în perioada respectivă.",
  "Keine Buchungen im Zeitraum.", "Aucune réservation sur la période.", "No bookings during the period.",
  "Dönem içerisinde rezervasyon yapılmamaktadır.", "Brak rezerwacji w tym okresie.", "Fără rezervări în perioada.",
];
/** L un des textes lus contient-il l une des phrases listees ? */
const sagtEine = (texte, saetze) => (texte || []).some((t) => (saetze || []).some((p) => N6(t).includes(N6(p))));

const exportKlick = (page, i) => page.evaluate((i) => {
  const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => nu((x.querySelector(".sec-n") || {}).innerText) === "📈");
  const akt = s && s.querySelector(".sec-h .sec-act");
  const b = akt && [...akt.querySelectorAll("button.btn")][i];
  if (!b) return { ok: false, grund: `le bouton d export n° ${i} est absent de l en-tete 📈` };
  if (b.disabled) return { ok: false, grund: `le bouton d export n° ${i} est ferme` };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return { ok: true, label: nu(b.innerText) };
}, i);

// ============================================================
//  LES DIX GESTES
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S150 · Kosten-Inventar › Wirkung einer Kategorie ändern.
  //  Fiche : le `<select>` d une ligne du 🧮 KOSTEN-INVENTAR, la question
  //  `frage()` qui nomme la categorie, l ancienne et la nouvelle regle, le
  //  nombre de positions et le montant deplace, puis la porte
  //  `kostenmodellSetzen`. Un refus de la boite REMET la liste sur son mot
  //  d avant (KostenInventar.jsx l.85) : le select ne prouve donc rien tant
  //  que la question n a pas ete tranchee.
  //
  //  CE QUE LA RECETTE CHOISIT, ET POURQUOI. Elle ne touche qu une categorie
  //  DEJA AU STANDARD (`standardKnopf` absent) : sans cette precaution, elle
  //  effacerait un reglage pose par un humain, et son jumeau « ↺ Standard »
  //  ne saurait pas le rendre. Parmi celles-la, la MOINS chere : le geste
  //  deplace de vrais euros entre les Baustellen le temps que la paire de
  //  fonctions se joue.
  //
  //  ELLE RANGE DERRIERE ELLE, ET SON VERT EN DEPEND (23.09.2026). Elle ne
  //  rangeait pas : « son effet doit rester lisible, c est sa jumelle qui le
  //  defait ». Mais une jumelle est une AUTRE ancre — elle peut etre BLOCKED,
  //  sautee, ou jouee dans une autre manche —, et pendant ce temps une
  //  categorie entiere de couts du monde VT2609 reste repartie autrement sur
  //  un rapport VERT. C est la forme meme qui a casse le monde le 17.09.
  //  L ancre pose donc, relit, puis DEFAIT par « ↺ Standard », et ne rend PASS
  //  que si ce retour est relu. Le retour est COMPLET, et c est ce qui
  //  l autorise : la categorie etait AU STANDARD avant, et la porte SUPPRIME
  //  la cle au lieu de recopier une valeur — l etat rendu est l etat de
  //  depart, pas une photo reecrite. Sa jumelle n y perd rien : `LOT.kostenmodell`
  //  vide, elle FABRIQUE sa precondition au lieu d emprunter.
  //
  //  CE QU ELLE RELIT — quatre faits, pas un :
  //   1. le `<select>` porte la nouvelle Wirkung ;
  //   2. le bouton « ↺ Standard » APPARAIT sur la ligne : il n existe que si
  //      la categorie n est plus au standard, c est le temoin le plus sur —
  //      et c est aussi la PORTE DE RETOUR constatee, rendue et ouverte ;
  //   3. la pastille d en-tete « n angepasst » a monte d un cran ;
  //   4. apres le retour, le bouton DISPARAIT de nouveau.
  //  La page est RECHARGEE entre 3 et 4, et les faits relus : c est le seul
  //  temoin que le serveur a garde le reglage.
  //
  //  ET LA LIGNE SE VISE PAR SA CATEGORIE, JAMAIS PAR SON INDEX. Le tableau
  //  trie par montant DECROISSANT (ancre : `grep -n "b.summe - a.summe"
  //  src/modules/statistik/logic.js`) et huit profils ecrivent des couts
  //  pendant la manche : `inv[i]` apres un rechargement peut designer une
  //  AUTRE categorie. `wirkungWaehlen` et `standardKlicken` relisent donc le
  //  `.ki-kat b` DANS LE MEME evaluate que le clic.
  // ----------------------------------------------------------
  "statistiker-kostenmodell-aendern": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const vorher = await inventarLesen(page);
    if (!vorher) {
      return { statut: "BLOCKED",
        grund: "le tableau du 🧮 KOSTEN-INVENTAR (.ki-tabelle) n est pas rendu sur l ecran Kosten-Zuordnung" };
    }
    const kopfVorher = await sektionLesen(page, SEK.inventar);
    const offen = vorher.filter((z) => z.wahl && !z.wahlAus && !z.standardKnopf);
    if (!offen.length) {
      const zu = vorher.filter((z) => z.wahlAus);
      return { statut: "BLOCKED",
        lu: { zeilen: vorher.length, gesperrt: zu.length, inventar: vorher },
        grund: zu.length === vorher.length
          ? "tous les selecteurs de Wirkung sont fermes : le domaine « kosten » est refuse a ce profil (matrice des Schreibrechte)"
          : "aucune categorie n est au standard : changer l une d elles effacerait un reglage pose par un humain, et « ↺ Standard » ne saurait pas le rendre" };
    }
    // La moins chere d abord : on deplace le moins d euros possible.
    const ziel = offen.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0];
    const neueWirkung = andereWirkung(ziel);
    if (!neueWirkung) {
      return { statut: "BLOCKED", lu: { ziel },
        grund: `la ligne « ${ziel.kategorie} » ne propose aucune Wirkung differente de « ${ziel.wahl} »` };
    }

    const gewaehlt = await wirkungWaehlen(page, ziel.i, neueWirkung, ziel.kategorie);
    if (!gewaehlt.ok) return { statut: "BLOCKED", lu: { ziel }, grund: gewaehlt.grund };

    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { ziel, neueWirkung },
        grund: "le changement de Wirkung n a ouvert AUCUNE boite de confirmation : ce selecteur deplace des milliers"
          + " d euros sur un `onChange` (ancre : `grep -n \"const aendern = async\" src/modules/statistik/components/KostenInventar.jsx`)" };
    }
    // « Kostenmodell ändern? » ne demande aucun motif aujourd hui (ancre :
    // `grep -n "titel: tt(\"Kostenmodell ändern?\")" src/modules/statistik/components/KostenInventar.jsx`).
    // On en donne un quand meme : le champ, s il arrive, sera rempli, et la
    // marque du lot entre au Verlauf des maintenant si la boite le porte.
    const ja = await frageBestaetigen(page, GRUND("Wirkung einer Kategorie ändern", "statistiker-kostenmodell-aendern"));
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { ziel, neueWirkung, frage: boite.letzte }, grund: ja.grund }; }

    // ON RELIT PAR LA CATEGORIE, PAS PAR L INDEX : le tri est par montant
    // decroissant et huit profils ecrivent des couts pendant la manche
    // (voir `zeileNachKategorie`).
    const posiert = await warteBis(
      async () => {
        const inv = await inventarLesen(page);
        return { zeile: zeileNachKategorie(inv, ziel.kategorie), kopf: await sektionLesen(page, SEK.inventar) };
      },
      (x) => !!x.zeile && x.zeile.wahl === neueWirkung && x.zeile.standardKnopf,
      { sekunden: 45 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!posiert.ok) {
      return { statut: "FAIL",
        lu: { ziel, neueWirkung, nachher: posiert.letzte, frage: boite.letzte, toasts },
        grund: `la ligne « ${ziel.kategorie} » ne porte pas la Wirkung « ${neueWirkung} » 45 s apres la confirmation`
          + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
    }

    // LE SERVEUR A-T-IL GARDE ? Seul le rechargement le dit.
    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { ziel, neueWirkung, nachSofort: posiert.letzte.zeile }, grund: neu.grund };
    const auf2 = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf2.ok) return { statut: "FAIL", lu: { ziel, neueWirkung }, grund: auf2.grund };
    const nachLaden = await warteBis(async () => zeileNachKategorie(await inventarLesen(page), ziel.kategorie),
      (z) => !!z && z.wahl === neueWirkung && z.standardKnopf, { sekunden: 30 });
    if (!nachLaden.ok) {
      // Le reglage n a pas tenu : il n y a donc rien a defaire, et on ne
      // laisse pas le monde touche. Pas de remise en etat a juger ici.
      return { statut: "FAIL",
        lu: { ziel, neueWirkung, nachSofort: posiert.letzte.zeile, nachLaden: nachLaden.letzte, schreibungen: neu.schreibungen },
        grund: `la Wirkung « ${neueWirkung} » a ete relue a l ecran puis a disparu au rechargement : l ecriture n a pas ete gardee` };
    }
    const kopfNachher = await sektionLesen(page, SEK.inventar);

    // ----------------------------------------------------------
    //  LA REMISE EN ETAT, ET LE VERDICT QUI EN DEPEND (REGLE 1).
    //  23.09.2026 — CETTE ANCRE NE RANGEAIT PAS, ET C ETAIT ECRIT COMME UNE
    //  DOCTRINE : « son effet doit rester lisible, c est sa jumelle qui le
    //  defait ». Mais une jumelle est une AUTRE ancre : elle peut etre
    //  BLOCKED, sautee, ou jouee dans une autre manche. Entre-temps une
    //  categorie entiere de couts du monde VT2609 reste repartie autrement,
    //  sur un rapport VERT. C est exactement la forme qui a casse le monde le
    //  17.09 (un mois de paie clos qui n a pas ete rouvert).
    //  L ancre defait donc elle-meme ce qu elle vient de poser, et son PASS
    //  depend du SUCCES RELU de ce retour. La jumelle, elle, n y perd rien :
    //  quand `LOT.kostenmodell` est vide, elle FABRIQUE sa precondition
    //  (`standardVorbereiten`) au lieu d emprunter le reglage d un humain.
    //  Le retour est complet, et c est ce qui l autorise : la categorie etait
    //  AU STANDARD avant le geste, et « ↺ Standard » SUPPRIME la cle — l etat
    //  rendu est donc exactement l etat de depart, pas une valeur reecrite.
    //  La PORTE DE RETOUR A ETE CONSTATEE : `nachLaden.letzte.standardKnopf`
    //  dit que le bouton est rendu sur cette ligne (REGLE 2).
    // ----------------------------------------------------------
    const heim = { noetig: true, ok: false, grund: null, standardWirkung: null };
    if (!nachLaden.letzte.standardKnopf) {
      heim.grund = "le bouton « ↺ Standard » n est pas rendu sur la ligne apres le reglage : la porte de retour manque";
    } else {
      const kh = await standardKlicken(page, nachLaden.letzte.i, ziel.kategorie);
      if (!kh.ok) heim.grund = kh.grund;
      else {
        const bh = await frageAbwarten(page);
        if (!bh.ok) heim.grund = "« ↺ Standard » n a ouvert aucune boite de confirmation pendant la remise en etat";
        else {
          const jh = await frageBestaetigen(page, GRUND("Prüfeinstellung wieder auf Standard", "statistiker-kostenmodell-aendern"));
          if (!jh.ok) { await frageAbbrechen(page); heim.grund = jh.grund; }
          else {
            const zurueck = await warteBis(async () => zeileNachKategorie(await inventarLesen(page), ziel.kategorie),
              (z) => !!z && !z.standardKnopf, { sekunden: 60, pas: 1000 });
            heim.ok = zurueck.ok;
            heim.standardWirkung = zurueck.letzte ? zurueck.letzte.wahl : null;
            if (!zurueck.ok) {
              const ts2 = await toastsHolen(page).catch(() => []);
              heim.grund = `la ligne porte toujours « ↺ Standard » 60 s apres la confirmation`
                + (ts2.length ? ` ; l ecran dit : « ${ts2.map((t) => t.text).join(" | ")} »` : "");
            }
          }
        }
      }
    }
    if (!heim.ok) {
      // LE MONDE RESTE TOUCHE : on le NOMME, et on dit ou le reparer a la main.
      LOT.kostenmodell = { i: nachLaden.letzte.i, kategorie: ziel.kategorie,
        vorherWirkung: ziel.wahl, neueWirkung };
      return { statut: "FAIL",
        lu: { kategorie: ziel.kategorie, vorherWirkung: ziel.wahl, neueWirkung,
          nachRechargement: nachLaden.letzte, aufraeumen: heim, toasts },
        grund: `la fonction a ete jouee et relue, MAIS la categorie « ${ziel.kategorie} » (${nachLaden.letzte.betrag},`
          + ` ${nachLaden.letzte.unterzeile || "—"}) RESTE reglee sur « ${neueWirkung} » au lieu de son standard :`
          + ` tous les couts de cette categorie continuent d etre repartis autrement sur les Baustellen du monde VT2609.`
          + ` La remise en etat a echoue : ${heim.grund}.`
          + " LE PUPITRE DOIT LA REPARER A LA MAIN : Statistik › Kosten-Zuordnung › panneau « 🧮 KOSTEN-INVENTAR » ›"
          + ` ligne « ${ziel.kategorie} » › bouton « ↺ Standard » › motif obligatoire.` };
    }
    // Le reglage du lot est consomme : plus rien ne lui appartient ici, et sa
    // jumelle fabriquera sa propre precondition.
    LOT.kostenmodell = null;

    return { statut: "PASS", lu: {
      kategorie: ziel.kategorie,
      zeile: nachLaden.letzte.i,
      vorherWirkung: ziel.wahl,
      neueWirkung,
      frage: boite.letzte,
      nachSofort: posiert.letzte.zeile,
      nachRechargement: nachLaden.letzte,
      standardKnopfErschienen: !ziel.standardKnopf && !!nachLaden.letzte.standardKnopf,
      kopfChipsVorher: kopfVorher ? kopfVorher.chips.map((c) => c.text) : null,
      kopfChipsNachher: kopfNachher ? kopfNachher.chips.map((c) => c.text) : null,
      // La remise en etat est RELUE, et c est d elle que depend ce vert.
      aufraeumen: { ok: true, was: `categorie « ${ziel.kategorie} » ramenee au standard (« ${heim.standardWirkung} »), bouton « ↺ Standard » disparu` },
      toasts, schreibungen: neu.schreibungen, gewartet_s: posiert.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S150 · Kosten-Inventar › Auf Standard zurücksetzen.
  //  Fiche : le bouton « ↺ Standard » n apparait que si la categorie n est
  //  PAS deja au standard ; la question nomme la regle actuelle et celle du
  //  standard ; la porte `kostenmodellZuruecksetzen` SUPPRIME la cle au lieu
  //  de recopier une valeur (le jour ou la maison change son standard, la
  //  categorie suit).
  //
  //  ELLE NE DEFAIT QUE LE REGLAGE DU LOT, ET C EST TOUT L ENJEU. « Prendre
  //  la premiere ligne qui porte le bouton » serait un geste destructeur :
  //  `kostenInventar` trie par montant DECROISSANT (logic.js l.327), donc la
  //  premiere ligne hors standard est la categorie NON STANDARD LA PLUS CHERE
  //  du monde — et la porte SUPPRIME la cle au lieu de recopier une valeur, si
  //  bien que le reglage d un humain ainsi pris ne se retrouve nulle part.
  //  L ancre prend donc, dans l ordre :
  //   1. la ligne inscrite dans `LOT.kostenmodell` par sa jumelle, si elle
  //      porte encore le bouton ;
  //   2. sinon, elle FABRIQUE sa precondition (`standardVorbereiten`) sur la
  //      categorie la MOINS chere DEJA AU STANDARD, et defait ce qu elle vient
  //      de poser ;
  //   3. sinon BLOCKED, en nommant ce qui manque. Jamais un reglage emprunte.
  //  Elle relit TROIS faits : le bouton DISPARAIT (il n existe que hors
  //  standard), le `<select>` porte la valeur du standard de la maison, et le
  //  tout survit au rechargement.
  // ----------------------------------------------------------
  "statistiker-kostenmodell-standard": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const vorher = await inventarLesen(page);
    if (!vorher) return { statut: "BLOCKED", grund: "le tableau du 🧮 KOSTEN-INVENTAR (.ki-tabelle) n est pas rendu" };
    const kopfVorher = await sektionLesen(page, SEK.inventar);

    // 1. LA LIGNE DU LOT, et elle seule.
    let ziel = null;
    const vorbereitet = { noetig: false, ok: null, grund: null, kategorie: null };
    const gemerkt = LOT.kostenmodell;
    if (gemerkt) {
      const z = vorher.find((x) => x.kategorie === gemerkt.kategorie);
      if (z && z.standardKnopf) ziel = z;
    }
    // 2. A DEFAUT, LA RECETTE FABRIQUE SA PROPRE PRECONDITION.
    if (!ziel) {
      vorbereitet.noetig = true;
      const v = await standardVorbereiten(page, vorher);
      if (!v.ok) {
        vorbereitet.grund = v.grund;
        return { statut: "BLOCKED", lu: { inventar: vorher, vorbereitet, lotZeile: gemerkt || null },
          grund: "aucun reglage de CE LOT a ramener au standard, et la precondition ne se fabrique pas : "
            + v.grund
            + " — la recette ne ramene JAMAIS au standard un reglage qu elle n a pas pose : la porte"
            + " `kostenmodellZuruecksetzen` SUPPRIME la cle au lieu de recopier une valeur (ancre :"
            + " `grep -n \"async kostenmodellZuruecksetzen\" src/modules/statistik/repository.js`), et la valeur"
            + " d un humain ne se retrouverait nulle part" };
      }
      vorbereitet.ok = true;
      vorbereitet.kategorie = v.kategorie;
      vorbereitet.neueWirkung = v.neueWirkung;
      vorbereitet.vorherWirkung = v.vorherWirkung;
      ziel = v.zeile;
      LOT.kostenmodell = { i: v.i, kategorie: v.kategorie, vorherWirkung: v.vorherWirkung, neueWirkung: v.neueWirkung };
    }

    // LA CATEGORIE, PAS L INDEX : ce bouton EFFACE la cle, et le tableau se
    // reordonne sous les ecritures des huit autres profils. Un clic tombe sur
    // la ligne d a cote detruirait le reglage d un humain — et cette ligne-la
    // est la plus chere (tri decroissant).
    const klick = await standardKlicken(page, ziel.i, ziel.kategorie);
    if (!klick.ok) return { statut: "BLOCKED", lu: { ziel }, grund: klick.grund };
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { ziel },
        grund: "« ↺ Standard » n a ouvert aucune boite de confirmation : le retour au standard deplace les memes"
          + " euros que le reglage, dans l autre sens (ancre : `grep -n \"const aufStandard = async\" src/modules/statistik/components/KostenInventar.jsx`)" };
    }
    // 23.09.2026 — LA BOITE DEMANDE DESORMAIS UN MOTIF, ET LA RECETTE N EN
    // DONNAIT AUCUN. `aufStandard` a recu `eingabe: { label: "Grund (Pflicht)",
    // pflicht: true }` (Gate Sweep ⑤ ; ancre :
    // `grep -n "eingabe: { label: tt(\"Grund (Pflicht)\")" src/modules/statistik/components/KostenInventar.jsx`).
    // Sans motif, `frageBestaetigen` refusait le bouton ferme et l ancre
    // rougissait pour un defaut de RECETTE, pas d application.
    const ja = await frageBestaetigen(page, GRUND("Kostenmodell auf Standard zurücksetzen", "statistiker-kostenmodell-standard"));
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { ziel, frage: boite.letzte }, grund: ja.grund }; }

    const posiert = await warteBis(async () => zeileNachKategorie(await inventarLesen(page), ziel.kategorie),
      (z) => !!z && !z.standardKnopf, { sekunden: 45 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!posiert.ok) {
      return { statut: "FAIL", lu: { ziel, nachher: posiert.letzte, frage: boite.letzte, toasts },
        grund: `la ligne « ${ziel.kategorie} » porte toujours « ↺ Standard » 45 s apres la confirmation : le reglage n a pas ete efface`
          + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
    }

    const neu = await neuLaden(page);
    if (!neu.ok) return { statut: "FAIL", lu: { ziel, nachSofort: posiert.letzte }, grund: neu.grund };
    const auf2 = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf2.ok) return { statut: "FAIL", lu: { ziel }, grund: auf2.grund };
    const nachLaden = await warteBis(async () => zeileNachKategorie(await inventarLesen(page), ziel.kategorie),
      (z) => !!z && !z.standardKnopf, { sekunden: 30 });
    if (!nachLaden.ok) {
      // LE MONDE RESTE TOUCHE : la categorie que CETTE ancre (ou sa jumelle)
      // a reglee porte encore une Wirkung non standard. On le nomme.
      return { statut: "FAIL", lu: { ziel, nachSofort: posiert.letzte, nachLaden: nachLaden.letzte, schreibungen: neu.schreibungen },
        grund: `le retour au standard a ete relu a l ecran puis le bouton « ↺ Standard » est revenu au rechargement :`
          + ` l effacement n a pas ete garde, et la categorie « ${ziel.kategorie} » reste reglee sur`
          + ` « ${nachLaden.letzte ? nachLaden.letzte.wahl : "—"} ».`
          + " LE PUPITRE DOIT LA RAMENER A LA MAIN : Statistik › Kosten-Zuordnung › panneau « 🧮 KOSTEN-INVENTAR » ›"
          + ` ligne « ${ziel.kategorie} » › bouton « ↺ Standard » › motif obligatoire.` };
    }
    const kopfNachher = await sektionLesen(page, SEK.inventar);
    // Le reglage du lot est consomme : plus rien ne lui appartient ici.
    LOT.kostenmodell = null;

    return { statut: "PASS", lu: {
      kategorie: ziel.kategorie,
      zeile: nachLaden.letzte.i,
      herkunftDerZeile: vorbereitet.noetig
        ? "precondition fabriquee par cette ancre (categorie la moins chere deja au standard)"
        : "reglage pose par l ancre jumelle statistiker-kostenmodell-aendern",
      vorbereitet,
      vorherWirkung: ziel.wahl,
      standardWirkung: nachLaden.letzte.wahl,
      frage: boite.letzte,
      standardKnopfVerschwunden: !!ziel.standardKnopf && !nachLaden.letzte.standardKnopf,
      nachSofort: posiert.letzte,
      nachRechargement: nachLaden.letzte,
      kopfChipsVorher: kopfVorher ? kopfVorher.chips.map((c) => c.text) : null,
      kopfChipsNachher: kopfNachher ? kopfNachher.chips.map((c) => c.text) : null,
      toasts, schreibungen: neu.schreibungen, gewartet_s: posiert.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S151 · Kosten-Zuordnung › un Vorschlag : annehmen / manuell / ablehnen.
  //  Fiche : la carte `ZuordnungItem` d un Vorschlag ouvert offre trois
  //  gestes ; ils passent par la commande §14.1 `kostenZuordnen`, puis par la
  //  porte `zuordnungSetzen`. La ligne bascule de « Vorschlag offen » (grau)
  //  a « bestätigt » (vert) / « manuell zugeordnet » (bleu) / « abgelehnt
  //  (pauschal) » (orange).
  //
  //  LES TROIS SE JOUENT SUR LA MEME CARTE, dans l ordre ou la vie les pose :
  //  on confirme, puis on corrige a la main vers une autre Baustelle, puis on
  //  refuse vers la Pauschal-Umlage — et on repose enfin la carte en
  //  « Vorschlag offen », pour que les deux ancres de masse qui suivent
  //  aient de quoi travailler. Chaque bascule est relue DANS SA PASTILLE
  //  (`.kf-chip` et sa classe), jamais dans le libelle d un bouton qui
  //  PROPOSE l action : chercher « abgelehnt » dans la ligne attraperait le
  //  bouton « Ablehnen → pauschal », pas le statut.
  //
  //  LA CARTE EST FABRIQUEE, PAS EMPRUNTEE : une position de 1,00 € creee a
  //  l ecran par la vue « Kostenmodell ». Decider trois fois de suite d un
  //  vrai cout de la campagne deplacerait son argent trois fois.
  // ----------------------------------------------------------
  "statistiker-vorschlag-entscheiden": async (page, o, g) => {
    await anfangLot(page);
    const pos = await positionSichern(page, o, g, POS_EINZELN);
    if (!pos.ok) return { statut: pos.art || "FAIL", lu: pos.lu || null, grund: pos.grund };

    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    // La carte peut etre dans l une ou l autre section selon l etat laisse
    // par un lauf precedent : on la cherche dans les deux.
    const wo = async () => {
      const off = await karteVon(page, SEK.vorschlaege, POS_EINZELN);
      if (off.karte) return { sigel: SEK.vorschlaege, karte: off.karte, sektionen: true };
      const erl = await karteVon(page, SEK.erledigt, POS_EINZELN);
      if (erl.karte) return { sigel: SEK.erledigt, karte: erl.karte, sektionen: erl.sektion };
      return { sigel: null, karte: null, sektionen: off.sektion || erl.sektion };
    };
    const start = await warteBis(wo, (x) => !!x.karte, { sekunden: 45 });
    if (!start.ok) {
      return { statut: "FAIL", lu: { position: pos.karte, gesucht: POS_EINZELN },
        grund: `la position « ${POS_EINZELN} » a ete enregistree mais n apparait dans aucune des deux sections de la Kosten-Zuordnung 45 s plus tard` };
    }
    const anfangsStatus = statusVonChip(start.letzte.karte.chipKlassen);

    const schritte = [];
    /** Joue un geste et RELIT la pastille (jamais le bouton). */
    const spiele = async (art, erwartet, extra = null) => {
      const platz = await wo();
      if (!platz.karte) return { ok: false, grund: `la carte « ${POS_EINZELN} » a disparu avant le geste « ${art} »` };
      const selektor = KARTE_GESTE[art];
      const klick = await karteGeste(page, platz.sigel, POS_EINZELN, selektor, { manuellModus: false });
      if (!klick.ok) return { ok: false, grund: klick.grund, vorhanden: klick.vorhanden, hinweis: klick.hinweis };
      if (art === "manuell") {
        await warten(500);
        const bs = await manuellBaustelle(page, platz.sigel, POS_EINZELN, extra);
        if (!bs.ok) return { ok: false, grund: bs.grund, angeboten: bs.angeboten };
        const zu = await karteGeste(page, platz.sigel, POS_EINZELN, "button.btn.ok", { manuellModus: true });
        if (!zu.ok) return { ok: false, grund: zu.grund };
      }
      const gelesen = await warteBis(wo, (x) => !!x.karte && statusVonChip(x.karte.chipKlassen) === erwartet, { sekunden: 45 });
      const toasts = await toastsHolen(page).catch(() => []);
      if (!gelesen.ok) {
        return { ok: false, toasts,
          grund: `la pastille de « ${POS_EINZELN} » dit « ${gelesen.letzte.karte ? gelesen.letzte.karte.chip : "carte absente"} »`
            + ` (classes « ${gelesen.letzte.karte ? gelesen.letzte.karte.chipKlassen : "—"} ») au lieu de « ${erwartet} », 45 s apres le geste « ${art} »`
            + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
      }
      return { ok: true, art, erwartet, toasts, gewartet_s: gelesen.gewartet_s,
        karte: { titel: gelesen.letzte.karte.titel, chip: gelesen.letzte.karte.chip,
          chipKlassen: gelesen.letzte.karte.chipKlassen, zielzeile: gelesen.letzte.karte.zielzeile,
          betrag: gelesen.letzte.karte.betrag, sektion: gelesen.letzte.sigel } };
    };

    // 1. ANNEHMEN. La carte doit d abord etre ouverte : si un lauf precedent
    //    l a laissee decidee, on la repose en Vorschlag sans le compter.
    if (anfangsStatus !== "vorschlag") {
      const zurueck = await spiele("zuruecksetzen", "vorschlag");
      if (!zurueck.ok) {
        return { statut: "BLOCKED", lu: { anfangsStatus, karte: start.letzte.karte },
          grund: `la carte d essai est en « ${anfangsStatus} » et ne se repose pas en Vorschlag : ${zurueck.grund}` };
      }
      schritte.push({ vorbereitung: zurueck });
    }
    const a = await spiele("annehmen", "bestaetigt");
    if (!a.ok) return { statut: "FAIL", lu: { schritte, annehmen: a }, grund: `« Vorschlag annehmen » : ${a.grund}` };
    schritte.push(a);

    // 2. MANUELL ZUORDNEN vers une AUTRE Baustelle que celle du Vorschlag.
    const m = await spiele("manuell", "manuell", BS_MANUELL);
    if (!m.ok) return { statut: "FAIL", lu: { schritte, manuell: m }, grund: `« Manuell zuordnen » : ${m.grund}` };
    if (m.karte.zielzeile && !m.karte.zielzeile.includes(BS_MANUELL)) {
      return { statut: "FAIL", lu: { schritte, manuell: m },
        grund: `la carte est passee en « manuell » mais sa ligne de cible dit « ${m.karte.zielzeile} » au lieu de nommer « ${BS_MANUELL} »` };
    }
    schritte.push(m);

    // 3. ABLEHNEN → Pauschal-Umlage.
    const r = await spiele("ablehnen", "abgelehnt");
    if (!r.ok) return { statut: "FAIL", lu: { schritte, ablehnen: r }, grund: `« Ablehnen → pauschal » : ${r.grund}` };
    schritte.push(r);

    // 4. REMISE EN ETAT : la carte repart en Vorschlag ouvert, puis la
    //    POSITION elle-meme est retiree a la fin de cette ancre (REGLE 4).
    //    Elle ne sert plus de matiere a `statistiker-alle-annehmen` : cette
    //    ancre-la fabrique la sienne par `positionSichern`, qui est
    //    idempotente et reconnait une position laissee par un tour precedent
    //    au lieu d en empiler une seconde.
    //    23.09.2026 — CE CHEMIN RENDAIT « PASS » SANS MEME UN MOTIF. La remise
    //    en etat echouait, la carte restait decidee « abgelehnt →
    //    Pauschal-Umlage » dans la file du monde, et le champ `warnung`
    //    racontait l echec pendant que le statut restait VERT : au pupitre la
    //    ligne etait verte ET muette. Un PASS depend desormais du SUCCES RELU
    //    de sa remise en etat (REGLE 1), et le motif NOMME l objet reste casse
    //    et le geste qui le repare.
    const z = await spiele("zuruecksetzen", "vorschlag");
    if (!z.ok) {
      const refus = (z.toasts || []).map((t) => t.text);
      return { statut: "FAIL",
        lu: { schritte, aufraeumen: { ok: false, grund: z.grund }, toasts: refus },
        grund: `les trois decisions ont ete jouees et relues, MAIS la carte d essai « ${POS_EINZELN} »`
          + ` (${POS_BETRAG},00 €, categorie Verwaltung, date ${tagVon(g)}) RESTE decidee`
          + ` « abgelehnt → Pauschal-Umlage » dans la file de la Kosten-Zuordnung : son euro ne va plus`
          + ` a « ${BS_VORSCHLAG} » mais a la Pauschal-Umlage, et l ancre suivante`
          + ` (statistiker-alle-annehmen) n aura pas de Vorschlag ouvert a prendre.`
          + ` La remise en etat a echoue : ${z.grund}`
          + (refus.length ? ` ; l ecran dit : « ${refus.join(" | ")} »` : "")
          + ". LE PUPITRE DOIT LA REPARER A LA MAIN : Statistik › Kosten-Zuordnung › section"
          + ` « ✅ BEREITS ZUGEORDNET » › carte « ${POS_EINZELN} » › bouton « Zurücksetzen »`
          + " (`button.btn.ghost` de la rangee `.st-actions`) ; la position elle-meme se retire ensuite"
          + " depuis Statistik › Kostenmodell › section « 📋 EIGENE KOSTEN » › « Löschen »." };
    }
    schritte.push(z);

    // Le serveur a-t-il garde le dernier etat ? Un rechargement tranche — ET
    // IL TRANCHE VRAIMENT DEPUIS LE 23.09.2026. `neu`, `auf2` et `nachLaden`
    // etaient calcules puis RAPPORTES dans `lu.nachRechargement` sans entrer
    // dans un seul predicat : c etait la seule ancre ecrivante du lot dont le
    // vert ne dependait pas du rechargement, quand les huit autres rendent
    // FAIL si le serveur n a pas garde. La carte doit revenir OUVERTE apres
    // le F5 : c est la preuve que la remise en etat a atteint le magasin et
    // n est pas restee dans le rendu de React.
    const neu = await neuLaden(page);
    const auf2 = neu.ok ? await zumSchirm(page, o, SCHIRM.zuordnung) : { ok: false, grund: neu.grund };
    const nachLaden = auf2.ok
      ? await warteBis(wo, (x) => !!x.karte && statusVonChip(x.karte.chipKlassen) === "vorschlag", { sekunden: 30 })
      : null;
    if (!nachLaden || !nachLaden.ok) {
      const gelesen = nachLaden && nachLaden.letzte && nachLaden.letzte.karte
        ? `« ${nachLaden.letzte.karte.chip} » (classes « ${nachLaden.letzte.karte.chipKlassen} »)`
        : "carte introuvable";
      const wegX = await positionEntfernen(page, o, POS_EINZELN).catch(() => ({ ok: false, grund: "non tentee" }));
      return { statut: "FAIL",
        lu: { schritte, nachRechargement: gelesen, rechargementOk: !!neu.ok, ecranOk: !!auf2.ok,
          aufraeumen: { position: wegX.ok ? "retiree" : `non retiree : ${wegX.grund}` },
          schreibungen: neu.schreibungen },
        grund: `les trois decisions ont ete jouees et relues, et la carte « ${POS_EINZELN} » est revenue en`
          + ` Vorschlag ouvert a l ecran, MAIS elle ne l est plus apres rechargement : elle dit ${gelesen}`
          + (neu.ok ? (auf2.ok ? "" : ` (l ecran Kosten-Zuordnung n a pas pu etre rouvert : ${auf2.grund})`) : ` (le rechargement lui-meme a echoue : ${neu.grund})`)
          + ". La remise en etat n a donc pas atteint le magasin. LE PUPITRE DOIT VERIFIER LA CARTE A LA MAIN :"
          + " Statistik › Kosten-Zuordnung › section « ✅ BEREITS ZUGEORDNET » › bouton « Zurücksetzen »"
          + " (`button.btn.ghost` de la rangee `.st-actions`)." };
    }

    // LE LOT RETIRE CE QU IL A POSE (REGLE 4). Le retrait etait delegue a
    // l etape 4 de `statistiker-alle-zuruecksetzen`, qui a une dizaine de
    // sorties BLOCKED avant d y arriver et que le conducteur ne rejoue que si
    // elle n est pas PASS : personne ne garantissait le nettoyage, et la
    // position de 1,00 € faussait la Rentabilität d une Baustelle REELLE.
    const weg = await positionEntfernen(page, o, POS_EINZELN);
    if (!weg.ok) {
      return { statut: "FAIL",
        lu: { schritte, aufraeumen: { karteWiederOffen: true, position: { ok: false, grund: weg.grund } } },
        grund: `les trois decisions ont ete jouees, relues, et la carte est revenue en Vorschlag ouvert, MAIS la`
          + ` position d essai « ${POS_EINZELN} » (${POS_BETRAG},00 €, categorie Verwaltung, date ${tagVon(g)},`
          + ` Baustelle « ${BS_VORSCHLAG} ») RESTE dans le monde VT2609 et fausse la Rentabilität de cette`
          + ` Baustelle tant qu elle y est. Le retrait a echoue : ${weg.grund}.`
          + " LE PUPITRE DOIT LA SUPPRIMER A LA MAIN : Statistik › Kostenmodell › section « 📋 EIGENE KOSTEN »"
          + " › carte de la position › bouton « Löschen » (`button.btn.ghost` de la rangee `.st-actions`)"
          + " › motif obligatoire." };
    }

    return { statut: "PASS", lu: {
      position: POS_EINZELN,
      betragErwartet: POS_BETRAG,
      betragAmSchirm: a.karte.betrag,
      betragStimmt: hatBetrag(a.karte.betrag, POS_BETRAG),
      vorschlagBaustelle: BS_VORSCHLAG,
      manuellBaustelle: BS_MANUELL,
      anfangsStatus,
      schritte: schritte.map((s) => ({ geste: s.art || "vorbereitung", pastille: s.karte ? s.karte.chip : null,
        klassen: s.karte ? s.karte.chipKlassen : null, ziel: s.karte ? s.karte.zielzeile : null,
        sektion: s.karte ? s.karte.sektion : null, gewartet_s: s.gewartet_s, toasts: (s.toasts || []).map((t) => t.text) })),
      nachRechargement: nachLaden.letzte && nachLaden.letzte.karte
        ? { chip: nachLaden.letzte.karte.chip, klassen: nachLaden.letzte.karte.chipKlassen, sektion: nachLaden.letzte.sigel }
        : null,
      // LE MONDE NE GARDE RIEN DE CE LOT. La decision est defaite (la carte
      // est revenue en « Vorschlag offen », et le rechargement le confirme) ET
      // la position de cout est retiree par cette ancre meme : plus aucune
      // delegation a une ancre voisine qui peut ne jamais se jouer.
      zurueckgelassen: { position: null,
        was: `« ${POS_EINZELN} » a ete retiree de 📋 EIGENE KOSTEN par cette ancre meme`
          + (weg.schon_weg ? " (elle n y etait deja plus)" : "") },
      schreibungen: neu.schreibungen,
    } };
  },

  // ----------------------------------------------------------
  //  S151 · Kosten-Zuordnung › Alle offenen Vorschläge annehmen.
  //  Fiche : « ⚡ Alle Vorschläge annehmen (N) », une question qui nomme le
  //  nombre, puis une boucle qui passe position par position par la MEME
  //  commande que la decision unitaire — celles d un mois clos sont SAUTEES
  //  et comptees a part dans le toast, jamais avalees.
  //
  //  NEUTRE AU CENTIME PRES N EST PAS NEUTRE POUR LE MONDE (23.09.2026).
  //  La recette jouait ce bouton sur le monde entier au motif que
  //  `effektiveZuordnung` rend le meme chantier pour « vorschlag » et pour
  //  « bestaetigt » (ancre : `grep -n "function effektiveZuordnung"
  //  src/modules/statistik/logic.js`) : vrai de l ARGENT, faux du RESTE. Chaque
  //  Vorschlag que des humains avaient laisse OUVERT se retrouve decide, avec
  //  sa ligne de Verlauf au nom du Statistiker, et leur file de relecture est
  //  videe. C est un geste qui REFERME des objets de la campagne, donc la
  //  REGLE 2 s y applique — l en-tete de `alle-zuruecksetzen` refuse d ailleurs
  //  ce meme bouton comme outil de restauration, pour exactement cette raison.
  //
  //  CE QUE LA RECETTE FAIT DESORMAIS, DANS L ORDRE :
  //   1. la PHOTO des DEUX files. Un Vorschlag ouvert dont la signature est
  //      incomplete rend BLOCKED : on ne ferme pas ce qu on ne saurait pas
  //      retrouver ;
  //   2. la PORTE DE RETOUR CONSTATEE AVANT TOUT GESTE, et sans rien ecrire :
  //      « Zurücksetzen » n est rendu que sur une carte DEJA decidee, on le lit
  //      donc sur une carte de ✅. Aucune ne le montre et la file ouverte porte
  //      des cartes du monde ? BLOCKED, precondition nommee ;
  //   3. le geste, et sa relecture : la carte d essai passe de 📥 a ✅ avec une
  //      pastille VERTE. Le toast recapitulatif et les compteurs des deux
  //      sections sont des MESURES, pas le verdict (REZEPTE §7.17) ;
  //   4. la REMISE EN ETAT : pour chaque signature, ✅ porte maintenant `jetzt`
  //      cartes « bestätigt » contre `vorherB` avant — la difference, et elle
  //      seule, est ce que CE geste a ferme, et c est exactement ce nombre qui
  //      est rouvert. Les cartes que ✅ portait deja ne sont jamais touchees.
  //      Ce qui n a pas pu etre rouvert est un FAIL qui le NOMME.
  // ----------------------------------------------------------
  "statistiker-alle-annehmen": async (page, o, g) => {
    await anfangLot(page);
    const pos = await positionSichern(page, o, g, POS_EINZELN);
    if (!pos.ok) return { statut: pos.art || "FAIL", lu: pos.lu || null, grund: pos.grund };

    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    // La carte d essai doit etre OUVERTE pour que le geste la prenne.
    let offen = await karteVon(page, SEK.vorschlaege, POS_EINZELN);
    if (!offen.karte) {
      const erl = await karteVon(page, SEK.erledigt, POS_EINZELN);
      if (erl.karte) {
        const zu = await karteGeste(page, SEK.erledigt, POS_EINZELN, KARTE_GESTE.zuruecksetzen);
        if (!zu.ok) return { statut: "BLOCKED", lu: { karte: erl.karte }, grund: `la carte d essai est deja decidee et ne se repose pas : ${zu.grund}` };
        const zurueck = await warteBis(() => karteVon(page, SEK.vorschlaege, POS_EINZELN), (x) => !!x.karte, { sekunden: 45 });
        if (!zurueck.ok) return { statut: "BLOCKED", grund: "la carte d essai ne revient pas dans la file des Vorschläge" };
        offen = zurueck.letzte;
      } else {
        return { statut: "FAIL", grund: `la position « ${POS_EINZELN} » n apparait dans aucune des deux sections de la Kosten-Zuordnung` };
      }
    }

    const vorherOffen = await sektionLesen(page, SEK.vorschlaege);
    const vorherErledigt = await sektionLesen(page, SEK.erledigt);

    // ----------------------------------------------------------
    //  1. LA PHOTO DE LA FILE OUVERTE — ON SAURA LA ROUVRIR, OU ON NE JOUE PAS.
    //  23.09.2026 (REGLE 2) — CE GESTE REFERME DES OBJETS DE LA CAMPAGNE, et
    //  la recette le jouait sans photo et sans remise en etat. « Neutre au
    //  centime pres » est vrai de l ARGENT (`effektiveZuordnung` rend le meme
    //  chantier pour « vorschlag » et « bestaetigt » — ancre :
    //  `grep -n "function effektiveZuordnung" src/modules/statistik/logic.js`),
    //  mais pas du MONDE : chaque Vorschlag que des humains avaient laisse
    //  OUVERT se retrouve decide, avec sa ligne de Verlauf au nom du
    //  Statistiker, et leur file de relecture est videe. L en-tete de
    //  `alle-zuruecksetzen` le dit d ailleurs mot pour mot pour refuser ce
    //  meme bouton comme outil de restauration.
    //  On photographie donc les DEUX files avant, on prouve la porte de
    //  retour, on joue, puis on ROUVRE exactement ce que ce geste a ferme.
    // ----------------------------------------------------------
    const fotoOffen = await kartenLesen(page, SEK.vorschlaege);
    const fotoErledigt = await kartenLesen(page, SEK.erledigt);
    if (!fotoOffen || !fotoErledigt) {
      return { statut: "BLOCKED", lu: { offenLesbar: !!fotoOffen, erledigtLesbar: !!fotoErledigt },
        grund: "l une des deux files de la Kosten-Zuordnung ne se lit pas : sans la photo des DEUX sections, la"
          + " recette ne saurait pas distinguer les Vorschläge que ce geste vient de fermer de ceux qui etaient"
          + " deja decides, et ne pourrait donc pas rouvrir les premiers sans toucher aux seconds" };
    }
    const eigeneKarte = (k) => kurzTitel(k.titel).includes(POS_EINZELN) || kurzTitel(k.titel).includes(POS_MASSE);
    const fremdeOffen = fotoOffen.filter((k) => !eigeneKarte(k));
    const unlesbarOffen = fotoOffen.filter((k) => !signaturVollstaendig(k)).map((k) => kurzTitel(k.titel));
    if (unlesbarOffen.length) {
      return { statut: "BLOCKED", lu: { offen: fotoOffen.length, unlesbar: unlesbarOffen },
        grund: `${unlesbarOffen.length} Vorschlag/Vorschläge ouverts n exposent pas assez de leur carte pour etre`
          + " retrouves apres le geste (l un des morceaux de la signature — titre, montant, categorie, date,"
          + " source, label du Vorschlag — n est pas lu) :"
          + ` « ${unlesbarOffen.slice(0, 3).join(" » ; « ")} ». Fermer sans pouvoir rouvrir est exclu` };
    }
    /** Les Vorschläge ouverts ranges par SIGNATURE, et ce que ✅ portait deja
     *  de cette signature en « bestätigt » : c est la difference d apres le
     *  geste qui dit exactement combien de cartes CE geste a fermees. */
    const offeneGruppen = new Map();
    for (const k of fotoOffen) {
      const sig = signatur(k);
      if (!offeneGruppen.has(sig)) {
        offeneGruppen.set(sig, { sig, teile: signaturTeile(k), titel: kurzTitel(k.titel), zahl: 0,
          eigen: eigeneKarte(k),
          vorherB: fotoErledigt.filter((x) => signatur(x) === sig && statusVonChip(x.chipKlassen) === "bestaetigt").length });
      }
      offeneGruppen.get(sig).zahl += 1;
    }

    // 1a. LA CARTE QU ON ROUVRIRA DOIT ETRE LA NOTRE, ET RIEN A L ECRAN NE LE
    //     DIT QUAND ✅ EN PORTE DEJA UNE PAREILLE (23.09.2026).
    //     La remise en etat choisit sa carte par `NUR_BESTAETIGT` : la
    //     PREMIERE carte VERTE de la signature. Tant que ✅ n en portait
    //     AUCUNE de cette signature avant le geste (`vorherB === 0`), toute
    //     carte verte de cette signature est forcement une que CE geste vient
    //     de fermer — et une carte qui etait « Vorschlag offen » n a aucune
    //     cle dans `zuordnungen` : la rouvrir (`zuordnungSetzen` avec
    //     `status: "vorschlag"`, qui fait `delete zuordnungen[kostenId]` —
    //     ancre : `grep -n "async zuordnungSetzen" src/modules/statistik/repository.js`)
    //     rend EXACTEMENT l etat de depart, l absence de cle.
    //     Mais si ✅ en portait deja une, le choix devient un tirage : la
    //     carte verte qu on supprime peut etre celle qu un HUMAIN avait
    //     confirmee, et `delete` emporte avec elle son `zugeordnetVon`, son
    //     `zugeordnetAm` et son `ts` (ancre :
    //     `grep -n "export function herkunftFelder" src/lib/herkunft.js`).
    //     Le compte resterait juste, le monde non — et la perte est
    //     INVISIBLE a l ecran : la carte ne montre ni auteur ni date de
    //     decision (`grep -n "zugeordnetVon" src/modules/statistik/components/StatistikBereich.jsx`
    //     ne rend rien). On ne joue pas.
    const nichtUnterscheidbar = [...offeneGruppen.values()].filter((gr) => !gr.eigen && gr.vorherB > 0);
    if (nichtUnterscheidbar.length) {
      return { statut: "BLOCKED",
        lu: { offeneVorschlaege: fotoOffen.length, entschieden: fotoErledigt.length,
          gruppen: nichtUnterscheidbar.map((gr) => ({ titel: gr.titel, teile: gr.teile,
            offenVorher: gr.zahl, schonBestaetigt: gr.vorherB })) },
        grund: `« ⚡ Alle Vorschläge annehmen » fermerait ${nichtUnterscheidbar.reduce((s, gr) => s + gr.zahl, 0)}`
          + ` Vorschlag/Vorschläge du monde VT2609 dont la section ✅ porte DEJA une carte « bestätigt » de la`
          + ` meme signature (${nichtUnterscheidbar.slice(0, 3).map((gr) => `« ${gr.titel} » · ${gr.teile.betrag} · ${gr.teile.datum} : ${gr.vorherB} deja decidee(s)`).join(" ; ")}).`
          + " (a) CE QUE LE RETOUR ECRIRAIT DE NEUF : la remise en etat rouvre une carte VERTE choisie par sa"
          + " seule signature, et rouvrir passe par `zuordnungSetzen` avec `status: \"vorschlag\"`, c est-a-dire"
          + " `delete zuordnungen[kostenId]` — les champs `zugeordnetVon`, `zugeordnetAm` et `ts` de la carte"
          + " choisie sont DETRUITS. Comme l ecran ne montre ni l auteur ni la date d une Zuordnung, rien ne"
          + " distingue la carte qu un humain a confirmee de celle que ce geste vient de fermer : la recette"
          + " effacerait la decision de l humain et laisserait la sienne, sans que personne puisse le relire."
          + " (b) PRECONDITION POUR QUE LE GESTE SE JOUE : aucune carte deja « bestätigt » ne partage la"
          + " signature d un Vorschlag reste ouvert (titre, montant, categorie, date, source, label du"
          + " Vorschlag) — ou la file ouverte ne porte que les positions fabriquees et marquees par ce lot"
          + " (« BE-ST1 … »), auquel cas le geste ne referme que ses propres objets."
          + " (c) QUI LA POSE : le Statistiker ou la GF (domaine « kosten » en ecriture), en decidant"
          + " d abord ces Vorschläge-la carte par carte dans Statistik › Kosten-Zuordnung › section"
          + " « 📥 KOSTEN-ZUORDNUNG — VORSCHLÄGE » › « Vorschlag annehmen » — ce qui les retire de la file"
          + " ouverte et rend le geste de masse sans effet sur eux ; a defaut, c est une decision de"
          + " conception pour le propriétaire (la carte ne montre aujourd hui aucun identifiant qui permettrait de"
          + " retrouver LA sienne). Aucun geste n a ete pose." };
    }

    // 1b. LA PORTE DE RETOUR, CONSTATEE SANS RIEN ECRIRE (REGLE 2).
    //     « Zurücksetzen » n est rendu que sur une carte DEJA decidee
    //     (`erledigt &&` dans le JSX) : on ne peut donc pas le lire sur une
    //     carte ouverte. On le lit sur une carte de ✅ — n importe laquelle —
    //     et cette lecture ne touche a rien. Si aucune carte decidee ne le
    //     montre, la recette ne peut pas PROUVER avant le geste qu elle saura
    //     rouvrir : elle ne joue pas. L exception est le cas ou la file
    //     ouverte ne porte QUE les positions fabriquees par ce lot : aucun
    //     objet de la campagne n est alors referme.
    const tuerZeuge = fotoErledigt.find((k) => k.zurueckKnopf && k.zurueckKnopf.da && !k.zurueckKnopf.aus) || null;
    if (fremdeOffen.length && !tuerZeuge) {
      return { statut: "BLOCKED",
        lu: { offeneVorschlaege: fotoOffen.length, davonAusDerWelt: fremdeOffen.length,
          entschieden: fotoErledigt.length,
          knoepfeGesehen: fotoErledigt.slice(0, 3).map((k) => ({ titel: kurzTitel(k.titel), zurueckKnopf: k.zurueckKnopf })) },
        grund: `« ⚡ Alle Vorschläge annehmen » fermerait ${fremdeOffen.length} Vorschlag/Vorschläge que des humains`
          + " ont laisses OUVERTS sur le monde VT2609, et la recette ne peut pas constater AVANT de jouer que la"
          + " porte de retour existe : aucune carte de la section ✅ n offre un bouton « Zurücksetzen » rendu et"
          + " ouvert (`button.btn.ghost` de la rangee `.st-actions`)."
          + " PRECONDITION : au moins une Zuordnung deja decidee, sous un compte qui a le domaine « kosten » en"
          + " ecriture — c est elle qui montre la porte. Aucun geste n a ete pose." };
    }

    const leiste = await massenLeiste(page);
    if (!leiste || !leiste.da) {
      return { statut: "BLOCKED", lu: { leiste, offen: vorherOffen },
        grund: "la barre des gestes de masse (.st-massen) n est pas rendue : aucun Vorschlag ouvert, ou domaine « kosten » refuse a ce profil" };
    }

    // LE BOUTON ANNONCE COMBIEN DE VORSCHLÄGE IL VA FERMER, ET CE NOMBRE DOIT
    // ETRE CELUI DE LA PHOTO. Toute la remise en etat est calculee sur
    // `fotoOffen` : si la file a bouge entre la photo et le clic (un autre
    // profil a depose un cout, ou en a decide un), le geste fermerait des
    // cartes que la recette n a pas photographiees et ne saurait pas rouvrir.
    // Le nombre est relu dans le MEME evaluate que le clic.
    const klick = await massenKlick(page, "ok", 0, fotoOffen.length);
    if (!klick.ok) {
      return { statut: "BLOCKED", lu: { leiste, fotografiert: fotoOffen.length, knopf: klick.label || null },
        grund: klick.verschoben
          ? `${klick.grund} — la photo des deux files, sur laquelle toute la remise en etat est calculee, ne`
            + " decrit donc plus la file ouverte : fermer sans pouvoir rouvrir est exclu"
          : klick.grund };
    }
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return { statut: "FAIL", lu: { leiste },
        grund: "« Alle Vorschläge annehmen » n a ouvert aucune boite de confirmation" };
    }
    // « Alle offenen Vorschläge übernehmen? » n a pas de champ aujourd hui ;
    // le motif voyage tout de meme, pour la meme raison qu au-dessus.
    const ja = await frageBestaetigen(page, GRUND("Alle offenen Vorschläge übernehmen", "statistiker-alle-annehmen"));
    if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { frage: boite.letzte }, grund: ja.grund }; }

    // Le geste boucle position par position : chacune ecrit sa cle et sa
    // ligne de journal. On attend le FAIT, longuement (REZEPTE §7.14).
    const fertig = await warteBis(
      () => karteVon(page, SEK.erledigt, POS_EINZELN),
      (x) => !!x.karte && statusVonChip(x.karte.chipKlassen) === "bestaetigt",
      { sekunden: 240, pas: 1500 });
    const toasts = await toastsHolen(page).catch(() => []);
    const nachherOffen = await sektionLesen(page, SEK.vorschlaege);
    const nachherErledigt = await sektionLesen(page, SEK.erledigt);
    // ----------------------------------------------------------
    //  LA REMISE EN ETAT — CE QUE CE GESTE A FERME EST ROUVERT.
    //  Elle se joue sur TOUS les chemins de sortie, y compris quand la carte
    //  d essai n a pas bascule : la porte boucle position par position, et
    //  elle a pu fermer les Vorschläge du monde tout en ratant le notre.
    //
    //  ON ROUVRE PAR LE COMPTE, PAS PAR UN TITRE. Pour chaque signature de la
    //  photo : ✅ porte maintenant `jetzt` cartes « bestätigt », il en portait
    //  `vorherB` avant — la difference, et elle seule, est ce que CE geste a
    //  ferme. A l interieur d une signature les cartes sont interchangeables
    //  (meme euro, meme jour, meme categorie, meme Vorschlag : voir `signatur`),
    //  donc rouvrir l une ou l autre rend le MEME monde. Les cartes que ✅
    //  portait deja ne sont jamais touchees.
    // ----------------------------------------------------------
    await schreibungenAbwarten(page, 240).catch(() => null);
    await warten(5000);
    const wieder = { gruppen: [], offenGeblieben: [], verwechselbar: [] };
    for (const gr of offeneGruppen.values()) {
      const inErledigt = async () => ((await kartenMitSignatur(page, SEK.erledigt, gr.sig)) || [])
        .filter((k) => statusVonChip(k.chipKlassen) === "bestaetigt").length;
      const jetzt = await inErledigt();
      // LE PLAFOND EST LA PHOTO, PAS LA DIFFERENCE. Huit profils ecrivent en
      // meme temps : si l un d eux confirme une carte de cette signature
      // pendant la manche, `jetzt - vorherB` compte SA decision en plus de la
      // notre, et rouvrir « la difference » defairait le geste d un autre. Ce
      // geste-ci ne peut avoir ferme, au plus, que les cartes que la photo
      // montrait OUVERTES : on ne rouvre jamais au-dela de ce nombre.
      const geschlossen = Math.min(gr.zahl, Math.max(0, jetzt - gr.vorherB));
      const eintrag = { titel: gr.titel, sig: gr.sig, teile: gr.teile, offenVorher: gr.zahl,
        bestaetigtVorher: gr.vorherB, bestaetigtNachher: jetzt, geschlossen, wiederGeoeffnet: 0,
        ...(jetzt - gr.vorherB > gr.zahl
          ? { hinweis: `✅ a gagne ${jetzt - gr.vorherB} carte(s) « bestätigt » de cette signature alors que la photo`
            + ` n en montrait que ${gr.zahl} ouvertes : un autre profil a decide pendant la manche, et la recette`
            + " ne defait pas son geste — elle ne rouvre que ce qu elle a pu fermer" }
          : {}) };
      // ET CE CAS-LA NE SE RAPPORTE PLUS DANS UN `hinweis` QUE PERSONNE NE LIT
      // SUR UNE LIGNE VERTE (23.09.2026). Le refus pose avant le geste ecarte
      // les signatures deja decidees AVANT la photo ; celui-ci attrape l autre
      // moitie du meme risque : un profil qui a confirme une carte de cette
      // signature PENDANT la manche. Le compte reste plafonne, mais le CHOIX
      // de la carte verte redevient un tirage, et `delete zuordnungen[id]`
      // emporterait le `zugeordnetVon` de cet autre profil. La recette ne peut
      // pas laisser les cartes fermees non plus : elle rouvre le compte qu elle
      // a ferme, et elle DIT que le choix n etait plus prouvable.
      if (jetzt - gr.vorherB > gr.zahl) {
        wieder.verwechselbar.push({ titel: gr.titel, teile: gr.teile, offenVorher: gr.zahl,
          bestaetigtVorher: gr.vorherB, bestaetigtNachher: jetzt });
      }
      for (let n = 0; n < geschlossen; n++) {
        const sollDanach = jetzt - 1 - n;
        const r = await mitNachlesen(page, SEK.erledigt, gr.sig, NUR_BESTAETIGT,
          (idx) => karteGesteAn(page, SEK.erledigt, idx, KARTE_GESTE.zuruecksetzen, { erwartet: gr.teile }));
        if (!r.ok) { eintrag.grund = r.grund; break; }
        const ab = await warteBis(inErledigt, (x) => x <= sollDanach, { sekunden: 90, pas: 1000 });
        if (!ab.ok) {
          // UN REFUS SE CITE MOT POUR MOT : sans le toast, ce rapport dirait
          // « rien ne s est passe » sans pouvoir dire pourquoi.
          eintrag.toasts = (await toastsHolen(page).catch(() => [])).map((t) => t.text);
          eintrag.grund = `la section ✅ porte toujours ${ab.letzte} carte(s) « bestätigt » de cette signature`
            + ` au lieu des ${sollDanach} attendues, 90 s apres « Zurücksetzen »`
            + (eintrag.toasts.length ? ` ; l ecran dit : « ${eintrag.toasts.join(" | ")} »` : "");
          break;
        }
        eintrag.wiederGeoeffnet += 1;
      }
      wieder.gruppen.push(eintrag);
      if (eintrag.wiederGeoeffnet < eintrag.geschlossen) wieder.offenGeblieben.push(eintrag);
    }
    const zuVielGeschlossen = wieder.offenGeblieben
      .reduce((s, e) => s + (e.geschlossen - e.wiederGeoeffnet), 0);

    if (!fertig.ok) {
      return { statut: "FAIL",
        lu: { frage: boite.letzte, vorherOffen, nachherOffen, vorherErledigt, nachherErledigt, toasts,
          wiederherstellung: wieder },
        grund: `la carte « ${POS_EINZELN} » n est pas passee en « bestätigt » dans la section ✅ 240 s apres « Alle Vorschläge annehmen »`
          + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "")
          + (zuVielGeschlossen
            ? ` — ET, EN PLUS, ${zuVielGeschlossen} Vorschlag/Vorschläge du monde VT2609 RESTENT fermes en`
              + ` « bestätigt » : ${wieder.offenGeblieben.map((e) => `« ${e.titel} » (${e.teile.betrag} · ${e.teile.datum}) : ${e.grund || "non rouvert"}`).join(" | ")}.`
              + " LE PUPITRE DOIT LES ROUVRIR A LA MAIN : Statistik › Kosten-Zuordnung › section"
              + " « ✅ BEREITS ZUGEORDNET » › carte › bouton « Zurücksetzen » (`button.btn.ghost` de `.st-actions`)."
            : "") };
    }
    if (zuVielGeschlossen) {
      // LE MONDE RESTE AMPUTE : des Vorschläge que des humains avaient laisses
      // ouverts portent desormais une decision au nom du Statistiker.
      return { statut: "FAIL",
        lu: { frage: boite.letzte, vorherOffen, nachherOffen, vorherErledigt, nachherErledigt,
          toasts: toasts.map((t) => t.text), wiederherstellung: wieder },
        grund: `le geste de masse a ete joue et relu, MAIS ${zuVielGeschlossen} Vorschlag/Vorschläge du monde VT2609`
          + " que ce geste a fermes n ont PAS pu etre rouverts : "
          + wieder.offenGeblieben.map((e) => `« ${e.titel} » (${e.teile.betrag} · ${e.teile.kategorie} · ${e.teile.datum} ;`
            + ` ${e.geschlossen - e.wiederGeoeffnet} sur ${e.geschlossen}) : ${e.grund || "non rouvert"}`).join(" | ")
          + ". Ils portent desormais une decision « bestätigt » au nom du Statistiker alors que des humains les"
          + " avaient laisses OUVERTS. LE PUPITRE DOIT LES ROUVRIR A LA MAIN : Statistik › Kosten-Zuordnung ›"
          + " section « ✅ BEREITS ZUGEORDNET » › la carte nommee ci-dessus › bouton « Zurücksetzen »"
          + " (`button.btn.ghost` de la rangee `.st-actions`)." };
    }
    if (wieder.verwechselbar.length) {
      return { statut: "FAIL",
        lu: { frage: boite.letzte, vorherOffen, nachherOffen, vorherErledigt, nachherErledigt,
          toasts: toasts.map((t) => t.text), wiederherstellung: wieder },
        grund: `le geste de masse a ete joue, relu, et le bon NOMBRE de Vorschläge a ete rouvert, MAIS pour`
          + ` ${wieder.verwechselbar.length} signature(s) le CHOIX de la carte rouverte n etait plus prouvable : `
          + wieder.verwechselbar.map((e) => `« ${e.titel} » (${e.teile.betrag} · ${e.teile.datum} : ✅ en portait`
            + ` ${e.bestaetigtVorher} avant, ${e.bestaetigtNachher} apres, pour ${e.offenVorher} carte(s) ouverte(s)`
            + " sur la photo)").join(" | ")
          + ". Un autre profil a confirme une carte de cette signature PENDANT la manche, et l ecran ne montre"
          + " ni l auteur ni la date d une Zuordnung : rouvrir une carte verte (`delete zuordnungen[id]`) a pu"
          + " effacer SA decision — son `zugeordnetVon` et son `zugeordnetAm` — au lieu de la notre. LE PUPITRE"
          + " DOIT RELIRE CES POSITIONS DANS LE VERLAUF (domaine « statistik », action"
          + " « kosten_zuordnung ») et reposer la decision de son auteur dans Statistik › Kosten-Zuordnung." };
    }

    // L ANCRE RETIRE SA PROPRE POSITION (REGLE 4) : le retrait etait delegue a
    // l etape 4 de `statistiker-alle-zuruecksetzen`, qui ne se joue plus.
    const wegPos = await positionEntfernen(page, o, POS_EINZELN);
    if (!wegPos.ok) {
      return { statut: "FAIL",
        lu: { frage: boite.letzte, vorherOffen, nachherOffen, vorherErledigt, nachherErledigt,
          toasts: toasts.map((t) => t.text), wiederherstellung: wieder,
          aufraeumen: { position: { ok: false, grund: wegPos.grund } } },
        grund: `le geste de masse a ete joue, relu, et tous les Vorschläge fermes ont ete rouverts, MAIS la`
          + ` position d essai « ${POS_EINZELN} » (${POS_BETRAG},00 €, categorie Verwaltung, date ${tagVon(g)},`
          + ` Baustelle « ${BS_VORSCHLAG} ») RESTE dans le monde VT2609 et fausse la Rentabilität de cette`
          + ` Baustelle tant qu elle y est. Le retrait a echoue : ${wegPos.grund}.`
          + " LE PUPITRE DOIT LA SUPPRIMER A LA MAIN : Statistik › Kostenmodell › section « 📋 EIGENE KOSTEN »"
          + " › carte de la position › bouton « Löschen » (`button.btn.ghost` de la rangee `.st-actions`)"
          + " › motif obligatoire." };
    }

    return { statut: "PASS", lu: {
      frage: boite.letzte,
      zeugenkarte: { titel: fertig.letzte.karte.titel, chip: fertig.letzte.karte.chip,
        klassen: fertig.letzte.karte.chipKlassen, sektion: "✅" },
      offenVorher: vorherOffen ? vorherOffen.zahl : null,
      offenNachher: nachherOffen ? nachherOffen.zahl : null,
      erledigtVorher: vorherErledigt ? vorherErledigt.zahl : null,
      erledigtNachher: nachherErledigt ? nachherErledigt.zahl : null,
      // LA PORTE DE RETOUR, CONSTATEE AVANT LE GESTE (REGLE 2) : une carte
      // deja decidee montrait « Zurücksetzen » rendu et ouvert.
      rueckwegVorAbGeprueft: tuerZeuge
        ? { karte: kurzTitel(tuerZeuge.titel), knopf: tuerZeuge.zurueckKnopf }
        : { karte: null, hinweis: "la file ouverte ne portait que les positions fabriquees par ce lot : aucun objet de la campagne n a ete referme" },
      // LA REMISE EN ETAT, RELUE, ET C EST D ELLE QUE DEPEND CE VERT.
      wiederherstellung: {
        signaturGruppen: offeneGruppen.size,
        geschlossen: wieder.gruppen.reduce((s, e) => s + e.geschlossen, 0),
        wiederGeoeffnet: wieder.gruppen.reduce((s, e) => s + e.wiederGeoeffnet, 0),
        offenGeblieben: [],
        vollstaendig: true,
        gruppen: wieder.gruppen.map((e) => ({ titel: e.titel, teile: e.teile, offenVorher: e.offenVorher,
          geschlossen: e.geschlossen, wiederGeoeffnet: e.wiederGeoeffnet })),
      },
      // Le toast CHIFFRE les positions d un mois clos qui ont ete SAUTEES :
      // la fiche l annonce, et c est une mesure honnete, pas un defaut. Le
      // toast de « Alle Vorschläge annehmen » a la meme forme que celui de la
      // remise a zero (`grep -n "Alle Vorschläge übernommen" src/modules/statistik/components/StatistikBereich.jsx`) :
      // on lit ses NOMBRES, pas son mot allemand (voir `porteGesagt`).
      toasts: toasts.map((t) => t.text),
      uebersprungen: porteGesagt(toasts).gesperrt,
      // LE MONDE NE GARDE RIEN DE CE LOT : la position d essai est retiree ici
      // meme, par l ancre qui l a posee, et ce vert en depend.
      zurueckgelassen: { position: null,
        was: `« ${POS_EINZELN} » a ete retiree de 📋 EIGENE KOSTEN par cette ancre meme`
          + (wegPos.schon_weg ? " (elle n y etait deja plus)" : "") },
      gewartet_s: fertig.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S152 · Kosten-Zuordnung › Auswahl ablehnen → Pauschal-Umlage.
  //  Fiche : cocher des positions (optionnel), puis « 🚫 Auswahl ablehnen →
  //  pauschal (N) » ou « 🚫 Alle ablehnen → pauschal (N) ». La question est
  //  `gefahr:true` et le MOTIF est OBLIGATOIRE — l argent quitte la Baustelle
  //  proposee. La porte `zuordnungenEntscheiden` redemande le motif, filtre
  //  le mois clos position par position et pose une cloche vers
  //  « dispo:statistiker ».
  //
  //  LA RECETTE JOUE LA BRANCHE « AUSWAHL », ET C EST UN CHOIX. Les cases a
  //  cocher n ouvrent aucun droit neuf : elles RETRECISSENT le lot
  //  (StatistikBereich.jsx l.371-381). « Alle ablehnen » enverrait a la
  //  Pauschal-Umlage tous les couts encore ouverts de la campagne, dont
  //  aucun n appartient a ce lot. La selection d UNE position fabriquee
  //  prouve exactement la meme porte, et le lot rend le monde comme il l a
  //  trouve. Les deux boutons sont neanmoins LUS et rapportes.
  // ----------------------------------------------------------
  "statistiker-masse-ablehnen": async (page, o, g) => {
    await anfangLot(page);
    const pos = await positionSichern(page, o, g, POS_MASSE);
    if (!pos.ok) return { statut: pos.art || "FAIL", lu: pos.lu || null, grund: pos.grund };

    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    let offen = await warteBis(() => karteVon(page, SEK.vorschlaege, POS_MASSE), (x) => !!x.karte, { sekunden: 45 });
    if (!offen.ok) {
      const erl = await karteVon(page, SEK.erledigt, POS_MASSE);
      if (!erl.karte) {
        return { statut: "FAIL", grund: `la position « ${POS_MASSE} » n apparait dans aucune des deux sections de la Kosten-Zuordnung` };
      }
      const zu = await karteGeste(page, SEK.erledigt, POS_MASSE, KARTE_GESTE.zuruecksetzen);
      if (!zu.ok) return { statut: "BLOCKED", lu: { karte: erl.karte }, grund: `la carte de masse est deja decidee et ne se repose pas : ${zu.grund}` };
      offen = await warteBis(() => karteVon(page, SEK.vorschlaege, POS_MASSE), (x) => !!x.karte, { sekunden: 45 });
      if (!offen.ok) return { statut: "BLOCKED", grund: "la carte de masse ne revient pas dans la file des Vorschläge" };
    }

    const leisteOhne = await massenLeiste(page);
    if (!leisteOhne || !leisteOhne.da) {
      return { statut: "BLOCKED", lu: { leiste: leisteOhne },
        grund: "la barre des gestes de masse (.st-massen) n est pas rendue : aucun Vorschlag ouvert, ou domaine « kosten » refuse" };
    }

    // COCHER — la case n est offerte qu a qui a le droit d ecrire.
    const wahl = await karteWaehlen(page, POS_MASSE, true);
    if (!wahl.ok) return { statut: "BLOCKED", lu: { leiste: leisteOhne }, grund: wahl.grund };
    await warten(600);
    const leisteMit = await massenLeiste(page);
    if (!leisteMit || !leisteMit.da || leisteMit.warn.length < 2) {
      await karteWaehlen(page, POS_MASSE, false);
      return { statut: "FAIL", lu: { leisteOhne, leisteMit },
        grund: "la case cochee n a pas fait apparaitre les deux gestes de la SELECTION (« Auswahl übernehmen » / « Auswahl ablehnen ») dans la barre de masse" };
    }

    // `warn[1]` = « Auswahl ablehnen → pauschal » (l ordre du JSX, jamais un
    // libelle traduit).
    // 23.09.2026 — LE BOUTON DIT COMBIEN IL EMPORTE, ET PERSONNE NE LE LISAIT.
    // La recette constatait `leisteMit.warn.length >= 2` (les deux gestes de
    // selection sont apparus) et cliquait. Or le nombre du libelle vient de
    // `gewaehlt.length`, un etat LOCAL du composant : une carte du monde
    // cochee par un passage precedent sans rechargement serait partie a la
    // Pauschal-Umlage avec la notre, sans photo et sans remise en etat
    // prevue. On exige donc UNE position — la notre — dans le meme evaluate
    // que le clic.
    const klick = await massenKlick(page, "warn", 1, 1);
    if (!klick.ok) { await karteWaehlen(page, POS_MASSE, false); return { statut: "BLOCKED", lu: { leisteMit }, grund: klick.grund }; }
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      await karteWaehlen(page, POS_MASSE, false);
      return { statut: "FAIL", lu: { leisteMit }, grund: "« Auswahl ablehnen → pauschal » n a ouvert aucune boite de confirmation" };
    }
    if (!boite.letzte.hatEingabe) {
      await frageAbbrechen(page);
      await karteWaehlen(page, POS_MASSE, false);
      return { statut: "FAIL", lu: { frage: boite.letzte },
        grund: "la boite de « Ablehnen → pauschal » ne demande AUCUN motif : la fiche et la porte l exigent tous deux"
          + " (ancre : `grep -n \"async zuordnungenEntscheiden\" src/modules/statistik/repository.js`)" };
    }
    const ja = await frageBestaetigen(page, GRUND("Auswahl ablehnen → Pauschal-Umlage", "statistiker-masse-ablehnen"));
    if (!ja.ok) { await frageAbbrechen(page); await karteWaehlen(page, POS_MASSE, false); return { statut: "FAIL", lu: { frage: boite.letzte }, grund: ja.grund }; }

    const abgelehnt = await warteBis(
      () => karteVon(page, SEK.erledigt, POS_MASSE),
      (x) => !!x.karte && statusVonChip(x.karte.chipKlassen) === "abgelehnt",
      { sekunden: 90, pas: 1200 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!abgelehnt.ok) {
      return { statut: "FAIL", lu: { frage: boite.letzte, letzte: abgelehnt.letzte.karte, toasts },
        grund: `la carte « ${POS_MASSE} » ne porte pas la pastille « abgelehnt (pauschal) » 90 s apres le geste de masse`
          + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") };
    }

    // REMISE EN ETAT : la position repart en Vorschlag ouvert.
    // 23.09.2026 — `wieder.ok` ETAIT CALCULE ET N ENTRAIT DANS AUCUN PREDICAT.
    // Il n allait que dans `lu.wiederOffen`, et le `statut: "PASS"` etait
    // ecrit en dur juste en dessous : la position d essai pouvait rester
    // « abgelehnt → Pauschal-Umlage » dans la file du monde sans un seul mot
    // d avertissement. Un PASS depend desormais de ce retour relu (REGLE 1).
    const zurueck = await karteGeste(page, SEK.erledigt, POS_MASSE, KARTE_GESTE.zuruecksetzen);
    const wieder = zurueck.ok
      ? await warteBis(() => karteVon(page, SEK.vorschlaege, POS_MASSE), (x) => !!x.karte, { sekunden: 60 })
      : { ok: false, letzte: null, grund: zurueck.grund };
    if (!wieder.ok) {
      const refus = (await toastsHolen(page).catch(() => [])).map((t) => t.text);
      // La case reste cochee sur une carte qui n est pas revenue : on essaie
      // quand meme, et on le dit si ca ne prend pas.
      const decoche = await karteWaehlen(page, POS_MASSE, false).catch(() => ({ ok: false, grund: "carte absente de la file ouverte" }));
      return { statut: "FAIL",
        lu: { frage: boite.letzte, pastille: { text: abgelehnt.letzte.karte.chip, klassen: abgelehnt.letzte.karte.chipKlassen },
          aufraeumen: { ok: false, grund: zurueck.ok ? "la carte n est pas revenue dans 📥 en 60 s" : zurueck.grund },
          auswahlGeloescht: !!decoche.ok, toasts: toasts.map((t) => t.text), refusNachher: refus },
        grund: `le refus de masse a ete joue et relu, MAIS la position « ${POS_MASSE} » (${POS_BETRAG},00 €,`
          + ` categorie Verwaltung, date ${tagVon(g)}) RESTE decidee « abgelehnt → Pauschal-Umlage » :`
          + ` son euro ne va plus a « ${BS_VORSCHLAG} » mais a la Pauschal-Umlage.`
          + ` La remise en etat a echoue : ${zurueck.ok ? "la carte n est pas revenue dans la file des Vorschläge 60 s apres « Zurücksetzen »" : zurueck.grund}`
          + (refus.length ? ` ; l ecran dit : « ${refus.join(" | ")} »` : "")
          + ". LE PUPITRE DOIT LA REPARER A LA MAIN : Statistik › Kosten-Zuordnung › section"
          + ` « ✅ BEREITS ZUGEORDNET » › carte « ${POS_MASSE} » › bouton « Zurücksetzen »`
          + " (`button.btn.ghost` de la rangee `.st-actions`) ; la position elle-meme se retire ensuite"
          + " depuis Statistik › Kostenmodell › section « 📋 EIGENE KOSTEN » › « Löschen »." };
    }
    // LA CASE RESTAIT COCHEE SUR LE CHEMIN VERT. `karteWaehlen(…, false)` etait
    // appele sur TOUS les chemins d echec et sur aucun chemin de reussite : la
    // carte revenait dans 📥 avec sa selection, et le geste de masse suivant
    // (ou un humain) l aurait emportee sans le vouloir. On decoche ici, une
    // fois la carte revenue — avant, elle n est pas dans la section 📥 que
    // `karteWaehlen` interroge.
    const decoche = await karteWaehlen(page, POS_MASSE, false).catch(() => ({ ok: false, grund: "la case n a pas ete relue" }));

    // CHAQUE ANCRE RETIRE CE QU ELLE A POSE (23.09.2026, REGLE 4). Le retrait
    // de la position d essai etait delegue a l etape 4 de
    // `statistiker-alle-zuruecksetzen` — et cette ancre-la a une dizaine de
    // sorties BLOCKED avant d y arriver, le conducteur ne rejouant que les
    // non-PASS. Rien ne garantissait donc que quiconque nettoie : une position
    // de cout de 1,00 € restait sur une Baustelle REELLE et faussait sa
    // Rentabilität. Ce lot retire desormais la sienne, ici, et le verdict en
    // depend : un vert qui laisse un euro sur un chantier du monde ne vaut rien.
    const weg = await positionEntfernen(page, o, POS_MASSE);
    if (!weg.ok) {
      return { statut: "FAIL",
        lu: { position: POS_MASSE, frage: boite.letzte,
          pastille: { text: abgelehnt.letzte.karte.chip, klassen: abgelehnt.letzte.karte.chipKlassen },
          aufraeumen: { karteWiederOffen: true, auswahlGeloescht: !!decoche.ok, position: { ok: false, grund: weg.grund } },
          toasts: toasts.map((t) => t.text) },
        grund: `le refus de masse a ete joue, relu, et la carte est revenue en Vorschlag ouvert, MAIS la position`
          + ` d essai « ${POS_MASSE} » (${POS_BETRAG},00 €, categorie Verwaltung, date ${tagVon(g)}, Baustelle`
          + ` « ${BS_VORSCHLAG} ») RESTE dans le monde VT2609 et fausse la Rentabilität de cette Baustelle`
          + ` tant qu elle y est. Le retrait a echoue : ${weg.grund}.`
          + " LE PUPITRE DOIT LA SUPPRIMER A LA MAIN : Statistik › Kostenmodell › section « 📋 EIGENE KOSTEN »"
          + " › carte de la position › bouton « Löschen » (`button.btn.ghost` de la rangee `.st-actions`)"
          + " › motif obligatoire." };
    }

    return { statut: "PASS", lu: {
      position: POS_MASSE,
      leisteOhneAuswahl: leisteOhne,
      leisteMitAuswahl: leisteMit,
      // Les deux branches du titre de la fiche sont LUES ; une seule est
      // jouee, et le rapport dit laquelle et pourquoi.
      knopfAlleAblehnen: leisteMit.warn[0] ? leisteMit.warn[0].text : null,
      knopfAuswahlAblehnen: leisteMit.warn[1] ? leisteMit.warn[1].text : null,
      gespielt: "Auswahl ablehnen → pauschal (1 Position)",
      frage: boite.letzte,
      motivPflicht: !!boite.letzte.hatEingabe,
      pastille: { text: abgelehnt.letzte.karte.chip, klassen: abgelehnt.letzte.karte.chipKlassen },
      zielzeile: abgelehnt.letzte.karte.zielzeile,
      toasts: toasts.map((t) => t.text),
      // La remise en etat est RELUE, et c est d elle que depend ce vert.
      aufraeumen: { ok: true, was: `« ${POS_MASSE} » revenue dans 📥 en Vorschlag ouvert`,
        auswahlGeloescht: !!decoche.ok,
        auswahlGrund: decoche.ok ? null : decoche.grund },
      // LE MONDE NE GARDE RIEN DE CE LOT : la position d essai est retiree ici
      // meme, par l ancre qui l a posee, et ce vert en depend.
      zurueckgelassen: { position: null,
        was: `« ${POS_MASSE} » a ete retiree de 📋 EIGENE KOSTEN par cette ancre meme`
          + (weg.schon_weg ? " (elle n y etait deja plus)" : "") },
      wiederOffen: wieder.ok,
      gewartet_s: abgelehnt.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S152 · Kosten-Zuordnung › Alle Zuordnungen zurücksetzen.
  //  Fiche : « ↩ Alle Zuordnungen zurücksetzen (N) » dans la section ✅, une
  //  question `gefahr:true` qui nomme le nombre de positions ET la somme en
  //  euros qui quittera son chantier, motif obligatoire ; la porte
  //  `zuordnungenZuruecksetzen` filtre le mois clos position par position et
  //  pose une cloche vers « dispo:statistiker ».
  //
  //  C EST LE SEUL GESTE DU LOT QUI DEPLACE VRAIMENT DE L ARGENT DU MONDE, et
  //  l application n en offre AUCUNE variante sur une selection. Une position
  //  qui etait « bestaetigt », « manuell » ou « abgelehnt » revient a son
  //  Vorschlag automatique : la ou un humain avait pose une cible a la main,
  //  l argent repart ailleurs.
  //
  //  23.09.2026 — ET « DEFAIRE PUIS REFAIRE » N EST PAS UN RETOUR : C EST UNE
  //  DESTRUCTION. La recette ci-dessous defaisait les dix-sept decisions de la
  //  campagne puis les reposait une par une, et se declarait verte quand le
  //  compte tombait juste. Or le compte ne mesure pas ce que le refaire ECRIT.
  //  `zuordnungenZuruecksetzen` fait `delete zuordnungen[id]` : le
  //  `zugeordnetVon`, le `zugeordnetAm` et le `ts` de chaque decision sont
  //  detruits des le premier geste. Et la porte de retour, `zuordnungSetzen`,
  //  ne les rend pas — elle en ECRIT de neufs :
  //  `{ status, baustelle, ts: new Date().toISOString(), ...herkunftFelder(akteur) }`
  //  (ancres : `grep -n "async zuordnungSetzen" src/modules/statistik/repository.js`
  //  et `grep -n "export function herkunftFelder" src/lib/herkunft.js`). Apres
  //  un tour « reussi », TOUTES les decisions de la campagne portent le nom du
  //  Statistiker et la date de la manche, plus deux lignes de Verlauf chacune.
  //  Le predicat de reprise, `passtZuEntscheidung`, ne regarde que le statut et
  //  la cible : la perte lui est structurellement invisible — comme elle l est
  //  a l ecran, ou la carte ne montre ni auteur ni date de decision
  //  (`grep -n "zugeordnetVon" src/modules/statistik/components/StatistikBereich.jsx`
  //  ne rend rien).
  //  LE GESTE NE SE JOUE DONC PLUS DES QUE ✅ PORTE UNE DECISION DU MONDE :
  //  refus AVANT le premier clic, precondition nommee. Il reste joue — et tout
  //  ce qui suit reste vrai — quand ✅ ne porte QUE les positions fabriquees et
  //  marquees par ce lot, c est-a-dire quand le geste global ne peut emporter
  //  que ses propres objets. Ne pas chercher a rendre cette ancre verte :
  //  chercher a la rendre VRAIE (voir docs/AUTOPILOT/VT2609/BE-BEFUNDE/offene-anker.json).
  //  Quand elle joue, la recette fait, dans l ordre :
  //   1. la PHOTO des DEUX files — celle des decisions (SIGNATURE : titre,
  //      montant, categorie, date, source, Vorschlag ; plus la pastille et la
  //      cible nommee apres la fleche) ET celle des Vorschläge encore
  //      ouverts, qui devront rester ouverts. Puis QUATRE refus avant tout
  //      clic : une signature incomplete (montant ou date non lus), deux
  //      cartes rigoureusement identiques a l ecran portant des decisions
  //      DIFFERENTES, une pastille dont la classe ne dit aucun statut, ou une
  //      cible manuelle que le selecteur de Baustelle ne propose pas rendent
  //      BLOCKED. La liste des noms proposes est lue en ouvrant le mode
  //      manuel d UNE carte — visee par sa PLACE, identite verifiee — et en
  //      l ANNULANT : `setManuell` est un etat local, ce geste n ecrit rien
  //      (StatistikBereich.jsx l.591) ;
  //      LE TITRE SEUL NE DESIGNE RIEN. C est ce que le second tour a mesure
  //      le 17.09 (« 17 decision(s) portent un titre que la recette ne
  //      saurait pas viser sans ambiguite ») : le monde VT2609 porte trois
  //      « Leasingrate Oktober » et HUIT « Kfz-Versicherung Q4 », une par
  //      vehicule, et la carte ne montre jamais le vehicule (ancre :
  //      `grep -n "kf-item-t" src/modules/statistik/components/StatistikBereich.jsx`
  //      n affiche que `kostenPositionLabel`, logic.js, qui rend la
  //      `bezeichnung` nue — a une reserve pres, sans effet sur les couts du
  //      Fuhrpark : ce label ajoute ` [quelle]` quand `kp.abgeleitet` est
  //      vrai, et aucun cout de Fuhrpark ne l est). Le refus etait juste ;
  //      c est la CLE qui etait fausse ;
  //   2. le geste lui-meme, et sa relecture : la section ✅ se vide (ou ne
  //      garde que les positions d un mois clos, nommees par le toast) et les
  //      cartes reviennent dans 📥 avec une pastille GRISE ;
  //   3. la REMISE EN ETAT, CARTE PAR CARTE et dans le statut photographie,
  //      par groupe de signature et PAR COMPTE — dans un groupe les cartes
  //      portent le meme euro, le meme jour, la meme categorie et le meme
  //      Vorschlag : reposer la decision sur l une ou sur l autre laisse le
  //      monde identique pour tout ce qui lit de l argent, et le refus 1a a
  //      deja ecarte le cas ou ce ne serait pas vrai. Ce qui est RESTE decide
  //      dans ✅ (mois clos saute par la porte, repository.js l.293-296) est
  //      compte d abord et n est PAS repose : ce serait une decision de plus.
  //      Aucun bouton de masse : « ⚡ Alle Vorschläge annehmen » boucle sur
  //      TOUT ce qui est ouvert (l.415-439) et confirmerait aussi les
  //      Vorschläge que des humains avaient laisses ouverts, sans qu aucune
  //      photo permette de les rouvrir. Les cartes photographiees ouvertes ne
  //      recoivent donc AUCUN geste, et sont listees telles quelles dans
  //      `lu.wiederherstellung.unberuehrtGelassen`. Ce qui n a pas pu etre
  //      repose est NOMME dans `offenGeblieben`, jamais tu ;
  //   4. le RETRAIT des deux positions fabriquees par ce lot.
  // ----------------------------------------------------------
  "statistiker-alle-zuruecksetzen": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.zuordnung);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    // Le bouton n existe que si AU MOINS une position est decidee. Les deux
    // ancres qui precedent en laissent ; jouee seule, l ancre s en fabrique
    // une, sans jamais toucher a un cout du monde.
    let erledigt = await sektionLesen(page, SEK.erledigt);
    if (!erledigt) return { statut: "BLOCKED", grund: "la section ✅ BEREITS ZUGEORDNET n est pas rendue sur l ecran Kosten-Zuordnung" };
    // Ce que CETTE ancre a pose elle-meme, et qu elle devra retirer sur tous
    // ses chemins de sortie (REGLE 4 : personne d autre ne le fera).
    let selbstGelegt = false;
    if (!erledigt.zahl) {
      const pos = await positionSichern(page, o, g, POS_EINZELN);
      if (!pos.ok) return { statut: "BLOCKED", grund: `aucune decision a defaire, et la position d essai ne se fabrique pas : ${pos.grund}` };
      selbstGelegt = true;
      const auf2 = await zumSchirm(page, o, SCHIRM.zuordnung);
      if (!auf2.ok) return { statut: "BLOCKED", grund: auf2.grund };
      const off = await warteBis(() => karteVon(page, SEK.vorschlaege, POS_EINZELN), (x) => !!x.karte, { sekunden: 45 });
      if (off.ok) {
        await karteGeste(page, SEK.vorschlaege, POS_EINZELN, KARTE_GESTE.annehmen);
        await warteBis(() => karteVon(page, SEK.erledigt, POS_EINZELN), (x) => !!x.karte, { sekunden: 60 });
      }
      erledigt = await sektionLesen(page, SEK.erledigt);
      if (!erledigt || !erledigt.zahl) {
        return { statut: "BLOCKED",
          grund: "aucune Zuordnung decidee : le bouton « ↩ Alle Zuordnungen zurücksetzen » n existe pas a l ecran" };
      }
    }

    // 1. LA PHOTO — LES DEUX FILES, ET LA PREUVE QU ON SAURA TOUT REPOSER.
    const foto = await kartenLesen(page, SEK.erledigt);
    const fotoOffen = await kartenLesen(page, SEK.vorschlaege);
    if (!foto || !fotoOffen) {
      return { statut: "BLOCKED", lu: { erledigt, erledigtLesbar: !!foto, offenLesbar: !!fotoOffen },
        grund: "l une des deux files de la Kosten-Zuordnung ne se lit pas : sans la photo des DEUX sections,"
          + " le geste defait des decisions que la recette ne saurait pas distinguer des Vorschläge deja ouverts" };
    }
    const kurz = kurzTitel;
    // La photo porte desormais la SIGNATURE de chaque carte, pas son titre :
    // le titre seul ne designe rien (voir `signatur`, plus haut).
    const zuRetten = foto.map((k) => ({ titel: kurz(k.titel), sig: signatur(k), teile: signaturTeile(k),
      betrag: k.betrag, datum: k.datum, kategorie: k.kategorie, quelle: k.quelle, chip: k.chip,
      index: k.i, status: statusVonChip(k.chipKlassen), ziel: k.nachPfeil }));
    const offenVorher = await sektionLesen(page, SEK.vorschlaege);
    // 24.09.2026 — SEQUENCE FINALE (JOSAN_V10_SCHLUSSSEQUENZ=spielen) : les
    // refus qui suivent protegent `zugeordnetVon`/`zugeordnetAm`/`ts` des
    // decisions du monde, que « defaire puis refaire » remplacerait. Dans la
    // fenetre photo A → restauration de A, `state:statistik` (STATE_KEYS) est
    // rendu entier : le geste GLOBAL se joue pour de vrai, SANS la remise en
    // etat carte par carte — la remise en etat, c est la restauration. Voir
    // `zuruecksetzenImFenster` en fin de fichier.
    if (SCHLUSS_PHASE === "spielen") return zuruecksetzenImFenster(page, o, { erledigt, offenVorher, zuRetten, selbstGelegt });

    // 1—. LE REFUS QUI PRECEDE TOUS LES AUTRES : CE GESTE NE SE JOUE PAS SUR
    //     UNE DECISION DU MONDE (23.09.2026). Voir l en-tete : le geste
    //     detruit `zugeordnetVon`/`zugeordnetAm`/`ts` et la seule porte de
    //     retour en ECRIT de neufs. Le refus est pose ICI, avant les lectures
    //     de 1a/1b/1c et avant le premier clic — 1c ouvre le mode manuel d une
    //     carte, et meme un etat local ne se touche pas sur un geste qu on ne
    //     jouera pas.
    const eigenePosition = (t) => {
      const s = kurz(t);
      return s.includes(POS_EINZELN) || s.includes(POS_MASSE);
    };
    const fremdEntschieden = zuRetten.filter((d) => !eigenePosition(d.titel));
    if (fremdEntschieden.length) {
      // Si l ancre avait fabrique sa propre position (✅ etait vide a
      // l arrivee), elle la retire ici : elle ne delegue son menage a personne.
      const selbstWeg = selbstGelegt
        ? await positionEntfernen(page, o, POS_EINZELN).catch((e) => ({ ok: false, grund: String((e && e.message) || e) }))
        : null;
      return { statut: "BLOCKED",
        lu: { entschieden: zuRetten.length, davonAusDerWelt: fremdEntschieden.length,
          eigenePositionen: zuRetten.length - fremdEntschieden.length,
          betroffene: fremdEntschieden.slice(0, 5).map((d) => ({ titel: d.titel, chip: d.chip, ziel: d.ziel,
            betrag: d.betrag, datum: d.datum })),
          selbstGelegtePositionEntfernt: selbstWeg ? !!selbstWeg.ok : null,
          selbstGelegteGrund: selbstWeg && !selbstWeg.ok ? selbstWeg.grund : null },
        grund: `« ↩ Alle Zuordnungen zurücksetzen » emporterait les ${zuRetten.length} decision(s) que porte la`
          + ` section ✅, dont ${fremdEntschieden.length} appartiennent au monde VT2609 (par exemple`
          + ` ${fremdEntschieden.slice(0, 3).map((d) => `« ${d.titel} » · ${d.betrag || "—"} · ${d.chip}${d.ziel ? " → " + d.ziel : ""}`).join(" ; ")})`
          + " — le geste est GLOBAL, l application n offre aucune variante sur une selection."
          + " (a) CE QUE LE RETOUR ECRIRAIT DE NEUF, CHAMP PAR CHAMP : defaire fait"
          + " `delete zuordnungen[kostenId]` (`zuordnungenZuruecksetzen`), ce qui DETRUIT `zugeordnetVon`,"
          + " `zugeordnetAm` et `ts` de chaque decision ; refaire passe par `zuordnungSetzen`, qui compose"
          + " `{ status, baustelle, ts: new Date().toISOString(), ...herkunftFelder(akteur) }` : `zugeordnetVon`"
          + " deviendrait le compte de cette sonde, `zugeordnetAm` et `ts` le jour de la manche, et chaque"
          + " position gagnerait deux lignes de Verlauf (`kosten_zuordnung`) plus la ligne de recapitulatif du"
          + " geste de masse. L objet ne serait pas revenu : sa memoire aurait ete remplacee — et ni la recette"
          + " (`passtZuEntscheidung` ne lit que le statut et la cible) ni l ecran (la carte ne montre ni auteur"
          + " ni date) ne pourraient le constater."
          + " (b) PRECONDITION POUR QUE LE GESTE SE JOUE : la section ✅ ne porte QUE des decisions posees par"
          + " CE lot sur ses propres positions marquees (« BE-ST1 Zuordnung », « BE-ST1 Masse ») — alors le"
          + " geste global n emporte que des objets fabriques ici, et les reposer avec l horodatage du jour ne"
          + " remplace la memoire de personne."
          + " (c) QUI POSERAIT CETTE PRECONDITION : aucun profil de la campagne ne le peut sans detruire ce"
          + " qu il faut preserver — c est le pupitre (compte `master`) sur un monde ou aucune decision de"
          + " Zuordnung n a encore ete prise (sortie d usine du staging, ou lot joue avant la campagne). A"
          + " defaut, c est une decision de conception pour le propriétaire : un « Auswahl zurücksetzen » sur les"
          + " cases a cocher, comme en ont deja les deux gestes de refus, rendrait cette fonction jouable sans"
          + " toucher au monde. Aucun geste n a ete pose."
          + (selbstWeg && !selbstWeg.ok
            ? ` ATTENTION : la position d essai « ${POS_EINZELN} » fabriquee par cette ancre n a pas pu etre`
              + ` retiree (${selbstWeg.grund}) — a supprimer depuis Statistik › Kostenmodell › section`
              + " « 📋 EIGENE KOSTEN » › « Löschen »."
            : "") };
    }

    // A PARTIR D ICI, ✅ NE PORTE QUE LES POSITIONS DE CE LOT — le refus
    // ci-dessus l a etabli. C est donc a CETTE ancre de les retirer sur TOUS
    // ses chemins de sortie, et non a une voisine qui pourrait ne jamais se
    // jouer : le conducteur ne rejoue que les non-PASS (REGLE 4). Le chemin
    // vert a son etape 4, dont le verdict depend ; pour tous les autres, le
    // retrait est TENTE et son resultat DIT dans `lu.aufgeraeumt`, sans
    // changer un verdict deja prononce.
    // `eigeneKostenLoeschen` emporte aussi la Zuordnung liee (« Retire aussi
    // une eventuelle decision de Zuordnung liee (pas d orphelin) », ancre :
    // `grep -n "async eigeneKostenLoeschen" src/modules/statistik/repository.js`) :
    // retirer la position suffit a rendre le monde net.
    const schluss = async (res) => {
      const rest = {};
      for (const bez of [POS_EINZELN, POS_MASSE]) {
        const w = await positionEntfernen(page, o, bez)
          .catch((e) => ({ ok: false, grund: String((e && e.message) || e) }));
        rest[bez] = w.ok ? (w.schon_weg ? "n existait pas" : "retiree") : `non retiree : ${w.grund}`;
      }
      return { ...res, lu: { ...(res.lu || {}), aufgeraeumt: rest } };
    };

    // 1a. CE QUI NE SE REPOSE PAS, ET CE QUI SE REPOSE PAR COMPTE.
    //     ANCIENNE REGLE (17.09, second tour) : « un titre qui attrape plus
    //     d une carte ferait reposer la decision sur la mauvaise » — et les
    //     17 decisions du monde tombaient toutes dedans, parce que le monde
    //     VT2609 porte trois « Leasingrate Oktober » et neuf
    //     « Kfz-Versicherung Q4 ». Le refus etait juste ; la CLE etait
    //     fausse. Deux cartes ne se confondent que si leurs SIX morceaux
    //     concordent — et alors elles portent le meme euro, le meme jour, la
    //     meme categorie et le meme Vorschlag : reposer un « bestätigt » sur
    //     l une ou sur l autre laisse le monde IDENTIQUE pour tout ce qui lit
    //     de l argent (`effektiveZuordnung`, logic.js l.381-406 ; `buildGeld`
    //     ne connait que betrag/datum/kategorie/Baustelle). La recette repose
    //     donc PAR COMPTE a l interieur d un groupe de signature.
    //     DEUX REFUS RESTENT :
    //      · une signature incomplete (montant ou date non lus) — on ne
    //        saurait plus retrouver la carte apres le geste ;
    //      · un groupe de signature dont les decisions ne partagent PAS le
    //        meme statut et la meme cible : la, le choix de la carte compte
    //        (l une irait en B02, l autre en B05), et on ne joue pas un
    //        deplacement d argent a pile ou face.
    const unlesbar = foto.filter((k) => !signaturVollstaendig(k)).map((k) => kurz(k.titel));
    if (unlesbar.length) {
      return schluss({ statut: "BLOCKED", lu: { erledigt, unlesbar, entschieden: zuRetten.length },
        grund: `${unlesbar.length} decision(s) n exposent pas assez de la carte pour etre retrouvees apres le geste`
          + ` (l un des six morceaux qui forment la signature — titre, montant, categorie, date, source, Vorschlag —`
          + ` n est pas lu, ou la carte ne rend pas ses quatre lignes et sa ligne de cible :`
          + ` « ${unlesbar.slice(0, 3).join(" » ; « ")} ») : defaire sans pouvoir reposer est exclu` });
    }
    /** Les decisions rangees par signature — l ordre de la photo est garde. */
    const gruppen = new Map();
    for (const d of zuRetten) {
      if (!gruppen.has(d.sig)) gruppen.set(d.sig, { sig: d.sig, teile: d.teile, titel: d.titel, decisions: [] });
      gruppen.get(d.sig).decisions.push(d);
    }
    const geteilt = [...gruppen.values()].filter((gr) => gr.decisions.length > 1);
    const uneinig = geteilt.filter((gr) => {
      const art = (d) => `${d.status}→${d.status === "manuell" ? nuText(d.ziel) : ""}`;
      return new Set(gr.decisions.map(art)).size > 1;
    });
    if (uneinig.length) {
      return schluss({ statut: "BLOCKED",
        lu: { erledigt, uneinig: uneinig.map((gr) => ({ titel: gr.titel, teile: gr.teile,
          entscheidungen: gr.decisions.map((d) => ({ chip: d.chip, status: d.status, ziel: d.ziel })) })) },
        grund: `${uneinig.length} groupe(s) de cartes rigoureusement identiques a l ecran (meme titre, meme montant,`
          + ` meme date, meme categorie, meme Vorschlag) portent des decisions DIFFERENTES`
          + ` (« ${uneinig[0].titel} » : ${uneinig[0].decisions.map((d) => d.chip + (d.ziel ? " → " + d.ziel : "")).join(" / ")}) :`
          + " apres le geste rien ne dirait plus laquelle va ou, et un euro ne se repose pas a pile ou face" });
    }
    // 1b. UN STATUT ILLISIBLE NE SE REPOSE PAS NON PLUS.
    const ohneStatus = zuRetten.filter((d) => !d.status).map((d) => d.titel);
    if (ohneStatus.length) {
      return schluss({ statut: "BLOCKED", lu: { erledigt, ohneStatus, foto },
        grund: `${ohneStatus.length} decision(s) portent une pastille dont la classe ne dit aucun des quatre statuts`
          + ` (« ${ohneStatus.slice(0, 3).join(" » ; « ")} ») : la recette ne saurait pas les remettre dans leur etat` });
    }
    // 1c. LA CIBLE D UNE DECISION MANUELLE DOIT ETRE PROPOSEE PAR LE
    //     SELECTEUR, sinon `manuellBaustelle` la refusera au moment de la
    //     reposer. On ouvre le mode manuel sur UNE carte — visee par sa PLACE,
    //     identite verifiee — et on l ANNULE : aucun ecrit, et la liste des
    //     noms est lue avant tout dommage.
    const manuelle = zuRetten.filter((d) => d.status === "manuell");
    const angebot = { gelesen: false, namen: null };
    if (manuelle.length) {
      const a = await baustellenAngebotAn(page, SEK.erledigt, manuelle[0].index, manuelle[0].teile);
      if (!a.ok) {
        return schluss({ statut: "BLOCKED", lu: { erledigt, manuelle: manuelle.length, grundAngebot: a.grund },
          grund: `le selecteur de Baustelle ne se laisse pas lire (${a.grund}) : impossible de prouver que les`
            + ` ${manuelle.length} affectation(s) manuelles pourraient etre reposees apres le geste` });
      }
      angebot.gelesen = true;
      angebot.namen = a.namen;
      const unerreichbar = manuelle.filter((d) => !angebotKennt(a.namen, d.ziel))
        .map((d) => ({ titel: d.titel, ziel: d.ziel }));
      if (unerreichbar.length) {
        return schluss({ statut: "BLOCKED",
          lu: { erledigt, unerreichbar, angeboten: a.namen.slice(0, 12) },
          grund: `${unerreichbar.length} affectation(s) manuelles visent une Baustelle que le selecteur ne propose pas`
            + ` (${unerreichbar.slice(0, 3).map((x) => `« ${x.titel} » → « ${x.ziel} »`).join(" ; ")}) :`
            + " defaire les rendrait irrecuperables a l ecran" });
      }
    }

    // 2. LE GESTE.
    const klick = await alleZuruecksetzenKlick(page);
    if (!klick.ok) return schluss({ statut: "BLOCKED", lu: { erledigt, foto: foto.length }, grund: klick.grund });
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return schluss({ statut: "FAIL", lu: { erledigt },
        grund: "« ↩ Alle Zuordnungen zurücksetzen » n a ouvert aucune boite de confirmation" });
    }
    if (!boite.letzte.hatEingabe) {
      await frageAbbrechen(page);
      return schluss({ statut: "FAIL", lu: { frage: boite.letzte },
        grund: "la boite de « Alle Zuordnungen zurücksetzen » ne demande AUCUN motif : la fiche et la porte l exigent"
          + " (ancre : `grep -n \"zuordnungenZuruecksetzen\" src/modules/statistik/repository.js`)" });
    }
    const ja = await frageBestaetigen(page, GRUND("Alle Zuordnungen zurücksetzen", "statistiker-alle-zuruecksetzen"));
    if (!ja.ok) { await frageAbbrechen(page); return schluss({ statut: "FAIL", lu: { frage: boite.letzte }, grund: ja.grund }); }

    const geleert = await warteBis(
      async () => ({ erl: await sektionLesen(page, SEK.erledigt), off: await sektionLesen(page, SEK.vorschlaege) }),
      (x) => !!x.erl && !!x.off && x.erl.zahl != null && x.erl.zahl < (erledigt.zahl || 0) && (x.off.zahl || 0) > (offenVorher ? offenVorher.zahl || 0 : 0),
      { sekunden: 240, pas: 1500 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!geleert.ok) {
      // TOUTES LES POSITIONS PEUVENT ETRE DANS UN MOIS CLOS : la porte les
      // saute une par une et les COMPTE. Rien ne bouge alors a l ecran, et ce
      // n est pas l application qui a tort — c est le verrou du
      // Monatsabschluss qui fait son travail. Un refus nomme est BLOCKED,
      // jamais FAIL (REZEPTE §7.4 et §7.23).
      // 23.09.2026 — CE VERDICT SE DECIDAIT SUR UN MOT ALLEMAND. Les quinze
      // hommes et les profils de la campagne parlent six langues, et
      // « übersprungen » est traduit dans les cinq autres (voir `porteGesagt`) :
      // le meme ecran rendait donc BLOCKED en allemand et FAIL en francais.
      // On lit desormais les DEUX NOMBRES du toast : BLOCKED seulement si la
      // porte dit elle-meme qu elle n a RIEN defait (`(0)`) et qu elle a saute
      // au moins une position (`⚠ N`). Quand elle n a RIEN chiffre, le dernier
      // recours n est plus un mot allemand mais le TYPE du toast : un
      // `data-typ="err"` est un refus nomme par la maison, dans les six langues
      // (voir `porteRefuse`).
      const porte = porteGesagt(toasts);
      const refus = porteRefuse(toasts);
      const gesperrt = (porte.zurueck === 0 && porte.gesperrt > 0)
        || (porte.zurueck == null && refus.length > 0);
      return schluss({ statut: gesperrt ? "BLOCKED" : "FAIL",
        lu: { frage: boite.letzte, erledigtVorher: erledigt.zahl, offenVorher: offenVorher ? offenVorher.zahl : null,
          nachher: geleert.letzte, toasts: toasts.map((t) => t.text), porte, zuRetten: zuRetten.length },
        grund: gesperrt
          ? (porte.zurueck === 0
            // LA PORTE A CHIFFRE : on peut nommer la cause, elle l a dite.
            ? `aucune des ${erledigt.zahl} decisions n a pu etre defaite : la porte dit elle-meme en avoir defait 0`
              + ` et saute ${porte.gesperrt} position(s) d un mois clos — l ecran dit « ${toasts.map((t) => t.text).join(" | ")} »`
            // ELLE N A RIEN CHIFFRE : on cite son refus et on n invente pas sa
            // cause (un mot allemand ne la dirait qu a un compte sur six).
            : `aucune des ${erledigt.zahl} decisions n a pu etre defaite et la porte n a CHIFFRE aucun saut :`
              + ` elle a refuse (toast de type « err ») en disant « ${refusText(toasts)} » — la cause n est pas mesuree ici,`
              + " le pupitre la lit dans ce refus")
          : `la section ✅ comptait ${erledigt.zahl} decision(s) et n a pas diminue 240 s apres « Alle Zuordnungen zurücksetzen »`
            + (toasts.length ? ` ; l ecran dit : « ${toasts.map((t) => t.text).join(" | ")} »` : "") });
    }
    // Une carte nommee, relue GRISE dans la file : le compteur mesure, la
    // carte prouve. On la cherche par sa SIGNATURE et non par son titre —
    // « Leasingrate Oktober » en designerait trois, et la premiere venue
    // pourrait etre une carte qui etait DEJA ouverte avant le geste.
    const zeuge = zuRetten[0]
      ? await warteBis(
        () => kartenMitSignatur(page, SEK.vorschlaege, zuRetten[0].sig),
        (x) => !!x && x.some((k) => statusVonChip(k.chipKlassen) === "vorschlag"),
        { sekunden: 60 })
      : { ok: false, letzte: null };
    const zeugenKarte = zeuge.ok && zeuge.letzte
      ? (zeuge.letzte.find((k) => statusVonChip(k.chipKlassen) === "vorschlag") || null)
      : null;

    // 3. LA REMISE EN ETAT — PAR SIGNATURE, CARTE PAR CARTE, JAMAIS PAR UN
    //    BOUTON DE MASSE.
    //    « ⚡ Alle Vorschläge annehmen » boucle sur TOUT ce qui est ouvert
    //    (StatistikBereich.jsx l.415-439) : il confirmerait aussi les
    //    Vorschläge que des humains avaient laisses ouverts exprès, chacun
    //    avec sa ligne de Verlauf au nom du Statistiker, et rien ne permettrait
    //    de les rouvrir. On ne repose donc QUE ce que la photo de la section ✅
    //    portait, chacun dans SON statut ; les cartes photographiees ouvertes
    //    ne recoivent aucun geste.
    //
    //    ON REPOSE PAR GROUPE DE SIGNATURE ET PAR COMPTE. A l interieur d un
    //    groupe les cartes sont interchangeables (voir 1a), et 1a a deja
    //    refuse le cas ou elles ne le seraient pas. Ce qu il faut rendre au
    //    monde, c est donc le NOMBRE de decisions de chaque statut, pas une
    //    carte nommee. Et on compte d abord ce que la section ✅ porte ENCORE
    //    pour cette signature : la porte saute les positions d un mois clos
    //    (repository.js l.293-296) et celles-la n ont jamais quitte leur
    //    statut — les « reposer » ecrirait une decision de plus.
    const wieder = { einzeln: [], offen: [], uebersprungen: [],
      unberuehrtGelassen: fotoOffen.map((k) => kurz(k.titel)) };
    // 23.09.2026 — « MOIS CLOS » ETAIT UNE SUPPOSITION, PAS UNE MESURE. Une
    // carte encore dans ✅ etait declaree « position d un mois clos » et sa
    // decision ABANDONNEE. Or dix-sept decisions partent en asynchrone et
    // l attente qui precede ne demande qu UNE position defaite : une carte qui
    // n a pas fini de retomber etait comptee comme verrouillee et perdue.
    // On laisse donc la section respirer et on RELIT avant de conclure, et le
    // seul « mois clos » qu on affirme est celui que la porte a DIT elle-meme
    // (`gesperrt.push` dans `zuordnungenZuruecksetzen` — ancre :
    // `grep -n "zuordnungenZuruecksetzen" src/modules/statistik/repository.js`) ;
    // sinon on nomme ce qu on a vu, sans inventer la cause.
    //
    // 23.09.2026, SUITE — DEUX CORRECTIONS DE PLUS SUR CE MEME COMPTE.
    //  · LA MESURE SE PREND UNE FOIS, AVANT LE PREMIER REPOSE. Elle etait
    //    prise groupe par groupe, DANS la boucle qui repose : les decisions
    //    deja reposees polluaient donc le compte des groupes suivants. Une
    //    position RECURRENTE se demultiplie a l ecran en autant de cartes que
    //    d occurrences, avec des DATES differentes (donc des signatures
    //    differentes, donc des groupes separes) mais le MEME id — et la
    //    decision porte sur l id : « MEME id que la ligne source → la
    //    decision de Zuordnung s applique a chaque occurrence » le dit mot
    //    pour mot (ancre : `grep -n "expandRecurring" src/modules/statistik/logic.js`).
    //    Reposer l occurrence d octobre reposait donc AUSSI celle de
    //    novembre, qui reapparaissait dans ✅ et se faisait etiqueter « mois
    //    clos » alors que rien n etait verrouille. La photo unique, prise
    //    avant tout repose, ne peut plus etre polluee par notre propre geste.
    //  · ON ATTEND LES ECRITURES AVANT DE PHOTOGRAPHIER. Dix-sept decisions
    //    partent en asynchrone et huit profils ecrivent en meme temps : cinq
    //    secondes ne valent rien contre une file qui met une a trois minutes
    //    (lecon B). `schreibungenAbwarten` compte `window.__josanInFlight` ;
    //    la respiration de cinq secondes reste APRES lui, pour le dernier
    //    rendu de React.
    const porte = porteGesagt(toasts);
    await schreibungenAbwarten(page, 240).catch(() => null);
    await warten(5000);
    const nochDaAlle = (await kartenLesen(page, SEK.erledigt)) || [];
    /** Par signature : combien de cartes portent ENCORE la decision de la
     *  photo, mesure UNE fois, avant que la recette n ait repose quoi que ce
     *  soit. */
    const schonJe = new Map();
    for (const gr of gruppen.values()) {
      schonJe.set(gr.sig, nochDaAlle
        .filter((k) => signatur(k) === gr.sig && passtZuEntscheidung(k, gr.decisions[0])).length);
    }
    // Le BUDGET que la porte s attribue elle-meme : elle a chiffre les
    // positions qu elle a sautees. Tant qu il reste du budget, une carte
    // encore decidee EST un saut de la porte ; au-dela, ce n en est pas un, et
    // on ne le fait pas croire.
    let gesperrtRest = porte.gesperrt;
    for (const gr of gruppen.values()) {
      const basis = schonJe.get(gr.sig) || 0;
      let schon = basis;   // decisions jamais defaites, a ne PAS reposer
      let gelegt = 0;      // decisions que CETTE recette a reposees pour ce groupe
      for (const d of gr.decisions) {
        if (schon > 0) {
          schon -= 1;
          const ausPorte = gesperrtRest != null && gesperrtRest > 0;
          if (ausPorte) gesperrtRest -= 1;
          wieder.uebersprungen.push({ titel: d.titel, sig: gr.sig, teile: gr.teile, chip: d.chip, ziel: d.ziel,
            quelle: gesperrtRest == null ? "nicht_gemessen" : (ausPorte ? "porte" : "ueber_dem_zaehler"),
            grund: gesperrtRest == null
              ? "cette decision est encore dans ✅ apres relecture : elle n a pas ete defaite, et la reposer en ecrirait une seconde. La porte n a CHIFFRE aucun saut dans son toast : la cause n est pas mesuree (mois clos probable)"
              : ausPorte
                ? `la porte a CHIFFRE ${porte.gesperrt} position(s) sautee(s) dans son toast : position d un mois clos, la decision n a pas ete defaite et la reposer en ecrirait une seconde`
                : `cette decision est encore dans ✅ apres relecture, AU-DELA des ${porte.gesperrt} saut(s) que la porte a chiffres : le verrou du mois n est donc PAS la cause. Elle n a pas ete defaite (une occurrence recurrente partageant l id d une decision deja reposee, ou une ecriture d un autre profil pendant la manche) et la reposer en ecrirait une seconde` });
          continue;
        }
        // Le compte AVANT le geste : c est lui — et non un titre — qui dira
        // que la decision est bien reposee sur une carte de plus. Il est lu
        // AVANT de chercher la carte ouverte, parce qu il sert aussi a
        // distinguer « la carte n est pas revenue » de « la decision est deja
        // revenue toute seule » (occurrence recurrente, voir plus haut).
        const vorher = ((await kartenMitSignatur(page, SEK.erledigt, gr.sig)) || [])
          .filter((k) => passtZuEntscheidung(k, d)).length;
        const offene = (await kartenMitSignatur(page, SEK.vorschlaege, gr.sig)) || [];
        const karte = OHNE_MANUELL(offene);
        if (!karte) {
          // ✅ en porte-t-il DEJA plus que ce que la recette y a mis ? Alors
          // la decision est revenue sans nous — l occurrence d une position
          // recurrente dont une autre occurrence vient d etre reposee. Le
          // monde a ce qu il doit avoir : ce n est pas une perte.
          const soll = basis + gelegt;   // lu AVANT d incrementer : sinon le motif cite le compte d apres
          if (vorher > soll) {
            gelegt += 1;
            wieder.einzeln.push({ titel: d.titel, sig: gr.sig, teile: gr.teile, chip: d.chip, ziel: d.ziel,
              wieder: true, mitgezogen: true,
              grund: `aucune carte de cette signature n etait ouverte, mais ✅ en porte ${vorher} au lieu des ${soll} attendus :`
                + " la decision est revenue d elle-meme, une autre occurrence de la MEME position recurrente ayant ete reposee (meme id, dates differentes)" });
            continue;
          }
          wieder.offen.push({ ...d,
            grund: `aucune carte de cette signature n est revenue dans la file des Vorschläge, et ✅ n en porte que ${vorher} (attendu ${soll})` });
          continue;
        }
        // 23.09.2026 — CHAQUE GESTE PASSE PAR `mitNachlesen`. Un
        // `verschoben:true` (la carte n° `index` n est plus celle qui a ete
        // lue) n avait aucun reessai : la decision partait dans `wieder.offen`
        // et le monde restait ampute pour un rendu de React arrive entre les
        // DEUX aller-retours que cette boucle fait avant le clic. Or ce cas
        // n a RIEN joue : le relire et le rejouer une fois ne peut pas
        // doubler une ecriture.
        if (d.status === "bestaetigt" || d.status === "abgelehnt") {
          const sel = d.status === "bestaetigt" ? KARTE_GESTE.annehmen : KARTE_GESTE.ablehnen;
          const r = await mitNachlesen(page, SEK.vorschlaege, gr.sig, OHNE_MANUELL,
            (i) => karteGesteAn(page, SEK.vorschlaege, i, sel, { erwartet: gr.teile }));
          if (!r.ok) { wieder.offen.push({ ...d, grund: r.grund }); continue; }
        } else {
          if (!d.ziel) { wieder.offen.push({ ...d, grund: "la cible de l affectation manuelle n a pas ete lue dans la photo" }); continue; }
          const r = await mitNachlesen(page, SEK.vorschlaege, gr.sig, OHNE_MANUELL,
            (i) => karteGesteAn(page, SEK.vorschlaege, i, KARTE_GESTE.manuell, { erwartet: gr.teile }));
          if (!r.ok) { wieder.offen.push({ ...d, grund: r.grund }); continue; }
          await warten(400);
          // Si la suite echoue, on REFERME le mode manuel avant de passer a la
          // decision suivante du groupe : une rangee laissee ouverte ferait
          // refuser tous les gestes suivants sur cette carte (« elle est en
          // mode manuel »), et le groupe entier paraitrait irrecuperable.
          // « Abbrechen » ne touche que `setManuell`, un etat local du
          // composant (ancre : `grep -n "Abbrechen" src/modules/statistik/components/StatistikBereich.jsx`) :
          // il n ecrit rien.
          // LA SUITE DE LA SEQUENCE SE REPREND PAR `IM_MANUELL`, jamais par un
          // index fige : parmi six cartes jumelles, seule celle dont le
          // `select` est ouvert est la notre, et reprendre « la premiere de la
          // signature » enverrait « Zuordnen » sur une jumelle restee fermee —
          // que `karteGesteAn` refuserait pour un faux motif.
          const abbrechen = () => mitNachlesen(page, SEK.vorschlaege, gr.sig, IM_MANUELL,
            (i) => karteGesteAn(page, SEK.vorschlaege, i, KARTE_GESTE.zuruecksetzen, { manuellModus: true })).catch(() => null);
          const bs = await mitNachlesen(page, SEK.vorschlaege, gr.sig, IM_MANUELL,
            (i) => manuellBaustelleAn(page, SEK.vorschlaege, i, d.ziel, gr.teile));
          if (!bs.ok) { await abbrechen(); wieder.offen.push({ ...d, grund: bs.grund }); continue; }
          const zu = await mitNachlesen(page, SEK.vorschlaege, gr.sig, IM_MANUELL,
            (i) => karteGesteAn(page, SEK.vorschlaege, i, "button.btn.ok", { manuellModus: true, erwartet: gr.teile }));
          if (!zu.ok) { await abbrechen(); wieder.offen.push({ ...d, grund: zu.grund }); continue; }
        }
        // 90 s : huit profils ecrivent en meme temps et le magasin serialise
        // par cle (ancre : `grep -n "sSeriell" src/lib/storage.js`) — une
        // decision qui tarde n est pas une decision perdue (REZEPTE §7.14).
        const zurueck = await warteBis(
          () => kartenMitSignatur(page, SEK.erledigt, gr.sig),
          (x) => !!x && x.filter((k) => passtZuEntscheidung(k, d)).length > vorher,
          { sekunden: 90, pas: 1000 });
        if (zurueck.ok) {
          gelegt += 1;
          // 23.09.2026 — LA SIGNATURE REVIENT DANS LE RAPPORT. Cette ligne ne
          // gardait que titre/chip/cible : quand trois groupes partagent un
          // titre (« Kfz-Versicherung Q4 » a 100, 110 et 120 €), le pupitre
          // ne pouvait plus dire LAQUELLE avait ete reposee. `sig` et `teile`
          // sont exactement ce qui les distingue.
          wieder.einzeln.push({ titel: d.titel, sig: gr.sig, teile: gr.teile,
            chip: d.chip, ziel: d.ziel, wieder: true });
        } else {
          const gesehen = (zurueck.letzte || []).map((k) => k.chip + (k.nachPfeil ? " → " + k.nachPfeil : ""));
          // UN REFUS SE CITE MOT POUR MOT. Quand la porte dit non (mois clos,
          // droit retire), elle ne le dit QUE dans un toast de trois secondes :
          // sans lui ce rapport dirait « rien ne s est passe » sans pouvoir
          // dire pourquoi (REZEPTE §7.4).
          const refus = (await toastsHolen(page).catch(() => [])).map((t) => t.text);
          wieder.offen.push({ ...d, toasts: refus,
            grund: `la section ✅ ne porte toujours pas « ${d.chip}${d.ziel ? " → " + d.ziel : ""} » pour cette carte`
              + ` 90 s apres le geste ; elle dit « ${gesehen.join(" | ") || "aucune carte de cette signature"} »`
              + (refus.length ? ` ; l ecran dit : « ${refus.join(" | ")} »` : "") });
        }
      }
    }

    // 4. LE RETRAIT DES DEUX POSITIONS FABRIQUEES PAR CE LOT.
    //    23.09.2026 — CE NETTOYAGE S ECRIVAIT EN TOUTES LETTRES PUIS N ETAIT
    //    JAMAIS JUGE : « non retiree : … » partait dans `lu.aufgeraeumt` et le
    //    PASS n en dependait pas. Deux positions de cout fabriquees pouvaient
    //    donc rester dans le monde VT2609 sur un rapport vert — et elles
    //    faussent ensuite la Rentabilität de « ${BS_VORSCHLAG} ». Le verdict
    //    en depend desormais (REGLE 1).
    const aufgeraeumt = {};
    const nichtEntfernt = [];
    for (const bez of [POS_EINZELN, POS_MASSE]) {
      const w = await positionEntfernen(page, o, bez);
      aufgeraeumt[bez] = w.ok ? (w.schon_weg ? "n existait pas" : "retiree") : `non retiree : ${w.grund}`;
      if (!w.ok) nichtEntfernt.push({ bez, grund: w.grund });
    }

    // 23.09.2026 — LE VERDICT DEPEND DE LA REMISE EN ETAT, IL NE LA COMMENTE PLUS.
    //  Ce geste remet a zero TOUTES les affectations du monde VT2609 puis les
    //  repose une par une. `alleWieder` etait calcule et ne servait qu a
    //  ajouter une phrase d avertissement a un `statut: "PASS"` ecrit en dur :
    //  une recette pouvait donc amputer dix-sept decisions de la campagne et
    //  rendre VERT. Tant que l ancre restait BLOCKED cela ne coutait rien ;
    //  depuis qu elle joue le geste, c est la forme meme qui a casse le monde
    //  le 17.09 (un mois de paie clos, un Storno non leve). Une decision non
    //  reposee est desormais un FAIL qui la NOMME, pour que le pupitre sache
    //  exactement quoi remettre a la main.
    const alleWieder = !wieder.offen.length;
    if (!alleWieder) {
      return { statut: "FAIL", lu: {
        wiederherstellung: { zuRetten: zuRetten.length, wiederhergestellt: wieder.einzeln.length,
          offenGeblieben: wieder.offen, nichtDefahren: wieder.uebersprungen,
          unberuehrtGelassen: wieder.unberuehrtGelassen },
        toasts: toasts.map((t) => t.text), aufgeraeumt,
      },
      grund: `la remise a zero a ete jouee et relue, MAIS ${wieder.offen.length} decision(s) du monde VT2609 n ont PAS pu etre reposees : `
        + wieder.offen.map((d) => `« ${d.titel} » (${d.chip || "?"}${d.ziel ? " → " + d.ziel : ""}) : ${d.grund}`).join(" | ")
        + ". Ces affectations RESTENT DEFAITES : le pupitre doit les reposer a la main, carte par carte, dans"
        + " Statistik › Kosten-Zuordnung › section « 📥 KOSTEN-ZUORDNUNG — VORSCHLÄGE » (boutons"
        + " « Vorschlag annehmen » / « Manuell zuordnen » / « Ablehnen → pauschal » de la rangee `.st-actions`)."
        + (nichtEntfernt.length
          ? ` DE PLUS, ${nichtEntfernt.length} position(s) d essai fabriquee(s) par ce lot n ont pas pu etre retirees :`
            + ` ${nichtEntfernt.map((x) => `« ${x.bez} » (${x.grund})`).join(" ; ")} — a supprimer depuis`
            + " Statistik › Kostenmodell › section « 📋 EIGENE KOSTEN » › « Löschen »."
          : "") };
    }
    if (nichtEntfernt.length) {
      // LE MONDE GARDE DES POSITIONS QUI NE LUI APPARTIENNENT PAS.
      return { statut: "FAIL", lu: {
        wiederherstellung: { zuRetten: zuRetten.length, wiederhergestellt: wieder.einzeln.length,
          offenGeblieben: [], nichtDefahren: wieder.uebersprungen,
          unberuehrtGelassen: wieder.unberuehrtGelassen },
        toasts: toasts.map((t) => t.text), aufgeraeumt,
      },
      grund: `la remise a zero a ete jouee, relue et TOUTES les decisions reposees, MAIS ${nichtEntfernt.length}`
        + ` position(s) de cout fabriquee(s) par ce lot restent dans le monde VT2609 : `
        + nichtEntfernt.map((x) => `« ${x.bez} » (${POS_BETRAG},00 €, categorie Verwaltung, Baustelle « ${BS_VORSCHLAG} ») : ${x.grund}`).join(" | ")
        + ". Elles faussent la Rentabilität de cette Baustelle tant qu elles y sont. LE PUPITRE DOIT LES"
        + " SUPPRIMER A LA MAIN : Statistik › Kostenmodell › section « 📋 EIGENE KOSTEN » › carte de la position"
        + " › bouton « Löschen » (`button.btn.ghost` de la rangee `.st-actions`) › motif obligatoire." };
    }
    return { statut: "PASS", lu: {
      frage: boite.letzte,
      erledigtVorher: erledigt.zahl,
      erledigtNachher: geleert.letzte.erl ? geleert.letzte.erl.zahl : null,
      offenVorher: offenVorher ? offenVorher.zahl : null,
      offenNachher: geleert.letzte.off ? geleert.letzte.off.zahl : null,
      zeugenkarte: zeugenKarte
        ? { titel: zeugenKarte.titel, chip: zeugenKarte.chip, klassen: zeugenKarte.chipKlassen,
          signatur: zuRetten[0] ? zuRetten[0].sig : null }
        : null,
      // LE NOMBRE, PAS LE MOT : le libelle du saut est traduit en six langues
      // et un `/übersprungen/i` ne voyait rien sur cinq comptes sur six (voir
      // `porteGesagt`). `0` est une mesure, `null` un aveu.
      gesperrtImToast: porte.gesperrt,
      porteSatz: porte.satz,
      toasts: toasts.map((t) => t.text),
      wiederherstellung: {
        zuRetten: zuRetten.length,
        karteFuerKarte: true,
        // Ce que la recette a du reconnaitre pour pouvoir defaire : combien
        // de groupes de cartes identiques a l ecran, et combien de cartes
        // dans le plus gros. Sur le monde VT2609 c est « Kfz-Steuer ·
        // 50,00 € · 30.09.2026 » qui en compte SIX — et non
        // « Kfz-Versicherung Q4 », dont les HUIT cartes se repartissent sur
        // trois montants (cinq a 100 €, deux a 110 €, une a 120 €) et forment
        // donc trois groupes. Le chiffre est MESURE, pas suppose :
        // `grep -n "Kfz-Steuer" src/__tests__/vt2609/welt/generieren.mjs`.
        signaturGruppen: gruppen.size,
        groessteGruppe: Math.max(0, ...[...gruppen.values()].map((gr) => gr.decisions.length)),
        baustellenAngebotGelesen: angebot.gelesen,
        wiederhergestellt: wieder.einzeln.length,
        offenGeblieben: wieder.offen,
        nichtDefahren: wieder.uebersprungen,
        unberuehrtGelassen: wieder.unberuehrtGelassen,
        // Sur ce chemin `alleWieder` vaut necessairement `true` : le `if
        // (!alleWieder)` ci-dessus a deja rendu FAIL. On l ecrit en dur pour
        // que personne ne relise une condition morte comme si elle pouvait
        // encore se declencher — c etait le residu de l ancienne forme, et le
        // `...(alleWieder ? {} : { warnung })` qui suivait donnait a croire
        // qu un vert pouvait encore porter un avertissement.
        vollstaendig: true,
      },
      aufgeraeumt,
      gewartet_s: geleert.gewartet_s,
    } };
  },

  // ----------------------------------------------------------
  //  S152 · Rentabilität › Rechnungen — Leistungszeitraum übernehmen /
  //  ändern.
  //  Fiche : le panneau 🗓 RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG),
  //  replie par defaut ; deux champs de date par facture, ou « ✓ Übernehmen ».
  //  La porte `rechnungZeitraumSetzen` garde le mois clos sur LES DEUX
  //  BORNES ; corriger une periode DEJA « übernommen » exige un motif.
  //
  //  ELLE NE TRAVAILLE QUE SUR UNE FACTURE VIERGE, ET ELLE NE LAISSE RIEN.
  //  Frapper une date ecrit `state:finanzen` SANS passer par la porte (`setZ`
  //  appelle `setFin`, ancre : `grep -n "const setZ"` dans StatistikBereich.jsx)
  //  et `buildGeld` (ancre : `grep -n "F.regZeit" src/lib/geld.js`) ne regarde
  //  que `von`/`bis` : l Erlös a deja change de chantiers avant le moindre
  //  clic. Sur une facture dont un humain a saisi la periode, cette frappe
  //  ecraserait ses bornes sans retour possible a l ecran. L ancre ne prend
  //  donc qu une ligne a pastille « slate » (aucune entree `regZeit`), la
  //  moins chere ; s il n en existe aucune, elle rend BLOCKED. Et sur TOUS
  //  ses chemins de sortie — PASS, FAIL, BLOCKED — elle retire l entree
  //  qu elle a creee par « ↩ zurücksetzen », le seul geste qui SUPPRIME la
  //  cle et rend a la facture son Vorschlag automatique. Ce que le nettoyage
  //  n a pas pu retirer est nomme dans `lu.aufraeumen`, jamais tu.
  //
  //  SEPTEMBRE EST CLOS, ET LES HUIT RECHNUNGEN DU MONDE COMMENCENT LE 24.09.
  //  « ✓ Übernehmen » sur la periode proposee telle quelle est donc refuse
  //  par `monatsWache(von)` — la recette le JOUE quand meme, le mesure, et le
  //  nomme dans `lu.uebernehmen` : c est un resultat honnete, c est meme le
  //  bord que la fiche annonce. Elle joue ensuite la seconde moitie du titre
  //  (« ändern ») en posant une periode d OCTOBRE, ou la porte ne refuse
  //  rien, et elle relit la pastille passee au VERT et les deux champs de
  //  date. L ancre suivante ne reprend PAS cette ligne : elle se fabrique la
  //  sienne, sur une autre facture vierge.
  // ----------------------------------------------------------
  "statistiker-leistungszeitraum": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const panel = await rechnungPanelOeffnen(page);
    if (!panel.ok) return { statut: "BLOCKED", grund: panel.grund };
    await warten(800);
    const t0 = await rechnungZeilen(page);
    if (!t0 || !t0.offen || !t0.zeilen.length) {
      return { statut: "BLOCKED", lu: { tabelle: t0 },
        grund: "le panneau 🗓 est deplie mais ne porte aucune ligne de Rechnung (registre des Ausgangsrechnungen vide ?)" };
    }
    if (t0.zeilen.every((z) => z.datenAus.every(Boolean))) {
      return { statut: "BLOCKED", lu: { tabelle: t0 },
        grund: "tous les champs de date du panneau sont fermes : le domaine « kosten » est refuse a ce profil" };
    }

    // UNE LIGNE VIERGE, ET RIEN D AUTRE. `slate` = aucune entree `regZeit`
    // pour cette facture : il n y a donc rien du monde a perdre, et le
    // nettoyage (« ↩ zurücksetzen », qui SUPPRIME la cle) rend exactement
    // l etat de depart. Sur une ligne deja saisie par un humain, la frappe
    // ecraserait ses bornes des le premier `onChange` (`setZ` → `setFin`,
    // ancre : `grep -n "const setZ"` dans StatistikBereich.jsx, sans porte) et la porte du retour ne rend
    // jamais l ancienne valeur : elle ne la laisse qu au Verlauf.
    const frei = t0.zeilen.filter((z) => /slate/.test(z.statusKlassen));
    if (!frei.length) {
      return { statut: "BLOCKED",
        lu: { zeilen: t0.zeilen.length, status: t0.zeilen.map((z) => ({ nr: z.nr, status: z.status })) },
        grund: "aucune facture ne porte encore le Vorschlag automatique (pastille « slate ») : les "
          + `${t0.zeilen.length} ligne(s) du panneau portent une periode posee a la main. La recette ne`
          + " frappe pas de dates sur une facture du monde — l Erlös changerait de chantiers des la frappe,"
          + " et l ancienne periode ne serait plus relisible a l ecran" };
    }
    // La moins chere : le montant redistribue le temps du geste doit etre le
    // plus petit possible.
    const ziel = frei.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0];
    const nr = ziel.nr;

    // TOUT CE QUI SUIT ECRIT. `geschrieben` s allume avant la premiere
    // ecriture possible, et `schluss` retire l entree sur TOUS les chemins de
    // sortie — PASS compris : la facture ne garde pas une periode d essai.
    //
    // 23.09.2026 — `schluss` ENRICHISSAIT `lu` ET NE TOUCHAIT JAMAIS
    // `res.statut`. Les deux sorties vertes de cette ancre passent par lui :
    // quand `zeitraumEntfernen` echouait, le champ `warnung` RACONTAIT l echec
    // pendant que le statut restait PASS. Une periode d essai 2026-10-01/07
    // restait alors posee sur une VRAIE Rechnung de la campagne — et ce n est
    // pas une etiquette : `buildGeld` ne regarde que `F.regZeit[nr].von/bis`,
    // jamais `akzeptiert` (ancre : `grep -n "F.regZeit" src/lib/geld.js`),
    // donc l Erlös de cette facture a deja change de chantiers. Un PASS depend
    // desormais du SUCCES RELU de ce retrait (REGLE 1), et le motif NOMME la
    // facture restee cassee ET le geste qui la repare.
    let geschrieben = false;
    const schluss = async (res) => {
      if (!geschrieben) return res;
      const w = await zeitraumEntfernen(page, o, nr);
      if (w.ok) {
        return { ...res,
          lu: { ...(res.lu || {}),
            aufraeumen: { ok: true, was: w.schon_weg ? "rien a retirer (la ligne etait deja revenue au Vorschlag)" : `periode d essai retiree de la Rechnung ${nr}` } } };
      }
      const reste = `la periode d essai ${LZ_VON} – ${LZ_BIS} RESTE posee sur la Rechnung ${nr}`
        + ` (client « ${ziel.kunde || "—"} », A-Nr « ${ziel.anr || "—"} », ${ziel.betrag || "—"}) :`
        + " son Erlös est redistribue sur les Baustellen de cette periode tant qu elle y est"
        + " (`buildGeld` lit `F.regZeit[nr]` sans regarder `akzeptiert` — ancre :"
        + " `grep -n \"F.regZeit\" src/lib/geld.js`)."
        + ` Le retrait a echoue : ${w.grund}.`
        + " LE PUPITRE DOIT LA RETIRER A LA MAIN : Statistik › Rentabilität je Baustelle › section"
        + ` « 🗓 RECHNUNGEN — LEISTUNGSZEITRAUM » (la deplier par le bouton de son en-tete) › ligne ${nr}`
        + " › bouton « ↩ zurücksetzen » (`button.btn.ghost.sm`) › motif obligatoire.";
      return { ...res, statut: "FAIL",
        lu: { ...(res.lu || {}), aufraeumen: { ok: false, grund: w.grund }, warnung: reste },
        grund: res.grund ? `${res.grund} — ET, EN PLUS : ${reste}` : reste };
    };

    // MOITIE 1 — « ✓ Übernehmen » sur la periode proposee telle quelle.
    geschrieben = true;
    const uebernehmen = { versucht: true, ok: false, porteHatRefuse: false, refus: null, toasts: [], vorschlag: { von: ziel.von, bis: ziel.bis } };
    {
      const k = await rechnungKnopf(page, nr, "ok");
      if (!k.ok) { uebernehmen.grund = k.grund; }
      else {
        const gruen = await warteBis(() => rechnungZeile(page, nr),
          (x) => !!x.zeile && /green/.test(x.zeile.statusKlassen), { sekunden: 30, pas: 1000 });
        const ts = await toastsHolen(page).catch(() => []);
        uebernehmen.ok = gruen.ok;
        uebernehmen.toasts = ts.map((x) => x.text);
        // LE REFUS SE LIT DANS LE TYPE DU TOAST, PAS DANS SA LANGUE (voir
        // `porteRefuse`). Ceci est une MESURE rapportee, pas un verdict : la
        // fiche annonce elle-meme que septembre est clos et que les huit
        // Rechnungen du monde commencent le 24.09.
        uebernehmen.porteHatRefuse = porteRefuse(ts).length > 0;
        uebernehmen.refus = uebernehmen.porteHatRefuse ? refusText(ts) : null;
        uebernehmen.statusDanach = gruen.letzte && gruen.letzte.zeile ? gruen.letzte.zeile.status : null;
        if (!gruen.ok && !uebernehmen.porteHatRefuse) uebernehmen.grund = "la pastille n est pas passee au vert et aucun refus n a ete dit";
      }
    }

    // MOITIE 2 — « ändern » : une periode d OCTOBRE, hors du mois clos.
    const vonPose = await rechnungDatum(page, nr, 0, LZ_VON);
    if (!vonPose.ok) return schluss({ statut: "BLOCKED", lu: { ziel, uebernehmen }, grund: vonPose.grund });
    await warten(400);
    const bisPose = await rechnungDatum(page, nr, 1, LZ_BIS);
    if (!bisPose.ok) return schluss({ statut: "BLOCKED", lu: { ziel, uebernehmen }, grund: bisPose.grund });
    await warten(700);

    const k2 = await rechnungKnopf(page, nr, "ok");
    if (!k2.ok) {
      return schluss({ statut: "BLOCKED", lu: { ziel, uebernehmen, nr },
        grund: `le bouton de confirmation de la ligne ${nr} est hors d atteinte apres la saisie des dates : ${k2.grund}` });
    }
    // Une periode DEJA acceptee exige un motif : la boite ne s ouvre que dans
    // ce cas. On l attend brievement et on ne conclut rien de son absence.
    const boite = await frageAbwarten(page, 5);
    let frage = null;
    if (boite.ok) {
      frage = boite.letzte;
      const ja = await frageBestaetigen(page, GRUND("Leistungszeitraum auf Oktober korrigieren", "statistiker-leistungszeitraum"));
      if (!ja.ok) { await frageAbbrechen(page); return schluss({ statut: "FAIL", lu: { ziel, uebernehmen, frage }, grund: ja.grund }); }
    }

    const fertig = await warteBis(() => rechnungZeile(page, nr),
      (x) => !!x.zeile && /green/.test(x.zeile.statusKlassen) && x.zeile.von === LZ_VON && x.zeile.bis === LZ_BIS,
      { sekunden: 60, pas: 1000 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!fertig.ok) {
      const z = fertig.letzte && fertig.letzte.zeile;
      // UN REFUS NOMME EST BLOCKED — et il se reconnait au TYPE du toast, pas
      // a un mot allemand (voir `porteRefuse`). On CITE le refus et on n en
      // nomme pas la cause : la garde du mois clos n est qu une des raisons que
      // `rechnungZeitraumSetzen` peut donner (ancre :
      // `grep -n "async rechnungZeitraumSetzen" src/modules/statistik/repository.js`).
      const refus = porteRefuse(toasts);
      if (refus.length) {
        return schluss({ statut: "BLOCKED",
          lu: { nr, ziel, uebernehmen, frage, zeileDanach: z, toasts: toasts.map((x) => x.text), refus: refusText(toasts) },
          grund: `la porte refuse le Leistungszeitraum ${LZ_VON} – ${LZ_BIS} sur la Rechnung ${nr} : « ${refusText(toasts)} »`
            + " (toast de type « err » : un refus nomme par la maison, dans les six langues)" });
      }
      return schluss({ statut: "FAIL",
        lu: { nr, ziel, uebernehmen, frage, zeileDanach: z, toasts: toasts.map((x) => x.text), erwartet: { von: LZ_VON, bis: LZ_BIS } },
        grund: `la ligne ${nr} dit « ${z ? z.status : "ligne absente"} » avec ${z ? z.von : "—"} – ${z ? z.bis : "—"}`
          + ` au lieu de « übernommen » avec ${LZ_VON} – ${LZ_BIS}, 60 s apres la confirmation` });
    }

    // LE SERVEUR A-T-IL GARDE ? Le rechargement tranche, et lui seul.
    const neu = await neuLaden(page);
    let nachLaden = null;
    if (neu.ok) {
      const auf2 = await zumSchirm(page, o, SCHIRM.rentab);
      if (auf2.ok) {
        await rechnungPanelOeffnen(page);
        await warten(800);
        const r = await warteBis(() => rechnungZeile(page, nr), (x) => !!x.zeile, { sekunden: 30 });
        nachLaden = r.letzte && r.letzte.zeile ? r.letzte.zeile : null;
      }
    }
    if (!nachLaden || nachLaden.von !== LZ_VON || nachLaden.bis !== LZ_BIS) {
      return schluss({ statut: "FAIL",
        lu: { nr, uebernehmen, frage, sofort: fertig.letzte.zeile, nachLaden, schreibungen: neu.schreibungen },
        grund: `le Leistungszeitraum ${LZ_VON} – ${LZ_BIS} a ete relu a l ecran puis n a pas survecu au rechargement (lu : ${nachLaden ? `${nachLaden.von} – ${nachLaden.bis}` : "ligne introuvable"})` });
    }

    return schluss({ statut: "PASS", lu: {
      rechnung: nr,
      kunde: ziel.kunde, anr: ziel.anr, betrag: ziel.betrag,
      vorschlag: { von: ziel.von, bis: ziel.bis },
      uebernehmen,
      aendern: { von: LZ_VON, bis: LZ_BIS, grundVerlangt: !!frage, frage },
      pastille: { text: fertig.letzte.zeile.status, klassen: fertig.letzte.zeile.statusKlassen },
      nachRechargement: { von: nachLaden.von, bis: nachLaden.bis, status: nachLaden.status, klassen: nachLaden.statusKlassen },
      toasts: toasts.map((x) => x.text),
      schreibungen: neu.schreibungen,
      gewartet_s: fertig.gewartet_s,
    } });
  },

  // ----------------------------------------------------------
  //  S153 · Rentabilität › Rechnungen — Leistungszeitraum zurücksetzen.
  //  Fiche : « ↩ zurücksetzen » sur la ligne de la facture, question
  //  `gefahr:true` qui dit que la periode saisie a la main DISPARAIT de la
  //  facture (elle ne reste qu au Verlauf), motif OBLIGATOIRE dans tous les
  //  cas ; la porte `rechnungZeitraumZuruecksetzen` pose la garde du mois
  //  clos sur l ANCIENNE periode.
  //
  //  ELLE NE DEFAIT QUE SA PROPRE PERIODE. Le bouton ↩ n est rendu que pour
  //  une facture qui porte une entree `regZeit` (`darf && ov`,
  //  ancre : `grep -n "darf && ov"` dans StatistikBereich.jsx), donc une periode qu un HUMAIN a saisie :
  //  prendre cette ligne-la effacerait sa decision pour de bon — la porte
  //  retire la periode de la facture et ne la laisse qu au Verlauf, l ecran
  //  ne la rendra plus. L ancre part donc TOUJOURS d une ligne vierge
  //  (pastille « slate »), y pose elle-meme la periode d octobre qu elle va
  //  defaire, et rend BLOCKED s il n existe aucune ligne vierge. Si le geste
  //  n aboutit pas, le nettoyage retire la periode preparatoire et le dit
  //  dans `lu.aufraeumen`.
  //  Elle relit la pastille revenue a « Vorschlag (auto) » (classe `slate`),
  //  la disparition du bouton ↩, et le tout apres rechargement.
  // ----------------------------------------------------------
  "statistiker-leistungszeitraum-reset": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const panel = await rechnungPanelOeffnen(page);
    if (!panel.ok) return { statut: "BLOCKED", grund: panel.grund };
    await warten(800);

    let t = await rechnungZeilen(page);
    if (!t || !t.offen || !t.zeilen.length) {
      return { statut: "BLOCKED", lu: { tabelle: t }, grund: "le panneau 🗓 ne porte aucune ligne de Rechnung" };
    }
    // LA PRECONDITION SE FABRIQUE, ELLE NE S EMPRUNTE PAS. Une ligne qui
    // porte deja le bouton ↩ est une facture dont un HUMAIN a saisi la
    // periode (`darf && ov`, ancre : `grep -n "darf && ov"` dans StatistikBereich.jsx) : l effacer serait
    // sans retour a l ecran — la porte ne rend pas l ancienne valeur, elle ne
    // la laisse qu au Verlauf. L ancre ne prend donc QU une ligne vierge
    // (pastille « slate », aucune entree `regZeit`) et y pose elle-meme, en
    // octobre, la periode qu elle va defaire.
    const frei = t.zeilen.filter((z) => /slate/.test(z.statusKlassen));
    if (!frei.length) {
      return { statut: "BLOCKED",
        lu: { zeilen: t.zeilen.length, status: t.zeilen.map((z) => ({ nr: z.nr, status: z.status })) },
        grund: "aucune facture ne porte encore le Vorschlag automatique (pastille « slate ») : toutes les "
          + `${t.zeilen.length} ligne(s) portent une periode posee a la main par un humain, et la recette ne`
          + " defait pas une decision qu elle n a pas prise — la porte `rechnungZeitraumZuruecksetzen` retire la"
          + " periode de la facture pour de bon (ancre : `grep -n \"async rechnungZeitraumZuruecksetzen\" src/modules/statistik/repository.js`)" };
    }
    const kand = frei.slice().sort((a, b) => (zahl(a.betrag) || 0) - (zahl(b.betrag) || 0))[0];
    const vorbereitet = { noetig: true, ok: null, rechnung: kand.nr };
    // Des la premiere frappe, l entree existe : tout chemin de sortie qui ne
    // passe pas par le ↩ de la fonction doit la retirer.
    // 23.09.2026 — MEME FAUTE QUE CHEZ SA JUMELLE : `schluss` enrichissait `lu`
    // et ne touchait jamais `res.statut`. Un echec du retrait laissait une
    // periode preparatoire sur une VRAIE Rechnung de la campagne, et l ancre
    // rendait VERT avec un champ `warnung` que personne ne lit sur une ligne
    // verte. Le verdict en depend desormais (REGLE 1).
    let geschrieben = false;
    const schluss = async (res) => {
      if (!geschrieben) return res;
      const w = await zeitraumEntfernen(page, o, kand.nr);
      if (w.ok) {
        return { ...res,
          lu: { ...(res.lu || {}),
            aufraeumen: { ok: true, was: w.schon_weg ? "rien a retirer (la fonction a deja rendu la ligne au Vorschlag)" : `periode preparatoire retiree de la Rechnung ${kand.nr}` } } };
      }
      const reste = `la periode preparatoire ${LZ_VON} – ${LZ_BIS} RESTE posee sur la Rechnung ${kand.nr}`
        + ` (client « ${kand.kunde || "—"} », A-Nr « ${kand.anr || "—"} », ${kand.betrag || "—"}) :`
        + " son Erlös est redistribue sur les Baustellen de cette periode tant qu elle y est"
        + " (`buildGeld` lit `F.regZeit[nr]` sans regarder `akzeptiert` — ancre :"
        + " `grep -n \"F.regZeit\" src/lib/geld.js`)."
        + ` Le retrait a echoue : ${w.grund}.`
        + " LE PUPITRE DOIT LA RETIRER A LA MAIN : Statistik › Rentabilität je Baustelle › section"
        + ` « 🗓 RECHNUNGEN — LEISTUNGSZEITRAUM » (la deplier par le bouton de son en-tete) › ligne ${kand.nr}`
        + " › bouton « ↩ zurücksetzen » (`button.btn.ghost.sm`) › motif obligatoire.";
      return { ...res, statut: "FAIL",
        lu: { ...(res.lu || {}), aufraeumen: { ok: false, grund: w.grund }, warnung: reste },
        grund: res.grund ? `${res.grund} — ET, EN PLUS : ${reste}` : reste };
    };
    geschrieben = true;
    const v = await rechnungDatum(page, kand.nr, 0, LZ_VON);
    if (!v.ok) return schluss({ statut: "BLOCKED", lu: { kand }, grund: v.grund });
    await warten(400);
    const b = await rechnungDatum(page, kand.nr, 1, LZ_BIS);
    if (!b.ok) return schluss({ statut: "BLOCKED", lu: { kand }, grund: b.grund });
    await warten(700);
    const k = await rechnungKnopf(page, kand.nr, "ok");
    if (!k.ok) return schluss({ statut: "BLOCKED", lu: { kand }, grund: `la periode preparatoire ne se confirme pas : ${k.grund}` });
    const bo = await frageAbwarten(page, 5);
    if (bo.ok) {
      const j = await frageBestaetigen(page, GRUND("Leistungszeitraum für den Nachweis setzen", "statistiker-leistungszeitraum-reset"));
      if (!j.ok) { await frageAbbrechen(page); return schluss({ statut: "BLOCKED", lu: { kand }, grund: j.grund }); }
    }
    const da = await warteBis(() => rechnungZeile(page, kand.nr),
      (x) => !!x.zeile && x.zeile.knoepfe.some((y) => /\bghost\b/.test(y.klassen)), { sekunden: 60, pas: 1000 });
    const ts = await toastsHolen(page).catch(() => []);
    vorbereitet.ok = da.ok;
    vorbereitet.toasts = ts.map((x) => x.text);
    if (!da.ok) {
      // Le TYPE du toast, jamais son mot (voir `porteRefuse`).
      const refus = porteRefuse(ts);
      return schluss({ statut: refus.length ? "BLOCKED" : "FAIL", lu: { kand, vorbereitet, refus: refusText(ts) },
        grund: refus.length
          ? `impossible de poser la periode preparatoire sur la Rechnung ${kand.nr} : la porte refuse en disant « ${refusText(ts)} »`
          : `la periode preparatoire n a pas pris sur la Rechnung ${kand.nr} : le geste « zurücksetzen » n a rien a defaire` });
    }
    const ziel = da.letzte.zeile;
    const nr = ziel.nr;
    const vorher = { von: ziel.von, bis: ziel.bis, status: ziel.status, klassen: ziel.statusKlassen };

    const klick = await rechnungKnopf(page, nr, "ghost");
    if (!klick.ok) return schluss({ statut: "BLOCKED", lu: { nr, vorher }, grund: klick.grund });
    const boite = await frageAbwarten(page);
    if (!boite.ok) {
      return schluss({ statut: "FAIL", lu: { nr, vorher },
        grund: "« ↩ zurücksetzen » n a ouvert aucune boite de confirmation : la periode saisie a la main disparait de la facture, la fiche exige la question" });
    }
    if (!boite.letzte.hatEingabe) {
      await frageAbbrechen(page);
      return schluss({ statut: "FAIL", lu: { nr, frage: boite.letzte },
        grund: "la boite de « Leistungszeitraum zurücksetzen » ne demande AUCUN motif : la fiche et la porte l exigent"
          + " (ancre : `grep -n \"async rechnungZeitraumZuruecksetzen\" src/modules/statistik/repository.js`)" });
    }
    const ja = await frageBestaetigen(page, GRUND("Leistungszeitraum zurücksetzen", "statistiker-leistungszeitraum-reset"));
    if (!ja.ok) { await frageAbbrechen(page); return schluss({ statut: "FAIL", lu: { nr, frage: boite.letzte }, grund: ja.grund }); }

    const zurueck = await warteBis(() => rechnungZeile(page, nr),
      (x) => !!x.zeile && /slate/.test(x.zeile.statusKlassen) && !x.zeile.knoepfe.some((b) => /\bghost\b/.test(b.klassen)),
      { sekunden: 60, pas: 1000 });
    const toasts = await toastsHolen(page).catch(() => []);
    if (!zurueck.ok) {
      const z = zurueck.letzte && zurueck.letzte.zeile;
      // Le TYPE du toast, jamais son mot (voir `porteRefuse`), et on ne nomme
      // pas la cause : c est le refus cite qui la porte.
      const refus = porteRefuse(toasts);
      return schluss({ statut: refus.length ? "BLOCKED" : "FAIL",
        lu: { nr, vorher, frage: boite.letzte, zeileDanach: z, toasts: toasts.map((x) => x.text), refus: refusText(toasts) },
        grund: refus.length
          ? `la porte refuse le retour au Vorschlag sur la Rechnung ${nr} : « ${refusText(toasts)} »`
          : `la ligne ${nr} dit « ${z ? z.status : "ligne absente"} » au lieu de « Vorschlag (auto) » 60 s apres la confirmation` });
    }

    const neu = await neuLaden(page);
    let nachLaden = null;
    if (neu.ok) {
      const auf2 = await zumSchirm(page, o, SCHIRM.rentab);
      if (auf2.ok) {
        await rechnungPanelOeffnen(page);
        await warten(800);
        const r = await warteBis(() => rechnungZeile(page, nr), (x) => !!x.zeile, { sekunden: 30 });
        nachLaden = r.letzte && r.letzte.zeile ? r.letzte.zeile : null;
      }
    }
    if (!nachLaden || !/slate/.test(nachLaden.statusKlassen)) {
      return schluss({ statut: "FAIL",
        lu: { nr, vorher, sofort: zurueck.letzte.zeile, nachLaden, schreibungen: neu.schreibungen },
        grund: `le retour au Vorschlag automatique a ete relu a l ecran puis n a pas survecu au rechargement (lu : « ${nachLaden ? nachLaden.status : "ligne introuvable"} »)` });
    }

    return schluss({ statut: "PASS", lu: {
      rechnung: nr,
      vorbereitet,
      periodeVorher: vorher,
      frage: boite.letzte,
      motivPflicht: !!boite.letzte.hatEingabe,
      pastilleDanach: { text: zurueck.letzte.zeile.status, klassen: zurueck.letzte.zeile.statusKlassen },
      knopfVerschwunden: !zurueck.letzte.zeile.knoepfe.some((b) => /\bghost\b/.test(b.klassen)),
      vorschlagWieder: { von: nachLaden.von, bis: nachLaden.bis },
      nachRechargement: { status: nachLaden.status, klassen: nachLaden.statusKlassen },
      toasts: toasts.map((x) => x.text),
      schreibungen: neu.schreibungen,
      gewartet_s: zurueck.gewartet_s,
    } });
  },

  // ----------------------------------------------------------
  //  S153 · Rentabilität / Defizit-Analyse › Zeitraum wählen et trier.
  //  Fiche : `PeriodSwitch` — quatre boutons Tag/Woche/Monat/Jahr, la
  //  navigation ‹ ›, « Heute » ; le choix s ecrit dans `sessionStorage`
  //  (`statistik:periode`) et SURVIT a un F5 (correctif S76) ; le selecteur
  //  « Sortierung » (Gewinn/Erlös/Kosten/Marge/Name), Gewinn par defaut,
  //  deficit d abord. Aucun droit particulier : lecture pure. Un seul etat
  //  partage entre les quatre ecrans du module.
  //
  //  UNE LECTURE SE JOUE COMME UN GESTE : on va a l ecran, on pose le choix,
  //  et on relit ce que la fiche annonce. Ici, cinq faits :
  //   1. les quatre boutons prennent la classe `on` l un apres l autre, et le
  //      titre de la periode change avec eux ;
  //   2. ‹ recule, › ramene au meme titre, « Heute » revient au jour de
  //      l horloge ;
  //   3. le tri « Name » range les Baustellen dans l ordre alphabetique, le
  //      tri « Erlös » les range du plus gros au plus petit — on relit LES
  //      LIGNES du tableau, jamais la valeur du selecteur seule ;
  //   4. la Defizit-Analyse, autre ecran, affiche LA MEME periode : c est
  //      l etat partage que la fiche promet ;
  //   5. le choix survit a un rechargement complet de la page.
  //  La periode trouvee en arrivant est reposee a la fin : cette preference
  //  appartient a l onglet, pas a la recette.
  // ----------------------------------------------------------
  "statistiker-periode": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const start = await periodeLesen(page);
    if (!start) {
      return { statut: "BLOCKED",
        grund: "la barre de periode (.st-period) n est pas rendue sur l ecran Rentabilität : PeriodSwitch absent" };
    }
    if (start.knoepfe.length !== 4) {
      return { statut: "FAIL", lu: { start },
        grund: `la barre de periode porte ${start.knoepfe.length} bouton(s) au lieu des quatre que la fiche nomme (Tag/Woche/Monat/Jahr)` };
    }

    // 1. LES QUATRE PERIODES.
    const vier = [];
    for (let i = 0; i < 4; i++) {
      const k = await periodeKlick(page, i);
      if (!k.ok) return { statut: "FAIL", lu: { start, vier }, grund: k.grund };
      const gelesen = await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === i, { sekunden: 20, pas: 400 });
      if (!gelesen.ok) {
        return { statut: "FAIL", lu: { start, vier, letzte: gelesen.letzte },
          grund: `le bouton de periode n° ${i} (« ${start.knoepfe[i].text} ») a ete clique mais la classe « on » reste sur « ${gelesen.letzte ? gelesen.letzte.aktiv : "—"} »` };
      }
      vier.push({ i, label: gelesen.letzte.aktiv, titel: gelesen.letzte.titel, gemerkt: gelesen.letzte.gemerkt });
    }
    const titelVerschieden = new Set(vier.map((v) => v.titel)).size;
    if (titelVerschieden < 2) {
      return { statut: "FAIL", lu: { vier },
        grund: `les quatre periodes rendent toutes le meme titre (« ${vier[0].titel} ») : le changement de periode ne change rien a l ancre affichee` };
    }

    // 2. LA NAVIGATION ‹ › ET « Heute », sur la semaine (la plus lisible).
    await periodeKlick(page, 1);
    await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === 1, { sekunden: 15, pas: 400 });
    const wocheStart = await periodeLesen(page);
    const zurueckK = await periodeNavi(page, "zurueck");
    if (!zurueckK.ok) return { statut: "FAIL", lu: { wocheStart }, grund: zurueckK.grund };
    const zurueck = await warteBis(() => periodeLesen(page), (p) => !!p && p.titel !== wocheStart.titel, { sekunden: 20, pas: 400 });
    if (!zurueck.ok) {
      return { statut: "FAIL", lu: { wocheStart, letzte: zurueck.letzte },
        grund: `« ‹ » a ete clique et le titre de la periode reste « ${wocheStart.titel} »` };
    }
    await periodeNavi(page, "vor");
    const vor = await warteBis(() => periodeLesen(page), (p) => !!p && p.titel === wocheStart.titel, { sekunden: 20, pas: 400 });
    await periodeNavi(page, "heute");
    const heute = await warteBis(() => periodeLesen(page), (p) => !!p && p.titel === wocheStart.titel, { sekunden: 20, pas: 400 });

    // 3. LE TRI — relu dans les LIGNES, pas dans le selecteur.
    await periodeKlick(page, 3);   // Jahr : de quoi avoir des lignes a trier
    await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === 3, { sekunden: 15, pas: 400 });
    const sortierungen = [];
    let tabelleLeer = false;
    for (const [wert, pruefe] of [
      ["name", (z) => z.map((r) => r.baustelle)],
      ["erloes", (z) => z.map((r) => zahl(r.erloes))],
    ]) {
      const s = await sortierungSetzen(page, wert);
      if (!s.ok) return { statut: "FAIL", lu: { sortierungen }, grund: s.grund };
      const t = await warteBis(async () => {
        const tt2 = await rentabTabelle(page);
        const p = await periodeLesen(page);
        return { tabelle: tt2, sortierung: p ? p.sortierung : null };
      }, (x) => x.sortierung === wert, { sekunden: 20, pas: 400 });
      const zeilen = t.letzte.tabelle ? t.letzte.tabelle.zeilen : [];
      if (!zeilen.length) { tabelleLeer = true; sortierungen.push({ wert, zeilen: 0, hinweis: "aucune Baustelle avec activite dans la periode" }); continue; }
      const werte = pruefe(zeilen);
      const geordnet = wert === "name"
        ? werte.every((x, i2) => i2 === 0 || String(werte[i2 - 1]).localeCompare(String(x), "de") <= 0)
        : werte.every((x, i2) => i2 === 0 || (werte[i2 - 1] != null && x != null && werte[i2 - 1] >= x));
      if (!geordnet) {
        return { statut: "FAIL", lu: { sortierungen, wert, werte },
          grund: `le tri « ${wert} » est pose (le selecteur le dit) mais les lignes du tableau ne suivent pas cet ordre : ${JSON.stringify(werte.slice(0, 8))}` };
      }
      sortierungen.push({ wert, zeilen: zeilen.length, ersteZeile: zeilen[0].baustelle, geordnet: true });
    }
    // Le tri revient au defaut de la maison.
    await sortierungSetzen(page, "gewinn");
    await warten(600);

    // 4. LE MEME ETAT SUR L AUTRE ECRAN.
    await periodeKlick(page, 2);   // Monat : un titre bien distinct
    const monat = await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === 2, { sekunden: 20, pas: 400 });
    if (!monat.ok) return { statut: "FAIL", lu: { vier }, grund: "la periode « Monat » ne prend pas sur l ecran Rentabilität" };
    const aufDef = await zumSchirm(page, o, SCHIRM.defizit);
    let geteilt = null;
    if (aufDef.ok) {
      const d = await warteBis(() => periodeLesen(page), (p) => !!p, { sekunden: 20, pas: 500 });
      geteilt = d.letzte;
    }

    // 5. LA SURVIE A UN F5 (correctif S76).
    const neu = await neuLaden(page);
    let nachLaden = null;
    if (neu.ok) {
      const auf2 = await zumSchirm(page, o, SCHIRM.rentab);
      if (auf2.ok) {
        const r = await warteBis(() => periodeLesen(page), (p) => !!p, { sekunden: 25, pas: 500 });
        nachLaden = r.letzte;
      }
    }
    const ueberlebt = !!nachLaden && nachLaden.aktivIndex === 2;

    // REMISE EN ETAT : la preference de l onglet retrouve sa valeur d arrivee.
    // CE N EST PAS UN FAIT DU MONDE — `statistik:periode` vit dans le
    // `sessionStorage` de CET onglet. L ANCRE ETAIT FAUSSE (23.09.2026) : la
    // chaine n est pas dans le composant, elle vit dans la logique, sous un
    // nom (`grep -n "PERIODE_MERK_KEY" src/modules/statistik/logic.js` —
    // `export const PERIODE_MERK_KEY = "statistik:periode"`). Rien n en sort
    // vers le serveur ni vers les autres profils. Ce retour est donc RAPPORTE
    // comme une mesure, et il ne commande pas le verdict : ce qu il touche, la
    // manche suivante le repose de toute facon.
    let zurueckGesetzt = null;
    let zurueckGesetztOk = null;
    if (start.aktivIndex >= 0) {
      await periodeKlick(page, start.aktivIndex);
      const r = await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === start.aktivIndex, { sekunden: 20, pas: 400 });
      zurueckGesetztOk = r.ok;
      zurueckGesetzt = r.ok ? r.letzte.aktiv : null;
    }

    if (!ueberlebt) {
      return { statut: "FAIL",
        lu: { start, vier, nachLaden, gemerktNachLaden: nachLaden ? nachLaden.gemerkt : null },
        grund: `la periode « Monat » a ete posee puis la page rechargee : l ecran revient sur « ${nachLaden ? nachLaden.aktiv : "ecran introuvable"} » — le correctif S76 (sessionStorage « statistik:periode ») ne tient pas` };
    }

    return { statut: "PASS", lu: {
      startPeriode: start.aktiv,
      vierPerioden: vier,
      navigation: {
        wocheTitel: wocheStart.titel,
        zurueckTitel: zurueck.letzte.titel,
        vorZurueckGleich: vor.ok,
        heuteGleich: heute.ok,
      },
      sortierung: { optionen: start.sortOptionen, geprueft: sortierungen, tabelleLeer },
      geteilterZustand: geteilt
        ? { schirm: "Defizit-Analyse", aktiv: geteilt.aktiv, titel: geteilt.titel,
            gleichWieRentab: geteilt.aktivIndex === 2 }
        : { schirm: "Defizit-Analyse", erreicht: false },
      nachRechargement: { aktiv: nachLaden.aktiv, titel: nachLaden.titel, gemerkt: nachLaden.gemerkt },
      ueberlebtF5: ueberlebt,
      zurueckGesetztAuf: zurueckGesetzt,
      zurueckGesetztOk,
      keinWeltfakt: "cette ancre n ecrit que `statistik:periode` dans le sessionStorage de l onglet : rien du monde VT2609 n est touche",
      schreibungen: neu.schreibungen,
    } };
  },

  // ----------------------------------------------------------
  //  S153 · Rentabilität › Exports (PDF/Excel Premium, CSV, DATEV).
  //  Fiche : cinq boutons — « PDF », « Excel », « CSV », « DATEV Buchungen »,
  //  « DATEV Lohn » (ancre : `grep -n "sec-act" src/modules/statistik/components/StatistikBereich.jsx`).
  //  Aucune garde de role sur le bouton :
  //  tout profil qui atteint l onglet exporte ce qu il voit. Rien n est
  //  ecrit dans l app : ce sont des telechargements locaux, et AUCUNE ligne
  //  de Verlauf n est posee (lecture, pas ecriture).
  //
  //  CE QU ON PEUT RELIRE, ET CE QU ON NE PEUT PAS. Un fichier tombe dans le
  //  dossier de telechargement du navigateur : ce n est pas l ecran, et ce
  //  lot n ouvre aucun systeme de fichiers. L EFFET lisible a l ecran est le
  //  toast que l app pose elle-meme, et il dit trois choses differentes
  //  (fiche, « Bords ») : « … exportiert » quand le fichier est fabrique,
  //  « Export fehlgeschlagen » quand il echoue, « Keine Lohn-Daten im
  //  Zeitraum » / « Keine Buchungen im Zeitraum » quand la periode affichee
  //  est vide. La recette pose donc la periode sur « Jahr » (le tableau
  //  porte alors des lignes, et on le VERIFIE avant de cliquer), puis elle
  //  exige de chacun des cinq boutons SA phrase de succes.
  //
  //  23.09.2026 — DEUX CORRECTIONS ICI, ET LA PREMIERE ETAIT COUTEUSE.
  //   · LES TROIS PHRASES PASSENT PAR `tt()`. Le verdict se decidait sur
  //     `/fehlgeschlagen/i` et `/Keine .* im Zeitraum/i` : sous un profil qui
  //     n est pas en allemand, cinq exports CASSES rendaient PASS. Le type du
  //     toast ne tranche pas non plus (les exports appellent `ctx.toast(msg)`
  //     sans type, et le defaut est « ok ») : on LISTE donc les six
  //     traductions, ce que la REGLE 3 autorise en second recours. Voir
  //     `EXPORT_ERFOLG`, `EXPORT_FEHLER`, `EXPORT_LEER`.
  //   · LE TEMOIN EST POSITIF. « Un toast est venu et il ne dit pas d echec »
  //     acceptait n importe quel toast d un autre coin de l app. On exige la
  //     phrase de succes de CET export-la.
  //  Un bouton clique sans AUCUN toast ne rend plus FAIL mais BLOCKED : le
  //  guetteur peut manquer un toast, et un verdict ne se pose pas sur la seule
  //  absence d une trace de trois secondes.
  // ----------------------------------------------------------
  "statistiker-rentab-export": async (page, o, g) => {
    await anfangLot(page);
    const auf = await zumSchirm(page, o, SCHIRM.rentab);
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };

    const start = await periodeLesen(page);
    if (start && start.aktivIndex !== 3) {
      await periodeKlick(page, 3);   // Jahr : la periode la plus large
      await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === 3, { sekunden: 20, pas: 400 });
    }
    const tabelle = await rentabTabelle(page);
    const zeilen = tabelle ? tabelle.zeilen.length : 0;

    const knoepfe = await exportKnoepfe(page);
    if (!knoepfe) {
      return { statut: "BLOCKED", grund: "la section 📈 RENTABILITÄT JE BAUSTELLE n est pas rendue sur l ecran" };
    }
    if (knoepfe.length < 5) {
      return { statut: "FAIL", lu: { knoepfe, zeilen },
        grund: `l en-tete 📈 porte ${knoepfe.length} bouton(s) d export au lieu des cinq que la fiche nomme (PDF, Excel, CSV, DATEV Buchungen, DATEV Lohn)` };
    }

    const NAMEN = ["PDF", "Excel", "CSV", "DATEV Buchungen", "DATEV Lohn"];
    const ergebnisse = [];
    for (let i = 0; i < 5; i++) {
      await toastsHolen(page).catch(() => []);
      const k = await exportKlick(page, i);
      if (!k.ok) { ergebnisse.push({ i, name: NAMEN[i], label: knoepfe[i].text, ok: false, grund: k.grund, toasts: [] }); continue; }
      // Le PDF et l Excel fabriquent un document complet : on laisse le temps
      // au fait, on ne devine pas une duree (REZEPTE §7.7).
      // ON ACCUMULE LES TOASTS AU LIEU DE NE GARDER QUE LE DERNIER LOT :
      // `toastsHolen` VIDE la boite a chaque appel, et le lot precedent etait
      // jete. On s arrete des qu une des trois phrases de la fiche est lue.
      const texte = [];
      const t0 = Date.now();
      let gewartet_s = 0;
      for (;;) {
        const lot = await toastsHolen(page).catch(() => []);
        for (const t of lot) texte.push(t.text);
        gewartet_s = Math.round((Date.now() - t0) / 100) / 10;
        if (sagtEine(texte, EXPORT_ERFOLG[i]) || sagtEine(texte, EXPORT_FEHLER) || sagtEine(texte, EXPORT_LEER)) break;
        if (Date.now() - t0 > 45 * 1000) break;
        await warten(700);
      }
      // LES SIX TRADUCTIONS, LISTEES (REGLE 3) — et un temoin POSITIF pour le
      // succes, non l absence d un mot d echec.
      const erfolg = sagtEine(texte, EXPORT_ERFOLG[i]);
      const fehler = sagtEine(texte, EXPORT_FEHLER);
      const leer = sagtEine(texte, EXPORT_LEER);
      ergebnisse.push({ i, name: NAMEN[i], label: knoepfe[i].text, titel: knoepfe[i].titel,
        ok: erfolg && !fehler, erfolg, fehler, leer, toasts: texte, gewartet_s });
      await warten(800);
    }

    const stumm = ergebnisse.filter((r) => !r.toasts.length);
    const kaputt = ergebnisse.filter((r) => r.fehler);
    const leerDoch = ergebnisse.filter((r) => r.leer);
    // Un toast est venu, mais aucune des trois phrases de la fiche : ni succes,
    // ni echec, ni periode vide. C est un ecran qui dit autre chose, et ca se
    // rapporte MOT POUR MOT au lieu d etre range dans « ok ».
    const unbekannt = ergebnisse.filter((r) => r.toasts.length && !r.erfolg && !r.fehler && !r.leer);

    // On repose la periode d arrivee : cette preference appartient a l onglet.
    if (start && start.aktivIndex >= 0 && start.aktivIndex !== 3) {
      await periodeKlick(page, start.aktivIndex);
      await warteBis(() => periodeLesen(page), (p) => !!p && p.aktivIndex === start.aktivIndex, { sekunden: 20, pas: 400 });
    }

    if (kaputt.length) {
      return { statut: "FAIL", lu: { zeilen, ergebnisse },
        grund: `${kaputt.length} export(s) rendent la phrase d echec de la maison (« Export fehlgeschlagen » et ses cinq`
          + ` traductions) : ${kaputt.map((r) => `${r.name} — « ${r.toasts.join(" | ")} »`).join(" ; ")}` };
    }
    if (leerDoch.length && zeilen > 0) {
      return { statut: "FAIL", lu: { zeilen, ergebnisse, summe: tabelle ? tabelle.summe : null },
        grund: `${leerDoch.map((r) => `${r.name} — « ${r.toasts.join(" | ")} »`).join(" ; ")} :`
          + ` l ecran dit « Keine … im Zeitraum » (ou l une de ses cinq traductions) alors que le tableau de la MEME`
          + ` periode porte ${zeilen} Baustelle(n)` };
    }
    if (unbekannt.length) {
      return { statut: "FAIL", lu: { zeilen, ergebnisse },
        grund: `${unbekannt.length} export(s) laissent un toast qui n est AUCUNE des trois phrases que la fiche annonce`
          + ` (succes, « Export fehlgeschlagen », « Keine … im Zeitraum », six langues listees dans la recette) :`
          + ` ${unbekannt.map((r) => `${r.name} — « ${r.toasts.join(" | ")} »`).join(" ; ")}` };
    }
    if (stumm.length) {
      // 23.09.2026 — CE VERDICT REPOSAIT SUR UN TOAST ABSENT, ET RIEN D AUTRE.
      // Un export ne laisse aucune trace ailleurs qu a l ecran (le fichier tombe
      // dans le dossier de telechargement, que ce lot n ouvre pas), et le
      // guetteur de toasts peut en MANQUER un : son etat vit dans
      // `window.__rzToasts` et ne survit pas de lui-meme a un rechargement
      // (ancre : `grep -n "__rzToastsAn" scripts/v10/schirm/proben/_rz-el-gemeinsam.mjs`).
      // « Silence » et « toast manque » ne se distinguent pas ici : le doute
      // reste rouge, mais il reste BLOCKED — non mesure — et non FAIL, qui
      // affirmerait un fait que l instrument ne peut pas etablir.
      return { statut: "BLOCKED", lu: { zeilen, ergebnisse },
        grund: `${stumm.length} bouton(s) d export n ont laisse AUCUN toast en 45 s : ${stumm.map((r) => r.name).join(", ")}.`
          + " L effet d un export n est lisible qu au toast, et l instrument ne distingue pas un export muet d un"
          + " toast manque par le guetteur : ces fonctions ne sont pas mesurees." };
    }

    return { statut: "PASS", lu: {
      periode: "Jahr",
      baustellenImZeitraum: zeilen,
      summe: tabelle ? tabelle.summe : null,
      knoepfe: knoepfe.map((k) => k.text),
      // Le temoin est POSITIF : chacun des cinq a rendu SA phrase de succes,
      // reconnue dans les six langues.
      exporte: ergebnisse.map((r) => ({ name: r.name, label: r.label, erfolgssatzGelesen: r.erfolg,
        toasts: r.toasts, gewartet_s: r.gewartet_s })),
      keinVerlauf: "aucune trace attendue : la fiche dit qu un export est une lecture, pas une ecriture",
      periodeZurueck: start ? start.aktiv : null,
    } };
  },
};

// ============================================================
//  CE QUE LA LECTURE DU CODE A FAIT APPARAITRE, ET QUI N EST PAS CORRIGE ICI
//  (une recette ne touche pas a l application — REZEPTE §4.4).
//
//  1. `RechnungZeitraumVorschlag`, ancre : `grep -n "const setZ"` dans StatistikBereich.jsx et 775-777 :
//     les DEUX champs de date d une facture ecrivent `state:finanzen` a
//     chaque frappe (`setZ` appelle `setFin` directement), SANS passer par
//     `statistikRepository.rechnungZeitraumSetzen`, donc sans garde du mois
//     clos, sans motif et sans ligne de Verlauf. Et cette ecriture SUFFIT a
//     deplacer l argent : `buildGeld` (lib/geld.js l.216) ne regarde que
//     `F.regZeit[r.nr]` et son `von`/`bis` — jamais `akzeptiert`. L Erlös
//     d une facture change donc de chantiers DES la frappe, et le bouton
//     « ✓ Übernehmen » ne fait que poser l etiquette « übernommen » sur un
//     fait deja accompli. L en-tete du composant promet pourtant l inverse
//     en toutes lettres : « L'écran n'écrit `setFin` QUE si la porte a dit
//     oui ». La recette en prend acte, mesure l effet et ne contourne rien —
//     mais elle en tire une consequence : puisque la frappe elle-meme deplace
//     l argent, les deux ancres du Leistungszeitraum ne frappent QUE sur une
//     facture encore vierge, et retirent leur entree sur tous leurs chemins de
//     sortie. Une facture dont un humain a saisi la periode n est jamais
//     touchee : les deux ancres rendent BLOCKED quand il n existe plus aucune
//     ligne vierge.
//
//  2. `ZuordnungTab`, StatistikBereich.jsx l.451-484 : « ↩ Alle Zuordnungen
//     zurücksetzen » est un geste du TOUT, alors que son voisin « ablehnen »
//     a recu une variante sur SELECTION le 04.09 (l.492-522) et que les
//     cases a cocher sont deja rendues. Defaire N imputations d argent sans
//     pouvoir en choisir aucune est exactement l asymetrie que le commentaire
//     de la l.442 reproche a l etat d avant, dans l autre sens. C est ce qui
//     oblige cette recette a photographier LES DEUX files, a refuser de jouer
//     tant qu une decision ne serait pas reposable, puis a tout reposer carte
//     par carte — sans jamais employer un bouton de masse pour restaurer.
//
//  3. `ZuordnungTab`, StatistikBereich.jsx l.620-626 : la cible d une
//     Zuordnung (`→ Baustelle`) et la provenance de la decision (auteur,
//     date, dans un `<span class="fns">`) vivent dans le MEME noeud
//     `.kf-item-g`. Un lecteur qui prend le texte de la ligne lit
//     « Baustelle · Anna Muster · 24.07.2026 » et croit tenir un nom de
//     chantier. La recette clone le noeud et en retire `.fns` ; l ecran, lui,
//     gagnerait a porter la cible dans son propre element.
// ============================================================

// ============================================================
//  24.09.2026 — LA SEQUENCE FINALE : « ↩ Alle Zuordnungen zurücksetzen »
//  POUR DE VRAI (statistiker-alle-zuruecksetzen).
//
//  Hors fenetre, le geste refuse avant le premier clic des que ✅ porte une
//  decision du monde : defaire fait `delete zuordnungen[kostenId]`, et le
//  refaire (`zuordnungSetzen`) ecrirait `zugeordnetVon`, `zugeordnetAm` et
//  `ts` du jour — la memoire de 27 decisions de la campagne remplacee par
//  celle de la sonde. DANS LA FENETRE photo A → restauration de A,
//  `state:statistik` (STATE_KEYS) est rendu entier par la restauration :
//  le geste GLOBAL se joue, et on ne repose RIEN carte par carte.
//
//  LE GESTE ET SA RELECTURE : le bouton de ✅ (classe, jamais mot), la boite
//  relue — elle DOIT exiger un motif (la fiche et la porte l exigent) —, le
//  motif marque du lot, puis LES COMPTEURS des deux sections relus dans la
//  MEME lecture, 240 s au plus : ✅ baisse, 📥 monte. La porte saute, position
//  par position, les couts d un mois CLOS (`zuordnungenZuruecksetzen` :
//  2026-09 l est, 2026-10 aussi si l ordre de la fenetre n a pas ete tenu) :
//  ce qui RESTE dans ✅ est compte et dit, et le toast chiffre les deux
//  nombres (defaites / sautees) — lus en chiffres, jamais en mots. La carte
//  temoin (la premiere decision photographiee, par sa SIGNATURE) est relue
//  grise dans 📥 quand elle n etait pas d un mois clos : mesure, pas verdict.
//  Si l ancre a du fabriquer sa propre position (✅ vide a l arrivee), elle la
//  retire a la fin, comme hors fenetre.
//  Ecrit : state:statistik (zuordnungen : les decisions defaites sont
//  effacees), state:notifv2 (cloche a dispo:statistiker), state:eventlog
//  (kosten_zuordnung_zurueckgesetzt). Aucune RPC serveur sans le mode
//  `tables` (dualSchreiben) : la recette refuse de jouer quand il est arme.
//  ORDRE : APRES chefin-kosten-zuordnung (fragment gf, rang 3), qui tranche un
//  Vorschlag ; AVANT la cloture de 2026-10 (rangs 90+), sans quoi les
//  positions d octobre seraient sautees elles aussi.
// ============================================================
async function zuruecksetzenImFenster(page, o, { erledigt, offenVorher, zuRetten, selbstGelegt }) {
  const schluss = {
    phase: SCHLUSS_PHASE,
    schreibt: "state:statistik (zuordnungen defaites : clefs effacees), state:notifv2 (cloche dispo:statistiker), state:eventlog (kosten_zuordnung_zurueckgesetzt)",
    backup_keys: ["state:statistik", "state:notifv2", "state:eventlog"],
    retrait: "aucun dans la recette : la restauration de la photo A rend les 27+ decisions, auteurs et dates compris",
    nicht_rueckgaengig: "rien du magasin ; une RPC kosten_zuordnung_zuruecksetzen (mode tables) ne le serait pas — refusee plus bas",
  };
  const aufraeumen = async () => {
    if (!selbstGelegt) return null;
    const r = await positionEntfernen(page, o, POS_EINZELN).catch((e) => ({ ok: false, grund: String((e && e.message) || e) }));
    return r.ok ? "position d essai retiree" : `position d essai NON retiree : ${r.grund}`;
  };
  const w = stagingWache(page);
  if (!w.ok) return { statut: "BLOCKED", lu: { schluss: { ...schluss, wache: w }, aufgeraeumt: await aufraeumen() },
    grund: `statistiker-alle-zuruecksetzen · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${w.grund}` };
  const tabellen = await page.evaluate(() => { try { return localStorage.getItem("v2:write_to"); } catch { return null; } }).catch(() => null);
  if (tabellen === "tables") {
    return { statut: "BLOCKED", lu: { schluss, aufgeraeumt: await aufraeumen() },
      grund: "SEQUENCE FINALE · ce profil Chrome ecrit aussi dans les tables serveur (localStorage v2:write_to = « tables ») : la RPC kosten_zuordnung_zuruecksetzen ne serait pas rendue par la restauration. Rien n a ete touche" };
  }
  await toastsHolen(page).catch(() => []);
  const klick = await alleZuruecksetzenKlick(page);
  if (!klick.ok) return { statut: "BLOCKED", lu: { erledigt, schluss, aufgeraeumt: await aufraeumen() }, grund: `SEQUENCE FINALE · ${klick.grund}` };
  const boite = await frageAbwarten(page);
  if (!boite.ok) return { statut: "FAIL", lu: { erledigt, schluss, aufgeraeumt: await aufraeumen() }, grund: "SEQUENCE FINALE · « ↩ Alle Zuordnungen zurücksetzen » n a ouvert aucune boite de confirmation" };
  if (!boite.letzte.hatEingabe) {
    await frageAbbrechen(page);
    return { statut: "FAIL", lu: { frage: boite.letzte, schluss, aufgeraeumt: await aufraeumen() },
      grund: "SEQUENCE FINALE · la boite de « Alle Zuordnungen zurücksetzen » ne demande AUCUN motif : la fiche et la porte l exigent" };
  }
  const ja = await frageBestaetigen(page, GRUND("Alle Zuordnungen zurücksetzen · Schlusssequenz", "statistiker-alle-zuruecksetzen"));
  if (!ja.ok) { await frageAbbrechen(page); return { statut: "FAIL", lu: { frage: boite.letzte, schluss, aufgeraeumt: await aufraeumen() }, grund: `SEQUENCE FINALE · ${ja.grund}` }; }
  const vorE = erledigt.zahl || 0;
  const vorO = offenVorher ? offenVorher.zahl || 0 : 0;
  const geleert = await warteBis(
    async () => ({ erl: await sektionLesen(page, SEK.erledigt), off: await sektionLesen(page, SEK.vorschlaege) }),
    (x) => !!x.erl && !!x.off && x.erl.zahl != null && x.erl.zahl < vorE && (x.off.zahl || 0) > vorO,
    { sekunden: 240, pas: 1500 });
  const toasts = await toastsHolen(page).catch(() => []);
  const porte = porteGesagt(toasts);
  const nachher = geleert.letzte || {};
  const lu = {
    frage: boite.letzte, motif_gesetzt: !!(ja.gefuellt && ja.gefuellt.grund),
    erledigt_vorher: vorE, erledigt_nachher: nachher.erl ? nachher.erl.zahl : null,
    offen_vorher: vorO, offen_nachher: nachher.off ? nachher.off.zahl : null,
    porte, toasts: toasts.map((t) => t.text), entschieden_photographiert: zuRetten.length, gewartet_s: geleert.gewartet_s, schluss,
  };
  if (!geleert.ok) {
    const refus = toasts.filter((t) => String((t && t.typ) || "") === "err");
    const gesperrt = (porte.zurueck === 0 && porte.gesperrt > 0) || (porte.zurueck == null && refus.length > 0);
    lu.aufgeraeumt = await aufraeumen();
    return { statut: gesperrt ? "BLOCKED" : "FAIL", lu,
      grund: gesperrt
        ? `SEQUENCE FINALE · aucune des ${vorE} decisions n a pu etre defaite : la porte a ${porte.zurueck === 0 ? `defait 0 et saute ${porte.gesperrt} position(s) d un mois clos` : "refuse"} — « ${toasts.map((t) => t.text).join(" | ")} »`
        : `SEQUENCE FINALE · la section ✅ comptait ${vorE} decision(s) et n a pas diminue (ou 📥 n a pas augmente) 240 s apres la confirmation${toasts.length ? ` ; l ecran dit « ${toasts.map((t) => t.text).join(" | ")} »` : ""}` };
  }
  if (zuRetten[0]) {
    const zeuge = await warteBis(() => kartenMitSignatur(page, SEK.vorschlaege, zuRetten[0].sig),
      (x) => !!x && x.some((k) => statusVonChip(k.chipKlassen) === "vorschlag"), { sekunden: 60 });
    const karte = zeuge.ok && zeuge.letzte ? zeuge.letzte.find((k) => statusVonChip(k.chipKlassen) === "vorschlag") : null;
    lu.zeugenkarte = karte ? { titel: karte.titel, chip: karte.chip, klassen: karte.chipKlassen }
      : `la premiere decision photographiee (« ${zuRetten[0].titel} ») ne se relit pas grise dans 📥 : elle est peut-etre d un mois clos (sautee par la porte, voir lu.porte)`;
  }
  lu.uebersprungen = lu.erledigt_nachher;
  lu.aufgeraeumt = await aufraeumen();
  return { statut: "PASS", lu };
}

// ------------------------------------------------------------
//  24.09.2026 — SEQUENCE FINALE : LA GARDE D HOTE (ET DU MODE « tables »)
//  AVANT LE PREMIER GESTE.
//  Sous JOSAN_V10_SCHLUSSSEQUENZ=spielen, l ancre refuse de jouer hors du
//  staging AVANT que le Kern ne fabrique sa position d essai (✅ vide a
//  l arrivee) : rien n est touche. Sans la variable, le Kern joue seul,
//  verdict inchange.
// ------------------------------------------------------------
{
  const kernAlleZuruecksetzen = GESTE["statistiker-alle-zuruecksetzen"];
  GESTE["statistiker-alle-zuruecksetzen"] = async (page, o, g) => {
    if (SCHLUSS_PHASE === "spielen") {
      const w = stagingWache(page);
      if (!w.ok) return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: w } }, grund: `statistiker-alle-zuruecksetzen · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ${w.grund}` };
      const ziel = await page.evaluate(() => { try { return localStorage.getItem("v2:write_to"); } catch { return null; } }).catch(() => null);
      if (ziel === "tables") return { statut: "BLOCKED", lu: { schluss: { phase: SCHLUSS_PHASE, wache: w, write_to: ziel } }, grund: "statistiker-alle-zuruecksetzen · SEQUENCE FINALE REFUSEE, RIEN N A ETE TOUCHE : ce profil Chrome ecrit aussi dans les tables serveur (localStorage v2:write_to = « tables ») — la position d essai et la RPC ne seraient pas rendues par la restauration de la photo A" };
    }
    return kernAlleZuruecksetzen(page, o, g);
  };
}
