// ============================================================
//  ZWILLING · LE CATALOGUE UNIFIÉ (concept Josan-Netz, docs/KONZEPT-JOSAN-NETZ-2026-11-28.md §5 « Catalogue »,
//  étape 3 du §14 ; décisions de la propriétaire du 30.11, §13.1 : Q-A et Q-F).
//
//  UNE seule forme d'étape décrit à la fois les 48 Abläufe modèles de la prod et les chaînes du code
//  (`KETTEN_DEFINITIONEN`, src/lib/ketten). Q-F : chaque modèle du tableau « Fusion des doublons » du §5 est
//  UNE ligne à deux faces — `modell` (l'id de l'Ablauf modèle : fonctions et délais, il DÉCRIT) et `kette`
//  (les codes des chaînes du code : elles EXÉCUTENT). Le lien est fait PAR IDS, ici, dans le code : aucune
//  donnée de prod n'est écrite, aucune migration.
//
//  LES SOURCES, TOUTES LUES, AUCUNE RECOPIÉE À LA MAIN :
//   · katalogModelle.gen.json — l'instantané des 48 modèles (ids, fonctions, délais ; sans titre), généré par
//     scripts/netz-katalog-generieren.mjs depuis l'export prod lecture seule du 28.11 ;
//   · les définitions des chaînes (src/lib/ketten/*.js) — codes d'étape, condition annoncée (`bedingungCode`),
//     porteur, réversibilité ;
//   · les liens validés (drahtVorschlaege.js) — un fait qui renseigne une étape (« meldet ») ou une étape qui
//     ouvre un sous-Ablauf (`schritt:<ablauf>#<nr>`).
//  Ce fichier ne porte que ce qu'aucune source ne dit : quelle chaîne exécute quel modèle (FUSION), quelle étape
//  de chaîne fait quelle étape du modèle (`zu`), le fait qui FERME une étape (ENDE_FAKT), et les garde-fous §7.
//
//  LA FORME D'UNE ÉTAPE (identique des deux côtés) :
//   { seite, ablauf, nr, funktion, frist, ende, aktion, endSignal, schutz, kette, ketteSchritt, bedingung, zu }
//   · funktion  une des 17 fonctions de l'export ;
//   · frist     délai en jours ouvrés (≥ 0), ou null : « sans délai » (étape de chaîne qu'aucun modèle ne date) ;
//   · ende      la condition de fin OBSERVÉE, une CLÉ (`glocke:<typ>` ou `bedingung:<kette>.<code>`), ou null ;
//   · aktion    le geste automatique du moteur, une clé de AKTION ;
//   · endSignal le signal que la fin produit : `schritt:<ablauf>#<nr+1>` (relais) ou `ende:<ablauf>` ;
//   · schutz    les garde-fous §7 touchés (SCHUTZ_ARTEN) : non vide ⇒ niveau 1 au plus, quel que soit le réglage.
//
//  LE NIVEAU PAR DÉFAUT (Q-A, 30.11) : 3 pour les rappels et les fermetures observées, 2 pour le démarrage et le
//  relais, 1 pour le reste ; un garde-fou plafonne à 1. C'est un DÉFAUT décrit : rien ici n'allume un niveau ;
//  chaque passage à 2/3 est d'abord simulé par le jumeau, puis allumé par le coordinateur.
//
//  PUR : ni React, ni I/O, ni horloge, ni écriture. Aucun nom de personne, aucune table de paie.
//
//  M10 (04.12, T13) — L'INSTANTANÉ À JOUR, clé CLIENT zwilling:katalog_1204 (livrée AUS ; seul « an » allume, lue par
//  schalterAn À CHAQUE LECTURE) : sous AN, les lectures (katalogEintrag, katalogSchritte, katalogKette, katalogVerknuepfungen,
//  katalogPruefen, katalogAktuell) lisent katalogModelle-1204.gen.json — l'export du 28.11 rejoué dans pglite avec les
//  migrations postérieures et le geste Q-E (5 Abläufe neufs, X1…X3), scripts/netz-katalog-generieren.mjs --rejeu-1204 ;
//  sous AUS, l'instantané du 28.11, à l'octet (les constantes KATALOG, KATALOG_GEMEINSAM, KATALOG_FUSION_IDS restent
//  celles du 28.11 sous les deux états). Le catalogue 1204 n'est construit qu'à la PREMIÈRE lecture sous AN, une fois.
//
//  M10 (04.12, T12) — Q-F EXÉCUTÉE : la ligne FUSIONNÉE (une ligne, deux faces, un départ, une cloche par étape ; la paie en
//  boîte noire) et le juge de l'état réel sont dans katalogFusion.js, clé CLIENT zwilling:kette_fusion_1204 (livrée AUS). Ils sont
//  DÉRIVÉS de ce catalogue (aucune table recopiée) ; ce fichier-ci ne change pas : ses sorties sont celles d'hier, à l'octet.
// ============================================================
import MODELLE_GEN from "./katalogModelle.gen.json";
import MODELLE_GEN_1204 from "./katalogModelle-1204.gen.json";
import { schalterAn } from "../schalterKarte.js";
import { leserAn, katalogNiveauMax } from "../vernetzung/leser.js";   // VERNETZUNG V2 (17.12), clé vernetzung:leser_1217
import { DRAHT_VORSCHLAEGE } from "./drahtVorschlaege.js"; import { jumeauKatalogSchritte } from "./katalogTor.js";
import { ABWESENHEIT_KETTE } from "../ketten/abwesenheit.js";
import { BAUSTELLENENDE_KETTE } from "../ketten/baustellenende.js";
import { NEUER_AUFTRAG_KETTE } from "../ketten/neuerAuftrag.js";
import { AUFNAHME_KETTE } from "../ketten/aufnahme.js";
import { AUDIT_PROBE_KETTE } from "../ketten/auditProbe.js";
import { ERNEUERUNG_KETTEN } from "../ketten/erneuerung.js";

/** Les chaînes du code, par code — les MÊMES objets que `KETTEN_DEFINITIONEN` (repository.js), sans la couche I/O. */
export const KATALOG_KETTEN = Object.freeze(Object.fromEntries([
  ...[ABWESENHEIT_KETTE, BAUSTELLENENDE_KETTE, NEUER_AUFTRAG_KETTE, AUFNAHME_KETTE, AUDIT_PROBE_KETTE].map((d) => [d.code, d]),
  ...Object.entries(ERNEUERUNG_KETTEN),
]));

/** Les gestes automatiques du moteur et leur niveau par défaut (Q-A). Liste FERMÉE. */
export const AKTION = Object.freeze({
  erinnern: 3,     // rappel au porteur du jour (délai passé)
  schliessen: 3,   // fermeture observée : l'étape se ferme quand `ende` est là
  starten: 2,      // démarrer un (sous-)Ablauf
  weitergeben: 2,  // relais : remettre l'étape au porteur du jour de sa fonction
  vorbereiten: 1,  // préparer pour un humain qui finit (garde-fou)
});

/** Les garde-fous du §7. Liste FERMÉE ; un seul suffit à plafonner au niveau 1. */
export const SCHUTZ_ARTEN = Object.freeze(["paie", "person", "signatur", "kunde", "geld", "unumkehrbar"]);
export const NIVEAU_SCHUTZ_MAX = 1;
export const NIVEAU_MAX = 3;

const text = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);

// ------------------------------------------------------------
//  1. LA FUSION (Q-F) — tableau « Fusion des doublons » du §5.
//  `ketten` : codes de KATALOG_KETTEN. `zu` : étape de chaîne → n° de l'étape du modèle qu'elle exécute (seulement
//  quand le travail est le même ; sinon l'étape de chaîne reste à elle, « Ergänzung » oblige).
//  Une ligne sans chaîne garde `kette: null`, son motif, et le fichier du code qui porte le flux aujourd'hui.
// ------------------------------------------------------------
const OHNE_KETTE = "flux du module, sans code de chaîne dans KETTEN_DEFINITIONEN";
// M9 (01.12, réserve M3) : chaînes PARTAGÉES par plusieurs lignes (décrites une seule fois, KATALOG_GEMEINSAM).
const GEMEINSAME_KETTEN = new Set(["ersatz_schichten"]);
const FUSION = {
  abwesenheit_ersatz: { ketten: ["abwesenheit"], zu: { "abwesenheit.dokumente_pruefen": 2, "abwesenheit.kundeninformation": 3 } },
  neue_baustelle: { ketten: ["neuer_auftrag"], zu: { "neuer_auftrag.machbarkeit_entscheiden": 1, "neuer_auftrag.unterkunft_pruefen": 4 } },
  neueinstellung: { ketten: ["aufnahme"], zu: { "aufnahme.stammdaten_anlegen": 2 } },
  baustellenende: { ketten: ["baustellenende"], zu: {} },
  audit_probe: { ketten: ["audit_probe"], zu: {} },
  nachweis_ablauf: { ketten: ["erneuerung_nachweis", "ersatz_schichten"],
    zu: { "erneuerung_nachweis.nachweis_erneuern": 1, "erneuerung_nachweis.nachweis_einsaetze_sichern": 2 } },
  fuehrerschein_kontrolle: { ketten: ["erneuerung_fuehrerschein", "ersatz_schichten"],
    zu: { "erneuerung_fuehrerschein.fuehrerschein_erneuern": 1, "erneuerung_fuehrerschein.fuehrerschein_einsaetze_sichern": 3 } },
  fahrzeug: { ketten: ["erneuerung_tuev", "ersatz_schichten"],
    zu: { "erneuerung_tuev.tuev_erneuern": 1, "erneuerung_tuev.tuev_einsaetze_sichern": 3 } },
  material_qr: { ketten: null, motiv: OHNE_KETTE + " (§5 : Material M2 à M10, sans chaîne ; la chaîne erneuerung_material n'est rattachée à aucun modèle tant que la propriétaire ne l'a pas décidé — réserve M3 du 01.12)", fluss: "src/modules/material/repository.js" },   // M9 (01.12) : réserve M3 (hier : ketten erneuerung_material + ersatz_schichten, zu materialrueckgabe_erneuern → #2)
  wochenplan_bestaetigung: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/bestaetigung/wochenplanBestaetigen.js" },
  schicht_tausch: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/antraege/repository.js" },
  urlaub_antrag: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/verwaltung/repository.js" },
  nichtkonformitaet: { ketten: null, motiv: OHNE_KETTE, fluss: "src/lib/audit/nichtkonformitaeten.js" },
  nachtrag: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/projekte/nachtragAutor.js" },
  ln_anforderung: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/ln/anfrageRepository.js" },
  arbeitsunfall: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/arbeitsunfall/logic.js" },
  tankbeleg: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/kraftstoff/repository.js" },
  tank_beleg_fehlt: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/kraftstoff/maNachtraeglich.js" },
  material_verlust: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/material/repository.js" },
  materialbestellung: { ketten: null, motiv: OHNE_KETTE + " (le lien S85 kette:erneuerung_material → materialbestellung reste une question ouverte)", fluss: "src/modules/material/repository.js" },
  mietmaterial: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/material/repository.js" },
  fahrzeug_nehmen: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/fuhrpark/repository.js" },
  fahrzeug_rueckgabe: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/fuhrpark/repository.js" },
  fahrzeug_schaden: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/fuhrpark/repository.js" },
  strafzettel: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/fuhrpark/repository.js" },
  unterkunft: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/unterkunft/repository.js" },
  unterkunft_einzug: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/unterkunft/repository.js" },
  unterkunft_auszug: { ketten: null, motiv: OHNE_KETTE, fluss: "src/modules/unterkunft/repository.js" },
  monatsabschluss_lohn: { ketten: null, motiv: OHNE_KETTE + " (paie : boîte noire, le réseau ne lit pas ses tables)", fluss: "src/modules/abschluss/logic.js" },
};
const NICHT_IM_PARAGRAPH5 = "hors du tableau §5 : aucune chaîne du code ne fait ce travail";

/** Les modèles que le §5 rattache à une chaîne ou un flux du code (l'ensemble « Ergänzung zur Kette » de Q-F). */
export const KATALOG_FUSION_IDS = Object.freeze(Object.keys(FUSION).sort());

// ------------------------------------------------------------
//  2. LE FAIT QUI FERME UNE ÉTAPE DU MODÈLE. Seulement les liens « meldet » validés dont le fait EST la fin du
//  travail de l'étape (le banc vérifie que chaque clé est bien un lien `meldet` vers cette étape). Une étape
//  exécutée par une chaîne (`zu`) sans fait propre se ferme sur la condition de son étape de chaîne.
// ------------------------------------------------------------
const ENDE_FAKT = {
  "abwesenheit_ersatz#1": "glocke:au_eingegangen",
  "einsatz_zur_rechnung#7": "glocke:rechnung_zugeordnet",
  "fahrzeug_nehmen#2": "glocke:fz_protokoll",
  "fahrzeug_rueckgabe#1": "glocke:fz_protokoll",
  "ln_anforderung#1": "glocke:ln_angefordert",
  "nachtrag#4": "glocke:nachtrag_eingereicht",
  "nachtrag#5": "glocke:nachtrag_entschieden",
  "nachweis_ablauf#1": "glocke:dokument_angefordert",
  "nachweis_ablauf#3": "glocke:dokument_freigegeben",
  "tank_beleg_fehlt#3": "glocke:kraftstoff_rueckzahlung",
  "unterkunft#5": "glocke:unterkunft_zugewiesen",
  "unterweisung_schulung#2": "glocke:schulung_angekuendigt",
};

// ------------------------------------------------------------
//  3. LES GARDE-FOUS §7, étape par étape (lus sur les titres de l'export du 28.11, revus à la main).
//  Toute étape de la fonction `personal_lohn` est « paie » (règle, pas liste). Un Ablauf entier peut l'être.
// ------------------------------------------------------------
const SCHUTZ_ABLAUF = { monatsabschluss_lohn: ["paie"], urlaub_antrag: ["paie"] };
const SCHUTZ_FUNKTION = { personal_lohn: ["paie"] };
const SCHUTZ_SCHRITT = {
  "abwesenheit_ersatz#1": ["paie"], "abwesenheit_ersatz#3": ["kunde"],
  "arbeitsunfall#3": ["unumkehrbar"],
  "auslagen#3": ["geld"], "auslagen#5": ["geld"],
  "austritt#1": ["person", "unumkehrbar"], "austritt#2": ["person"], "austritt#6": ["geld"], "austritt#7": ["person", "unumkehrbar"],
  "baustellenende#3": ["kunde"],
  "eingangsrechnung#3": ["geld"],
  "einsatz_zur_rechnung#4": ["kunde"], "einsatz_zur_rechnung#8": ["unumkehrbar"],
  "fahrzeug#6": ["geld"],
  "fahrzeug_schaden#3": ["geld"], "fahrzeug_schaden#4": ["person"], "fahrzeug_schaden#5": ["person"], "fahrzeug_schaden#7": ["geld"],
  "jahresabschluss#5": ["unumkehrbar"],
  "ln_anforderung#1": ["kunde"], "ln_anforderung#2": ["kunde", "signatur"],
  "material_qr#2": ["person"],
  "material_verlust#4": ["person"], "material_verlust#5": ["geld"],
  "materialbestellung#2": ["geld"], "materialbestellung#6": ["geld"],
  "mietmaterial#2": ["geld"], "mietmaterial#3": ["unumkehrbar"], "mietmaterial#6": ["geld"],
  "mitarbeitergespraech#3": ["person"],
  "monatsabschluss_lohn#3": ["geld", "person"], "monatsabschluss_lohn#6": ["geld"], "monatsabschluss_lohn#7": ["unumkehrbar"],
  "nachtrag#4": ["kunde"], "nachtrag#5": ["kunde"],
  "neue_baustelle#1": ["kunde"], "neue_baustelle#4": ["geld"],
  "neueinstellung#1": ["signatur"], "neueinstellung#2": ["unumkehrbar"], "neueinstellung#3": ["geld"],
  "rechnung_verfolgung#2": ["kunde"], "rechnung_verfolgung#3": ["kunde", "signatur"], "rechnung_verfolgung#4": ["kunde"],
  "sicherungsplan#3": ["unumkehrbar"],
  "storno_ausgangsrechnung#1": ["kunde", "unumkehrbar"], "storno_ausgangsrechnung#4": ["kunde"], "storno_ausgangsrechnung#6": ["unumkehrbar"],
  "strafzettel#2": ["person"], "strafzettel#3": ["person"], "strafzettel#4": ["person", "signatur", "unumkehrbar"],
  "strafzettel#5": ["geld", "person"], "strafzettel#6": ["geld"],
  "tank_beleg_fehlt#3": ["paie", "geld", "person"], "tank_beleg_fehlt#4": ["person"], "tank_beleg_fehlt#5": ["geld"],
  "tankbeleg#4": ["geld"],
  "unterkunft#3": ["geld"], "unterkunft#4": ["geld", "signatur"], "unterkunft#8": ["geld"],
  "unterkunft_auszug#3": ["geld", "signatur", "unumkehrbar"], "unterkunft_auszug#5": ["geld"],
  "unterkunft_problem#5": ["person"],
  "urlaub_antrag#1": ["person"], "urlaub_antrag#3": ["person"],
  "ust_bwa#4": ["unumkehrbar"],
  "vorschuss#1": ["person"], "vorschuss#2": ["geld"],
  "wochenplan_bestaetigung#1": ["unumkehrbar"],
  // M10 (04.12, T13) : les 24 étapes neuves de l'instantané 1204 (fiche Q-E : E1…E5, X1…X3), classées COMME LE SERVEUR — table
  //  netz_schutz_klassen (Ablauf et étape, 20261202000480) et juges de mots (netz_reglage_schutz, netz_motor_schutz) ; banc
  //  zwilling-katalog-1204-pglite ⑤. Absentes de l'instantané du 28.11 : sans effet sous AUS. qm_jahresbewertung#2 : « frei ».
  "ausschreibung_angebot#1": ["kunde"], "ausschreibung_angebot#2": ["kunde"], "ausschreibung_angebot#3": ["kunde"],
  "ausschreibung_angebot#4": ["kunde"], "ausschreibung_angebot#5": ["kunde"], "ausschreibung_angebot#6": ["kunde"],
  "qm_jahresbewertung#1": ["kunde"], "qm_jahresbewertung#3": ["kunde"], "qm_jahresbewertung#4": ["signatur"],
  "steuer_finanzamt#1": ["geld"], "steuer_finanzamt#2": ["geld"], "steuer_finanzamt#3": ["geld"], "steuer_finanzamt#4": ["geld"], "steuer_finanzamt#5": ["geld"],
  "altfall_klaerung#1": ["geld", "unumkehrbar"], "altfall_klaerung#2": ["geld", "unumkehrbar"], "altfall_klaerung#3": ["geld", "unumkehrbar"],
  "projekt_wochenstatus#1": ["kunde", "geld"], "projekt_wochenstatus#2": ["kunde", "geld"], "projekt_wochenstatus#3": ["kunde"],
  "neue_baustelle#7": ["kunde"], "jahresabschluss#6": ["signatur", "geld"], "nichtkonformitaet#5": ["kunde"],
};
/** Garde-fous propres à une étape de chaîne (en plus de : non réversible ou « ohne Tür » ⇒ unumkehrbar ; ceux de
 *  l'étape du modèle qu'elle exécute). */
const SCHUTZ_KETTE = {
  "abwesenheit.kundeninformation": ["kunde"],
  "audit_probe.meldung_vorbereiten": ["kunde"],
  "aufnahme.konto_einladen": ["unumkehrbar"],
};

// ------------------------------------------------------------
//  4. LA FONCTION D'UNE ÉTAPE DE CHAÎNE qu'aucun modèle ne décrit : son porteur (`traeger`, sinon `bereich`).
//  Quand le porteur est une Abteilung de l'export, la fonction choisie appartient à cette Abteilung (banc).
//  M9 (01.12, réserve M3) : table DESCRIPTIVE seulement — elle dit à quelle fonction le catalogue RATTACHE une étape
//  de chaîne pour la lire (charge, simulation) ; elle ne route rien, n'adresse aucune cloche et ne décide d'aucun
//  porteur (le porteur réel reste celui de la chaîne : rôle, `tagesbericht_traeger_am` côté serveur).
// ------------------------------------------------------------
export const ROLLE_FUNKTION = Object.freeze({
  einsatzleiter: "einsatzleitung", teamleiter: "einsatzleitung", plan: "einsatzleitung", meldungen: "einsatzleitung",
  verwaltung: "verwaltung", dateien: "verwaltung",
  unterkunft: "rechnung_unterkunft", lnb: "ln_ausgang", material: "material_logistik", fuhrpark: "fuhrpark_uebergabe",
  qm: "qm", projektmanager: "rechnungswesen", master: "buchhaltung",
});

// ------------------------------------------------------------
//  5. LE CATALOGUE
// ------------------------------------------------------------
const vereinigt = (...xs) => SCHUTZ_ARTEN.filter((a) => xs.some((x) => liste(x).includes(a)));

const unterStarts = new Set(DRAHT_VORSCHLAEGE.filter((d) => d.wirkung === "startet" && text(d.von).startsWith("schritt:"))
  .map((d) => text(d.von).slice("schritt:".length)));

function aktionVon({ schutz, ende, startet }) {
  if (schutz.length) return "vorbereiten";
  if (ende) return "schliessen";
  if (startet) return "starten";
  return "weitergeben";
}

function bauen(modelle) {   // M10 (04.12, T13) : les modèles en argument (hier : liste(MODELLE_GEN.modelle) lu ici)
  const zeilen = modelle.map((m) => {
    const f = FUSION[m.id] || null;
    const ketten = f && Array.isArray(f.ketten) ? [...f.ketten] : null;
    const zu = (f && f.zu) || {};
    const zuRueck = new Map(Object.entries(zu).map(([k, nr]) => [nr, k]));
    const letzte = Math.max(0, ...m.schritte.map((s) => s.nr));
    const schritte = m.schritte.map((s) => {
      const key = `${m.id}#${s.nr}`;
      const ks = zuRueck.get(s.nr) || null;
      const [kc, sc] = ks ? ks.split(".") : [null, null];
      const kdef = kc ? KATALOG_KETTEN[kc] : null;
      const kschritt = kdef ? liste(kdef.schritte).find((x) => x.code === sc) : null;
      const bedingung = kschritt && kschritt.bedingungCode ? kschritt.bedingungCode : null;
      const ende = ENDE_FAKT[key] || (bedingung ? `bedingung:${kc}.${bedingung}` : null);
      const schutz = vereinigt(SCHUTZ_ABLAUF[m.id], SCHUTZ_FUNKTION[s.funktion_id], SCHUTZ_SCHRITT[key]);
      return Object.freeze({
        seite: "modell", ablauf: m.id, nr: s.nr, funktion: s.funktion_id, frist: s.frist_werktage,
        ende, aktion: aktionVon({ schutz, ende, startet: unterStarts.has(key) }),
        endSignal: s.nr === letzte ? `ende:${m.id}` : `schritt:${m.id}#${s.nr + 1}`,
        schutz: Object.freeze(schutz), kette: kc, ketteSchritt: sc, bedingung, zu: null,
      });
    });
    const kettenSchritte = [];
    for (const kc of ketten || []) {
      if (GEMEINSAME_KETTEN.has(kc)) continue;   // M9 (01.12, réserve M3) : une chaîne partagée n'est décrite qu'une fois (KATALOG_GEMEINSAM) (hier : copiée dans chaque ligne)
      const kdef = KATALOG_KETTEN[kc];
      const ks = liste(kdef && kdef.schritte);
      ks.forEach((x, i) => {
        const nrZu = Object.prototype.hasOwnProperty.call(zu, `${kc}.${x.code}`) ? zu[`${kc}.${x.code}`] : null;
        const ms = nrZu != null ? schritte.find((s) => s.nr === nrZu) : null;
        const rolle = text(x.traeger) || text(x.bereich);
        const schutz = vereinigt(ms && ms.schutz, SCHUTZ_KETTE[`${kc}.${x.code}`],
          x.umkehrbar === false || x.zielTor === "ohne Tür" || text(x.zielUnumkehrbar) ? ["unumkehrbar"] : []);   // M9 (01.12) : + zielUnumkehrbar (réserve M3 ; hier : ignoré)
        const ende = x.bedingungCode ? `bedingung:${kc}.${x.bedingungCode}` : null;
        kettenSchritte.push(Object.freeze({
          seite: "kette", ablauf: m.id, nr: Number(x.nr) || i + 1,
          funktion: ms ? ms.funktion : (ROLLE_FUNKTION[rolle] || null), frist: ms ? ms.frist : null,
          ende, aktion: aktionVon({ schutz, ende, startet: false }),
          endSignal: null, schutz: Object.freeze(schutz), kette: kc, ketteSchritt: x.code,
          bedingung: x.bedingungCode || null, zu: nrZu, rolle,
        }));
      });
    }
    return Object.freeze({
      id: m.id, modell: m.id, version: m.version, archiviert: m.archiviert, ergaenzung: m.ergaenzung,
      kette: ketten ? Object.freeze(ketten) : null,
      motiv: ketten ? null : (f ? f.motiv : NICHT_IM_PARAGRAPH5),
      fluss: (f && f.fluss) || null, imParagraph5: !!f,
      schritte: Object.freeze(schritte), kettenSchritte: Object.freeze(kettenSchritte),
    });
  });
  return Object.freeze(zeilen);
}

/** Le catalogue : une ligne par Abläuf modèle (48), dans l'ordre des ids. */
export const KATALOG = bauen(liste(MODELLE_GEN.modelle));
// M9 (01.12, réserve M3 : « ersatz_schichten compté 4 fois ») : les étapes d'une chaîne PARTAGÉE par plusieurs lignes
//  ne sont plus recopiées dans chacune ; elles sont décrites UNE fois ici, avec la liste des lignes qui l'utilisent.
const gemeinsamBauen = (katalog) => Object.freeze([...GEMEINSAME_KETTEN].map((kc) => {   // M10 (04.12, T13) : le catalogue en argument (hier : KATALOG)
  const kdef = KATALOG_KETTEN[kc];
  const von = katalog.filter((z) => liste(z.kette).includes(kc)).map((z) => z.id);
  return Object.freeze({
    kette: kc, geteiltVon: Object.freeze(von),
    schritte: Object.freeze(liste(kdef && kdef.schritte).map((x, i) => {
      const rolle = text(x.traeger) || text(x.bereich);
      const schutz = vereinigt(SCHUTZ_KETTE[`${kc}.${x.code}`],
        x.umkehrbar === false || x.zielTor === "ohne Tür" || text(x.zielUnumkehrbar) ? ["unumkehrbar"] : []);
      const ende = x.bedingungCode ? `bedingung:${kc}.${x.bedingungCode}` : null;
      return Object.freeze({ seite: "kette", ablauf: null, nr: Number(x.nr) || i + 1, funktion: ROLLE_FUNKTION[rolle] || null, frist: null,
        ende, aktion: aktionVon({ schutz, ende, startet: false }), endSignal: null, schutz: Object.freeze(schutz),
        kette: kc, ketteSchritt: x.code, bedingung: x.bedingungCode || null, zu: null, rolle, geteilt: true });
    })),
  });
}));
export const KATALOG_GEMEINSAM = gemeinsamBauen(KATALOG);
const NACH_ID = new Map(KATALOG.map((z) => [z.id, z]));

// ------------------------------------------------------------
//  5bis. M10 (04.12, T13) — L'INSTANTANÉ À JOUR (clé client zwilling:katalog_1204, AUS par défaut)
// ------------------------------------------------------------
export const KATALOG_1204_SCHALTER = "zwilling:katalog_1204";
/** La clé : seul « an » allume (absente, « aus », « AN », carte illisible : l'instantané du 28.11). */
export function katalog1204An() {
  try { return schalterAn(KATALOG_1204_SCHALTER) === true; } catch { return false; }
}
const STAND_2811 = Object.freeze({ quelle: "2811", katalog: KATALOG, gemeinsam: KATALOG_GEMEINSAM, nachId: NACH_ID,
  modelle: MODELLE_GEN.modelle, funktionen: MODELLE_GEN.funktionen });
let stand1204 = null;   // construit à la première lecture sous AN, une seule fois
function stand1204Bauen() {
  if (!stand1204) {
    const katalog = bauen(liste(MODELLE_GEN_1204.modelle));
    stand1204 = Object.freeze({ quelle: "1204", katalog, gemeinsam: gemeinsamBauen(katalog), nachId: new Map(katalog.map((z) => [z.id, z])),
      modelle: MODELLE_GEN_1204.modelle, funktionen: MODELLE_GEN_1204.funktionen });
  }
  return stand1204;
}
const stand = () => (katalog1204An() ? stand1204Bauen() : STAND_2811);
/** Le catalogue que lisent les lectures ci-dessous : celui du 28.11 (AUS), ou celui du 04.12 (AN). */
export function katalogAktuell() { return stand().katalog; }
/** Les étapes partagées du catalogue lu (KATALOG_GEMEINSAM sous AUS). */
export function katalogGemeinsamAktuell() { return stand().gemeinsam; }
/** D'où vient le catalogue lu : « 2811 » ou « 1204 ». */
export function katalogQuelle() { return stand().quelle; }
/** Vrai dès que le catalogue 1204 a été construit (banc : il ne l'est jamais sous AUS). */
export function katalog1204Gebaut() { return stand1204 !== null; }

// ------------------------------------------------------------
//  6. LA LECTURE (pure)
// ------------------------------------------------------------

/** La ligne du catalogue d'un Ablauf modèle, ou null. */
export function katalogEintrag(id) { return stand().nachId.get(text(id)) || null; }   // M10 (04.12, T13) : le catalogue lu (hier : NACH_ID du 28.11)

/** Toutes les étapes d'une ligne dans la forme unique : celles du modèle, puis celles de ses chaînes. [] si inconnue. */
export function katalogSchritte(id) {
  const z = katalogEintrag(id);
  return z ? [...z.schritte, ...z.kettenSchritte] : jumeauKatalogSchritte(id);   // ADAPT JUMEAU 16.12 lot 3 : id inconnu → étapes du nouveau catalogue sous concept:jumeau_ablaeufe_1216 (AUS : [], comme hier)
}

/** Le niveau maximal d'une étape : 1 dès qu'un garde-fou §7 est touché, sinon 3. */
export function niveauMax(schritt) {
  if (leserAn()) return katalogNiveauMax(schritt);   // VERNETZUNG V2 (17.12) : le plafond du lecteur unique (= constantes tant que V3 est AUS)
  return liste(schritt && schritt.schutz).length ? NIVEAU_SCHUTZ_MAX : NIVEAU_MAX;
}

/** Le niveau par défaut (Q-A) : celui du geste automatique, plafonné par le garde-fou. Geste inconnu : 1. */
export function niveauDefaut(schritt) {
  const a = schritt && Object.prototype.hasOwnProperty.call(AKTION, schritt.aktion) ? AKTION[schritt.aktion] : 1;
  return Math.min(a, niveauMax(schritt));
}

/** Les chaînes qui exécutent un Ablauf (lecture seule) : { ketten, motiv } ; ketten null quand aucune. */
export function katalogKette(id) {
  const z = katalogEintrag(id);
  if (!z) return { ketten: null, motiv: "unbekannt" };
  return { ketten: z.kette ? [...z.kette] : null, motiv: z.motiv };
}

/** Les liens « ergaenzt » (Ablauf → chaîne) du catalogue, dans la forme des `verknuepfungen` de netzBauen. */
export function katalogVerknuepfungen() {
  return stand().katalog.flatMap((z) => (z.kette || []).map((k) => ({ art: "ergaenzt", von: z.id, nach: k, notiz: "katalog" })));   // M10 (04.12, T13) : le catalogue lu (hier : KATALOG)
}

/**
 * Le contrôle du catalogue. Rend { ok, fehler: [{ code, ref }], hinweise: [{ code, ref }] }.
 * Sources par défaut : l'instantané des modèles et les définitions des chaînes ; on peut en passer d'autres
 * (`modelle`, `funktionen`, `ketten`) pour juger le même catalogue contre une autre lecture.
 * M10 (04.12, T13) : les défauts sont ceux du catalogue LU (28.11 sous AUS, 04.12 sous AN) ; un argument passé est gardé tel quel.
 */
export function katalogPruefen(arg = {}) {
  const st = stand();
  const { katalog = st.katalog, modelle = st.modelle, funktionen = st.funktionen, ketten = KATALOG_KETTEN } = arg;
  const gemeinsam = katalog === KATALOG ? KATALOG_GEMEINSAM : (stand1204 && katalog === stand1204.katalog ? stand1204.gemeinsam : []);
  const fehler = []; const hinweise = [];
  const ids = liste(katalog).map((z) => z.id);
  const modellIds = new Set(liste(modelle).map((m) => m.id));
  const funktionIds = new Set(liste(funktionen).map((f) => f.id));
  const doppelt = ids.filter((x, i) => ids.indexOf(x) !== i);
  for (const d of new Set(doppelt)) fehler.push({ code: "id_doppelt", ref: d });
  for (const id of modellIds) if (!ids.includes(id)) fehler.push({ code: "modell_ohne_zeile", ref: id });
  for (const z of liste(katalog)) {
    if (!modellIds.has(z.modell)) fehler.push({ code: "modell_unbekannt", ref: z.id });
    if (z.kette === null) hinweise.push({ code: "ohne_kette", ref: z.id, motiv: z.motiv });
    for (const k of liste(z.kette)) if (!ketten || !ketten[k]) fehler.push({ code: "kette_unbekannt", ref: `${z.id}:${k}` });
    for (const s of [...liste(z.schritte), ...liste(z.kettenSchritte)]) {
      const ref = `${z.id}#${s.seite}:${s.kette ? s.kette + "." : ""}${s.seite === "kette" ? s.ketteSchritt : s.nr}`;
      if (!funktionIds.has(s.funktion)) fehler.push({ code: "funktion_unbekannt", ref });
      if (s.frist === null || s.frist === undefined) hinweise.push({ code: "ohne_frist", ref });
      else if (!Number.isInteger(s.frist) || s.frist < 0) fehler.push({ code: "frist_ungueltig", ref });
      if (!Object.prototype.hasOwnProperty.call(AKTION, s.aktion)) fehler.push({ code: "aktion_unbekannt", ref });
      for (const a of liste(s.schutz)) if (!SCHUTZ_ARTEN.includes(a)) fehler.push({ code: "schutz_unbekannt", ref });
      if (liste(s.schutz).length && (niveauDefaut(s) > NIVEAU_SCHUTZ_MAX || niveauMax(s) > NIVEAU_SCHUTZ_MAX)) fehler.push({ code: "schutz_ueber_1", ref });
      if (s.ende !== null && !/^(glocke|regel|ereignis|bedingung):[a-z0-9_.]+$/.test(text(s.ende))) fehler.push({ code: "ende_kein_schluessel", ref });
    }
  }
  // M9 (01.12) : les étapes partagées sont jugées une fois ; une chaîne rattachée à aucune ligne se dit (hinweis)
  for (const g of liste(gemeinsam)) for (const s of liste(g.schritte)) {   // M10 (04.12, T13) : celles du catalogue jugé (hier : katalog === KATALOG ? KATALOG_GEMEINSAM : [])
    const ref = `gemeinsam:${g.kette}.${s.ketteSchritt}`;
    if (!funktionIds.has(s.funktion)) fehler.push({ code: "funktion_unbekannt", ref });
    if (!Object.prototype.hasOwnProperty.call(AKTION, s.aktion)) fehler.push({ code: "aktion_unbekannt", ref });
  }
  const benutzt = new Set(liste(katalog).flatMap((z) => liste(z.kette)));
  for (const k of Object.keys(ketten || {})) if (!benutzt.has(k)) hinweise.push({ code: "kette_ohne_zeile", ref: k });
  return { ok: fehler.length === 0, fehler, hinweise };
}
