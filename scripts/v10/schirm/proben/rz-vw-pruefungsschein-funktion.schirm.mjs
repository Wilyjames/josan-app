// ============================================================
//  VT2609 · RECETTE rz-vw-pruefungsschein-funktion
//  « LE PRÜFUNGSSCHEIN BLOQUE PRO FUNKTION, ET L'ÉCRAN LE DIT » (11.09.2026).
//
//  CE QU'ELLE PROUVE, sur le staging, avec l'horloge de test posée au
//  08.10.2026 (APRÈS la fenêtre de la campagne VT2609 : aucun geste du cahier
//  des quatorze jours n'est touché, et la semaine du plan qu'elle écrit est
//  celle du 12.10.2026, hors fenêtre elle aussi) :
//
//   1. le REGISTRE DES TYPES porte treize « Prüfungsschein <code> <sigle>
//      <nom> », chacun sous-titré « ⚙ Voraussetzung für <code sigle> » ;
//      cocher une seconde fonction l'ajoute au sous-titre ; cocher « Pflicht »
//      fait DISPARAÎTRE le sous-titre (un Pflicht ferme tout et ne nomme rien).
//   2. le DOSSIER d'un homme rend une carte par fonction : « einsatzbereit »
//      pour celle dont le Schein est valable, « gesperrt » + motif pour celle
//      dont le Schein a expiré, et chaque document porte « ⚠ Voraussetzung · <sigle> ».
//   3. le RADAR « Wer ist nicht planbar » et la MATRICE nomment ce qu'ils
//      ferment (« gesperrt für … »), jamais « gesperrt » tout court.
//   4. au WOCHENPLAN, le même homme entre dans une cellule « 100 SI » et se
//      fait refuser dans une cellule « 375 HIB », le refus finissant par
//      « nicht planbar als HIB ».
//   5. CONTRE-ÉPREUVE PFLICHT : quand un document exigé de tout le monde
//      (Bahnarzt-Untersuchung) cesse de compter, la fonction dont le Schein
//      est pourtant valable se ferme AUSSI, et le motif ne nomme AUCUNE
//      fonction.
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
//  · src/modules/verwaltung/repository.js l.330 — le nom d'un Schein de
//    fonction : `Prüfungsschein <code> <sigle> <nom>` ; l.337 les treize types
//    standard, chacun `voraussetzungFuerFunktionen: [code]`, aucun Pflicht.
//  · src/lib/funktionen.js — FUNKTIONS_KATALOG, treize lignes, de « 100 SI »
//    à « 425 WS HFE ». La copie qui vit plus bas est gardée par le banc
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
//   ③ profil verwaltung, « vw-pflicht »      — (facultatif) laisse la Bahnarzt
//      marquée « ungültig » en place, pour que le plan la lise.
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
//  Écritures de l'étape « vw » : deux documents posés au dossier de l'homme
//  choisi (un Prüfungsschein de sa fonction ouverte, valable ; un Prüfungsschein
//  de sa fonction fermée, périmé le 30.09.2026), tous deux contrôlés ; le type
//  de la fonction fermée coché puis décoché, mis en Pflicht puis rendu ;
//  l'exemplaire Pflicht de l'homme marqué « ungültig » puis rendu « geprüft ».
//  Écriture de l'étape « el » : un Kasten d'essai au 12.10.2026, titre
//  « VT10-PSF Prüfschein-Probe », 07:00-15:00, une ligne acceptée.
//
//  MÉNAGE, sous `JOSAN_V10_AUFRAEUMEN=1` seulement : côté Verwaltung les deux
//  documents d'essai partent à la corbeille des documents (🗑 + « OK, löschen » :
//  ils y restent lisibles, `Archivierte Dokumente`) et le type de la fonction
//  fermée est rendu à son état d'origine ; côté plan, les lignes du Kasten
//  d'essai sont vidées. Le Kasten LUI-MÊME reste, vide, dans la semaine du
//  12.10.2026 : son « × » n'est pas un effacement de Schicht mais la CASCADE
//  `delB` qui supprimerait la Baustelle dans toute l'application
//  (_rz-el-gemeinsam.mjs, l.49-56), et aucune recette ne clique ce bouton.
//
//  ------------------------------------------------------------
//  TROIS ÉCARTS ASSUMÉS PAR RAPPORT À L'ÉNONCÉ, ET LEUR RAISON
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
//  (c) « gesperrt für HIB » N'EST EXACT QUE SOUS LE RÉGIME PAR DÉFAUT. Le
//      monde VT2609 règle `dokumentRegel: "auch_fehlend"` (datensatz.json,
//      `regeln`) : un Schein de fonction ABSENT ferme aussi. Les treize types
//      arrivant vides, les autres fonctions de l'homme sont fermées « (fehlt) »
//      et la pastille dit « gesperrt für HIB, SA W, BE, HBÜP ». La recette LIT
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
  { code: "200", kuerzel: "ARB", name: "Arbeiter" },
  { code: "225", kuerzel: "ARB W", name: "Arbeiter Weiche" },
  { code: "250", kuerzel: "BE", name: "Bahnerder" },
  { code: "275", kuerzel: "MO LF", name: "Monteur / Lokführer" },
  { code: "300", kuerzel: "SAS", name: "Sakra Selbstsicherung" },
  { code: "325", kuerzel: "BÜP", name: "Bahnübergangsposten" },
  { code: "350", kuerzel: "HBÜP", name: "Hilfs-Bahnübergangsposten" },
  { code: "375", kuerzel: "HIB", name: "Hilfsbediener" },
  { code: "400", kuerzel: "ATWS B", name: "ATWS-Bediener" },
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
/** Le code d'une écriture du registre du monde (« 100 SI » → « 100 »). */
const fnCode = (s) => {
  const m = /^(\d{3})\b/.exec(String(s || "").trim());
  return m && KATALOG.some((f) => f.code === m[1]) ? m[1] : null;
};

// ------------------------------------------------------------
//  LES CONSTANTES DE LA PREUVE.
// ------------------------------------------------------------
/** Le type exigé de TOUT LE MONDE qui sert de contre-épreuve (repository.js
 *  DOKUMENT_TYPEN_BASIS : Pflicht, catégorie médicale). */
export const PFLICHT_TYP = "Bahnarzt-Untersuchung";
/** Le Schein valable : émis pendant la campagne, valable bien au-delà. */
export const SCHEIN_OK = { ausgestellt: "2026-09-01", ablauf: "2027-12-31" };
/** Le Schein périmé : il meurt le 30.09.2026, donc avant l'horloge de test. */
export const SCHEIN_TOT = { ausgestellt: "2025-09-30", ablauf: "2026-09-30" };
/** La semaine d'essai du plan : lundi 12.10.2026, hors fenêtre de campagne. */
export const PLAN_TAG = "2026-10-12";
export const KASTEN_TITEL = "VT10-PSF Prüfschein-Probe";
export const KASTEN_ZEIT = "07:00-15:00";
/** Le motif obligatoire des deux gestes qui en réclament un. */
const MOTIV = "VT10-PSF Gegenprobe Pruefungsschein pro Funktion — wird sofort zurueckgenommen";

const AUFRAEUMEN = String(process.env.JOSAN_V10_AUFRAEUMEN || "").trim() === "1";
const SCHRITT_ENV = String(process.env.JOSAN_V10_SCHRITT || "").trim().toLowerCase();

/** Le temps qu'on laisse à une écriture pour aller au serveur et revenir.
 *  Même raison que `SCHREIBEN_MS` de rz-el-schicht : `schreibFile` repose
 *  400 ms, le réseau fait le reste. */
const SCHREIBEN_MS = 2100;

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
  const zwei = frei.find((m) => m.codes.length >= 2);
  if (zwei) {
    return { ...zwei, offen: zwei.codes[0], gesperrt: zwei.codes[1],
      wie: `aucun homme du monde ne porte à la fois 100 SI et 375 HIB : la seconde fonction de son registre (${label(zwei.codes[1])}) remplace le HIB dans toute la recette` };
  }
  return null;
}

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

/** Choisit le Mitarbeiter dans le sélecteur de l'Unterlagenkasten. */
const maWaehlen = (page, name) => page.evaluate((name) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  if (!sek) return { ok: false, grund: "la section « UNTERLAGENKASTEN — JE MITARBEITER » manque à l'écran" };
  const sel = sek.querySelector("select.inp");
  if (!sel) return { ok: false, grund: "le sélecteur de Mitarbeiter manque à la section" };
  const opt = [...sel.options].find((o) => n(o.text) === n(name))
    || [...sel.options].find((o) => n(o.text).includes(n(name)));
  if (!opt) return { ok: false, grund: `« ${name} » n'est pas dans la liste des Mitarbeiter`,
    angeboten: [...sel.options].map((o) => n(o.text)).slice(0, 20) };
  sel.scrollIntoView({ block: "center" });
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, gewaehlt: n(opt.text) };
}, name);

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
 *  fuseau de Berlin pour la reconnaître. */
const dokumenteLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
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
      karten.push({
        titel,
        typName: titel.replace(/^(🔒|📄)\s*/, ""),
        chips,
        voraussetzung: chips.find((c) => c.startsWith("⚠ Voraussetzung")) || "",
        pruefung: chips.find((c) => /geprüft|kontrolliert|unklar|ungültig/i.test(c)) || "",
        status: chips.find((c) => /^(gültig|abgelaufen|läuft ab|unbefristet)/i.test(c)) || "",
        zeilen,
        text: n(k.innerText).slice(0, 400),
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

/** Remplit le formulaire de document ouvert : le type (par son libellé exact
 *  dans le `select`), la date d'émission et l'échéance (deux `input[type=date]`
 *  nichés dans leur `<label class="lbl">` par `DatumFeld`). */
const dokFormularFuellen = (page, { typName, ausgestellt, ablauf }) => page.evaluate(({ typName, ausgestellt, ablauf }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  const form = sek ? sek.querySelector(".kf-item.blau") : null;
  if (!form) return { ok: false, grund: "aucun formulaire de document n'est ouvert" };
  const setzeInput = (el, wert) => {
    el.scrollIntoView({ block: "center" });
    el.focus();
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const sel = form.querySelector("select.inp");
  if (!sel) return { ok: false, grund: "le sélecteur « Dokumenttyp » manque au formulaire" };
  // Le libellé de l'option porte « 🔒 » en queue pour un type médical.
  const opt = [...sel.options].find((o) => n(o.text).replace(/\s*🔒$/, "") === n(typName));
  if (!opt) return { ok: false, grund: `le type « ${typName} » n'est pas au catalogue`,
    angeboten: [...sel.options].map((o) => n(o.text)).slice(0, 30) };
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(sel, opt.value);
  sel.dispatchEvent(new Event("change", { bubbles: true }));
  const daten = [...form.querySelectorAll("label.lbl")]
    .map((l) => ({ lbl: n(l.innerText), el: l.querySelector('input[type="date"]') }))
    .filter((x) => x.el);
  const aus = daten.find((x) => /Ausgestellt/i.test(x.lbl));
  const ab = daten.find((x) => /Ablaufdatum/i.test(x.lbl));
  if (!aus) return { ok: false, grund: "le champ « Ausgestellt am » manque au formulaire" };
  if (!ab) return { ok: false, grund: "le champ « Ablaufdatum (leer = unbefristet) » manque au formulaire" };
  setzeInput(aus.el, ausgestellt);
  setzeInput(ab.el, ablauf);
  return { ok: true, typ: n(opt.text), felder: daten.map((x) => x.lbl) };
}, { typName, ausgestellt, ablauf });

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
const dokAktion = (page, { typName, bisEnthaelt = null, was }) => page.evaluate(({ typName, bisEnthaelt, was }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => /UNTERLAGENKASTEN/i.test(n((x.querySelector(".sec-t") || {}).innerText)));
  if (!sek) return { ok: false, grund: "la section de l'Unterlagenkasten manque à l'écran" };
  const karten = [...sek.querySelectorAll(".kf-liste > .kf-item")]
    .filter((k) => !k.hasAttribute("data-archiv"))
    .filter((k) => n((k.querySelector(".kf-item-t") || {}).innerText).replace(/^(🔒|📄)\s*/, "") === n(typName))
    .filter((k) => !bisEnthaelt || n(k.innerText).includes(bisEnthaelt));
  if (!karten.length) return { ok: false, grund: `aucune carte « ${typName} »${bisEnthaelt ? ` échéant ${bisEnthaelt}` : ""} au dossier` };
  if (karten.length > 1) return { ok: false, grund: `${karten.length} cartes « ${typName} » répondent — la visée serait un hasard`,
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
  return { ok: true, text: n(el.innerText) };
}, { typName, bisEnthaelt, was });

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
      dokumente: btns.some((b) => b.getAttribute("data-view") === "dokumente" || /Dokumente & Scheine/.test(b.innerText || "")),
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
  const nav = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Scheine", { vue: "dokumente" });
  o.mesure("vw_navi", nav);
  o.ok(nav.ok, `l'écran « Dokumente & Scheine » est atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
  if (!nav.ok) return;
  // Le semis des treize types est posé par `standardTypenSicherstellen`, au
  // MONTAGE de cet écran (VerwaltungBereich.jsx l.99-104) : il faut donc
  // laisser le temps à cette écriture d'aller et revenir avant de compter.
  await o.attendre(2500);
  await schreibungenAbwarten(page, 60);
  await o.attendre(1200);

  const regel = await regelLesen(page);
  o.mesure("vw_dokumentregel", regel);
  o.ok(!!regel.regel, `le régime de blocage se lit à l'écran (${regel.regel || "illisible"})`);
  const streng = regel.regel === "auch_fehlend";

  // 11.09.2026, 17 h 20 (premier lauf sur le build cwRzQsHN) : le semis v3 tourne AU
  // MONTAGE de cet écran et son écriture met quelques secondes ; lire le registre
  // aussitôt rendait « manquent : les treize » alors que la base les portait cinq
  // secondes plus tard. On attend le FAIT jusqu'à 90 s (les treize noms, ou au moins
  // un registre stable qui les refuse), et on mesure le temps qu'il a mis.
  let typen = await typenLesen(page);
  const t0Typen = Date.now();
  for (let i = 0; i < 180; i++) {
    const noms = new Set((typen.zeilen || []).map((z) => norm(z.name)));
    if (KATALOG.every((f) => noms.has(norm(scheinName(f.code))))) break;
    await new Promise((r) => setTimeout(r, 500));
    typen = await typenLesen(page);
  }
  o.mesure("vw_typen_wartezeit_s", Math.round((Date.now() - t0Typen) / 100) / 10);
  o.mesure("vw_typen", { anzahl: typen.anzahl, zeilen: (typen.zeilen || []).map((z) => ({ name: z.name, voraussetzung: z.voraussetzung, pflicht: z.pflicht })) });

  // ---------- PREUVE 1 · LE REGISTRE DES TYPES ----------
  const scheine = KATALOG.map((f) => {
    const soll = scheinName(f.code);
    const z = (typen.zeilen || []).find((x) => norm(x.name) === norm(soll)) || null;
    return { code: f.code, soll, da: !!z, voraussetzung: z ? z.voraussetzung : null, pflicht: z ? z.pflicht : null };
  });
  o.mesure("p1_dreizehn_scheine", scheine);
  const fehlende = scheine.filter((s) => !s.da);
  o.ok(fehlende.length === 0,
    `P1 · les treize « Prüfungsschein <code> <sigle> <nom> » sont au registre`
    + `${fehlende.length ? ` — manquent : ${fehlende.map((s) => s.soll).join(", ")}` : ""}`);
  const schlechtBetitelt = scheine.filter((s) => s.da && !s.pflicht
    && norm(s.voraussetzung) !== norm(`⚙ Voraussetzung für ${label(s.code)}`));
  o.ok(fehlende.length === 0 && schlechtBetitelt.length === 0,
    `P1 · chacun est sous-titré « ⚙ Voraussetzung für <code sigle> »`
    + `${schlechtBetitelt.length ? ` — écarts : ${JSON.stringify(schlechtBetitelt.slice(0, 4))}` : ""}`);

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
  try {
    // ① ✎ ouvre le formulaire : seule la case de SA fonction est cochée.
    const auf = await typKnopf(page, zielTyp.id, "bearbeiten");
    o.mesure("p1_bearbeiten", auf);
    o.ok(auf.ok, `P1 · le ✎ de la ligne « ${zielTyp.name} » ouvre son formulaire${auf.ok ? "" : " — " + auf.grund}`);
    if (!auf.ok) return;
    await o.attendre(900);
    const form0 = await typFormularLesen(page);
    o.mesure("p1_formular_vorher", form0);
    o.ok(form0.offen && form0.pflicht === false && form0.angekreuzt.length === 1 && form0.angekreuzt[0] === mann.gesperrt,
      `P1 · seule la case « dokumenttyp-funktion-${mann.gesperrt} » est cochée (lu : ${JSON.stringify(form0.angekreuzt || [])}, Pflicht=${form0.pflicht})`);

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
    // ⑤ L'ÉTAT D'ORIGINE : la seule fonction du Schein, sans Pflicht.
    const heil = await (async () => {
      try {
        let z = await zeileVon(zielTyp.id);
        if (z && z.pflicht) { await typKnopf(page, zielTyp.id, "pflicht"); await o.attendre(SCHREIBEN_MS); z = await zeileVon(zielTyp.id); }
        if (z && norm(z.voraussetzung) === norm(`⚙ Voraussetzung für ${label(mann.gesperrt)}`)) return { ok: true, wie: "déjà à son état d'origine" };
        const auf2 = await typKnopf(page, zielTyp.id, "bearbeiten");
        if (!auf2.ok) return { ok: false, grund: auf2.grund };
        await o.attendre(900);
        await typFunktionSetzen(page, mann.offen, false);
        await typFunktionSetzen(page, mann.gesperrt, true);
        await o.attendre(400);
        const s = await typFormularKnopf(page, "Speichern");
        if (!s.ok) return { ok: false, grund: s.grund };
        const zurueck = await bisFakt(() => zeileVon(zielTyp.id),
          (x) => !!x && x.pflicht === false && norm(x.voraussetzung) === norm(`⚙ Voraussetzung für ${label(mann.gesperrt)}`));
        return { ok: zurueck.ok, lu: zurueck.lu, sekunden: zurueck.sekunden };
      } catch (e) { return { ok: false, grund: String((e && e.message) || e).slice(0, 200) }; }
    })();
    o.mesure("p1_zustand_wiederhergestellt", heil);
    o.ok(heil.ok, `P1 · le type « ${scheinName(mann.gesperrt)} » est rendu à son état d'origine (${label(mann.gesperrt)} seul, Pflicht relâché)`
      + `${heil.ok ? "" : " — " + (heil.grund || JSON.stringify(heil.lu || {}))}`);
  }

  // ---------- LE SEMIS ET LE DOSSIER ----------
  const gewaehlt = await maWaehlen(page, mann.name);
  o.mesure("vw_ma_gewaehlt", gewaehlt);
  o.ok(gewaehlt.ok, `le dossier de « ${mann.name} » s'ouvre${gewaehlt.ok ? "" : " — " + gewaehlt.grund}`);
  if (!gewaehlt.ok) return;
  await o.attendre(1500);

  /** Pose une pièce au dossier si elle n'y est pas déjà, et la fait contrôler.
   *  Idempotente : une recette rejouée ne double jamais un document. */
  const dokumentSichern = async (cle, typName, { ausgestellt, ablauf }) => {
    const passt = (k) => norm(k.typName) === norm(typName);
    const da0 = (await dokumenteLesen(page)).karten.filter(passt);
    if (!da0.length) {
      const auf = await dokNeuKnopf(page);
      if (!auf.ok) return { ok: false, grund: auf.grund };
      await o.attendre(700);
      const gefuellt = await dokFormularFuellen(page, { typName, ausgestellt, ablauf });
      if (!gefuellt.ok) return { ok: false, grund: gefuellt.grund, lu: gefuellt.angeboten };
      await o.attendre(400);
      const s = await dokFormularKnopf(page, "Speichern");
      if (!s.ok) return { ok: false, grund: s.grund };
      const kam = await bisFakt(() => dokumenteLesen(page), (l) => (l.karten || []).some(passt));
      if (!kam.ok) return { ok: false, grund: `la carte « ${typName} » n'arrive pas au dossier`, lu: kam.lu, sekunden: kam.sekunden };
    }
    // LE CONTRÔLE. Un document non contrôlé bloque autant qu'un périmé
    // (`dokumentPruefung` → « ungeprueft ») : sans lui, la fonction OUVERTE ne
    // le serait pas, et la preuve dirait l'inverse de ce qu'elle veut montrer.
    const jetzt = (await dokumenteLesen(page)).karten.find(passt) || {};
    if (!/gepr[üu]ft/i.test(jetzt.pruefung || "")) {
      const g = await dokAktion(page, { typName, was: "geprueft" });
      if (!g.ok) return { ok: false, grund: g.grund };
      const kontrolliert = await bisFakt(() => dokumenteLesen(page),
        (l) => (l.karten || []).some((k) => passt(k) && /^✓\s*gepr[üu]ft/i.test(k.pruefung || "")));
      if (!kontrolliert.ok) return { ok: false, grund: `la carte « ${typName} » ne se relit pas « ✓ geprüft »`, lu: kontrolliert.lu };
    }
    const fertig = (await dokumenteLesen(page)).karten.find(passt) || null;
    o.mesure(`semis_${cle}`, fertig);
    return { ok: true, karte: fertig };
  };

  const semisOk = await dokumentSichern("schein_offen", scheinName(mann.offen), SCHEIN_OK);
  o.ok(semisOk.ok, `SEMIS · « ${scheinName(mann.offen)} » valable jusqu'au ${SCHEIN_OK.ablauf}, contrôlé, au dossier de ${mann.name}`
    + `${semisOk.ok ? "" : " — " + semisOk.grund}`);
  const semisTot = await dokumentSichern("schein_gesperrt", scheinName(mann.gesperrt), SCHEIN_TOT);
  o.ok(semisTot.ok, `SEMIS · « ${scheinName(mann.gesperrt)} » périmé le ${SCHEIN_TOT.ablauf}, contrôlé, au dossier de ${mann.name}`
    + `${semisTot.ok ? "" : " — " + semisTot.grund}`);
  if (!semisOk.ok || !semisTot.ok) return;

  // ---------- PREUVE 2 · L'ÉTAT PAR FONCTION ----------
  const lageGut = await bisFakt(() => lageLesen(page),
    (l) => l.da && (l.karten || []).some((k) => norm(k.funktion) === norm(label(mann.offen)))
      && (l.karten || []).some((k) => norm(k.funktion) === norm(label(mann.gesperrt))), 30);
  const lage = lageGut.lu || { da: false, karten: [] };
  o.mesure("p2_funktions_lage", lage);
  o.ok(lage.da, `P2 · le dossier rend le bloc [data-testid="funktions-lage"]`);

  const karteOffen = (lage.karten || []).find((k) => norm(k.funktion) === norm(label(mann.offen))) || null;
  const karteZu = (lage.karten || []).find((k) => norm(k.funktion) === norm(label(mann.gesperrt))) || null;
  o.mesure("p2_karte_offen", karteOffen);
  o.mesure("p2_karte_gesperrt", karteZu);

  o.ok(!!karteOffen && norm(karteOffen.pastille) === "einsatzbereit" && /(^|\s)gruen(\s|$)/.test(karteOffen.klasse || ""),
    `P2 · « 🧩 ${label(mann.offen)} » porte la pastille verte « einsatzbereit »`
    + ` — lu « ${(karteOffen || {}).pastille || "(aucune carte)"} »`);
  o.ok(!!karteZu && norm(karteZu.pastille) === "gesperrt" && /(^|\s)rot(\s|$)/.test(karteZu.klasse || ""),
    `P2 · « 🧩 ${label(mann.gesperrt)} » porte la pastille rouge « gesperrt »`
    + ` — lu « ${(karteZu || {}).pastille || "(aucune carte)"} »`);

  const sollMotiv = `${scheinName(mann.gesperrt)} (abgelaufen ${SCHEIN_TOT.ablauf.split("-").reverse().join(".")}) — nicht planbar als ${kuerzel(mann.gesperrt)}`;
  o.mesure("p2_motiv_soll", sollMotiv);
  o.ok(!!karteZu && norm(karteZu.motiv) === norm(sollMotiv),
    `P2 · le motif de la carte fermée est mot pour mot celui de la règle`
    + ` — attendu « ${sollMotiv} », lu « ${(karteZu || {}).motiv || "(aucun)"} »`);

  const dokJetzt = await dokumenteLesen(page);
  o.mesure("p2_dokumente", dokJetzt.karten.map((k) => ({ typName: k.typName, voraussetzung: k.voraussetzung, status: k.status, pruefung: k.pruefung })));
  for (const code of [mann.offen, mann.gesperrt]) {
    const k = dokJetzt.karten.find((x) => norm(x.typName) === norm(scheinName(code))) || null;
    o.ok(!!k && norm(k.voraussetzung) === norm(`⚠ Voraussetzung · ${kuerzel(code)}`),
      `P2 · la pièce « ${scheinName(code)} » porte « ⚠ Voraussetzung · ${kuerzel(code)} »`
      + ` — lu « ${(k || {}).voraussetzung || "(aucune pastille)"} »`);
  }

  // ---------- PREUVE 3 · LE RADAR ET LA MATRICE ----------
  const radar = await radarLesen(page);
  o.mesure("p3_radar", radar);
  const eintrag = (radar.eintraege || []).find((e) => enthaelt(e.name, mann.name)) || null;
  o.ok(!!eintrag, `P3 · « ${mann.name} » est au radar « Wer ist nicht planbar » (il l'est pour au moins une fonction)`);
  const pastilleGut = (p) => norm(p) !== "gesperrt" && norm(p).startsWith("gesperrt für") && enthaelt(p, kuerzel(mann.gesperrt));
  if (eintrag) {
    o.ok(streng ? pastilleGut(eintrag.pastille) : norm(eintrag.pastille) === norm(`gesperrt für ${kuerzel(mann.gesperrt)}`),
      `P3 · la pastille du radar NOMME ce qu'elle ferme — lu « ${eintrag.pastille } »`
      + ` (régime « ${regel.regel} » : ${streng ? "les Scheine absents des autres fonctions s'y ajoutent, on exige « gesperrt für … » contenant le sigle" : "on exige l'égalité stricte"})`);
    o.ok(enthaelt(eintrag.motiv, scheinName(mann.gesperrt)) && enthaelt(eintrag.motiv, `nicht planbar als ${kuerzel(mann.gesperrt)}`),
      `P3 · le motif du radar est la phrase de la règle — lu « ${String(eintrag.motiv).slice(0, 220)} »`);
  }
  const matrix = await matrixLesen(page, mann.name);
  o.mesure("p3_matrix", matrix);
  o.ok(!!matrix.gefunden && (streng ? pastilleGut(matrix.pastille) : norm(matrix.pastille) === norm(`gesperrt für ${kuerzel(mann.gesperrt)}`)),
    `P3 · la matrice porte la MÊME pastille que le radar — lu « ${matrix.pastille || "(aucune)"} »`);

  // ---------- PREUVE 6 · LE TYPE QUI NE FERME PERSONNE ----------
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
  const pflichtKarte = (await dokumenteLesen(page)).karten.find((k) => norm(k.typName) === norm(PFLICHT_TYP)) || null;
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
        (l) => (l.karten || []).some((k) => norm(k.funktion) === norm(label(mann.offen)) && norm(k.pastille) === "gesperrt"));
      o.mesure("p5_lage_mit_pflicht", zu.lu);
      const karteOffen2 = ((zu.lu || {}).karten || []).find((k) => norm(k.funktion) === norm(label(mann.offen))) || null;
      o.ok(zu.ok,
        `P5 · un Pflicht qui cesse de compter ferme AUSSI « ${label(mann.offen)} », dont le Schein propre est pourtant valable`
        + ` — lu pastille « ${(karteOffen2 || {}).pastille || "(aucune)"} » en ${zu.sekunden} s`);
      o.ok(!!karteOffen2 && enthaelt(karteOffen2.motiv, PFLICHT_TYP) && !enthaelt(karteOffen2.motiv, "nicht planbar als"),
        `P5 · et son motif NE NOMME AUCUNE FONCTION (le silence d'un Pflicht veut dire « partout »)`
        + ` — lu « ${(karteOffen2 || {}).motiv || "(aucun)"} »`);
      const karteZu2 = ((zu.lu || {}).karten || []).find((k) => norm(k.funktion) === norm(label(mann.gesperrt))) || null;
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
          (l) => (l.karten || []).some((k) => norm(k.funktion) === norm(label(mann.offen)) && norm(k.pastille) === "einsatzbereit"));
        o.mesure("p5_lage_wieder", wieder.lu);
        o.ok(wieder.ok, `P5 · la pièce Pflicht est rendue à « ✓ geprüft » et « ${label(mann.offen)} » redevient « einsatzbereit » (${wieder.sekunden} s)`);
      } else if (markiert.ok) {
        o.mesure("p5_bleibt_ungueltig", true);
        o.ok(true, `P5 · étape « vw-pflicht » : la pièce Pflicht RESTE « ungültig » pour que la passe « el-pflicht » lise les deux cellules — à rendre par une passe « vw » ou par le ménage`);
      }
    }
  }

  await page.screenshot({ path: `v10-rz-vw-pruefungsschein-${mann.maId}-dossier.jpeg` });

  // ---------- LE MÉNAGE ----------
  if (!AUFRAEUMEN) {
    o.mesure("vw_aufraeumen", "non demandé (JOSAN_V10_AUFRAEUMEN absent) — les deux pièces d'essai restent au dossier pour la passe du Wochenplan");
    return;
  }
  const geputzt = [];
  for (const code of [mann.offen, mann.gesperrt]) {
    const typName = scheinName(code);
    try {
      // Un ménage rejoué ne rougit pas sur une pièce DÉJÀ partie : rien à
      // faire est un ménage fait, pas un ménage raté.
      const schonWeg = !(await dokumenteLesen(page)).karten.some((x) => norm(x.typName) === norm(typName));
      if (schonWeg) { geputzt.push({ typName, ok: true, wie: "déjà hors du dossier" }); continue; }
      const k = await dokAktion(page, { typName, was: "loeschen" });
      if (!k.ok) { geputzt.push({ typName, ok: false, grund: k.grund }); continue; }
      await o.attendre(800);
      const box = await modalLesen(page);
      const b = await modalBestaetigen(page, box.hatEingabe ? MOTIV : null);
      if (!b.ok) { geputzt.push({ typName, ok: false, grund: b.grund }); continue; }
      const weg = await bisFakt(() => dokumenteLesen(page),
        (l) => !(l.karten || []).some((x) => norm(x.typName) === norm(typName)));
      geputzt.push({ typName, ok: weg.ok, sekunden: weg.sekunden });
    } catch (e) { geputzt.push({ typName, ok: false, grund: String((e && e.message) || e).slice(0, 160) }); }
  }
  // Une pièce Pflicht laissée « ungültig » par une étape « vw-pflicht » se rend ici.
  const pflichtJetzt = (await dokumenteLesen(page)).karten.find((k) => norm(k.typName) === norm(PFLICHT_TYP)) || null;
  if (pflichtJetzt && /ung[üu]ltig/i.test(pflichtJetzt.pruefung || "")) {
    const z = await dokAktion(page, { typName: PFLICHT_TYP, was: "geprueft" });
    geputzt.push({ typName: PFLICHT_TYP, ok: z.ok, grund: z.grund || "" });
  }
  o.mesure("vw_aufgeraeumt", geputzt);
  o.ok(geputzt.every((g) => g.ok),
    `MÉNAGE · les pièces d'essai partent à la corbeille des documents (elles restent lisibles sous « Archivierte Dokumente »)`
    + ` — ${JSON.stringify(geputzt)}`);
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
  const team = (karte2.team || []).map((t) => `${t.nm} · ${t.fn}`);
  o.mesure("el_team_nachher", team);
  if (ohnePflicht) {
    o.ok((karte2.team || []).some((t) => norm(t.nm) === norm(mann.name) && norm(t.fn) === norm(label(mann.offen))),
      `P4 · après rechargement, le serveur relit la ligne acceptée « ${mann.name} · ${label(mann.offen)} » — lu ${JSON.stringify(team)}`);
    o.ok(!(karte2.team || []).some((t) => norm(t.nm) === norm(mann.name) && norm(t.fn) === norm(label(mann.gesperrt))),
      `P4 · et il ne relit AUCUNE ligne « ${mann.name} · ${label(mann.gesperrt)} » — lu ${JSON.stringify(team)}`);
  } else {
    o.ok(!(karte2.team || []).some((t) => norm(t.nm) === norm(mann.name)),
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
