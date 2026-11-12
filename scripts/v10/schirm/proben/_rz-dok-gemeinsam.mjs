// ============================================================
//  VT2609 · CE QUE LES RECETTES « DOKUMENTATION » PARTAGENT (11.09.2026).
//
//  POURQUOI CE MODULE. Les neuf recettes `rz-dok-*` font toutes les mêmes
//  trois gestes d'approche — arriver sous LE compte du profil (jamais sous
//  Administrator : `anfang()` de `_vt2609-gemeinsam.mjs` cliquerait « Profil
//  wechseln » puis « Administrator », c'est-à-dire changerait de rôle en
//  pleine campagne), ouvrir PROTOKOLL › Dokumentation, puis lire le même
//  écran. Trois copies de ces gestes dériveraient au premier correctif.
//  Elles partagent aussi DEUX lecteurs de fichiers (un PDF, une archive)
//  qu'aucune sonde de la maison n'offrait encore réunis.
//
//  CE QUI A ÉTÉ LU DANS LE CODE, JAMAIS DEVINÉ (relevé du 11.09.2026, commit
//  5f206781) :
//
//  ① LE MENU. `src/legacy/App.jsx` l.2001 :
//       ["PROTOKOLL",[["dokumentation","Dokumentation",I.doc],
//                     ["verlauf","Verlauf (wer hat was getan)",I.doc]]]
//     et `src/lib/roles.js` l.142 : `STATS_BASE` porte « dokumentation ».
//     Les quatorze profils de DISPO_ALLOW l'ont donc (material, kraftstoff,
//     lohn, lnb, fuhrpark, einsatzleiter par `...STATS_BASE` ; master et
//     chefin en toutes lettres l.151-152). Le groupe PROTOKOLL apparaît
//     désormais chez TOUS : seule l'entrée « Verlauf (wer hat was getan) »
//     reste aux trois profils que `allow` nomme.
//     → CONSÉQUENCE POUR LES AUTRES RECETTES, mesurée en lisant le code :
//       `anfang()` (_vt2609-gemeinsam.mjs) déduit « compte à profil unique »
//       de l'ABSENCE du groupe PROTOKOLL. Cette déduction devient fausse
//       après ce déploiement. Elle ne casse rien (`assurerAdministrator`
//       rend true dès qu'il voit PROTOKOLL, sans rien cliquer), mais sa
//       phrase « Administrator actif » ne dit plus la vérité sous un compte
//       de rôle. Consigné, pas corrigé : aucune recette existante n'est
//       touchée par ce travail.
//
//  ② L'ÉCRAN. `src/modules/dokumentation/components/DokumentationBereich.jsx` :
//     `<Sec ic="📘" t="DOKUMENTATION DER ABTEILUNG">` → `section.sec` dont
//     `.sec-n` vaut « 📘 » et `.sec-t` le titre traduit. Trois champs dans
//     le premier `.kf-lt-akt` : `<label class="lbl">Abteilung<select class="inp">`
//     (options `{ikone} {label}`), `<label>Zeitraum<select class="inp w-kurz">`
//     (Tag · Monat · Jahr, `PERIODEN`/`PERIODE_LABEL` de logic.js), et
//     `<label>Datum<DatumFeld class="inp">` → `span.datum-feld > input[type=date]`
//     (src/components/DatumFeld.jsx : l'input natif est COUVERT par un calque,
//     jamais remplacé — on pose donc la valeur ISO par le setter natif).
//     Sous eux, un `.hint` : « Erfasster Zeitraum: <b>jj.mm.aaaa – jj.mm.aaaa</b>
//     · Datei: <span class="fns">Josan_Dokumentation_…pdf</span> » — le NOM DU
//     FICHIER SE LIT À L'ÉCRAN AVANT LE TÉLÉCHARGEMENT (`dokuDateiname`,
//     logic.js l.238).
//     Second `.kf-lt-akt.no-print` : `button.btn-ghost.sm` « 👁 Inhalt anzeigen »,
//     `button.btn-prim` « 📄 Als PDF herunterladen », `<label>Senden an<select>`
//     (EMPFAENGER : Geschäftsführung · Teamleiter · Administrator), et
//     `button.btn-prim` « 📨 Senden ». TOUS portent `disabled={!!busy}` et
//     rendent « … » pendant le travail : un clic pendant `busy` ne part pas
//     (le `klick()` de la campagne écarte déjà les boutons désactivés).
//     L'aperçu est une `.kf-liste` : un premier `.kf-item` d'en-tête
//     (« 📘 <Abteilung> · <Zeitraum> » + `.kf-chip blau|grau` « N Vorgänge im
//     Verlauf » + `.kf-chip grau` « N aus dem Archiv » SEULEMENT si N > 0),
//     puis un `.kf-item` par section avec sa `.kf-chip gruen|grau` de compte.
//
//  ③ LE TÉLÉCHARGEMENT. `src/modules/dokumentation/components/…#herunterladen`
//     appelle `erzeugePremiumPdf` (src/lib/export/pdf.js l.220), qui compose
//     le document puis appelle `doc.save(dok.dateiname)` de jsPDF (3.0.4 dans
//     node_modules) : jsPDF fabrique un Blob et le remet au navigateur par
//     une ancre `download`. Le bouton des Postfächer (`PostfachDownload`,
//     même fichier l.213) fait le même geste À LA MAIN, en clair :
//       const blob = new Blob([r.daten], {type:"application/zip"});
//       const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
//       a.download = r.name; document.body.appendChild(a); a.click(); a.remove();
//     LE CHOIX, ET POURQUOI (la consigne en offrait deux) : on prend la voie
//     (b), `Page.setDownloadBehavior` par CDP vers un dossier, et NON
//     l'interception de `HTMLAnchorElement.prototype.click`.
//       · l'ancre de jsPDF porte un `blob:` (pas une data-URL) : l'intercepter
//         ne donnerait qu'une URL à re-`fetch` dans la page, et jsPDF révoque
//         l'objet après son clic — une course qu'on perdrait un jour sur deux ;
//       · la maison a DÉJÀ cette voie, prouvée sur un PDF produit par le même
//         moteur : `_archiv-v6-lohn-august/lohn-nachweis-pdf-vorlage.schirm.mjs`
//         l.274-282 (et lohn-export-bleibt-deutsch, k041-051, s16-s18…). Une
//         seconde mécanique de capture serait une seconde vérité ;
//       · elle capture les DEUX cas (PDF de jsPDF ET ZIP de l'ancre du module)
//         sans rien savoir de leur fabrication ;
//       · elle donne un vrai fichier sur le disque : le `%PDF`, la signature
//         « PK\x03\x04 », la taille et le TEXTE se mesurent hors du navigateur.
//     Le sol se rend TOUJOURS (`behavior: "default"`, `cdp.detach()`) dans un
//     `finally`, leçon de la sonde archivée ci-dessus.
//     Les fichiers tombent dans `scripts/v10/tmp/dok/…` (gitignoré, .gitignore
//     l.36 « tmp/ ») et N'Y SONT PAS EFFACÉS : ils sont la pièce.
//
//  ④ LIRE CE QUI EST TOMBÉ. `pdfjs-dist@6.2.108` est dans node_modules (vérifié)
//     et la maison s'en sert déjà de la même façon (sonde archivée l.118-129 :
//     `pdfjs-dist/legacy/build/pdf.mjs`, `getDocument({data, useWorkerFetch:false,
//     isEvalSupported:false, disableFontFace:true})`). `fflate@0.8.3` y est aussi
//     — c'est elle que `src/modules/dokumentation/zip.js#zipBauen` prend quand
//     elle répond, avec repli sur l'écrivain « stored » de la maison. La lecture
//     d'archive fait donc de même : fflate d'abord, sinon lecture du répertoire
//     central à la main (noms + méthode), pour ne jamais rendre « archive
//     illisible » là où la maison, elle, a su écrire.
//
//  ⑤ AUDIT DU 08.10.2026 (lot 2), relu dans DokumentationBereich.jsx : le
//     relevé ② date du 11.09. Depuis, les trois listes sont des JosanWahl
//     (clause 459, plus aucun `<select>`), la ligne « Erfasster Zeitraum …
//     Datei … » vit dans `.dok-meta`, la règle de l'Einsatzleitung dans
//     `.dok-hinweis`, l'écran a gagné un Fokus, la Woche et trois cases
//     (Vorgangsprotokoll, Belege, Bilder), et les pastilles du journal ne
//     paraissent que case « Vorgangsprotokoll » cochée. `schirmLesen`,
//     `selectSetzen` et `protokollSetzen` suivent cet écran.
//
//  CE QUE CE JEU DE RECETTES ÉCRIT DANS LE MONDE — la liste complète, tenue à
//  jour, parce qu'une recette qui écrit sans le dire est un défaut de plus.
//   · rz-dok-lohn-senden : l'envoi d'une documentation (une cloche chez la
//     chefin) ;
//   · rz-dok-recht : le retrait puis la remise du droit (nettoyage mesuré) ;
//   · rz-dok-sprache : le sélecteur de langue de la barre latérale, qui écrit
//     `app:ui` — la SEULE porte que l'écran offre, rendue à sa valeur d'avant ;
//   · rz-dok-einsatzleiter (reprise du 11.09 au soir) : la colonne
//     « Abgerechnet als » d'UNE cellule d'un jour du cahier — le MÊME homme que
//     « Gemeldet als », donc aucun effet sur la paie (`personDerZelle` rendait
//     déjà cette personne) — et, sous l'horloge d'essai, un Kasten le 12.10
//     qu'elle retire elle-même. Sans ce geste, le tableau « Schichten je Tag »
//     reste VIDE et la preuve n'existe pas : la campagne n'a rempli cette
//     colonne nulle part (420 cellules du plan, 162 gemeldet, 0 abgerechnet) ;
//   · rz-dok-fuhrpark-postfach (même reprise) : un PNG d'un pixel déposé au
//     Fahrzeugpostfach du premier véhicule, qui Y RESTE — le retirer
//     demanderait une porte de destruction irréversible.
//  Toutes les autres ne font que lire, choisir et télécharger. Les trois actes
//  du module (créer, envoyer, emporter un Postfach) laissent chacun leur ligne
//  au Verlauf : c'est la trace voulue par le module, pas un effet de bord.
// ============================================================
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { warten, norm, klick, klickGeduldig, wartenAufText, schreibungenAbwarten,
  DATENSATZ, NAME } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu, evaluateGeduldig, groupes, eintraege } from "./_a9-navi.mjs";
import { toastsHorchen, toastsHolen, klickSelektor, feldSetzen, feldVerlassen, frageBestaetigen } from "./_rz-el-gemeinsam.mjs";

export {
  warten, norm, klick, klickGeduldig, wartenAufText, schreibungenAbwarten,
  toastsHorchen, toastsHolen, klickSelektor, feldSetzen, feldVerlassen, frageBestaetigen,
  aufDerMaison, naviZu, evaluateGeduldig, groupes, eintraege,
  DATENSATZ, NAME,
};

// ============================================================
//  LES MOTS DE L'ÉCRAN — RELEVÉS DANS LE CODE, AVEC LEUR FICHIER.
//
//  Une recette ne compare jamais à un mot qu'elle a inventé. Cette table est
//  la seule source des libellés ; le banc
//  `src/__tests__/agenten-11-09-rezepte-dokumentation.test.js` vérifie que
//  CHACUN existe encore dans le fichier nommé — le jour où un libellé change,
//  c'est le banc qui rougit, pas neuf recettes à l'écran.
//
//  DEUX TYPOGRAPHIES POUR UNE SEULE RÈGLE, constatée en lisant (ce n'est pas
//  une coquille de ce module) : l'ÉCRAN écrit « „Abgerechnet als" » (guillemet
//  bas ouvrant, guillemet droit fermant — DokumentationBereich.jsx), le
//  DOCUMENT écrit « „Abgerechnet als“ » (les deux courbes — logic.js et
//  repository.js). Les recettes normalisent donc les guillemets avant de
//  comparer (`ohneAnfuehrung`), et le fait est consigné au rapport.
// ============================================================
export const WORTE = Object.freeze({
  // --- le menu (src/legacy/App.jsx l.2001) ---
  menuGruppe: "PROTOKOLL",
  menuEintrag: "Dokumentation",
  menuVerlauf: "Verlauf (wer hat was getan)",
  menuPostfach: "Baustellen-Postfach",          // App.jsx l.1967 (groupe PLANUNG)
  menuFahrzeugpostfach: "Fahrzeugpostfach",     // App.jsx l.1980 (groupe FUHRPARK)
  menuStammdaten: "Stammdaten",                 // App.jsx l.1983 (groupe VERWALTUNG)

  // --- l'écran (DokumentationBereich.jsx) ---
  titel: "DOKUMENTATION DER ABTEILUNG",
  untertitelAnfang: "Alles, was in diesem Zeitraum getan wurde",
  abteilung: "Abteilung",
  zeitraum: "Zeitraum",
  datum: "Datum",
  erfassterZeitraum: "Erfasster Zeitraum",
  datei: "Datei",
  anzeigen: "Inhalt anzeigen",
  pdf: "Als PDF herunterladen",
  sendenAn: "Senden an",
  senden: "Senden",
  vorgaenge: "Vorgänge im Verlauf",
  ausArchiv: "aus dem Archiv",
  keinRecht: "Für dieses Profil ist keine Abteilung zum Dokumentieren hinterlegt.",
  keinRechtWo: "Die Geschäftsführung vergibt dieses Recht unter Stammdaten › Schreibrechte.",
  regelEinsatzSchirm: "In dieser Abteilung zählt ausschließlich der Mitarbeiter, der in der Spalte „Abgerechnet als\" steht.",

  // --- le document (logic.js) ---
  leerAnfang: "In diesem Zeitraum wurde in dieser Abteilung nichts erfasst.",
  maske: "[Name entfernt]",
  spalteAbgerechnet: "Abgerechnet als",
  abschnittEinsatz: "Schichten je Tag",
  abschnittVerlauf: "Verlauf — jeder Vorgang mit Person, Zeit, Grund und Belegen",
  // 12.09.2026 — la pièce ne dit plus d'où vient le nom (ordre de le propriétaire) :
  // ce que la recette attend, c'est le COMPTE des Schichten, pas la règle.
  regelEinsatzDokument: "Schichten im Zeitraum:",
  kpiVorgaenge: "Vorgänge im Verlauf",
  kpiArchiv: "Davon aus dem Archiv",
  kpiDatensaetze: "Erfasste Datensätze",
  anordnungAnfang: "Schichten im Zeitraum:",
  verzeichnisTitel: "Inhalt des Postfachs",

  // --- les Abteilungen (logic.js#ABTEILUNGEN : `{ikone} {label}` à l'écran) ---
  abtEinsatz: "🧭 Einsatzleitung",
  abtBestaetigung: "✅ Bestätigungen",
  abtDurchfuehrung: "🏗 Durchführung",
  abtKraftstoff: "⛽ Kraftstoff",
  abtMaterial: "📦 Materialwirtschaft",
  abtFuhrpark: "🚐 Fuhrpark",
  abtLohn: "💶 Lohnbuchhaltung",
  abtLn: "📑 LN-Management",

  // --- les sections, par Abteilung (repository.js#SAMMLER) ---
  abschnitteMaterial: ["Materialbewegungen", "Rückgaben",
    "Administrative Vorgänge (Audit des Moduls)"],
  abschnitteKraftstoff: ["Kraftstoff-Anfragen", "Transaktionen (ausgezahlt)", "Tankbelege",
    "Konto-Bewegungen", "Lohnabzüge", "Belegverluste", "Rückzahlungen"],

  // --- les destinataires (logic.js#EMPFAENGER) ---
  empfaengerGf: "Geschäftsführung",
  empfaengerTl: "Teamleiter",
  empfaengerAdmin: "Administrator",

  // --- les Postfächer (DokumentationBereich.jsx#PostfachDownload) ---
  postfachKnopf: "Postfach herunterladen",
  postfachToast: "Postfach heruntergeladen",
  postfachOhneDatei: "ohne Datei im Speicher",
  verzeichnisDatei: "000_Inhaltsverzeichnis.pdf",
  tankbeleg: "Tankbeleg",                      // BaustellenPostfach.jsx l.569
  leistungsnachweis: "Leistungsnachweis",      // BaustellenPostfach.jsx l.552
  fahrzeugpostfachTitel: "FAHRZEUGPOSTFACH — JE FAHRZEUG",  // FuhrparkBereich.jsx l.1218
  postfachOeffnen: "Postfach öffnen",          // FuhrparkBereich.jsx l.1232
  dokumentE: "Dokument(e)",                    // FuhrparkBereich.jsx l.1228

  // --- la cloche (NotificationCenter.jsx) ---
  anhangFehlt: "Anhang nicht mehr im Speicher",
  anhang: "Anhang",

  // --- le Verlauf (verlauf/aktionen.js l.192-194) ---
  aktionErstellt: "Dokumentation erstellt",
  aktionGesendet: "Dokumentation gesendet",
  aktionPostfach: "Postfach heruntergeladen",
  rolleFuhrpark: "Fuhrpark",                   // roles.js#DROLE_LABEL.fuhrpark
  rolleMaterial: "Materialwirtschaft",         // roles.js#DROLE_LABEL.material
  rolleLohn: "Lohnbuchhaltung",
  rolleEinsatz: "Einsatzleitung",
  rolleKraftstoff: "Kraftstoff",
  rolleLnb: "LN-Management",
  rolleChefin: "Geschäftsführung",
  suchfeldVerlauf: "Suchen (Aktion, Grund, Bezug) …",

  // --- la matrice des droits (App.jsx l.12757-12779, roles.js#SCHREIB_BEREICHE) ---
  rechteSektion: "SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN",
  rechteZeile: "Dokumentation (erstellen & senden)",
  rechteStandard: "Standard",
  //  La liste standard du domaine `dokumentation` (roles.js#SCHREIB_BEREICHE :
  //  « chaque Abteilung » — tous les profils, sans exception), rendue par les
  //  LIBELLÉS que la matrice affiche (DROLE_LABEL). C'est elle qui dit à la
  //  recette du droit quand la case « Standard » peut être cliquée sans rien
  //  détruire.
  //  01.10.2026 · QM1 — QUINZIÈME LIBELLÉ. Le Qualitätsmanagement entre ici
  //  parce que la règle du domaine n'a pas changé : elle dit « chaque
  //  Abteilung », et il en est une. Ce n'est pas une décision neuve, c'est la
  //  même décision appliquée à un profil de plus. La copie suit la matrice ;
  //  si elle s'en écartait, la recette du droit cliquerait « Standard » en
  //  croyant ne rien détruire.
  rechteStandardRollen: ["Administrator", "Geschäftsführung", "Teamleiter", "Einsatzleitung",
    "Unterkunft", "Fahrgemeinschaft", "Statistiker", "Projektmanager", "Lohnbuchhaltung",
    "Kraftstoff", "Fuhrpark", "Verwaltung", "Materialwirtschaft", "LN-Management",
    "Qualitätsmanagement"],
  //  Les trois que `unentziehbar("dokumentation")` protège du coup (roles.js, Q9) :
  //  leurs cases sont `disabled` — une recette qui tenterait de les décocher
  //  mesurerait un clic sans effet.
  // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : le Teamleiter sort du grise-standard de la matrice
  // SCHREIBRECHTE ; `unentziehbar` ne protege plus que master + chefin (roles.js, SCHREIBRECHT_UNENTZIEHBAR).
  // Cette table est une COPIE des libelles de l ecran : elle suit, elle ne decide pas.
  rechteUnentziehbar: ["Administrator", "Geschäftsführung"],

  // --- la langue (i18n.auto.js, section fr) ---
  frTitel: "DOCUMENTATION DU SERVICE",
  frZeitraum: "Période",
  frAnzeigen: "Afficher le contenu",
  frPdf: "Télécharger en PDF",
});

/** Les guillemets de la maison sont de trois familles ; la règle qu'ils
 *  encadrent est la même. On compare sans eux. */
export const ohneAnfuehrung = (s) => String(s == null ? "" : s)
  .replace(/[„“”‟"»«]/g, "\"").replace(/\s+/g, " ").trim();

/** `a` contient-il `b`, guillemets et blancs normalisés ? */
// 11.09.2026, 17 h 25 (premier lauf) : les pastilles vivent en CAPITALES CSS (« 8 VORGÄNGE IM VERLAUF »)
// et innerText les rend telles quelles : la comparaison se fait en casse neutre (mémoire : la casse à l écran).
export const enthaelt = (a, b) => ohneAnfuehrung(a).toLowerCase().includes(ohneAnfuehrung(b).toLowerCase());

// ============================================================
//  LE SOL DES FICHIERS : scripts/v10/tmp/dok/<recette>-<horodatage>/
// ============================================================
const ICI = dirname(fileURLToPath(import.meta.url));
export const TMP_WURZEL = resolve(ICI, "..", "..", "tmp", "dok");

const stempel = () => {
  const d = new Date();
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
};

/** Crée (et rend) le dossier de dépôt de cette recette. Jamais effacé : les
 *  pièces téléchargées SONT la preuve, et `tmp/` est gitignoré. */
export function ablage(rezept) {
  const p = join(TMP_WURZEL, `${rezept}-${stempel()}`);
  mkdirSync(p, { recursive: true });
  return p;
}

/** Les fichiers ACHEVÉS d'un dossier (Chrome écrit d'abord un `.crdownload`). */
export const fertigeDateien = (ordner) => {
  let noms = [];
  try { noms = readdirSync(ordner); } catch { return []; }
  return noms.filter((f) => !/\.crdownload$/i.test(f))
    .map((f) => { try { return { name: f, groesse: statSync(join(ordner, f)).size }; } catch { return null; } })
    .filter((x) => x && x.groesse > 0);
};

// ============================================================
//  LE DÉBUT : LA MAISON, SOUS LE COMPTE DU PROFIL (jamais Administrator).
// ============================================================
/**
 *  `rolle` est le libellé de la tuile de « Profil wählen » (DROLE_LABEL) :
 *  « Materialwirtschaft », « Einsatzleitung », « Kraftstoff », « Lohnbuchhaltung »,
 *  « Geschäftsführung », « LN-Management », « Fuhrpark », « Verwaltung ».
 *  Un compte à profil unique n'a pas cette porte : on ne la force jamais.
 */
export async function anfangRolle(page, o, rolle) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: maison.grund };
  if (/Profil w/i.test(String(maison.wo || ""))) {
    const geklickt = await klickSelektor(page, "button, a, [role=button], .tile, .pw-tile", { text: rolle });
    await o.attendre(2500);
    if (!geklickt) return { ok: false, grund: `porte « Profil wählen » sans tuile « ${rolle} »` };
  }
  const da = await page.evaluate(() => !!document.querySelector(".side-nav"));
  if (!da) return { ok: false, grund: "aucune barre latérale après la porte de profil" };
  await toastsHorchen(page);
  return { ok: true, gruppen: await groupes(page), eintraege: (await eintraege(page)).slice(0, 40) };
}

/** PROTOKOLL › Dokumentation, puis l'attente de la section 📘. */
export async function zumDokumentation(page, o, { sekunden = 25 } = {}) {
  const nav = await naviZu(page, o, WORTE.menuGruppe, WORTE.menuEintrag);
  if (!nav.ok) return { ok: false, grund: nav.grund || `entrée « ${WORTE.menuEintrag} » non active (lu : ${nav.aktiv})`, nav };
  const da = await sektionAbwarten(page, sekunden);
  if (!da) return { ok: false, grund: "la section 📘 de la Dokumentation ne se rend pas", nav };
  return { ok: true, nav };
}

/** La section 📘 est-elle rendue ? (le titre est traduit : on vise `.sec-n`) */
export const sektionDa = (page) => page.evaluate(() => {
  const s = [...document.querySelectorAll("section.sec")]
    .find((x) => ((x.querySelector(".sec-n") || {}).innerText || "").trim() === "📘");
  return !!s;
});

async function sektionAbwarten(page, sekunden) {
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let da = false;
    try { da = await sektionDa(page); } catch { da = false; }
    if (da) return true;
    if (Date.now() > fin) return false;
    await warten(500);
  }
}

// ============================================================
//  LIRE L'ÉCRAN
// ============================================================
/** Tout ce que la section 📘 porte : titre, sous-titre, listes des trois
 *  sélecteurs, la ligne « Erfasster Zeitraum … Datei … », la règle de
 *  l'Einsatzleitung si elle est là, et les boutons avec leur état.
 *
 *  AUDIT DU 08.10.2026 (lot 2), relu dans DokumentationBereich.jsx :
 *   ① LES TROIS LISTES NE SONT PLUS DES `<select>` (clause 459) : ce sont des
 *     JosanWahl, `<div class="jw inp"><button class="jw-knopf">` dans leur
 *     `label.lbl`. Leurs options n'existent dans le DOM que feuille ouverte
 *     (`.jw-blatt .jw-zeile`, posée dans le corps du document). La lecture
 *     était vide : « aucune Abteilung offerte », sur un écran qui en offrait.
 *     `schirmLesen` ouvre donc chaque liste, lit ses lignes et la referme.
 *     La valeur interne (`value`) d'une option JosanWahl n'est pas dans le
 *     DOM : `value` vaut null, le texte fait foi (il est celui du JSX,
 *     « {ikone} {label} »).
 *   ② LA LIGNE « Erfasster Zeitraum … Datei … » vit dans `.dok-meta`, la
 *     règle de l'Einsatzleitung dans `.dok-hinweis` : ni l'une ni l'autre
 *     n'est un `.hint`. `hinweise` les lit toutes.
 *   ③ Le bouton PDF peut dire « Mit Belegen herunterladen (ZIP) » quand la
 *     case est cochée : il se vise par sa place dans `.dok-ausgabe`. */
export async function schirmLesen(page) {
  const basis = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
    if (!sek) return null;
    const labels = [...sek.querySelectorAll("label")].filter((l) => l.querySelector("select") || l.querySelector(".jw"));
    const knoepfeAlle = [...sek.querySelectorAll(".jw-knopf")];
    //  Par le LABEL d'abord ; à défaut (écran dans une autre langue), par la
    //  place que le JSX leur donne : Abteilung puis Zeitraum dans `.dok-wahl`,
    //  « Senden an » dans `.dok-ausgabe`.
    const parLabel = (mot, ersatz) => labels.find((l) => n(l.textContent).toLowerCase().startsWith(String(mot).toLowerCase()))
      || ersatz || null;
    const wahlLabels = [...sek.querySelectorAll(".dok-wahl label")].filter((l) => l.querySelector("select") || l.querySelector(".jw"));
    const ausgabeLabel = [...sek.querySelectorAll(".dok-ausgabe label")].find((l) => l.querySelector("select") || l.querySelector(".jw"));
    const lesen = (l) => {
      if (!l) return null;
      const s = l.querySelector("select");
      if (s) return { nativ: true, opts: [...s.options].map((o) => ({ value: o.value, text: n(o.text) })),
        gewaehlt: n((s.selectedOptions[0] || {}).text), wert: s.value };
      const w = l.querySelector(".jw .jw-wert");
      return { nativ: false, opts: null, gewaehlt: w && !w.classList.contains("jw-leer") ? n(w.textContent) : "", wert: null,
        knopf: knoepfeAlle.indexOf(l.querySelector(".jw-knopf")) };
    };
    const datum = sek.querySelector(".datum-feld input[type=date]") || sek.querySelector("input[type=date]");
    const hinweise = [...sek.querySelectorAll(".hint, .dok-hinweis, .dok-meta > span")].map((h) => n(h.innerText));
    const knopf = (txt) => {
      const b = [...sek.querySelectorAll("button")].find((x) => n(x.innerText).includes(txt));
      return b ? { text: n(b.innerText), aus: !!b.disabled } : null;
    };
    const pdfKnopf = sek.querySelector(".dok-ausgabe > button.btn-prim");
    return {
      titel: n((sek.querySelector(".sec-t") || {}).innerText),
      untertitel: n((sek.querySelector(".sec-sub") || {}).innerText),
      rollenChip: n((sek.querySelector(".sec-act .kf-chip") || {}).innerText),
      wahlen: {
        abteilung: lesen(parLabel("Abteilung", wahlLabels[0])),
        zeitraum: lesen(parLabel("Zeitraum", wahlLabels[1])),
        senden: lesen(parLabel("Senden an", ausgabeLabel)),
      },
      datumWert: datum ? datum.value : null,
      hinweise,
      dateiname: n((sek.querySelector(".dok-meta .fns") || sek.querySelector(".fns") || {}).innerText),
      knoepfe: {
        anzeigen: knopf("Inhalt"),
        pdf: pdfKnopf && !/📨/.test(pdfKnopf.innerText) ? { text: n(pdfKnopf.innerText), aus: !!pdfKnopf.disabled } : knopf("PDF"),
        senden: knopf("📨"),
      },
      volltext: n(sek.innerText).slice(0, 3000),
    };
  });
  if (!basis) return null;
  const optionen = async (wahl) => {
    if (!wahl) return [];
    if (wahl.nativ) return wahl.opts;
    if (wahl.knopf == null || wahl.knopf < 0) return [];
    return (await wahlLesen(page, wahl.knopf)).map((text) => ({ value: null, text }));
  };
  const { wahlen, ...rest } = basis;
  return {
    ...rest,
    abteilungen: await optionen(wahlen.abteilung),
    abteilungGewaehlt: wahlen.abteilung ? wahlen.abteilung.gewaehlt : null,
    abteilungWert: wahlen.abteilung ? wahlen.abteilung.wert : null,
    zeitraeume: await optionen(wahlen.zeitraum),
    zeitraumGewaehlt: wahlen.zeitraum ? wahlen.zeitraum.gewaehlt : null,
    empfaenger: await optionen(wahlen.senden),
    empfaengerGewaehlt: wahlen.senden ? wahlen.senden.gewaehlt : null,
  };
}

/** Le bouton de la JosanWahl n° `index` de la section 📘 (dans l'ordre du
 *  DOM), ouvert ou refermé selon `auf`. */
const wahlKnopf = (page, index, auf) => page.evaluate(({ index, auf }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
  const k = sek ? [...sek.querySelectorAll(".jw-knopf")][index] : null;
  if (!k || k.disabled) return false;
  const offen = k.getAttribute("aria-expanded") === "true";
  if (offen !== auf) { k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); }
  return true;
}, { index, auf });

/** Ouvre la JosanWahl n° `index` de la section 📘, lit le texte de ses
 *  lignes, et la REFERME par un second clic sur son bouton (Échap n'atteint
 *  pas la feuille quand le focus n'y est pas). Rend la liste des textes. */
export async function wahlLesen(page, index) {
  if (!(await wahlKnopf(page, index, true))) return [];
  await warten(300);
  const texte = await page.evaluate(() => [...document.querySelectorAll(".jw-blatt .jw-zeile")]
    .map((z) => String((z.querySelector(".jw-zeile-t") || z).textContent || "").replace(/\s+/g, " ").trim()));
  await wahlKnopf(page, index, false);
  await warten(200);
  return texte;
}

/** L'écran est-il celui d'un profil À QUI LA GF A RETIRÉ LE DROIT ? (le même
 *  écran, mais sans sélecteur et avec la phrase du refus — DokumentationBereich.jsx
 *  l.122-129). Une recette qui trouve ce cas-là ne doit pas accuser le
 *  sélecteur : elle doit dire que le droit manque. */
export const keinRecht = (schirm) => !!schirm
  && (schirm.abteilungen || []).length === 0
  && enthaelt(schirm.volltext, WORTE.keinRecht);

/** Pose la valeur d'une des listes de la section, choisie par son label.
 *
 *  AUDIT DU 08.10.2026 (lot 2) : les listes sont des JosanWahl (clause 459).
 *  On ouvre la feuille, on choisit la ligne dont le texte est EXACTEMENT
 *  celui demandé (puis, à défaut, celle qui le contient, comme avant), on la
 *  clique, et on RELIT le bouton : le choix n'est vrai que s'il s'y lit. Le
 *  `<select>` natif reste servi s'il revient. */
export async function selectSetzen(page, labelAnfang, text) {
  const lage = await page.evaluate(({ labelAnfang, text }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
    if (!sek) return { ok: false };
    const labels = [...sek.querySelectorAll("label")].filter((l) => l.querySelector("select") || l.querySelector(".jw"));
    const ersatz = labelAnfang === "Abteilung" ? [...sek.querySelectorAll(".dok-wahl label")].filter((l) => l.querySelector("select") || l.querySelector(".jw"))[0]
      : labelAnfang === "Zeitraum" ? [...sek.querySelectorAll(".dok-wahl label")].filter((l) => l.querySelector("select") || l.querySelector(".jw"))[1]
        : labelAnfang === "Senden an" ? [...sek.querySelectorAll(".dok-ausgabe label")].find((l) => l.querySelector("select") || l.querySelector(".jw"))
          : null;
    const l = labels.find((x) => n(x.textContent).toLowerCase().startsWith(String(labelAnfang).toLowerCase())) || ersatz;
    if (!l) return { ok: false };
    const sel = l.querySelector("select");
    const cible = n(text).toLowerCase();
    if (sel) {
      const opt = [...sel.options].find((o) => n(o.text).toLowerCase() === cible)
        || [...sel.options].find((o) => n(o.text).toLowerCase().includes(cible))
        || [...sel.options].find((o) => String(o.value).toLowerCase() === cible);
      if (!opt) return { ok: false };
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, nativ: true };
    }
    const k = l.querySelector(".jw-knopf");
    if (!k || k.disabled) return { ok: false };
    return { ok: true, nativ: false, index: [...sek.querySelectorAll(".jw-knopf")].indexOf(k) };
  }, { labelAnfang, text });
  if (!lage.ok) return false;
  if (lage.nativ) { await warten(600); return true; }
  if (!(await wahlKnopf(page, lage.index, true))) return false;
  await warten(300);
  const gewaehlt = await page.evaluate((text) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cible = n(text).toLowerCase();
    const zeilen = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
    const t = (z) => n((z.querySelector(".jw-zeile-t") || z).textContent).toLowerCase();
    const z = zeilen.find((x) => t(x) === cible) || zeilen.find((x) => t(x).includes(cible));
    if (!z || z.disabled) return null;
    z.click();
    return n((z.querySelector(".jw-zeile-t") || z).textContent);
  }, text);
  if (!gewaehlt) { await wahlKnopf(page, lage.index, false); return false; }
  await warten(600);
  return page.evaluate(({ index, gewaehlt }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
    const k = sek ? [...sek.querySelectorAll(".jw-knopf")][index] : null;
    return !!k && n((k.querySelector(".jw-wert") || {}).textContent) === gewaehlt;
  }, { index: lage.index, gewaehlt });
}

/** La case « mit Vorgangsprotokoll (Anhang) » (décision ⑨ du concept du
 *  12.09 : décochée à l'ouverture). AUDIT DU 08.10.2026 (lot 2) : les
 *  pastilles « N Vorgänge im Verlauf » et « N aus dem Archiv » de l'aperçu ne
 *  naissent QUE case cochée (`{mitVerlauf && …}`, DokumentationBereich.jsx),
 *  et l'annexe du journal n'entre dans la pièce qu'à la même condition. Une
 *  recette qui mesure ces pastilles doit donc cocher la case, comme
 *  l'homme qui veut les voir ; sinon elle mesure un écran qu'elle n'a pas
 *  demandé. Rend true quand la case porte l'état voulu. */
export async function protokollSetzen(page, an = true) {
  const ok = await page.evaluate((an) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
    if (!sek) return false;
    // La première case de `.dok-wahl` est celle du Vorgangsprotokoll (ordre
    // du JSX : Vorgangsprotokoll, Belege, Bilder) ; le libellé la confirme.
    const cases = [...sek.querySelectorAll(".dok-wahl label.dok-check input[type=checkbox]")];
    const cb = cases.find((c) => /Vorgangsprotokoll/i.test(n((c.closest("label") || {}).textContent))) || cases[0];
    if (!cb) return false;
    if (!!cb.checked !== !!an) { cb.scrollIntoView({ block: "center", behavior: "instant" }); cb.click(); }
    return true;
  }, an);
  await warten(500);
  if (!ok) return false;
  return page.evaluate((an) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
    const cases = sek ? [...sek.querySelectorAll(".dok-wahl label.dok-check input[type=checkbox]")] : [];
    const cb = cases.find((c) => /Vorgangsprotokoll/i.test(n((c.closest("label") || {}).textContent))) || cases[0];
    return !!cb && !!cb.checked === !!an;
  }, an);
}

export const abteilungWaehlen = (page, text) => selectSetzen(page, "Abteilung", text);
export const zeitraumWaehlen = (page, text) => selectSetzen(page, "Zeitraum", text);
export const empfaengerWaehlen = (page, text) => selectSetzen(page, "Senden an", text);

/** Le jour du document — posé par le setter natif, jamais par frappe : le
 *  calque `.datum-anzeige` de DatumFeld ne reçoit rien, l'input SI. */
export async function datumSetzen(page, iso) {
  const ok = await page.evaluate((d) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = [...document.querySelectorAll("section.sec")]
      .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
    const el = (sek || document).querySelector(".datum-feld input[type=date]")
      || (sek || document).querySelector("input[type=date]");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, d);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
    return el.value === d;
  }, iso);
  await warten(900);
  return ok;
}

/** L'aperçu, tel que l'écran le rend. `null` tant qu'aucun n'est monté. */
export const vorschauLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sek = [...document.querySelectorAll("section.sec")]
    .find((x) => n((x.querySelector(".sec-n") || {}).innerText) === "📘");
  if (!sek) return null;
  const liste = sek.querySelector(".kf-liste");
  if (!liste) return null;
  // 12.09.2026 — le sommaire (« Inhalt », classe `dok-nav`) est une tuile de
  // NAVIGATION, pas une section de la piece : il ne se compte pas parmi elles.
  const items = [...liste.querySelectorAll(".kf-item")].filter((x) => !x.classList.contains("dok-nav"));
  if (!items.length) return null;
  const lireChips = (it) => [...it.querySelectorAll(".kf-chip")]
    .map((c) => ({ text: n(c.innerText), klasse: n(c.className) }));
  const kopf = items[0];
  return {
    kopfTitel: n((kopf.querySelector(".kf-item-t") || {}).innerText),
    kopfChips: lireChips(kopf),
    abschnitte: items.slice(1).map((it) => ({
      titel: n((it.querySelector(".kf-item-t") || {}).innerText),
      chip: n((it.querySelector(".kf-chip") || {}).innerText),
      klasse: n((it.querySelector(".kf-chip") || {}).className),
    })),
    leerHinweis: n((liste.querySelector(".hint") || {}).innerText),
  };
});

/** Clique « 👁 Inhalt anzeigen » et ATTEND l'aperçu (jusqu'à `sekunden`).
 *  Le bouton est `disabled` pendant le travail : `klick()` ne le prend pas,
 *  et c'est voulu — on attend le FAIT (l'aperçu), pas le clic. */
export async function inhaltAnzeigen(page, { sekunden = 60 } = {}) {
  const t0 = Date.now();
  const geklickt = await klickGeduldig(page, WORTE.anzeigen, { sekunden: 10, tag: "button" });
  if (!geklickt) return { ok: false, grund: `bouton « ${WORTE.anzeigen} » absent ou désactivé`, dauer_s: 0 };
  const fin = Date.now() + sekunden * 1000;
  for (;;) {
    let v = null;
    try { v = await vorschauLesen(page); } catch { v = null; }
    if (v) return { ok: true, vorschau: v, dauer_s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() > fin) {
      return { ok: false, grund: `aucun aperçu après ${sekunden}s`, dauer_s: Math.round((Date.now() - t0) / 100) / 10,
        toasts: await toastsHolen(page).catch(() => []) };
    }
    await warten(700);
  }
}

// ============================================================
//  CAPTURER UN TÉLÉCHARGEMENT (CDP) — voir ③ en tête de fichier.
// ============================================================
/**
 *  Autorise le téléchargement vers `ordner`, joue `tun()`, attend `mindestens`
 *  fichier(s) achevé(s), puis REND TOUJOURS le sol (comportement par défaut,
 *  session CDP détachée). Rend `{ ok, dateien, toasts, dauer_s, grund }`.
 */
export async function fangeDownload(page, o, { ordner, tun, mindestens = 1, sekunden = 120 } = {}) {
  const vorher = new Set(fertigeDateien(ordner).map((f) => f.name));
  const cdp = await page.createCDPSession();
  const t0 = Date.now();
  let neu = [];
  let grund = "";
  try {
    await cdp.send("Page.setDownloadBehavior", { behavior: "allow", downloadPath: ordner });
    await toastsHorchen(page);
    const gestartet = await tun();
    if (gestartet === false) grund = "le geste de téléchargement n'a pas pu être posé";
    const fin = Date.now() + sekunden * 1000;
    for (;;) {
      neu = fertigeDateien(ordner).filter((f) => !vorher.has(f.name));
      if (neu.length >= mindestens) break;
      if (Date.now() > fin) { grund = grund || `aucun fichier achevé dans ${ordner} après ${sekunden}s`; break; }
      await warten(700);
    }
  } catch (e) {
    grund = String((e && e.message) || e).slice(0, 200);
  } finally {
    try { await cdp.send("Page.setDownloadBehavior", { behavior: "default" }); }
    catch (e) { o.mesure("download_behavior_nicht_zurueckgesetzt", String((e && e.message) || e).slice(0, 120)); }
    try { await cdp.detach(); }
    catch (e) { o.mesure("cdp_nicht_geloest", String((e && e.message) || e).slice(0, 120)); }
  }
  return {
    ok: neu.length >= mindestens,
    dateien: neu,
    ordner,
    toasts: await toastsHolen(page).catch(() => []),
    dauer_s: Math.round((Date.now() - t0) / 100) / 10,
    grund,
  };
}

// ============================================================
//  LIRE UN PDF (pdfjs-dist, build « legacy », comme la sonde archivée)
// ============================================================
/** Rend `{ seiten: [[item, …], …], text, kopf }` — `kopf` = les quatre
 *  premiers octets, pour prouver « %PDF » sans interpréter quoi que ce soit. */
export async function pdfLesen(pfad) {
  const roh = readFileSync(pfad);
  const kopf = roh.slice(0, 5).toString("latin1");
  const out = { pfad, groesse: roh.length, kopf, seiten: [], text: "", fehler: "" };
  if (kopf.slice(0, 4) !== "%PDF") { out.fehler = `en-tête « ${kopf} » au lieu de « %PDF »`; return out; }
  try {
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const doc = await pdfjs.getDocument({
      data: new Uint8Array(roh), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
    }).promise;
    for (let i = 1; i <= doc.numPages; i += 1) {
      const seite = await doc.getPage(i);
      const tc = await seite.getTextContent();
      out.seiten.push(tc.items.map((it) => String(it.str || "")));
    }
    out.seitenZahl = doc.numPages;
    out.text = out.seiten.map((s) => s.join(" ")).join("\n").replace(/[ \t]+/g, " ");
  } catch (e) {
    out.fehler = String((e && e.message) || e).slice(0, 200);
  }
  return out;
}

/** Tous les items de texte du PDF, à plat et dans l'ordre de rendu — c'est
 *  ainsi qu'on lit une CELLULE de tableau (jsPDF-autotable émet une cellule
 *  par item, ligne après ligne). */
export const pdfItems = (lu) => (lu && lu.seiten ? lu.seiten.flat() : []);

/** La cellule qui SUIT chaque occurrence exacte de `wort` — la colonne d'à
 *  côté. Sert à lire la « Datum » des lignes « Tankbeleg » du verzeichnis.
 *
 *  11.09.2026, 17 h 36 (premier lauf) — CE LECTEUR SAUTAIT UNE CASE ET
 *  ACCUSAIT LA BONNE PORTE POUR LA MAUVAISE RAISON. Entre deux cellules,
 *  jsPDF-autotable émet un item de SÉPARATION qui ne contient qu'une espace
 *  (relevé sur l'inventaire de VT2609-B01 : « Tankbeleg », « », « — »,
 *  « M03 Camille Perrin »). Prendre `items[i + 1]` rendait donc cette espace,
 *  et le rapport disait « dates lues : [""] » là où la pièce portait « — ».
 *  Le défaut de l'app était réel, mais la mesure ne le nommait pas : on ne
 *  pouvait pas distinguer « la colonne est vide » de « je lis la mauvaise
 *  colonne ». Les items blancs sont donc écartés, et la mesure garde les
 *  quelques cellules qui suivent — de quoi relire la ligne entière au rapport
 *  au lieu de croire un seul mot.
 *
 *  Rend `{ index, danach, zellen }` : `danach` est la PREMIÈRE cellule non
 *  blanche après `wort`, `zellen` les quatre suivantes (la ligne d'inventaire
 *  porte encore « Hinterlegt von » et « Bemerkung » après la Datum). */
export function itemsNach(lu, wort, { zellen = 4 } = {}) {
  const items = pdfItems(lu).map((s) => String(s).replace(/\s+/g, " ").trim());
  const out = [];
  for (let i = 0; i < items.length; i += 1) {
    if (items[i] !== wort) continue;
    const folge = [];
    for (let j = i + 1; j < items.length && folge.length < zellen; j += 1) {
      if (items[j] === "") continue;           // l'espace de séparation, pas une cellule
      folge.push(items[j]);
    }
    out.push({ index: i, danach: folge.length ? folge[0] : null, zellen: folge });
  }
  return out;
}

// ============================================================
//  LIRE UNE ARCHIVE (fflate si elle répond, sinon le répertoire central)
// ============================================================
/** Rend `{ pk, motor, namen, dateien }` — `dateien` = { nom: Uint8Array } quand
 *  la lecture a pu décompresser, `{}` quand seul le catalogue a pu être lu. */
export async function zipLesen(pfad) {
  const roh = readFileSync(pfad);
  const out = {
    pfad, groesse: roh.length,
    pk: roh.length > 4 && roh[0] === 0x50 && roh[1] === 0x4B && roh[2] === 0x03 && roh[3] === 0x04,
    motor: "", namen: [], dateien: {}, fehler: "",
  };
  try {
    const m = await import("fflate");
    if (m && typeof m.unzipSync === "function") {
      const alles = m.unzipSync(new Uint8Array(roh));
      out.motor = "fflate";
      out.namen = Object.keys(alles);
      out.dateien = alles;
      return out;
    }
  } catch (e) {
    out.fehler = `fflate: ${String((e && e.message) || e).slice(0, 120)}`;
  }
  // Repli : le répertoire central, lu à la main (noms et méthodes seulement).
  out.motor = "zentralverzeichnis";
  for (let i = 0; i + 4 <= roh.length; i += 1) {
    if (roh[i] === 0x50 && roh[i + 1] === 0x4B && roh[i + 2] === 0x01 && roh[i + 3] === 0x02) {
      const nameLen = roh.readUInt16LE(i + 28);
      const extraLen = roh.readUInt16LE(i + 30);
      const kommLen = roh.readUInt16LE(i + 32);
      out.namen.push(roh.slice(i + 46, i + 46 + nameLen).toString("utf8"));
      i += 46 + nameLen + extraLen + kommLen - 1;
    }
  }
  return out;
}

/** Écrit une entrée de l'archive sur le disque et rend son chemin (ou null). */
export function ausZipSchreiben(zip, name, ordner) {
  const bin = zip && zip.dateien ? zip.dateien[name] : null;
  if (!bin || !bin.length) return null;
  const ziel = join(ordner, name.replace(/[\\/]+/g, "_"));
  writeFileSync(ziel, Buffer.from(bin));
  return ziel;
}

// ============================================================
//  LES JOURS DU MONDE — jamais une date en dur (contrat §2.4).
// ============================================================
/** Les quatorze jours du cahier, dans l'ordre (periode du monde VT2609). */
export const KAMPAGNE_TAGE = (() => {
  const p = (DATENSATZ && DATENSATZ.periode) || {};
  const von = p.von || "2026-09-24";
  const bis = p.bis || "2026-10-07";
  const out = [];
  const d = new Date(`${von}T12:00:00`);
  const ende = new Date(`${bis}T12:00:00`);
  while (d <= ende && out.length < 40) {
    out.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`);
    d.setDate(d.getDate() + 1);
  }
  return out;
})();

/** Le mois et l'année de la campagne, pour les périodes « Monat » et « Jahr ». */
export const KAMPAGNE_MONAT = (KAMPAGNE_TAGE[0] || "2026-09-24").slice(0, 7);
export const KAMPAGNE_JAHR = (KAMPAGNE_TAGE[0] || "2026-09-24").slice(0, 4);

/** Les quinze noms du monde (« M01 Jonas Weber », …) — pour mesurer quel nom
 *  paraît, ou ne paraît pas, dans une pièce. */
export const MA_NAMEN = Object.values(NAME || {}).filter(Boolean);

/** Le nom de fichier que l'écran promet (logic.js#dokuDateiname). */
export const dateinameFuer = (abteilungLabel, art, schluessel) =>
  ["Josan", "Dokumentation", abteilungLabel, art, schluessel]
    .filter(Boolean).join("_").replace(/[^\w.-]+/g, "-") + ".pdf";
