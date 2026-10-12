// ============================================================
//  BLOC BE · material · lot 3 — 10 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S100  material-transferieren  QR-Verfolgung › Übersicht / Bericht — « ⇄ Transferieren » (Baustelle → Baustelle)
//   S101  material-sammel-rueckgabe  QR-Verfolgung › Übersicht — Sammel-Rückgabe (retour par exception)
//   S101  material-rueckgabe-freigeben  QR-Verfolgung › Prüfung — « ✓ Freigeben » (une Rückgabe soumise par un Mitarbeiter)
//   S101  material-rueckgabe-ablehnen  QR-Verfolgung › Prüfung — « Ablehnen » (une Rückgabe soumise, refusée)
//   S102  material-rueckgabe-decision-changer  QR-Verfolgung › Prüfung — « ↩ Entscheidung ändern » (démentir une Freigabe ou un refus)
//   S102  material-vorschlaege-radar  QR-Verfolgung › Vorschläge — accepter / refuser un Vorschlag du radar
//   S103  material-nicht-angekommen  QR-Verfolgung › Journal — « ⚠ Nicht angekommen » (Fehlschlag) & la veille automatique des 14 jours
//   S103  material-fehlschlag-aufheben  QR-Verfolgung › Journal — « ↺ Fehlschlag aufheben »
//   S103  material-menge-korrigieren  QR-Verfolgung › Journal — « ✎ Menge » (corriger la quantité d'une écriture)
//   S104  material-annahme-korrigieren  QR-Verfolgung › Journal — « ✎ Doch voll erhalten / Doch abgelehnt / Teilannahme » (corriger une réponse d'Übergabe)
// ============================================================
//
//  UN SEUL ECRAN, SIX ONGLETS, ET UNE SEULE PIECE QUI PORTE TOUT.
//
//  Les dix fonctions vivent dans `MaterialVerfolgung.jsx`, rendu ici par
//  l entree de menu « Material-QR » (PLANUNG, data-view `matverfolgung`,
//  App.jsx l.2034 -> MatVerfolgungStandalone l.10032). Six onglets, dans cet
//  ordre de code (l.743-750), et l ORDRE ne se traduit pas :
//    0 Übersicht · 1 Prüfung · 2 Vorschläge · 3 Bericht · 4 Journal · 5 Artikel
//
//  LE FIL DU LOT. Huit des dix ancres demandent qu il existe, a l ecran, une
//  piece de materiel dans un etat precis. Une seule piece les sert toutes, et
//  c est le TRANSFERT qui la fabrique : `transferBuchen` (repository.js:855)
//  ecrit DEUX mouvements lies par un `transferId` — une Rückgabe sur la
//  Baustelle source, et une Ausgabe sur la Baustelle cible en
//  `uebergabeArt: "depot"` (defaut depuis le n°142 : « le receveur est sur
//  l autre chantier, il confirmera »). Cette Ausgabe en depot SANS reponse est
//  exactement ce que reclament :
//    · material-nicht-angekommen   (bouton « ⚠ Nicht angekommen » visible
//      seulement quand `uebergabeNochUnterwegs` est vrai, logic.js:1265) ;
//    · material-fehlschlag-aufheben (une Ausgabe `fehlgeschlagen`) ;
//    · material-menge-korrigieren  (une ecriture d OCTOBRE, ni stornee ni
//      fehlgeschlagen, sans `einheitNr`).
//  Ces trois-la partagent donc UN banc : `werkbankSichern`, qui retrouve la
//  paire par son motif (prefixe `BE-MAT3` dans la colonne Documentation) et
//  ne la refabrique que si elle a disparu (REZEPTE §7.17 : « le fait est la
//  ligne, on ne repose jamais ce qui est la »).
//
//  CHAQUE ANCRE SE REJOUE SEULE. Le lanceur (rz-be-material.schirm.mjs) joue
//  les gestes dans l ordre du PLAN, pas dans l ordre de cette table : aucune
//  ancre ne peut supposer qu une autre est passee avant elle. Chacune amene
//  donc le banc dans l etat dont elle a besoin — y compris en LEVANT un
//  Fehlschlag pose par une voisine, ou en le POSANT : fabriquer une
//  precondition a l ecran est permis, c est le geste lui-meme qui doit etre
//  mesure. PERMIS SUR LE BANC, c est-a-dire sur les lignes marquees `BE-MAT3`
//  et sur elles seules. Une precondition qui exigerait de toucher a une piece
//  TROUVEE dans le monde ne se fabrique pas : le geste rend BLOCKED en nommant
//  l ancre qui poserait la piece manquante.
//
//  CE LOT NE TOUCHE QUE CE QU IL A FABRIQUE. Ordre du 13.09 : « ne pas
//  effacer les donnees de test ». Le staging porte la campagne VT2609 —
//  quinze Mitarbeiter, sept Baustelles, quatorze jours de mouvements. Une
//  recette a le droit de defaire CE QU ELLE A POSE ELLE-MEME, sous son propre
//  motif (`BE-MAT3`). Elle n a PAS le droit de corriger, dementir, refuser ou
//  recomposer un objet TROUVE dans le monde — ni pour jouer la fonction, ni
//  pour se fabriquer une precondition. Quand la precondition ne peut pas etre
//  fabriquee sans toucher au monde, le geste rend BLOCKED en NOMMANT ce qui
//  manque et l ancre qui le poserait. Un BLOCKED honnete vaut mieux qu un vert
//  paye par une donnee detruite.
//
//  ET « REMETTRE EN PLACE » N EST PAS UNE RESTAURATION. Il a longtemps ete
//  ecrit ici que trois ancres remettaient le monde dans l etat ou elles
//  l avaient trouve. C est faux, et le code des portes le dit :
//    · `rueckgabeNeuEntscheiden` (repository.js:1169) SUPPRIME la
//      contre-ecriture `rueckgabe_pruefung` d origine ; le retour en fabrique
//      une AUTRE, avec un id neuf, l heure REELLE du jour et le compte du
//      banc — le `pruefNotiz` du vrai controleur est perdu ;
//    · `annahmeKorrigieren` (repository.js:1332) fait de meme avec la
//      contre-ecriture de la reponse, et pose A DEMEURE `ersteAnnahme` +
//      « ✎ Annahme korrigiert » sur la ligne d un homme que personne n avait
//      corrigee ; deux cloches partent vers lui, deux lignes entrent au
//      Verlauf universel ;
//    · un refus de Vorschlag `nachbestellen` ecrit une clef SANS composante de
//      temps (`nachbestellen|<artikelId>`, logic.js:2302) : aucun ecran ne
//      sait la retirer, l alerte de stock est eteinte pour toujours.
//  Aucune de ces trois portes ne rend la piece d origine. Les ancres
//  concernees ne jouent donc plus que sur des pieces marquees `BE-MAT3`, et
//  la « remise en etat » n est plus presentee comme un retour a l identique :
//  c est une seconde correction, marquee elle aussi, qui laisse les deux
//  pastilles au Journal.
//
//  Ce qui RESTE au monde apres le lauf : une (ou deux) piece(s) deplacee(s)
//  d une Baustelle a une autre par les transferts de ce lot, et les pastilles
//  de correction posees sur LES LIGNES DE CE LOT. Le total dehors ne bouge
//  pas, aucun montant ne bouge ; le pupitre le sait par `notizen`.
//
//  CE QUI EST LU DANS LE CODE, JAMAIS DEVINE :
//   · les onglets : `.plan-toolbar .seg2 button`, le choisi porte `on` (l.756).
//   · Übersicht : la section « RÜCKGABEN OFFEN » se reconnait a son `.sec-n`
//     = « ↩ » (l.818) ; une position = `.kf-liste > .kf-item`, son nom dans
//     `.kf-item-t`, sa Baustelle dans `.kf-chip.blau`, son bouton de transfert
//     commence par « ⇄ ». Sa part en Prüfung est le `.kf-chip.orange` qui
//     COMMENCE PAR « ⏳ » : la meme classe porte aussi « 🚪 Baustelle gelöscht ·
//     Frist: 21.09.2026 » (l.978), dont la date se lisait « 21,09 pieces ».
//     Meme regle pour « ⏰ überfällig », `.kf-chip.rot` comme « 🚪 Empfänger
//     entfernt » (l.966). La classe dit la couleur, le pictogramme dit le fait.
//   · le formulaire de transfert (l.196-272) : `input[list=mat-transfer-ziele]`
//     (Ziel), `input.w-menge` (Menge), les DEUX `select.inp` dans l ordre
//     Empfänger puis Zustand, les `input.w-text` dans l ordre Grund puis
//     « Warum NICHT ein Eingeplanter ». Une option d Empfänger DEJA planifie
//     porte « ✓ » devant son nom (l.230) ; sa `value` reste le nom nu.
//   · Prüfung : `.mat-pruef-grid article` (l.1059), boutons `.btn-mini.green`
//     (Freigeben) et `.btn-mini.red` (Ablehnen) — DESACTIVES tant que la photo
//     n a pas fini de charger (`gepruefteUploads`, l.1076) ; le formulaire de
//     refus est le `.kf-lt-akt` qui contient un `input.inp` (l.1084-1098).
//   · « Zuletzt entschieden » : `.kf-liste .kf-item` avec `.kf-chip.gruen`
//     (freigegeben) ou `.kf-chip.rot` (abgelehnt) et un seul `button.btn-ghost.sm`
//     (« ↩ Entscheidung ändern », l.1126).
//   · Vorschläge : `.kf-item.mat-vorschlag-card`, `.bst-ok` (Übernehmen),
//     `.bst-nein` (Ablehnen), le motif dans `.mat-vorschlag-reject input.inp`
//     et son envoi `.mat-vorschlag-reject .bst-nein.solid`. Le TYPE se lit a
//     l emoji de `.kf-item-t` — « 🛒 » nachbestellen, « ↩ » rueckgabe_faellig,
//     « ➡ » ausgeben_geplant (MaterialVorschlaege.jsx l.24-28) : l emoji ne se
//     traduit pas, le libelle du chip si.
//   · Journal : `table.tbl.mv-journal`, huit colonnes ; la ligne porte les
//     classes `storniert` / `fehlgeschlagen` (l.1198), les pastilles vivent
//     dans `.mv-doku-chips` et les boutons dans `.kf-lt-akt`.
//   · la boite de la maison : `.modal-bg[role=dialog][aria-modal=true]` puis
//     `.modal.frage-box`, titre `.modal-h b`, texte `.frage-t`, details
//     `.frage-det`, et les deux boutons de `.m-actions` — Annuler
//     `button.btn-ghost` (rendu en premier), Valider `button.btn-prim`
//     (Bestaetigen.jsx l.128-152). DEUX champs partagent `.frage-voll` : le
//     MOTIF (`textarea` si `mehrzeilig`, sinon `input`, SANS
//     `autocapitalize`, bloc rendu EN PREMIER) et le MOT de securite (`input`
//     AVEC `autocapitalize="characters"`, dont le `placeholder` EST le mot).
//     Le discriminateur est l attribut, jamais le libelle : celui-ci passe
//     par `tt()` et se dit en six langues.
//
//   · CE LOT NE TOUCHE AUCUN DES QUATRE DIALOGUES NOUVEAUX du 23.09. Il ne
//     va jamais au Wochenplan (la « Bestätigung » d un homme deja confirme,
//     App.jsx `toggleConf`), ni a l onglet « Artikel » de cet ecran (la
//     corbeille « Artikel wirklich aus dem Inventar entfernen? », qui est
//     l ancre `material-artikel-supprimer` d un AUTRE lot), ni au
//     Rechnung-Abgleich LN, ni au Leitstand Kraftstoff, ni au KlaerungTab du
//     Lohn : `REITER.artikel` est declare pour l ordre du code et n est
//     choisi par aucune des dix ancres. Les sept gestes qui passent par une
//     boite y repondent DEJA ; ce qui change pour eux, c est que le champ du
//     motif est desormais rempli AVANT de lire l etat du bouton.
//
//  UN STATUT SE LIT DANS SA PASTILLE, JAMAIS DANS UN BOUTON QUI LE PROPOSE.
//  « ⚠ Nicht angekommen » est un bouton d ACTION ; l etat, lui, est le
//  `.wchip.mv-fehl` de la colonne Aktion et la classe `fehlgeschlagen` de la
//  ligne. De meme « ✓ Freigeben » n a jamais dit qu une Rückgabe etait
//  freigegeben : c est le `.kf-chip.gruen` de « Zuletzt entschieden » qui le
//  dit.
//
//  ON MESURE L EFFET, JAMAIS LE CLIC. Sept des dix gestes passent par une
//  boite `frage()` a motif obligatoire : le clic seul n a alors RIEN fait. On
//  ouvre la boite, on la LIT (titre et details : ils nomment ce qui va se
//  passer), on remplit, on confirme, puis on relit la liste. Un bouton
//  desactive n est pas un bouton : `klickSelektor` l ecarte deja.
// ============================================================
import { warten, schreibungenAbwarten } from "../_vt2609-kampagne.mjs";
import { feldSetzen, toastsHorchen, toastsHolen } from "../_rz-el-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { waehlen, wahlOptionenLesen } from "../_hauswahl.mjs";
import { fensterPruefen } from "./_schluss-fenster.mjs";

// AUDIT DU 08.10.2026 (lot 1) : la Sammel-Rückgabe porte deux sortes de
// listes de la maison (MaterialVerfolgung.jsx l.839 la Baustelle, l.864
// l exception de chaque ligne). Les exceptions suivent AUSNAHME_ARTEN
// (material/bestandslage.js l.192), apres « alles zurück » (valeur vide) :
// leur RANG est la clef, leur valeur n est pas dans le DOM.
const AUSNAHME_ARTEN = ["fehlt", "defekt", "verweigert", "verloren", "transfer"];

// ------------------------------------------------------------
//  LES CONSTANTES DU LOT. Tout ce que ce lot fabrique porte le prefixe
//  `BE-MAT3` DANS SON MOTIF — et le motif d un transfert devient la `notiz`
//  des deux mouvements (`Transfer A → B — <grund>`, repository.js:880), donc
//  il se relit dans la colonne « Zustand / Dokumentation » du Journal. C est
//  par lui, et par lui seul, que ce lot retrouve ses propres pieces sans
//  jamais toucher a celles du monde joue.
// ------------------------------------------------------------
const MARKE = "BE-MAT3";
const STANDARD_TAG = "2026-10-07";
/** Le Journal rend AU PLUS 300 lignes (`.slice(0, 300)`, MaterialVerfolgung.jsx
 *  l.345). On lit TOUJOURS cette fenetre entiere. Une fenetre plus courte fait
 *  passer une ligne de ce lot pour absente sur un sol de quatorze jours — et
 *  surtout, un COMPTAGE tronque ment : c est par un comptage tronque que ce lot
 *  reutilisait un numero de transfert deja pris et relisait, en guise de preuve,
 *  la paire d un lauf precedent. */
const JOURNAL_MAX = 300;
const tagVon = (g) => (g && g.tag) || STANDARD_TAG;
const werkbankGrund = (g) => MARKE + " Werkbank · Materialpruefung " + tagVon(g);

// ------------------------------------------------------------
//  24.09.2026 — LES PIECES DU LOT material-4 QUE CE LOT RECONNAIT POUR SIENNES.
//
//  Deux ancres de ce lot attendent une piece qu un compte mNN a posee, et le
//  profil material ne peut pas la poser a sa place. Leur precondition vient
//  donc du lot material-4, rejoue sous m01 AVANT ce profil (be-lauf.mjs,
//  UMSPIELER `vorher`), et elle porte les marques de CE lot-la, jamais
//  « BE-MAT3 » :
//   · la Rückgabe soumise par material-ma-rueckgabe-einreichen : article
//     d essai « BE-MAT4 Verlustprobe <jour> », Nachricht du Mitarbeiter
//     « BE-MAT4-RUECK-<lauf> » (`marke("RUECK")`, material-4) ;
//   · la remise « am Ausgabeort ablegen » du semoir « ma-uebergabe-saat »
//     (material-4), Notiz « BE-MAT4-UEB <jour> », confirmee par
//     material-ma-uebergabe-bestaetigen.
//  Le tour 5 le mesurait : une Rückgabe BE-MAT4 attendait en Prüfung (tuile
//  « 1 in Prüfung » de m01 a 03:06:44, APRES le passage de ce lot a 03:06:07)
//  et material-rueckgabe-ablehnen n aurait de toute facon reconnu que
//  « BE-MAT3 ». Ce sont des pieces du bloc BE, sur l article d essai du bloc :
//  les refuser, dementir la decision ou corriger la reponse ne touche aucun
//  objet de la campagne.
// ------------------------------------------------------------
const MAT4_ARTIKEL = (g) => "BE-MAT4 Verlustprobe " + tagVon(g);
const MAT4_RUECK_MARKE = "BE-MAT4-RUECK";
const MAT4_UEB_MARKE = "BE-MAT4-UEB";
/** Une carte de Prüfung posee par le bloc BE : marque de ce lot, ou Rückgabe
 *  de l article d essai du lot 4 portant sa marque de soumission. */
const eigeneRueckgabe = (k, g) => (k.nachricht || "").includes(MARKE) || (k.text || "").includes(MARKE)
  || (k.name === MAT4_ARTIKEL(g) && (k.nachricht || "").includes(MAT4_RUECK_MARKE));
/** Une remise du bloc BE dans la colonne Documentation du Journal. */
const eigeneRemise = (doku) => String(doku || "").includes(MARKE) || String(doku || "").includes(MAT4_UEB_MARKE);
const transferGrund = (g, n) => MARKE + " Transfer Nr. " + n + " · Materialpruefung " + tagVon(g);

/** Les six onglets, dans l ordre du code (MaterialVerfolgung.jsx l.743). */
const REITER = { uebersicht: 0, pruefung: 1, vorschlaege: 2, bericht: 3, journal: 4, artikel: 5 };

const nn = (s) => String(s || "").replace(/\s+/g, " ").trim();
/** Le premier nombre d un texte (« 2 draußen · seit 24.09.2026 » -> 2). */
const ersteZahl = (s) => {
  const m = String(s || "").replace(/ /g, " ").match(/-?\d+(?:[.,]\d+)?/);
  return m ? Number(String(m[0]).replace(",", ".")) : null;
};

// ============================================================
//  1. L APPROCHE DE L ECRAN
// ============================================================

/** L ecran Material-QR est-il rendu ? On vise la CLASSE, jamais le libelle :
 *  `.ln-mgmt.mat-verf` est la racine de MaterialVerfolgung, et sa barre
 *  `.plan-toolbar .seg2` porte SIX boutons. Aucune langue ne traduit cela. */
const verfolgungDa = (page) => page.evaluate(() => {
  const wurzel = document.querySelector(".ln-mgmt.mat-verf");
  const tb = wurzel && wurzel.querySelector(".plan-toolbar");
  const btns = tb ? [...tb.querySelectorAll(".seg2 button")] : [];
  return {
    da: !!wurzel && btns.length >= 6,
    anzahl: btns.length,
    gewaehlt: btns.findIndex((b) => b.classList.contains("on")),
    beschriftungen: btns.map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()),
  };
});

/** Va a l ecran Material-QR. `naviZu` juge sur le LIBELLE de l entree active,
 *  et ce libelle est traduit : on lui donne `vue` (data-view, le seul nom
 *  unique du menu) et on tranche ensuite sur la SIGNATURE de l ecran. */
async function zurVerfolgung(page, o) {
  const jetzt = await verfolgungDa(page);
  if (jetzt.da) { await toastsHorchen(page); return { ok: true, wie: "deja affiche", ecran: jetzt }; }
  const nav = await naviZu(page, o, "PLANUNG", "Material-QR", { vue: "matverfolgung" });
  for (let i = 0; i < 30; i++) {
    const m = await verfolgungDa(page);
    if (m.da) { await toastsHorchen(page); return { ok: true, wie: "menu", nav: nav.ok, ecran: m }; }
    await warten(500);
  }
  return { ok: false,
    grund: "ecran Material-QR non atteint : " + ((nav && nav.grund)
      || "aucune racine `.ln-mgmt.mat-verf` avec six onglets `.plan-toolbar .seg2 button` apres 15 s") };
}

/** Choisit un onglet par son INDEX et MESURE l effet : le bouton porte-t-il
 *  `on` ? Un clic sans changement d etat n est pas un changement d onglet. */
async function reiterSetzen(page, idx) {
  const vorher = await verfolgungDa(page);
  if (!vorher.da) return { ok: false, grund: "la barre d onglets de Material-QR n est pas rendue" };
  if (vorher.gewaehlt === idx) return { ok: true, wie: "deja choisi", beschriftung: vorher.beschriftungen[idx] };
  const geklickt = await page.evaluate((i) => {
    const w = document.querySelector(".ln-mgmt.mat-verf .plan-toolbar");
    const b = w ? [...w.querySelectorAll(".seg2 button")][i] : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  }, idx);
  if (!geklickt) return { ok: false, grund: "le bouton d onglet n° " + idx + " n est pas cliquable" };
  for (let i = 0; i < 24; i++) {
    await warten(400);
    const m = await verfolgungDa(page);
    if (m.gewaehlt === idx) return { ok: true, wie: "clic", beschriftung: m.beschriftungen[idx] };
  }
  return { ok: false, grund: "l onglet n° " + idx + " ne devient pas actif (la classe « on » reste ailleurs)" };
}

/** Amene l ecran ET l onglet. Rend { ok, grund } — un seul point de sortie
 *  pour les dix ancres, donc un seul motif de BLOCKED quand l ecran manque. */
async function aufReiter(page, o, name) {
  const e = await zurVerfolgung(page, o);
  if (!e.ok) return e;
  const r = await reiterSetzen(page, REITER[name]);
  if (!r.ok) return { ok: false, grund: "onglet « " + name + " » : " + r.grund };
  await warten(600);
  return { ok: true, ecran: e.ecran, onglet: r.beschriftung };
}

/** Recharge la page et attend que la barre laterale revienne. C est LUI qui
 *  fait la difference entre « React affiche » et « le serveur a garde »
 *  (REZEPTE §7.16 : on attend d abord que les ecritures soient parties). */
async function neuLaden(page) {
  const schreibungen = await schreibungenAbwarten(page, 240);
  await page.reload({ waitUntil: "networkidle2" });
  for (let i = 0; i < 80; i++) {
    const nav = await page.evaluate(() => !!document.querySelector(".side-nav"));
    if (nav) { await toastsHorchen(page); return { ok: true, schreibungen }; }
    await warten(500);
  }
  return { ok: false, grund: "aucune barre laterale apres le rechargement", schreibungen };
}

// ============================================================
//  2. LA BOITE DE LA MAISON (`frage`, Bestaetigen.jsx)
//
//  Sept des dix gestes s arretent ICI. Un geste arrete sur une boite de
//  dialogue ne rend ni erreur ni compte : le clic « a marche », et rien n a
//  ete ecrit. On lit donc la boite, on la remplit, on la confirme, et on
//  verifie qu elle s est REFERMEE.
//
//  DEUX CHAMPS PORTENT LA MEME CLASSE `.frage-voll`, ET LES CONFONDRE EST UN
//  FAUX ROUGE GARANTI (Bestaetigen.jsx l.98-126) :
//    · le MOTIF (`eingabe`) est un `textarea.inp.frage-voll` quand
//      `eingabe.mehrzeilig`, sinon un `input.inp.frage-voll` SANS
//      `autocapitalize` ; son bloc `.frage-blk` est rendu EN PREMIER ;
//    · le MOT de securite (`wort`) est TOUJOURS un `input.inp.frage-voll`
//      AVEC `autocapitalize="characters"`, `autocomplete="off"`,
//      `spellcheck="false"`, et son `placeholder` EST le mot a taper.
//  Le discriminateur employe ici est donc `autocapitalize`, avec l ordre du
//  DOM en ceinture : ni l un ni l autre ne depend de la langue, alors que le
//  libelle (`aria-label`, `.frage-lbl`) passe par `tt()` et se dit en six
//  langues (de, tr, fr, en, ro, pl).
//
//  LE BOUTON NE S OUVRE QUE QUAND TOUT EST REMPLI :
//  `frei = wortStimmt(wort, wortEingabe) && (!eingabe.pflicht || freitext.trim())`
//  (l.46-47). On remplit donc CE QUE LA BOITE DEMANDE — le motif, le mot, ou
//  les deux — puis on RELIT l etat du bouton. On ne force JAMAIS un clic sur
//  un bouton `disabled` et on n appelle jamais la porte par-dessus l ecran :
//  quand le bouton reste ferme apres remplissage, c est un FAIT qui se dit,
//  en nommant le champ reste vide et le `title` du bouton (l.146-149).
//
//  ET LE MOTIF EST UNE TRACE. Tout ce que ce lot ecrit dans ce champ porte
//  `BE-MAT3`, le nom de l ancre jouee et le jour de campagne : le geste se
//  reconnait ensuite dans le Verlauf, dans les cartes et dans la colonne
//  « Zustand / Dokumentation » du Journal. C est exactement par la que les
//  ancres de ce lot retrouvent LEUR propre geste au tour suivant au lieu
//  d en poser un second.
// ============================================================

/** Le motif d une boite : marque du lot, ancre jouee, ce qui est fait, jour
 *  de campagne. Un champ Pflicht ne recoit jamais une chaine vide — et un
 *  motif anonyme ne se retrouve pas au Verlauf. */
const boxGrund = (anker, was, g) => MARKE + " · " + anker + " · " + was + " (" + tagVon(g) + ")";

const modalLesen = (page) => page.evaluate(() => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return null;
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const ok = m.querySelector(".m-actions .btn-prim");
  // LA STRUCTURE, JAMAIS LE LIBELLE. `autocapitalize="characters"` n est pose
  // que sur le champ du MOT (Bestaetigen.jsx l.121) ; le champ du motif ne le
  // porte dans aucune langue. Et le bloc du motif precede toujours celui du
  // mot dans le DOM, ce qui borne le `find` par en dessous.
  const felder = [...m.querySelectorAll(".frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const grundEl = felder.find((el) => !istWort(el)) || null;
  const wortEl = felder.find(istWort) || null;
  return {
    titel: n((m.querySelector(".modal-h b") || {}).innerText),
    text: n((m.querySelector(".frage-t") || {}).innerText),
    details: n((m.querySelector(".frage-det") || {}).innerText).slice(0, 400),
    label: n((m.querySelector(".frage-lbl") || {}).innerText),
    // `eingabe` garde son sens d origine : la boite attend-elle un MOTIF ?
    // Un champ de MOT seul n est pas une saisie de motif — c est la confusion
    // que l ancienne lecture `!!querySelector(".frage-voll")` aurait faite.
    eingabe: !!grundEl,
    grundFeld: grundEl ? {
      tag: grundEl.tagName.toLowerCase(),
      mehrzeilig: grundEl.tagName === "TEXTAREA",
      label: n(grundEl.getAttribute("aria-label")),
      wert: String(grundEl.value || ""),
    } : null,
    wortFeld: wortEl ? {
      wort: String(wortEl.getAttribute("placeholder") || ""),
      wert: String(wortEl.value || ""),
    } : null,
    felder: felder.length,
    okLabel: n(ok && ok.innerText),
    okAktiv: !!ok && !ok.disabled,
    okTitel: n(ok && ok.getAttribute("title")),
  };
});

/** Attend l apparition de la boite (elle suit un `await` cote app). */
async function modalAbwarten(page, sekunden = 10) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    const m = await modalLesen(page);
    if (m) return m;
    if (Date.now() > fin) return null;
    await warten(300);
  }
}

/** Remplit CE QUE LA BOITE DEMANDE : le motif, le mot, ou les deux.
 *
 *  CES CHAMPS SONT CONTROLES PAR REACT. Poser `.value` ne suffit pas — le
 *  composant ne voit rien, `freitext` reste vide et le bouton reste ferme. On
 *  passe par le setter natif du prototype, puis on emet un `input` qui
 *  BOUILLONNE : c est mot pour mot le geste de `feldSetzen`
 *  (_rz-el-gemeinsam.mjs), et la valeur est RELUE dans la foulee.
 *
 *  Le mot a taper est le `placeholder` du champ (l.124), a defaut le `<b>` du
 *  libelle de son bloc (l.118) : ni l un ni l autre ne passe par `tt()`, le
 *  mot est le meme dans les six langues. */
const modalFelderFuellen = (page, motiv) => page.evaluate((motiv) => {
  const m = document.querySelector(".modal.frage-box");
  if (!m) return { ok: false, grund: "la boite `.modal.frage-box` a disparu avant d etre remplie" };
  const felder = [...m.querySelectorAll(".frage-voll")];
  const istWort = (el) => el.tagName === "INPUT"
    && String(el.getAttribute("autocapitalize") || "").toLowerCase() === "characters";
  const schreib = (el, v) => {
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    setter.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return el.value === String(v);
  };
  const grundEl = felder.find((el) => !istWort(el)) || null;
  const wortEl = felder.find(istWort) || null;
  const out = { ok: true, felder: felder.length, grundDa: !!grundEl, wortDa: !!wortEl,
    grundGesetzt: null, wortGesetzt: null, wort: null };
  if (grundEl && motiv != null) out.grundGesetzt = schreib(grundEl, motiv);
  if (wortEl) {
    const blk = wortEl.closest(".frage-blk");
    const fett = blk && blk.querySelector(".frage-lbl b");
    const wort = String(wortEl.getAttribute("placeholder") || "")
      || String((fett && fett.textContent) || "").trim();
    out.wort = wort;
    out.wortGesetzt = wort ? schreib(wortEl, wort) : false;
  }
  return out;
}, motiv == null ? null : String(motiv));

/** Remplit (si la boite a une saisie) puis confirme. Rend ce que la boite
 *  DISAIT et si elle s est refermee — jamais « le clic n a pas leve d erreur ».
 *
 *  `anker` / `g` — de quoi fabriquer une TRACE marquee quand l appelant ne
 *  donne pas de motif et que la boite en reclame un (cas d une boite qui
 *  GAGNE son champ Pflicht sans changer de titre : le geste repondait deja,
 *  mais le bouton resterait ferme sur un champ vide).
 *
 *  `titelMuss` — UN GESTE NE CONFIRME JAMAIS UNE BOITE QU IL N A PAS RECONNUE.
 *  La colonne Aktion du Journal porte aussi « ↩ Storno », « ✖ Verlust »,
 *  « 💥 Schaden » et « 🗑 » ; cette derniere ouvre une boite a champ Pflicht,
 *  SANS mot de securite, qui efface une ligne du Verlauf « unwiderruflich »
 *  (MaterialVerfolgung.jsx l.452-466). Une boite remplie et confirmee a
 *  l aveugle sur un index perime detruirait une piece du monde joue. Quand un
 *  appelant donne le titre attendu et que la boite en porte un autre, on ANNULE
 *  et on rend l erreur : c est un refus, jamais un clic. */
async function modalAntworten(page, text, { titelMuss = null, anker = null, g = null } = {}) {
  const vorher = await modalAbwarten(page, 12);
  if (!vorher) return { ok: false, grund: "aucune boite `.modal.frage-box` ne s est ouverte en 12 s" };
  if (titelMuss && !titelMuss.test(vorher.titel || "")) {
    await modalAbbrechen(page);
    return { ok: false, boite: vorher, abgebrochen: true,
      grund: "la boite ouverte s intitule « " + (vorher.titel || "?") + " » et ne correspond pas a ce que le geste a demande ("
        + String(titelMuss) + ") : elle a ete ANNULEE sans etre confirmee. Soit le clic est tombe sur un autre bouton de la ligne, soit l ecran n est pas en allemand — dans les deux cas on ne confirme pas" };
  }
  // LE MOTIF : celui que le geste donne, ou, a defaut, une trace marquee du
  // lot. Jamais une chaine vide dans un champ que la boite exige.
  const motiv = (text == null || !String(text).trim())
    ? boxGrund(anker || "material-3", vorher.titel || "Bestätigung", g)
    : String(text);

  let gefuellt = null;
  if (vorher.eingabe || vorher.wortFeld) {
    gefuellt = await modalFelderFuellen(page, vorher.eingabe ? motiv : null);
    if (!gefuellt.ok) return { ok: false, boite: vorher, grund: gefuellt.grund };
    if (vorher.eingabe && gefuellt.grundGesetzt === false) {
      return { ok: false, boite: vorher, gefuellt,
        grund: "le champ du MOTIF (" + vorher.grundFeld.tag + ".inp.frage-voll) ne relit pas la valeur posee : React n a pas vu la saisie" };
    }
    if (vorher.wortFeld && gefuellt.wortGesetzt === false) {
      return { ok: false, boite: vorher, gefuellt,
        grund: "le champ du MOT (input.inp.frage-voll[autocapitalize=characters]) ne relit pas le mot « " + (gefuellt.wort || vorher.wortFeld.wort || "?") + " »" };
    }
    await warten(350);
  }
  const bereit = await modalLesen(page);
  if (!bereit || !bereit.okAktiv) {
    // ON NE CONTOURNE PAS LE CHAMP. Un bouton ferme APRES qu on a rempli tout
    // ce que la boite demande est un FAIT : on le dit, on nomme le champ reste
    // vide et le titre que le bouton porte (Bestaetigen.jsx l.146-149), et on
    // referme. Forcer le clic, ou appeler la porte du magasin par-dessus
    // l ecran, rendrait un vert qui ne prouve rien.
    const b = bereit || vorher;
    const leer = [];
    if (b.grundFeld && !String(b.grundFeld.wert || "").trim()) {
      leer.push("le champ du MOTIF (" + b.grundFeld.tag + ".inp.frage-voll, libelle « " + (b.grundFeld.label || "?") + " ») est reste VIDE");
    }
    if (b.wortFeld && !String(b.wortFeld.wert || "").trim()) {
      leer.push("le champ du MOT (input.inp.frage-voll[autocapitalize=characters], mot attendu « " + (b.wortFeld.wort || "?") + " ») est reste VIDE");
    }
    await modalAbbrechen(page);
    return { ok: false, boite: b, gefuellt, abgebrochen: true,
      grund: "le bouton de confirmation « " + (b.okLabel || "?") + " » de la boite « " + (b.titel || "?")
        + " » reste FERME apres avoir rempli ce qu elle demande"
        + (b.okTitel ? " — le bouton dit : « " + b.okTitel + " »" : "")
        + (leer.length ? " — " + leer.join(" ; ") : " — les " + (b.felder || 0) + " champ(s) sont pourtant relus remplis")
        + ". On ne force pas un clic sur un bouton desactive : la boite a ete ANNULEE" };
  }
  // 24.09.2026 (contre-verification, tour 4) — UNE BOITE EN CHASSE UNE AUTRE
  // DANS LE MEME EMPLACEMENT. `zahlUndGrund` (MaterialVerfolgung.jsx l.635)
  // enchaine DEUX `frage()` (le NOMBRE, puis le MOTIF) : la seconde s ouvre
  // des que la premiere se resout, dans le MEME `.modal.frage-box`. Attendre
  // que « aucune boite » ne reste, comme ici, ne voit donc JAMAIS la boite
  // du nombre se refermer sur un geste en deux temps — la boite du motif
  // occupe deja la place. On compare desormais la SIGNATURE de la boite lue
  // avant le clic (titel+text+label) : elle a « ferme » des qu une AUTRE
  // boite (ou aucune) occupe l emplacement, meme si une chaine se poursuit.
  const vorherSig = `${vorher.titel}|${vorher.text}|${vorher.label}`;
  await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-prim");
    if (b && !b.disabled) b.click();
  });
  for (let i = 0; i < 30; i++) {
    await warten(300);
    const jetzt = await modalLesen(page);
    if (!jetzt || `${jetzt.titel}|${jetzt.text}|${jetzt.label}` !== vorherSig) {
      return { ok: true, boite: vorher, gefuellt, motif: vorher.eingabe ? motiv : null };
    }
  }
  return { ok: false, boite: vorher, gefuellt,
    grund: "la boite ne s est pas refermee apres la confirmation" };
}

/** Referme une boite restee ouverte (on ne laisse jamais un modal derriere
 *  soi : l ancre suivante cliquerait dans le vide). */
async function modalAbbrechen(page) {
  const da = await modalLesen(page);
  if (!da) return false;
  await page.evaluate(() => {
    const b = document.querySelector(".modal.frage-box .m-actions .btn-ghost");
    if (b) b.click();
  });
  await warten(400);
  return true;
}

/** Les toasts apparus depuis le dernier releve, en une phrase. Un refus de
 *  porte (mois clos, plafond de stock, droit) n existe QUE la. */
async function toastText(page) {
  const l = await toastsHolen(page);
  return (l || []).map((t) => t.text).join(" | ");
}

// ============================================================
//  3. LES LECTEURS D ECRAN (un par surface, tous par classe)
// ============================================================

/** La section d un onglet, reconnue par son pictogramme `.sec-n` — « ↩ »
 *  pour RÜCKGABEN OFFEN, « ✅ » pour RÜCKGABEN PRÜFEN, « 🕓 » pour le
 *  JOURNAL. Le pictogramme n est pas traduit ; le titre, lui, l est. */
const abschnittTitel = (page, ic) => page.evaluate((ic) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === ic);
  return s ? n((s.querySelector(".sec-t") || {}).innerText) : null;
}, ic);

/** Les positions de « RÜCKGABEN OFFEN » (onglet Übersicht). */
const offenePositionen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "↩");
  if (!sec) return null;
  const items = [...sec.querySelectorAll(".kf-liste > .kf-item")];
  return {
    titel: n((sec.querySelector(".sec-t") || {}).innerText),
    sammelWahl: !!sec.querySelector("select.w-text, .jw.w-text"),   // audit lot 1 : les deux formes
    zeilen: items.map((it, i) => {
      const chipBs = it.querySelector(".kf-chip.blau");
      const zeile = it.querySelector(".kf-item-z span");
      // UNE CLASSE NE DIT PAS DE QUOI ON PARLE. Trois chips differents se
      // partagent `.kf-chip.orange` sur cette ligne — « ⏳ n in Prüfung »
      // (l.951) et « 🚪 Baustelle gelöscht · Frist: 21.09.2026 » (l.978) — et
      // deux se partagent `.kf-chip.rot` — « ⏰ überfällig » (l.950) et
      // « 🚪 Empfänger entfernt » (l.966). Lire la CLASSE seule faisait
      // retrancher « 21,09 pieces en Prüfung » a toute position dont la
      // Baustelle avait ete supprimee : `frei` tombait a 0, la position etait
      // ecartee, et quatre ancres rendaient BLOCKED sur un chip qui parlait
      // d une echeance. Le pictogramme de tete, lui, ne se traduit pas.
      const orange = [...it.querySelectorAll(".kf-chip.orange")].map((c) => n(c.innerText));
      const rot = [...it.querySelectorAll(".kf-chip.rot")].map((c) => n(c.innerText));
      return {
        i,
        name: n((it.querySelector(".kf-item-t") || {}).innerText).replace(/^📦\s*/, ""),
        baustelle: n(chipBs && chipBs.innerText).replace(/^🚧\s*/, ""),
        mengeText: n(zeile && zeile.innerText),
        ueberfaellig: rot.some((c) => c.startsWith("⏰")),
        empfaengerEntfernt: rot.some((c) => c.startsWith("🚪")),
        baustelleEntfallen: orange.some((c) => c.startsWith("🚪")),
        inPruefungChips: orange.filter((c) => c.startsWith("⏳")),
        andereChips: [...orange, ...rot].filter((c) => !c.startsWith("⏳") && !c.startsWith("⏰")),
        transferKnopf: [...it.querySelectorAll("button")].some((b) => n(b.innerText).startsWith("⇄")),
        text: n(it.innerText).slice(0, 220),
      };
    }),
  };
});

/** Le Journal, ligne par ligne. Class-based de bout en bout : la langue de
 *  l ecran ne change ni les classes, ni les pictogrammes, ni les nombres. */
const journalLesen = (page, max = 60) => page.evaluate((max) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.tbl.mv-journal");
  if (!t) return null;
  const zeilen = [...t.querySelectorAll("tbody tr")].slice(0, max).map((tr, i) => {
    const td = [...tr.querySelectorAll("td")];
    const doku = td[6] ? n(td[6].innerText) : "";
    const chips = td[6] ? [...td[6].querySelectorAll(".wchip")].map((c) => n(c.innerText)) : [];
    const aktionChips = td[1] ? [...td[1].querySelectorAll(".wchip")].map((c) => ({
      text: n(c.innerText), storno: c.classList.contains("mv-storno"), fehl: c.classList.contains("mv-fehl"),
    })) : [];
    const knoepfe = [...tr.querySelectorAll(".kf-lt-akt button")].map((b, k) => ({
      k, text: n(b.innerText), aus: !!b.disabled,
    }));
    return {
      i,
      wann: td[0] ? n(td[0].innerText) : "",
      aktion: td[1] ? n(td[1].innerText) : "",
      typ: td[1] ? (n(td[1].innerText).startsWith("➡") ? "ausgabe"
        : n(td[1].innerText).startsWith("↩") ? "rueckgabe"
          : n(td[1].innerText).startsWith("✖") ? "verlust"
            : n(td[1].innerText).startsWith("💥") ? "schaden" : "?") : "?",
      material: td[2] ? n(td[2].innerText) : "",
      menge: td[3] ? n(td[3].innerText) : "",
      baustelle: td[4] ? n(td[4].innerText) : "",
      empfaenger: td[5] ? n(td[5].innerText) : "",
      doku,
      chips,
      aktionChips,
      storniert: tr.classList.contains("storniert"),
      fehlgeschlagen: tr.classList.contains("fehlgeschlagen"),
      knoepfe,
    };
  });
  return { anzahl: zeilen.length, zeilen };
}, max);

/** Clique le bouton n° `k` de la ligne n° `i` du Journal. On vise la FEUILLE
 *  (un `button`), jamais l emballage, et on refuse un bouton desactive. */
const journalKnopfKlick = (page, i, k) => page.evaluate(({ i, k }) => {
  const t = document.querySelector("table.tbl.mv-journal");
  const tr = t ? [...t.querySelectorAll("tbody tr")][i] : null;
  const b = tr ? [...tr.querySelectorAll(".kf-lt-akt button")][k] : null;
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return true;
}, { i, k });

/** 24.09.2026 — CLIQUER UNE LIGNE QU ON RETROUVE, PAS UN INDEX QU ON A LU.
 *
 *  `journalKnopfKlick` prend deux nombres lus a un aller et joues au suivant.
 *  Entre les deux, une invalidation de React Query recompose la table (le
 *  Journal se retrie sur `ts` a chaque ecriture, MaterialVerfolgung.jsx
 *  l.354) : le rang `i` designe alors une AUTRE ligne, et le rang `k` un
 *  AUTRE bouton de cette autre ligne — la colonne Aktion porte aussi
 *  « ↩ Storno », « ✖ Verlust », « 💥 Schaden » et « 🗑 ». Le geste ne rendrait
 *  meme pas un rouge honnete : le titre de la boite ouverte peut ressembler
 *  a celui qu on attendait (`/Annahme korrigieren/i` reconnait aussi
 *  « Teilannahme korrigieren »).
 *
 *  Ici la ligne se RETROUVE par sa signature et le bouton par son LIBELLE,
 *  dans le MEME `evaluate` : rien ne s intercale entre la lecture et le clic.
 *
 *  L HORLOGE DE LA CAMPAGNE EST FIGEE : les remises d essai de plusieurs
 *  laufs portent la MEME heure, le meme article, le meme chantier et le meme
 *  destinataire. La signature seule ne les separe donc pas, et `sig.nth`
 *  designe LAQUELLE, dans l ordre du tableau. Ce rang-la, lui, ne glisse pas :
 *  `annahmeKorrigieren` REMPLACE la ligne sur place (repository.js l.1481) et
 *  n ajoute qu une `rueckgabe`, et le tri du Journal est stable a `ts` egal.
 *  Deux boutons de meme libelle sur la ligne visee : on REFUSE, on ne tire
 *  pas au sort. */
const zeilenKnopfKlick = (page, sig, text, marken) => page.evaluate(({ sig, text, marken }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.tbl.mv-journal");
  if (!t) return { ok: false, grund: "la table du Journal (`table.tbl.mv-journal`) n est plus rendue" };
  const passend = [...t.querySelectorAll("tbody tr")].filter((tr) => {
    const td = [...tr.querySelectorAll("td")];
    if (td.length < 7) return false;
    const doku = n(td[6].innerText);
    return n(td[1].innerText).startsWith("➡")
      && n(td[0].innerText) === sig.wann && n(td[2].innerText) === sig.material
      && n(td[4].innerText) === sig.baustelle && n(td[5].innerText) === sig.empfaenger
      && (marken || []).some((m) => doku.includes(m));
  });
  if (!passend.length) return { ok: false, gleiche: 0, grund: "la ligne de ce lot n est plus lisible au Journal" };
  const nth = sig.nth || 0;
  const ziel = passend[nth];
  if (!ziel) {
    return { ok: false, gleiche: passend.length,
      grund: "la " + (nth + 1) + "e ligne de cette signature n est plus au Journal : il n en reste que " + passend.length };
  }
  const knoepfe = [...ziel.querySelectorAll(".kf-lt-akt button")].map((b) => ({ b, text: n(b.innerText) }));
  const gelesen = knoepfe.map((k) => k.text);
  const treffer = knoepfe.filter((k) => k.text === text);
  if (!treffer.length) return { ok: false, gleiche: passend.length, gelesen, grund: "le bouton « " + text + " » n est pas sur la ligne relue (boutons lus : " + gelesen.join(" · ") + ")" };
  if (treffer.length > 1) return { ok: false, gleiche: passend.length, gelesen, grund: treffer.length + " boutons de la ligne portent le libelle « " + text + " »" };
  const b = treffer[0].b;
  if (b.disabled) return { ok: false, gleiche: passend.length, gelesen, grund: "le bouton « " + text + " » est desactive" + (b.title ? " — il dit : « " + n(b.title) + " »" : "") };
  b.scrollIntoView({ block: "center", behavior: "instant" });
  const r = b.getBoundingClientRect();
  if (!(r.width > 0 && r.height > 0)) return { ok: false, gleiche: passend.length, gelesen, grund: "le bouton « " + text + " » n a aucune surface a l ecran" };
  b.click();
  return { ok: true, text, gelesen, gleiche: passend.length, nth,
    rect: { x: Math.round(r.x), y: Math.round(r.y), b: Math.round(r.width), h: Math.round(r.height) } };
}, { sig, text, marken });

/** Les cartes de l onglet Prüfung, avec l etat REEL de leurs deux boutons
 *  (la photo doit avoir fini de charger — sinon la decision serait prise a
 *  l aveugle, l.1076-1081). */
const pruefKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karten = [...document.querySelectorAll(".mat-pruef-grid article")];
  return karten.map((k, i) => {
    const gr = k.querySelector("button.btn-mini.green");
    const rt = k.querySelector("button.btn-mini.red");
    // LA SIGNATURE DE LA CARTE, pas seulement son nom d article. Quinze
    // hommes rendent les memes articles : « Zuletzt entschieden » porte
    // couramment plusieurs cartes du meme nom, les unes vertes, les autres
    // rouges. Sans le porteur et le chantier, la relecture d apres le geste
    // peut tomber sur la carte d un AUTRE. Les deux vivent dans `.kf-item-z`,
    // derriere des pictogrammes que la langue ne traduit pas (l.1068).
    const felder = [...k.querySelectorAll(".kf-item-z span")].map((s) => n(s.innerText));
    const nachIc = (ic) => (felder.find((f) => f.startsWith(ic)) || "").slice(ic.length).trim();
    // Le message du Mitarbeiter, lu A PART : c est LUI qui porte le motif d une
    // Rückgabe deposee par une recette (`Nachricht des Mitarbeiters`, l.1071).
    // Le chercher dans un `text` tronque a 320 le ferait passer pour absent la
    // moitie du temps — et une marque lue comme absente, ici, change la cible.
    const det = [...k.querySelectorAll(".mat-pruef-details span")].map((s) => n(s.innerText));
    return {
      i,
      text: n(k.innerText).slice(0, 600),
      nachricht: det.length > 1 ? det[1] : "",
      name: n((k.querySelector(".kf-item-t") || {}).innerText).replace(/^📦\s*/, ""),
      maName: nachIc("👤"), baustelle: nachIc("🚧"), eingereicht: nachIc("🕒"),
      freigebenDa: !!gr, freigebenAktiv: !!gr && !gr.disabled,
      ablehnenDa: !!rt, ablehnenAktiv: !!rt && !rt.disabled,
    };
  });
});

/** « Zuletzt entschieden » : la seule surface du depot ou une decision de
 *  Rückgabe se dement. Le STATUT se lit dans la pastille, jamais ailleurs. */
const entschiedeneLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const items = [...document.querySelectorAll(".kf-liste > .kf-item")];
  return items.map((it, i) => {
    const chip = it.querySelector(".kf-chip");
    // Le porteur, le chantier et le MOTIF de la decision, chacun derriere son
    // pictogramme (l.1119-1123). Le motif tape EST l identifiant de la
    // decision qu on vient d ecrire : on le lit a part plutot que de le
    // chercher dans un `text` tronque, qui le couperait sans le dire.
    const felder = [...it.querySelectorAll(".kf-item-z span")].map((s) => n(s.innerText));
    const nachIc = (ic) => (felder.find((f) => f.startsWith(ic)) || "").slice(ic.length).trim();
    return {
      i,
      gruen: it.classList.contains("gruen"),
      rot: it.classList.contains("rot"),
      chip: n(chip && chip.innerText),
      name: n((it.querySelector(".kf-item-t") || {}).innerText).replace(/^📦\s*/, ""),
      maName: nachIc("👤"), baustelle: nachIc("🚧"),
      pruefer: nachIc("✅"), notiz: nachIc("📝"),
      aendernDa: !!it.querySelector("button.btn-ghost.sm"),
      // 500 et non 260 : la carte porte, TOUT A LA FIN, le motif de la
      // decision (« 📝 … », l.1122) et la mention « ↩ zuvor : … ». Les
      // couper reviendrait a ne pas pouvoir relire ce qu on vient d ecrire.
      text: n(it.innerText).slice(0, 500),
    };
  }).filter((x) => x.gruen || x.rot);
});

/** Les cartes du radar. Le TYPE vient de l emoji, jamais du chip traduit. */
const vorschlagKarten = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const karten = [...document.querySelectorAll(".kf-item.mat-vorschlag-card")];
  return karten.map((k, i) => {
    const titel = n((k.querySelector(".kf-item-t") || {}).innerText);
    const ic = titel.slice(0, 2).trim().charAt(0);
    return {
      i,
      titel,
      typ: titel.startsWith("🛒") ? "nachbestellen"
        : titel.startsWith("↩") ? "rueckgabe_faellig"
          : titel.startsWith("➡") ? "ausgeben_geplant" : "?",
      ic,
      chip: n((k.querySelector(".kf-chip") || {}).innerText),
      detail: n((k.querySelector(".mv-detail") || {}).innerText).slice(0, 200),
      fakten: [...k.querySelectorAll(".mv-fakt")].map((f) => n(f.innerText)),
      uebernehmenDa: !!k.querySelector("button.bst-ok"),
      ablehnenDa: !!k.querySelector("button.bst-nein"),
    };
  });
});

/** Clique un bouton d une carte du radar (par index de carte et par classe). */
const vorschlagKnopf = (page, i, klasse) => page.evaluate(({ i, klasse }) => {
  const k = [...document.querySelectorAll(".kf-item.mat-vorschlag-card")][i];
  const b = k ? k.querySelector(klasse) : null;
  if (!b || b.disabled) return false;
  b.scrollIntoView({ block: "center", behavior: "instant" });
  b.click();
  return true;
}, { i, klasse });

// ============================================================
//  4. LE BANC : UN TRANSFERT, DEUX MOUVEMENTS, ET DE QUOI JOUER TROIS ANCRES
// ============================================================

/** Les lignes du Journal que CE LOT a posees (leur `notiz` porte `BE-MAT3`,
 *  parce que le motif d un transfert devient la notiz des deux mouvements). */
function eigeneZeilen(journal) {
  if (!journal) return [];
  return journal.zeilen.filter((z) => z.doku.includes(MARKE));
}

/** Le motif EXACT et STABLE d une ligne de ce lot, extrait de sa colonne
 *  Documentation. Le texte de cette cellule GROSSIT au fil des gestes (elle
 *  porte « erfasst von … », puis les pastilles ✎/↺) : une cle de recherche
 *  taillee sur ce qu on lit AUJOURD HUI ne retrouverait plus la meme ligne
 *  demain. Tous les motifs du lot se terminent par le jour du geste, et cette
 *  fin ne bouge jamais : c est elle qui borne la cle.
 *
 *  LE PIEGE, CORRIGE : la borne s ecrivait `[^\d]*` — « pas de chiffre entre la
 *  marque et la date ». Elle tenait pour le motif du banc
 *  (« BE-MAT3 Werkbank · Materialpruefung 2026-10-07 ») et tombait pour celui
 *  d un transfert (« BE-MAT3 Transfer Nr. 1 · … ») : le « 1 » cassait la classe,
 *  la cle se degradait en « BE-MAT3 » NU, et `paarVon` appariait alors
 *  l Ausgabe d un transfert avec la Rückgabe d un AUTRE. « ✎ Menge » corrigeait
 *  -1 de chaque cote de deux transferts differents : une piece naissait sur une
 *  Baustelle et disparaissait ailleurs. On borne donc sans gourmandise, en
 *  autorisant les chiffres du milieu — la premiere date ISO qui suit la marque
 *  est toujours le jour du geste (les dates de l ecran, elles, s ecrivent
 *  JJ.MM.AAAA et ne peuvent pas etre prises pour elle).
 *
 *  Rend `null` quand la borne n existe pas : un appelant qui recevrait « BE-MAT3 »
 *  nu croirait tenir une cle et en tiendrait une qui attrape tout le lot. */
function motivVon(doku) {
  const m = String(doku || "").match(new RegExp(MARKE + "[\\s\\S]*?\\d{4}-\\d{2}-\\d{2}"));
  return m ? m[0].trim() : null;
}

/** La paire d un transfert donne : son Ausgabe (cible) et sa Rückgabe (source),
 *  reconnues par le MEME motif dans la colonne Documentation. */
function paarVon(journal, motiv, ankerAusgabe = null) {
  if (!motiv || motiv === MARKE) return { ausgabe: null, rueckgabe: null };
  const mein = eigeneZeilen(journal).filter((z) => z.doku.includes(motiv));
  const ausgabe = (ankerAusgabe && mein.find((z) => z === ankerAusgabe))
    || mein.find((z) => z.typ === "ausgabe") || null;
  // LES DEUX LIGNES D UN TRANSFERT NAISSENT AU MEME INSTANT : `transferBuchen`
  // (repository.js:876) calcule UN seul `ts` et le donne aux deux mouvements.
  // Quand deux transferts partagent le meme motif — deux laufs du meme jour de
  // campagne — c est cet horodatage, et lui seul, qui les departage. Apparier
  // au premier venu corrigerait -1 sur l Ausgabe de l un et -1 sur la Rückgabe
  // de l autre : une piece naitrait ici et disparaitrait la-bas.
  const rueckgabe = ausgabe
    ? (mein.find((z) => z.typ === "rueckgabe" && z.wann === ausgabe.wann) || null)
    : null;
  return { ausgabe, rueckgabe };
}

/** Pose un transfert A -> B depuis « RÜCKGABEN OFFEN ».
 *
 *  Chaque champ est pose PUIS relu : le select des Empfänger se REPEUPLE
 *  quand la Ziel-Baustelle change (l.220 vide `empfaenger`), et le champ
 *  « Warum NICHT ein Eingeplanter » n apparait qu apres le choix d un nom
 *  hors plan (l.244). Poser les six champs dans le meme bloc synchrone
 *  mesurerait l ecran d avant. */
async function transferBuchen(page, o, { grundText, menge = 2 }) {
  const auf = await aufReiter(page, o, "uebersicht");
  if (!auf.ok) return { ok: false, grund: auf.grund };

  const liste = await offenePositionen(page);
  if (!liste) return { ok: false, grund: "la section « RÜCKGABEN OFFEN » (.sec-n = « ↩ ») n est pas rendue sur l onglet Übersicht" };
  if (!liste.zeilen.length) return { ok: false, grund: "aucune position dehors : « RÜCKGABEN OFFEN » est vide, il n y a rien a transferer" };

  // La source : une position qui porte assez de marchandise ET qui offre le
  // bouton. `mengeText` est « <n> draußen · seit … » : le premier nombre est
  // ce qui est dehors, et la part « in Prüfung » a son propre chip.
  const kandidaten = liste.zeilen
    .map((z) => ({ ...z, dr: ersteZahl(z.mengeText) || 0,
      pruef: z.inPruefungChips.reduce((s, c) => s + (ersteZahl(c) || 0), 0) }))
    .map((z) => ({ ...z, frei: Math.max(0, z.dr - z.pruef) }))
    .filter((z) => z.transferKnopf && z.frei >= 1)
    .sort((a, b) => b.frei - a.frei);
  if (!kandidaten.length) {
    return { ok: false, lu: liste,
      grund: "aucune position de « RÜCKGABEN OFFEN » n offre a la fois le bouton « ⇄ Transferieren » et au moins une piece hors Prüfung" };
  }
  const quelle = kandidaten[0];
  const m = Math.max(1, Math.min(menge, quelle.frei));

  // Ouvrir le formulaire SOUS la ligne choisie (il se rend dans le .kf-item).
  const geoeffnet = await page.evaluate((i) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "↩");
    const it = sec ? [...sec.querySelectorAll(".kf-liste > .kf-item")][i] : null;
    const b = it ? [...it.querySelectorAll("button")].find((x) => n(x.innerText).startsWith("⇄")) : null;
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  }, quelle.i);
  if (!geoeffnet) return { ok: false, lu: quelle, grund: "le bouton « ⇄ Transferieren » de la position « " + quelle.name + " · " + quelle.baustelle + " » est absent ou desactive" };
  await warten(700);

  // Le formulaire est celui qui porte l input a datalist `mat-transfer-ziele`.
  const form = await page.evaluate(() => {
    const inp = document.querySelector("input[list=mat-transfer-ziele]");
    const root = inp && inp.closest(".kf-lt-akt");
    if (!root) return null;
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const dl = document.getElementById("mat-transfer-ziele");
    return {
      da: true,
      kopf: n((root.querySelector(".fns.b") || {}).innerText),
      ziele: dl ? [...dl.querySelectorAll("option")].map((op) => op.value) : [],
      selects: root.querySelectorAll("select.inp").length,
      texte: root.querySelectorAll("input.w-text").length,
    };
  });
  if (!form || !form.da) return { ok: false, grund: "le formulaire de transfert ne s est pas ouvert (aucun `input[list=mat-transfer-ziele]`)" };

  const ziele = (form.ziele || []).filter((z) => nn(z) && nn(z) !== nn(quelle.baustelle));
  if (!ziele.length) {
    return { ok: false, lu: form,
      grund: "la liste `mat-transfer-ziele` n offre aucune Baustelle differente de la source « " + quelle.baustelle + " » (le plan n en porte qu une)" };
  }
  const ziel = ziele[0];

  // 1. la Ziel-Baustelle — elle repeuple le select des Empfänger.
  const zielGesetzt = await feldSetzen(page, "input[list=mat-transfer-ziele]", ziel);
  if (zielGesetzt !== true) return { ok: false, grund: "le champ « Ziel-Baustelle » refuse la valeur « " + ziel + " » (" + zielGesetzt + ")" };
  await warten(600);

  // 2. la Menge.
  const mengeGesetzt = await page.evaluate((v) => {
    const inp = document.querySelector("input[list=mat-transfer-ziele]");
    const root = inp && inp.closest(".kf-lt-akt");
    const el = root && root.querySelector("input.w-menge");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, String(v));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, m);
  if (!mengeGesetzt) return { ok: false, grund: "le champ « Menge » (input.w-menge) du formulaire de transfert est introuvable" };
  await warten(300);

  // 3. l Empfänger. Une option DEJA planifiee sur la cible porte « ✓ » dans
  //    son TEXTE et le nom nu dans sa `value` : on la prefere, parce qu elle
  //    evite le motif de derogation — et parce que c est le cas normal.
  const empf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const inp = document.querySelector("input[list=mat-transfer-ziele]");
    const root = inp && inp.closest(".kf-lt-akt");
    const sel = root && root.querySelectorAll("select.inp")[0];
    if (!sel) return null;
    return [...sel.options].filter((op) => op.value).map((op) => ({
      wert: op.value, text: n(op.text), geplant: n(op.text).startsWith("✓"),
    }));
  });
  if (!empf || !empf.length) return { ok: false, grund: "le select « Empfänger » du formulaire de transfert ne porte aucune option nommee" };
  const wahl = empf.find((e) => e.geplant) || empf[0];
  const empfGesetzt = await page.evaluate((w) => {
    const inp = document.querySelector("input[list=mat-transfer-ziele]");
    const root = inp && inp.closest(".kf-lt-akt");
    const sel = root && root.querySelectorAll("select.inp")[0];
    if (!sel) return false;
    const op = [...sel.options].find((x) => x.value === w);
    if (!op) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(sel, op.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, wahl.wert);
  if (!empfGesetzt) return { ok: false, grund: "le select « Empfänger » refuse l option « " + wahl.wert + " »" };
  await warten(600);

  // 4. le Grund (Pflicht) et, si le receveur n est pas planifie, le motif de
  //    derogation. Les `input.w-text` sont dans l ordre du code : Grund puis
  //    « Warum NICHT ein Eingeplanter ».
  const texteGesetzt = await page.evaluate(({ grundText, abw }) => {
    const inp = document.querySelector("input[list=mat-transfer-ziele]");
    const root = inp && inp.closest(".kf-lt-akt");
    if (!root) return { ok: false };
    const felder = [...root.querySelectorAll("input.w-text")];
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    const schreib = (el, v) => {
      el.focus(); setter.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    if (!felder.length) return { ok: false, anzahl: 0 };
    schreib(felder[0], grundText);
    if (felder[1]) schreib(felder[1], abw);
    return { ok: true, anzahl: felder.length };
  }, { grundText, abw: MARKE + " : Prüfung der Transfer-Funktion, Empfänger nicht im Zielplan" });
  if (!texteGesetzt.ok) return { ok: false, grund: "le champ « Grund (Pflicht) » (input.w-text) du formulaire de transfert est introuvable" };
  await warten(400);

  // 5. le geste. Un bouton desactive n est pas un bouton.
  await toastsHolen(page);
  const gebucht = await page.evaluate(() => {
    const inp = document.querySelector("input[list=mat-transfer-ziele]");
    const root = inp && inp.closest(".kf-lt-akt");
    const b = root && root.querySelector("button.btn-prim");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return true;
  });
  if (!gebucht) return { ok: false, grund: "le bouton « Transferieren » (button.btn-prim du formulaire) est absent ou desactive" };

  // On mesure l EFFET : le formulaire se referme quand la porte a rendu la
  // main (setTransfer(null), l.266) — et le toast dit le refus quand elle
  // refuse (l.268 : « Quelle und Ziel sind identisch », « Auf der
  // Quell-Baustelle liegt nicht so viel », …).
  let zu = false;
  for (let i = 0; i < 40; i++) {
    await warten(500);
    zu = await page.evaluate(() => !document.querySelector("input[list=mat-transfer-ziele]"));
    if (zu) break;
  }
  const toast = await toastText(page);
  if (!zu) {
    return { ok: false, toast,
      grund: "le formulaire de transfert est reste ouvert 20 s apres le clic" + (toast ? " — la porte a repondu : " + toast : " (aucun toast)") };
  }
  return { ok: true, quelle: quelle.baustelle, ziel, artikel: quelle.name,
    menge: m, empfaenger: wahl.wert, empfaengerGeplant: wahl.geplant, grundText, toast };
}

/** LE BANC PARTAGE des ancres « nicht angekommen », « fehlschlag aufheben »
 *  et « menge korrigieren ». On le RETROUVE au motif ; on ne le refabrique
 *  que s il a disparu. Rend la paire de lignes du Journal. */
async function werkbankSichern(page, o, g, { mindestMenge = 1 } = {}) {
  const auf = await aufReiter(page, o, "journal");
  if (!auf.ok) return { ok: false, grund: auf.grund };
  let journal = await journalLesen(page, JOURNAL_MAX);
  if (!journal) return { ok: false, grund: "la table du Journal (`table.tbl.mv-journal`) n est pas rendue" };

  // Toute paire posee par CE LOT fait l affaire — y compris celle qu une
  // autre ancre vient de poser dans le meme lauf (le motif la nomme).
  //
  // ON EXIGE LA PASTILLE « ⇄ ». Un Fehlschlag pose sur un TRANSFERT ecrit une
  // troisieme ligne, `quelle: "transfer_strittig"` (repository.js:702) : une
  // Ausgabe en depot, non repondue, et dont la notiz porte AUSSI notre marque
  // (« Nicht angekommen aus Transfer A → B — BE-MAT3 … »). Elle ressemble a
  // s y meprendre a un banc, mais elle n a PAS de Rückgabe jumelle : l ancre
  // « ✎ Menge » la prendrait et ne pourrait plus equilibrer sa correction. La
  // pastille « ⇄ Transfer » ne se pose que sur `quelle === "transfer"`
  // (l.1228), c est-a-dire sur les deux lignes d un vrai transfert.
  const eigen = eigeneZeilen(journal);
  const brauchbar = eigen.filter((z) => z.typ === "ausgabe" && !z.storniert
    && z.chips.some((c) => c.startsWith("⇄"))
    && (ersteZahl(z.menge) || 0) >= mindestMenge);
  // ON N ACCEPTE UNE PAIRE QUE SI SA CLE EST BORNEE. `motivVon` rend `null`
  // quand la colonne Documentation ne porte pas la marque suivie de son jour :
  // une cle non bornee attraperait TOUT le lot, et « ✎ Menge » corrigerait
  // l Ausgabe d un transfert contre la Rückgabe d un autre.
  for (const aus of brauchbar) {
    const motiv = motivVon(aus.doku);
    if (!motiv) continue;
    const paar = paarVon(journal, motiv, aus);
    if (!paar.ausgabe || !paar.rueckgabe) continue;
    return { ok: true, wie: "deja pose", motiv, journal, ausgabe: paar.ausgabe, rueckgabe: paar.rueckgabe };
  }

  const motiv = werkbankGrund(g);
  const t = await transferBuchen(page, o, { grundText: motiv, menge: Math.max(2, mindestMenge) });
  if (!t.ok) return { ok: false, grund: "le banc du lot n a pas pu etre pose : " + t.grund, lu: t };
  const nach = await aufReiter(page, o, "journal");
  if (!nach.ok) return { ok: false, grund: nach.grund };
  // Doctrine B : la ligne peut arriver quelques secondes apres le clic.
  let paar = { ausgabe: null, rueckgabe: null };
  for (let i = 0; i < 24; i++) {
    journal = await journalLesen(page, JOURNAL_MAX);
    paar = paarVon(journal, motiv);
    if (paar.ausgabe && paar.rueckgabe) break;
    await warten(1000);
  }
  if (!paar.ausgabe) {
    return { ok: false, lu: { transfer: t, journal: journal && journal.zeilen.slice(0, 6) },
      grund: "le transfert du banc a ete accepte mais le Journal ne relit pas son Ausgabe (24 s accordees)" };
  }
  return { ok: true, wie: "gebucht", motiv, transfer: t, journal, ausgabe: paar.ausgabe, rueckgabe: paar.rueckgabe };
}

/** Relit UNE ligne du Journal par son motif et son type, apres l avoir
 *  attendue : le Journal se recompose a chaque ecriture, les index bougent. */
async function zeileAbwarten(page, motiv, typ, bedingung, sekunden = 25) {
  const fin = Date.now() + sekunden * 1000;
  let letzte = null;
  for (;;) {
    const j = await journalLesen(page, JOURNAL_MAX);
    letzte = j;
    const z = j ? j.zeilen.find((x) => x.doku.includes(motiv) && x.typ === typ) : null;
    if (z && (!bedingung || bedingung(z))) return { z, journal: j };
    if (Date.now() > fin) return { z: z || null, journal: letzte };
    await warten(1000);
  }
}

/** Les boutons « ✎ … » d une ligne, dans l ordre du code :
 *  ✎ Menge · ✎ Doch voll erhalten · ✎ Doch abgelehnt · ✎ Teilannahme
 *  (l.1471-1487). Le pictogramme n est pas traduit ; le mot, si. On cherche
 *  d abord le mot allemand, et a defaut on retombe sur la POSITION, qui est
 *  une propriete du code et non de la langue. */
function korrekturKnoepfe(zeile) {
  const stift = (zeile.knoepfe || []).filter((b) => b.text.startsWith("✎"));
  const suche = (re) => stift.find((b) => re.test(b.text)) || null;
  const mitWort = {
    menge: suche(/Menge/i),
    voll: suche(/voll erhalten|Doch voll/i),
    abgelehnt: suche(/Doch abgelehnt/i),
    teil: suche(/Teilannahme/i),
  };
  const wortGefunden = !!(mitWort.teil || mitWort.voll || mitWort.abgelehnt);
  if (wortGefunden) return { ...mitWort, stift, wie: "libelle allemand" };
  // Repli de position : le DERNIER ✎ est toujours « Teilannahme » ; le
  // premier est « Menge » quand la ligne n est ni stornee ni fehlgeschlagen.
  if (stift.length >= 3) {
    return { menge: stift[0], voll: null, abgelehnt: null, teil: stift[stift.length - 1],
      stift, wie: "position (libelle traduit)" };
  }
  return { menge: stift[0] || null, voll: null, abgelehnt: null, teil: null, stift, wie: "position" };
}

/** L etat de la reponse d une Übergabe, deduit de la PRESENCE des boutons —
 *  une propriete du code (l.1478-1486), pas un mot traduit :
 *    voll      : « Doch voll erhalten » ABSENT, « Doch abgelehnt » PRESENT
 *    abgelehnt : « Doch voll erhalten » PRESENT, « Doch abgelehnt » ABSENT
 *    teilweise : les deux PRESENTS */
function annahmeStand(zeile) {
  const k = korrekturKnoepfe(zeile);
  if (!k.teil) return { annahme: null, k };
  if (k.wie !== "libelle allemand") {
    // Sans les mots, seul le NOMBRE de ✎ tranche le cas « teilweise ».
    const n = k.stift.length;
    return { annahme: n >= 4 ? "teilweise" : "unbekannt", k };
  }
  if (k.voll && k.abgelehnt) return { annahme: "teilweise", k };
  if (k.voll && !k.abgelehnt) return { annahme: "abgelehnt", k };
  if (!k.voll && k.abgelehnt) return { annahme: "voll", k };
  return { annahme: "unbekannt", k };
}

// ============================================================
//  5. LA TABLE DES GESTES
// ============================================================
export const GESTE = {

  // ----------------------------------------------------------
  //  S100 — « ⇄ Transferieren » (Baustelle -> Baustelle)
  //
  //  Le seul geste qui deplace physiquement du materiel d un chantier a
  //  l autre. Il exige DEUX noms et un motif (Bloc 20) et ecrit DEUX
  //  mouvements lies par `transferId`. La preuve n est pas le toast : c est
  //  le Journal, APRES rechargement — la source rend, la cible recoit, et les
  //  deux lignes portent la pastille « ⇄ Transfer ».
  // ----------------------------------------------------------
  "material-transferieren": async (page, o, g) => {
    const auf = await aufReiter(page, o, "journal");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const vorher = await journalLesen(page, JOURNAL_MAX);
    if (!vorher) return { statut: "BLOCKED", grund: "la table du Journal (`table.tbl.mv-journal`) n est pas rendue" };
    // UN NUMERO QUI NE SE COMPTE PAS, IL S HORODATE. Le numero se calculait
    // sur le nombre de lignes « Transfer Nr. » deja au Journal : sur un sol de
    // quatorze jours, les lignes d un lauf precedent tombaient hors de la
    // fenetre lue, le compte sous-comptait, et le motif retombait sur un
    // numero DEJA UTILISE. La relecture retrouvait alors l ANCIENNE paire —
    // cible, source, Menge et pastille « ⇄ » toutes conformes — et rendait
    // PASS sur une lecture qui etait deja vraie AVANT le geste. L horodatage
    // a la milliseconde est unique par lauf sans rien compter.
    const motiv = transferGrund(g, Date.now());
    // La preuve de fraicheur, en ceinture : aucune des deux lignes relues ne
    // doit exister dans le releve d AVANT le geste.
    const vorherSig = new Set(vorher.zeilen.map((z) => z.wann + "||" + z.doku));

    const t = await transferBuchen(page, o, { grundText: motiv, menge: 2 });
    if (!t.ok) return { statut: "BLOCKED", lu: t.lu || null, grund: t.grund };

    // LE SERVEUR A-T-IL GARDE ? On attend la fin des ecritures en vol, on
    // recharge, et on relit. Un etat local (doctrine B) se relit pareil :
    // seule la relecture apres rechargement distingue les deux.
    const geladen = await neuLaden(page);
    if (!geladen.ok) return { statut: "FAIL", lu: t, grund: "rechargement impossible apres le transfert : " + geladen.grund };
    const zurueck = await aufReiter(page, o, "journal");
    if (!zurueck.ok) return { statut: "FAIL", lu: t, grund: zurueck.grund };

    let paar = { ausgabe: null, rueckgabe: null };
    let journal = null;
    for (let i = 0; i < 20; i++) {
      journal = await journalLesen(page, JOURNAL_MAX);
      paar = paarVon(journal, motiv);
      if (paar.ausgabe && paar.rueckgabe) break;
      await warten(1000);
    }
    if (!paar.ausgabe || !paar.rueckgabe) {
      return { statut: "FAIL",
        lu: { transfer: t, gelesen: journal && journal.zeilen.slice(0, 8) },
        grund: "apres rechargement, le Journal ne relit pas les DEUX mouvements du transfert (attendu : une Ausgabe sur « "
          + t.ziel + " » et une Rückgabe sur « " + t.quelle + " », motif « " + motiv + " »)" };
    }
    const chipsOk = paar.ausgabe.chips.some((c) => c.startsWith("⇄"))
      && paar.rueckgabe.chips.some((c) => c.startsWith("⇄"));
    // 24.09.2026 (contre-verification, tour 4) — CAPITALES CSS ENTRE DEUX
    // ECRANS. `t.quelle` (transferBuchen l.805) vient de « RÜCKGABEN OFFEN »
    // (carte `.kf-chip.blau`, mise en capitales par sa classe — voir
    // `offenePositionen`) ; `paar.rueckgabe.baustelle` vient du Journal
    // (cellule `<td>` nue, casse naturelle). `nn()` ne normalise que les
    // espaces : la MEME Baustelle relue aux deux endroits ne s egalait donc
    // jamais par la casse (mesure : « Kaiserslautern » vs « KAISERSLAUTERN »).
    // `t.ziel` vient d un datalist deja en casse naturelle — inchange par ce
    // geste, la comparaison en capitales des deux cotes reste sans effet sur
    // lui. `nn()` garde son sens partout ailleurs dans ce fichier.
    const gleicheBaustelle = (a, b) => nn(a).toUpperCase() === nn(b).toUpperCase();
    const zielOk = gleicheBaustelle(paar.ausgabe.baustelle, t.ziel);
    const quelleOk = gleicheBaustelle(paar.rueckgabe.baustelle, t.quelle);
    const mengeOk = (ersteZahl(paar.ausgabe.menge) || 0) === t.menge;
    // LA FRAICHEUR : les deux lignes relues etaient-elles ABSENTES du releve
    // d avant le geste ? Sans cette question, une paire deja au tableau
    // repondait a toutes les autres.
    const neuAus = !vorherSig.has(paar.ausgabe.wann + "||" + paar.ausgabe.doku);
    const neuRueck = !vorherSig.has(paar.rueckgabe.wann + "||" + paar.rueckgabe.doku);
    const lu = {
      gebucht: { artikel: t.artikel, von: t.quelle, nach: t.ziel, menge: t.menge,
        empfaenger: t.empfaenger, empfaenger_eingeplant: t.empfaengerGeplant, grund: motiv },
      journal_ausgabe: paar.ausgabe, journal_rueckgabe: paar.rueckgabe,
      lignes_absentes_avant_le_geste: neuAus && neuRueck,
      journal_lignes_avant: vorher.anzahl,
      nach_neuladen: true, schreibungen: geladen.schreibungen,
    };
    o.mesure("be:material-transferieren", lu);
    if (!neuAus || !neuRueck) {
      return { statut: "FAIL", lu,
        grund: "les lignes relues au motif « " + motiv + " » etaient DEJA au Journal avant le geste : la preuve serait une lecture vraie avant l acte, pas l effet de l acte" };
    }
    if (!zielOk || !quelleOk || !mengeOk || !chipsOk) {
      return { statut: "FAIL", lu,
        grund: "le Journal contredit le transfert : cible lue « " + paar.ausgabe.baustelle + " » (attendu « " + t.ziel
          + " »), source lue « " + paar.rueckgabe.baustelle + " » (attendu « " + t.quelle + " »), Menge lue « "
          + paar.ausgabe.menge + " » (attendu " + t.menge + ")" + (chipsOk ? "" : ", pastille « ⇄ Transfer » absente") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S101 — Sammel-Rückgabe (retour par exception)
  //
  //  « Tout est revenu », puis SEULEMENT les exceptions. Ce lot joue la
  //  branche que la fiche nomme explicitement et qui n invente rien : chaque
  //  position est marquee « fehlt », donc `z.zurueck` vaut 0, AUCUNE ecriture
  //  n est posee, et les positions restent ouvertes (« ce qui n est ni revenu
  //  ni transfere reste OUVERT — aucune ecriture »). Le geste est donc joue
  //  en entier, le stock du monde joue ne bouge pas d une piece, et l ecran
  //  redit exactement ce que la fiche promet.
  //
  //  On ne joue PAS la branche « Alles zurückbuchen » : elle ramenerait au
  //  Lager tout le materiel d un chantier du monde joue, et REZEPTE §8.10 dit
  //  qu un geste qui retire un fait que le sol porte se joue en BLOCKED.
  // ----------------------------------------------------------
  "material-sammel-rueckgabe": async (page, o, g) => {
    const auf = await aufReiter(page, o, "uebersicht");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const liste = await offenePositionen(page);
    if (!liste) return { statut: "BLOCKED", grund: "la section « RÜCKGABEN OFFEN » (.sec-n = « ↩ ») n est pas rendue" };
    if (!liste.sammelWahl) {
      return { statut: "BLOCKED", lu: liste,
        grund: "le selecteur « Sammel-Rückgabe: Baustelle wählen … » (select.w-text) n est pas rendu : il exige plus d une position dehors (`offen.length > 1`, l.825) et l ecran en porte "
          + liste.zeilen.length };
    }
    // La Baustelle qui porte le plus de positions : c est celle ou le geste a
    // un sens, et celle ou la relecture est la plus parlante.
    const proOrt = {};
    for (const z of liste.zeilen) proOrt[z.baustelle] = (proOrt[z.baustelle] || 0) + 1;
    const ort = Object.keys(proOrt).sort((a, b) => proOrt[b] - proOrt[a])[0];

    // Audit lot 1 : sur la JosanWahl, la Baustelle se trouve dans les options
    // lues feuille ouverte, par la MEME egalite sans casse, puis se pose par
    // son rang.
    const SAMMEL_WAHL = "[data-be-ziel=\"mat-sammel\"] > .jw-knopf";
    const sammelHauswahl = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "↩");
      document.querySelectorAll("[data-be-ziel=\"mat-sammel\"]").forEach((x) => x.removeAttribute("data-be-ziel"));
      const jw = sec && !sec.querySelector("select.w-text") ? sec.querySelector(".jw.w-text") : null;
      if (jw) jw.setAttribute("data-be-ziel", "mat-sammel");
      return !!jw;
    });
    const gesetzt = sammelHauswahl ? await (async () => {
      const o = await wahlOptionenLesen(page, SAMMEL_WAHL);
      if (!o.ok) return false;
      const nn = (s) => String(s || "").replace(/\s+/g, " ").trim().toUpperCase();
      const rang = o.optionen.findIndex((x) => nn(x.text) === nn(ort));
      if (rang < 0) return false;
      const r = await waehlen(page, null, SAMMEL_WAHL, rang, { marke: "mat-sammel-ort" });
      return !!r.ok;
    })() : await page.evaluate((ort) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const sec = [...document.querySelectorAll("section.sec")]
        .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "↩");
      const sel = sec && sec.querySelector("select.w-text");
      if (!sel) return false;
      // 24.09.2026 (contre-verification, tour 4) — CAPITALES CSS : `ort` est
      // lu sur la carte « RÜCKGABEN OFFEN » (`.kf-chip.blau`, en capitales),
      // les `<option>` du selecteur portent la Baustelle en casse naturelle.
      // Comparer les valeurs telles quelles ne trouvait AUCUNE option — « le
      // selecteur refuse la Baustelle » — alors qu elle y etait, sous un
      // autre habit visuel.
      const op = [...sel.options].find((x) => n(x.value).toUpperCase() === n(ort).toUpperCase());
      if (!op) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(sel, op.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, ort);
    if (!gesetzt) return { statut: "FAIL", lu: { ort, liste }, grund: "le selecteur de Sammel-Rückgabe refuse la Baustelle « " + ort + " »" };
    await warten(900);

    // Le panneau bleu : une ligne par position, chacune avec son select
    // d exception (valeurs fehlt · defekt · verweigert · verloren · transfer).
    const panelLesen = () => page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const p = document.querySelector(".kf-item.blau");
      if (!p) return null;
      const zeilen = [...p.querySelectorAll(".kf-item-z")].map((z, i) => ({
        i,
        text: n(z.innerText).slice(0, 160),
        chip: n((z.querySelector(".kf-chip") || {}).innerText),
        chipOrange: !!z.querySelector(".kf-chip.orange"),
        // Audit lot 1 : sur la JosanWahl, les « arten » sont celles du code
        // (la liste est fixe : « alles zurück » puis AUSNAHME_ARTEN), et le
        // choix se lit sur le bouton (libelle traduit).
        arten: z.querySelector("select.inp") ? [...z.querySelector("select.inp").options].map((op) => op.value)
          : (z.querySelector(".jw-knopf") ? ["", "fehlt", "defekt", "verweigert", "verloren", "transfer"] : []),
        gewaehlt: z.querySelector("select.inp") ? (z.querySelector("select.inp").value || "")
          : n((z.querySelector(".jw-knopf .jw-wert") || {}).innerText),
      }));
      const btn = p.querySelector("button.btn-prim");
      return {
        kopf: n((p.querySelector(".kf-item-t") || {}).innerText),
        gesamtChip: n((p.querySelector(".kf-chip.grau") || {}).innerText),
        zeilen,
        buchenLabel: n(btn && btn.innerText),
        buchenAktiv: !!btn && !btn.disabled,
      };
    });
    const panelVor = await panelLesen();
    if (!panelVor) return { statut: "FAIL", lu: { ort }, grund: "le panneau de Sammel-Rückgabe (.kf-item.blau) ne s est pas ouvert pour « " + ort + " »" };
    if (!panelVor.zeilen.length) {
      return { statut: "BLOCKED", lu: { ort, panel: panelVor },
        grund: "le panneau de « " + ort + " » ne porte aucune position a rendre (tout l ouvert y est deja en Prüfung, l.842)" };
    }
    if (!panelVor.zeilen.every((z) => (z.arten || []).includes("fehlt"))) {
      return { statut: "FAIL", lu: { ort, panel: panelVor },
        grund: "le select d exception d au moins une ligne n offre pas la valeur « fehlt » (AUSNAHME_ARTEN, bestandslage.js:192)" };
    }

    // On coche l exception sur CHAQUE ligne : rien ne revient, donc rien ne
    // s ecrit. Une ligne apres l autre — le panneau se recalcule a chaque
    // changement (`rueckgabeAusnahme`, l.503).
    for (let i = 0; i < panelVor.zeilen.length; i++) {
      // Audit lot 1 : sur la JosanWahl, « fehlt » est le rang 1 (apres « alles
      // zurück »), dans la ligne n° i du panneau bleu.
      const zeileHauswahl = await page.evaluate((i) => {
        const p = document.querySelector(".kf-item.blau");
        const z = p ? [...p.querySelectorAll(".kf-item-z")][i] : null;
        return !!(z && !z.querySelector("select.inp") && z.querySelector(".jw-knopf"));
      }, i);
      if (zeileHauswahl) {
        const r = await waehlen(page, null, { innerhalb: { sel: ".kf-item.blau .kf-item-z", index: i }, index: 0 },
          1 + AUSNAHME_ARTEN.indexOf("fehlt"), { marke: `mat-sammel-ausnahme-${i}` });
        if (!r.ok) return { statut: "FAIL", lu: { ort, panel: panelVor, ligne: i, wahl: r.grund }, grund: "impossible de poser l exception « fehlt » sur la ligne n° " + i };
        await warten(350);
        continue;
      }
      const ok = await page.evaluate((i) => {
        const p = document.querySelector(".kf-item.blau");
        const z = p ? [...p.querySelectorAll(".kf-item-z")][i] : null;
        const sel = z && z.querySelector("select.inp");
        if (!sel) return false;
        const op = [...sel.options].find((x) => x.value === "fehlt");
        if (!op) return false;
        const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
        setter.call(sel, op.value);
        sel.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, i);
      if (!ok) return { statut: "FAIL", lu: { ort, panel: panelVor, ligne: i }, grund: "impossible de poser l exception « fehlt » sur la ligne n° " + i };
      await warten(350);
    }
    const panelMitAusnahmen = await panelLesen();
    // L ECRAN A-T-IL COMPRIS ? Le libelle du bouton passe de « Alles
    // zurückbuchen » a « Zurückbuchen — mit den Ausnahmen » (l.924) et chaque
    // ligne passe du chip vert au chip orange. C est un effet, pas un clic.
    const alleOrange = panelMitAusnahmen && panelMitAusnahmen.zeilen.every((z) => z.chipOrange);
    const labelGeaendert = panelMitAusnahmen && panelMitAusnahmen.buchenLabel !== panelVor.buchenLabel;
    if (!alleOrange) {
      return { statut: "FAIL", lu: { ort, vorher: panelVor, nachher: panelMitAusnahmen },
        grund: "les exceptions sont posees mais les lignes ne passent pas au chip orange — l ecran ne relit pas les ecarts" };
    }

    await toastsHolen(page);
    const gebucht = await page.evaluate(() => {
      const p = document.querySelector(".kf-item.blau");
      const b = p && p.querySelector("button.btn-prim");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    });
    if (!gebucht) {
      return { statut: "FAIL", lu: { ort, panel: panelMitAusnahmen },
        grund: "le bouton « " + ((panelMitAusnahmen && panelMitAusnahmen.buchenLabel) || "Zurückbuchen") + " » est absent ou desactive" };
    }
    // L EFFET : le panneau se referme (setSammelOrt(null), l.568) et le toast
    // compte ce qui a ete booke et ce qui reste ouvert (l.566).
    let zu = false;
    for (let i = 0; i < 40; i++) {
      await warten(500);
      zu = await page.evaluate(() => !document.querySelector(".kf-item.blau"));
      if (zu) break;
    }
    const toast = await toastText(page);
    const nachher = await offenePositionen(page);
    const nochOffen = nachher ? nachher.zeilen.filter((z) => nn(z.baustelle) === nn(ort)).length : -1;
    const vorOffen = liste.zeilen.filter((z) => nn(z.baustelle) === nn(ort)).length;
    const lu = { baustelle: ort, positionen: panelVor.zeilen.map((z) => z.text),
      bouton_avant: panelVor.buchenLabel, bouton_apres: panelMitAusnahmen.buchenLabel,
      libelle_change: labelGeaendert, toast, panneau_referme: zu,
      offen_vorher: vorOffen, offen_nachher: nochOffen };
    o.mesure("be:material-sammel-rueckgabe", lu);
    if (!zu) return { statut: "FAIL", lu, grund: "le panneau de Sammel-Rückgabe est reste ouvert 20 s apres « Zurückbuchen »" + (toast ? " — " + toast : "") };
    if (nochOffen !== vorOffen) {
      return { statut: "FAIL", lu,
        grund: "toutes les positions etaient marquees « fehlt » : AUCUNE ecriture ne devait etre posee et les "
          + vorOffen + " positions de « " + ort + " » devaient rester ouvertes — l ecran en relit " + nochOffen };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S101 — « ✓ Freigeben » (une Rückgabe soumise par un Mitarbeiter)
  //
  //  C est CE moment, et lui seul, qui touche le stock (« der Bestand bleibt
  //  bis zur Freigabe unverändert »). La carte doit d abord avoir CHARGE SA
  //  PHOTO : les deux boutons restent fermes tant que `gepruefteUploads` ne
  //  porte pas l id (l.1076) — decider a l aveugle serait le contraire du
  //  geste. La preuve est la migration de la carte vers « Zuletzt
  //  entschieden » avec la pastille VERTE, jamais le clic.
  // ----------------------------------------------------------
  "material-rueckgabe-freigeben": async (page, o, g) => {
    const auf = await aufReiter(page, o, "pruefung");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const titel = await abschnittTitel(page, "✅");

    // La photo met un instant a paraitre : on attend le bouton ACTIF, pas la
    // carte (15 s, comme rz-mat-rueckgabe-annehmen).
    let karten = [];
    for (let i = 0; i < 30; i++) {
      karten = await pruefKarten(page);
      if (karten.some((k) => k.freigebenAktiv)) break;
      await warten(500);
    }
    const vorEntschieden = await entschiedeneLesen(page);
    if (!karten.length) {
      return { statut: "BLOCKED", lu: { abschnitt: titel, entschieden: vorEntschieden.length },
        grund: "aucune Rückgabe n attend en Prüfung (`.mat-pruef-grid article` vide) : la precondition est une Rückgabe deposee AVEC PHOTO par un Mitarbeiter depuis « Mein Material » (ancre material-ma-rueckgabe-einreichen, lot material-4, sous un compte mNN) — le profil material ne peut pas la deposer a sa place" };
    }
    const karte = karten.find((k) => k.freigebenAktiv);
    if (!karte) {
      return { statut: "BLOCKED", lu: { karten },
        grund: "les " + karten.length + " cartes en Prüfung gardent leur bouton « ✓ Freigeben » ferme apres 15 s : la photo n a pas fini de charger (`gepruefteUploads`, MaterialVerfolgung.jsx l.1076)" };
    }

    await toastsHolen(page);
    const geklickt = await page.evaluate((i) => {
      const k = [...document.querySelectorAll(".mat-pruef-grid article")][i];
      const b = k && k.querySelector("button.btn-mini.green");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, karte.i);
    if (!geklickt) return { statut: "FAIL", lu: karte, grund: "le bouton « ✓ Freigeben » (button.btn-mini.green) a ete lu actif puis refuse le clic" };

    // L EFFET : une carte de moins en Prüfung, une carte de plus en
    // « Zuletzt entschieden » AVEC LA PASTILLE VERTE.
    let nachher = [];
    let restKarten = karten;
    for (let i = 0; i < 60; i++) {
      await warten(500);
      nachher = await entschiedeneLesen(page);
      restKarten = await pruefKarten(page);
      if (nachher.length > vorEntschieden.length || restKarten.length < karten.length) break;
    }
    const toast = await toastText(page);
    // LA CARTE RELUE EST-ELLE LA NOTRE ? Le repli « la premiere carte verte »
    // attribuait au geste la pastille d un AUTRE : sur quinze hommes qui
    // rendent les memes articles, « Zuletzt entschieden » porte couramment
    // plusieurs cartes du meme nom, dont des vertes d avant le geste. On
    // compare donc la SIGNATURE (article + porteur + chantier) et on exige que
    // le NOMBRE de cartes vertes portant cette signature ait AUGMENTE : une
    // carte deja verte avant l acte ne peut plus servir de preuve.
    const gleich = (x) => nn(x.name) === nn(karte.name)
      && nn(x.maName) === nn(karte.maName) && nn(x.baustelle) === nn(karte.baustelle);
    const gruenVor = vorEntschieden.filter((x) => x.gruen && gleich(x)).length;
    const gruenNach = nachher.filter((x) => x.gruen && gleich(x));
    const traf = gruenNach[gruenNach.length - 1] || null;
    const lu = { abschnitt: titel, karte_vorher: karte.text,
      signature: { artikel: karte.name, porteur: karte.maName, chantier: karte.baustelle },
      pruefung_vorher: karten.length, pruefung_nachher: restKarten.length,
      entschieden_vorher: vorEntschieden.length, entschieden_nachher: nachher.length,
      cartes_vertes_de_cette_signature_avant: gruenVor,
      cartes_vertes_de_cette_signature_apres: gruenNach.length,
      pastille: traf ? traf.chip : null, karte_nachher: traf ? traf.text : null, toast };
    o.mesure("be:material-rueckgabe-freigeben", lu);
    if (restKarten.length >= karten.length) {
      return { statut: "FAIL", lu,
        grund: "la carte n a pas quitte la liste de Prüfung apres la Freigabe (30 s accordees)" + (toast ? " — " + toast : "") };
    }
    if (!traf || gruenNach.length <= gruenVor) {
      return { statut: "FAIL", lu,
        grund: "« Zuletzt entschieden » ne porte pas UNE CARTE VERTE DE PLUS pour « " + karte.name + " · " + karte.maName
          + " · " + karte.baustelle + " » (" + gruenVor + " avant, " + gruenNach.length + " apres) : une carte deja verte avant le geste ne prouve pas la Freigabe"
          + (toast ? " — " + toast : "") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S101 — « × Ablehnen » (une Rückgabe soumise, refusee)
  //
  //  AUCUN mouvement de stock : le materiel reste comptablement « bei
  //  Mitarbeiter ». Le motif est obligatoire depuis le 09.08 (« le refus
  //  vivait dans un window.prompt optionnel ») : le bouton d envoi reste
  //  ferme tant que le champ est vide, et on le MESURE avant de le remplir —
  //  c est le bord que la fiche nomme.
  // ----------------------------------------------------------
  "material-rueckgabe-ablehnen": async (page, o, g) => {
    const auf = await aufReiter(page, o, "pruefung");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    // ON NE REFUSE QUE CE QUE CE LOT A DEPOSE. Une carte de Prüfung est la
    // restitution d un VRAI M01..M15 de la campagne. La refuser lui envoie une
    // cloche « wichtig », le laisse DEBITEUR du materiel, et rien dans ce lot
    // ne repose la decision : material-rueckgabe-decision-changer ne joue,
    // elle aussi, que sur les pieces marquees. La cible doit donc porter la
    // marque du lot dans le message du Mitarbeiter.
    const meine = (l) => l.filter((k) => eigeneRueckgabe(k, g));
    let karten = [];
    for (let i = 0; i < 30; i++) {
      karten = await pruefKarten(page);
      if (meine(karten).some((k) => k.ablehnenAktiv)) break;
      await warten(500);
    }
    const vorEntschieden = await entschiedeneLesen(page);
    if (!karten.length) {
      return { statut: "BLOCKED", lu: { entschieden: vorEntschieden.length },
        grund: "aucune Rückgabe n attend en Prüfung (`.mat-pruef-grid article` vide) : la precondition est une Rückgabe deposee AVEC PHOTO par un Mitarbeiter (ancre material-ma-rueckgabe-einreichen, lot material-4, sous un compte mNN) — le profil material ne peut pas la deposer a sa place" };
    }
    const eigene = meine(karten);
    if (!eigene.length) {
      return { statut: "BLOCKED",
        lu: { cartes_en_pruefung: karten.length,
          etrangeres: karten.map((k) => ({ artikel: k.name, porteur: k.maName, chantier: k.baustelle })) },
        grund: "les " + karten.length + " Rückgaben en Prüfung ont toutes ete deposees par le monde joue (aucune ne porte « " + MARKE
          + " », ni n est une Rückgabe de « " + MAT4_ARTIKEL(g) + " » marquee « " + MAT4_RUECK_MARKE + " ») : les refuser laisserait un vrai salarie de VT2609 DEBITEUR de son materiel, avec une cloche « wichtig » et un motif de banc, et ce lot ne reposerait jamais la decision. Precondition manquante : une Rückgabe deposee AVEC PHOTO sous un compte mNN par l ancre material-ma-rueckgabe-einreichen (lot material-4, rejouee sous m01 AVANT ce profil : be-lauf.mjs, UMSPIELER `vorher`)" };
    }
    const karte = eigene.find((k) => k.ablehnenAktiv);
    if (!karte) {
      return { statut: "BLOCKED", lu: { karten: eigene },
        grund: "les " + eigene.length + " cartes de ce lot en Prüfung gardent leur bouton « × Ablehnen » ferme apres 15 s : la photo n a pas fini de charger (`gepruefteUploads`, l.1079)" };
    }
    const motiv = MARKE + " · Rückgabe abgelehnt: Foto zeigt den Zustand nicht, Material bleibt beim Mitarbeiter (" + tagVon(g) + ")";

    const geoeffnet = await page.evaluate((i) => {
      const k = [...document.querySelectorAll(".mat-pruef-grid article")][i];
      const b = k && k.querySelector("button.btn-mini.red");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, karte.i);
    if (!geoeffnet) return { statut: "FAIL", lu: karte, grund: "le bouton « × Ablehnen » (button.btn-mini.red) a ete lu actif puis refuse le clic" };
    await warten(600);

    // LE BORD, MESURE AVANT LE GESTE : sans motif, l envoi reste ferme.
    const formLesen = (i) => page.evaluate((i) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const k = [...document.querySelectorAll(".mat-pruef-grid article")][i];
      if (!k) return null;
      const form = [...k.querySelectorAll(".kf-lt-akt")].find((x) => x.querySelector("input.inp"));
      if (!form) return null;
      const senden = form.querySelector("button.btn-mini.red");
      return { da: true, label: n((form.querySelector("label.lbl") || {}).innerText).slice(0, 120),
        sendenLabel: n(senden && senden.innerText), sendenAktiv: !!senden && !senden.disabled,
        hinweis: n((k.querySelector(".hint") || {}).innerText).slice(0, 160) };
    }, i);
    const leer = await formLesen(karte.i);
    if (!leer || !leer.da) return { statut: "FAIL", lu: karte, grund: "le champ de motif du refus ne s est pas ouvert (aucun `.kf-lt-akt` contenant un `input.inp` dans la carte)" };

    const gesetzt = await page.evaluate(({ i, motiv }) => {
      const k = [...document.querySelectorAll(".mat-pruef-grid article")][i];
      const form = k && [...k.querySelectorAll(".kf-lt-akt")].find((x) => x.querySelector("input.inp"));
      const el = form && form.querySelector("input.inp");
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      el.focus(); setter.call(el, String(motiv));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { i: karte.i, motiv });
    if (!gesetzt) return { statut: "FAIL", lu: leer, grund: "le champ du motif refuse la saisie" };
    await warten(400);
    const gefuellt = await formLesen(karte.i);

    await toastsHolen(page);
    const gesendet = await page.evaluate((i) => {
      const k = [...document.querySelectorAll(".mat-pruef-grid article")][i];
      const form = k && [...k.querySelectorAll(".kf-lt-akt")].find((x) => x.querySelector("input.inp"));
      const b = form && form.querySelector("button.btn-mini.red");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, karte.i);
    if (!gesendet) {
      return { statut: "FAIL", lu: { vide: leer, rempli: gefuellt },
        grund: "le bouton « Ablehnung senden » est reste ferme alors que le motif est rempli" };
    }

    let nachher = [];
    let restKarten = karten;
    for (let i = 0; i < 60; i++) {
      await warten(500);
      nachher = await entschiedeneLesen(page);
      restKarten = await pruefKarten(page);
      if (nachher.length > vorEntschieden.length || restKarten.length < karten.length) break;
    }
    const toast = await toastText(page);
    // Le motif tape EST l identifiant de la decision : la carte relue le redit
    // mot pour mot derriere « 📝 » (l.1122). Aucun repli sur « la premiere
    // carte rouge » — ce serait montrer la carte d un autre.
    const rote = nachher.filter((x) => x.rot);
    const traf = rote.find((x) => nn(x.notiz) === nn(motiv)
      && nn(x.maName) === nn(karte.maName) && nn(x.baustelle) === nn(karte.baustelle)) || null;
    const lu = { karte_vorher: karte.text,
      signature: { artikel: karte.name, porteur: karte.maName, chantier: karte.baustelle },
      envoi_ferme_sans_motif: leer.sendenAktiv === false,
      envoi_ouvert_avec_motif: gefuellt ? gefuellt.sendenAktiv : null,
      motif: motiv, pruefung_vorher: karten.length, pruefung_nachher: restKarten.length,
      entschieden_vorher: vorEntschieden.length, entschieden_nachher: nachher.length,
      pastille: traf ? traf.chip : null, karte_nachher: traf ? traf.text : null, toast };
    o.mesure("be:material-rueckgabe-ablehnen", lu);
    if (restKarten.length >= karten.length) {
      return { statut: "FAIL", lu,
        grund: "la carte n a pas quitte la liste de Prüfung apres l envoi du refus (30 s accordees)" + (toast ? " — " + toast : "") };
    }
    if (!traf) {
      return { statut: "FAIL", lu,
        grund: "« Zuletzt entschieden » ne porte aucune carte ROUGE qui relise LE MOTIF TAPE (« " + motiv.slice(0, 40)
          + " … ») pour « " + karte.maName + " · " + karte.baustelle
          + " » : soit le refus n a pas ete garde, soit le Mitarbeiter ne saurait pas POURQUOI il garde le materiel" + (toast ? " — " + toast : "") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S102 — « ↩ Entscheidung ändern » (dementir une Freigabe ou un refus)
  //
  //  LA SEULE PORTE QUI DECHARGE (ou laisse debiteur) un homme du materiel
  //  qu il porte. On dement une decision, on RELIT la pastille retournee et
  //  la mention « ↩ zuvor : … » (la premiere decision reste lisible), puis on
  //  repose la decision sur son statut de depart.
  //
  //  UNE DECISION DU MONDE NE SE DEMENT PAS, ET LE RETOUR NE RESTAURE RIEN.
  //  La cible se cherchait parmi les VINGT dernieres decisions, c est-a-dire
  //  celles des vrais controleurs de VT2609. Or `rueckgabeNeuEntscheiden`
  //  (repository.js:1169-1209) SUPPRIME la contre-ecriture d origine et en
  //  fabrique une autre au retour : id neuf, heure REELLE du jour, `pruefer`
  //  du banc, `pruefNotiz` du banc. Le motif du vrai controleur est perdu —
  //  `ersterPruefer` ne garde que le NOM — et le salarie recoit deux cloches
  //  « ta charge a change ». Si le retour bute sur le verrou anti-double-retour
  //  (« Material wurde bereits zurückgebucht »), l homme reste debiteur d un
  //  materiel qu il avait rendu, et la piece d origine n est plus reparable a
  //  la main. La cible est donc restreinte aux decisions que CE LOT a posees,
  //  reconnues a leur `📝 pruefNotiz` marque ; sinon BLOCKED nomme.
  //
  //  Le SENS du premier retournement n est pas indifferent : « freigegeben »
  //  -> « abgelehnt » ne fait que RETIRER la contre-ecriture, donc il ne peut
  //  pas buter sur le verrou anti-double-retour ; le retour, lui, retrouve
  //  forcement assez de marchandise dehors, puisqu on vient de l y remettre.
  // ----------------------------------------------------------
  "material-rueckgabe-decision-changer": async (page, o, g) => {
    const auf = await aufReiter(page, o, "pruefung");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    let liste = await entschiedeneLesen(page);
    if (!liste.length) {
      return { statut: "BLOCKED", lu: { entschieden: 0 },
        grund: "la section « Zuletzt entschieden — Entscheidung änderbar » est vide : aucune Rückgabe decidee a dementir (precondition : une Rückgabe deposee par un Mitarbeiter puis tranchee — ancres material-rueckgabe-freigeben / -ablehnen)" };
    }
    // La cible porte la marque du lot dans son motif de decision — c est-a-dire
    // qu elle a ete tranchee par material-rueckgabe-ablehnen (ou par un passage
    // precedent de cette ancre) dans ce meme lauf.
    const eigene = liste.filter((x) => (x.notiz || "").includes(MARKE));
    if (!eigene.length) {
      return { statut: "BLOCKED",
        lu: { entschieden: liste.length,
          etrangeres: liste.map((x) => ({ artikel: x.name, porteur: x.maName, chantier: x.baustelle, pastille: x.chip })) },
        grund: "les " + liste.length + " decisions de « Zuletzt entschieden » ont toutes ete prises par le monde joue (aucun « 📝 » ne porte « " + MARKE
          + " ») : les dementir supprimerait la contre-ecriture d origine, en reposerait une autre a l heure reelle du jour et au nom du banc, effacerait le motif du vrai controleur et enverrait deux cloches a un vrai salarie — la porte ne rend pas la piece, elle la refabrique. Precondition manquante : une decision posee par ce lot (ancre material-rueckgabe-ablehnen, elle-meme suspendue a une Rückgabe marquee deposee par material-ma-rueckgabe-einreichen, lot material-4)" };
    }
    const ziel = eigene.find((x) => x.gruen && x.aendernDa) || eigene.find((x) => x.aendernDa);
    if (!ziel) {
      return { statut: "BLOCKED", lu: { liste: eigene },
        grund: "aucune des " + eigene.length + " decisions de ce lot ne porte le bouton « ↩ Entscheidung ändern » : `darfIchSchreiben` (darfSchreiben(\"material\", drole), l.1124) est faux pour ce compte" };
    }
    const vonGruen = ziel.gruen;
    const motiv = MARKE + " · Entscheidung geprüft und zurückgenommen (" + tagVon(g) + ")";
    const zurueckMotiv = MARKE + " · Ursprüngliche Entscheidung wiederhergestellt (" + tagVon(g) + ")";

    // --- le dementi
    const geklickt = await page.evaluate((i) => {
      const it = [...document.querySelectorAll(".kf-liste > .kf-item")]
        .filter((x) => x.classList.contains("gruen") || x.classList.contains("rot"))[i];
      const b = it && it.querySelector("button.btn-ghost.sm");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, liste.indexOf(ziel));
    if (!geklickt) return { statut: "FAIL", lu: ziel, grund: "le bouton « ↩ Entscheidung ändern » a ete lu present puis refuse le clic" };

    const boite = await modalAbwarten(page, 12);
    if (!boite) {
      return { statut: "FAIL", lu: ziel,
        grund: "aucune boite `frage()` ne s est ouverte : le geste s arreterait sur une question sans jamais ecrire" };
    }
    await toastsHolen(page);
    const bestaetigt = await modalAntworten(page, motiv, { anker: "material-rueckgabe-decision-changer", g });
    if (!bestaetigt.ok) return { statut: "FAIL", lu: { ziel, boite }, grund: bestaetigt.grund };

    let nachher = null;
    for (let i = 0; i < 60; i++) {
      await warten(500);
      const l = await entschiedeneLesen(page);
      // AUCUN REPLI. Le motif tape est l identifiant de la decision ; le repli
      // « une carte du meme article de l autre couleur » accrochait la carte
      // d un AUTRE salarie, deja dans la couleur attendue AVANT le geste.
      const t = l.find((x) => nn(x.notiz) === nn(motiv)
        && nn(x.name) === nn(ziel.name) && nn(x.maName) === nn(ziel.maName)
        && nn(x.baustelle) === nn(ziel.baustelle));
      if (t) { nachher = t; liste = l; break; }
    }
    const toast1 = await toastText(page);
    if (!nachher) {
      return { statut: "FAIL", lu: { ziel, boite, toast: toast1 },
        grund: "la pastille de la decision n a pas change de couleur apres le dementi (30 s accordees)" + (toast1 ? " — la porte a repondu : " + toast1 : "") };
    }

    // --- le retour a l etat du monde
    await toastsHolen(page);
    const zurueckKlick = await page.evaluate((i) => {
      const it = [...document.querySelectorAll(".kf-liste > .kf-item")]
        .filter((x) => x.classList.contains("gruen") || x.classList.contains("rot"))[i];
      const b = it && it.querySelector("button.btn-ghost.sm");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, liste.indexOf(nachher));
    let wieder = null;
    let toast2 = "";
    if (zurueckKlick) {
      const zb = await modalAbwarten(page, 12);
      if (zb) {
        const r = await modalAntworten(page, zurueckMotiv, { anker: "material-rueckgabe-decision-changer", g });
        if (r.ok) {
          for (let i = 0; i < 40; i++) {
            await warten(500);
            const l = await entschiedeneLesen(page);
            const t = l.find((x) => nn(x.notiz) === nn(zurueckMotiv)
              && nn(x.name) === nn(ziel.name) && nn(x.maName) === nn(ziel.maName)
              && nn(x.baustelle) === nn(ziel.baustelle));
            if (t) { wieder = t; break; }
          }
        }
      } else {
        await modalAbbrechen(page);
      }
      toast2 = await toastText(page);
    }

    const lu = {
      cible: { artikel: ziel.name, porteur: ziel.maName, chantier: ziel.baustelle, motif_du_lot: ziel.notiz },
      avant: { pastille: ziel.chip, vert: ziel.gruen, texte: ziel.text },
      apres_dementi: { pastille: nachher.chip, vert: nachher.gruen, texte: nachher.text, motif_relu: nachher.notiz },
      motif: motiv,
      premiere_decision_lisible: nachher.text.includes("↩"),
      repose_sur_le_statut_de_depart: wieder ? { pastille: wieder.chip, vert: wieder.gruen, texte: wieder.text } : null,
      toast_dementi: toast1, toast_remise: toast2,
    };
    o.mesure("be:material-rueckgabe-decision-changer", lu);
    if (nachher.gruen === vonGruen) {
      return { statut: "FAIL", lu, grund: "la pastille est restee du meme cote apres le dementi : « " + ziel.chip + " » puis « " + nachher.chip + " »" };
    }
    if (!wieder) {
      return { statut: "FAIL", lu,
        grund: "le dementi a ete relu, mais la decision n a PAS pu etre reposee sur son statut de depart — la piece que ce lot avait tranchee reste retournee, le pupitre doit la rendre a la main"
          + (toast2 ? " (la porte a repondu : " + toast2 + ")" : "") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S102 — le radar : accepter / refuser un Vorschlag
  //
  //  Le radar propose de lui-meme, et une decision est DEFINITIVE pour deux
  //  familles sur trois. C est ici que ce lot se trompait le plus lourdement.
  //
  //  UNE CLEF SANS TEMPS EST UNE CLEF A VIE (logic.js:2280-2338) :
  //    · `nachbestellen|<artikelId>`                      — AUCUNE composante de temps
  //    · `ausgeben_geplant|<artikelId>|<baustelle>`       — AUCUNE composante de temps
  //    · `rueckgabe_faellig|<artikelId>|<baustelle>|<jour ou c est dehors>`
  //  Seule la troisieme porte le FAIT (n°346). Or ce geste choisissait EXPRES
  //  la famille `nachbestellen`, « parce qu elle ne deplace aucun stock » : il
  //  eteignait donc POUR TOUJOURS l alerte « Mindestbestand unterschritten »
  //  d un article reel de VT2609, et aucun ecran de l app ne sait retirer une
  //  entree de `vorschlagEntscheidungen` (repository.js:420-427). Le repli
  //  « la premiere carte » faisait pire : le tri met les priorites « hoch » en
  //  tete, c est-a-dire les relances d un materiel vraiment en retard.
  //
  //  CE QUI EST JOUE MAINTENANT : le refus d une occurrence `rueckgabe_faellig`
  //  que CE LOT a lui-meme fabriquee — meme article, meme Baustelle qu une
  //  ligne de transfert marquee, et « Draußen seit » = AUJOURD HUI, ce qui
  //  prouve que rien de plus ancien n est dehors la-bas et donc qu aucune
  //  occurrence du monde n est couverte par la clef. A defaut : BLOCKED nomme.
  //  L ACCEPTATION N EST PLUS JOUEE : `nachbestellen` accepte ecrit la meme
  //  clef a vie, et les deux autres familles ouvrent la procedure QR, qui
  //  ecrit un mouvement dans le monde joue.
  // ----------------------------------------------------------
  "material-vorschlaege-radar": async (page, o, g) => {
    // 0. 24.09.2026 — LA FENETRE DE LA SEQUENCE FINALE (fragment
    //    BE-SCHLUSS.d/material.json). Hors fenetre, rien ne change : la cible
    //    doit etre une occurrence fabriquee par ce lot. DANS la fenetre
    //    (JOSAN_V10_SCHLUSSSEQUENZ=spielen, page sur le staging, photo A
    //    valide — `fensterPruefen`, verifie AVANT tout clic), la decision que
    //    ce geste ecrit (`vorschlagEntscheidungen[<clef>]` dans state:material,
    //    plus une ligne `vorschlag_entschieden` dans state:eventlog) est
    //    REPRISE par la restauration de la photo A : c est le seul endroit ou
    //    refuser une occurrence `rueckgabe_faellig` du monde ne l eteint pas
    //    pour de bon. On y refuse donc la PREMIERE occurrence `rueckgabe_faellig`
    //    offerte (jamais `nachbestellen` ni `ausgeben_geplant`, dont la clef est
    //    sans temps : meme dans la fenetre, on ne choisit pas la famille la plus
    //    lourde quand une plus legere prouve le meme geste).
    const fenster = fensterPruefen(page);
    if (fenster.armiert && !fenster.ok) {
      return { statut: "BLOCKED", lu: { fenster }, grund: `sequence finale demandee mais fenetre fermee : ${fenster.grund}` };
    }
    // 1. CE QUE CE LOT A POSE DEHORS, lu au Journal : chaque Ausgabe marquee
    //    d un transfert de ce lot donne un couple (article, Baustelle cible).
    const aufJ = await aufReiter(page, o, "journal");
    if (!aufJ.ok) return { statut: "BLOCKED", grund: aufJ.grund };
    const journal = await journalLesen(page, JOURNAL_MAX);
    if (!journal) return { statut: "BLOCKED", grund: "la table du Journal (`table.tbl.mv-journal`) n est pas rendue" };
    const meineAusgaben = eigeneZeilen(journal)
      .filter((z) => z.typ === "ausgabe" && !z.storniert && z.chips.some((c) => c.startsWith("⇄")))
      .map((z) => ({ material: nn(z.material), baustelle: nn(z.baustelle) }));
    // Le jour de l ecran, au format des faits du radar (`datumLesbar`,
    // MaterialVorschlaege.jsx l.22, rend une date ISO en JJ.MM.AAAA).
    const heute = await page.evaluate(() => {
      const d = new Date(); const p = (n) => String(n).padStart(2, "0");
      return p(d.getDate()) + "." + p(d.getMonth() + 1) + "." + d.getFullYear();
    });

    const auf = await aufReiter(page, o, "vorschlaege");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    await warten(800);
    const titel = await abschnittTitel(page, "🤖");
    const vor = await vorschlagKarten(page);
    if (!vor.length) {
      return { statut: "BLOCKED", lu: { abschnitt: titel },
        grund: "aucun Vorschlag ouvert : l onglet « 🤖 Vorschläge » rend « Keine offenen Vorschläge — alles im grünen Bereich. » (MaterialVorschlaege.jsx l.80), il n y a rien a accepter ni a refuser" };
    }

    // 2. LA CIBLE : une occurrence `rueckgabe_faellig` fabriquee par ce lot.
    //    Meme article et meme Baustelle qu une ligne marquee, et « Draußen
    //    seit » = aujourd hui : le `seit` est la date de la piece la PLUS
    //    ANCIENNE encore dehors la-bas (n°290). S il vaut aujourd hui, rien
    //    d anterieur n est dehors, donc la clef de l occurrence ne couvre
    //    aucune piece du monde joue.
    const meinVorschlag = (v) => v.typ === "rueckgabe_faellig"
      && meineAusgaben.some((a) => a.material && v.titel.includes(a.material)
        && a.baustelle && v.fakten.join(" § ").includes(a.baustelle))
      && v.fakten.some((f) => f.includes(heute));
    // Dans la fenetre : d abord une occurrence du lot s il y en a une, sinon
    // la premiere `rueckgabe_faellig` du monde (la restauration la rend).
    const kandidaten = fenster.ok
      ? [...vor.filter(meinVorschlag), ...vor.filter((v) => v.typ === "rueckgabe_faellig" && !meinVorschlag(v))]
      : vor.filter(meinVorschlag);
    if (!kandidaten.length) {
      return { statut: "BLOCKED",
        lu: { abschnitt: titel, offen: vor.length, jour_de_l_ecran: heute,
          lignes_du_lot: meineAusgaben,
          cartes: vor.map((v) => ({ typ: v.typ, titel: v.titel, chip: v.chip, fakten: v.fakten })) },
        grund: "aucun des " + vor.length + " Vorschläge ouverts n a ete fabrique par ce lot. Refuser (ou accepter) un Vorschlag du monde joue ecrit une decision que l app ne sait PLUS retirer : pour « nachbestellen » et « ausgeben_geplant » la clef n a aucune composante de temps (logic.js:2302, 2338), l alerte de stock d un article reel de VT2609 serait eteinte pour toujours ; pour « rueckgabe_faellig » la clef couvre l occurrence courante, donc la relance d un materiel vraiment en retard sur un chantier du monde. "
          + (fenster.ok
            ? "Et meme dans la fenetre de la sequence finale, aucune occurrence « rueckgabe_faellig » n est offerte"
            : "Ce geste se joue dans la SEQUENCE FINALE (fragment BE-SCHLUSS.d/material.json, JOSAN_V10_SCHLUSSSEQUENZ=spielen) : la restauration de la photo A y reprend la decision. Hors fenetre, il faudrait un transfert de ce lot dont la Baustelle cible rende l article ÜBERFÄLLIG le jour meme") };
    }
    const zuAblehnen = kandidaten[0];
    const motiv = MARKE + " · Vorschlag geprüft, Bedarf bereits anderweitig gedeckt (" + tagVon(g) + ")"
      + (fenster.ok ? " · SCHLUSS (photo A " + String(fenster.sha || "").slice(0, 8) + ")" : "");

    // --- LE REFUS : motif Pflicht, puis la boite de la maison.
    const offen = await vorschlagKnopf(page, zuAblehnen.i, "button.bst-nein");
    if (!offen) return { statut: "FAIL", lu: zuAblehnen, grund: "le bouton « ✕ Ablehnen » (button.bst-nein) de la carte n° " + zuAblehnen.i + " est absent ou desactive" };
    await warten(500);
    const motivGesetzt = await page.evaluate(({ i, motiv }) => {
      const k = [...document.querySelectorAll(".kf-item.mat-vorschlag-card")][i];
      const el = k && k.querySelector(".mat-vorschlag-reject input.inp");
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      el.focus(); setter.call(el, String(motiv));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, { i: zuAblehnen.i, motiv });
    if (!motivGesetzt) {
      return { statut: "FAIL", lu: zuAblehnen,
        grund: "le champ « Warum? Was korrigierst du? (Pflicht) » (.mat-vorschlag-reject input.inp) ne s est pas ouvert" };
    }
    await warten(400);
    await toastsHolen(page);
    const gesendet = await vorschlagKnopf(page, zuAblehnen.i, ".mat-vorschlag-reject button.bst-nein.solid");
    if (!gesendet) {
      return { statut: "FAIL", lu: zuAblehnen,
        grund: "le bouton « Ablehnen & korrigieren » (.bst-nein.solid) est reste ferme alors que le motif est rempli" };
    }
    const boite = await modalAbwarten(page, 12);
    if (!boite) {
      return { statut: "FAIL", lu: zuAblehnen,
        grund: "la boite « Vorschlag wirklich ablehnen? » ne s est pas ouverte : le geste s arreterait sur une question sans jamais ecrire" };
    }
    // LA BOITE N AVAIT PAS DE CHAMP, ELLE PEUT EN GAGNER UN. On lui donne
    // desormais un motif marque au lieu de `null` : si « Vorschlag wirklich
    // ablehnen? » recoit un Grund (Pflicht), le bouton s ouvre et la decision
    // se relit au Verlauf sous la marque du lot ; si elle n en a pas, le texte
    // n est simplement pas employe.
    const bestaetigt = await modalAntworten(page,
      boxGrund("material-vorschlaege-radar", "Vorschlag abgelehnt, Bedarf anderweitig gedeckt", g),
      { anker: "material-vorschlaege-radar", g });
    if (!bestaetigt.ok) return { statut: "FAIL", lu: { karte: zuAblehnen, boite }, grund: bestaetigt.grund };

    let nachAblehnen = vor;
    for (let i = 0; i < 40; i++) {
      await warten(500);
      nachAblehnen = await vorschlagKarten(page);
      if (nachAblehnen.length < vor.length) break;
    }
    const toastAbl = await toastText(page);
    const weg = !nachAblehnen.some((v) => v.titel === zuAblehnen.titel && v.detail === zuAblehnen.detail);

    // --- L ACCEPTATION N EST PAS JOUEE, et c est une decision, pas un oubli.
    //     Elle ecrit la MEME entree de `vorschlagEntscheidungen` que le refus
    //     (repository.js:428-433) : sur `nachbestellen` et `ausgeben_geplant`
    //     cette entree n a aucune composante de temps et aucun ecran ne sait
    //     la retirer. Sur `rueckgabe_faellig`, accepter ouvre en plus la
    //     procedure QR complete et finit par ecrire un mouvement de stock.
    const lu = {
      abschnitt: titel,
      offen_vorher: vor.length,
      cible_fabriquee_par_le_lot: { titel: zuAblehnen.titel, fakten: zuAblehnen.fakten, jour_de_l_ecran: heute },
      karten: vor.map((v) => ({ typ: v.typ, titel: v.titel, chip: v.chip, fakten: v.fakten })),
      abgelehnt: { karte: zuAblehnen.titel, typ: zuAblehnen.typ, motif: motiv,
        boite_titel: boite.titel, boite_details: boite.details,
        verschwunden: weg, offen_nachher: nachAblehnen.length, toast: toastAbl },
      uebernommen: null,
      accepte_non_joue: "l acceptation n est plus jouee par cette recette : elle ecrit la meme clef definitive que le refus (`nachbestellen|<artikelId>` et `ausgeben_geplant|…` n ont aucune composante de temps, logic.js:2302 et 2338) et, pour un rueckgabe_faellig, ouvre la procedure QR qui ecrirait un mouvement dans le monde joue. Le PUPITRE doit la jouer a la main sur un sol jetable",
      fenster: fenster.ok ? { photo_sha: String(fenster.sha || "").slice(0, 16), alter_h: fenster.alter_h,
        cible_du_monde: !meinVorschlag(zuAblehnen),
        schluss: "la decision vit dans state:material (vorschlagEntscheidungen) et state:eventlog : la restauration de la photo A la retire" } : null,
    };
    o.mesure("be:material-vorschlaege-radar", lu);
    if (!weg || nachAblehnen.length >= vor.length) {
      return { statut: "FAIL", lu,
        grund: "le Vorschlag refuse est toujours dans la liste apres 20 s (« " + zuAblehnen.titel + " ») : le radar n a pas enregistre la decision" + (toastAbl ? " — " + toastAbl : "") };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S103 — « ⚠ Nicht angekommen » (Fehlschlag) & la veille des 14 jours
  //
  //  Le bouton n existe que sur une remise « am Ausgabeort ablegen » SANS
  //  reponse et dont il reste REELLEMENT de la marchandise dehors (n°311 /
  //  n°312). Le banc du lot en fabrique une : un transfert ecrit sur la cible
  //  une Ausgabe `uebergabeArt:"depot"` que personne n a confirmee.
  //
  //  La VEILLE AUTOMATIQUE (`fehlgeschlageneKandidaten`, logic.js:1192,
  //  appelee par un useEffect a chaque montage de l ecran) n est pas un
  //  bouton : on ne peut pas la « cliquer ». On la MESURE — les lignes
  //  fehlgeschlagen signees « System (automatisch) » — et cette mesure ne
  //  decide de rien : le verdict porte sur le geste humain.
  // ----------------------------------------------------------
  "material-nicht-angekommen": async (page, o, g) => {
    const bank = await werkbankSichern(page, o, g, { mindestMenge: 1 });
    if (!bank.ok) return { statut: "BLOCKED", lu: bank.lu || null, grund: bank.grund };
    const motiv = bank.motiv;
    // La ligne du banc se retrouve par son motif ET par son horodatage : deux
    // benches du lot peuvent porter le meme motif (deux laufs du meme jour de
    // campagne), et un `ts` ne bouge ni sous un Fehlschlag ni sous sa levee.
    const wannAnker = bank.ausgabe ? bank.ausgabe.wann : null;
    const derselbe = (extra) => (z) => (!wannAnker || z.wann === wannAnker) && (!extra || extra(z));

    // La veille automatique, relue au passage (mesure, jamais verdict).
    const jetzt = await journalLesen(page, JOURNAL_MAX);
    const vonSystem = (jetzt ? jetzt.zeilen : []).filter((z) => z.fehlgeschlagen
      && /System/i.test(z.doku)).map((z) => ({ material: z.material, baustelle: z.baustelle, wann: z.wann }));
    o.mesure("be:material-veille-14-tage", { zeilen_fehlgeschlagen_par_automate: vonSystem.length, beispiele: vonSystem.slice(0, 5) });

    // Si le banc porte DEJA un Fehlschlag (une voisine l a pose), on le leve
    // d abord : fabriquer sa precondition a l ecran est permis, c est le
    // geste mesure qui doit etre le sien.
    let ziel = (await zeileAbwarten(page, motiv, "ausgabe", derselbe(null), 8)).z;
    if (ziel && ziel.fehlgeschlagen) {
      const auf = ziel.knoepfe.find((b) => b.text.startsWith("↺"));
      if (auf) {
        await journalKnopfKlick(page, ziel.i, auf.k);
        const b = await modalAbwarten(page, 10);
        if (b) {
          await modalAntworten(page,
            boxGrund("material-nicht-angekommen", "Vorbedingung: Fehlschlag für den nächsten Prüfschritt aufgehoben", g),
            { anker: "material-nicht-angekommen", g });
        }
        const r = await zeileAbwarten(page, motiv, "ausgabe", derselbe((z) => !z.fehlgeschlagen), 25);
        ziel = r.z;
      }
    }
    if (!ziel) return { statut: "BLOCKED", grund: "le banc du lot (motif « " + motiv + " ») n est plus lisible dans le Journal" };
    const knopf = ziel.knoepfe.find((b) => b.text.startsWith("⚠"));
    if (!knopf) {
      return { statut: "BLOCKED", lu: { zeile: ziel },
        grund: "la ligne du banc n offre pas « ⚠ Nicht angekommen » : `uebergabeNochUnterwegs` est faux (la remise a deja une reponse, ou plus rien n est dehors — logic.js:1265, l.1322)" };
    }

    await toastsHolen(page);
    const geklickt = await journalKnopfKlick(page, ziel.i, knopf.k);
    if (!geklickt) return { statut: "FAIL", lu: ziel, grund: "le bouton « ⚠ Nicht angekommen » a ete lu present puis refuse le clic" };
    const boite = await modalAbwarten(page, 12);
    if (!boite) {
      const t = await toastText(page);
      return { statut: "FAIL", lu: { zeile: ziel, toast: t },
        grund: "la boite « Warum ist die Ausgabe nicht angekommen? » ne s est pas ouverte" + (t ? " — la porte a repondu avant : " + t : "") };
    }
    const grundText = MARKE + " · Ware am Ablageort nie angekommen (Prüfung " + tagVon(g) + ")";
    const bestaetigt = await modalAntworten(page, grundText, { anker: "material-nicht-angekommen", g });
    if (!bestaetigt.ok) return { statut: "FAIL", lu: { zeile: ziel, boite }, grund: bestaetigt.grund };

    // L EFFET : la ligne d origine RESTE, marquee fehlgeschlagen (classe de
    // la ligne + pastille `.mv-fehl`), et une Rückgabe compensatoire apparait.
    const nach = await zeileAbwarten(page, motiv, "ausgabe", derselbe((z) => z.fehlgeschlagen), 30);
    const toast = await toastText(page);
    const gegen = nach.journal
      ? nach.journal.zeilen.find((z) => z.typ === "rueckgabe" && z.doku.includes(grundText.slice(0, 24)))
      : null;
    const lu = {
      banc: { motiv, wie: bank.wie },
      boite_titel: boite.titel, boite_text: boite.text, boite_details: boite.details,
      motif: grundText,
      ligne_avant: { aktion: ziel.aktion, menge: ziel.menge, baustelle: ziel.baustelle, fehlgeschlagen: ziel.fehlgeschlagen },
      ligne_apres: nach.z ? { aktion: nach.z.aktion, menge: nach.z.menge, baustelle: nach.z.baustelle,
        fehlgeschlagen: nach.z.fehlgeschlagen,
        pastille: (nach.z.aktionChips.find((c) => c.fehl) || {}).text || null } : null,
      contre_ecriture: gegen ? { aktion: gegen.aktion, menge: gegen.menge, baustelle: gegen.baustelle, chips: gegen.chips } : null,
      veille_automatique_lignes: vonSystem.length,
      toast,
    };
    o.mesure("be:material-nicht-angekommen", lu);
    if (!nach.z || !nach.z.fehlgeschlagen) {
      return { statut: "FAIL", lu,
        grund: "la ligne du Journal ne porte pas la marque « fehlgeschlagen » apres le geste (30 s accordees)" + (toast ? " — " + toast : "") };
    }
    if (!(nach.z.aktionChips || []).some((c) => c.fehl)) {
      return { statut: "FAIL", lu,
        grund: "la ligne a bien la classe `fehlgeschlagen` mais AUCUNE pastille `.mv-fehl` ne le dit a l oeil : une Ausgabe echouee resterait visible comme une Ausgabe valide (n°148)" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S103 — « ↺ Fehlschlag aufheben »
  //
  //  « C est la DIGNITE d un homme » : la veille des 14 jours ecrit
  //  « fehlgeschlagen » a la place d un homme qui avait bien recu son
  //  materiel. Le geste retire la contre-ecriture et rend a l Ausgabe son
  //  statut « unterwegs » — l audit garde LES DEUX lignes.
  //
  //  Precondition : un Fehlschlag actif. S il n y en a pas sur le banc, on le
  //  POSE (c est la precondition, fabriquee a l ecran), puis on joue la levee.
  // ----------------------------------------------------------
  "material-fehlschlag-aufheben": async (page, o, g) => {
    const bank = await werkbankSichern(page, o, g, { mindestMenge: 1 });
    if (!bank.ok) return { statut: "BLOCKED", lu: bank.lu || null, grund: bank.grund };
    const motiv = bank.motiv;
    // La ligne du banc se retrouve par son motif ET par son horodatage : deux
    // benches du lot peuvent porter le meme motif (deux laufs du meme jour de
    // campagne), et un `ts` ne bouge ni sous un Fehlschlag ni sous sa levee.
    const wannAnker = bank.ausgabe ? bank.ausgabe.wann : null;
    const derselbe = (extra) => (z) => (!wannAnker || z.wann === wannAnker) && (!extra || extra(z));
    let ziel = (await zeileAbwarten(page, motiv, "ausgabe", derselbe(null), 8)).z;
    if (!ziel) return { statut: "BLOCKED", grund: "le banc du lot (motif « " + motiv + " ») n est plus lisible dans le Journal" };

    // --- la precondition : poser un Fehlschlag s il n y en a pas.
    let vorbereitet = "deja fehlgeschlagen";
    if (!ziel.fehlgeschlagen) {
      const warn = ziel.knoepfe.find((b) => b.text.startsWith("⚠"));
      if (!warn) {
        return { statut: "BLOCKED", lu: { zeile: ziel },
          grund: "la ligne du banc n est pas « fehlgeschlagen » et n offre pas « ⚠ Nicht angekommen » pour le devenir : impossible de fabriquer la precondition de ce geste a l ecran" };
      }
      await journalKnopfKlick(page, ziel.i, warn.k);
      const b = await modalAbwarten(page, 12);
      if (!b) return { statut: "BLOCKED", lu: { zeile: ziel }, grund: "la boite du Fehlschlag (precondition) ne s est pas ouverte" };
      const r = await modalAntworten(page,
        boxGrund("material-fehlschlag-aufheben", "Vorbedingung: Fehlschlag gesetzt, um seine Aufhebung zu prüfen", g),
        { anker: "material-fehlschlag-aufheben", g });
      if (!r.ok) return { statut: "BLOCKED", lu: { zeile: ziel, boite: b }, grund: "precondition : " + r.grund };
      const s = await zeileAbwarten(page, motiv, "ausgabe", derselbe((z) => z.fehlgeschlagen), 30);
      if (!s.z || !s.z.fehlgeschlagen) {
        return { statut: "BLOCKED", lu: { zeile: s.z },
          grund: "la precondition n a pas pris : la ligne du banc ne devient pas « fehlgeschlagen » (30 s accordees)" };
      }
      ziel = s.z;
      vorbereitet = "pose par ce geste";
    }

    const knopf = ziel.knoepfe.find((b) => b.text.startsWith("↺"));
    if (!knopf) {
      return { statut: "BLOCKED", lu: { zeile: ziel },
        grund: "la ligne « fehlgeschlagen » n offre pas « ↺ Fehlschlag aufheben » : le bouton demande `admin || darfStorno` (l.1386) et ce compte n a ni l un ni l autre" };
    }
    // LA CONTRE-ECRITURE SE COMPTE, ELLE NE SE CHERCHE PAS PAR UN MOT. La
    // preuve s ecrivait « aucune ligne de Rückgabe ne porte une pastille qui
    // parle de Fehlschlag » : la pastille est rendue TRADUITE
    // (`{tt("Fehlschlag-Rückbuchung")}`, MaterialVerfolgung.jsx l.1241), donc
    // la phrase etait vraie d office des que l ecran n etait pas en allemand,
    // et vraie aussi des que la ligne sortait de la fenetre lue. Ce que la
    // porte GARANTIT, elle, se compte : `fehlschlagAufheben`
    // (repository.js:786-804) retire EXACTEMENT un mouvement `quelle:
    // "fehlschlag"` — une Rückgabe, meme article, meme Baustelle que
    // l Ausgabe. On compte avant, on compte apres, dans la MEME fenetre.
    const gegenZaehlen = (j) => ((j && j.zeilen) || []).filter((z) => z.typ === "rueckgabe"
      && z.doku.includes(MARKE) && nn(z.material) === nn(ziel.material)
      && nn(z.baustelle) === nn(ziel.baustelle)).length;
    const gegenVor = gegenZaehlen(await journalLesen(page, JOURNAL_MAX));

    await toastsHolen(page);
    const geklickt = await journalKnopfKlick(page, ziel.i, knopf.k);
    if (!geklickt) return { statut: "FAIL", lu: ziel, grund: "le bouton « ↺ Fehlschlag aufheben » a ete lu present puis refuse le clic" };
    const boite = await modalAbwarten(page, 12);
    if (!boite) {
      const t = await toastText(page);
      return { statut: "FAIL", lu: { zeile: ziel, toast: t }, grund: "la boite « Fehlschlag aufheben — warum? » ne s est pas ouverte" + (t ? " — " + t : "") };
    }
    const grundText = MARKE + " · Der Empfänger hatte die Ware erhalten, nur nicht bestätigt (" + tagVon(g) + ")";
    const bestaetigt = await modalAntworten(page, grundText, { anker: "material-fehlschlag-aufheben", g });
    if (!bestaetigt.ok) return { statut: "FAIL", lu: { zeile: ziel, boite }, grund: bestaetigt.grund };

    const nach = await zeileAbwarten(page, motiv, "ausgabe", derselbe((z) => !z.fehlgeschlagen), 30);
    const toast = await toastText(page);
    const gegenNach = nach.journal ? gegenZaehlen(nach.journal) : null;
    const gegenWeg = gegenNach == null ? null : gegenNach === gegenVor - 1;
    const wiederUnterwegs = nach.z ? nach.z.knoepfe.some((b) => b.text.startsWith("⚠")) : false;
    const lu = {
      banc: { motiv, vorbedingung: vorbereitet },
      boite_titel: boite.titel, boite_details: boite.details, motif: grundText,
      ligne_avant: { fehlgeschlagen: ziel.fehlgeschlagen, pastilles: ziel.aktionChips.map((c) => c.text) },
      ligne_apres: nach.z ? { fehlgeschlagen: nach.z.fehlgeschlagen,
        pastilles: nach.z.aktionChips.map((c) => c.text),
        boutons: nach.z.knoepfe.map((b) => b.text) } : null,
      contre_ecritures_avant: gegenVor, contre_ecritures_apres: gegenNach,
      contre_ecriture_retiree: gegenWeg,
      remise_a_nouveau_unterwegs: wiederUnterwegs,
      toast,
    };
    o.mesure("be:material-fehlschlag-aufheben", lu);
    if (!nach.z || nach.z.fehlgeschlagen) {
      return { statut: "FAIL", lu,
        grund: "la ligne porte toujours la marque « fehlgeschlagen » apres la levee (30 s accordees)" + (toast ? " — " + toast : "") };
    }
    if (gegenWeg !== true) {
      return { statut: "FAIL", lu,
        grund: "la marque a disparu mais le Journal ne compte pas UNE contre-ecriture de moins pour « " + ziel.material
          + " · " + ziel.baustelle + " » (" + gegenVor + " avant, " + gegenNach + " apres) : la marchandise serait comptee deux fois"
          + (toast ? " — " + toast : "") };
    }
    if (!wiederUnterwegs) {
      return { statut: "FAIL", lu,
        grund: "la marque a disparu mais la remise n est pas redevenue « unterwegs » : le bouton « ⚠ Nicht angekommen », qui n existe que pour une remise encore dehors, n est pas revenu sur la ligne" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S103 — « ✎ Menge » (corriger la quantite d une ecriture)
  //
  //  Les TROIS REGLES DU 04.09 : le droit, le mois clos, le motif. La boite
  //  est en DEUX temps — le NOMBRE, puis le MOTIF, jamais melanges dans le
  //  meme champ. La premiere Menge reste lisible sur la piece
  //  (« ✎ Menge korrigiert (2 → 1) »).
  //
  //  ON CORRIGE LES DEUX LIGNES DU TRANSFERT, DU MEME DELTA. Corriger la
  //  seule Ausgabe de la cible ferait naitre une piece au Lager : la source
  //  aurait rendu 2, la cible n en aurait recu qu une. Le monde joue compte
  //  ses pieces ; on lui rend un compte juste.
  // ----------------------------------------------------------
  "material-menge-korrigieren": async (page, o, g) => {
    const bank = await werkbankSichern(page, o, g, { mindestMenge: 2 });
    if (!bank.ok) return { statut: "BLOCKED", lu: bank.lu || null, grund: bank.grund };
    const motiv = bank.motiv;
    // LES DEUX LIGNES D UN MEME TRANSFERT, ET PAS DEUX LIGNES DU MEME MOTIF.
    // Elles partagent leur horodatage (`ts` unique, repository.js:876), qui ne
    // bouge pas quand la Menge est corrigee (l.1274 : `{...alt, menge}`). Si
    // deux benches du lot portaient le meme motif, corriger « la premiere
    // Ausgabe » et « la premiere Rückgabe » melangerait deux transferts.
    const wannAnker = bank.ausgabe ? bank.ausgabe.wann : null;
    const derselbe = (extra) => (z) => (!wannAnker || z.wann === wannAnker) && (!extra || extra(z));

    // Precondition : ni stornee ni fehlgeschlagen (la porte refuse : « erst
    // aufheben, dann korrigieren »). Une voisine a pu poser un Fehlschlag.
    let aus = (await zeileAbwarten(page, motiv, "ausgabe", derselbe(null), 8)).z;
    if (aus && aus.fehlgeschlagen) {
      const auf = aus.knoepfe.find((b) => b.text.startsWith("↺"));
      if (auf) {
        await journalKnopfKlick(page, aus.i, auf.k);
        const b = await modalAbwarten(page, 10);
        if (b) {
          await modalAntworten(page,
            boxGrund("material-menge-korrigieren", "Vorbedingung: Fehlschlag aufgehoben, um die Menge zu korrigieren", g),
            { anker: "material-menge-korrigieren", g });
        }
        aus = (await zeileAbwarten(page, motiv, "ausgabe", derselbe((z) => !z.fehlgeschlagen), 25)).z;
      }
    }
    const rueck = (await zeileAbwarten(page, motiv, "rueckgabe", derselbe(null), 5)).z;
    if (!aus || !rueck) {
      return { statut: "BLOCKED", lu: { ausgabe: aus, rueckgabe: rueck },
        grund: "les DEUX lignes du transfert du banc ne sont pas lisibles dans le Journal (motif « " + motiv + " ») : la correction ne peut pas rester equilibree" };
    }
    const altM = ersteZahl(aus.menge) || 0;
    if (!(altM >= 2)) {
      return { statut: "BLOCKED", lu: { ausgabe: aus },
        grund: "la ligne du banc ne porte que " + altM + " piece(s) : une reduction exigerait une Menge <= 0, que la porte refuse (« Menge muss größer 0 sein ») — le banc n a pas pu etre pose a deux pieces" };
    }
    const neuM = altM - 1;
    const grundText = MARKE + " · Menge falsch getippt, auf " + neuM + " korrigiert (" + tagVon(g) + ")";

    /** Un passage de la boite en deux temps sur une ligne donnee. */
    const korrigiere = async (zeile, wasText) => {
      const k = korrekturKnoepfe(zeile);
      if (!k.menge) {
        return { ok: false, grund: "la ligne " + wasText + " n offre aucun bouton « ✎ » : `darfIchSchreiben` est faux, ou la ligne est stornee/fehlgeschlagen/une unite QR (l.1471)" };
      }
      if (k.stift.length > 1 && k.wie !== "libelle allemand") {
        return { ok: false, grund: "la ligne " + wasText + " porte " + k.stift.length + " boutons « ✎ » et les libelles ne sont pas en allemand : impossible de designer « ✎ Menge » sans risquer de cliquer « ✎ Teilannahme »" };
      }
      await toastsHolen(page);
      const geklickt = await journalKnopfKlick(page, zeile.i, k.menge.k);
      if (!geklickt) return { ok: false, grund: "le bouton « ✎ Menge » de la ligne " + wasText + " a ete lu present puis a refuse le clic" };
      const b1 = await modalAbwarten(page, 12);
      if (!b1) {
        const t = await toastText(page);
        return { ok: false, grund: "la premiere boite (le NOMBRE) ne s est pas ouverte sur la ligne " + wasText + (t ? " — " + t : "") };
      }
      // LA PREMIERE BOITE ATTEND UN NOMBRE, PAS UN MOTIF : son champ est le
      // meme `.frage-voll`, mais ce qu on y met est la Menge. Le motif marque
      // va dans la SECONDE (l.640-641 de MaterialVerfolgung.jsx).
      const r1 = await modalAntworten(page, String(neuM), { anker: "material-menge-korrigieren", g });
      if (!r1.ok) return { ok: false, boite1: b1, grund: "boite du nombre (" + wasText + ") : " + r1.grund };
      const b2 = await modalAbwarten(page, 12);
      if (!b2) {
        await modalAbbrechen(page);
        return { ok: false, boite1: b1, grund: "la seconde boite (le MOTIF) ne s est pas ouverte sur la ligne " + wasText + " : le geste s arreterait entre les deux" };
      }
      const r2 = await modalAntworten(page, grundText, { anker: "material-menge-korrigieren", g });
      if (!r2.ok) return { ok: false, boite1: b1, boite2: b2, grund: "boite du motif (" + wasText + ") : " + r2.grund };
      const nach = await zeileAbwarten(page, motiv, zeile.typ,
        derselbe((z) => (ersteZahl(z.menge) || 0) === neuM && z.doku.includes("→")), 30);
      const toast = await toastText(page);
      return { ok: !!(nach.z && (ersteZahl(nach.z.menge) || 0) === neuM),
        boite1: b1, boite2: b2, zeile: nach.z, toast,
        grund: nach.z ? "" : "la ligne " + wasText + " ne relit pas la Menge corrigee (30 s accordees)" + (toast ? " — " + toast : "") };
    };

    const rAus = await korrigiere(aus, "« ➡ Ausgabe » de la cible");
    if (!rAus.ok) {
      const mois = /geschlossen|Monat/i.test(rAus.toast || "");
      return { statut: mois ? "BLOCKED" : "FAIL", lu: { ausgabe_avant: aus, resultat: rAus },
        grund: (mois ? "Monatssperre : " : "") + rAus.grund };
    }
    // L EQUILIBRE : la source rend exactement ce que la cible recoit.
    const rRueck = await korrigiere(
      (await zeileAbwarten(page, motiv, "rueckgabe", derselbe(null), 5)).z || rueck,
      "« ↩ Rückgabe » de la source");

    const lu = {
      banc: { motiv, wie: bank.wie },
      avant: { ausgabe: { menge: aus.menge, baustelle: aus.baustelle },
        rueckgabe: { menge: rueck.menge, baustelle: rueck.baustelle } },
      nouvelle_menge: neuM, motif: grundText,
      boite_nombre: rAus.boite1 ? { titel: rAus.boite1.titel, label: rAus.boite1.label, details: rAus.boite1.details } : null,
      boite_motif: rAus.boite2 ? { titel: rAus.boite2.titel, label: rAus.boite2.label } : null,
      apres_ausgabe: rAus.zeile ? { menge: rAus.zeile.menge, chips: rAus.zeile.chips, doku: rAus.zeile.doku.slice(0, 200) } : null,
      apres_rueckgabe: rRueck.zeile ? { menge: rRueck.zeile.menge, chips: rRueck.zeile.chips } : null,
      equilibre_retabli: !!rRueck.ok,
      toast_ausgabe: rAus.toast, toast_rueckgabe: rRueck.toast,
    };
    o.mesure("be:material-menge-korrigieren", lu);
    const chipDa = rAus.zeile && (rAus.zeile.chips || []).some((c) => c.startsWith("✎") && c.includes("→"));
    if (!chipDa) {
      return { statut: "FAIL", lu,
        grund: "la Menge a change mais la ligne ne porte pas la pastille « ✎ Menge korrigiert (" + altM + " → " + neuM + ") » : une piece corrigee qui ressemble a une piece de premiere main est une piece qui ment" };
    }
    if (!rRueck.ok) {
      return { statut: "FAIL", lu,
        grund: "la correction de la cible est relue, mais la ligne source n a PAS pu etre corrigee du meme delta : " + rRueck.grund
          + " — une piece nait au Lager, le pupitre doit rendre le compte a la main" };
    }
    return { statut: "PASS", lu };
  },

  // ----------------------------------------------------------
  //  S104 — « ✎ Doch voll erhalten / Doch abgelehnt / Teilannahme »
  //
  //  On corrige la REPONSE d un homme a une remise, sans detruire l ecriture
  //  d origine : la premiere reponse reste lisible (`ersteAnnahme`). La porte
  //  exige le droit `material`, le motif, et le MOIS DE LA REPONSE ouvert —
  //  pas celui de l Ausgabe.
  //
  //  PRECONDITION HORS DE PORTEE DU PROFIL. Seul `uebergabeBestaetigen`
  //  (« Übergabe am Einsatzort bestätigen », MaterialMaBereich.jsx) pose une
  //  `annahme`, et c est un ecran de MITARBEITER : le profil material ne peut
  //  pas repondre a la place d un homme.
  //
  //  IL A LONGTEMPS ETE ECRIT ICI QUE LE MONDE JOUE FAISAIT L AFFAIRE, et que
  //  la reponse « ramenee a sa valeur d origine » remettait tout en place.
  //  C etait faux deux fois. La cible se prenait parmi TOUTES les remises
  //  repondues du Journal, c est-a-dire celles des vrais M01..M15 ; et
  //  `annahmeKorrigieren` (repository.js:1332-1350) ne RESTAURE rien : elle
  //  SUPPRIME la contre-ecriture d origine — son id, son heure de campagne,
  //  son auteur, son motif — et en fabrique une autre a l heure REELLE du
  //  jour, hors du mois que le Monatsabschluss a ferme. Elle pose en outre a
  //  demeure `ersteAnnahme` et « ✎ Annahme korrigiert (voll → voll) » sur la
  //  ligne d un homme que personne n avait corrigee, envoie deux cloches au
  //  vrai salarie et deux lignes au Verlauf universel.
  //
  //  LA CIBLE PORTE DONC LA MARQUE DU LOT. Une remise repondue n est
  //  corrigeable ici que si sa colonne Documentation porte `BE-MAT3` — soit
  //  une remise que ce lot a posee (un transfert en depot) et qu un compte
  //  mNN a confirmee dans le meme lauf. Sinon : BLOCKED, avec le nom de
  //  l ancre qui manque. Un BLOCKED honnete vaut mieux qu un vert paye par
  //  la ligne d un homme.
  //
  //  24.09.2026, TOUR 12 — LE RETOUR PARTAIT SOUS UNE TABLE QUI BOUGEAIT.
  //  Le tour rendait : « la correction est relue, mais la reponse n a PAS pu
  //  etre reposee sur sa valeur de depart (voll) », `toast_remise` VIDE et
  //  `rueckweg` inexistant — un rouge qui ne disait rien de l etape ou il
  //  s etait arrete. La porte, elle, n y est pour rien : le banc UNIT rejoue
  //  « voll -> abgelehnt -> voll » sur `annahmeKorrigieren` et les deux
  //  corrections passent (l ecran rend bien « ✎ Doch voll erhalten » sur une
  //  ligne abgelehnt). Ce qui manquait etait ici, et en trois endroits :
  //   · le retour repartait d un INDEX de ligne et d un INDEX de bouton lus a
  //     un aller et joues au suivant, alors que l invalidation de React Query
  //     recompose la table entre les deux — d ou `zeilenKnopfKlick`, qui
  //     retrouve la ligne par sa signature et le bouton par son libelle dans
  //     le MEME aller ;
  //   · `/Annahme korrigieren/i` reconnait aussi « Teilannahme korrigieren »
  //     (l.660), boite qui reclame d abord un NOMBRE : un clic tombe a cote
  //     passait la garde du titre et laissait une boite ouverte derriere lui ;
  //   · le geste du retour partait sans attendre que l ecriture de la
  //     correction soit posee. `annahmeKorrigieren` relit l etat (`sGet`) et
  //     rend `alt` SANS RIEN ECRIRE quand la reponse demandee est celle
  //     qu elle croit deja posee (l.1410-1411) : un non-geste MUET — ni
  //     toast d erreur, ni trace, ni changement. On recharge donc entre les
  //     deux gestes, et on accorde un second essai, qui est sans danger
  //     puisqu il est idempotent.
  //  Et puisqu on recharge : les DEUX faits — la correction et le retour —
  //  sont desormais relus APRES rechargement, jamais sur le seul rendu React.
  //
  //  QUATRIEME ENDROIT, trouve a la relecture du correctif ci-dessus : la
  //  PASTILLE ne prouvait rien. « une pastille commence par ✎ et contient → »
  //  est VRAI avant le geste sur la seule ligne que le tri des candidats
  //  puisse choisir aujourd hui — une ligne deja corrigee, dont `ersteAnnahme`
  //  ne bouge plus (repository.js l.1468) et dont l ecran rend la pastille des
  //  que ce champ est vrai (MaterialVerfolgung.jsx l.1266). Apres la
  //  correction « abgelehnt → voll » elle vaut meme « (voll → voll) », et
  //  c est cela que le registre aurait garde comme preuve. On exige donc que
  //  la pastille NOMME ses deux bouts : la premiere reponse du salarie a
  //  gauche, l etat qu on vient d ecrire a droite. Le banc UNIT epingle cette
  //  forme (cas « LE FAUX VERT »).
  //
  //  Et un rouge nomme desormais LE MONDE : chaque sortie qui laisse peut-etre
  //  la remise du lot sur l etat corrige le dit, avec l etat relu et la valeur
  //  sur laquelle le pupitre doit la reposer. C est la forme de panne qui a
  //  fabrique la divergence que le tour 12 a laissee dormir sur le staging.
  // ----------------------------------------------------------
  "material-annahme-korrigieren": async (page, o, g) => {
    const auf = await aufReiter(page, o, "journal");
    if (!auf.ok) return { statut: "BLOCKED", grund: auf.grund };
    const journal = await journalLesen(page, JOURNAL_MAX);
    if (!journal) return { statut: "BLOCKED", grund: "la table du Journal (`table.tbl.mv-journal`) n est pas rendue" };

    // Les lignes qui ont une REPONSE : elles seules portent le trio de
    // boutons « ✎ Doch … / ✎ Teilannahme » (l.1477-1487). Et parmi elles,
    // SEULEMENT celles que ce lot a posees — la marque est dans la colonne
    // Documentation, parce que le motif du transfert devient la notiz du
    // mouvement.
    const alleMitAnnahme = journal.zeilen
      .filter((z) => z.typ === "ausgabe" && !z.storniert)
      .map((z) => ({ z, ...annahmeStand(z) }))
      .filter((x) => x.annahme);
    // 24.09.2026 — « de ce lot » = marque BE-MAT3 OU remise d essai du lot 4
    // (« BE-MAT4-UEB <jour> », semoir ma-uebergabe-saat, confirmee par m01 dans
    // material-ma-uebergabe-bestaetigen AVANT ce profil). Voir `eigeneRemise`.
    const mitAnnahme = alleMitAnnahme.filter((x) => eigeneRemise(x.z.doku));
    if (!alleMitAnnahme.length) {
      return { statut: "BLOCKED",
        lu: { journal_zeilen: journal.anzahl,
          ausgaben: journal.zeilen.filter((z) => z.typ === "ausgabe").length },
        grund: "aucune ligne du Journal ne porte les boutons « ✎ Doch voll erhalten / ✎ Doch abgelehnt / ✎ Teilannahme » : aucune remise « am Ausgabeort ablegen » n a encore ete REPONDUE. La precondition est le geste du Mitarbeiter « Übergabe am Einsatzort bestätigen » (ancre material-ma-uebergabe-bestaetigen, lot material-4, sous un compte mNN) : `uebergabeBestaetigen` est la seule porte qui pose une `annahme`, et elle n existe que dans MaterialMaBereich.jsx — le profil material ne peut pas repondre a la place d un homme" };
    }
    if (!mitAnnahme.length) {
      return { statut: "BLOCKED",
        lu: { repondues_au_journal: alleMitAnnahme.length,
          etrangeres: alleMitAnnahme.slice(0, 8).map((x) => ({ wann: x.z.wann, material: x.z.material,
            baustelle: x.z.baustelle, empfaenger: x.z.empfaenger, annahme: x.annahme })) },
        grund: "les " + alleMitAnnahme.length + " remises repondues du Journal l ont toutes ete par le monde joue (aucune ne porte « " + MARKE
          + " » ni « " + MAT4_UEB_MARKE + " » en Documentation). Les corriger detruirait la contre-ecriture d origine — son heure de campagne, son auteur et son motif — pour en refabriquer une a la date reelle du jour, hors du mois clos, et poserait a demeure « ✎ Annahme korrigiert » sur la ligne d un homme que personne n avait corrigee, avec deux cloches vers lui. Precondition manquante : la remise d essai du semoir material:ma-uebergabe-saat (lot material-4, « " + MAT4_UEB_MARKE + " <jour> », vers M01) confirmee par material-ma-uebergabe-bestaetigen sous m01 AVANT ce profil (be-lauf.mjs, UMSPIELER `vorher`) — le profil material ne peut pas repondre a la place d un homme" };
    }
    // « abgelehnt » puis « voll » : ces deux-la se corrigent et se remettent
    // sans qu aucun NOMBRE ne soit necessaire, donc sans risque de rendre une
    // quantite differente de celle du monde. « teilweise » exigerait de relire
    // la quantite acceptee, que le Journal n ecrit pas toujours.
    const rang = { abgelehnt: 0, voll: 1, teilweise: 2, unbekannt: 3 };
    const kandidaten = mitAnnahme.slice().sort((a, b) => rang[a.annahme] - rang[b.annahme])
      .filter((x) => x.annahme === "abgelehnt" || x.annahme === "voll");
    if (!kandidaten.length) {
      return { statut: "BLOCKED",
        lu: { etats: mitAnnahme.map((x) => ({ material: x.z.material, baustelle: x.z.baustelle, annahme: x.annahme, wie: x.k.wie })) },
        grund: "les " + mitAnnahme.length + " remises repondues de ce lot sont toutes en « Teilannahme » ou d etat indecidable : les corriger exigerait de relire la quantite acceptee, que la colonne Documentation n ecrit pas toujours — une correction a la mauvaise quantite ferait naitre ou disparaitre des pieces" };
    }

    const motif = MARKE + " · Antwort des Mitarbeiters falsch erfasst (Prüfung " + tagVon(g) + ")";
    const zurueckMotiv = MARKE + " · Ursprüngliche Antwort wiederhergestellt (" + tagVon(g) + ")";
    const versuche = [];
    const MARKEN = [MARKE, MAT4_UEB_MARKE];

    /** LA LIGNE SE RETROUVE PAR SA SIGNATURE, JAMAIS PAR SON INDEX. Le Journal
     *  se retrie sur `ts` decroissant a chaque ecriture (MaterialVerfolgung.jsx
     *  l.343), et `annahmeKorrigieren` RETIRE un mouvement et en AJOUTE un a
     *  l heure du jour, donc en tete : des la seconde iteration, tous les index
     *  ont glisse d au moins un rang. Cliquer le bouton n° k d un index perime,
     *  c est cliquer le n° k d une AUTRE ligne — et la colonne Aktion porte
     *  aussi « ↩ Storno », « ✖ Verlust », « 💥 Schaden » et « 🗑 », cette
     *  derniere ouvrant une boite a champ Pflicht, sans mot de securite, qui
     *  fait disparaitre une ligne du Verlauf « unwiderruflich ».
     *
     *  ET LA SIGNATURE NE SUFFIT PAS A ELLE SEULE : l horloge de la campagne
     *  est figee, donc les remises d essai de plusieurs laufs portent la meme
     *  heure, le meme article, le meme chantier et le meme destinataire.
     *  `sig.nth` dit LAQUELLE, dans l ordre du tableau — un rang pris parmi
     *  les seules lignes de meme signature, jamais le rang brut de la ligne
     *  dans le Journal. */
    const gleicheZeilen = (zeilen, sig) => zeilen.filter((x) => x.typ === "ausgabe"
      && x.wann === sig.wann && x.material === sig.material && x.baustelle === sig.baustelle
      && x.empfaenger === sig.empfaenger && eigeneRemise(x.doku));
    const frischeZeile = async (sig) => {
      const j = await journalLesen(page, JOURNAL_MAX);
      if (!j) return null;
      const p = gleicheZeilen(j.zeilen, sig);
      const z = p[sig.nth || 0];
      return z ? { ...z, nth: sig.nth || 0, gleiche: p.length } : null;
    };
    /** La ligne, attendue jusqu a ce qu elle porte l etat voulu. Rend aussi
     *  ce qu elle portait au dernier coup d oeil quand elle ne l a jamais
     *  porte : un rouge sans etat lu ne s explique pas. */
    const standAbwarten = async (sig, soll, sekunden) => {
      const fin = Date.now() + sekunden * 1000;
      let letzte = null;
      for (;;) {
        const z = await frischeZeile(sig);
        if (z) { letzte = annahmeStand(z); if (letzte.annahme === soll) return { z, stand: letzte }; }
        if (Date.now() > fin) return { z: null, stand: letzte, zuletzt: letzte ? letzte.annahme : null };
        await warten(500);
      }
    };
    /** LE SERVEUR A-T-IL GARDE ? On attend la fin des ecritures en vol, on
     *  recharge, on revient au Journal. Un etat local (doctrine B) se relit
     *  pareil : seule la relecture APRES rechargement distingue les deux — et
     *  c est aussi ce qui garantit que le geste suivant part d une table
     *  posee, pas d une table qu une invalidation recompose encore. */
    const nachLadenLesen = async (sig, soll) => {
      const geladen = await neuLaden(page);
      if (!geladen.ok) return { ok: false, zuletzt: null, grund: "rechargement impossible : " + geladen.grund, geladen };
      const zurueck = await aufReiter(page, o, "journal");
      if (!zurueck.ok) return { ok: false, zuletzt: null, grund: "apres rechargement : " + zurueck.grund, geladen };
      const a = await standAbwarten(sig, soll, 40);
      if (!a.z) {
        // `zuletzt` REMONTE : l appelant en a besoin pour dire au pupitre ce
        // que le monde porte, et non seulement que la mesure a echoue.
        return { ok: false, geladen, zuletzt: a.zuletzt || null,
          grund: "apres rechargement, la ligne de ce lot ne se relit pas sur « " + soll + " » (40 s accordees ; etat lu : "
            + (a.zuletzt || "ligne introuvable") + ") — l ecran avait pourtant change avant le rechargement" };
      }
      return { ok: true, z: a.z, stand: a.stand, geladen, zuletzt: a.stand.annahme };
    };

    /** 24.09.2026 — LA PASTILLE DOIT NOMMER L ETAT QU ON VIENT D ECRIRE.
     *
     *  Premiere version de ce correctif : `chips.some(c => c.startsWith("✎")
     *  && c.includes("→"))`. Elle etait VACUEUSE sur la seule ligne que le tri
     *  des candidats (`rang = { abgelehnt: 0, … }`) puisse choisir aujourd hui.
     *  `annahmeKorrigieren` pose `ersteAnnahme: alt.ersteAnnahme || alt.annahme`
     *  (repository.js l.1468) : une fois ecrit, ce champ ne bouge PLUS, et
     *  MaterialVerfolgung.jsx l.1266 rend la pastille des qu il est vrai, sans
     *  jamais la comparer a `b.annahme`. Sur une ligne deja corrigee — celle
     *  que le tour 12 a laissee sur « abgelehnt » — la pastille etait donc la
     *  AVANT le geste et y restait apres : l assertion etait vraie quoi que la
     *  recette fasse. Pire, apres une correction « abgelehnt → voll » la
     *  pastille vaut « (voll → voll) », et c est CELA que le registre aurait
     *  enregistre comme preuve que la premiere reponse reste lisible.
     *
     *  On exige donc que la pastille NOMME les deux bouts : a gauche la
     *  premiere reponse du salarie — celle qu elle nommait deja, ou l etat de
     *  depart quand la ligne n avait jamais ete corrigee — et a droite l etat
     *  qu on vient d ecrire. Avant le clic elle nomme `stand.annahme` a droite,
     *  apres elle doit nommer `soll` : l assertion est FAUSSE avant le geste et
     *  VRAIE apres, ce qu elle n etait pas.
     *
     *  Et on la distingue de « ✎ Menge korrigiert (3 → 5) » (l.1263) par ce
     *  mot-la : les trois seuls etats d une reponse sont `voll`, `teilweise`
     *  et `abgelehnt` (repository.js l.1394). La langue n est pas un pari ici :
     *  `annahmeStand` n a rendu « voll » ou « abgelehnt » que parce que les
     *  boutons portaient leurs LIBELLES ALLEMANDS (l.1157), et sans cela ce
     *  candidat n aurait meme pas ete retenu (l.2405) ; en allemand `tt()` rend
     *  la clef telle quelle (i18n.js l.2814). */
    const ANNAHME_CHIP = /^✎\s.*\(\s*(voll|teilweise|abgelehnt)\s*→\s*(voll|teilweise|abgelehnt)\s*\)$/i;
    const annahmeChip = (z) => ((z && z.chips) || []).find((c) => ANNAHME_CHIP.test(c)) || null;
    const chipNennt = (c) => {
      const m = ANNAHME_CHIP.exec(c || "");
      return m ? { erste: m[1].toLowerCase(), jetzt: m[2].toLowerCase() } : null;
    };

    for (const kand of kandidaten.slice(0, 4)) {
      const sig = { wann: kand.z.wann, material: kand.z.material,
        baustelle: kand.z.baustelle, empfaenger: kand.z.empfaenger };
      // LAQUELLE des lignes de meme signature : son rang dans la lecture qui
      // vient de la choisir. `journal.zeilen` porte les MEMES objets que
      // `kandidaten` — l identite tranche, jamais une comparaison de champs.
      sig.nth = Math.max(0, gleicheZeilen(journal.zeilen, sig).indexOf(kand.z));
      const frisch = await frischeZeile(sig);
      if (!frisch) {
        versuche.push({ zeile: kand.z.material, grund: "la ligne de ce lot n est plus lisible au Journal : le tableau s est recompose depuis la lecture d ouverture" });
        continue;
      }
      const stand = annahmeStand(frisch);
      // « abgelehnt » -> on clique « ✎ Doch voll erhalten » ; « voll » -> on
      // clique « ✎ Doch abgelehnt ». Dans les deux cas une seule boite, un
      // seul motif : aucun nombre n entre dans le geste.
      const hin = stand.annahme === "abgelehnt" ? stand.k.voll
        : stand.annahme === "voll" ? stand.k.abgelehnt : null;
      if (!hin) { versuche.push({ zeile: kand.z.material, grund: "bouton de correction introuvable sur la ligne relue (etat lu : " + stand.annahme + ", lecture " + stand.k.wie + ")" }); continue; }

      // CE QUE LA PASTILLE DISAIT AVANT LE CLIC. Sans ce releve, on ne peut
      // pas dire si celle d apres est l oeuvre du geste ou un reste du tour
      // precedent — et c est exactement ce qui rendait l assertion vacueuse.
      const chipVorher = annahmeChip(frisch);
      const vorherNennt = chipNennt(chipVorher);

      await toastsHolen(page);
      const geklickt = await zeilenKnopfKlick(page, sig, hin.text, MARKEN);
      if (!geklickt.ok) { versuche.push({ zeile: kand.z.material, grund: "le bouton « " + hin.text + " » n a pas pu etre clique : " + geklickt.grund }); continue; }
      const boite = await modalAbwarten(page, 12);
      if (!boite) {
        const t = await toastText(page);
        // On ne part pas en laissant une boite derriere soi : elle peut s etre
        // ouverte juste apres la fenetre de 12 s, et le candidat suivant
        // cliquerait sous le voile (tete de section 2). `modalAbbrechen`
        // commence par `modalLesen` et rend `false` tout de suite quand rien
        // n est ouvert (l.543) — le rappeler ne coute rien.
        await modalAbbrechen(page);
        versuche.push({ zeile: kand.z.material, grund: "aucune boite ouverte" + (t ? " — " + t : "") });
        continue;
      }
      // Et on ne confirme pas une boite qu on n a pas reconnue : le titre de
      // celle-ci est `tt("Annahme korrigieren")` (l.673). On refuse EN PLUS
      // « Teilannahme korrigieren » (l.660), que `/Annahme korrigieren/i`
      // reconnait aussi et qui, elle, demande d abord un NOMBRE.
      if (/Teilannahme/i.test(boite.titel || "")) {
        await modalAbbrechen(page);
        versuche.push({ zeile: kand.z.material, grund: "la boite ouverte s intitule « " + boite.titel + " » : le clic est tombe sur « ✎ Teilannahme », qui reclame une quantite. Elle a ete ANNULEE" });
        continue;
      }
      const r = await modalAntworten(page, motif,
        { titelMuss: /Annahme korrigieren/i, anker: "material-annahme-korrigieren", g });
      if (!r.ok) { await modalAbbrechen(page); versuche.push({ zeile: kand.z.material, grund: r.grund }); continue; }

      // L EFFET, sans un mot de langue : le jeu des boutons « ✎ Doch … »
      // s inverse (celui qu on vient de cliquer disparait, l autre apparait)
      // et la ligne gagne une pastille « ✎ … (a → b) ».
      const soll = stand.annahme === "abgelehnt" ? "voll" : "abgelehnt";
      const hinGelesen = await standAbwarten(sig, soll, 30);
      const toast = await toastText(page);
      if (!hinGelesen.z) {
        // Un refus de porte (mois clos, litige deja verbuche) vit dans le toast.
        versuche.push({ zeile: kand.z.material, baustelle: kand.z.baustelle,
          grund: "la reponse n a pas change (30 s accordees ; etat lu : " + (hinGelesen.zuletzt || "ligne introuvable") + ")"
            + (toast ? " — la porte a repondu : " + toast : " — aucun toast") });
        continue;
      }

      // ON RECHARGE AVANT DE CONCLURE, ET AVANT DE REPOSER. Deux raisons, une
      // seule mesure : l ecran seul ne distingue pas « React affiche » de « le
      // serveur a garde » ; et le geste du retour repartait jusqu ici d une
      // table que l invalidation de React Query recomposait encore sous lui —
      // `sGet` pouvait alors relire l etat d AVANT la correction, et
      // `annahmeKorrigieren` (repository.js l.1410-1411) rend `alt` SANS RIEN
      // ECRIRE quand la reponse demandee est celle qu elle croit deja posee :
      // un non-geste muet, qui laissait la remise corrigee et le rouge sans
      // motif (« toast_remise » vide, tour 12).
      const nachKorrektur = await nachLadenLesen(sig, soll);
      const nachZ = nachKorrektur.ok ? nachKorrektur.z : null;

      // --- ON REPOSE LA REPONSE SUR SA VALEUR DE DEPART. Ce n est PAS une
      //     restauration — la porte a detruit la contre-ecriture et en a
      //     refabrique une — mais la ligne du lot ressort de l ecran sur la
      //     reponse que l homme avait donnee, avec les deux pastilles au
      //     Journal. La ligne est retrouvee par sa SIGNATURE et le bouton par
      //     son LIBELLE, dans le meme aller : elle a change de rang.
      const rueckweg = [];
      let wieder = null;
      let toast2 = "";
      if (nachZ) {
        // Deux essais AU PLUS. Le second est sans danger : reposer une reponse
        // deja reposee est un non-geste pour la porte (idempotence,
        // repository.js l.1410), il n ecrit ni piece ni trace.
        for (let essai = 1; essai <= 2 && !wieder; essai++) {
          if (essai > 1) {
            // Le second essai ne rejoue pas sur la meme table : on attend que
            // les ecritures en vol soient parties, on recharge, et on revient
            // au Journal. Sans cela, on redemanderait la meme chose au meme
            // etat perime — et la porte rendrait le meme non-geste muet.
            const wieder_geladen = await neuLaden(page);
            if (!wieder_geladen.ok) { rueckweg.push({ essai, etape: "rechargement", grund: wieder_geladen.grund }); break; }
            const wieder_journal = await aufReiter(page, o, "journal");
            if (!wieder_journal.ok) { rueckweg.push({ essai, etape: "rechargement", grund: wieder_journal.grund }); break; }
          }
          const vorRueck = await frischeZeile(sig);
          const zurueckK = vorRueck ? annahmeStand(vorRueck) : null;
          if (zurueckK && zurueckK.annahme === stand.annahme) { wieder = vorRueck; break; }
          const back = zurueckK && (stand.annahme === "abgelehnt" ? zurueckK.k.abgelehnt : zurueckK.k.voll);
          if (!back) {
            rueckweg.push({ essai, etape: "bouton", grund: "le bouton du retour n est pas sur la ligne relue (etat lu : "
              + (zurueckK ? zurueckK.annahme : "ligne introuvable") + ", lecture " + (zurueckK ? zurueckK.k.wie : "—") + ")" });
            break;
          }
          await toastsHolen(page);
          const klick = await zeilenKnopfKlick(page, sig, back.text, MARKEN);
          if (!klick.ok) { rueckweg.push({ essai, etape: "clic", knopf: back.text, grund: klick.grund }); break; }
          const b2 = await modalAbwarten(page, 12);
          if (!b2) {
            toast2 = await toastText(page);
            // La meme regle qu aux trois autres sorties de ce bloc, et qu a la
            // branche jumelle de l aller : on ne rend pas la main en laissant
            // une `.modal.frage-box` ouverte. `material-3.mjs` porte dix
            // gestes ; le suivant partirait sur un `aufReiter` qui clique sous
            // le voile, et un seul rouge en fabriquerait plusieurs.
            await modalAbbrechen(page);
            rueckweg.push({ essai, etape: "boite", knopf: back.text,
              grund: "aucune boite `.modal.frage-box` ne s est ouverte en 12 s" + (toast2 ? " — " + toast2 : "") });
            break;
          }
          if (/Teilannahme/i.test(b2.titel || "")) {
            await modalAbbrechen(page);
            rueckweg.push({ essai, etape: "boite", knopf: back.text,
              grund: "la boite ouverte s intitule « " + b2.titel + " » : elle reclame une quantite. ANNULEE" });
            break;
          }
          const r2 = await modalAntworten(page, zurueckMotiv,
            { titelMuss: /Annahme korrigieren/i, anker: "material-annahme-korrigieren", g });
          if (!r2.ok) {
            await modalAbbrechen(page);
            toast2 = await toastText(page);
            rueckweg.push({ essai, etape: "confirmation", knopf: back.text, boite: b2.titel, grund: r2.grund });
            break;
          }
          const zurueckGelesen = await standAbwarten(sig, stand.annahme, 30);
          toast2 = await toastText(page);
          if (!zurueckGelesen.z) {
            rueckweg.push({ essai, etape: "relecture", knopf: back.text,
              grund: "la reponse n est pas revenue sur « " + stand.annahme + " » (30 s accordees ; etat lu : "
                + (zurueckGelesen.zuletzt || "ligne introuvable") + ")" + (toast2 ? " — la porte a repondu : " + toast2 : " — aucun toast") });
            // Un refus de porte NOMME est definitif : on ne le rejoue pas.
            if (/geschlossen|Monat|bereits verbucht/i.test(toast2 || "")) break;
            continue; // un second essai, sur une table rechargee (voir en tete de boucle)
          }
          wieder = zurueckGelesen.z;
        }
      }
      // Et le retour, lui aussi, se juge APRES rechargement.
      const nachRueckweg = wieder ? await nachLadenLesen(sig, stand.annahme) : null;

      // LA PASTILLE, RELUE APRES RECHARGEMENT, DOIT NOMMER CE QU ON VIENT
      // D ECRIRE. A gauche : la premiere reponse du salarie — celle que la
      // pastille nommait deja quand la ligne avait deja ete corrigee, sinon
      // l etat de depart, puisque `ersteAnnahme` prend alors `alt.annahme`
      // (repository.js l.1468). A droite : `soll`, l etat que le geste vient
      // de poser. Avant le clic, cette assertion est FAUSSE — la pastille y
      // nommait `stand.annahme` a droite — et c est ce qui en fait une preuve.
      const chipNachher = annahmeChip(nachZ);
      const nachherNennt = chipNennt(chipNachher);
      const ersteSoll = vorherNennt ? vorherNennt.erste : stand.annahme;
      const pastilleNenntDasGeschriebene = !!nachherNennt
        && nachherNennt.jetzt === soll && nachherNennt.erste === ersteSoll;

      const lu = {
        ligne: { wann: kand.z.wann, material: kand.z.material, menge: kand.z.menge,
          baustelle: kand.z.baustelle, empfaenger: kand.z.empfaenger,
          // Laquelle, parmi les lignes que l horloge figee rend jumelles.
          rang_parmi_les_jumelles: sig.nth, jumelles: frisch.gleiche },
        lecture_des_boutons: stand.k.wie,
        annahme_avant: stand.annahme, bouton_clique: hin.text, motif,
        boite_titel: boite.titel, boite_text: boite.text, boite_details: boite.details,
        annahme_apres: soll,
        relu_apres_rechargement: nachKorrektur.ok
          ? { annahme: nachKorrektur.stand.annahme, ecritures_en_vol: nachKorrektur.geladen.schreibungen || null }
          : { ok: false, grund: nachKorrektur.grund, etat_lu: nachKorrektur.zuletzt || null },
        // Les deux etats de la pastille, cote a cote : le registre montre ce
        // qui a change, jamais seulement qu une pastille existe.
        pastille_avant: chipVorher, pastilles_avant: frisch.chips,
        pastille_apres: chipNachher,
        pastilles_apres: nachZ ? nachZ.chips : null,
        premiere_reponse_attendue: ersteSoll,
        premiere_reponse_lisible: pastilleNenntDasGeschriebene,
        repose_sur_la_reponse_de_depart: wieder ? { annahme: annahmeStand(wieder).annahme, pastilles: wieder.chips } : null,
        retour_relu_apres_rechargement: nachRueckweg
          ? (nachRueckweg.ok ? { annahme: nachRueckweg.stand.annahme, pastilles: nachRueckweg.z.chips } : { ok: false, grund: nachRueckweg.grund })
          : null,
        rueckweg,
        toast_correction: toast, toast_remise: toast2,
        essais_precedents: versuche,
      };
      o.mesure("be:material-annahme-korrigieren", lu);
      if (!nachKorrektur.ok) {
        // ON NOMME LE MONDE. Cette sortie n est atteinte qu APRES que l ecran
        // a relu la ligne sur « soll » : une ecriture a donc bel et bien ete
        // posee, et la remise du lot peut y etre restee. Un rouge qui se tait
        // la-dessus fabrique exactement la divergence que le tour 12 a laissee
        // dormir sur le staging — sa soeur `!wieder`, plus bas, le dit depuis
        // toujours, celle-ci doit le dire aussi.
        //   · relue sur l etat de depart : l ecriture n a PAS tenu, le monde
        //     est deja celui d avant, il n y a rien a rendre a la main ;
        //   · relue autrement, ou pas relue du tout : la remise a pu rester
        //     sur « soll » et c est au pupitre de la reposer.
        const welt = nachKorrektur.zuletzt === stand.annahme
          ? "apres rechargement la ligne se relit sur « " + stand.annahme + " », sa valeur de depart : l ecriture n a pas tenu, le monde est deja celui d avant — rien a rendre a la main"
          : "la remise de ce lot a pu RESTER sur « " + soll + " » (etat lu apres rechargement : "
            + (nachKorrektur.zuletzt || "aucun — la ligne n a pas pu etre relue") + ") : le pupitre doit alors la reposer sur « " + stand.annahme + " » au Journal de QR-Verfolgung, avec son motif";
        return { statut: "FAIL", lu,
          grund: "la correction se lisait a l ecran, mais elle ne se relit pas apres rechargement : " + nachKorrektur.grund + ". " + welt };
      }
      if (!lu.premiere_reponse_lisible) {
        return { statut: "FAIL", lu,
          grund: "la ligne ne porte pas, apres rechargement, la pastille « ✎ Annahme korrigiert (" + ersteSoll + " → " + soll
            + ") » : la premiere reponse du salarie n est plus lisible sur la piece, ou la pastille ne nomme pas l etat qui vient d etre ecrit (pastille avant le geste : "
            + (chipVorher ? "« " + chipVorher + " »" : "aucune") + " ; apres : " + (chipNachher ? "« " + chipNachher + " »" : "aucune")
            + "). Le retour a deja ete joue : la remise " + (wieder && nachRueckweg && nachRueckweg.ok
              ? "est bien revenue sur « " + stand.annahme + " », le monde est rendu"
              : "n est PAS revenue sur « " + stand.annahme + " » — le pupitre doit la reposer a la main au Journal de QR-Verfolgung, avec son motif") };
      }
      if (!wieder) {
        return { statut: "FAIL", lu,
          grund: "la correction est relue, mais la reponse n a PAS pu etre reposee sur sa valeur de depart (« " + stand.annahme + " ») — la remise de ce lot reste corrigee, le pupitre doit la rendre a la main. Le retour s est arrete ici : "
            + (rueckweg.length ? rueckweg.map((v) => "essai " + v.essai + ", " + v.etape + " — " + v.grund).join(" | ") : "aucune etape n a ete tentee") };
      }
      if (!nachRueckweg.ok) {
        return { statut: "FAIL", lu,
          grund: "la reponse est revenue sur « " + stand.annahme + " » a l ecran, mais pas apres rechargement : " + nachRueckweg.grund };
      }
      return { statut: "PASS", lu };
    }

    const letzterMonat = versuche.some((v) => /geschlossen|Monat/i.test(v.grund || ""));
    return { statut: "BLOCKED", lu: { essais: versuche, candidats: kandidaten.length },
      grund: letzterMonat
        ? "toutes les remises marquees « " + MARKE + " » ont recu leur reponse dans un MOIS CLOS : `annahmeKorrigieren` juge sur la date de la REPONSE (`empfangBestaetigtTs`, repository.js:1320) et refuse « Monat … ist geschlossen — Annahme korrigieren nicht mehr möglich ». Precondition : rouvrir le Monatsabschluss, ou une remise de ce lot repondue en octobre"
        : "aucune des " + kandidaten.length + " remises repondues de ce lot n a pu etre corrigee : " + versuche.map((v) => v.zeile + " — " + v.grund).join(" | ") };
  },
};
