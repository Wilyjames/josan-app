// ============================================================
//  VT2609 · RECETTE rz-vw-pruefungsschein-funktion
//  « LE PRÜFUNGSSCHEIN BLOQUE PRO FUNKTION, ET L'ÉCRAN LE DIT » (11.09.2026).
//
//  CE QU'ELLE PROUVE, sur le staging, avec l'horloge de test posée au
//  08.10.2026 (APRÈS la fenêtre de la campagne VT2609 : aucun geste du cahier
//  des quatorze jours n'est touché, et la semaine du plan qu'elle écrit est
//  celle du 12.10.2026, hors fenêtre elle aussi) :
//
//   1. le REGISTRE DES TYPES porte onze « Prüfungsschein <code> <sigle>
//      <nom> », chacun sous-titré « ⚙ Voraussetzung für <code sigle> » ;
//      les deux Scheine FUSIONNÉS (ordre du 11.09.2026, 17 h 50 : « fusionne
//      SA / SA W également ARB et ARB W dans les Prüfungsscheine ») nomment
//      leurs DEUX fonctions — « ⚙ Voraussetzung für 150 SA · 175 SA W » — et
//      les deux types absorbés n'ont plus de ligne au registre ;
//      cocher une seconde fonction l'ajoute au sous-titre ; cocher « Pflicht »
//      fait DISPARAÎTRE le sous-titre (un Pflicht ferme tout et ne nomme rien).
//   2. le DOSSIER d'un homme rend une carte par fonction : « einsatzbereit »
//      pour celle dont le Schein COMPTE, « gesperrt » + motif pour celle dont
//      le Schein a CESSÉ de compter, et chaque document porte
//      « ⚠ Voraussetzung · <sigle> ». Les pastilles vivent en CAPITALES CSS
//      (`.kf-chip{text-transform:uppercase}`, styles.js l.2296) et `innerText`
//      les rend telles quelles : la recette compare tout STATUT en casse
//      neutre, des deux côtés, sans changer un seul libellé attendu.
//   3. le RADAR « Wer ist nicht planbar » et la MATRICE nomment ce qu'ils
//      ferment (« gesperrt für … »), jamais « gesperrt » tout court.
//   4. au WOCHENPLAN, le même homme entre dans une cellule « 100 SI » et se
//      fait refuser dans une cellule « 375 HIB », le refus finissant par
//      « nicht planbar als HIB ».
//   5. CONTRE-ÉPREUVE PFLICHT : quand un document exigé de tout le monde
//      (Aufenthaltstitel und Arbeitserlaubnis — depuis le 10.11.2026, hotfix
//      Sperre + restes 2 A : un Pflicht que la décision du propriétaire NE
//      touche PAS) cesse de compter, la fonction dont le Schein est pourtant
//      valable se ferme AUSSI, et le motif ne nomme AUCUNE fonction.
//      P5c (10.11.2026) : la Bahnarzt-Untersuchung, elle, ne ferme plus
//      Helfer, Bahnerder (BAE) ni SAS ; rendue « ungültig », elle ferme une
//      autre fonction EN LA NOMMANT (« … — nicht planbar als SI »), et laisse
//      « einsatzbereit » une fonction exemptée.
//   6. le FORMULAIRE d'un type neuf, sans Pflicht et sans case cochée, dit
//      lui-même « Keine Funktion angekreuzt: dieses Dokument sperrt niemanden. »
//
//  ------------------------------------------------------------
//  CE QUI A ÉTÉ LU DANS LE CODE, JAMAIS DEVINÉ
//  ------------------------------------------------------------
//  · src/legacy/App.jsx l.1982 — le menu : groupe « PERSONAL & KOSTEN »,
//    entrée « Dokumente & Scheine », `data-view="dokumente"` (l.2953). C'est
//    l'unique nom non ambigu de cette entrée, et `naviZu` le préfère.
//  · src/modules/verwaltung/components/VerwaltungBereich.jsx
//     — `DokumenteTab` rend quatre sections `section.sec`, reconnues par leur
//       `.sec-t` : « WER IST NICHT PLANBAR » (l.148), « LÄUFT DEMNÄCHST AB »
//       (l.204), « ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN » (l.322),
//       « DOKUMENTTYPEN — REGISTER » (l.456), « UNTERLAGENKASTEN — JE
//       MITARBEITER » (l.242).
//     — radar : `.kf-item.rot` > `.kf-item-h > b.kf-item-t` (« 👤 <nom> ») et
//       `span.kf-chip.rot` dont le texte vient de `sperrChipText` (l.175) ;
//       le motif est `.kf-item-g` (« 🔒 » + `sperrGruendeText`, l.195).
//     — matrice : `tr.vw-ma-zeile`, première cellule `span.ma-dok-name`, même
//       pastille `sperrChipText` (l.353).
//     — registre : `table.tbl.vw-tbl` ; chaque ligne porte son identifiant de
//       type dans `td[data-testid="dokumenttyp-stufen-<id>"]` (l.570) ; le
//       sous-titre des fonctions est `div.fns[data-testid="dokumenttyp-funktionen-<id>"]`
//       et vaut « ⚙ Voraussetzung für 375 HIB » (l.564-566) ; la bascule
//       Pflicht est le bouton de la 4ᵉ cellule, `aria-pressed` (l.585-588),
//       « ⚠ Pflicht » enfoncé, « · » relâché ; ✎ et 🗑 sont les deux
//       `button.linkbtn` de la 5ᵉ cellule (l.592-594).
//     — formulaire de type : `.kf-item.blau` DANS la section du registre ;
//       cases `input[data-testid="dokumenttyp-funktion-<code>"]` (l.506),
//       visibles seulement quand « Pflicht » est décoché (`{!form.pflicht &&`,
//       l.499) ; la ligne d'avertissement « Keine Funktion angekreuzt: dieses
//       Dokument sperrt niemanden. » (l.520) ; boutons « Speichern » /
//       « Abbrechen » (l.532-533) ; le bouton d'ouverture est « ＋ Typ »
//       (l.458-461, PLUS pleine chasse U+FF0B).
//     — Unterlagenkasten : le Mitarbeiter se choisit dans `select.inp` de la
//       section (l.250) ; l'état par fonction vit dans
//       `div.kf-liste[data-testid="funktions-lage"]` (l.833), une carte
//       `.kf-item.gruen|.rot` par fonction, titre « 🧩 100 SI », pastille
//       « einsatzbereit » ou « gesperrt » (l.837-839), motif « 🔒 » +
//       `sperrGruendeText` (l.841).
//     — cartes de documents : `.kf-item` avec `b.kf-item-t` (« 📄 » ou « 🔒 »
//       + nom du type), pastille « ⚠ Voraussetzung · SI » (l.900-905 : le
//       sigle n'est ajouté QUE si le type n'est pas Pflicht), `StatusChip`
//       (l.906), la ligne de contrôle avec « ✓ geprüft » / « ? unklar » /
//       « ✕ ungültig » (l.925-927), et 🗑 (l.909).
//     — formulaire de document : `.kf-item.blau` DANS la section de
//       l'Unterlagenkasten ; « Dokumenttyp * » (select, l.859-863),
//       « Ausgestellt am » et « Ablaufdatum (leer = unbefristet) » (DatumFeld,
//       donc un `input[type=date]` niché dans son `<label class="lbl">`,
//       l.864-867) ; bouton d'ouverture « ＋ Dokument hinzufügen » (l.853).
//  · src/modules/verwaltung/logic.js
//     — `istVoraussetzung(typ, funktionen)` : `pflicht` ferme tout ;
//       sinon `voraussetzungFuerFunktionen` ne ferme QUE ce qu'il nomme.
//     — `sperrGrundText` : « <type> (abgelaufen <JJ.MM.AAAA>) — nicht planbar
//       als <sigles> » ; la date vient de `berlinDatum` (année sur 4
//       chiffres) ; un motif sans fonction se tait (c'est un Pflicht).
//     — `sperrChipText` : « gesperrt für <sigles> », ou « gesperrt » quand un
//       Pflicht ferme tout.
//     — `funktionsLage` : une ligne par fonction du registre, jugée à
//       AUJOURD'HUI, par le même `maPlanbar` que la porte du plan.
//     — `maPlanbar` juge PAR TYPE, et garde l'exemplaire qui SATISFAIT quand
//       il en existe un (audit du 24.07). CONSÉQUENCE MESURÉE AU BANC :
//       déposer un second Bahnarzt PÉRIMÉ à côté d'un Bahnarzt valable ne
//       ferme rien — c'est juste, et c'est pourquoi la contre-épreuve Pflicht
//       de cette recette passe par le CONTRÔLE (« ✕ ungültig » sur
//       l'exemplaire valable, puis « ✓ geprüft » pour le rendre), geste
//       d'écran réversible qui ne crée ni ne détruit aucune pièce.
//  · src/modules/einsatzsteuerung/logic.js
//     — `darfEingeplantWerden` l.496 : la cellule juge la SEULE fonction
//       qu'elle porte (`clean(funktion) ? [clean(funktion)] : …`), à la DATE
//       de la Schicht (revue E0).
//     — `sperrText` l.555 : la queue « — nicht planbar als HIB ».
//     — `zellenRefusText` l.3631 : « ⛔ <nom> kann nicht eingeplant werden —
//       <sperrText> », rendu par App.jsx l.5449 en TOAST de type « err ».
//  · src/modules/verwaltung/repository.js — le nom d'un Schein de fonction :
//    `Prüfungsschein <code> <sigle> <nom>` ; `PRUEFUNGSSCHEIN_FUSIONEN`
//    ({ "175": "150", "225": "200" }) et `PRUEFUNGSSCHEIN_TYPEN_STANDARD` :
//    ONZE types, chacun `voraussetzungFuerFunktionen` = son code plus ceux
//    qu'il absorbe, aucun Pflicht.
//  · src/lib/funktionen.js — FUNKTIONS_KATALOG, treize lignes, de « 100 SI »
//    à « 425 WS HFE ». Les FONCTIONS restent treize : ce sont les PAPIERS qui
//    sont onze. La copie qui vit plus bas est gardée par le banc
//    src/__tests__/agenten-11-09-rezept-pruefungsschein-funktion.test.js :
//    une ligne qui divergerait du catalogue y rougit avant tout navigateur.
//  · src/lib/dates.js l.173 `berlinDatum` (« 30.09.2026 ») et l.9 `dateLabel`
//    (« 30.09.26 ») : la Verwaltung écrit l'année en entier, le plan non. La
//    recette ne compare donc jamais les deux dates par la même chaîne.
//  · src/components/Bestaetigen.jsx — la boîte de la maison : `.modal-bg`,
//    le motif obligatoire dans `.frage-blk textarea.inp`, et le bouton
//    d'accord `.m-actions button.btn-prim` (« OK, löschen », « Markieren »).
//  · scripts/v10/schirm/proben/rz-el-schicht.schirm.mjs — le chemin du Kasten
//    (tuile `button.wm-slot`, `input.k2-name`, `input.k2-in.t`,
//    `button.btn-addp` de `.k2-teamwrap`, `select.k2-in.cell` pour la
//    fonction PUIS `input.k2-in.cell` pour le nom). Les quatre gestes de
//    ligne sont RECOPIÉS ici parce qu'ils sont privés à cette recette-là ;
//    tout ce qui est partagé vient de `_rz-el-gemeinsam.mjs`.
//
//  ------------------------------------------------------------
//  COMMENT ELLE SE JOUE — DEUX PASSES AU MINIMUM, QUATRE POUR TOUT
//  ------------------------------------------------------------
//  Le blocage se POSE côté Verwaltung et se LIT côté Wochenplan, et aucun des
//  deux comptes ne peut faire le geste de l'autre (`DISPO_PLAN_SCHREIBT`,
//  src/lib/roles.js l.553 : la Verwaltung n'écrit pas le plan ; l'Einsatzleitung
//  n'a pas la vue `dokumente`). La recette porte donc un ÉTAPE, `JOSAN_V10_SCHRITT`,
//  qui se devine tout seul du menu offert au compte connecté :
//
//   ① profil verwaltung, étape « vw »        — preuves 1, 2, 3, 5 et 6, semis compris.
//   ② profil einsatzleiter, étape « el »     — preuve 4.
//   ③ profil verwaltung, « vw-pflicht »      — (facultatif) laisse la pièce Pflicht
//      (PFLICHT_TYP) marquée « ungültig » en place, pour que le plan la lise.
//   ④ profil einsatzleiter, « el-pflicht »   — (facultatif) les deux cellules
//      refusent, et la cellule dont le Schein propre est valable refuse SANS
//      nommer de fonction.
//   ⑤ profil verwaltung, JOSAN_V10_AUFRAEUMEN=1 — le ménage (voir plus bas).
//
//  L'étape « vw » fait elle-même la contre-épreuve Pflicht ET la défait dans
//  la foulée : elle est donc complète et sans trace. Les étapes ③ et ④
//  n'existent que pour porter la MÊME contre-épreuve jusqu'à la cellule du
//  plan, ce qu'une seule passe ne peut pas faire.
//
//  Exemple (étape devinée, aucune variable d'étape) :
//    JOSAN_V10_UHR=2026-10-08T09:00:00+02:00 \
//    JOSAN_V10_SCHIRM_RAPPORT=VT2609-RZ-pruefungsschein.json \
//    node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-verwaltung \
//      --filtre rz-vw-pruefungsschein-funktion
//
//  ------------------------------------------------------------
//  CE QU'ELLE ÉCRIT, ET CE QU'ELLE REND
//  ------------------------------------------------------------
//  Écritures de l'étape « vw », toutes REVERSIBLES et toutes TRACÉES dans la
//  `SPUR` (le carnet du ménage, plus bas) :
//   · le type de la fonction fermée coché puis décoché, mis en Pflicht puis
//     rendu, et rendu à son état d'origine dans un `finally` ;
//   · le Schein de la fonction fermée : si le dossier en porte DÉJÀ un
//     exemplaire qui compte (c'est le cas depuis la dérivation du semis v3,
//     commit 817079ea), il est marqué « ✕ ungültig » avec motif ; s'il n'y en
//     a AUCUN, la recette en pose un, périmé le 30.09.2026, et le contrôle ;
//   · le Schein de la fonction ouverte : rien n'est reposé s'il est déjà
//     valable et contrôlé ; sinon il est contrôlé, ou posé valable ;
//   · l'exemplaire Pflicht de l'homme marqué « ungültig » puis rendu
//     « geprüft » dans la foulée (contre-épreuve 5).
//  Écriture de l'étape « el » : un Kasten d'essai au 12.10.2026, titre
//  « VT10-PSF Prüfschein-Probe », 07:00-15:00, une ligne acceptée.
//
//  MÉNAGE, sous `JOSAN_V10_AUFRAEUMEN=1` seulement. IL NE RETIRE QUE CE QU'ELLE
//  A CRÉÉ. La passe 5 du 11.09.2026 (17 h 46) a archivé les deux exemplaires
//  DÉRIVÉS de M02 en les prenant pour les siens, et M02 en est devenu « nicht
//  planbar » jusqu'à ce qu'une main les ramène (BEFUNDE de 18 h 20). Le ménage
//  suit donc `SPUR`, un carnet à deux listes :
//   · `erzeugt` : ce que la recette a POSÉ, reconnu par son type ET par SES
//     DEUX DATES (« 📅 ausgestellt: 30.09.25 ⏳ bis: 30.09.26 ») ; l'échéance
//     seule ne suffit pas, l'exemplaire dérivé échoit au 31.12.27 exactement
//     comme celui que la recette poserait. Cela seul part à la corbeille des
//     documents (🗑 + « OK, löschen » : la pièce y reste lisible sous
//     `Archivierte Dokumente`) ;
//   · `markiert` : ce qu'elle a seulement MARQUÉ ; cela est rendu à
//     « ✓ geprüft », JAMAIS archivé.
//  Un exemplaire trouvé déjà là n'est donc jamais archivé, et la décision se
//  prend dans `aufraeumPlan`, fonction PURE gardée par le banc.
//  Côté plan, les lignes du Kasten d'essai sont vidées. Le Kasten LUI-MÊME
//  reste, vide, dans la semaine du 12.10.2026 : son « × » n'est pas un
//  effacement de Schicht mais la CASCADE `delB` qui supprimerait la Baustelle
//  dans toute l'application (_rz-el-gemeinsam.mjs, l.49-56), et aucune recette
//  ne clique ce bouton.
//
//  ------------------------------------------------------------
//  QUATRE ÉCARTS ASSUMÉS PAR RAPPORT À L'ÉNONCÉ, ET LEUR RAISON
//  ------------------------------------------------------------
//  (a) L'ORDRE DES SIGLES du sous-titre. `funktionUmschalten`
//      (VerwaltungBereich.jsx l.410) AJOUTE le code coché en fin de liste, et
//      `voraussetzungsFunktionen` garde cet ordre : cocher 100 sur un type qui
//      porte déjà 375 donne « ⚙ Voraussetzung für 375 HIB · 100 SI », pas
//      l'inverse. La recette exige donc les DEUX sigles dans la ligne, et
//      mesure la chaîne exacte, au lieu d'exiger un ordre que le code ne
//      promet pas.
//  (b) LA CONTRE-ÉPREUVE PFLICHT ne dépose pas un second Bahnarzt périmé :
//      `maPlanbar` garde l'exemplaire qui SATISFAIT quand il en existe un
//      (audit 24.07), et le monde donne à chaque homme un Bahnarzt valable
//      jusqu'au 31.12.2027 — un exemplaire périmé de plus ne fermerait donc
//      RIEN, et la preuve serait fausse. On marque l'exemplaire valable
//      « ungültig » (motif obligatoire, tracé au Verlauf), ce qui le fait
//      cesser de compter exactement comme une péremption, puis on le rend.
//  (d) LE SEMIS NE PEUT PLUS « POSER UN EXEMPLAIRE PÉRIMÉ À CÔTÉ » DU SCHEIN
//      DE FONCTION NON PLUS. Depuis la dérivation du semis v3 (commit
//      817079ea), chaque homme porte un exemplaire VALABLE et contrôlé (mêmes
//      dates que son Prüfungsschein générique : ablauf 31.12.2027, geprüft)
//      pour CHACUNE de ses fonctions inscrites. `maPlanbar` garde l'exemplaire
//      qui SATISFAIT : un second exemplaire périmé déposé à côté ne ferme
//      donc rien, et la mesure du 11.09 (17 h 46) l'a lu noir sur blanc,
//      « 375 HIB » resté EINSATZBEREIT. Pour fermer la fonction à fermer, la
//      preuve marque « ✕ ungültig » l'exemplaire VALABLE de ce type, avec le
//      motif « VT10 Probe: Schein zur Prüfung gesperrt », exactement comme la
//      contre-épreuve Pflicht le fait pour la Bahnarzt. Le motif attendu au
//      dossier devient alors « … (ungültig) — nicht planbar als HIB » au lieu
//      de « … (abgelaufen 30.09.2026) — … » : la recette ne fige pas cette
//      phrase, elle la fabrique d'après le geste QU'ELLE A FAIT (`p2_motiv_soll`),
//      et sur un dossier vide, où elle pose vraiment un exemplaire périmé,
//      c'est la phrase « abgelaufen » qu'elle attend. L'exemplaire à garder
//      OUVERT (100 SI), lui, n'est pas touché s'il est déjà valable et
//      contrôlé : rien n'est reposé.
//  (c) « gesperrt für HIB » N'EST EXACT QUE SOUS LE RÉGIME PAR DÉFAUT. Le
//      monde VT2609 règle `dokumentRegel: "auch_fehlend"` (datensatz.json,
//      `regeln`) : un Schein de fonction ABSENT ferme aussi. Les onze types
//      arrivant vides, les autres fonctions de l'homme sont fermées « (fehlt) »
//      et la pastille dit « gesperrt für HIB, SA W, BE, HBÜP » — SA W y figure
//      toujours : c'est une FONCTION de l'homme, fermée par le Schein SA qu'il
//      n'a pas. La recette LIT
//      le régime en vigueur dans la phrase d'aide du registre
//      (VerwaltungBereich.jsx l.465-467) et exige alors « gesperrt für … » qui
//      NOMME la fonction fermée, jamais « gesperrt » nu ; sous le régime par
//      défaut, elle exige l'égalité stricte.
// ============================================================
import {
  DATENSATZ, norm, warten, schreibungenAbwarten,
} from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import {
  anfangEinsatzleitung, zumWochenplan, wocheSichern, tagIndex,
  kartenLesen, karteOeffnen, kastenAnlegen, kastenSchliessen, kastenLesen,
  tagAbschnitt, feldSetzen, toastsHorchen, toastsHolen,
} from "./_rz-el-gemeinsam.mjs";
import { selWaehlen, labelFeld } from "./_rz-lot7-gemeinsam.mjs";

// ------------------------------------------------------------
//  LE CATALOGUE, RECOPIÉ DE src/lib/funktionen.js (FUNKTIONS_KATALOG).
//  Une sonde n'importe pas le code de l'application : elle serait alors
//  d'accord avec lui par construction, et un renommage la rendrait verte sur
//  un écran changé. La copie est gardée par le banc
//  src/__tests__/agenten-11-09-rezept-pruefungsschein-funktion.test.js, qui
//  compare ligne à ligne — une divergence rougit AVANT le navigateur.
// ------------------------------------------------------------
export const KATALOG = [
  { code: "100", kuerzel: "SI", name: "Sicherungsposten" },
  { code: "150", kuerzel: "SA", name: "Sakra" },
  { code: "175", kuerzel: "SA W", name: "Sakra Weiche" },
  { code: "200", kuerzel: "HELFER", name: "Helfer" },   // 21.10.2026, Wortlaut 552 : « 200 Arb » devient « 200 Helfer »
  { code: "225", kuerzel: "ARB W", name: "Arbeiter Weiche" },
  { code: "250", kuerzel: "BAE", name: "Bahnerder" },
  { code: "275", kuerzel: "MO LF", name: "Monteur / Lokführer" },
  { code: "300", kuerzel: "SAS", name: "Schaltantragsteller" },   // 14.10.2026, le propriétaire : SAS = Schaltantragsteller
  { code: "325", kuerzel: "BÜP", name: "Bahnübergangsposten" },
  { code: "350", kuerzel: "HBÜP", name: "Hilfs-Bahnübergangsposten" },
  { code: "375", kuerzel: "HIB", name: "Hilfsbediener" },
  { code: "400", kuerzel: "ATWS BED", name: "ATWS-Bediener" },
  { code: "425", kuerzel: "WS HFE", name: "Weichenschließer / HFE" },
];

/** L'écriture officielle d'une fonction (« 375 HIB ») et son sigle seul. */
export const label = (code) => {
  const f = KATALOG.find((x) => x.code === String(code));
  return f ? `${f.code} ${f.kuerzel}` : String(code || "");
};
export const kuerzel = (code) => {
  const f = KATALOG.find((x) => x.code === String(code));
  return f ? f.kuerzel : String(code || "");
};
/** Le nom du Prüfungsschein d'une fonction — repository.js `pruefungsscheinName`. */
export const scheinName = (code) => {
  const f = KATALOG.find((x) => x.code === String(code));
  return f ? `Prüfungsschein ${f.code} ${f.kuerzel} ${f.name}` : "";
};
// ------------------------------------------------------------
//  LA TABLE DES FUSIONS, RECOPIÉE DE repository.js
//  (PRUEFUNGSSCHEIN_FUSIONEN). Ordre de le propriétaire du 11.09.2026, 17 h 50 :
//  « fusionne SA / SA W également ARB et ARB W dans les Prüfungsscheine ».
//  Treize FONCTIONS, onze PAPIERS : « 175 SA W » reste une fonction de la
//  Schicht, mais son Prüfungsschein est celui du « 150 SA ». La copie est
//  gardée par le banc, comme le catalogue au-dessus.
// ------------------------------------------------------------
export const FUSIONEN = { "175": "150", "225": "200" };

/** Les ONZE Prüfungsscheine que le registre doit porter, chacun avec les
 *  fonctions qu'il couvre, dans l'ordre du Nachweis — celui que l'écran rend
 *  dans « ⚙ Voraussetzung für 150 SA · 175 SA W ». */
export const SCHEINE = KATALOG
  .filter((f) => !FUSIONEN[f.code])
  .map((f) => ({
    code: f.code,
    name: scheinName(f.code),
    codes: [f.code, ...KATALOG.filter((x) => FUSIONEN[x.code] === f.code).map((x) => x.code)],
  }));

/** Le sous-titre attendu sous le nom d'un type du registre. */
export const voraussetzungText = (codes) =>
  `⚙ Voraussetzung für ${codes.map(label).join(" · ")}`;

/** Le code d'une écriture du registre du monde (« 100 SI » → « 100 »). */
const fnCode = (s) => {
  const m = /^(\d{3})\b/.exec(String(s || "").trim());
  return m && KATALOG.some((f) => f.code === m[1]) ? m[1] : null;
};

// ------------------------------------------------------------
//  LES CONSTANTES DE LA PREUVE.
// ------------------------------------------------------------
/** Le type exigé de TOUT LE MONDE qui sert de contre-épreuve (repository.js
 *  DOKUMENT_TYPEN_BASIS : Pflicht). 10.11.2026 (hotfix Sperre, restes 2 A) : ce
 *  n'est plus la Bahnarzt — elle ne ferme plus Helfer / BAE / SAS et NOMME ce
 *  qu'elle ferme — mais un Pflicht que la décision ne touche pas. */
export const PFLICHT_TYP = "Aufenthaltstitel und Arbeitserlaubnis";
/** Le Pflicht EXEMPTÉ (pflichtAusnahme.js) : il ne ferme ni Helfer (200), ni Bahnerder (250), ni SAS (300). */
export const AUSNAHME_TYP = "Bahnarzt-Untersuchung";
export const AUSNAHME_FUNKTIONEN = ["200", "250", "300"];
/** Le Schein valable : émis avant la campagne, valable bien au-delà. */
export const SCHEIN_OK = { ausgestellt: "2026-09-01", ablauf: "2027-12-31" };
/** Le Schein périmé : il meurt le 30.09.2026, donc avant l'horloge de test (fenêtre du 26.11). */
export const SCHEIN_TOT = { ausgestellt: "2025-09-30", ablauf: "2026-09-30" };
/** La semaine d'essai du plan : lundi 21.12.2026, le premier lundi APRÈS la fenêtre de campagne
 *  du LAUF 4 (26.11 au 16.12, trois semaines). 08.10.2026 : c'était le lundi 12.10, qui suivait la
 *  fenêtre de septembre et PRÉCÈDE celle-ci. 12.10.2026 : c'était le lundi 14.12, premier lundi
 *  après les quatorze jours du LAUF 3 ; la fenêtre en porte vingt et un depuis le lot K3, et ce
 *  lundi tombe DEDANS, dans la troisième semaine qui porte des gestes du test (congés et
 *  Unterweisungen du 14 au 16.12). Deux raisons de la poser après et non avant : le Kasten d'essai
 *  reste au-delà de tout jour que la campagne chiffre, et il ne tombe pas dans les semaines du
 *  12.10 et du 19.10, que le staging porte déjà et que le J0 lit sans y toucher (concept §2).
 *  Le 21.12 est avant les fêtes, mais hors du test, qui s'arrête au 16.12 : c'est voulu. */
export const PLAN_TAG = "2026-12-21";
export const KASTEN_TITEL = "VT10-PSF Prüfschein-Probe";
export const KASTEN_ZEIT = "07:00-15:00";
/** Le motif obligatoire des deux gestes qui en réclament un. */
const MOTIV = "VT10-PSF Gegenprobe Pruefungsschein pro Funktion — wird sofort zurueckgenommen";
/** Le motif du marquage qui FERME la fonction à fermer. Il dit pourquoi la
 *  pièce cesse de compter, et que c'est une épreuve : la Verwaltung qui le lit
 *  au Verlauf sait quoi défaire si le ménage n'a pas tourné. */
const MOTIV_SCHEIN = "VT10 Probe: Schein zur Prüfung gesperrt";

const AUFRAEUMEN = String(process.env.JOSAN_V10_AUFRAEUMEN || "").trim() === "1";
const SCHRITT_ENV = String(process.env.JOSAN_V10_SCHRITT || "").trim().toLowerCase();

/** Le temps qu'on laisse à une écriture pour aller au serveur et revenir.
 *  Même raison que `SCHREIBEN_MS` de rz-el-schicht : `schreibFile` repose
 *  400 ms, le réseau fait le reste. */
const SCHREIBEN_MS = 2100;

// ============================================================
//  UN STATUT SE LIT DANS SA PASTILLE, EN CASSE NEUTRE.
//
//  `.kf-chip` porte `text-transform:uppercase` (styles.js l.2296) et
//  `innerText` rend le texte TRANSFORMÉ, pas la source : l'écran écrit
//  `tt("einsatzbereit")` et la sonde lit « EINSATZBEREIT ». Le 11.09.2026 à
//  17 h 46, six assertions justes ont rougi pour cela seul, et deux attentes
//  ont tourné soixante secondes à côté d'un fait déjà vrai (« GESPERRT » lu,
//  « gesperrt » attendu).
//
//  La règle de la maison : on compare un statut en casse neutre DES DEUX
//  CÔTÉS, jamais par une regex sensible, et les LIBELLÉS attendus ne changent
//  pas d'un caractère. Ce qui n'est pas une pastille (`.kf-item-t`,
//  `.kf-item-g`, les boutons `linkbtn`, les toasts) n'est pas transformé et
//  garde sa comparaison exacte : le motif d'un blocage doit rester « mot pour
//  mot » celui de la règle.
// ============================================================
/** Le texte normalisé ET abaissé : la seule forme sous laquelle un statut se
 *  compare. */
const kl = (t) => norm(t).toLowerCase();
/** Deux libellés de statut disent-ils la même chose ? */
const gleichK = (a, b) => kl(a) === kl(b);
/** `a` contient-il `b`, la casse mise de côté ? */
const enthaeltK = (t, x) => kl(t).includes(kl(x));

/** L'échéance telle que la CARTE d'un document l'écrit (`dateLabel`, année sur
 *  DEUX chiffres) : « 2026-09-30 » devient « 30.09.26 ». C'est le seul repère
 *  stable qu'une carte offre au ménage : elle ne porte AUCUN `data-testid` de
 *  son identifiant (VerwaltungBereich.jsx : `key={d.id}` et rien d'autre). */
export const bisLabel = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || "").trim());
  return m ? `${m[3]}.${m[2]}.${m[1].slice(2)}` : "";
};

/** L'inverse, pour la phrase de la règle : « 30.09.26 » devient
 *  « 30.09.2026 » (`berlinDatum` écrit l'année en entier). */
export const bisVollJahr = (label) => {
  const m = /^(\d{2})\.(\d{2})\.(\d{2}|\d{4})$/.exec(String(label || "").trim());
  if (!m) return "";
  return `${m[1]}.${m[2]}.${m[3].length === 4 ? m[3] : "20" + m[3]}`;
};

/** LA PASTILLE DE CONTRÔLE DIT-ELLE « CONTRÔLÉ » ? Elle vaut « ✓ GEPRÜFT · … »,
 *  « ⚠ UNGÜLTIG · … », « ⚠ UNKLAR · … » ou « ⚠ NOCH NICHT KONTROLLIERT »
 *  (PRUEF_LABEL, logic.js l.157), en capitales de feuille de style. On retire
 *  la marque de tête et on lit le MOT, en casse neutre : aucun des trois
 *  autres libellés ne contient « geprüft ». */
export const istGeprueft = (chip) => /^gepr[üu]ft\b/i.test(norm(chip).replace(/^[✓⚠?✕]\s*/, ""));

// ============================================================
//  LE MÉNAGE NE RETIRE QUE CE QUE LA RECETTE A CRÉÉ.
//
//  CE QUI EST ARRIVÉ LE 11.09.2026. La passe 5 (JOSAN_V10_AUFRAEUMEN=1) a
//  cherché les cartes « Prüfungsschein 100 SI … » et « Prüfungsschein 375 HIB … »
//  du dossier de M02 et les a envoyées à la corbeille. Ces deux cartes
//  n'étaient pas les siennes : c'étaient les exemplaires DÉRIVÉS du semis v3.
//  M02 est devenu « nicht planbar », et il a fallu une main pour les ramener.
//  La recette avait raison de nettoyer, et tort sur CE QU'ELLE CROYAIT AVOIR
//  POSÉ : elle visait par TYPE, et un type ne distingue pas deux exemplaires.
//
//  LA DÉCISION VIT ICI, PURE ET SANS NAVIGATEUR, pour qu'un banc puisse la
//  jouer. `spur.erzeugt` porte ce que la recette a écrit (type + l'échéance
//  QU'ELLE a posée) ; `spur.markiert` ce qu'elle a seulement marqué.
//  · une carte ne part à la corbeille que si un repère de `erzeugt` la désigne
//    ENTIÈREMENT : même type ET même échéance ;
//  · une carte du même type mais d'une autre échéance est LAISSÉE, et dite ;
//  · deux cartes qui répondent au même repère ne sont pas départagées : on ne
//    tire pas au sort ce qu'on archive, on laisse et on le dit ;
//  · une carte seulement MARQUÉE est rendue à « ✓ geprüft », jamais archivée,
//    même si un repère de `erzeugt` la désignait aussi.
// ============================================================
/** LE REPÈRE D'UNE PIÈCE : son type ET SES DEUX DATES. Une seule ne suffit
 *  pas, et c'est tout le piège : l'exemplaire DÉRIVÉ de M02 échoit au
 *  31.12.2027, exactement comme celui que la recette poserait (`SCHEIN_OK`).
 *  C'est la date d'ÉMISSION qui les sépare (15.01.26 contre 01.09.26). */
export const marke = (k) => ({ typName: (k || {}).typName || "",
  ausgestellt: (k || {}).ausgestellt || "", bis: (k || {}).bis || "" });
const gleicheMarke = (a, b) => gleichK(a.typName, b.typName)
  && kl(a.ausgestellt) === kl(b.ausgestellt) && kl(a.bis) === kl(b.bis);
/** La même comparaison, entre une CARTE lue à l'écran et un repère. */
export const gleicheMarkeK = (karte, m) => gleicheMarke(marke(karte), marke(m));
const markeText = (m) => `${m.typName} · ${m.ausgestellt || "sans émission"} → ${m.bis || "sans échéance"}`;

/** Rend le plan du ménage : ce qui s'archive, ce qui se rend, ce qui reste.
 *  `spur`   : { erzeugt:[marke], markiert:[marke] }
 *  `karten` : les cartes lues au dossier ({ typName, ausgestellt, bis, pruefung }). */
export function aufraeumPlan(spur, karten) {
  const erzeugt = (((spur || {}).erzeugt) || []).map(marke);
  const markiert = (((spur || {}).markiert) || []).map(marke);
  const liste = (karten || []).filter((k) => k && k.typName);
  const istMarkiert = (k) => markiert.some((m) => gleicheMarke(m, marke(k)));

  const loeschen = [];
  const gelassen = [];
  for (const e of erzeugt) {
    const gleiche = liste.filter((k) => gleichK(k.typName, e.typName));
    const treffer = gleiche.filter((k) => gleicheMarke(marke(k), e));
    if (!treffer.length) {
      gelassen.push({ ...e, warum: gleiche.length
        ? `la pièce posée par la recette (${markeText(e)}) n'est plus au dossier ; ${gleiche.length} autre(s) exemplaire(s) de ce type y restent, jamais créés par elle`
        : "déjà hors du dossier" });
      continue;
    }
    if (treffer.length > 1) {
      gelassen.push({ ...e, warum: `${treffer.length} cartes portent le même repère : on n'archive pas au hasard` });
      continue;
    }
    if (istMarkiert(treffer[0])) {
      gelassen.push({ ...e, warum: "cette pièce a été MARQUÉE, pas créée : elle se rend, elle ne s'archive pas" });
      continue;
    }
    loeschen.push(e);
  }
  // Ce que la recette n'a PAS créé et qui porte le même nom de type : on le
  // nomme, pour qu'aucune lecture du rapport ne croie à un oubli.
  for (const k of liste) {
    const m = marke(k);
    if (!erzeugt.some((e) => gleichK(e.typName, m.typName))) continue;
    if (loeschen.some((l) => gleicheMarke(l, m))) continue;
    if (gelassen.some((g) => gleicheMarke(marke(g), m))) continue;
    gelassen.push({ ...m, warum: "trouvée déjà là (dates différentes de celles posées par la recette) : jamais archivée" });
  }

  const zurueck = [];
  for (const m of markiert) {
    const k = liste.find((x) => gleicheMarke(marke(x), m));
    if (!k) { gelassen.push({ ...m, warum: "marquée puis disparue du dossier : rien à rendre" }); continue; }
    if (istGeprueft(k.pruefung)) continue;
    zurueck.push(m);
  }
  // 11.09.2026, 19 h 25 (mesuré au ménage de 19 h 21) : le carnet ne vit que dans UN
  // processus, or les passes se jouent en cinq lancements. La Bahnarzt marquée « ungültig »
  // par la passe vw-pflicht restait ainsi fermée après le ménage, et M02 avec elle. Une
  // pièce « ungültig » dont la NOTE du contrôle porte le motif de la recette (« VT10 Probe »)
  // a été marquée par elle, quel que soit le lancement : elle se rend, jamais archivée.
  for (const k of liste) {
    if (!/ung[üu]ltig/i.test(String(k.pruefung || ""))) continue;
    if (!/VT10 Probe|VT10-PSF/i.test(String(k.notiz || ""))) continue;
    const m = marke(k);
    if (zurueck.some((z) => gleicheMarke(z, m))) continue;
    zurueck.push({ ...m, warum: "marquée par une passe précédente de la recette (note « VT10 Probe »)" });
  }
  return { loeschen, zurueck, gelassen };
}

// ============================================================
//  L'HOMME DE LA PREUVE — CHOISI DANS LE SOL, JAMAIS ÉCRIT EN DUR.
//
//  Il lui faut deux fonctions au registre, dont l'une sera ouverte et l'autre
//  fermée. On écarte les hommes que le monde fait expirer dans la fenêtre
//  (`dokumente.ablaufend` : M06 le 30.09, M12 le 04.10) : leur pièce PFLICHT
//  est morte à l'horloge de test, donc TOUTES leurs fonctions sont fermées et
//  la preuve « ouvert comme Sipo » serait impossible à faire.
// ============================================================
export function mannWaehlen(datensatz = DATENSATZ) {
  const ablaufend = new Set((((datensatz || {}).dokumente || {}).ablaufend || []).map((a) => a.maId));
  const leute = ((datensatz || {}).mitarbeiter || []).map((m) => ({
    maId: m.id, name: m.name,
    codes: [...new Set((m.funktionen || []).map(fnCode).filter(Boolean))],
  }));
  const frei = leute.filter((m) => !ablaufend.has(m.maId));
  const ideal = frei.find((m) => m.codes.includes("100") && m.codes.includes("375"));
  if (ideal) {
    return { ...ideal, offen: "100", gesperrt: "375",
      wie: "il porte 100 SI et 375 HIB au registre, et aucune de ses pièces Pflicht n'expire dans la fenêtre du monde" };
  }
  // LE REPLI NE PREND QUE DES FONCTIONS QUI ONT LEUR PROPRE SCHEIN. Depuis la
  // fusion du 11.09 (17 h 50), « 175 SA W » et « 225 ARB W » n'ont plus de type
  // au registre : les choisir ferait chercher à la recette une ligne qui
  // n'existe pas, et elle accuserait l'application d'un type manquant.
  const eigen = (m) => m.codes.filter((c) => !FUSIONEN[c]);
  const zwei = frei.find((m) => eigen(m).length >= 2);
  if (zwei) {
    const codes = eigen(zwei);
    return { ...zwei, offen: codes[0], gesperrt: codes[1],
      wie: `aucun homme du monde ne porte à la fois 100 SI et 375 HIB : la seconde fonction de son registre qui porte son propre Prüfungsschein (${label(codes[1])}) remplace le HIB dans toute la recette` };
  }
  return null;
}

/** Les fonctions que porte le Prüfungsschein d'une fonction donnée — la
 *  sienne, plus celles qu'il absorbe (SA W pour SA, ARB W pour ARB). C'est
 *  cette liste que l'écran coche, sous-titre et met dans la pastille. */
export const codesVon = (code) =>
  (SCHEINE.find((s) => s.code === String(code)) || { codes: [String(code)] }).codes;

// ============================================================
//  LES YEUX — tout ce qui se LIT à l'écran de la Verwaltung.
//  Aucun `eval` dans la page (une politique de contenu stricte le refuserait
//  sans un mot, et la recette rendrait « champ absent » sur un champ présent).
// ============================================================

/** LE RÉGIME DE BLOCAGE EN VIGUEUR, lu dans la phrase d'aide du registre
 *  (VerwaltungBereich.jsx l.465-467 : deux phrases, une par régime). On ne le
 *  suppose pas — il se règle, et il change ce que le radar doit dire. */
const regelLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => /DOKUMENTTYPEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  const h = s ? s.querySelector(".sec-b > .hint") : null;
  const t = h ? n(h.innerText) : "";
  if (!t) return { regel: null, satz: "" };
  return { regel: /FEHLENDES Dokument sperrt derzeit NICHT/i.test(t) ? "nur_abgelaufen" : "auch_fehlend", satz: t.slice(0, 320) };
});

/** LE REGISTRE DES TYPES, ligne par ligne. L'identifiant du type vient de
 *  `td[data-testid="dokumenttyp-stufen-<id>"]`, la SEULE cellule toujours
 *  rendue ; le sous-titre des fonctions vit dans la cellule du nom et se
 *  retire du nom pour ne pas le polluer. */
const typenLesen = (page) => page.evaluate(() => {
// 11.09.2026, 17 h 45 (diagnostic d écran) : DEUX sections portent le mot « DOKUMENTTYPEN » — la matrice
// « ÜBERSICHT — ALLE MITARBEITER × DOKUMENTTYPEN » vient AVANT le registre « DOKUMENTTYPEN — REGISTER (17) » ;
// /DOKUMENTTYPEN/ prenait la matrice (table sans .vw-tbl) et lisait « aucun type ». Le registre commence par le mot.
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /^DOKUMENTTYPEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  if (!sek) return { da: false, zeilen: [] };
  const tbl = sek.querySelector("table.vw-tbl");
  const zeilen = [...(tbl ? tbl.querySelectorAll("tbody tr") : [])].map((tr) => {
    const tds = [...tr.children];
    const stufen = tr.querySelector('[data-testid^="dokumenttyp-stufen-"]');
    const id = stufen ? String(stufen.getAttribute("data-testid")).slice("dokumenttyp-stufen-".length) : null;
    const vorausEl = tr.querySelector('[data-testid^="dokumenttyp-funktionen-"]');
    const voraus = vorausEl ? n(vorausEl.innerText) : "";
    const voll = n(tds[0] ? tds[0].innerText : "");
    const name = n(voll.slice(0, voll.length - voraus.length)).replace(/^(🔒|📄)\s*/, "");
    const btn = tds[3] ? tds[3].querySelector("button") : null;
    return { id, name, voraussetzung: voraus,
      pflicht: btn ? btn.getAttribute("aria-pressed") === "true" : null,
      pflichtText: btn ? n(btn.innerText) : null,
      kategorie: n(tds[1] ? tds[1].innerText : "") };
  });
  return { da: true, anzahl: zeilen.length, zeilen };
});

/** Un bouton de la LIGNE d'un type : la bascule Pflicht, le ✎ ou le 🗑. */
const typKnopf = (page, typId, was) => page.evaluate(({ typId, was }) => {
  const stufen = document.querySelector(`[data-testid="dokumenttyp-stufen-${typId}"]`);
  const tr = stufen ? stufen.closest("tr") : null;
  if (!tr) return { ok: false, grund: `la ligne du type « ${typId} » n'est pas au registre` };
  const tds = [...tr.children];
  const el = was === "pflicht" ? (tds[3] && tds[3].querySelector("button"))
    : was === "bearbeiten" ? (tds[4] && tds[4].querySelector("button.linkbtn:not(.del)"))
      : (tds[4] && tds[4].querySelector("button.linkbtn.del"));
  if (!el || el.disabled) return { ok: false, grund: `le bouton « ${was} » n'est pas offert sur cette ligne` };
  el.scrollIntoView({ block: "center" });
  el.click();
  return { ok: true, text: String(el.innerText || "").replace(/\s+/g, " ").trim() };
}, { typId, was });

/** LE FORMULAIRE DU REGISTRE, tel qu'il est ouvert. Il est cherché DANS la
 *  section du registre : le formulaire de document porte la même classe
 *  `.kf-item.blau`, et viser la classe seule lirait l'autre écran. */
const typFormularLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /^DOKUMENTTYPEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  const form = sek ? sek.querySelector(".kf-item.blau") : null;
  if (!form) return { offen: false };
  const nameEl = [...form.querySelectorAll("input.inp")].find((i) => !i.getAttribute("data-testid") && i.type !== "checkbox");
  const pflichtEl = (() => {
    const l = [...form.querySelectorAll("label.chk")].find((x) => /Pflicht/.test(x.innerText || ""));
    return l ? l.querySelector("input[type=checkbox]") : null;
  })();
  const kaesten = [...form.querySelectorAll('input[data-testid^="dokumenttyp-funktion-"]')]
    .map((i) => ({ code: String(i.getAttribute("data-testid")).slice("dokumenttyp-funktion-".length), an: !!i.checked }));
  return {
    offen: true,
    name: nameEl ? nameEl.value : null,
    pflicht: pflichtEl ? !!pflichtEl.checked : null,
    kaesten,
    angekreuzt: kaesten.filter((k) => k.an).map((k) => k.code),
    hinweise: [...form.querySelectorAll(".hint")].map((h) => n(h.innerText)).slice(0, 4),
    text: n(form.innerText).slice(0, 600),
  };
});

/** Coche ou décoche la case d'une fonction dans le formulaire ouvert. */
const typFunktionSetzen = (page, code, an) => page.evaluate(({ code, an }) => {
  const i = document.querySelector(`input[data-testid="dokumenttyp-funktion-${code}"]`);
  if (!i) return { ok: false, grund: `la case « ${code} » n'est pas offerte par le formulaire (Pflicht coché ?)` };
  if (!!i.checked !== !!an) { i.scrollIntoView({ block: "center" }); i.click(); }
  return { ok: true, checked: !!i.checked };
}, { code, an });

/** Le bouton « Speichern » ou « Abbrechen » du formulaire du registre. */
const typFormularKnopf = (page, text) => page.evaluate((text) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /^DOKUMENTTYPEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  const form = sek ? sek.querySelector(".kf-item.blau") : null;
  if (!form) return { ok: false, grund: "aucun formulaire de type n'est ouvert" };
  const b = [...form.querySelectorAll("button")].find((x) => n(x.innerText) === n(text) && !x.disabled);
  if (!b) return { ok: false, grund: `le bouton « ${text} » manque au formulaire`,
    angeboten: [...form.querySelectorAll("button")].map((x) => n(x.innerText)).slice(0, 8) };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, text);

/** Le bouton « ＋ Typ » de l'en-tête du registre (PLUS pleine chasse). */
const typNeuKnopf = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /^DOKUMENTTYPEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  const kopf = sek ? sek.querySelector(".sec-h") : null;
  const b = kopf ? [...kopf.querySelectorAll("button")].find((x) => /Typ/.test(n(x.innerText)) && !x.disabled) : null;
  if (!b) return { ok: false, grund: "le bouton « ＋ Typ » n'est pas offert (un formulaire est-il déjà ouvert ?)" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true, text: n(b.innerText) };
});

/** Choisit le Mitarbeiter dans le sélecteur de l'Unterlagenkasten.
 *  AUDIT LOT 7 (08.10.2026) : ce sélecteur est une JosanWahl (ancre
 *  `verwaltung.ma-wahl`) depuis la clause 459 ; `sek.querySelector("select.inp")`
 *  ne trouvait plus rien et la passe « vw » s'arrêtait là. Le choix passe par
 *  `waehlen()` et la liste doit RELIRE le nom choisi. */
const maWaehlen = async (page, name) => {
  const sekDa = await page.evaluate(() => !!document.querySelector('[data-anker="verwaltung.unterlagenkasten"]'));
  if (!sekDa) return { ok: false, grund: "la section « UNTERLAGENKASTEN — JE MITARBEITER » manque à l'écran" };
  const r = await selWaehlen(page, null, '[data-anker="verwaltung.ma-wahl"]', name, { marke: "vw-ma-wahl" });
  if (!r.ok) return { ok: false, grund: `« ${name} » : ${r.grund}` };
  if (norm(r.relu) !== norm(name)) return { ok: false, grund: `la liste affiche « ${r.relu} » et non « ${name} »` };
  return { ok: true, gewaehlt: r.relu };
};

/** L'ÉTAT PAR FONCTION du dossier ouvert — le bloc `[data-testid=funktions-lage]`. */
const lageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const blk = document.querySelector('[data-testid="funktions-lage"]');
  if (!blk) return { da: false, karten: [] };
  return {
    da: true,
    karten: [...blk.querySelectorAll(":scope > .kf-item")].map((k) => ({
      titel: n((k.querySelector(".kf-item-t") || {}).innerText),
      // La fonction NUE, sans sa puce : « 🧩 375 HIB » → « 375 HIB ».
      funktion: n((k.querySelector(".kf-item-t") || {}).innerText).replace(/^🧩\s*/, ""),
      // Le STATUT se lit dans SA pastille, jamais dans un bouton (REZEPTE §7.12).
      pastille: n((k.querySelector(".kf-chip") || {}).innerText),
      klasse: String(k.className || ""),
      motiv: n((k.querySelector(".kf-item-g") || {}).innerText).replace(/^🔒\s*/, ""),
    })),
  };
});

/** LES CARTES DE DOCUMENTS du dossier ouvert. La date d'échéance est rendue
 *  par le MÊME moteur que l'écran (`dateLabel`, année sur deux chiffres) et
 *  calculée côté navigateur : le poste qui joue la recette n'a pas à avoir le
 *  fuseau de Berlin pour la reconnaître.
 *
 *  DEUX CHOSES S'Y LISENT QUI N'Y ÉTAIENT PAS AVANT LE 11.09.2026 :
 *   · les PASTILLES se comparent en CASSE NEUTRE (`.kf-chip` est en capitales
 *     de feuille de style) : « ⚠ VORAUSSETZUNG · SI » se reconnaît à
 *     « ⚠ voraussetzung ». Le `startsWith` sensible d'avant rendait
 *     « (aucune pastille) » sur une pastille présente, et P2 accusait l'écran ;
 *   · les DEUX DATES de la carte (« 📅 ausgestellt: 15.01.26 ⏳ bis: 31.12.27 »),
 *     visées par leur pictogramme et non par leur mot, qui est traduit. Elles
 *     sont le seul repère qui distingue DEUX exemplaires du même type, donc la
 *     seule chose qui permette au ménage de ne toucher que les siens. */
const dokumenteLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // `kl` et non `k` : la boucle plus bas nomme `k` la CARTE, et une casse
  // neutre qui masquerait l'élément du DOM ferait tomber la lecture entière.
  const kl = (s) => n(s).toLowerCase();
  const datumNach = (txt, zeichen) => {
    const m = new RegExp(zeichen + "[^:]*:\\s*([0-9.]+)").exec(txt);
    return m ? m[1] : "";
  };
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  if (!sek) return { da: false, karten: [] };
  const listen = [...sek.querySelectorAll(".kf-liste")]
    .filter((l) => !l.getAttribute("data-testid"));      // le bloc funktions-lage n'est pas une liste de pièces
  const karten = [];
  for (const l of listen) {
    for (const k of [...l.querySelectorAll(":scope > .kf-item")]) {
      if (k.hasAttribute("data-archiv")) continue;        // la corbeille n'est pas le dossier
      const titel = n((k.querySelector(".kf-item-t") || {}).innerText);
      if (!titel) continue;
      const chips = [...k.querySelectorAll(".kf-chip")].map((c) => n(c.innerText));
      const zeilen = [...k.querySelectorAll(".kf-item-z")].map((z) => n(z.innerText));
      const voll = n(k.innerText);
      karten.push({
        titel,
        typName: titel.replace(/^(🔒|📄)\s*/, ""),
        chips,
        voraussetzung: chips.find((c) => kl(c).startsWith("⚠ voraussetzung")) || "",
        pruefung: chips.find((c) => /geprüft|kontrolliert|unklar|ungültig/i.test(c)) || "",
        status: chips.find((c) => /^(gültig|abgelaufen|läuft ab|unbefristet)/i.test(c)) || "",
        ausgestellt: datumNach(voll, "📅"),
        bis: datumNach(voll, "⏳"),
        // LA NOTE DU CONTRÔLE (« 🔎 <motiv> », VerwaltungBereich.jsx l.928) :
        // c'est là que la recette RECONNAÎT SA PROPRE MARQUE quand elle se
        // rejoue sur un dossier qu'une passe précédente a laissé fermé.
        notiz: (() => {
          const g = [...k.querySelectorAll(".kf-item-g")].map((x) => n(x.innerText)).find((t) => t.startsWith("🔎"));
          return g ? g.replace(/^🔎\s*/, "") : "";
        })(),
        zeilen,
        text: voll.slice(0, 400),
      });
    }
  }
  return { da: true, karten };
});

/** Ouvre « ＋ Dokument hinzufügen » dans l'Unterlagenkasten. */
const dokNeuKnopf = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  const b = sek ? [...sek.querySelectorAll("button")].find((x) => /Dokument hinzuf/i.test(n(x.innerText)) && !x.disabled) : null;
  if (!b) return { ok: false, grund: "le bouton « ＋ Dokument hinzufügen » n'est pas offert (un formulaire est-il déjà ouvert ?)" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
});

/** Remplit le formulaire de document ouvert : le type, la date d'émission
 *  et l'échéance (deux `input[type=date]` nichés dans leur `<label class="lbl">`
 *  par `DatumFeld`).
 *
 *  AUDIT LOT 7 (08.10.2026). (1) « Dokumenttyp * » est une JosanWahl depuis
 *  la clause 459 : `form.querySelector("select.inp")` ne trouvait plus rien.
 *  Le type se choisit par `waehlen()` (l'option porte « 🔒 » en queue pour un
 *  type médical : `waehlen` l'égale au nom nu) et se relit. (2) Les deux
 *  dates partaient dans le MÊME `page.evaluate` : le formulaire écrit par
 *  `setForm({ ...form, … })`, et React n'a pas rendu entre les deux
 *  événements, si bien que la seconde date écrasait la première avec
 *  l'ancien état. Chaque date part seule, par son étiquette exacte, et se
 *  relit (`labelFeld`). */
const DOK_FORM = '[data-anker="verwaltung.dokument-form"]';
const dokFormularFuellen = async (page, { typName, ausgestellt, ablauf }) => {
  const w = await selWaehlen(page, null, `${DOK_FORM} .jw-knopf`, typName, { marke: "vw-dokumenttyp" });
  if (!w.ok) return { ok: false, grund: `le type « ${typName} » : ${w.grund}` };
  if (norm(String(w.relu || "").replace(/\s*🔒$/, "")) !== norm(typName)) return { ok: false, grund: `la liste affiche « ${w.relu} » et non « ${typName} »` };
  const aus = await labelFeld(page, "Ausgestellt am", ausgestellt, { innerhalb: DOK_FORM });
  if (!aus.ok) return { ok: false, grund: `« Ausgestellt am » : ${aus.grund}` };
  const ab = await labelFeld(page, "Ablaufdatum (leer = unbefristet)", ablauf, { innerhalb: DOK_FORM });
  if (!ab.ok) return { ok: false, grund: `« Ablaufdatum (leer = unbefristet) » : ${ab.grund}` };
  return { ok: true, typ: w.relu, felder: ["Ausgestellt am", "Ablaufdatum (leer = unbefristet)"] };
};

/** « Speichern » ou « Abbrechen » du formulaire de document. */
const dokFormularKnopf = (page, text) => page.evaluate((text) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  const form = sek ? sek.querySelector(".kf-item.blau") : null;
  if (!form) return { ok: false, grund: "aucun formulaire de document n'est ouvert" };
  const b = [...form.querySelectorAll("button")].find((x) => n(x.innerText) === n(text) && !x.disabled);
  if (!b) return { ok: false, grund: `le bouton « ${text} » manque ou est désactivé` };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, text);

/** Un bouton de la ligne de contrôle d'une carte de document : « ✓ geprüft »,
 *  « ? unklar », « ✕ ungültig », ou le 🗑 de son en-tête. La carte est visée
 *  par son TYPE et, quand il y en a plusieurs du même type, par l'échéance
 *  affichée (« bis: 31.12.27 »). LE CLIC VISE LA FEUILLE : on prend le
 *  `button` lui-même, jamais son emballage (REZEPTE §7.12). */
const dokAktion = (page, { typName, bisEnthaelt = null, ausIst = null, bisIst = null, was }) => page.evaluate(({ typName, bisEnthaelt, ausIst, bisIst, was }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // LES DEUX DATES de la carte, visées par leur pictogramme et non par leur
  // mot, qui est traduit. C'est ce qui permet au ménage de ne toucher QUE
  // l'exemplaire que la recette a posé, quand le dossier en porte plusieurs du
  // même type : l'exemplaire DÉRIVÉ échoit au même jour, il n'a pas été ÉMIS
  // le même jour.
  const datumVon = (el, zeichen) => {
    const m = new RegExp(zeichen + "[^:]*:\\s*([0-9.]+)").exec(n(el.innerText));
    return m ? m[1] : "";
  };
  const bisVon = (el) => datumVon(el, "⏳");
  const ausVon = (el) => datumVon(el, "📅");
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  if (!sek) return { ok: false, grund: "la section de l'Unterlagenkasten manque à l'écran" };
  const karten = [...sek.querySelectorAll(".kf-liste > .kf-item")]
    .filter((k) => !k.hasAttribute("data-archiv"))
    .filter((k) => n((k.querySelector(".kf-item-t") || {}).innerText).replace(/^(🔒|📄)\s*/, "") === n(typName))
    .filter((k) => !bisEnthaelt || n(k.innerText).includes(bisEnthaelt))
    .filter((k) => bisIst == null || bisVon(k) === String(bisIst))
    .filter((k) => ausIst == null || ausVon(k) === String(ausIst));
  const wo = `${ausIst != null ? ` émise « ${ausIst} »` : ""}${bisIst != null ? ` échéant « ${bisIst} »` : ""}${bisEnthaelt ? ` échéant ${bisEnthaelt}` : ""}`;
  if (!karten.length) return { ok: false, grund: `aucune carte « ${typName} »${wo} au dossier` };
  if (karten.length > 1) return { ok: false, grund: `${karten.length} cartes « ${typName} »${wo} répondent — la visée serait un hasard`,
    gelesen: karten.map((k) => n(k.innerText).slice(0, 120)) };
  const k = karten[0];
  const muster = was === "geprueft" ? /gepr[üu]ft$/i
    : was === "unklar" ? /unklar$/i
      : was === "ungueltig" ? /ung[üu]ltig$/i : null;
  const el = muster
    ? [...k.querySelectorAll("button.linkbtn")].find((b) => muster.test(n(b.innerText)) && !b.disabled)
    : [...k.querySelectorAll(".kf-item-h button.linkbtn")].find((b) => n(b.innerText) === "🗑" && !b.disabled);
  if (!el) return { ok: false, grund: `le bouton « ${was} » n'est pas offert sur cette carte (déjà dans cet état ?)`,
    angeboten: [...k.querySelectorAll("button.linkbtn")].map((b) => n(b.innerText)) };
  el.scrollIntoView({ block: "center" });
  el.click();
  return { ok: true, text: n(el.innerText), ausgestellt: ausVon(k), bis: bisVon(k) };
}, { typName, bisEnthaelt, ausIst, bisIst, was });

/** LA BOÎTE DE LA MAISON (`Bestaetigen.jsx`). Elle porte parfois un motif
 *  OBLIGATOIRE : le bouton d'accord reste fermé tant qu'il est vide. */
const modalLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg");
  if (!m) return { offen: false };
  const ok = m.querySelector(".m-actions button.btn-prim");
  return { offen: true, titel: n((m.querySelector(".modal-h b") || {}).innerText),
    text: n(m.innerText).slice(0, 400),
    hatEingabe: !!m.querySelector(".frage-blk textarea, .frage-blk input"),
    okLabel: ok ? n(ok.innerText) : null, okOffen: ok ? !ok.disabled : null };
});

const modalBestaetigen = (page, motiv = null) => page.evaluate((motiv) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const m = document.querySelector(".modal-bg");
  if (!m) return { ok: false, grund: "aucune boîte de confirmation n'est ouverte" };
  if (motiv) {
    const el = m.querySelector(".frage-blk textarea") || m.querySelector(".frage-blk input");
    if (!el) return { ok: false, grund: "la boîte ne porte aucun champ de motif" };
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    el.focus();
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(motiv));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }
  const b = m.querySelector(".m-actions button.btn-prim");
  if (!b) return { ok: false, grund: "la boîte ne porte aucun bouton d'accord" };
  if (b.disabled) return { ok: false, grund: `le bouton « ${n(b.innerText)} » reste fermé (motif manquant ?)` };
  b.click();
  return { ok: true, geklickt: n(b.innerText) };
}, motiv);

/** LE RADAR « Wer ist nicht planbar » : une entrée par homme bloqué. */
const radarLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /WER IST NICHT PLANBAR/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  if (!sek) return { da: false, titel: null, eintraege: [] };
  return {
    da: true,
    titel: n((sek.querySelector(".sec-t") || {}).innerText),
    eintraege: [...sek.querySelectorAll(".kf-liste > .kf-item")].map((k) => ({
      name: n((k.querySelector(".kf-item-t") || {}).innerText).replace(/^👤\s*/, ""),
      pastille: n((k.querySelector(".kf-chip") || {}).innerText),
      motiv: n((k.querySelector(".kf-item-g") || {}).innerText).replace(/^🔒\s*/, ""),
    })),
  };
});

/** LA MATRICE « Übersicht » : la pastille portée par la ligne d'un homme. */
const matrixLesen = (page, name) => page.evaluate((name) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /ÜBERSICHT/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  if (!sek) return { da: false };
  const zeilen = [...sek.querySelectorAll("tr.vw-ma-zeile")];
  const tr = zeilen.find((z) => n((z.querySelector(".ma-dok-name") || {}).innerText).includes(n(name)));
  if (!tr) return { da: true, gefunden: false, zeilen: zeilen.map((z) => n((z.querySelector(".ma-dok-name") || {}).innerText)).slice(0, 20) };
  const chip = tr.querySelector(".ma-dok-name .kf-chip");
  return { da: true, gefunden: true, pastille: chip ? n(chip.innerText) : "", zeile: n(tr.innerText).slice(0, 240) };
}, name);

// ============================================================
//  LES QUATRE GESTES DE LIGNE DU KASTEN — recopiés de
//  rz-el-schicht.schirm.mjs, où ils sont privés à cette recette-là. Ils
//  visent tous `table.k2-team:not(.k2-mat)` : la table du MATÉRIEL porte la
//  même classe `k2-team` (App.jsx l.6398).
// ============================================================
const zeileAnlegen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const tbl = tg.querySelector("table.k2-team:not(.k2-mat)");
  const wrap = tbl ? tbl.closest(".k2-teamwrap") : null;
  const b = (wrap || tg).querySelector("button.btn-addp");
  if (!b || b.disabled || !b.getClientRects().length)
    return { ok: false, grund: "le bouton « + Mitarbeiter » n'est pas offert (droit d'écriture du plan ?)" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, abschnitt);

const zeileSetzen = (page, abschnitt, feld, wert) => page.evaluate(({ abschnitt, feld, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  if (!tg) return { ok: false, grund: `la section du jour n° ${abschnitt} manque au Kasten` };
  const zeilen = [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")];
  const tr = zeilen[zeilen.length - 1];
  if (!tr) return { ok: false, grund: "aucune ligne de Mitarbeiter dans le Kasten" };
  const el = feld === "funktion" ? tr.querySelector("select.k2-in.cell")
    : [...tr.querySelectorAll("input.k2-in.cell")][0];
  if (!el) return { ok: false, grund: `le champ « ${feld} » manque à la ligne` };
  el.scrollIntoView({ block: "center" });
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
    const opt = [...el.options].find((o) => o.value === String(wert) || String(o.text || "").trim() === String(wert));
    if (!opt) return { ok: false, grund: `la fonction « ${wert} » n'est pas offerte par le sélecteur`,
      angeboten: [...el.options].map((o) => o.value).filter(Boolean).slice(0, 20) };
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true };
}, { abschnitt, feld, wert });

const zeileVerlassen = (page, abschnitt) => page.evaluate((abschnitt) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = zeilen[zeilen.length - 1];
  const el = tr ? [...tr.querySelectorAll("input.k2-in.cell")][0] : null;
  if (!el) return false;
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return true;
}, abschnitt);

/** Le « × » d'une LIGNE d'équipe (`delP`, App.jsx l.6369) — jamais celui de la
 *  CARTE, qui est la cascade `delB` sur la Baustelle entière. */
const zeileLoeschen = (page, abschnitt, index = null) => page.evaluate(({ abschnitt, index }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const zeilen = tg ? [...tg.querySelectorAll("table.k2-team:not(.k2-mat) tbody tr")] : [];
  const tr = index == null ? zeilen[zeilen.length - 1] : zeilen[index];
  const b = tr ? tr.querySelector("button.edp-del") : null;
  if (!b) return { ok: false, grund: "le « × » de la ligne n'est pas offert" };
  b.scrollIntoView({ block: "center" });
  b.click();
  return { ok: true };
}, { abschnitt, index });

/** L'heure du jour du Kasten (`input.k2-in.t`, écrite au blur par `zeitSitzt`). */
const tagZeitSetzen = (page, abschnitt, wert) => page.evaluate(({ abschnitt, wert }) => {
  const tg = [...document.querySelectorAll("#k2-detail .k2-day")][abschnitt];
  const el = tg ? tg.querySelector("input.k2-in.t") : null;
  if (!el) return { ok: false, grund: "le champ d'heure manque à l'en-tête du jour" };
  el.scrollIntoView({ block: "center" });
  el.focus();
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  if (el.blur) el.blur();
  el.dispatchEvent(new FocusEvent("blur", { bubbles: false }));
  return { ok: true };
}, { abschnitt, wert });

// ============================================================
//  LA PATIENCE — ON ATTEND LE FAIT, JAMAIS UN DÉLAI (REZEPTE §7.14).
// ============================================================
/** Relit `lese()` jusqu'à ce que `passt(lu)` soit vrai, au plus `sekunden`.
 *  Rend { ok, sekunden, lu } — la DURÉE est mesurée, pas seulement le verdict :
 *  une écriture lente n'est pas un défaut, mais elle doit se voir. */
async function bisFakt(lese, passt, sekunden = 60) {
  const t0 = Date.now();
  let lu = null;
  for (;;) {
    try { lu = await lese(); } catch (e) { lu = { fehler: String((e && e.message) || e).slice(0, 160) }; }
    let gut = false;
    try { gut = !!passt(lu); } catch { gut = false; }
    if (gut) return { ok: true, sekunden: Math.round((Date.now() - t0) / 100) / 10, lu };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, sekunden: Math.round((Date.now() - t0) / 100) / 10, lu };
    await warten(800);
  }
}

const enthaelt = (t, x) => norm(t).includes(norm(x));

// ============================================================
//  L'ÉTAPE — devinée du MENU offert au compte connecté.
//  `data-view` est le seul nom unique de ce menu (App.jsx l.2953) ; la vue
//  `dokumente` n'appartient qu'aux comptes qui tiennent les dossiers
//  (roles.js : `verwaltung`, `master`, `chefin`).
// ============================================================
async function schrittBestimmen(page) {
  if (SCHRITT_ENV) return { schritt: SCHRITT_ENV, wie: "JOSAN_V10_SCHRITT" };
  const menu = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const btns = [...document.querySelectorAll("nav.side-nav .side-grp-items button")];
    const txt = n((document.body || {}).innerText || "").slice(0, 400);
    return {
      navDa: !!document.querySelector("nav.side-nav"),
      // `data-view` est le nom unique ; le LIBELLÉ reste un repli, pour un
      // build antérieur au 06.09 qui ne le porterait pas encore.
      dokumente: btns.some((b) => b.getAttribute("data-view") === "dokumente" || /Dokumente & Befähigungen/.test(b.innerText || "")),
      plan: btns.some((b) => b.getAttribute("data-view") === "plan" || /Wochenplan/.test(b.innerText || "")),
      profilWahl: /Profil w[äa]hlen/i.test(txt),
      tuerText: /Profil w[äa]hlen/i.test(txt) ? txt.slice(0, 200) : "",
      eintraege: btns.map((b) => String(b.getAttribute("data-view") || "")).filter(Boolean).slice(0, 60),
    };
  });
  if (menu.navDa) return { schritt: menu.dokumente ? "vw" : "el", wie: "menu du compte connecté", menu };
  // Aucune barre latérale : l'app pose la porte « Profil wählen ». On lit
  // alors les TUILES offertes — un compte n'en porte que les siennes.
  if (menu.profilWahl && /Verwaltung/.test(menu.tuerText) && !/Einsatzleitung/.test(menu.tuerText))
    return { schritt: "vw", wie: "porte « Profil wählen » : la seule tuile offerte est « Verwaltung »", menu };
  return { schritt: "el", wie: menu.profilWahl ? "porte « Profil wählen » : tuile « Einsatzleitung » (ou plusieurs rôles) — poser JOSAN_V10_SCHRITT pour trancher" : "aucun menu lisible — repli sur l'étape du plan", menu };
}

// ============================================================
//  ÉTAPE « vw » — TOUT CE QUI SE PROUVE À L'ÉCRAN DE LA VERWALTUNG.
// ============================================================
async function verwaltungSpielen(page, o, schritt, mann) {
  // LA PORTE « Profil wählen », si l'app la pose : on prend la tuile de la
  // Verwaltung, JAMAIS « Administrator » — changer de rôle en pleine campagne
  // signerait les écritures d'un autre (même règle que `anfangEinsatzleitung`).
  const barre = await page.evaluate(() => !!document.querySelector("nav.side-nav"));
  if (!barre) {
    const tuer = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll("button, a, [role=button], .tile")]
        .filter((x) => n(x.innerText) === "Verwaltung" && x.getClientRects().length)[0];
      if (!b) return { ok: false, grund: "aucune tuile « Verwaltung » sur la porte de profil" };
      b.scrollIntoView({ block: "center" }); b.click();
      return { ok: true };
    });
    o.mesure("vw_profil_tuer", tuer);
    await o.attendre(2500);
    const da = await page.evaluate(() => !!document.querySelector("nav.side-nav"));
    o.ok(da, `la barre de travail de la Verwaltung est là${da ? "" : " — " + (tuer.grund || "la porte de profil n'a pas été franchie")}`);
    if (!da) return;
  }
  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen", { vue: "dokumente" });
  o.mesure("vw_navi", nav);
  o.ok(nav.ok, `l'écran « Dokumente & Scheine » est atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
  if (!nav.ok) return;
  // Le semis des onze types, et la fusion v3 -> v4, sont posés par
  // `standardTypenSicherstellen`, au MONTAGE de cet écran (VerwaltungBereich.jsx
  // l.99-104) : il faut donc laisser le temps à ces écritures d'aller et revenir
  // avant de compter.
  await o.attendre(2500);
  await schreibungenAbwarten(page, 60);
  await o.attendre(1200);

  const regel = await regelLesen(page);
  o.mesure("vw_dokumentregel", regel);
  o.ok(!!regel.regel, `le régime de blocage se lit à l'écran (${regel.regel || "illisible"})`);
  const streng = regel.regel === "auch_fehlend";

  // 11.09.2026, 17 h 20 (premier lauf sur le build cwRzQsHN) : le semis tourne AU
  // MONTAGE de cet écran et son écriture met quelques secondes ; lire le registre
  // aussitôt rendait « manquent : les onze » alors que la base les portait cinq
  // secondes plus tard. On attend le FAIT jusqu'à 90 s (les onze noms, ou au moins
  // un registre stable qui les refuse), et on mesure le temps qu'il a mis.
  // Le semis v3 → v4 (fusion SA/SA W et ARB/ARB W) tourne au même montage et
  // RETIRE deux lignes : on attend donc aussi leur disparition, sinon la
  // preuve se prendrait sur un registre à mi-chemin.
  let typen = await typenLesen(page);
  const t0Typen = Date.now();
  for (let i = 0; i < 180; i++) {
    const noms = new Set((typen.zeilen || []).map((z) => norm(z.name)));
    if (SCHEINE.every((s) => noms.has(norm(s.name)))
      && Object.keys(FUSIONEN).every((c) => !noms.has(norm(scheinName(c))))) break;
    await new Promise((r) => setTimeout(r, 500));
    typen = await typenLesen(page);
  }
  o.mesure("vw_typen_wartezeit_s", Math.round((Date.now() - t0Typen) / 100) / 10);
  o.mesure("vw_typen", { anzahl: typen.anzahl, zeilen: (typen.zeilen || []).map((z) => ({ name: z.name, voraussetzung: z.voraussetzung, pflicht: z.pflicht })) });

  // ---------- PREUVE 1 · LE REGISTRE DES TYPES ----------
  const scheine = SCHEINE.map((s) => {
    const z = (typen.zeilen || []).find((x) => norm(x.name) === norm(s.name)) || null;
    return { code: s.code, codes: s.codes, soll: s.name, da: !!z,
      voraussetzung: z ? z.voraussetzung : null, pflicht: z ? z.pflicht : null };
  });
  o.mesure("p1_elf_scheine", scheine);
  const fehlende = scheine.filter((s) => !s.da);
  o.ok(fehlende.length === 0,
    `P1 · les onze « Prüfungsschein <code> <sigle> <nom> » sont au registre`
    + `${fehlende.length ? ` — manquent : ${fehlende.map((s) => s.soll).join(", ")}` : ""}`);
  const schlechtBetitelt = scheine.filter((s) => s.da && !s.pflicht
    && norm(s.voraussetzung) !== norm(voraussetzungText(s.codes)));
  o.ok(fehlende.length === 0 && schlechtBetitelt.length === 0,
    `P1 · chacun est sous-titré « ⚙ Voraussetzung für <code sigle> », les deux fusionnés avec LEURS DEUX fonctions`
    + `${schlechtBetitelt.length ? ` — écarts : ${JSON.stringify(schlechtBetitelt.slice(0, 4))}` : ""}`);
  // LA FUSION SE VOIT À DEUX ENDROITS : les absorbés n'ont plus de ligne, et
  // les absorbants nomment les deux fonctions. Sans le premier contrôle, un
  // registre resté en v3 (treize lignes) passerait le second sans un mot.
  const nochDa = Object.keys(FUSIONEN).map((c) => scheinName(c))
    .filter((n) => (typen.zeilen || []).some((z) => norm(z.name) === norm(n)));
  o.mesure("p1_absorbierte_zeilen", nochDa);
  o.ok(nochDa.length === 0,
    `P1 · les deux Scheine absorbés (SA W, ARB W) n'ont plus de ligne au registre`
    + `${nochDa.length ? ` — encore là : ${nochDa.join(", ")}` : ""}`);
  const zusammen = scheine.filter((s) => s.codes.length > 1);
  o.mesure("p1_zusammengefuehrt", zusammen);
  o.ok(zusammen.length === 2 && zusammen.every((s) => s.da && !s.pflicht
    && norm(s.voraussetzung) === norm(voraussetzungText(s.codes))),
    `P1 · « ${zusammen.map((s) => voraussetzungText(s.codes)).join(" » et « ")} »`
    + ` — lu « ${zusammen.map((s) => s.voraussetzung || "(rien)").join(" » / « ")} »`);

  const zielTyp = (typen.zeilen || []).find((z) => norm(z.name) === norm(scheinName(mann.gesperrt)));
  if (!zielTyp || !zielTyp.id) {
    o.ok(false, `P1 · le type « ${scheinName(mann.gesperrt)} » n'a pas de ligne au registre : la suite de la preuve n'a pas d'objet`);
    return;
  }
  o.mesure("p1_zieltyp", zielTyp);

  // La ligne du type est rendue à son état d'origine QUOI QU'IL ARRIVE : elle
  // pilote le blocage de toute la maison, et un essai laissé en plan fermerait
  // des hommes que personne n'a décidé de fermer.
  const zeileVon = async (id) => ((await typenLesen(page)).zeilen || []).find((z) => z.id === id) || null;
  // Les cases que CE type doit porter à l'ouverture, et qu'il doit retrouver
  // à la fin : sa fonction, plus celle qu'il absorbe depuis la fusion.
  const sollKreuze = codesVon(mann.gesperrt);
  try {
    // ① ✎ ouvre le formulaire : seules les cases de SES fonctions sont cochées.
    const auf = await typKnopf(page, zielTyp.id, "bearbeiten");
    o.mesure("p1_bearbeiten", auf);
    o.ok(auf.ok, `P1 · le ✎ de la ligne « ${zielTyp.name} » ouvre son formulaire${auf.ok ? "" : " — " + auf.grund}`);
    if (!auf.ok) return;
    await o.attendre(900);
    const form0 = await typFormularLesen(page);
    o.mesure("p1_formular_vorher", form0);
    o.ok(form0.offen && form0.pflicht === false
      && [...(form0.angekreuzt || [])].sort().join(",") === [...sollKreuze].sort().join(","),
      `P1 · seules les cases « dokumenttyp-funktion-… » de ce Schein sont cochées`
      + ` (attendu ${JSON.stringify(sollKreuze)}, lu ${JSON.stringify(form0.angekreuzt || [])}, Pflicht=${form0.pflicht})`);

    // ② cocher AUSSI la fonction ouverte, enregistrer, relire la ligne.
    const kreuz = await typFunktionSetzen(page, mann.offen, true);
    o.mesure("p1_kreuz_offen", kreuz);
    o.ok(kreuz.ok && kreuz.checked === true, `P1 · la case « ${label(mann.offen)} » se coche${kreuz.ok ? "" : " — " + kreuz.grund}`);
    await o.attendre(400);
    const gespeichert = await typFormularKnopf(page, "Speichern");
    o.mesure("p1_speichern", gespeichert);
    if (!gespeichert.ok) { o.ok(false, `P1 · « Speichern » du formulaire de type : ${gespeichert.grund}`); return; }
    const zwei = await bisFakt(() => zeileVon(zielTyp.id),
      (z) => !!z && enthaelt(z.voraussetzung, label(mann.offen)) && enthaelt(z.voraussetzung, label(mann.gesperrt)));
    o.mesure("p1_zwei_funktionen", zwei);
    o.ok(zwei.ok,
      `P1 · la ligne nomme les DEUX fonctions après enregistrement — lu « ${(zwei.lu || {}).voraussetzung || "(rien)"} »`
      + ` (l'ordre suit la liste écrite, pas l'ordre du catalogue : ${zwei.sekunden} s)`);

    // ③ la pastille Pflicht : la ligne « Voraussetzung für » disparaît.
    const anPflicht = await typKnopf(page, zielTyp.id, "pflicht");
    o.mesure("p1_pflicht_an", anPflicht);
    o.ok(anPflicht.ok, `P1 · la pastille Pflicht de la ligne se clique${anPflicht.ok ? "" : " — " + anPflicht.grund}`);
    const mitPflicht = await bisFakt(() => zeileVon(zielTyp.id),
      (z) => !!z && z.pflicht === true && !z.voraussetzung);
    o.mesure("p1_mit_pflicht", mitPflicht);
    o.ok(mitPflicht.ok,
      `P1 · « ⚠ Pflicht » s'allume et la ligne « Voraussetzung für » disparaît`
      + ` — lu pastille « ${(mitPflicht.lu || {}).pflichtText || "?"} », sous-titre « ${(mitPflicht.lu || {}).voraussetzung || "(aucun)"} »`);

    // ④ on relâche : la ligne revient, avec ses deux fonctions intactes.
    const ausPflicht = await typKnopf(page, zielTyp.id, "pflicht");
    o.mesure("p1_pflicht_aus", ausPflicht);
    const ohnePflicht = await bisFakt(() => zeileVon(zielTyp.id),
      (z) => !!z && z.pflicht === false && enthaelt(z.voraussetzung, label(mann.gesperrt)));
    o.mesure("p1_ohne_pflicht", ohnePflicht);
    o.ok(ohnePflicht.ok,
      `P1 · en relâchant Pflicht, le sous-titre revient tel quel — lu « ${(ohnePflicht.lu || {}).voraussetzung || "(rien)"} »`
      + ` (aucun réglage n'est perdu en chemin)`);
  } finally {
    // ⑤ L'ÉTAT D'ORIGINE : les seules fonctions du Schein, sans Pflicht. On
    //    recoche TOUTE sa liste, jamais la seule `mann.gesperrt` : un type
    //    fusionné en porte deux, et n'en rendre qu'une le laisserait amputé
    //    d'une fonction — une recette qui répare mal est pire qu'une recette
    //    qui ne répare pas.
    const heil = await (async () => {
      try {
        let z = await zeileVon(zielTyp.id);
        if (z && z.pflicht) { await typKnopf(page, zielTyp.id, "pflicht"); await o.attendre(SCHREIBEN_MS); z = await zeileVon(zielTyp.id); }
        if (z && norm(z.voraussetzung) === norm(voraussetzungText(sollKreuze))) return { ok: true, wie: "déjà à son état d'origine" };
        const auf2 = await typKnopf(page, zielTyp.id, "bearbeiten");
        if (!auf2.ok) return { ok: false, grund: auf2.grund };
        await o.attendre(900);
        if (!sollKreuze.includes(mann.offen)) await typFunktionSetzen(page, mann.offen, false);
        for (const c of sollKreuze) await typFunktionSetzen(page, c, true);
        await o.attendre(400);
        const s = await typFormularKnopf(page, "Speichern");
        if (!s.ok) return { ok: false, grund: s.grund };
        const zurueck = await bisFakt(() => zeileVon(zielTyp.id),
          (x) => !!x && x.pflicht === false && norm(x.voraussetzung) === norm(voraussetzungText(sollKreuze)));
        return { ok: zurueck.ok, lu: zurueck.lu, sekunden: zurueck.sekunden };
      } catch (e) { return { ok: false, grund: String((e && e.message) || e).slice(0, 200) }; }
    })();
    o.mesure("p1_zustand_wiederhergestellt", heil);
    o.ok(heil.ok, `P1 · le type « ${scheinName(mann.gesperrt)} » est rendu à son état d'origine (${sollKreuze.map(label).join(" · ")}, Pflicht relâché)`
      + `${heil.ok ? "" : " — " + (heil.grund || JSON.stringify(heil.lu || {}))}`);

    // ⑥ LE FORMULAIRE SE REFERME, TOUJOURS. Le bouton « ＋ Typ » n'est pas
    //    désactivé quand un formulaire est ouvert : il est RETIRÉ DU DOM
    //    (`{!form && <button …>}`, VerwaltungBereich.jsx l.458-461). Un
    //    formulaire laissé ouvert par un « Speichern » dont la promesse a fini
    //    par échouer (le clic passe, `setForm(null)` ne vient jamais) a coûté
    //    P6 tout entière le 11.09.2026 : « le bouton ＋ Typ n'est pas offert ».
    //    On referme donc par « Abbrechen », quoi qu'il soit arrivé au-dessus ;
    //    sur un écran sans formulaire ouvert, ce geste ne fait rien.
    const zu = await typFormularKnopf(page, "Abbrechen").catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 160) }));
    await o.attendre(600);
    const nochOffen = (await typFormularLesen(page)).offen === true;
    o.mesure("p1_formular_geschlossen", { abbrechen: zu, nochOffen });
    o.ok(!nochOffen, `P1 · aucun formulaire de type ne reste ouvert derrière la preuve (« ＋ Typ » est RETIRÉ du DOM tant qu'un formulaire vit)`
      + `${nochOffen ? " — " + (zu.grund || "« Abbrechen » n'a pas refermé") : ""}`);
  }

  // ---------- LE SEMIS ET LE DOSSIER ----------
  const gewaehlt = await maWaehlen(page, mann.name);
  o.mesure("vw_ma_gewaehlt", gewaehlt);
  o.ok(gewaehlt.ok, `le dossier de « ${mann.name} » s'ouvre${gewaehlt.ok ? "" : " — " + gewaehlt.grund}`);
  if (!gewaehlt.ok) return;
  await o.attendre(1500);

  // ============================================================
  //  LE SEMIS, ET LE CARNET DU MÉNAGE.
  //
  //  Depuis la dérivation du semis v3 (commit 817079ea), chaque homme porte
  //  DÉJÀ un exemplaire valable et contrôlé pour chacune de ses fonctions
  //  inscrites (mêmes dates que son Prüfungsschein générique : 15.01.26 au
  //  31.12.27, geprüft). Deux choses en découlent, et toutes deux ont coûté
  //  une passe le 11.09.2026 :
  //   · POSER un exemplaire périmé « à côté » ne ferme plus rien. `maPlanbar`
  //     garde l'exemplaire qui SATISFAIT (audit du 24.07) : « 375 HIB » se
  //     lisait EINSATZBEREIT, et la preuve accusait un écran qui avait raison.
  //     La fonction à fermer se ferme donc par le CONTRÔLE, comme la Bahnarzt
  //     de la contre-épreuve Pflicht : « ✕ ungültig » sur l'exemplaire qui
  //     compte, avec son motif.
  //   · ARCHIVER « la carte de ce type » a envoyé à la corbeille les deux
  //     exemplaires DÉRIVÉS de M02. La recette tient donc un carnet : ce
  //     qu'elle a POSÉ (le type ET SES DEUX DATES, car l'exemplaire dérivé
  //     échoit au même jour que celui qu'elle poserait, 31.12.27, et seule la
  //     date d'ÉMISSION les sépare) et ce qu'elle a seulement MARQUÉ. Le
  //     ménage ne connaît que ce carnet.
  // ============================================================
  const SPUR = { erzeugt: [], markiert: [] };

  /** Toutes les cartes d'un type, à l'instant. */
  const kartenVon = async (typName) =>
    (await dokumenteLesen(page)).karten.filter((k) => gleichK(k.typName, typName));

  /** POSE une pièce, et l'inscrit au carnet. Le contrôle suit, car un document
   *  non contrôlé bloque autant qu'un périmé (`dokumentPruefung` rend
   *  « ungeprueft ») et la fonction OUVERTE ne le serait pas. */
  const dokumentLegen = async (typName, { ausgestellt, ablauf }) => {
    const m = { typName, ausgestellt: bisLabel(ausgestellt), bis: bisLabel(ablauf) };
    const auf = await dokNeuKnopf(page);
    if (!auf.ok) return { ok: false, grund: auf.grund };
    await o.attendre(700);
    const gefuellt = await dokFormularFuellen(page, { typName, ausgestellt, ablauf });
    if (!gefuellt.ok) { await dokFormularKnopf(page, "Abbrechen"); return { ok: false, grund: gefuellt.grund, lu: gefuellt.angeboten }; }
    await o.attendre(400);
    const s = await dokFormularKnopf(page, "Speichern");
    if (!s.ok) return { ok: false, grund: s.grund };
    const kam = await bisFakt(() => dokumenteLesen(page),
      (l) => (l.karten || []).some((k) => gleicheMarkeK(k, m)));
    if (!kam.ok) return { ok: false, grund: `la carte « ${typName} » (${m.ausgestellt} → ${m.bis}) n'arrive pas au dossier`, sekunden: kam.sekunden };
    // LE CARNET S'ÉCRIT ICI, et nulle part ailleurs : ce qui n'est pas passé
    // par ce chemin n'a pas été créé par la recette, et ne sera pas archivé.
    SPUR.erzeugt.push(m);
    return { ok: true, ...m };
  };

  /** Fait contrôler une pièce si elle ne l'est pas. */
  const dokumentPruefen = async (m) => {
    const k0 = (await dokumenteLesen(page)).karten.find((k) => gleicheMarkeK(k, m)) || null;
    if (!k0) return { ok: false, grund: `aucune carte « ${m.typName} » (${m.ausgestellt} → ${m.bis}) au dossier` };
    if (istGeprueft(k0.pruefung)) return { ok: true, wie: "déjà contrôlée" };
    const g = await dokAktion(page, { typName: m.typName, ausIst: m.ausgestellt, bisIst: m.bis, was: "geprueft" });
    if (!g.ok) return { ok: false, grund: g.grund };
    const fertig = await bisFakt(() => dokumenteLesen(page),
      (l) => (l.karten || []).some((k) => gleicheMarkeK(k, m) && istGeprueft(k.pruefung)));
    return fertig.ok ? { ok: true, wie: "contrôlée par la recette", sekunden: fertig.sekunden }
      : { ok: false, grund: `la carte « ${m.typName} » ne se relit pas « ✓ geprüft »` };
  };

  /** LA FONCTION OUVERTE. Rien n'est reposé si l'exemplaire trouvé compte
   *  déjà : c'est l'état normal du monde depuis la dérivation v3. */
  const semisOffen = await (async () => {
    const typName = scheinName(mann.offen);
    const da = await kartenVon(typName);
    const gut = da.find((k) => istGeprueft(k.pruefung) && !/abgelaufen/i.test(k.status || ""));
    if (gut) {
      o.mesure("semis_schein_offen", gut);
      // Une pièce qu'une passe PRÉCÉDENTE de cette recette aurait posée reste
      // la sienne : le carnet la reprend, sinon le ménage l'oublierait.
      if (gleicheMarkeK(gut, { typName, ausgestellt: bisLabel(SCHEIN_OK.ausgestellt), bis: bisLabel(SCHEIN_OK.ablauf) })
        && !SPUR.erzeugt.some((e) => gleicheMarkeK(gut, e))) SPUR.erzeugt.push(marke(gut));
      return { ok: true, wie: "trouvé déjà là, valable et contrôlé : rien n'est reposé", karte: gut };
    }
    const lebend = da.find((k) => !/abgelaufen/i.test(k.status || ""));
    if (lebend) {
      const p = await dokumentPruefen(marke(lebend));
      const nun = (await kartenVon(typName)).find((k) => gleicheMarkeK(k, lebend)) || null;
      o.mesure("semis_schein_offen", nun);
      return p.ok ? { ok: true, wie: "trouvé déjà là mais non contrôlé : contrôlé par la recette", karte: nun } : p;
    }
    const gelegt = await dokumentLegen(typName, SCHEIN_OK);
    if (!gelegt.ok) return gelegt;
    const p = await dokumentPruefen(gelegt);
    const nun = (await kartenVon(typName)).find((k) => gleicheMarkeK(k, gelegt)) || null;
    o.mesure("semis_schein_offen", nun);
    return p.ok ? { ok: true, wie: `posé par la recette, valable jusqu'au ${SCHEIN_OK.ablauf}`, karte: nun } : p;
  })();
  o.mesure("semis_offen_wie", semisOffen.wie || semisOffen.grund);
  o.ok(semisOffen.ok, `SEMIS · « ${scheinName(mann.offen)} » compte au dossier de ${mann.name} (${semisOffen.wie || "?"})`
    + `${semisOffen.ok ? "" : " — " + semisOffen.grund}`);

  /** LA FONCTION FERMÉE. Si un exemplaire COMPTE, on le marque « ✕ ungültig »
   *  avec motif, geste d'écran réversible qui ne crée ni ne détruit aucune
   *  pièce ; sinon on en pose un, périmé. Dans les deux cas la recette retient
   *  la FORME du motif que la règle va écrire : « (ungültig) » ou
   *  « (abgelaufen <date>) ». Elle ne fige pas la phrase, elle la déduit du
   *  geste qu'elle vient de faire. */
  const semisZu = await (async () => {
    const typName = scheinName(mann.gesperrt);
    const da = await kartenVon(typName);

    // ① UNE MARQUE DE CETTE RECETTE, LAISSÉE PAR UNE PASSE PRÉCÉDENTE. Les
    //    étapes ③ et ④ (« vw-pflicht », « el-pflicht ») laissent exprès le
    //    dossier fermé pour que le plan le lise ; la passe de ménage rejoue
    //    l'étape « vw » et retrouve donc SA propre marque. On la reconnaît à
    //    SON MOTIF, écrit au contrôle, et le carnet la reprend : sans cela le
    //    ménage laisserait l'homme fermé pour de bon.
    const meine = da.find((k) => /ung[üu]ltig/i.test(k.pruefung || "") && enthaeltK(k.notiz, MOTIV_SCHEIN));
    if (meine) {
      if (!SPUR.markiert.some((m) => gleicheMarkeK(meine, m))) SPUR.markiert.push(marke(meine));
      o.mesure("semis_schein_gesperrt", meine);
      return { ok: true, grundform: "ungueltig", ...marke(meine), karte: meine,
        wie: `exemplaire déjà marqué par une passe précédente de cette recette (motif « ${MOTIV_SCHEIN} ») : repris au carnet, rien n'est refait` };
    }

    // ② L'EXEMPLAIRE QUI COMPTE SE FERME PAR LE CONTRÔLE, pas par un dépôt.
    const zaehlt = da.find((k) => istGeprueft(k.pruefung) && !/abgelaufen/i.test(k.status || ""));
    if (zaehlt) {
      const klick = await dokAktion(page, { typName, ausIst: zaehlt.ausgestellt, bisIst: zaehlt.bis, was: "ungueltig" });
      o.mesure("semis_zu_klick", klick);
      if (!klick.ok) return { ok: false, grund: klick.grund };
      await o.attendre(900);
      const box = await modalLesen(page);
      o.mesure("semis_zu_modal", box);
      if (!box.offen) return { ok: false, grund: "la boîte « Dokument als ungültig markieren? » ne s'ouvre pas" };
      const b = await modalBestaetigen(page, MOTIV_SCHEIN);
      if (!b.ok) return { ok: false, grund: b.grund };
      const zu = await bisFakt(() => dokumenteLesen(page),
        (l) => (l.karten || []).some((k) => gleicheMarkeK(k, zaehlt) && /ung[üu]ltig/i.test(k.pruefung || "")));
      if (!zu.ok) return { ok: false, grund: `la carte « ${typName} » ne se relit pas « ✕ ungültig »`, sekunden: zu.sekunden };
      // LE CARNET : marquée, jamais créée. Le ménage la RENDRA, il ne
      // l'archivera pas — c'est exactement ce qui a manqué le 11.09.
      SPUR.markiert.push(marke(zaehlt));
      const nun = (await kartenVon(typName)).find((k) => gleicheMarkeK(k, zaehlt)) || null;
      o.mesure("semis_schein_gesperrt", nun);
      return { ok: true, grundform: "ungueltig", ...marke(zaehlt), karte: nun,
        wie: `exemplaire trouvé déjà là (${zaehlt.ausgestellt} → ${zaehlt.bis}) marqué « ✕ ungültig » avec motif : rien n'est posé, rien n'est détruit` };
    }

    // ③ UN EXEMPLAIRE DÉJÀ PÉRIMÉ FERME DÉJÀ : on ne touche à rien.
    const tot = da.find((k) => /abgelaufen/i.test(k.status || "") && istGeprueft(k.pruefung));
    if (tot) {
      if (gleicheMarkeK(tot, { typName, ausgestellt: bisLabel(SCHEIN_TOT.ausgestellt), bis: bisLabel(SCHEIN_TOT.ablauf) })
        && !SPUR.erzeugt.some((e) => gleicheMarkeK(tot, e))) SPUR.erzeugt.push(marke(tot));
      o.mesure("semis_schein_gesperrt", tot);
      return { ok: true, grundform: "abgelaufen", ...marke(tot), karte: tot,
        wie: `exemplaire trouvé déjà là et DÉJÀ périmé (échéance ${tot.bis}) : rien à faire` };
    }

    // ④ UN EXEMPLAIRE HORS CONTRÔLE QUE LA RECETTE N'A PAS MARQUÉ : il ferme,
    //    mais le blocage n'est pas d'elle. Elle le dit et n'y touche pas.
    if (da.length) {
      o.mesure("semis_schein_gesperrt", da[0]);
      return { ok: true, grundform: "fremd", ...marke(da[0]), karte: da[0],
        wie: `exemplaire trouvé déjà là et déjà hors contrôle sans motif de la recette (${da[0].pruefung || "?"}) : rien à faire` };
    }

    // ⑤ DOSSIER VIDE : là seulement, elle POSE un exemplaire périmé.
    const gelegt = await dokumentLegen(typName, SCHEIN_TOT);
    if (!gelegt.ok) return gelegt;
    const p = await dokumentPruefen(gelegt);
    if (!p.ok) return p;
    const nun = (await kartenVon(typName)).find((k) => gleicheMarkeK(k, gelegt)) || null;
    o.mesure("semis_schein_gesperrt", nun);
    return { ok: true, grundform: "abgelaufen", ...marke(gelegt), karte: nun,
      wie: `aucun exemplaire au dossier : la recette en pose un, périmé le ${SCHEIN_TOT.ablauf}, et le contrôle` };
  })();
  o.mesure("semis_gesperrt_wie", semisZu.wie || semisZu.grund);
  o.ok(semisZu.ok, `SEMIS · « ${scheinName(mann.gesperrt)} » a CESSÉ de compter au dossier de ${mann.name} (${semisZu.wie || "?"})`
    + `${semisZu.ok ? "" : " — " + semisZu.grund}`);
  o.mesure("vw_spur_nach_semis", { erzeugt: SPUR.erzeugt, markiert: SPUR.markiert });
  if (!semisOffen.ok || !semisZu.ok) return;

  // ---------- PREUVE 2 · L'ÉTAT PAR FONCTION ----------
  // LA CARTE SE TROUVE PAR SA FONCTION, LE STATUT SE LIT EN CASSE NEUTRE.
  // La pastille vaut « EINSATZBEREIT » à l'écran ; le titre « 🧩 375 HIB » et
  // le motif, eux, ne sont pas transformés et gardent leur casse.
  const lageGut = await bisFakt(() => lageLesen(page),
    (l) => l.da && (l.karten || []).some((k) => gleichK(k.funktion, label(mann.offen)))
      && (l.karten || []).some((k) => gleichK(k.funktion, label(mann.gesperrt))), 30);
  const lage = lageGut.lu || { da: false, karten: [] };
  o.mesure("p2_funktions_lage", lage);
  o.ok(lage.da, `P2 · le dossier rend le bloc [data-testid="funktions-lage"]`);

  const karteOffen = (lage.karten || []).find((k) => gleichK(k.funktion, label(mann.offen))) || null;
  const karteZu = (lage.karten || []).find((k) => gleichK(k.funktion, label(mann.gesperrt))) || null;
  o.mesure("p2_karte_offen", karteOffen);
  o.mesure("p2_karte_gesperrt", karteZu);

  o.ok(!!karteOffen && gleichK(karteOffen.pastille, "einsatzbereit") && /(^|\s)gruen(\s|$)/.test(karteOffen.klasse || ""),
    `P2 · « 🧩 ${label(mann.offen)} » porte la pastille verte « einsatzbereit »`
    + ` — lu « ${(karteOffen || {}).pastille || "(aucune carte)"} »`);
  o.ok(!!karteZu && gleichK(karteZu.pastille, "gesperrt") && /(^|\s)rot(\s|$)/.test(karteZu.klasse || ""),
    `P2 · « 🧩 ${label(mann.gesperrt)} » porte la pastille rouge « gesperrt »`
    + ` — lu « ${(karteZu || {}).pastille || "(aucune carte)"} »`);

  // LE MOTIF ATTENDU SUIT LE GESTE QUE LE SEMIS A FAIT, pas une constante.
  // `sperrGrundText` (verwaltung/logic.js l.420) écrit « (ungültig) » pour un
  // exemplaire VALABLE que le contrôle a fermé, et « (abgelaufen JJ.MM.AAAA) »
  // pour un exemplaire périmé ; les deux finissent par la même queue de
  // fonction. La queue nomme les fonctions QUE CET HOMME EXERCE parmi celles
  // du papier (`betroffeneFunktionen`, l.234) : un Schein fusionné en nomme
  // deux quand l'homme porte les deux.
  const sigles = codesVon(mann.gesperrt).filter((c) => (mann.codes || []).includes(c)).map(kuerzel);
  const zustand = semisZu.grundform === "ungueltig" ? "ungültig"
    : semisZu.grundform === "abgelaufen" ? `abgelaufen ${bisVollJahr(semisZu.bis) || SCHEIN_TOT.ablauf.split("-").reverse().join(".")}`
      : null;
  const sollMotiv = zustand
    ? `${scheinName(mann.gesperrt)} (${zustand})${sigles.length ? ` — nicht planbar als ${sigles.join(", ")}` : ""}`
    : null;
  o.mesure("p2_motiv_soll", { soll: sollMotiv, grundform: semisZu.grundform, bis: semisZu.bis, sigles });
  if (sollMotiv) {
    o.ok(!!karteZu && norm(karteZu.motiv) === norm(sollMotiv),
      `P2 · le motif de la carte fermée est mot pour mot celui de la règle`
      + ` — attendu « ${sollMotiv} », lu « ${(karteZu || {}).motiv || "(aucun)"} »`);
  } else {
    // L'exemplaire était déjà hors contrôle avant la recette : elle n'a pas
    // posé ce blocage, elle ne prétend donc pas en connaître la phrase, mais
    // elle exige quand même qu'il NOMME la fonction fermée.
    o.ok(!!karteZu && enthaeltK(karteZu.motiv, scheinName(mann.gesperrt))
      && enthaeltK(karteZu.motiv, `nicht planbar als`),
      `P2 · le motif de la carte fermée nomme le papier ET la fonction (le blocage ne vient pas de la recette : ${semisZu.wie})`
      + ` — lu « ${(karteZu || {}).motiv || "(aucun)"} »`);
  }

  const dokJetzt = await dokumenteLesen(page);
  o.mesure("p2_dokumente", dokJetzt.karten.map((k) => ({ typName: k.typName, voraussetzung: k.voraussetzung, status: k.status, pruefung: k.pruefung })));
  for (const code of [mann.offen, mann.gesperrt]) {
    // La pastille nomme les fonctions DU PAPIER, pas celles de l'homme
    // (VerwaltungBereich.jsx : `d.fuerFunktionen.map(funktionsKuerzel).join(", ")`,
    // alimenté par `voraussetzungsFunktionen(typ)`). Pour 100 SI et 375 HIB —
    // aucun des deux n'est fusionné — cela reste un sigle unique ; un Schein
    // fusionné en montrerait deux, et la recette le dirait plutôt que de rougir.
    // ET LA PASTILLE SE COMPARE EN CASSE NEUTRE : elle se lit
    // « ⚠ VORAUSSETZUNG · SI » à l'écran (`.kf-chip`, capitales de feuille de
    // style). Le libellé attendu, lui, ne change pas d'un caractère.
    const soll = `⚠ Voraussetzung · ${codesVon(code).map(kuerzel).join(", ")}`;
    const k = dokJetzt.karten.find((x) => gleichK(x.typName, scheinName(code))) || null;
    o.ok(!!k && gleichK(k.voraussetzung, soll),
      `P2 · la pièce « ${scheinName(code)} » porte « ${soll} »`
      + ` — lu « ${(k || {}).voraussetzung || "(aucune pastille)"} »`);
  }

  // ---------- PREUVE 3 · LE RADAR ET LA MATRICE ----------
  const radar = await radarLesen(page);
  o.mesure("p3_radar", radar);
  const eintrag = (radar.eintraege || []).find((e) => enthaelt(e.name, mann.name)) || null;
  o.ok(!!eintrag, `P3 · « ${mann.name} » est au radar « Wer ist nicht planbar » (il l'est pour au moins une fonction)`);
  // LA PASTILLE DU RADAR ET DE LA MATRICE EST UN `.kf-chip` : elle se lit
  // « GESPERRT FÜR HIB ». Un `startsWith("gesperrt für")` sensible à la casse
  // la déclarait absente, et P3 accusait un radar qui disait la bonne chose.
  // Les deux exigences restent celles du 11.09 : jamais « gesperrt » nu, et la
  // fonction fermée NOMMÉE.
  const pastilleGut = (p) => !gleichK(p, "gesperrt") && kl(p).startsWith(kl("gesperrt für")) && enthaeltK(p, kuerzel(mann.gesperrt));
  if (eintrag) {
    o.ok(streng ? pastilleGut(eintrag.pastille) : gleichK(eintrag.pastille, `gesperrt für ${kuerzel(mann.gesperrt)}`),
      `P3 · la pastille du radar NOMME ce qu'elle ferme — lu « ${eintrag.pastille } »`
      + ` (régime « ${regel.regel} » : ${streng ? "les Scheine absents des autres fonctions s'y ajoutent, on exige « gesperrt für … » contenant le sigle" : "on exige l'égalité stricte"})`);
    o.ok(enthaelt(eintrag.motiv, scheinName(mann.gesperrt)) && enthaelt(eintrag.motiv, `nicht planbar als ${kuerzel(mann.gesperrt)}`),
      `P3 · le motif du radar est la phrase de la règle — lu « ${String(eintrag.motiv).slice(0, 220)} »`);
  }
  const matrix = await matrixLesen(page, mann.name);
  o.mesure("p3_matrix", matrix);
  o.ok(!!matrix.gefunden && (streng ? pastilleGut(matrix.pastille) : gleichK(matrix.pastille, `gesperrt für ${kuerzel(mann.gesperrt)}`)),
    `P3 · la matrice porte la MÊME pastille que le radar — lu « ${matrix.pastille || "(aucune)"} »`);

  // ---------- PREUVE 6 · LE TYPE QUI NE FERME PERSONNE ----------
  // ON REFUSE D'ABORD TOUT FORMULAIRE OUVERT. « ＋ Typ » n'est pas désactivé
  // quand un formulaire vit : il est RETIRÉ DU DOM (`{!form && …}`,
  // VerwaltungBereich.jsx l.458-461). La recette lisait alors « le bouton n'est
  // pas offert » et accusait l'écran d'un manque qui venait d'elle (11.09,
  // 17 h 46). Elle regarde donc, referme, et dit ce qu'elle a trouvé.
  const offenVorP6 = await typFormularLesen(page);
  if (offenVorP6.offen) {
    const weg = await typFormularKnopf(page, "Abbrechen");
    await o.attendre(700);
    o.mesure("p6_altes_formular", { war_offen: true, name: offenVorP6.name, abbrechen: weg });
  } else {
    o.mesure("p6_altes_formular", { war_offen: false });
  }
  const nochOffenVorP6 = (await typFormularLesen(page)).offen === true;
  o.ok(!nochOffenVorP6,
    `P6 · aucun formulaire de type n'est ouvert avant la preuve${offenVorP6.offen ? " (un formulaire traînait : refermé par « Abbrechen »)" : ""}`
    + `${nochOffenVorP6 ? " — il refuse de se refermer, « ＋ Typ » restera hors du DOM" : ""}`);
  const vorherAnzahl = (await typenLesen(page)).anzahl;
  const neu = await typNeuKnopf(page);
  o.mesure("p6_typ_neu", neu);
  o.ok(neu.ok, `P6 · le bouton « ＋ Typ » ouvre un formulaire vierge${neu.ok ? "" : " — " + neu.grund}`);
  if (neu.ok) {
    await o.attendre(800);
    const f = await typFormularLesen(page);
    o.mesure("p6_formular", f);
    o.ok(f.offen && f.pflicht === false && (f.angekreuzt || []).length === 0,
      `P6 · le formulaire s'ouvre Pflicht décoché et sans aucune case cochée (lu Pflicht=${f.pflicht}, cases=${JSON.stringify(f.angekreuzt || [])})`);
    o.ok((f.hinweise || []).some((h) => enthaelt(h, "Keine Funktion angekreuzt: dieses Dokument sperrt niemanden.")),
      `P6 · l'écran le dit lui-même : « Keine Funktion angekreuzt: dieses Dokument sperrt niemanden. »`
      + ` — lu ${JSON.stringify((f.hinweise || []).slice(0, 2))}`);
    const ab = await typFormularKnopf(page, "Abbrechen");
    o.mesure("p6_abbrechen", ab);
    await o.attendre(900);
    const nachher = await typenLesen(page);
    o.ok(nachher.anzahl === vorherAnzahl && !(await typFormularLesen(page)).offen,
      `P6 · « Abbrechen » referme sans rien créer (${vorherAnzahl} types avant, ${nachher.anzahl} après)`);
  }

  // ---------- PREUVE 5 · LA CONTRE-ÉPREUVE PFLICHT ----------
  //  Voir l'écart (b) de l'en-tête : on ne DÉPOSE pas un second exemplaire
  //  périmé (il ne fermerait rien, `maPlanbar` gardant celui qui satisfait) ;
  //  on fait CESSER DE COMPTER l'exemplaire valable, par le contrôle.
  const pflichtKarte = (await dokumenteLesen(page)).karten.find((k) => gleichK(k.typName, PFLICHT_TYP)) || null;
  o.mesure("p5_pflicht_karte_vorher", pflichtKarte);
  if (!pflichtKarte) {
    o.ok(false, `P5 · aucune pièce « ${PFLICHT_TYP} » au dossier de ${mann.name} : la contre-épreuve Pflicht n'a pas d'objet`);
  } else {
    let markiert = { ok: false };
    try {
      const klick = await dokAktion(page, { typName: PFLICHT_TYP, was: "ungueltig" });
      o.mesure("p5_klick_ungueltig", klick);
      if (!klick.ok) throw new Error(klick.grund);
      await o.attendre(900);
      const box = await modalLesen(page);
      o.mesure("p5_modal", box);
      o.ok(box.offen && box.hatEingabe === true,
        `P5 · la boîte réclame un motif avant de marquer la pièce « ungültig » (titre « ${box.titel || "?"} »)`);
      const bestaetigt = await modalBestaetigen(page, MOTIV);
      o.mesure("p5_modal_ok", bestaetigt);
      if (!bestaetigt.ok) throw new Error(bestaetigt.grund);
      markiert = { ok: true };
      const zu = await bisFakt(() => lageLesen(page),
        (l) => (l.karten || []).some((k) => gleichK(k.funktion, label(mann.offen)) && gleichK(k.pastille, "gesperrt")));
      o.mesure("p5_lage_mit_pflicht", zu.lu);
      const karteOffen2 = ((zu.lu || {}).karten || []).find((k) => gleichK(k.funktion, label(mann.offen))) || null;
      o.ok(zu.ok,
        `P5 · un Pflicht qui cesse de compter ferme AUSSI « ${label(mann.offen)} », dont le Schein propre est pourtant valable`
        + ` — lu pastille « ${(karteOffen2 || {}).pastille || "(aucune)"} » en ${zu.sekunden} s`);
      o.ok(!!karteOffen2 && enthaelt(karteOffen2.motiv, PFLICHT_TYP) && !enthaelt(karteOffen2.motiv, "nicht planbar als"),
        `P5 · et son motif NE NOMME AUCUNE FONCTION (le silence d'un Pflicht veut dire « partout »)`
        + ` — lu « ${(karteOffen2 || {}).motiv || "(aucun)"} »`);
      const karteZu2 = ((zu.lu || {}).karten || []).find((k) => gleichK(k.funktion, label(mann.gesperrt))) || null;
      o.mesure("p5_karte_gesperrt", karteZu2);
      o.ok(!!karteZu2 && enthaelt(karteZu2.motiv, PFLICHT_TYP),
        `P5 · la fonction déjà fermée porte les DEUX motifs, le Pflicht muet et son Schein qui nomme le sigle`
        + ` — lu « ${(karteZu2 || {}).motiv || "(aucun)"} »`);
    } catch (e) {
      o.ok(false, `P5 · la contre-épreuve Pflicht n'a pas pu se poser : ${String((e && e.message) || e).slice(0, 200)}`);
    } finally {
      // LA PIÈCE EST RENDUE, sauf si l'étape demande justement qu'elle reste
      // pour que le Wochenplan la lise (« vw-pflicht »).
      if (markiert.ok && schritt !== "vw-pflicht") {
        const zurueck = await dokAktion(page, { typName: PFLICHT_TYP, was: "geprueft" });
        o.mesure("p5_zurueck", zurueck);
        const wieder = await bisFakt(() => lageLesen(page),
          (l) => (l.karten || []).some((k) => gleichK(k.funktion, label(mann.offen)) && gleichK(k.pastille, "einsatzbereit")));
        o.mesure("p5_lage_wieder", wieder.lu);
        o.ok(wieder.ok, `P5 · la pièce Pflicht est rendue à « ✓ geprüft » et « ${label(mann.offen)} » redevient « einsatzbereit » (${wieder.sekunden} s)`);
      } else if (markiert.ok) {
        o.mesure("p5_bleibt_ungueltig", true);
        o.ok(true, `P5 · étape « vw-pflicht » : la pièce Pflicht RESTE « ungültig » pour que la passe « el-pflicht » lise les deux cellules — à rendre par une passe « vw » ou par le ménage`);
      }
    }
  }

  // ---------- PREUVE 5c · LE PFLICHT EXEMPTÉ (10.11.2026) ----------
  //  Décision du propriétaire : Bahnarzt et Psycho ne ferment ni Helfer, ni
  //  Bahnerder, ni SAS. Rendue « ungültig », la Bahnarzt ferme donc une AUTRE
  //  fonction en la NOMMANT, et laisse ouverte une fonction exemptée. Même
  //  geste réversible que P5 ; elle ne se joue pas dans la passe « vw-pflicht »
  //  (la pièce Pflicht y reste fermée et masquerait la mesure).
  const ausnahmeKarte = schritt === "vw-pflicht" ? null
    : (await dokumenteLesen(page)).karten.find((k) => gleichK(k.typName, AUSNAHME_TYP)) || null;
  o.mesure("p5c_ausnahme_karte_vorher", ausnahmeKarte);
  if (schritt !== "vw-pflicht" && !ausnahmeKarte) {
    o.ok(false, `P5c · aucune pièce « ${AUSNAHME_TYP} » au dossier de ${mann.name} : la preuve du Pflicht exempté n'a pas d'objet`);
  } else if (ausnahmeKarte) {
    const frei = AUSNAHME_FUNKTIONEN.includes(String(mann.offen));
    let markiert = { ok: false };
    try {
      const klick = await dokAktion(page, { typName: AUSNAHME_TYP, was: "ungueltig" });
      o.mesure("p5c_klick_ungueltig", klick);
      if (!klick.ok) throw new Error(klick.grund);
      await o.attendre(900);
      const bestaetigt = await modalBestaetigen(page, MOTIV);
      o.mesure("p5c_modal_ok", bestaetigt);
      if (!bestaetigt.ok) throw new Error(bestaetigt.grund);
      markiert = { ok: true };
      const soll = frei ? "einsatzbereit" : "gesperrt";
      const zu = await bisFakt(() => lageLesen(page),
        (l) => (l.karten || []).some((k) => gleichK(k.funktion, label(mann.offen)) && gleichK(k.pastille, soll)
          && (frei || enthaelt(k.motiv, AUSNAHME_TYP))));
      o.mesure("p5c_lage_mit_ausnahme", zu.lu);
      const karte = ((zu.lu || {}).karten || []).find((k) => gleichK(k.funktion, label(mann.offen))) || null;
      if (frei) {
        o.ok(zu.ok && !!karte && !enthaelt(karte.motiv, AUSNAHME_TYP),
          `P5c · « ${AUSNAHME_TYP} » ungültig NE FERME PAS « ${label(mann.offen)} » (Helfer, Bahnerder, SAS sont exemptés)`
          + ` — lu pastille « ${(karte || {}).pastille || "(aucune)"} », motif « ${(karte || {}).motiv || "(aucun)"} »`);
      } else {
        o.ok(zu.ok, `P5c · « ${AUSNAHME_TYP} » ungültig ferme « ${label(mann.offen)} », qui n'est pas exemptée`
          + ` — lu pastille « ${(karte || {}).pastille || "(aucune)"} » en ${zu.sekunden} s`);
        o.ok(!!karte && enthaelt(karte.motiv, AUSNAHME_TYP) && enthaelt(karte.motiv, `nicht planbar als ${kuerzel(mann.offen)}`),
          `P5c · et son motif NOMME la fonction fermée : « … — nicht planbar als ${kuerzel(mann.offen)} »`
          + ` — lu « ${(karte || {}).motiv || "(aucun)"} »`);
      }
      // une fonction exemptée au registre de cet homme reste ouverte sous ce motif-là
      const freie = ((zu.lu || {}).karten || []).filter((k) => AUSNAHME_FUNKTIONEN.some((c) => gleichK(k.funktion, label(c))));
      o.mesure("p5c_freie_karten", freie);
      o.ok(freie.every((k) => !enthaelt(k.motiv, AUSNAHME_TYP)),
        `P5c · aucune carte Helfer / BAE / SAS ne porte le motif « ${AUSNAHME_TYP} » (${freie.length} carte(s) exemptée(s) au dossier)`);
    } catch (e) {
      o.ok(false, `P5c · la preuve du Pflicht exempté n'a pas pu se poser : ${String((e && e.message) || e).slice(0, 200)}`);
    } finally {
      if (markiert.ok) {
        const zurueck = await dokAktion(page, { typName: AUSNAHME_TYP, was: "geprueft" });
        o.mesure("p5c_zurueck", zurueck);
        const wieder = await bisFakt(() => lageLesen(page),
          (l) => (l.karten || []).some((k) => gleichK(k.funktion, label(mann.offen)) && gleichK(k.pastille, "einsatzbereit")));
        o.mesure("p5c_lage_wieder", wieder.lu);
        o.ok(wieder.ok, `P5c · la pièce est rendue à « ✓ geprüft » et « ${label(mann.offen)} » redevient « einsatzbereit » (${wieder.sekunden} s)`);
      }
    }
  }

  await page.screenshot({ path: `v10-rz-vw-pruefungsschein-${mann.maId}-dossier.jpeg` });

  // ---------- LE MÉNAGE ----------
  if (!AUFRAEUMEN) {
    o.mesure("vw_aufraeumen", "non demandé (JOSAN_V10_AUFRAEUMEN absent) — ce que la recette a posé ou marqué reste en place pour la passe du Wochenplan");
    o.mesure("vw_spur_am_ende", { erzeugt: SPUR.erzeugt, markiert: SPUR.markiert });
    return;
  }
  // IL NE TOUCHE QUE SON CARNET. La décision se prend dans `aufraeumPlan`,
  // fonction PURE gardée par le banc : on lui donne ce que la recette a fait
  // et ce que l'écran porte, elle rend ce qui s'archive, ce qui se rend, et ce
  // qui reste avec sa raison. Un exemplaire trouvé déjà là n'entre jamais dans
  // la première liste, quel que soit son type.
  const kartenJetzt = (await dokumenteLesen(page)).karten;
  const plan = aufraeumPlan(SPUR, kartenJetzt);
  o.mesure("vw_aufraeum_plan", { spur: { erzeugt: SPUR.erzeugt, markiert: SPUR.markiert }, ...plan });

  const geputzt = [];
  for (const ziel of plan.loeschen) {
    try {
      const k = await dokAktion(page, { typName: ziel.typName, ausIst: ziel.ausgestellt, bisIst: ziel.bis, was: "loeschen" });
      if (!k.ok) { geputzt.push({ ...ziel, was: "archiver", ok: false, grund: k.grund }); continue; }
      await o.attendre(800);
      const box = await modalLesen(page);
      const b = await modalBestaetigen(page, box.hatEingabe ? MOTIV : null);
      if (!b.ok) { geputzt.push({ ...ziel, was: "archiver", ok: false, grund: b.grund }); continue; }
      const weg = await bisFakt(() => dokumenteLesen(page),
        (l) => !(l.karten || []).some((x) => gleicheMarkeK(x, ziel)));
      geputzt.push({ ...ziel, was: "archiver", ok: weg.ok, sekunden: weg.sekunden });
    } catch (e) { geputzt.push({ ...ziel, was: "archiver", ok: false, grund: String((e && e.message) || e).slice(0, 160) }); }
  }
  for (const ziel of plan.zurueck) {
    try {
      const z = await dokAktion(page, { typName: ziel.typName, ausIst: ziel.ausgestellt, bisIst: ziel.bis, was: "geprueft" });
      if (!z.ok) { geputzt.push({ ...ziel, was: "rendre", ok: false, grund: z.grund }); continue; }
      const wieder = await bisFakt(() => dokumenteLesen(page),
        (l) => (l.karten || []).some((x) => gleicheMarkeK(x, ziel) && istGeprueft(x.pruefung)));
      geputzt.push({ ...ziel, was: "rendre", ok: wieder.ok, sekunden: wieder.sekunden });
    } catch (e) { geputzt.push({ ...ziel, was: "rendre", ok: false, grund: String((e && e.message) || e).slice(0, 160) }); }
  }
  // Une pièce Pflicht laissée « ungültig » par une étape « vw-pflicht » se rend
  // ici : elle n'est pas au carnet (la contre-épreuve la rend elle-même dans sa
  // passe « vw »), et elle n'est JAMAIS archivée non plus.
  const pflichtJetzt = (await dokumenteLesen(page)).karten.find((k) => gleichK(k.typName, PFLICHT_TYP)) || null;
  if (pflichtJetzt && /ung[üu]ltig/i.test(pflichtJetzt.pruefung || "")) {
    const z = await dokAktion(page, { typName: PFLICHT_TYP, ausIst: pflichtJetzt.ausgestellt, bisIst: pflichtJetzt.bis, was: "geprueft" });
    geputzt.push({ ...marke(pflichtJetzt), was: "rendre", ok: z.ok, grund: z.grund || "" });
  }
  o.mesure("vw_aufgeraeumt", geputzt);
  o.ok(geputzt.every((g) => g.ok),
    `MÉNAGE · seules les pièces POSÉES par la recette partent à la corbeille (elles restent lisibles sous « Archivierte Dokumente ») et les pièces MARQUÉES sont rendues à « ✓ geprüft »`
    + ` — ${JSON.stringify(geputzt)}`);
  // LA PREUVE QUE LE MÉNAGE N'A PRIS QUE CE QUI ÉTAIT À LUI : tout ce qui était
  // au dossier AVANT et qui n'est pas dans `loeschen` doit y être ENCORE. C'est
  // exactement la mesure qui manquait le 11.09, quand les deux exemplaires
  // dérivés de M02 sont partis sans qu'une seule assertion s'en aperçoive.
  const kartenNachher = (await dokumenteLesen(page)).karten;
  const sollteBleiben = kartenJetzt.filter((k) => !plan.loeschen.some((l) => gleicheMarkeK(k, l)));
  const verschwunden = sollteBleiben.filter((k) => !kartenNachher.some((x) => gleicheMarkeK(x, k)));
  o.mesure("vw_nach_aufraeumen", { vorher: kartenJetzt.length, nachher: kartenNachher.length,
    sollte_bleiben: sollteBleiben.length, verschwunden: verschwunden.map((k) => markeText(marke(k))) });
  o.ok(verschwunden.length === 0,
    `MÉNAGE · aucune pièce que la recette n'a pas créée n'a quitté le dossier`
    + ` (${SPUR.erzeugt.length} posée(s), ${plan.loeschen.length} archivée(s), ${plan.zurueck.length} rendue(s),`
    + ` ${sollteBleiben.length} laissée(s))`
    + `${verschwunden.length ? ` — DISPARUES : ${JSON.stringify(verschwunden.map((k) => markeText(marke(k))))}` : ""}`);
}

// ============================================================
//  ÉTAPE « el » — LA CELLULE DU WOCHENPLAN.
// ============================================================
async function planSpielen(page, o, schritt, mann) {
  const ohnePflicht = schritt !== "el-pflicht";
  const start = await anfangEinsatzleitung(page, o);
  o.mesure("el_anfang", start);
  o.ok(start.ok, `la session de l'Einsatzleitung est vivante${start.ok ? "" : " — " + start.grund}`);
  if (!start.ok) return;

  const nav = await zumWochenplan(page, o);
  o.mesure("el_navi", nav);
  o.ok(nav.ok, `le Wochenplan est atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
  if (!nav.ok) return;
  const woche = await wocheSichern(page, o, PLAN_TAG);
  o.mesure("el_woche", woche);
  o.ok(woche.ok, `la semaine du ${PLAN_TAG} est affichée (${woche.wie})`);
  if (!woche.ok) return;
  const d = tagIndex(PLAN_TAG);

  // ---------- LE KASTEN D'ESSAI : cherché avant d'être créé ----------
  const karten = await kartenLesen(page, d);
  o.mesure("el_karten_vorher", karten);
  const passt = (c) => norm(c.titel) === norm(KASTEN_TITEL);
  const karte = (karten.karten || []).find(passt) || null;
  if (!karte) {
    await kastenSchliessen(page);
    await o.attendre(500);
    const angelegt = await kastenAnlegen(page, d);
    o.mesure("el_kasten_angelegt", angelegt);
    if (!angelegt.ok) { o.ok(false, `P4 · aucun Kasten ne peut être créé au ${PLAN_TAG} : ${angelegt.grund}`); return; }
    await o.attendre(SCHREIBEN_MS);
    const ab0 = await tagAbschnitt(page, d);
    if (!ab0.ok) { o.ok(false, `P4 · la section du jour manque au Kasten neuf : ${ab0.grund}`); return; }
    await feldSetzen(page, "input.k2-name", KASTEN_TITEL, { wurzel: "#k2-detail" });
    await tagZeitSetzen(page, ab0.index, KASTEN_ZEIT);
    await o.attendre(SCHREIBEN_MS);
  } else {
    if (!await karteOeffnen(page, d, karte.i)) { o.ok(false, "P4 · le Kasten d'essai ne s'ouvre pas"); return; }
    await o.attendre(1200);
  }
  const ab = await tagAbschnitt(page, d);
  o.mesure("el_abschnitt", ab);
  if (!ab.ok) { o.ok(false, `P4 · la section du ${PLAN_TAG} manque au Kasten : ${ab.grund}`); return; }

  /** Pose une ligne (fonction PUIS nom, comme la porte les juge) et rend ce
   *  que l'écran a répondu : la ligne relue, et les toasts de CE geste. */
  const zelleVersuchen = async (code) => {
    await toastsHolen(page);                       // la boîte part vide : les toasts lus seront ceux du geste
    const neu = await zeileAnlegen(page, ab.index);
    if (!neu.ok) return { ok: false, grund: neu.grund, toasts: [] };
    await o.attendre(900);
    const fn = await zeileSetzen(page, ab.index, "funktion", label(code));
    if (fn.ok !== true) return { ok: false, grund: fn.grund, toasts: [] };
    await o.attendre(300);
    const nm = await zeileSetzen(page, ab.index, "gemeldet", mann.name);
    await zeileVerlassen(page, ab.index);
    await o.attendre(SCHREIBEN_MS);
    const toasts = await toastsHolen(page);
    const kasten = await kastenLesen(page, ab.index);
    const zeilen = kasten.zeilen || [];
    return { ok: true, fn, nm, toasts, kasten, letzte: zeilen[zeilen.length - 1] || null, zeilen };
  };

  // ---------- P4a · LA FONCTION OUVERTE EST ACCEPTÉE ----------
  const schon = await kastenLesen(page, ab.index);
  let hatOffen = (schon.zeilen || []).some((z) => norm(z.gemeldet) === norm(mann.name) && norm(z.funktion) === norm(label(mann.offen)));
  // ÉTAPE « el-pflicht » : la preuve est que la cellule REFUSE. Une ligne
  // laissée par une passe « el » précédente la rendrait muette — on la retire
  // d'abord, sinon la recette se déclarerait d'accord avec elle-même.
  if (hatOffen && !ohnePflicht) {
    const idx = (schon.zeilen || []).findIndex((z) => norm(z.gemeldet) === norm(mann.name));
    const weg0 = await zeileLoeschen(page, ab.index, idx);
    o.mesure("p5b_alte_zeile_entfernt", { idx, ...weg0 });
    await o.attendre(SCHREIBEN_MS);
    hatOffen = false;
  }
  let offenVersuch = null;
  if (hatOffen) {
    o.mesure("p4_offen", { schon_da: true, zeilen: schon.zeilen });
    o.ok(ohnePflicht, `P4 · la ligne « ${mann.name} · ${label(mann.offen)} » est déjà au Kasten d'essai (recette rejouée, rien n'est reposé)`);
  } else {
    offenVersuch = await zelleVersuchen(mann.offen);
    o.mesure("p4_offen", offenVersuch);
    const fehler = (offenVersuch.toasts || []).filter((t) => t.typ === "err");
    if (ohnePflicht) {
      o.ok(offenVersuch.ok && offenVersuch.letzte && norm(offenVersuch.letzte.gemeldet) === norm(mann.name),
        `P4 · la cellule « ${label(mann.offen)} » ACCEPTE ${mann.name} — la ligne le porte`
        + ` (lu « ${((offenVersuch.letzte || {}).gemeldet) || "(vide)"} »${fehler.length ? `, refus : ${fehler.map((t) => t.text).join(" · ").slice(0, 200)}` : ""})`);
      o.ok(fehler.length === 0, `P4 · et aucun toast d'erreur n'accompagne cette pose`);
    } else {
      // Étape « el-pflicht » : la pièce Pflicht est « ungültig », la cellule
      // ouverte doit elle aussi refuser, SANS nommer de fonction.
      const txt = fehler.map((t) => t.text).join(" · ");
      o.mesure("p5b_toast_offen", txt);
      o.ok(fehler.length > 0 && (!offenVersuch.letzte || !norm(offenVersuch.letzte.gemeldet)),
        `P5b · sous Pflicht fermé, la cellule « ${label(mann.offen)} » REFUSE aussi — lu « ${txt.slice(0, 220) || "(aucun toast)"} »`);
      o.ok(enthaelt(txt, PFLICHT_TYP) && !enthaelt(txt, "nicht planbar als"),
        `P5b · et le refus ne contient NULLE PART « nicht planbar als » — lu « ${txt.slice(0, 220)} »`);
      await zeileLoeschen(page, ab.index);
      await o.attendre(SCHREIBEN_MS);
    }
  }

  // ---------- P4b · LA FONCTION FERMÉE EST REFUSÉE ----------
  const zuVersuch = await zelleVersuchen(mann.gesperrt);
  o.mesure("p4_gesperrt", zuVersuch);
  const refus = (zuVersuch.toasts || []).filter((t) => t.typ === "err");
  const refusText = refus.map((t) => t.text).join(" · ");
  o.mesure("p4_refus_text", refusText);
  o.ok(zuVersuch.ok && (!zuVersuch.letzte || !norm(zuVersuch.letzte.gemeldet)),
    `P4 · la cellule « ${label(mann.gesperrt)} » REFUSE ${mann.name} — la cellule reste vide`
    + ` (lu « ${((zuVersuch.letzte || {}).gemeldet) || "(vide)"} »)`);
  o.ok(refus.length > 0, `P4 · le refus se dit dans un toast « err » — ${refus.length} toast(s) lu(s)`);
  o.ok(enthaelt(refusText, "kann nicht eingeplant werden"),
    `P4 · le refus nomme l'homme et le geste : « ⛔ … kann nicht eingeplant werden — … » — lu « ${refusText.slice(0, 240)} »`);
  o.ok(norm(refusText).endsWith(`nicht planbar als ${kuerzel(mann.gesperrt)}`),
    `P4 · et il FINIT par « nicht planbar als ${kuerzel(mann.gesperrt)} » — lu « ${refusText.slice(-120)} »`);
  if (ohnePflicht) {
    o.ok(enthaelt(refusText, scheinName(mann.gesperrt)),
      `P4 · le refus nomme la pièce en cause : « ${scheinName(mann.gesperrt)} »`);
  }
  // La ligne refusée reste, vide, avec sa seule fonction : on la retire, un
  // geste que l'Einsatzleiter ferait de lui-même (`delP`, jamais le × de la carte).
  const weg = await zeileLoeschen(page, ab.index);
  o.mesure("p4_leere_zeile_entfernt", weg);
  await o.attendre(SCHREIBEN_MS);

  // ---------- LE VERDICT SE PREND APRÈS UN RECHARGEMENT ----------
  await kastenSchliessen(page);
  await o.attendre(600);
  await page.screenshot({ path: `v10-rz-vw-pruefungsschein-plan-${PLAN_TAG}.jpeg` });
  await schreibungenAbwarten(page, 90);
  await page.reload({ waitUntil: "networkidle2" });
  await o.attendre(3500);
  await toastsHorchen(page);
  const nav2 = await zumWochenplan(page, o);
  const woche2 = nav2.ok ? await wocheSichern(page, o, PLAN_TAG) : { ok: false, wie: "plan inatteignable" };
  o.mesure("el_nach_reload", { nav: nav2, woche: woche2 });
  if (!woche2.ok) { o.ok(false, `P4 · après rechargement, la semaine du ${PLAN_TAG} n'est pas relisible : ${woche2.wie}`); return; }
  const karten2 = await kartenLesen(page, d);
  o.mesure("el_karten_nachher", karten2);
  const karte2 = (karten2.karten || []).find(passt) || null;
  if (!karte2) { o.ok(false, `P4 · le Kasten « ${KASTEN_TITEL} » n'est plus au plan après rechargement`); return; }
  // LA FONCTION D'UNE LIGNE DE CARTE VIT AUSSI EN CAPITALES CSS
  // (`.wm-ci em{text-transform:uppercase}`, styles.js l.1817). Les sigles du
  // catalogue sont déjà tous en capitales, donc la comparaison exacte passait ;
  // elle passait par chance. On la met en casse neutre comme le reste : un
  // sigle qui porterait une minuscule un jour ne doit pas faire rougir une
  // ligne juste. Le NOM, lui (`.wm-ci b`), n'est pas transformé.
  const team = (karte2.team || []).map((t) => `${t.nm} · ${t.fn}`);
  o.mesure("el_team_nachher", team);
  if (ohnePflicht) {
    o.ok((karte2.team || []).some((t) => gleichK(t.nm, mann.name) && gleichK(t.fn, label(mann.offen))),
      `P4 · après rechargement, le serveur relit la ligne acceptée « ${mann.name} · ${label(mann.offen)} » — lu ${JSON.stringify(team)}`);
    o.ok(!(karte2.team || []).some((t) => gleichK(t.nm, mann.name) && gleichK(t.fn, label(mann.gesperrt))),
      `P4 · et il ne relit AUCUNE ligne « ${mann.name} · ${label(mann.gesperrt)} » — lu ${JSON.stringify(team)}`);
  } else {
    o.ok(!(karte2.team || []).some((t) => gleichK(t.nm, mann.name)),
      `P5b · après rechargement, aucune ligne au nom de ${mann.name} — lu ${JSON.stringify(team)}`);
  }

  // ---------- LE MÉNAGE DU PLAN ----------
  if (!AUFRAEUMEN) {
    o.mesure("el_aufraeumen", `non demandé — le Kasten « ${KASTEN_TITEL} » et sa ligne acceptée restent au ${PLAN_TAG}, hors fenêtre de campagne, pour être relus à l'œil`);
    return;
  }
  if (!await karteOeffnen(page, d, karte2.i)) { o.ok(false, "MÉNAGE · le Kasten d'essai ne se rouvre pas"); return; }
  await o.attendre(1200);
  const ab2 = await tagAbschnitt(page, d);
  if (!ab2.ok) { o.ok(false, `MÉNAGE · la section du jour manque : ${ab2.grund}`); return; }
  const vor = await kastenLesen(page, ab2.index);
  for (let i = (vor.zeilen || []).length - 1; i >= 0; i--) {
    await zeileLoeschen(page, ab2.index, i);
    await o.attendre(900);
  }
  await o.attendre(SCHREIBEN_MS);
  const nach = await kastenLesen(page, ab2.index);
  o.mesure("el_aufgeraeumt", { vorher: vor.zeilen, nachher: nach.zeilen });
  o.ok((nach.zeilen || []).length === 0,
    `MÉNAGE · les lignes du Kasten d'essai sont vidées (lu ${(nach.zeilen || []).length} ligne(s))`
    + ` — le Kasten LUI-MÊME reste, vide, au ${PLAN_TAG} : son « × » est la cascade delB sur la Baustelle, qu'aucune recette ne clique`);
  await kastenSchliessen(page);
}

// ============================================================
//  LA SONDE.
// ============================================================
export const probe = {
  nom: "rz-vw-pruefungsschein-funktion",
  braucht: "sitzung",
  origine: "VT2609 · preuve d'écran du « Prüfungsschein par fonction » (ordre du CEO, 11.09.2026) — registre des types, dossier du Mitarbeiter, radar, matrice, cellule du Wochenplan et contre-épreuve Pflicht",
  joue: async (page, o) => {
    const mann = mannWaehlen();
    o.mesure("rz_mann", mann);
    if (!mann) { o.ok(false, "aucun Mitarbeiter du monde ne porte deux fonctions : la preuve n'a pas d'objet"); return; }
    o.mesure("rz_soll", {
      homme: mann.name, raison: mann.wie,
      fonction_ouverte: label(mann.offen), fonction_fermee: label(mann.gesperrt),
      schein_ouvert: scheinName(mann.offen), schein_ferme: scheinName(mann.gesperrt),
      pflicht_typ: PFLICHT_TYP, plan_tag: PLAN_TAG, aufraeumen: AUFRAEUMEN,
    });

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.mesure("rz_maison", maison);
    o.ok(maison.ok, `la session du couloir est vivante${maison.ok ? ` (${maison.wo})` : " — " + maison.grund}`);
    if (!maison.ok) return;
    await toastsHorchen(page);

    const wahl = await schrittBestimmen(page);
    o.mesure("rz_schritt", wahl);
    const schritt = wahl.schritt;
    o.ok(["vw", "vw-pflicht", "el", "el-pflicht"].includes(schritt),
      `l'étape à jouer est « ${schritt} » (${wahl.wie})`);
    if (schritt.startsWith("vw")) await verwaltungSpielen(page, o, schritt, mann);
    else await planSpielen(page, o, schritt, mann);
  },
};
