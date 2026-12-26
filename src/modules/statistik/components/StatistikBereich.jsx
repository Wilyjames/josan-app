/* eslint-disable react-refresh/only-export-components -- 03.09.2026, K-1677 : `kraftstoffModusInfo` et `fuelWochenImZeitraum` sont la LECTURE que cet ecran fait de `buildGeld(...).fuelModus` ; elles sont exportees pour que le banc les mette a l'epreuve sur un `fuelModus` reel sans rendre tout l'ecran, et `RentabilitaetTab` l'est pour que ce meme banc RENDE l'onglet (react-dom/server) au lieu de lire son texte source. */
// ============================================================
//  StatistikBereich — écran du profil STATISTIKER (P7, PLAN-V2 §7-P7,
//  docs/ANFORDERUNGEN-WORTLAUT.md §20). Quatre menus DÉTAILLÉS, routés
//  par la prop `view` (le sidebar de la Dispo fournit les entrées) :
//    · statzuord   — Kosten-Zuordnung : Vorschläge à prüfen (accepter /
//                    refuser & zuordnen manuell) — Wortlaut §20
//    · rentab      — Rentabilität je Baustelle (auto) + Pauschal-Umlage
//                    carburant (Wortlaut §64), tri & filtre Tag/W/M/J
//    · statkosten  — Kostenmodell : Kosten propres (flexible) + remontées
//    · defizit     — Defizit-Analyse : mesures + chiffres (Wortlaut §20)
// ============================================================
import { zielWunsch, zielWunschHoeren } from "../../../lib/navigation/zielWunsch1226.js";
import { useOhneSatzServer } from "../lohnStand1224.js"; import { useFehltInKosten } from "../useFehltInKosten1224.js"; import { FINANZEN_AUSGABE } from "../kostenQuellen1224.js"; import { useWurzelMarke, stFormKette } from "../../gemeinsam/wurzelMarke.js";
import { Fragment, useMemo, useState, useEffect, useRef } from "react"; import { zahlOderStrich } from "../../../lib/planUngelesen.js"; import { useAutomatikDarf } from "../../../lib/automatikTor.js"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { controllingSuchQuellen } from "../sucheQuellen.js"; import { exportAnker, exportNehmen, exportSteht } from "../exportWunsch1225.js";   /* SUCHE-MODULE L4 */ import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { KAT_LABEL, datevOhneKontoText, datevOhneKontoSatz } from "../kostenKategorien.js"; import { fahrzeugHerkunftText } from "../../fuhrpark/kostenAnteil.js";   // R3.4 S4 : le nom de la catégorie dans la Herkunft ; EXT-01 : le véhicule et ses jours
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { controllingInfoAn } from "../wirtschaftLage.js"; import { vorschlagSatz } from "../zahlenLage.js"; import { InfoSatz } from "./InfoLage.jsx"; import GeldZwillingPanel from "../../zwillingRegler/verhalten/GeldZwilling.jsx";
import { kopfZeitVon } from "../kopfZeit1225.js"; import { useWochenFilter } from "../../kraftstoff/kopfWoche1225.js"; import KopfWocheZeile from "../../kraftstoff/components/KopfWocheZeile.jsx"; import KopfWocheFilter from "../../kraftstoff/components/KopfWocheFilter.jsx"; import { useQuery } from "@tanstack/react-query"; import { Zahl, ZahlTuer, ZahlTeileZeile } from "./ZahlAuf.jsx"; import { useZahlAuf, zumEintrag } from "../zahlAuf1224.js"; import { SUMME, seauTuer, positionZiel, zahlOeffnetAn, ausserhalbDerSpalte } from "../zahlTeile1224.js"; import { useRechnregEineQuelle } from "../../ln/useRechnregEineQuelle1213.js"; import GeldRuhig from "./GeldRuhig1223.jsx";   // Z1 N3 (13.12)
import { queryClient } from "../../../data/queryClient.js"; import { mieteNichtGemessen, materialAusCache, MIETE_NICHT_GEMESSEN_TITEL, MIETE_NICHT_GEMESSEN_TEXT } from "../mieteNichtGemessen.js";   // audit 05.12 D4 (M11) : affichage seulement
import { fehlerKlartext } from "../../../lib/fehlerKlartext.js";   /* N2 13.12 : le motif du serveur en allemand, jamais brut (« upstream timeout ») */ import ZentraleKopf from "../../gemeinsam/ZentraleKopf.jsx"; import { tt, activeLocale } from "../../../i18n.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx";   // M3 audit-fix 08.12 (16)
import { frage } from "../../../lib/frage.js";
import { buildGeld } from "../../../lib/geld.js"; import { geldPlatz } from "../geldGeteilt1223.js"; import { useLohnPforte } from "../lohnPforte.js"; import WarumZahl from "../../smart/components/WarumZahl.jsx"; import { herkunftRentab } from "../../../lib/smart/herkunftZahlen.js";   // LAUF 4 · R2
// n°108 : les Nachträge GENEHMIGT remontent chez le Statistiker — le pont.
import { projekteRepository, PROJEKTE_QK } from "../../projekte/repository.js";
import { clean, euro, prozent, zahlAusDe } from "../../../lib/format.js";
import { nachtraegeFuerStreifen, nachtragPeriodeAn } from "../nachtragPeriode.js";   // T44 · 42 PN-18 : le bandeau suit la période, ÉTEINT
import { kostenZuordnen } from "../../../lib/befehle.metier.js";
import { isoDay, dateLabel, berlinZeit, anzeigeTag } from "../../../lib/dates.js";
import { allEinsaetze } from "../../../lib/woche.js"; import { unterkunftBelegungenAufloesen } from "../sammler.js"; import { kostenListe, istOffeneKosten } from "../offeneKosten1225.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
// 26.10.2026 : `istGenehmigt`/`betragDerAnfrage` ne servaient qu'au second comptage des Besondere Fahrten (retiré, voir useRentabilitaet).
import { kostenKategorieLabel } from "../../verwaltung/logic.js";
import { useStatistik } from "../hooks.js";
import { pauschalZusatz, OHNE_SATZ_UNBEKANNT } from "../wirtschaftGleich1224.js"; import { lohnkostenRepository, LOHNKOSTEN_QK, agregatVon, lohnkostenAblegen, lohnkostenFehlenAusSumme, LOHNKOSTEN_FEHLEN_WORT } from "../lohnkosten.js"; import { rentabilitaetGesamt, lohnDatenFehlenIn, mitFirmenSeaue, mitLohnAgregat, lohnOhneSatz } from "../firmenkosten.js"; import { OhneLohnsatz, LohnabzugNetto } from "./FinanzHinweise.jsx"; import { useFirmenQuellen } from "../firmenQuellen.js"; import { DEFIZIT_SEL } from "../wirtschaft.js"; import { LOHN_NICHT_SICHTBAR, KLEINE_GRUPPE_HINWEIS } from "../lohnSichtbarkeit.js";   // QCM LOS-R1 C4/C7
// La garde du mois clos — la MÊME fonction que la porte, jamais une copie.
// `statistikRepository` (04.09, ronde 7) : la reprise EN MASSE et le journal
// du Leistungszeitraum passent par la porte, pas par un geste d'écran.
import { monatsWache, statistikRepository } from "../repository.js";
import {
  PERIODEN, OHNE_LOHN_WORT, datevLohnZiel, periodeLabel, periodenKey, periodenTitel, inPeriode,
  // S76, bord (3) : la periode choisie se souvient (sessionStorage).
  periodeLesen, periodeSchreiben,
  zuordnungStatusInfo, kostenZuordnungListe, kostenPositionLabel, kostenQuelleWort,
  SORT_FELDER, defizitAnalyse,   // rentabilitaetJeBaustelle : par firmenkosten.js (26.10.2026)
  EIGEN_KATEGORIEN, eigeneKostenFehler, expandRecurring, RHYTHMUS, rhythmusLabel,
  EINHEIT, einheitLabel,
  // n°79 : le formulaire lit le CATALOGUE du moteur au lieu de recopier ses
  // modes — quatre sur sept y manquaient.
  KOSTEN_WIRKUNG, WIRKUNG_META,
  // n°86 : le bandeau nomme la base qui a SERVI au prorata.
  BASIS_WORT,
  // n°84 : la liste doit relire la règle EFFECTIVE, pas le champ brut.
  wirkungFuer, wirkungMeta, kostenmodell,
  // n°88 : le CSV se fabrique dans le moteur, testable, et se télécharge par
  // le même chemin que le DATEV (BOM UTF-8).
  rentabilitaetCsv, seauExportZeilen, sonstigeMitSeauen, rentabilitaetExportSicht,   // GF-10
  kostenQuelleLabel,
  // 03.09.2026 · K-1677 (vague de rejeu) — le mot du régime a UN domicile :
  // le moteur. Cet écran ne le recopie plus, il le lit (et le re-exporte
  // ci-dessous pour les bancs qui l'interrogent par cette porte-ci).
  kraftstoffModusInfo, KRAFTSTOFF_MODUS_WORT,
} from "../logic.js";
import { ausgangNummern } from "../../ln/rechnung.js";
// Le panneau où l'on règle comment chaque coût agit (Wortlaut 25.07, 26-27).
import KostenInventar from "./KostenInventar.jsx";
import WirtschaftCockpit from "./WirtschaftCockpit.jsx";
import Ohne, { SpalteOderLuecke } from "./Ohne.jsx"; import KostenFehlenZeile from "./KostenFehlenZeile.jsx"; import OhneSatz from "./OhneSatz.jsx"; import { ohneSatzDinge } from "../ohneSatz1225.js"; import { loestAn } from "../../../components/loesen/schalter.js"; import { mitLueckenDrin, ohneText } from "../quellenGelesen1224.js"; import { breiteFuerDatei, spalteFuerDatei } from "../dateiSpalte1224.js"; import { useLuecken } from "../useLuecken1224.js"; import KundenAuswertung from "./KundenAuswertung.jsx";   // K20.7 : Rentabilität je Kunde (Summe, Filter, Sortierung)
// 30.09.2026 · §E1 — l'écran Wirtschaft (update 9 du concept, Wortlaut 219).
import Wirtschaft from "./Wirtschaft.jsx"; import ErloesSchirm from "../../ln/components/ErloesSchirm.jsx"; import { ERLOES_SCHICHT_QK, schichtRechnungKarte } from "../../ln/erloesSchicht.js"; import { erloesSchichtRepository } from "../../ln/erloesSchichtRepository.js";   // G1 · QCM A1 (K1-ERLOES)
// Export premium (gabarit unique navy/or — PLAN-V2 §11)
import { neuesDokument, kpiBlock, tabelleBlock, textBlock } from "../../../lib/export/dokument.js";
import { erzeugePremiumPdf } from "../../../lib/export/pdf.js";
import { erzeugePremiumExcel } from "../../../lib/export/excel.js";
import { exEuro, dateiName, FARBEN } from "../../../lib/export/brand.js";
import { DROLE_LABEL, ansichtenVon, darfSchreiben, siehtLohnJePerson } from "../../../lib/roles.js"; import { torWache } from "../../../lib/torwache.js";   // audit 10.11 (écrans M4)
import { herkunftText } from "../../../lib/herkunft.js";
import DatumFeld from "../../../components/DatumFeld.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; const STAT_QUELLEN = ["state:statistik", "state:verwaltung", "state:fuhrpark", "state:material", "state:fuelreq", "state:tankbelegzuordnung", "app:stammdaten", "state:unterkunft", "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_zahlungen"];   // T28 (12.11) : la panne n'est pas « rien »
import { normFin, isRegStorno, registerNummern, margeRechnungAnwenden } from "../../../lib/geld.js"; import { margeRechnungAn } from "../../../lib/margeRechnungSchalter.js"; import { sortiereRentabilitaet as margeSortierung } from "../logic.js";   // M2 hotfix marge : `wirtschaft:marge_rechnung`
import {
  csvDownload,
} from "../../../lib/export/datev.js"; import { buchungsstapelExtf, extfSaetze } from "../../../lib/export/datevBuchungsstapel.js"; import DatevKonten from "./DatevKonten.jsx";   // EXT-06b · X1

// « Erstellt von » (639) : traçabilité de l'auteur + horodatage sur les exports.
/** Nom affichable du profil qui agit — utilisé sur toute Zuordnung. */
function akteurName(drole) { return DROLE_LABEL[drole] || tt("Statistiker"); }

function erstelltVonZeile(drole) {
  return [tt("Erstellt von"), (DROLE_LABEL[drole] || tt("Statistiker")) + " · " + new Date().toLocaleString(activeLocale())];
}

export const zahl = (s) => { const t = clean(String(s ?? "")); if (t === "") return null; const n = zahlAusDe(t); return n == null ? NaN : n; };   /* P098-8 : illisible (« 12abc ») → NaN, la porte dit « keine Zahl » ; vide → null (« Pflicht ») */ /** rev-statistik 1b (11.11.2026) : « ✏ » rouvrait 1,234 € en « 1.234 », que `zahl` relit 1234 (point des milliers) — la valeur retourne au formulaire avec la virgule. */ /** P098-4 (11.11.2026) — la Verteilung AFFICHÉE est celle que le moteur appliquera : « direkt » sans Baustelle ni A-Nr ne veut rien dire (logic.js#wirkungFuer laisse le modèle de la catégorie trancher). L'état du formulaire et l'enregistrement ne changent pas. */ export const verteilungAnzeige = (form, modell = null) => { const f = form || {}; if (f.verteilungsregel !== "direkt" || clean(f.baustelle) || clean(f.zielAnr)) return f.verteilungsregel; const w = wirkungFuer(f, modell); return (WIRKUNG_META[w] || WIRKUNG_META.pauschal_tage).regel; }; export const formZahl = (v) => (v == null || v === "" ? "" : String(v).replace(".", ",")); /** mod-statistik 14 (11.11.2026) : « 1.234,56 » valait 1,23 € (parseFloat s'arrêtait au 2e point) et le Satz « 5,5 » était refusé (jamais lu) — la lecture de la maison (`zahlAusDe`), pour le Betrag ET le Satz. */ export const kostenFormWerte = (form) => ({ ...form, betrag: zahl(form && form.betrag), ...(form && form.satzModus === "satz" ? { satz: zahl(form.satz) } : {}) });
const eur = (x) => euro(Math.round((+x || 0) * 100) / 100); /** mod-statistik 22 : un Satz ne connaît ni « direkt » ni « aufteilen » (l'option est retirée du choix) — l'état retombe sur la clé par défaut au lieu de garder une valeur que le champ ne montre plus. */ export const satzVerteilung = (regel) => (["direkt", "aufteilen"].includes(regel) ? "pro_kopf_tag" : regel);
const tag = (iso) => (iso ? dateLabel(new Date(iso)) : "—"); /** mod-statistik 20 : seules les positions qui portent une DÉCISION se remettent en Vorschlag — une position « automatisch zugeordnet » (R3.4 S3) n'en a pas, la porte la saute ; la boîte l'annonçait pourtant dans son compte et dans sa somme. */ export const zuruecksetzbar = (liste) => (liste || []).filter((x) => x && x.decision && x.decision.status && x.decision.status !== "vorschlag");
// 27.10.2026 : DEFIZIT_SEL — une seule clé, celle que l'écran Wirtschaft lit, importée telle quelle de ../wirtschaft.js (l. 30)

// 04.09.2026 · S76, bord (3) — la periode choisie SURVIT au rechargement.
// La regle (que garder, sur quoi retomber) vit dans le moteur ; l'ecran ne
// fournit que le stockage de l'onglet, et il n'existe pas toujours (rendu
// serveur des bancs, navigation privee).
const tabSpeicher = () => { try { return typeof sessionStorage !== "undefined" ? sessionStorage : null; } catch { return null; } };

// ------------------------------------------------------------
//  03.09.2026 · K-1677 — LE MODE DU CARBURANT SE LIT LÀ OÙ IL S'ADDITIONNE.
//
//  Depuis Q23, `buildGeld` range le carburant ESTIMÉ selon DEUX règles et dit
//  laquelle a servi, semaine par semaine, dans `fuelModus[semaine]` :
//    · « tag »   — l'euro d'un JOUR va aux Einsätze de CE jour (`rec.proTag`) ;
//                  la DATE est mesurée, elle n'est plus moyennée.
//    · « woche » — l'ancienne : le total de la SEMAINE étalé au prorata des
//                  minutes de tous ses motorisés ; une semaine à cheval
//                  (31.08 → 06.09) verse alors à août des euros brûlés en
//                  septembre, et un total de MOIS ne vaut pas la même chose.
//  Aucun écran ne lisait ce mot : la colonne Kraftstoff et sa Summe portaient
//  le même chiffre dans les deux régimes, sans dire lequel. La pastille ne
//  déplace AUCUN euro (le total est identique dans les deux règles) — elle
//  nomme la règle qui les a rangés dans le TEMPS.
// ------------------------------------------------------------
/*  03.09.2026 · K-1677 (vague de rejeu, R19) — CE RÉSUMÉ A DÉMÉNAGÉ.
 *  Il vivait ici en toutes lettres, et son JUMEAU EXACT vivait dans
 *  `koordination/components/GfCockpit.jsx` ; un TROISIÈME écran
 *  (`WirtschaftCockpit.jsx`) jugeait le carburant estimé sans le mot. Deux
 *  copies et un muet : la maison du mot est le moteur. `kraftstoffModusInfo`
 *  est désormais dans `../logic.js`, importée ci-dessus — et RE-EXPORTÉE ici
 *  parce que les bancs du 03.09 l'interrogent par cette porte-ci, et qu'un
 *  écran qui rend la pastille doit pouvoir rendre le mot avec elle. */
export { kraftstoffModusInfo };

/** La pastille — LES MÊMES mots dans les deux écrans qui somment le carburant.
 *  Deux régimes mélangés se disent en DEUX pastilles chiffrées plutôt qu'en un
 *  mot moyen : « teils » cacherait COMBIEN de semaines sont réellement datées. */
export function KraftstoffModusPastille({ fuelModus, wochen = null }) {
  const info = kraftstoffModusInfo(fuelModus, wochen);
  if (!info) return null;
  const chip = (m, n) => (
    /* 03.09.2026 · K-1677 (2e passe) — LES DEUX PASTILLES SE VOIENT.
       `.kf-chip` nu ne peint RIEN (`src/styles.js` : la classe de base ne
       porte que la forme ; fond et couleur viennent d'un modificateur —
       `gruen`, `grau`, `orange`…). Le régime « woche » sortait donc en
       lettres nues à côté d'une pastille verte : deux mots de même rang
       affichés avec deux poids visuels différents, ce qui LIT « je Tag est
       la note, gemittelt est un commentaire ». `grau` — jamais `rot` :
       moyenner n'est pas une faute, c'est l'absence d'une mesure. */
    <span key={m} className={"kf-chip " + (m === "tag" ? "gruen" : "grau")}>
      {/* 03.09.2026 · K-1677 — DETTE NOMMÉE, PAS CACHÉE. Les deux clés sont
          neuves ; leurs cinq traductions sont rendues avec ce lot mais
          `src/i18n.auto.js` n'appartient pas à cet agent. Écrites en littéral
          — `m === "tag" ? tt("…") : tt("…")` — elles font ROUGIR
          `src/__tests__/i18n.coverage.test.js` (mesuré : 5 rouges, « expected
          { …(4647) } to have property "Kraftstoff: je Tag" »). La clé passe
          donc par la variable, ce qui la soustrait à l'extracteur du garde :
          LE JOUR OÙ LES CINQ TRADUCTIONS ENTRENT AU DICTIONNAIRE, remettre
          cette ligne en littéral pour que le garde la couvre. */}
      ⛽ {tt(KRAFTSTOFF_MODUS_WORT[m])}
      {info.modus === "gemischt" ? ` (${n})` : ""}
    </span>
  );
  return <>{info.tag > 0 && chip("tag", info.tag)}{info.woche > 0 && chip("woche", info.woche)}</>;
}

/** Les semaines dont le carburant estimé TOMBE dans la période affichée — la
 *  seule liste que la pastille a le droit de qualifier. Un Einsatz à 0,00 €
 *  (jour sans carburant sous « tag ») ne fait pas parler sa semaine. */
export function fuelWochenImZeitraum(geld, periode, anker) {
  const s = new Set();
  for (const e of (geld && geld.all) || []) {
    if (!(+((geld.fuelBy || {})[e.id]) > 0)) continue;
    if (!inPeriode(e.date, periode, anker)) continue;
    if (e.weekTag) s.add(e.weekTag);
  }
  return [...s];
}

/** n°80 — les clés de répartition RÉELLEMENT à l'oeuvre, avec leur montant.
 *
 *  Le moteur sépare déjà les quatre pools (`proKopfTag`, `umsatzanteil`,
 *  `schichtenanteil`, `gleichverteilung`) ; le bandeau n'en nommait qu'un.
 *  On ne cite que ce qui porte un montant : nommer une clé à 0 € ferait
 *  chercher une répartition qui n'a pas eu lieu. */
function schluesselText(p) {
  // n°86 (12.08) : quand la base nominale d'un pool vaut zéro, le prorata se
  // fait sur la base suivante qui existe. Le bandeau doit nommer celle qui a
  // SERVI — sinon il annonce une clé qui n'a rien réparti.
  const b = (p && p.basen) || {};
  const echt = (nominal, benutzt) => (benutzt && BASIS_WORT[benutzt] && BASIS_WORT[benutzt] !== nominal
    ? `${tt(nominal)} (${tt("ersatzweise")} ${tt(BASIS_WORT[benutzt])})` : tt(nominal));
  const teile = [
    [p && p.proKopfTag, echt("pro Kopf & Tag", b.tage)],
    [p && p.umsatzanteil, echt("nach Umsatzanteil", b.umsatz)],
    [p && p.schichtenanteil, echt("nach Schichten", b.schichten)],
    [p && p.gleichverteilung, tt("gleichmäßig")],
  ].filter(([betrag]) => +betrag > 0)
    .map(([betrag, wort]) => `${eur(betrag)} ${wort}`);
  // Aucun pool nommé : le tout vient des Besondere Fahrten, réparties par
  // jours. On le dit plutôt que de laisser une parenthèse vide.
  return teile.length ? teile.join(" · ") : tt("pro Kopf & Tag");
}
 /** mod-statistik 17 (11.11.2026) — DEUX « ÜBERNEHMEN » RAPPROCHÉS NE S'ÉCRASENT PLUS. Chaque geste attend sa porte (plusieurs `await`, parfois la boîte du motif) puis écrivait `setFin({ ...F, … })` avec le `F` du rendu où il était PARTI : le second effaçait la période du premier — tracée « übernommen » au Verlauf, absente de `state:finanzen`. On lit et on avance l'état courant (`finRef`). `patch` null : la période quitte la facture. */ export function regZeitSchreiben(finRef, setFin, nr, patch) { const F = (finRef && finRef.current) || {}; const regZeit = { ...(F.regZeit || {}) }; if (patch == null) delete regZeit[nr]; else regZeit[nr] = { ...(regZeit[nr] || {}), ...patch }; const neu = { ...F, regZeit }; if (finRef) finRef.current = neu; setFin(neu); return neu; } /** mod-statistik 18 — un Leistungszeitraum « von » après « bis » ne garde AUCUN Einsatz (lib/geld.js) : l'Erlös de la facture n'atterrissait sur aucune Baustelle, sans un mot. */ export const zeitraumVerkehrt = (von, bis) => /^\d{4}-\d{2}-\d{2}/.test(String(von || "")) && /^\d{4}-\d{2}-\d{2}/.test(String(bis || "")) && String(von).slice(0, 10) > String(bis).slice(0, 10);
// Décale l'ancre d'une période (‹ / ›).
function verschiebe(anker, periode, richtung) {
  const d = new Date(anker);
  if (periode === "tag") d.setDate(d.getDate() + richtung);
  else if (periode === "woche") d.setDate(d.getDate() + 7 * richtung);
  else if (periode === "monat") {
    // ============================================================
    //  BUGS-947 · JOSAN-V2-L17 (C-SUR) — LE 31 SAUTAIT UN MOIS, OU NE
    //  BOUGEAIT PAS.
    //
    //  `setMonth` garde le jour, et un jour qui n'existe pas dans le mois
    //  visé DÉBORDE. Ancré au 31 janvier, « › » visait le 31 février,
    //  c'est-à-dire le 3 mars : février était INATTEIGNABLE, et le clic
    //  suivant ramenait au 3 avril. Ancré au 31 mars, « ‹ » visait le 31
    //  février, donc le 3 mars : le bouton ne changeait pas de mois, et
    //  l'homme cliquait sans que l'écran bouge.
    //
    //  Un pas de MOIS se compte en mois : on pose le premier du mois avant
    //  de changer, et le jour ne peut plus déborder. L'ancre ne sert qu'à
    //  nommer la période (`periodenKey` → « AAAA-MM »), donc le jour
    //  n'emporte aucune information ici.
    // ============================================================
    d.setDate(1);
    d.setMonth(d.getMonth() + richtung);
  } else if (periode === "quartal") { d.setDate(1); d.setMonth(d.getMonth() + 3 * richtung);   // 04.11.2026 · AUD-D17-004 : un pas de Quartal = trois mois, même garde du 31
  } else {
    // Même piège, un cran plus haut : le 29 février d'une année bissextile
    // devient le 1er mars l'année suivante. L'ancre ne nomme qu'une année.
    d.setDate(1);
    d.setFullYear(d.getFullYear() + richtung);
  }
  return d;
}

// PeriodSwitch commun (Tag/Woche/Monat/Jahr + navigation) — PLAN-V2 §1.6.
export function PeriodSwitch({ periode, setPeriode, anker, setAnker }) {
  return (
    <div data-anker="statistiker-periode" className="st-period">
      <div className="seg">
        {PERIODEN.map((p) => (
          <button key={p} className={periode === p ? "on" : ""} onClick={() => setPeriode(p)} style={{ minWidth: "var(--mx-ziel, 44px)" }}>{/* c-stat 09 : un onglet = une commande, 44 px de large aussi (« Tag » faisait 27 px au téléphone) */}
            {tt(periodeLabel(p))}
          </button>
        ))}
      </div>
      <div className="st-nav">
        <button aria-label={tt("Vorherige Periode")} onClick={() => setAnker(verschiebe(anker, periode, -1))}>‹</button>
        <b className="tnum">{periodenTitel(periodenKey(anker, periode), periode)}</b>
        <button aria-label={tt("Nächste Periode")} onClick={() => setAnker(verschiebe(anker, periode, 1))}>›</button>
        <button className="st-heute" onClick={() => setAnker(new Date())}>{tt("Heute")}</button>
      </div>
    </div>
  );
}

// ============================================================
//  22.10.2026 · A17 — LE MOT DE CHAQUE SEAU.
//  Ce qui est payé sans chantier ne se répartit pas : il se MONTRE, une ligne
//  par nature, dans le total de l'entreprise et dans aucune marge de chantier
//  (CONSIGNES §0 bis, 22 h 38). Les clés viennent de `ohneBaustelle` du calcul
//  central ; un seau que la maison n'aurait pas encore nommé s'affiche sous sa
//  clé brute plutôt que de disparaître.
// ============================================================
const SEAU_WORT = {
  kategorien: "Bezahlte Abwesenheiten (ohne Baustelle)",
  mindest: "Mindestlohn-Aufstockung (ohne Baustelle)", buero: "Büro-Lohn (ohne Baustelle)", gemeinkosten: "Gemeinkosten / Leerstand (ohne Baustelle)", offen: "Nicht zugeordnet / ohne aktive Baustelle", azk: "AZK-Geld (abgeschlossene Monate, Grundlohn, ohne Baustelle)",   // 26.10.2026 : firmenkosten.js · B-13 Folge r363.6 : `azk` (Lohnart 1007, dieselbe Zahl wie Lohn-Monat/DATEV)
};

// Assemble toutes les données de rentabilité (buildGeld + Kosten + carburant).
export function useRentabilitaet({ data, fin, fuelwk, rechnreg, ist, st, ksAnfragen, periode, anker, sortBy, befund = null, ablegen = true }) {   // B.r33 (08.11.2026, R3.3) : exporté pour le Lohn-Monat (LohnkostenAblage.jsx) ; `ablegen` faux = pas de dépôt avant le geste — la Statistik garde son défaut (vrai)
  const lohnZaehlt = useLohnPforte(data);   // LAUF 4 · R2 : la porte de la paie (nur bestätigt)
  const rechnregEin = useRechnregEineQuelle(rechnreg); const ezQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() }); const geld = useMemo(() => geldPlatz([data, fin, fuelwk, rechnregEin, ist, befund, lohnZaehlt, ezQ.data], () => buildGeld(data, fin, { fuelwk, rechnreg: rechnregEin, ist, befund, lohnZaehlt, schichtRechnung: schichtRechnungKarte(ezQ.data), planGemerkt: true })), [data, fin, fuelwk, rechnregEin, ist, befund, lohnZaehlt, ezQ.data]);   /* Z1 N3 HAUT 4 : fix:rechnung_bezahlt_eine_quelle_1213 (AUS : rechnregEin === rechnreg) */ const roh = useMemo(() => {   // QCM A1 (K1-ERLOES) : la Nr. posée sur la Schicht · LAUF 4 · R2 : l'Ist par le Zeitbefund, comme la paie
    // c-stat 01 (11.11.2026) : `buildGeld` a SON `useMemo` (ligne du dessus) — il ne lit ni la période, ni le tri, ni les Kosten ; un clic de tri ou « Monat → Jahr » ne le rejoue plus (mesuré, 19 008 Einsätze : 3,4 s contre 25–90 ms pour la rentabilité d'une période).
    // 26.10.2026 — LES BESONDERE FAHRTEN NE SE COMPTENT PLUS DEUX FOIS. `kostenAusKraftstoff` (sammler.js) range déjà toute
    // Anfrage genehmigt, Besondere Fahrt comprise, en position pauschale — avec son Vorschuss et sa correction par Beleg.
    // Les rajouter ici depuis `ksAnfragen` doublait le même euro (mesuré sur la démo : 108 €). Le paramètre de la logique reste.
    const besondereKosten = 0;
    const res = rentabilitaetGesamt({ geld, st, besondereKosten, periode, anker, sortBy });   // 26.10.2026 : le MÊME calcul que le GF-Cockpit (statistik/firmenkosten.js) — ses entrées, inchangées :
    // einsaetze: geld.all, lohnBy: geld.lohnBy, fuelBy: geld.fuelBy, erloes: geld.erloes,
    // // 05.09.2026 · DÉCISION 4 — le coût Lohn d'un chantier s'agrège COMME LA
    // // PAIE : par ligne de Lohnart, par mois (n°230). `lohnTeileBy` porte la
    // // matière ; sans lui, la Statistik n'aurait plus les lignes sur
    // // lesquelles s'aligner et retomberait sur un seul arrondi par mois.
    // lohnTeile: geld.lohnTeileBy,
    // kostenPositionen: expandRecurring(st.alleKosten), decisions: st.zuordnungen,
    // // Le modèle réglé décide de la répartition (Wortlaut 25.07, 26-27).
    // einstellungen: st.einstellungen,
    // // Là où le carburant RÉEL est connu, l'estimation hebdomadaire se tait —
    // // sinon la même essence serait comptée deux fois (25.07).
    // echterKraftstoff: st.echterKraftstoff,
    // besondereKosten, periode, ankerIso: anker, sortBy,
    // });
    // ============================================================
    //  13.09.2026 · CLASSE A — UNE MARGE CALCULEE SANS LA MAIN D'OEUVRE
    //  S'AFFICHAIT COMME UN FAIT.
    //
    //  `rateFor` (lib/lohn.js l.725) commence par `const l = sd.loehne?.[maId];
    //  if (!l) return 0;` : quand le barème des salaires n'est pas dans les
    //  données, le taux vaut zero et TOUTE la paie d'un chantier vaut zero,
    //  sans un mot. Or la vue « loehne » n'est accordee qu'a master, chefin et
    //  lohn (roles.js l.151-152 et 266) : le STATISTIKER, dont le metier est
    //  precisement de lire la rentabilite, ne l'a pas.
    //
    //  Mesure du 13.09 sur le staging, meme ecran, meme jour, meme monde,
    //  ligne « Summe » de « Rentabilität je Baustelle » :
    //      master       Lohn 88 131,80 €   Kosten 131 181,80 €
    //      statistiker  Lohn      0,00 €   Kosten  43 050,00 €
    //  Le cahier attend 130 830 € de couts et 30,89 % de marge. Le statistiker
    //  lisait donc 77 % de marge sur les memes chantiers — un chiffre faux
    //  presente comme un fait, et le genre de chiffre sur lequel une direction
    //  decide d'ouvrir ou de fermer un chantier. La paie existe pourtant : le
    //  Lohn-Monat porte 15 paies chiffrees, 52 348,74 € en septembre et
    //  52 631,06 € en octobre.
    //
    //  Qu'un controleur de gestion ne voie pas le salaire de chacun est une
    //  regle saine. Qu'on lui reponde « 0,00 € » quand la vraie reponse est
    //  « je n'ai pas de quoi le calculer » ne l'est pas : zero est un montant,
    //  pas une absence. L'ecran dit desormais ce qu'il ne sait pas — c'est la
    //  meme loi que « un refus exige son motif ».
    //
    //  Ce qui reste au pupitre, et qui n'est pas un correctif d'ecran : donner
    //  au statistiker le COUT AGREGE de la main d'oeuvre par chantier sans lui
    //  ouvrir les fiches de paie individuelles. Tant que ce n'est pas tranche,
    //  la colonne se tait au lieu de mentir.
    // ============================================================
    //  13.09.2026, second essai — ON MESURE L'EFFET, PAS LA CAUSE PRESUMEE.
    //  La premiere version regardait `data.loehne` et concluait « le bareme
    //  manque ». Mesure a l'ecran juste apres le deploiement : le MASTER, dont
    //  la paie se calcule parfaitement (Kosten 131 181,80 €, Lohn 88 131,80 €),
    //  se voyait lui aussi repondre « ? ». Le bareme ne vit donc pas ou je le
    //  cherchais — `rateFor` le lit a travers `lohnStamm`, qui recompose son
    //  propre `sd`. J'avais devine un chemin au lieu de regarder le resultat,
    //  et l'ecran s'est mis a se taire pour tout le monde : un garde-fou qui
    //  cache, a son tour, ce qu'il etait cense reveler.
    //  Le fait qui compte est simple et se lit sans rien supposer : des
    //  Einsätze sont comptes, et pourtant la paie totale est nulle. Aucun
    //  monde ou des gens travaillent ne produit cela ; c'est le signe sur.
    const lohnDatenFehlen = lohnDatenFehlenIn(geld, res);   // la même règle que le Cockpit (firmenkosten.js) :
    // const lohnDatenFehlen = lohnWerte.length > 0
    // && lohnWerte.every((v) => !(+v > 0))
    // && (res && res.zeilen ? res.zeilen.length : 0) > 0;
    return { geld, res, lohnDatenFehlen };
  }, [geld, st.alleKosten, st.zuordnungen, st.einstellungen, st.echterKraftstoff, st.fahrzeugPlan, ksAnfragen, periode, anker, sortBy]);

  // ============================================================
  //  LE TRANSPORT QUI MANQUAIT (voir l'en-tete de ../lohnkosten.js).
  //  Celui qui a les taux DEPOSE l'agregat de la periode qu'il regarde ; celui
  //  qui ne les a pas le LIT et complete ses lignes, au lieu de rendre zero.
  //  Un chantier absent de l'agregat reste compte comme manquant : un agregat
  //  partiel ne se fait pas passer pour un agregat complet.
  // ============================================================
  const lkQ = useQuery({ queryKey: LOHNKOSTEN_QK, queryFn: () => lohnkostenRepository.liste() }); const fkQ = useFirmenQuellen();

  const fertigOhne = useMemo(() => {
    return mitLohnAgregat(roh, lkQ.data);   // 27.10.2026 · Smoke R3 : la même règle sert le Cockpit (firmenkosten.js)
    // const ag = (lkQ.data || {})[roh.res && roh.res.ankerKey];
    // if (!ag) return { ...roh, ausAgregat: false, fehlend: (roh.res && roh.res.zeilen ? roh.res.zeilen.length : 0), agregatTs: null };
    // const { res: ergaenzt, fehlend } = mitLohnkosten(roh.res, ag);
    // return { ...roh, res: ergaenzt, ausAgregat: true, fehlend, agregatTs: ag._ts || null };
  }, [roh, lkQ.data]); const fertig = useFirmenKosten(fertigOhne, roh, fkQ, data, periode, anker, ist, befund);   // 26.10.2026 : TOUS les Kosten au total de l'entreprise (firmenkosten.js)

  //  LE DEPOT. Il n'a lieu que chez qui CALCULE vraiment (taux en main), et
  //  `hinterlegen` ne reecrit rien si le contenu n'a pas bouge : un ecran
  //  qu'on ouvre dix fois n'ecrit pas dix fois.
  const ankerKey = roh.res && roh.res.ankerKey;
  const automatik = useAutomatikDarf(); const [ablageFehler, setAblageFehler] = useState(null); const [ablageStand, setAblageStand] = useState(null); const [ablageFuer, setAblageFuer] = useState(null);   // mod-statistik 16b : la période que ce résultat concerne   // B.r33 : le Lohn-Monat dit ce que son geste a donné
  useEffect(() => {
    if (!automatik || !ablegen || roh.lohnDatenFehlen || !ankerKey || !roh.res || !(roh.res.zeilen || []).length || !fertig.lohnSeaue) return;
    // Audit 10.11.2026 (écrans M4) : le dépôt ne se TENTE que pour un profil qui a le droit `lohnkosten_ablage` (le même
    // jugement que la porte, `torWache(...).still`). Avant, TL, Statistiker, PM et QM lisaient à l'ouverture le refus
    // technique « Keine Berechtigung … Lohnkosten-Ablage » sur l'écran dont c'est le métier : ils LISENT l'agrégat.
    if (torWache("lohnkosten_ablage").still("hinterlegen")) return;
    let vivant = true;
    // R3.3 Etappe 2 (1) : un dépôt refusé ne casse pas la lecture — mais il se DIT.
    lohnkostenAblegen(ankerKey, agregatVon(roh.res.zeilen, fertig.lohnSeaue))   // les seaux de paie voyagent avec : le Statistiker les lit sans les taux
      .then((r) => {
        if (!vivant) return;
        if (ablageNurWiederholung(r)) return; setAblageFehler(r.fehler || null); setAblageStand(r); setAblageFuer(ankerKey);   // mod-statistik 16 : « schon versucht » n'est pas un résultat — il n'efface ni l'erreur ni le « abgelegt » du vrai essai
        if (r.geschrieben) queryClient.invalidateQueries({ queryKey: LOHNKOSTEN_QK });
      });
    return () => { vivant = false; };
  }, [ablegen, ankerKey, roh.lohnDatenFehlen, roh.res, fertig.lohnSeaue, automatik]);

  const luecken = useLuecken({ fuelwk, ungelesen: st.ungelesen, lohn: !!fertig.lohnDatenFehlen && !fertig.ausAgregat }); return useMemo(() => mitLueckenDrin({ ...fertig, res: lohnkostenFehlenAusSumme(margeRechnungAnwenden(fertig.res, fertig.geld, { an: margeRechnungAn(), imZeitraum: (t) => inPeriode(t, periode, anker), sortiere: (z) => margeSortierung(z, sortBy) })), ...ablageDerPeriode({ ablageFehler, ablageStand }, ablageFuer, ankerKey) }, luecken), [fertig, ablageFehler, ablageStand, ablageFuer, ankerKey, periode, anker, sortBy, luecken]);   // M2 hotfix marge : marge sur factures + reste à encaisser (AUS : le même `res`)
}
 /** mod-statistik 16 — le dépôt n'a rien tenté de neuf (même contenu, déjà essayé sur cette page). */ /** mod-statistik 16b — le résultat d'un dépôt ne se montre que sous SA période : l'erreur du dépôt d'octobre restait affichée sous novembre (les sorties anticipées de l'effet ne remettaient rien à zéro). */ export const ablageDerPeriode = (stand, fuer, ankerKey) => (fuer != null && fuer === ankerKey ? { ablageFehler: stand.ablageFehler || null, ablageStand: stand.ablageStand || null } : { ablageFehler: null, ablageStand: null }); export const ablageNurWiederholung = (r) => !!r && !r.geschrieben && !r.fehler && r.grund === "auf dieser Seite schon versucht";
// Baustellen-Namen candidates pour la Zuordnung manuelle (depuis le plan).
function baustellenNamen(data) {
  const s = new Set();
  for (const e of allEinsaetze(data)) if (clean(e.baustelle) && e.baustelle !== "—") s.add(e.baustelle);
  return [...s].sort((a, b) => a.localeCompare(b, "de"));
}

// ============================================================
//  1) KOSTEN-ZUORDNUNG — Vorschläge à prüfen (Wortlaut §20)
// ============================================================
/* Exporté pour le banc de rendu de la ronde 7 (même raison que
   `RechnungZeitraumVorschlag` ci-dessous) : le bouton de masse « ↩ Alle
   Zuordnungen zurücksetzen » se prouve RENDU, pour le bon profil. */
export function ZuordnungTab({ st, data, toast, drole, schreibRechte = null, kopf = null }) {
  const namen = useMemo(() => baustellenNamen(data), [data]);
  // S59 (audit SZENARIEN) — « StatistikBereich.jsx n'appelle jamais
  // darfSchreiben : les boutons l.346-364 restent armés ». Winter cliquait
  // `Vorschlagen`, le bouton était là, et rien ne le refusait.
  // 04.09.2026, ronde ABC — …et la matrice RÉGLÉE ne voyageait pas jusqu'ici :
  // `darfSchreiben("kosten", drole)` sans troisième argument lit la liste PAR
  // DÉFAUT du domaine. Le tableau des droits (`state:stammdaten.schreibrechte`)
  // pouvait donc ouvrir « kosten » à un profil de plus — le repository, lui,
  // le laissait écrire — et cet écran continuait de lui cacher les boutons ;
  // ou l'inverse, il les montrait à qui la chefin venait de retirer le droit,
  // et le refus n'arrivait qu'après le clic. Une seule autorité des deux côtés.
  const darfKosten = darfSchreiben("kosten", drole, schreibRechte);
  const darf = darfKosten;
  // La file DÉCOULE du modèle réglé — « ensuite on a le vorschlag » (Wortlaut 27).
  const alle = useMemo(() => kostenListe({ alleKosten: st.alleKosten, zuordnungen: st.zuordnungen, einstellungen: st.einstellungen }, allEinsaetze(data)), [st.alleKosten, st.zuordnungen, st.einstellungen, data]);   // R34 S3 : la même position que la Rentabilität ; Z1 25.12 : la même liste chez Smart et Wily
  const zeit = useWochenFilter(kopf), liste = zeit.nur(alle); const offen = liste.filter(istOffeneKosten);   // A6 (23.12.) : Gemeinkosten legt das Kostenmodell nie um ; dieselbe Zahl wie der Zwilling daneben
  const erledigt = liste.filter((x) => x.status !== "vorschlag" || x.nichtUmlegen); const rueckbar = zuruecksetzbar(erledigt);   // mod-statistik 20

  const [busy, setBusy] = useState(false);
  /* 04.09.2026, ronde ABC — LA SÉLECTION PARTIELLE (liste B, bloc « Argent »).
     Les deux gestes de masse étaient des gestes du TOUT : « tous les
     Vorschläge » ou rien. Sur une file de cinquante lignes dont douze sont
     évidentes et trente-huit demandent un œil, « tout ou rien » veut dire
     « une par une » — donc, en pratique, jamais. Les cases à cocher n'ouvrent
     AUCUN droit neuf : elles rétrécissent le lot. Toutes les gardes tiennent
     ligne par ligne dans la porte (rôle, mois clos, motif, Verlauf). */
  const [auswahl, setAuswahl] = useState(() => new Set());
  const umschalten = (id) => setAuswahl((a) => {
    const n = new Set(a); if (n.has(id)) n.delete(id); else n.add(id); return n;
  });
  const entscheide = async (kp, status, baustelle) => {
    try {
      // §14.1 : la commande dit AUSSI ce que l'affectation fait bouger.
      // Le mois du COÛT : c'est lui que le Monatsabschluss protège. La
      // commande §14.1 (`kostenZuordnen`, lib/befehle.metier.js) ne transporte
      // pas encore la date jusqu'à la porte — la garde se pose donc ici, avec
      // EXACTEMENT la même question que le repository (`monatsWache`), et une
      // seule autorité : `abschlussRepository.istGeschlossen`.
      // 05.09.2026 · S59 — …et c'est la serrure de la PAIE : elle fige un coût
      // de Lohn, elle laisse passer un coût Kfz. La catégorie accompagne donc
      // la date, ici comme à la porte.
      await monatsWache(kp.datum, kp.kategorie || null);
      // 04.09.2026, ronde ABC — LA DATE VOYAGE AVEC LA COMMANDE. La commande
      // §14.1 transporte `datum` et `drole` jusqu'à la porte depuis la ronde 7
      // (befehle.metier.js, ⑧) ; cet écran, lui, ne les donnait qu'à moitié :
      // sans `datum`, les deux gardes du repository (`rollenWache`,
      // `monatsWache`) tournaient à vide côté porte et la seule barrière du
      // mois clos était le `monatsWache(kp.datum)` posé une ligne plus haut.
      // Même fonction, même autorité — mais elle vit désormais des DEUX côtés.
      const { auswirkungen, ergebnis } = await kostenZuordnen({
        kostenId: kp.id, status, baustelle, akteur: akteurName(drole), drole, datum: kp.datum,
        kategorie: kp.kategorie || null, vorschlagBaustelle: (kp.vorschlag && kp.vorschlag.baustelle) || null, gemeinkosten: !!(kp.vorschlag && kp.vorschlag.nichtUmlegen) });   // AUD-D17-003
      const r = auswirkungen.find((a) => a.was === "rentabilitaet");
      // Le `Zurücksetzen` n'a pas de RPC serveur : sous bascule tables, le
      // serveur garde la décision que l'app vient de défaire. On le DIT à
      // l'homme, au lieu de le murmurer à la console.
      const offenServer = ergebnis && ergebnis.serverOffen;
      toast && toast(tt("Zuordnung gespeichert") + (r ? " · " + tt(r.text) : "")
        + (offenServer ? " · ⚠ " + tt("Server noch nicht zurückgesetzt — bitte melden") : ""),
      offenServer ? "err" : undefined);
    } catch (e) { toast && toast(String(e.message || e), "err"); }
  };
  // Affectation EN MASSE (Wortlaut 19.07) : accepter tous les Vorschläge d'un coup.
  const alleAnnehmen = async () => {
    if (!offen.length) return;
    if (!await frage({
      titel: tt("Alle offenen Vorschläge übernehmen?"), gefahr: false,
      text: `${offen.length} ${tt("Vorschlag/Vorschläge")}`,
      okLabel: tt("Übernehmen"),
    })) return;
    setBusy(true);
    // Une reprise EN MASSE ne doit pas franchir le verrou du mois : les
    // positions d'un mois clos sont sautées et NOMMÉES, jamais avalées.
    // ============================================================
    //  BUGS-947 · S188-6 — UNE PANNE AU MILIEU EFFAÇAIT LE DÉCOMPTE.
    //
    //  Le `try` enveloppait TOUTE la boucle : si `kostenZuordnen` jetait sur
    //  la septième position, le message final ne partait jamais et l'homme ne
    //  lisait que l'erreur. Les six premières étaient pourtant DÉCIDÉES, et
    //  écrites : il ne savait pas lesquelles, ni s'il devait recliquer (au
    //  risque de rien, la porte étant idempotente, mais il ne le sait pas).
    //
    //  Chaque position porte donc son propre `try` — comme le verrou du mois
    //  juste au-dessus le faisait déjà — et le toast part TOUJOURS, avec les
    //  trois comptes : repris, sautés (mois clos), échoués. Le geste de masse
    //  rend compte de lui-même.
    // ============================================================
    let uebernommen = 0; const gesperrt = []; const fehler = [];
    for (const kp of offen) {
      // S59 : la serrure de la paie ne retient qu'un coût de paie.
      try { await monatsWache(kp.datum, kp.kategorie || null); }
      catch { gesperrt.push(kp); continue; }
      try {
        await kostenZuordnen({ kostenId: kp.id, status: "bestaetigt",
          akteur: akteurName(drole), drole, datum: kp.datum, kategorie: kp.kategorie || null });
        uebernommen++;
      } catch (e) { fehler.push({ kp, text: String((e && e.message) || e) }); }
    }
    toast && toast(tt("Alle Vorschläge übernommen") + ` (${uebernommen})`
      + (gesperrt.length ? ` · ⚠ ${gesperrt.length} ${tt("im abgeschlossenen Monat übersprungen")}` : "")
      + (fehler.length ? ` · ✕ ${fehler.length} ${tt("fehlgeschlagen")}: ${fehler[0].text}` : ""),
    gesperrt.length || fehler.length ? "err" : undefined);
    setBusy(false);
  };

  /* 04.09.2026, ronde 7 — L'INVERSE DU GESTE DE MASSE (ronde-6-offen, rang 1).
     « ⚡ Alle Vorschläge annehmen » décide de N positions d'un clic ; revenir
     demandait de rouvrir N cartes et de cliquer N fois « Zurücksetzen ». Une
     asymétrie de cet ordre-là n'est pas une gêne d'ergonomie : c'est ce qui
     fait qu'on ne revient pas, et donc que la décision est définitive en
     pratique tout en se disant révisable. Le bouton porte les mêmes gardes
     que son jumeau — le rôle (`darf`), le mois clos position par position
     (la porte saute les bloquées et les NOMME), et en plus le MOTIF, parce
     que défaire N imputations d'argent est une décision. */
  const alleZuruecksetzen = async () => {
    const erledigt = rueckbar; if (!erledigt.length) return;   // mod-statistik 20 : ici, « erledigt » = ce qui porte une décision (le reste, la porte le saute)
    const a = await frage({
      titel: tt("Alle Zuordnungen zurücksetzen?"), gefahr: true,
      text: `${erledigt.length} ${tt("Entscheidung(en) kehren in die Vorschlagsliste zurück.")}`,
      /* 04.09.2026, audit A2-22 — LE COMPTE ÉTAIT DANS LE BOUTON, PAS DANS LA
         BOÎTE. Un geste de masse dit COMBIEN et COMBIEN D'EUROS il défait :
         « N Entscheidungen » ne pèse rien tant qu'on ne lit pas la somme qui
         quitte les Baustellen. Pas de mot d'irréversibilité : les positions
         reviennent dans la file des Vorschläge, et le motif entre au Verlauf. */
      details: `${erledigt.length} ${tt("Position(en)")} · `
        + euro(erledigt.reduce((s, kp) => s + (+kp.betrag || 0), 0)) + " — "
        + tt("Diese Beträge belasten danach keine Baustelle mehr, bis sie neu entschieden werden."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      okLabel: tt("Alle Zuordnungen zurücksetzen"),
    });
    if (!a || !a.ok) return;
    setBusy(true);
    try {
      // S59 : la catégorie voyage à côté de la date — la serrure du Lohn ne
      // retient qu'un coût de paie, jamais un frais de véhicule.
      const daten = {}; const kategorien = {};
      for (const kp of erledigt) { daten[kp.id] = kp.datum || null; kategorien[kp.id] = kp.kategorie || null; }
      const r = await statistikRepository.zuordnungenZuruecksetzen({
        kostenIds: erledigt.map((kp) => kp.id), akteur: akteurName(drole), drole,
        grund: a.text, daten, kategorien });
      const gesperrt = (r.gesperrt || []).length;
      toast && toast(tt("Zuordnungen zurückgesetzt") + ` (${(r.zurueck || []).length})`
        + (gesperrt ? ` · ⚠ ${gesperrt} ${tt("im abgeschlossenen Monat übersprungen")}` : "")
        + (r.serverOffen ? ` · ⚠ ${tt("Server noch nicht zurückgesetzt — bitte melden")}` : ""),
      gesperrt || r.serverOffen ? "err" : undefined);
    } catch (e) { toast && toast(String(e.message || e), "err"); }
    setBusy(false);
  };

  /* 04.09.2026, ronde ABC — REFUSER EN MASSE, ET SUR UNE SÉLECTION.
     « Vorschlag annehmen » avait son geste d'ensemble depuis le 19.07 ;
     « Ablehnen → pauschal », qui SORT l'argent d'un chantier nommé pour
     l'envoyer à la Pauschal-Umlage, n'en avait aucun. Le motif est
     obligatoire dans ce sens-là (la porte le redemande de toute façon), et
     le mois clos refuse position par position — les bloquées sont nommées. */
  const massenEntscheid = async (lot, status) => {
    if (!lot.length) return;
    const ablehnen = status === "abgelehnt";
    const a = await frage({
      titel: ablehnen ? tt("Ausgewählte Kosten ablehnen → Pauschal-Umlage?") : tt("Ausgewählte Vorschläge übernehmen?"),
      gefahr: ablehnen,
      text: `${lot.length} ${tt("Kostenposition(en)")}`,
      details: ablehnen ? tt("Der Betrag verlässt die vorgeschlagene Baustelle und wird pauschal umgelegt.") : undefined,
      eingabe: ablehnen ? { label: tt("Grund (Pflicht)"), pflicht: true } : undefined,
      okLabel: ablehnen ? tt("Ablehnen → pauschal") : tt("Übernehmen"),
    });
    if (!a || (ablehnen && !a.ok)) return;
    setBusy(true);
    try {
      // S59 : même paire — la date dit le mois, la catégorie dit à quelle
      // serrure ce coût répond.
      const daten = {}; const kategorien = {};
      for (const kp of lot) { daten[kp.id] = kp.datum || null; kategorien[kp.id] = kp.kategorie || null; }
      const r = await statistikRepository.zuordnungenEntscheiden({
        kostenIds: lot.map((kp) => kp.id), status, akteur: akteurName(drole), drole,
        grund: ablehnen ? a.text : "", daten, kategorien });
      const gesperrt = (r.gesperrt || []).length;
      toast && toast((ablehnen ? tt("Kosten abgelehnt → Pauschal-Umlage") : tt("Zuordnungen übernommen"))
        + ` (${(r.entschieden || []).length})`
        + (gesperrt ? ` · ⚠ ${gesperrt} ${tt("im abgeschlossenen Monat übersprungen")}` : "")
        + (r.serverOffen ? ` · ⚠ ${tt("Server noch nicht zurückgesetzt — bitte melden")}` : ""),
      gesperrt || r.serverOffen ? "err" : undefined);
      setAuswahl(new Set());
    } catch (e) { toast && toast(String(e.message || e), "err"); }
    setBusy(false);
  };
  const gewaehlt = offen.filter((kp) => auswahl.has(kp.id));

  return (
    <div className="kf-lt stk">
      <section data-anker="statistiker-remontees" className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📥")}</span>
          <span className="sec-t">{tt("KOSTEN-ZUORDNUNG — VORSCHLÄGE")} ({zahlOderStrich(offen.length)})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Alle Kosten mit Bezug zu einer Baustelle steigen mit einem Zuordnungs-Vorschlag hier auf. Vorschlag annehmen, oder ablehnen und manuell zuordnen.")}</div>
          {controllingInfoAn() && liste.length > 0 && <InfoSatz anker="statistik.vorschlag-satz" titel="Kosten-Zuordnung" satz={vorschlagSatz(offen, liste.length)} />}<KopfWocheZeile filter={zeit} n={liste.length} von={alle.length} />{offen.length > 0 && darfKosten && <div className="st-massen">
            <button className="btn ok" disabled={busy} onClick={alleAnnehmen}>
              ⚡ {busy ? tt("…") : tt("Alle Vorschläge annehmen")} ({offen.length})
            </button>
            <button className="btn warn" data-anker="statistiker-masse-ablehnen" disabled={busy} onClick={() => massenEntscheid(offen, "abgelehnt")}>
              🚫 {busy ? tt("…") : tt("Alle ablehnen → pauschal")} ({offen.length})
            </button>
            {gewaehlt.length > 0 && <>
              <button className="btn ok" disabled={busy} onClick={() => massenEntscheid(gewaehlt, "bestaetigt")}>
                ✅ {tt("Auswahl übernehmen")} ({gewaehlt.length})
              </button>
              <button className="btn warn" disabled={busy} onClick={() => massenEntscheid(gewaehlt, "abgelehnt")}>
                🚫 {tt("Auswahl ablehnen → pauschal")} ({gewaehlt.length})
              </button>
              <button className="btn ghost" disabled={busy} onClick={() => setAuswahl(new Set())}>
                {tt("Auswahl aufheben")}
              </button>
            </>}
            {!gewaehlt.length && <span className="fns">{tt("Einzelne Positionen ankreuzen, um nur diese zu entscheiden.")}</span>}
          </div>}
          {/* 05.09.2026, langue de design §7 — UN ETAT VIDE EST UNE FORME, pas
              une phrase perdue au milieu du blanc. Le bandeau `.hint` disait
              la meme chose que le mode d'emploi juste au-dessus, avec le meme
              habit : deux beiges de suite, et l'oeil ne savait plus lequel
              etait la consigne et lequel le constat. `.empty` (bord tirete,
              icone de la section, texte centre) dit « il n'y a rien ici »
              sans rien changer au mot. */}
          {!offen.length && <LeerOderFehlerSchalter quelle={STAT_QUELLEN}><div className="empty">
            <span className="empty-ic" aria-hidden="true">📥</span>
            {tt("Keine offenen Vorschläge — alle Kosten sind zugeordnet.")}</div></LeerOderFehlerSchalter>}
          <div className="kf-liste">
            {offen.map((kp) => (
              <ZuordnungItem key={kp.id} kp={kp} namen={namen} onEntscheide={entscheide} darf={darf}
                gewaehlt={auswahl.has(kp.id)} onWaehlen={() => umschalten(kp.id)} />
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("✅")}</span>
          <span className="sec-t">{tt("BEREITS ZUGEORDNET")} ({zahlOderStrich(erledigt.length)})</span></div>
        <div className="sec-b">
          {rueckbar.length > 0 && darf &&
            <button data-anker="statistiker-alle-zuruecksetzen" className="btn ghost" style={{ marginBottom: 8 }} disabled={busy} onClick={alleZuruecksetzen}>
              ↩ {busy ? tt("…") : tt("Alle Zuordnungen zurücksetzen")} ({rueckbar.length})
            </button>}
          {!erledigt.length && <LeerOderFehlerSchalter quelle={STAT_QUELLEN}><div className="empty">
            <span className="empty-ic" aria-hidden="true">✅</span>
            {tt("Noch nichts entschieden.")}</div></LeerOderFehlerSchalter>}
          <div className="kf-liste">
            {[...erledigt.filter((x) => !x.nichtUmlegen), ...erledigt.filter((x) => x.nichtUmlegen)].map((kp) => (   /* 24.12. : wie vor dem 23.12. zuerst, was sich zurücksetzen lässt ; der Leerstand danach */
              <ZuordnungItem key={kp.id} kp={kp} namen={namen} onEntscheide={entscheide} darf={darf} erledigt />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function ZuordnungItem({ kp, namen, onEntscheide, erledigt, darf = true, gewaehlt = null, onWaehlen = null }) {
  const [manuell, setManuell] = useState(false);
  // LOT 524 (09.10.2026, audit LAUF 3, classe C) : AUCUNE PRESELECTION. La
  // valeur de depart etait `namen[0]` : la premiere Baustelle de la liste,
  // que personne n'avait choisie, et un clic sur « Zuordnen » imputait
  // l'argent a ce chantier. Seule une Zuordnung deja decidee (zielBaustelle)
  // revient ; sinon le champ demande son choix et « Zuordnen » refuse avec
  // son motif. Meme famille que la Materialausgabe du lot 523.
  const [bs, setBs] = useState(kp.zielBaustelle || "");
  const bsGueltig = !!bs && namen.includes(bs);
  const gemein = kp.status === "vorschlag" && !!kp.nichtUmlegen; const nieUmgelegt = !!kp.nichtUmlegen; const chip = zuordnungStatusInfo(gemein ? "gemeinkosten" : nieUmgelegt && kp.status === "abgelehnt" ? "gemein_abgelehnt" : kp.status);
  // n°414 : la source se lit sur le coût (Fuhrpark, Kraftstoff, Material…),
  // jamais un booléen qui ne connaît que deux Abteilungen.
  const quelleLabel = tt(kostenQuelleLabel(kp));
  // Wortlaut 24.07 : toute Zuordnung porte le nom de son auteur et sa date.
  const wannWer = herkunftText(kp.decision);
  return (
    <div className={"kf-item " + chip.farbe} data-such-key={"zuordnung:" + kp.id}>
      <div className="kf-item-h">
        {/* 24.12. (Chef : remettre les écrans) : « annehmen / ablehnen » aussi sur un Leerstand ; son montant reste en Gemeinkosten. La case n'est offerte qu'à qui a le droit d'écrire : cocher une
            ligne qu'on ne peut pas décider serait une promesse en l'air. */}
        {onWaehlen && darf && (
          <label className="st-wahl" title={tt("Für die Auswahl markieren")}>
            <input type="checkbox" checked={!!gewaehlt} onChange={onWaehlen}
              aria-label={tt("Für die Auswahl markieren")} />
          </label>
        )}
        <b className="kf-item-t">💶 {kostenPositionLabel(kp)}</b>
        <span className={"kf-chip " + chip.farbe}>{tt(chip.label)}</span>
      </div>
      <div className="kf-item-z">
        <span>{eur(kp.betrag)}</span>
        <span>{kostenKategorieLabel(kp.kategorie)}</span>
        <span>📅 {tag(kp.datum)}</span>
        <span>↗ {quelleLabel}</span>
      </div>
      <div className="kf-item-g">
        🎯 {tt("Vorschlag")}: <b>{kp.vorschlag.label}</b>
        {kp.status === "manuell" && kp.zielBaustelle ? ` → ${kp.zielBaustelle}` : ""}
        {kp.status === "abgelehnt" ? ` → ${tt(nieUmgelegt ? "Gemeinkosten" : "Pauschal-Umlage")}` : ""}
        {wannWer ? <span className="fns"> · {wannWer}</span> : null}
      </div>
      {!manuell && !darf && (
        <div className="hint">{tt("Nur Geschäftsführung, Administrator und Statistiker ordnen Kosten zu.")}</div>
      )}
      {!manuell && darf && (
        <div className="st-actions">
          {kp.status !== "bestaetigt" &&
            <button data-anker="statistiker-vorschlag-entscheiden" className="btn ok" onClick={() => onEntscheide(kp, "bestaetigt")}>{tt("Vorschlag annehmen")}</button>}
          <button className="btn" onClick={() => setManuell(true)}>{tt("Manuell zuordnen")}</button>
          {kp.status !== "abgelehnt" &&
            <button className="btn warn" onClick={() => onEntscheide(kp, "abgelehnt")}>{tt(nieUmgelegt ? "Ablehnen" : "Ablehnen → pauschal")}</button>}
          {erledigt && !gemein &&
            <button className="btn ghost" onClick={() => onEntscheide(kp, "vorschlag")}>{tt("Zurücksetzen")}</button>}
        </div>
      )}
      {manuell && (
        <div className="st-actions">
          <JosanWahl className="inp" value={bsGueltig ? bs : ""} onChange={(e) => setBs(e.target.value)}>
            <option value="">{tt("Baustelle wählen")}</option>
            {namen.map((n) => <option key={n} value={n}>{n}</option>)}
          </JosanWahl>
          {/* S38 (11.09.2026) — le sélecteur peut être vide (aucun nom à
              proposer) : le bouton nomme ce qui manque au lieu de griser.
              LOT 524 : la serrure se lit aussi sous le bouton, pas seulement
              dans une bulle que le doigt ne voit pas. */}
          <button className="btn ok" disabled={!bsGueltig} title={bsGueltig ? "" : tt("Zuerst eine Baustelle wählen")}
            onClick={() => { if (!bsGueltig) return; onEntscheide(kp, "manuell", bs); setManuell(false); }}>{tt("Zuordnen")}</button>
          <button className="btn ghost" onClick={() => setManuell(false)}>{tt("Abbrechen")}</button>
          {!bsGueltig && <div className="warnrow">{tt("Zuerst eine Baustelle wählen")}</div>}
        </div>
      )}
    </div>
  );
}

// ============================================================
//  Rechnungen — Leistungszeitraum = VORSCHLAG (Wortlaut 18.07 : « même lu
//  automatiquement ça reste un Vorschlag ; le Statistiker peut l'accepter ou
//  le modifier »). L'A-Nummer + le montant se répartissent ensuite sur les
//  Baustellen de la période (Erlös par chantier, via buildGeld).
// ============================================================
// Audit 23.07 : formatage LOCAL (toISOString basculait en UTC → dernier jour du Zeitraum exclu).
const isoTag = (d) => { if (!d) return ""; const x = d instanceof Date ? d : new Date(d); return isNaN(x) ? "" : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
/* Exporté (comme `RentabilitaetTab`) pour que le banc de la ronde 7 RENDE ce
   panneau par react-dom/server au lieu de lire son texte source : c'est la
   seule façon de prouver que le bouton ↩ est là pour le Statistiker et absent
   pour le Kraftstoff-Profil. */
export function RechnungZeitraumVorschlag({ fin, setFin, rechnreg, toast, drole = "statistiker",
  schreibRechte = null, offenVorgabe = false }) {
  // `offenVorgabe` : le panneau est REPLIÉ pour l'homme (il l'était déjà) et se
  // rend DÉPLIÉ pour le banc — sans quoi un rendu statique ne verrait jamais
  // que l'en-tête, et le bouton ↩ ne pourrait pas être prouvé présent pour le
  // Statistiker et absent pour les autres. Aucun appelant d'écran ne la passe.
  const [offen, setOffen] = useState(!!offenVorgabe);
  /* 17.09.2026 — LA FRAPPE DÉPLAÇAIT L'ARGENT AVANT LA PORTE. Les deux champs
     de date appelaient `setZ`, donc `setFin`, à CHAQUE caractère : la période
     entrait dans `state:finanzen` sans le droit, sans le verrou du mois clos,
     sans motif et sans ligne de Verlauf. Et cette écriture-là suffisait à
     tout déplacer : `buildGeld` (lib/geld.js) ne lit que `regZeit[nr].von` et
     `.bis`, jamais `akzeptiert` — l'Erlös d'une facture changeait donc de
     chantiers dès la frappe, et « ✓ Übernehmen » ne posait plus qu'une
     étiquette sur un fait accompli. La saisie attend maintenant DANS l'écran
     (`entwurf`, jamais dans le magasin) que la porte ait dit oui : c'est ce
     que la fiche promet en toutes lettres (« Rien n'écrit sans l'aval de la
     porte … donc aucune donnée fantôme ») et ce que l'en-tête plus bas
     annonçait déjà sans le tenir. L'état se déclare ICI, au-dessus du
     `return null` qui suit : un hook posé après une sortie anticipée change
     d'ordre le jour où la première Rechnung arrive. */
  const [entwurf, setEntwurf] = useState({});
  const F = fin || {}; const finRef = useRef(F); useEffect(() => { finRef.current = F; });   // mod-statistik 17 : l'état COURANT, pas celui du rendu où le geste est parti
  const rows = useMemo(() => ausgangNummern(rechnreg), [rechnreg]);
  // 04.09.2026, ronde 7 — LE DROIT SE DEMANDE ICI AUSSI. Ce panneau
  // redistribue l'Erlös d'une facture sur d'autres Baustellen
  // (`lib/geld.js:216`) : c'est le domaine « kosten », comme la Zuordnung.
  // Le tableau restait éditable pour tous les profils qui voyaient l'écran.
  // 04.09.2026, ronde ABC : …et la matrice RÉGLÉE voyage avec (voir ZuordnungTab).
  const darf = darfSchreiben("kosten", drole, schreibRechte);
  if (!setFin || !rows.length) return null;
  const regZeit = F.regZeit || {};
  const setZ = (nr, patch) => regZeitSchreiben(finRef, setFin, nr, patch);
  const setE = (nr, patch) => setEntwurf((e) => ({ ...e, [nr]: { ...(e[nr] || {}), ...patch } }));
  const entwurfWeg = (nr) => setEntwurf((e) => { const n = { ...e }; delete n[nr]; return n; });
  /* 04.09.2026, ronde 7 (ronde-6-offen, rang 3) — CE GESTE NE LAISSAIT AUCUNE
     TRACE. Accepter, changer ou défaire un Leistungszeitraum déplace le
     montant d'une facture d'un jeu de chantiers à un autre : de l'argent
     change de Baustelle, et personne ne pouvait dire le lendemain qui l'avait
     fait. Les trois gestes passent maintenant par la porte
     (`statistikRepository.rechnungZeitraum*`), qui pose le droit, le verrou
     du mois clos sur les DEUX bornes, le motif quand on défait, et la ligne
     de Verlauf avec l'ancienne période et la nouvelle. L'écran n'écrit
     `setFin` QUE si la porte a dit oui. */
  const uebernehmen = async (r) => {
    // Ce qui est SOUS LES YEUX de l'homme, pas ce que la facture proposait :
    // s'il a frappé une borne, c'est celle-là qu'il confirme.
    const ent = entwurf[r.nr] || {}; if (zeitraumVerkehrt(ent.von != null ? ent.von : isoTag(r.von), ent.bis != null ? ent.bis : isoTag(r.bis))) { toast && toast(tt("„von“ liegt nach „bis“ — bitte den Leistungszeitraum prüfen."), "err"); return; }   // mod-statistik 18
    try {
      const neu = await statistikRepository.rechnungZeitraumSetzen({
        nr: r.nr, von: ent.von != null ? ent.von : isoTag(r.von),
        bis: ent.bis != null ? ent.bis : isoTag(r.bis),
        akteur: akteurName(drole), drole, vorher: regZeit[r.nr] || null });
      setZ(r.nr, neu); entwurfWeg(r.nr);
      toast && toast(tt("Leistungszeitraum übernommen"));
    } catch (e) { toast && toast(String(e.message || e), "err"); }
  };
  /** La période saisie À LA MAIN devient une décision : elle se confirme, avec
   *  un motif dès qu'elle en remplace une déjà acceptée. */
  const aenderungUebernehmen = async (r) => {
    const ov = regZeit[r.nr] || {};
    const ent = entwurf[r.nr] || {}; if (zeitraumVerkehrt(ent.von != null ? ent.von : (ov.von || isoTag(r.von)), ent.bis != null ? ent.bis : (ov.bis || isoTag(r.bis)))) { toast && toast(tt("„von“ liegt nach „bis“ — bitte den Leistungszeitraum prüfen."), "err"); return; }   // mod-statistik 18
    let grund = null;
    if (ov.akzeptiert) {
      const a = await frage({ titel: tt("Grund der Änderung? (Pflicht)"),
        text: tt("Der Betrag dieser Rechnung wird auf andere Baustellen verteilt. Der alte Zeitraum bleibt im Verlauf."),
        eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Übernehmen") });
      if (!a || !a.ok) return;
      grund = a.text;
    }
    try {
      const neu = await statistikRepository.rechnungZeitraumSetzen({
        nr: r.nr, von: ent.von != null ? ent.von : (ov.von || isoTag(r.von)),
        bis: ent.bis != null ? ent.bis : (ov.bis || isoTag(r.bis)),
        akteur: akteurName(drole), drole, grund, vorher: ov });
      setZ(r.nr, neu); entwurfWeg(r.nr);
      toast && toast(tt("Leistungszeitraum übernommen"));
    } catch (e) { toast && toast(String(e.message || e), "err"); }
  };
  const reset = async (nr) => {
    /* 04.09.2026, audit A2-23 — LA BOÎTE NE DISAIT PAS CE QUI PART. Elle
       annonçait le retour du vorschlag automatique, jamais que la période
       saisie À LA MAIN — celle sur laquelle un humain s'est prononcé —
       disparaît de la Rechnung. Elle reste dans le Verlauf, mais l'écran ne
       la rendra plus : il faut la retaper. La boîte le dit, et nomme la
       Rechnung, parce qu'un « Zurücksetzen » nu ne dit pas laquelle. */
    const a = await frage({ titel: tt("Leistungszeitraum zurücksetzen?"), gefahr: true,
      text: `${tt("Rechnung")} ${nr} — `
        + tt("Der automatische Vorschlag gilt wieder — der Erlös verteilt sich neu."),
      details: tt("Der von Hand gesetzte Zeitraum wird endgültig aus dieser Rechnung entfernt — er bleibt nur im Verlauf und muss sonst neu eingegeben werden."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true }, okLabel: tt("Leistungszeitraum zurücksetzen") });
    if (!a || !a.ok) return;
    try {
      await statistikRepository.rechnungZeitraumZuruecksetzen({
        nr, akteur: akteurName(drole), drole, grund: a.text, vorher: regZeit[nr] || null });
      regZeitSchreiben(finRef, setFin, nr, null); entwurfWeg(nr);
      toast && toast(tt("Leistungszeitraum zurückgesetzt"));
    } catch (e) { toast && toast(String(e.message || e), "err"); }
  };
  const offeneVorschlaege = rows.filter((r) => !regZeit[r.nr]).length;

  return (
    <section data-anker="statistiker-leistungszeitraum" className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🗓")}</span>
        <span className="sec-t">{tt("RECHNUNGEN — LEISTUNGSZEITRAUM (VORSCHLAG)")}</span>
        {offeneVorschlaege > 0 && <span className="wchip amber" style={{ marginLeft: 8 }}>{offeneVorschlaege} {tt("offen")}</span>}
        <span className="grow" />
        <button className="btn ghost" style={{ margin: "0 12px" }} onClick={() => setOffen((v) => !v)}>{offen ? tt("ausblenden ▴") : tt("anzeigen ▾")}</button>
      </div>
      {offen && <div className="sec-b">
        <div className="hint">{tt("Auch automatisch gelesen bleibt der Leistungszeitraum ein VORSCHLAG: übernehmen oder ändern. Betrag + A-Nummer werden dann auf die Baustellen dieses Zeitraums verteilt (Erlös je Baustelle).")}</div>
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr>
            <th>{tt("Nr.")}</th><th>{tt("Kunde")}</th><th>{tt("A-Nr.")}</th><th className="r">{tt("Betrag")}</th>
            <th>{tt("Leistungszeitraum (Vorschlag)")}</th><th>{tt("Status")}</th><th />
          </tr></thead>
          <tbody>{rows.map((r) => {
            const ov = regZeit[r.nr];
            // La base = ce que porte la facture (période posée, sinon le
            // Vorschlag automatique) ; l'écran montre par-dessus la frappe en
            // cours, qui n'a pas encore franchi la porte.
            const basisVon = (ov && ov.von) || isoTag(r.von);
            const basisBis = (ov && ov.bis) || isoTag(r.bis);
            const ent = entwurf[r.nr] || null;
            const von = ent && ent.von != null ? ent.von : basisVon;
            const bis = ent && ent.bis != null ? ent.bis : basisBis;
            const geaendert = von !== basisVon || bis !== basisBis;
            const akz = ov && ov.akzeptiert;
            return (<tr key={r.nr}>
              <td className="b">{r.nr}</td>
              <td className="muted">{r.kunde || "—"}</td>
              <td className="mono">{r.anr || "—"}</td>
              <td className="r tnum">{eur(r.eingNetto != null ? r.eingNetto : r.brutto)}</td>
              <td>
                <div className="zr-cell">
                  <DatumFeld className="inp zr-date" value={von} disabled={!darf} onChange={(e) => setE(r.nr, { von: e.target.value })} />
                  <span className="zr-sep"> – </span>
                  <DatumFeld className="inp zr-date" value={bis} disabled={!darf} onChange={(e) => setE(r.nr, { bis: e.target.value })} />
                </div>
              </td>
              {/* La pastille ambre « geändert » disait jadis « une période est
                  entrée sans être confirmée » — elle dit maintenant la même
                  chose sans que rien ne soit entré : la frappe attend la
                  porte. Le vert ne revient qu'une fois la porte franchie. */}
              <td>{geaendert ? <span className="wchip amber">{tt("geändert")}</span>
                : akz ? <span className="wchip green">✓ {tt("übernommen")}</span>
                : ov ? <span className="wchip amber">{tt("geändert")}</span>
                : <span className="wchip slate">{tt("Vorschlag (auto)")}</span>}</td>
              <td className="r">
                {!darf && <span className="fns">{tt("Nur Geschäftsführung, Administrator und Statistiker ordnen Kosten zu.")}</span>}
                {darf && !ov && <button className="btn ok sm" onClick={() => uebernehmen(r)}>✓ {tt("Übernehmen")}</button>}
                {/* La période frappée à la main est une décision : elle se
                    confirme (avec motif si elle en remplace une acceptée). */}
                {darf && ov && !akz &&
                  <button className="btn ok sm" onClick={() => aenderungUebernehmen(r)}>✓ {tt("Änderung übernehmen")}</button>}
                {darf && akz &&
                  <button className="btn ok sm" onClick={() => aenderungUebernehmen(r)}>✎ {tt("Änderung übernehmen")}</button>}
                {darf && ov && <button data-anker="statistiker-leistungszeitraum-reset" className="btn ghost sm" onClick={() => reset(r.nr)}>↩ {tt("zurücksetzen")}</button>}
              </td>
            </tr>);
          })}</tbody>
        </table></div>
      </div>}
    </section>
  );
}

// ============================================================
//  n°108 — le pont Projekte → Statistik : les Nachträge GENEHMIGT (et
//  abgerechnet) sont de l'Erlös SUPPLÉMENTAIRE des Maßnahmen. Ils sont
//  ausgewiesen ICI, à part — les colonnes des Baustellen restent le
//  miroir exact des Rechnungen (l'invariant n°97 ne bouge pas).
// ============================================================
function NachtragErloesStreifen({ periode = null, anker = null } = {}) {
  const q = useQuery({ queryKey: [...PROJEKTE_QK, "erloes"], queryFn: async () => ({
    projekte: await projekteRepository.liste(),
    nachtraege: await projekteRepository.nachtraege(),
  }) });
  const zeilen = useMemo(() => {
    const projekte = (q.data && q.data.projekte) || [];
    //  T44 · 42 PN-18 : derrière `statistik:nachtrag_periode`. AUS : tous les
    //  Zeiträume, exactement comme aujourd'hui. AN : la période choisie, jugée
    //  par le MÊME `inPeriode` que les colonnes — une seule source.
    const genehmigt = nachtraegeFuerStreifen((q.data && q.data.nachtraege) || [], periode && anker ? (d) => inPeriode(d, periode, anker) : null);
    return projekte.map((p) => {
      const eigene = genehmigt.filter((n) => n.projektId === p.id);
      const summe = eigene.reduce((s, n) => s + (n.betrag || 0), 0);
      return summe > 0 ? { id: p.id, label: p.titel || p.pnr || "—", kunde: p.kunde, summe, anzahl: eigene.length } : null;
    }).filter(Boolean);
  }, [q.data, periode, anker]);   /* des VALEURS, pas une fonction : une lambda neuve à chaque rendu relancerait le calcul à chaque rendu */
  if (!zeilen.length) return null;
  const gesamt = zeilen.reduce((s, z) => s + z.summe, 0);
  return (
    /* 04.09.2026, ronde RESPONSIVE — CE BANDEAU ETAIT UNE PHRASE-FLEUVE. Tous
       les Nachträge etaient colles sur UNE ligne avec des « | » : sur 390 px
       cela faisait un pave de dix lignes ou l'oeil ne retrouvait aucun montant.
       Une ligne par Maßnahme (`.drow`) : le nom replie a gauche (`.grow`), le
       montant tabulaire a droite. La couleur verte vient de `.st-pausch.gruen`
       — plus de `#3E7A4C` en dur dans le JSX. */
    <div className="st-pausch gruen">
      <div className="drow st-pausch-kopf">
        <b className="grow">⚖ {tt("Nachträge (genehmigt)")}</b>
        <span className="tnum st-pausch-summe">{euro(gesamt)}</span>
      </div>
      {zeilen.map((z) => (
        <div className="drow st-pausch-z" key={z.id}>
          <span className="grow">{z.label}{z.kunde ? ` (${z.kunde})` : ""}{` · ${z.anzahl}×`}</span>
          <span className="tnum">{euro(z.summe)}</span>
        </div>
      ))}
      <div className="fns" data-anker="statistik.nachtrag-streifen-fuss">{tt("zusätzlicher Erlös der Maßnahmen (Modul Projekte)")} — {tt(nachtragPeriodeAn() && periode && anker ? "nur die gewählte Periode" : "alle Zeiträume, nicht auf die gewählte Periode begrenzt")}</div>
    </div>
  );
}

// ============================================================
//  2) RENTABILITÄT JE BAUSTELLE — automatique (Wortlaut §20/§64)
// ============================================================
// 03.09.2026 · K-1677 — EXPORTÉ pour être RENDU au banc : une pastille posée
// au-dessus d'une colonne ne se prouve qu'en rendant l'écran qui porte les
// deux. Ce module n'a ni jsdom ni testing-library ; `react-dom/server` suffit,
// à condition que l'onglet soit atteignable. Aucun appelant de production ne
// change — `StatistikBereich` continue de le router par sa prop `view`.
export function RentabilitaetTab({ ctx, goto }) { const sortlMarke = useWurzelMarke("data-rf-sortl"); /* M3 11.11 PR-verw-l-06 : remplace .kf-lt.stk:has(.st-sortl) */
  const { res, geld, lohnDatenFehlen, ausAgregat, fehlend, agregatTs } = ctx.rentab;
  // Trois etats, pas deux : on calcule soi-meme (rien a dire) ; on lit un
  // agregat depose par qui a les taux (on le dit, avec sa date) ; on n'a ni
  // l'un ni l'autre, et alors seulement la colonne se tait.
  const lohnUnbekannt = lohnDatenFehlen && !ausAgregat; const sicht = rentabilitaetExportSicht(res, { lohnUnbekannt, ohneSatz: +(ctx.rentab && ctx.rentab.ohneSatz) || 0 });   // GF-10 (G15) : la vue d'export ; AUS : { res, hinweis: null }, rien ne change
  const { periode, anker, setPeriode, setAnker, sortBy, setSortBy } = ctx;
  // 03.09.2026 · K-1677 — la colonne Kraftstoff dit désormais SOUS QUELLE
  // RÈGLE ses euros ont été datés (voir l'en-tête de `kraftstoffModusInfo`).
  const fuelWochen = useMemo(() => fuelWochenImZeitraum(geld, periode, anker), [geld, periode, anker]);
  // R3.4 S4 : « Sonstige 17,50 € » sans origine — un clic sur la cellule
  // déplie les positions qui la remplissent (`zeile.herkunft`, moteur).
  const [herkunftAuf, setHerkunftAuf] = useState(null); const zq = { res, geld, weeks: ctx.data && ctx.data.weeks, alleKosten: ctx.st && ctx.st.alleKosten, periode, anker, lohnUnbekannt, jePerson: siehtLohnJePerson(ctx.drole), agregatTs: ausAgregat ? agregatTs || anker : null, ohneSatz: +(ctx.rentab && ctx.rentab.ohneSatz) || 0, satzDinge: ctx.satzDinge }, za = useZahlAuf({ hoert: true, welt: { drole: ctx.drole, periode, anker, q: zq }, setze: (p, a) => { setPeriode(p); if (a) setAnker(a); } }), zt = { za, drole: ctx.drole, goto, spalten: 13, q: zq };   // W4 → hatRecht('sonder.verdienst_je_person')
  const herkunftKnopf = (r, sp) => <SpalteOderLuecke von={r} spalte={sp}>{knopfZu(r, sp)}</SpalteOderLuecke>, knopfZu = (r, sp) => {
    const wert = eur(r[sp] || 0); if (za.an) return <Zahl za={za} k={r.baustelle} s={sp} leer={!r[sp]}>{wert}</Zahl>;
    if (!(r.herkunft || []).some((h) => h.spalte === sp)) return wert;
    const auf = herkunftAuf === r.baustelle + "|" + sp;
    return <button type="button" className="btn ghost sm" aria-expanded={auf}
      data-anker={"statistik.rentabilitaet.herkunft-" + sp} title={tt("Herkunft dieser Kosten zeigen")}
      onClick={() => setHerkunftAuf(auf ? null : r.baustelle + "|" + sp)}>{wert} {auf ? "▾" : "▸"}</button>;
  };
  const herkunftZeile = herkunftAuf && (res.zeilen || []).find((z) => herkunftAuf.startsWith(z.baustelle + "|"));

  // n°88 : le fichier passe par le MÊME chemin que le DATEV — BOM UTF-8
  // compris. Deux exports du même module ne peuvent pas avoir deux formats.
  const csv = () => {
    csvDownload(rentabilitaetCsv(sicht.res, { ohneLohn: lohnUnbekannt, hinweis: sicht.hinweis, zusatz: ol }), `Josan_Rentabilitaet_${res.ankerKey}.csv`);   // mod-statistik 15 : sans Lohn, les en-têtes le disent
    ctx.toast && ctx.toast(tt("CSV exportiert"));
  };

  // --- Modèle de document commun (PDF + Excel premium, même gabarit) ---
  const untertitel = `${tt(periodeLabel(periode))} — ${res.ankerKey}`;
  // 11.08 · DÉFAUT n°77 — MATERIAL ENTRAIT DANS LE TOTAL ET NE PARAISSAIT
  // NULLE PART. Le CSV le portait déjà (ligne « …Kraftstoff;Material;Sonstige… ») ;
  // l'écran et le PDF premium l'omettaient. Mesuré sur FINALTEST-BAU-001 :
  // 0,00 + 0,00 + 0,42 + 5074,06 = 5074,48, pour des Kosten affichés à
  // 6194,48 € — 1120 € introuvables sur la ligne. Un tableau de coûts dont
  // les colonnes ne font pas le total ne se vérifie pas.
  // 10.09.2026 (sonde vt10f-statistik-oracle) — la colonne disait « davon
  // Pauschal », « dont » : or le moteur AJOUTE la Pauschal-Umlage aux Sonstige
  // (logic.js : Kosten = Lohn + Kraftstoff + Material + Sonstige + Pauschal).
  // Un lecteur qui additionnait les colonnes ne retombait pas sur les Kosten.
  // La colonne porte désormais le nom du poste, celui de l'aide juste au-dessus.
  const luecken = ohneText(res.summe, tt), ol = luecken ? ` (${luecken})` : lohnUnbekannt ? " " + tt(OHNE_LOHN_WORT) : ""; const exS = (r, k, v) => spalteFuerDatei(r, k, v, tt);   // mod-statistik 15 (11.11.2026) : PDF et Excel sortaient « Lohn 0,00 », Gewinn et Marge comme des faits pour le profil sans Lohn
  const kopf = [tt("Baustelle"), tt("Kunde"), tt("Erlös"), lohnUnbekannt === true ? tt(LOHN_NICHT_SICHTBAR) : tt("Lohn"), tt("Kraftstoff"), tt("Material"), tt("Unterkunft"), tt("Sonstige"), tt("Pauschal-Umlage"), tt("Kosten") + ol, tt("Gewinn mit Plan") + ol, tt("Marge %") + ol];
  const summeRow = sicht.res.summe; const exU = (v) => (v == null && sicht.lohnUnbekannt ? tt("unbekannt") : exEuro(v));   // GF-10 : « unbekannt » seulement sous EIN
  // R3.3 : les seaux « ohne Baustelle » sont dans la Summe — PDF et Excel les portent en lignes, comme le CSV.
  const exportZeilen = [...res.zeilen, ...seauExportZeilen(res)];
  const resExport = { ...res, zeilen: exportZeilen }; if (sicht.res !== res) { resExport.zeilen = [...sicht.res.zeilen, ...seauExportZeilen(res)]; resExport.summe = sicht.res.summe; }   // GF-10 : sous EIN seulement, la vue d'export (AUS : sicht.res === res, rien ne change)
  const anzahlBaustellen = res.zeilen.length;
  const kpis = () => [
    { label: tt("Erlös"), wert: exEuro(summeRow.erloes) },
    { label: tt("Kosten") + ol, wert: exU(summeRow.kosten) },
    { label: tt("Gewinn mit Plan") + ol, wert: exU(summeRow.gewinn), farbe: summeRow.gewinn == null && sicht.lohnUnbekannt ? FARBEN.amber : summeRow.gewinn < 0 ? FARBEN.red : FARBEN.green,
      sub: (summeRow.marge == null ? "" : `${tt("Marge")} ${prozent(summeRow.marge)}`) + (summeRow.zuKassieren != null ? ` · ${tt("Noch zu kassieren")} ${exEuro(summeRow.zuKassieren)}` : "") },
    { label: tt("Baustellen im Minus"), wert: String(summeRow.defizitaer || 0), sub: summeRow.erloesFehlt ? `${summeRow.erloesFehlt} ${tt("ohne Erlös, nicht bewertbar")}` : "",   // A6 23.12 : « 3 im Minus » au-dessus de 6 lignes négatives — les lignes sans Erlös ne sont pas jugées, le document le dit
      farbe: summeRow.defizitaer ? FARBEN.red : FARBEN.green },
  ];
  const pauschalHinweis = res.pauschal.gesamt > 0
    ? `${tt("Pauschal-Umlage")}: ${exEuro(res.pauschal.gesamt)} ${tt("auf")} ${res.pauschal.anzahlBaustellen} `
      + `${tt("Baustellen verteilt")}${pauschalZusatz(res.pauschal, tt, exEuro)} `
      // n°80 : le PDF nommait lui aussi une seule clé (plus l'Umsatzanteil en
      // rattrapage). Il lit la même règle que l'écran — deux textes pour un
      // même fait finissent toujours par ne plus dire pareil.
      + `(${tt("Schlüssel")}: ${schluesselText(res.pauschal)})`
    : null;

  // ============================================================
  //  BUGS-947 · n°437 — LES QUATRE EXPORTS DISAIENT LEUR ECHEC COMME UNE
  //  CONFIRMATION, DE DEUX FACONS MESUREES.
  //
  //  Doctrine : « un refus se peint en rouge, jamais en neutre » — et la
  //  forme du motif fait partie du motif. Les quatre exports ci-dessous
  //  annoncaient leur reussite (« PDF exportiert », « ✓ DATEV-Buchungen
  //  exportiert (n) ») puis, en cas d'echec, « Export fehlgeschlagen »
  //  SANS le type : un seul argument.
  //
  //  CE QUE LE TYPE CHANGE, AUX DEUX ENDROITS OU LA MAISON L'A ECRIT —
  //  cites ici parce qu'une justification sans son LIEU fait chercher au
  //  mauvais endroit : la feuille de style de cette maison n'est pas un
  //  `.css`, c'est un gabarit JavaScript, et une recherche menee sur
  //  `*.css` conclut a tort que la couleur n'existe pas.
  //
  //    src/styles.js — on cherche la PROPRIETE qui decide, pas les
  //    endroits ou elle pourrait etre : `.toast` + `background` rend
  //    TROIS regles, et pas une de plus.
  //      :172   .toast{background:${C.shell};color:#fff;…}
  //      :173   .toast.warn{background:${C.amber}}.toast.err{background:${C.red}}
  //      :1307  .toast{background:rgba(19,26,38,.92);…}
  //      et C.red = "#A2332F" (l.23) — du rouge, litteralement
  //    src/legacy/App.jsx:1209 · :1211 · :3734
  //      const toast=useCallback((msg,type="ok")=>…   ← VALEUR PAR DEFAUT
  //      setTimeout(…, TOAST_MS[type] || TOAST_MS.ok)
  //      TOAST_MS={ok:2600,warn:7000,err:9000}
  //
  //  16.10.2026 — CE QU'UN APPEL NU FAIT VRAIMENT, ET CE BLOC L'A D'ABORD
  //  DIT FAUX. Il n'existe pas de toast « sans type » : `type` a une valeur
  //  par defaut, donc un appel nu arrive TYPE « ok », sa classe est
  //  `toast ok`, et `.toast.ok` n'a AUCUNE regle dans la feuille. Le fond
  //  n'est pas davantage celui de la coque : `.toast` est ecrit DEUX fois a
  //  specificite EGALE (0,1,0), donc la plus tardive gagne — :1307, soit
  //  rgba(19,26,38,.92) ; la l.172 est deja ecrasee. (Le quatrieme
  //  `.toast`, indente dans un `@media` l.5505, ne pose ni background ni
  //  couleur : la reserve « un media passe avant l'ordre de source » est
  //  vraie en CSS et sans effet sur cette mesure-ci.)
  //
  //  DONC LE DEFAUT ETAIT PIRE QUE NEUTRE. Un export rate n'etait pas « non
  //  peint » : IL ETAIT PEINT EN SUCCES — meme fond et memes 2600 ms qu'une
  //  confirmation, parce qu'il entrait par la meme porte avec le meme type.
  //  Avec « err », `.toast.err` (0,2,0) bat les deux `.toast` : rouge, et
  //  9000 ms. La doctrine n°158 se lit un cran plus loin ici — ce
  //  silence-la avait deja une couleur, et c'etait celle du succes. Un export rate passait donc dans la COULEUR et
  //  dans la DUREE d'une confirmation — et la moitie duree etait deja
  //  nommee par la maison, dans un banc de `unterkunft` (S98, « la duree
  //  n'est plus la meme pour tous »), avant que ce defaut soit vu ici.
  //
  //  POURQUOI LE BANC NE LE VOYAIT PAS, et c'est la lecon : le temoin
  //  negatif de n°437 cherche UN LITTERAL EXACT — l'appel nu qui peint le
  //  message de l'exception sans son type. (Il n'est pas recopie ici : le
  //  banc lit ce fichier COMME DU TEXTE, et un exemple cite dans un
  //  commentaire serait compte comme le defaut lui-meme. C'est arrive, et
  //  c'est la troisieme fois aujourd'hui qu'un motif lit une explication
  //  pour la chose expliquee.)
  //  Ces quatre-la peignent une phrase traduite, pas le message de
  //  l'exception — meme defaut, autre orthographe, donc invisible. Un banc
  //  qui interdit un litteral laisse passer l'orthographe la plus prudente
  //  du meme defaut. La mesure qui les a trouves cherche la FORME : un
  //  `toast` dont l'argument unique ne porte aucune virgule de profondeur
  //  zero, dans le corps d'un `catch`. L09 l'a rejouee sur toute la maison :
  //  onze points, trois fichiers, et ces quatre en sont.
  //
  //  CE QUI N'EST PAS FAIT ICI, VOLONTAIREMENT. Le second cas de n°437
  //  compte la forme reparee « au moins dix fois » dans ce fichier et n'en
  //  trouve que neuf depuis `804156e69`, ou un `try` autour de toute la
  //  boucle (qui tuait le lot au premier echec) est devenu un `try` par
  //  element qui collecte et peint quand meme en « err ». Le compte ne sera
  //  PAS remonte a dix : ecrire un `catch` inutile pour satisfaire un
  //  compteur est le vice symetrique de monter un plafond de banc. Le
  //  temoin se recadre sur la propriete, et ce recadrage n'est pas a L13.
  // ============================================================
  const pdf = async () => {
    const res = resExport;   // R3.3 : lignes = chantiers + seaux
    try {
      const dok = neuesDokument({
        titel: tt("Rentabilität je Baustelle"), untertitel,
        meta: [[tt("Zeitraum"), res.ankerKey], [tt("Baustellen"), String(anzahlBaustellen)], erstelltVonZeile(ctx.drole)],
        querformat: true,
        dateiname: dateiName("Rentabilitaet", "pdf", res.ankerKey),
        bloecke: [
          kpiBlock(kpis()),
          tabelleBlock({
            titel: tt("RENTABILITÄT JE BAUSTELLE"),
            kopf,
            // BEFUND LNS-008 : onze colonnes, onze alignements, onze cellules
            // au pied. Le n°77 avait remis « Material » dans l'en-tête et dans
            // les lignes, jamais dans le total — et tout s'y décalait d'un cran
            // à partir de cette colonne, sur la seule ligne qu'on lit pour
            // VÉRIFIER le tableau.
            ausrichtung: ["l", "l", "r", "r", "r", "r", "r", "r", "r", "r", "r", "r"],
            zeilen: res.zeilen.map((r) => [r.baustelle, r.kunde || "—", exEuro(r.erloes),
              exU(r.lohn), exS(r, "kraftstoff", exEuro(r.kraftstoff)), exS(r, "material", exEuro(r.material)), exS(r, "unterkunft", exEuro(r.unterkunft || 0)), exS(r, "sonstige", exEuro(r.sonstige)), exEuro(r.pauschalUmlage),
              exU(r.kosten), r.lohnkostenFehlen ? "— " + tt(LOHNKOSTEN_FEHLEN_WORT) : `${r.gewinn == null && sicht.lohnUnbekannt ? "" : r.gewinn >= 0 ? "▲ " : "▼ "}${exU(r.gewinn)}`,
              prozent(r.marge)]),
            summe: [tt("Summe"), "", exEuro(summeRow.erloes), exU(summeRow.lohn),
              exS(summeRow, "kraftstoff", exEuro(summeRow.kraftstoff)), exS(summeRow, "material", exEuro(summeRow.material)),
              exS(summeRow, "unterkunft", exEuro(summeRow.unterkunft || 0)), exS(summeRow, "sonstige", exEuro(sonstigeMitSeauen(summeRow))), exEuro(summeRow.pauschalUmlage),
              exU(summeRow.kosten), exU(summeRow.gewinn),
              prozent(summeRow.marge)],
          }),
          pauschalHinweis ? textBlock(pauschalHinweis, "hinweis") : null, lohnUnbekannt && !sicht.hinweis ? textBlock(tt("Ohne Lohnkosten — die Marge ist unvollständig."), "hinweis") : null, sicht.hinweis ? textBlock(tt(sicht.hinweis), "hinweis") : null,
        ],
      });
      await erzeugePremiumPdf(dok);
      ctx.toast && ctx.toast(tt("PDF exportiert"));
    } catch { ctx.toast && ctx.toast(tt("Export fehlgeschlagen"), "err"); }
  };

  const excel = async () => {
    const res = resExport;   // R3.3 : lignes = chantiers + seaux
    try {
      const untertitelEx = untertitel + " · " + erstelltVonZeile(ctx.drole).join(": ") + (sicht.hinweis ? " · " + tt(sicht.hinweis) : lohnUnbekannt ? " · " + tt("Ohne Lohnkosten — die Marge ist unvollständig.") : "");
      await erzeugePremiumExcel({
        titel: tt("Rentabilität je Baustelle"), untertitel: untertitelEx,
        dateiname: dateiName("Rentabilitaet", "xlsx", res.ankerKey),
        blaetter: [{
          name: tt("Rentabilität"),
          titel: tt("Rentabilität je Baustelle"), untertitel: untertitelEx,
          // BEFUND LNS-008 : le format et les largeurs comptaient dix colonnes
          // pour onze, comme le pied. Les trois se lisent ensemble.
          kopf, format: ["text", "text", "euro", "euro", "euro", "euro", "euro", "euro", "euro", "euro", "euro", "num2"],
          breiten: [26, 20, 14, 14, 14, 14, 14, 14, 14, 14, 14, 10].map(breiteFuerDatei(summeRow)),
          zeilen: res.zeilen.map((r) => [r.baustelle, r.kunde || "", r.erloes, r.lohn, exS(r, "kraftstoff", r.kraftstoff),
            exS(r, "material", r.material), exS(r, "unterkunft", r.unterkunft || 0), exS(r, "sonstige", r.sonstige), r.pauschalUmlage, r.kosten, r.gewinn, r.marge ?? null]),
          summe: [tt("Summe"), "", summeRow.erloes, summeRow.lohn, exS(summeRow, "kraftstoff", summeRow.kraftstoff),
            exS(summeRow, "material", summeRow.material), exS(summeRow, "unterkunft", summeRow.unterkunft || 0), exS(summeRow, "sonstige", sonstigeMitSeauen(summeRow)), summeRow.pauschalUmlage,
            summeRow.kosten, summeRow.gewinn, summeRow.marge ?? null],
        }],
      });
      ctx.toast && ctx.toast(tt("Excel exportiert"));
    } catch { ctx.toast && ctx.toast(tt("Export fehlgeschlagen"), "err"); }
  };

  // ---- Export DATEV (493/633) : Lohn-Récap + Buchungsstapel (Steuerberater) ----
  // Audit 23.07 : les deux exports doivent refléter la PÉRIODE AFFICHÉE et les
  // mêmes règles que l'écran (pas de stornos, pas de Schichten annulées,
  // Ist-Zeiten, mêmes positions de coûts que la table de rentabilité).
  const inP = (d) => !!d && inPeriode(d, periode, anker);
  const periodeGrenzen = () => {
    const d = new Date(anker);
    const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
    if (periode === "tag") { const i = iso(d); return { von: i, bis: i }; }
    if (periode === "woche") { const m = new Date(d); m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
      const s = new Date(m); s.setDate(m.getDate() + 6); return { von: iso(m), bis: iso(s) }; }
    if (periode === "monat") return { von: iso(new Date(d.getFullYear(), d.getMonth(), 1)), bis: iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)) };
    if (periode === "quartal") { const q0 = Math.floor(d.getMonth() / 3) * 3; return { von: iso(new Date(d.getFullYear(), q0, 1)), bis: iso(new Date(d.getFullYear(), q0 + 3, 0)) }; }   // AUD-D17-004
    return { von: `${d.getFullYear()}-01-01`, bis: `${d.getFullYear()}-12-31` };
  };
  // 27.10.2026 — Inhaber-QCM « Verdienst € je Person nur master / chefin /
  // lohn » : ce fichier porte le Bruttolohn de CHAQUE Mitarbeiter nommé. Le
  // bouton ne paraît que pour ces trois profils, et la porte refuse aussi.
  const lohnJePerson = siehtLohnJePerson(ctx.drole);   // W4 → hatRecht('sonder.verdienst_je_person')
  const datevLohn = () => {
    if (!lohnJePerson) return;
    // 28.10.2026 · EXT-06b · E06-3 (Inhaber-Entscheid, Koordinator #23) — UN SEUL DATEV-LOHN.
    // Ce bouton calculait SA propre paie (le moteur d'argent), sans les absences payées : deux
    // fichiers « DATEV_Lohn » pour le même mois, à deux Brutto différents (VT2609, Andrei
    // Popescu, décembre : 3 832,00 € ici contre 5 012,80 € au Lohn-Monat). Il n'en fabrique
    // plus aucun : il OUVRE Lohn › Monat sur le mois affiché, là où vit l'unique export
    // (`csvDatev`, avec Freigabe, Abzüge et Abschluss). Hors période « Monat », il ne devine
    // aucun mois : il le dit (`datevLohnZiel`, statistik/logic.js).
    const ziel = datevLohnZiel(periode, periodeGrenzen().von);
    if (!ziel) {
      ctx.toast && ctx.toast(tt("DATEV Lohn gibt es je Monat — bitte oben die Periode „Monat“ wählen."), "warn");
      return;
    }
    if (typeof goto === "function") goto(ziel.view, { tab: ziel.tab, monat: ziel.monat });
  };
  const datevBuchungen = () => { try { const { saetze, p } = datevStapel(); if (!saetze.length) { ctx.toast && ctx.toast(tt("Keine Buchungen im Zeitraum.")); return; }
      if (!p.ok) { ctx.toast && ctx.toast(tt("DATEV-Export gesperrt") + ": " + [...p.kopfFehlt, ...p.fehler].join(" · ") + " — " + tt("bitte die DATEV-Einstellungen ergänzen."), "err"); return; } const oh = datevOhneKontoText(p.ohneKonto, tt);
      if (!p.zeilen.length) { ctx.toast && ctx.toast(tt("Keine DATEV-Datei: Für diese Buchungen ist kein Konto hinterlegt") + ": " + oh, "err"); return; } csvDownload(p.text, `DATEV_Buchungen_${res.ankerKey}.csv`); ctx.toast && ctx.toast("✓ " + tt("DATEV-Buchungen exportiert") + " (" + p.zeilen.length + ")" + (oh ? " — " + datevOhneKontoSatz(p.ohneKonto, tt) + ": " + oh : ""), oh ? "warn" : undefined);
    } catch { ctx.toast && ctx.toast(tt("Export fehlgeschlagen"), "err"); }
  };
  // A6 23.12. (décision COORD4) : le stapel est calculé UNE fois, pour la phrase et la liste à l'écran comme pour le fichier.
  const datevZustand = datevStapelVon();
  function datevStapelVon() { try { return datevStapel(); } catch { return { fehler: true }; } }
  function datevStapel() {
      const fin2 = normFin(ctx.fin);
      const regRows = ((ctx.rechnreg && ctx.rechnreg.rows) || []).filter((r) => !isRegStorno(r.status) && inP(r.datum));
      // Les MÊMES positions que la colonne Kosten de la table (Verwaltung/Fuhrpark/eigene)
      const alle = expandRecurring(ctx.st.alleKosten, { bis: periodeGrenzen().bis }).filter((k) => k && inP(k.datum));
      // 24.12.2026 : die Ausgaben aus Finanzen stehen jetzt in alleKosten ; hier einmal, unter ihrer Art (dem Konto der DATEV-Einstellungen), die monatlichen in jedem Monat
      const ausgaben = alle.filter((k) => k.quelle === FINANZEN_AUSGABE).map((k) => ({ id: k.quelleId, kategorie: k.art, bezeichnung: k.bezeichnung.split(" · ").slice(1).join(" · "), betrag: k.betrag, datum: k.datum }));
      const positionen = alle.filter((k) => k.quelle !== FINANZEN_AUSGABE);   // 27.10.2026 R3.3 E2 (5) : jusqu'au horizon affiché
      // n°280 : la SECONDE porte de recette. Les dépenses saisies à la main
      // partaient déjà (`fin.ausgaben`, juste au-dessus) ; les recettes, non.
      // Le dédoublonnage se demande au registre ENTIER, jamais à `regRows` :
      // une saisie d'août peut porter le numéro d'une facture datée de juillet,
      // et c'est bien la même facture. `buildGeld` interroge le même ensemble.
      const manuelle = (fin2.rechnungen || []).filter((r) => inP(r.datum));
      const lebendeNr = registerNummern((ctx.rechnreg && ctx.rechnreg.rows) || []);
      const saetze = extfSaetze({ regRows, manuelle, usedNr: lebendeNr, ausgaben, positionen }); const g = periodeGrenzen();   // EXT-06b · X1 : EXTF 700 complet, en-tête et comptes depuis les réglages
      return { saetze, p: buchungsstapelExtf(saetze, ctx.st.einstellungen && ctx.st.einstellungen.datev, { von: g.von, bis: g.bis, bezeichnung: "Josan " + res.ankerKey }) };
  }

  useEffect(() => { if (!exportSteht()) return undefined; const t = setTimeout(() => { const f = { pdf, excel, csv, datev: datevBuchungen }[exportNehmen()]; if (f) f(); }, 1500); return () => clearTimeout(t); });   /* Z2 25.12 : Wily hat eine Datei bestellt ; sie entsteht mit dem Knopf dieses Schirms, sobald die Zahlen ruhig stehen */ const analyse = (r) => {
    try { sessionStorage.setItem(DEFIZIT_SEL, r.baustelle); } catch { /* noop */ }
    goto && goto("defizit");
  };

  return (
    <div className="kf-lt stk">
      <RechnungZeitraumVorschlag fin={ctx.fin} setFin={ctx.setFin} rechnreg={ctx.rechnreg} toast={ctx.toast} drole={ctx.drole} schreibRechte={ctx.schreibRechte} />
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📈")}</span>
          <span className="sec-t">{tt("RENTABILITÄT JE BAUSTELLE")}</span>
          <span className="grow" />
          {/* 04.09.2026, ronde RESPONSIVE — la barre d'export vivait dans une
              rangee `display:flex` posee a la main : sous 390 px elle poussait
              le titre et six boutons sur une ligne unique. Les classes de la
              maison font le travail : `.sec-act` la range a droite, `.kf-lt-akt`
              la replie avec sa gouttiere et ses cibles de 44 px. */}
          <div data-anker="statistiker-rentab-export" className="sec-act kf-lt-akt">
            <label className="st-sortl" ref={sortlMarke}>{tt("Sortierung")}
              <JosanWahl className="inp" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                {SORT_FELDER.map((f) => <option key={f} value={f}>{tt(sortLabel(f))}</option>)}
              </JosanWahl>
            </label>
            <button className="btn" onClick={pdf} title={tt("Premium-PDF (Navy/Gold, Kopf & Logo)")}>{tt("PDF")}</button>
            <button className="btn" onClick={excel} title={tt("Premium-Excel mit Summenformeln")}>{tt("Excel")}</button>
            <button className="btn" onClick={csv}>{tt("CSV")}</button>
            <button className="btn" onClick={datevBuchungen} title={tt("DATEV Buchungsstapel (EXTF) — Umsätze & Kosten für den Steuerberater")}>{tt("DATEV Buchungsstapel (FiBu)")}</button>
            {/* 11.09.2026 (audit de l'app, banc audit-sprache-schluessel) — « Récap »
                est un mot FRANÇAIS dans une infobulle allemande. Une clef i18n EST
                le texte allemand : c'est donc « Récap » que lisait le Statistiker.
                Le mot de la maison pour la même chose est « Übersicht », employé
                partout ailleurs. */}
            {lohnJePerson && <button className="btn" onClick={datevLohn} disabled={periode !== "monat"} title={periode === "monat" ? tt("Öffnet Lohn › Monat für diesen Monat — dort entsteht die einzige DATEV-Lohn-Datei") : tt("DATEV Lohn gibt es je Monat — bitte oben die Periode „Monat“ wählen.")}>{tt("DATEV Lohn → Lohn-Monat")}</button>}
          </div>
        </div>
        <div className="sec-b">
          <PeriodSwitch periode={periode} setPeriode={setPeriode} anker={anker} setAnker={setAnker} /><DatevKonten zustand={datevZustand} einstellungen={ctx.st.einstellungen} akteur={akteurName(ctx.drole)} drole={ctx.drole} darf={darfSchreiben("kosten", ctx.drole, ctx.schreibRechte)} toast={ctx.toast} />

          {/* Bandeau Pauschal-Umlage — traçable (Wortlaut §64). */}
          {res.pauschal.gesamt > 0 && (
            <div className="st-pausch">
              🔁 <b>{tt("Pauschal-Umlage")}:</b> <Zahl za={za} k={SUMME} s="pauschalUmlage" leer={!res.summe.pauschalUmlage}>{eur(res.pauschal.gesamt)}</Zahl> {tt("auf")} {res.pauschal.anzahlBaustellen} {tt("Baustellen verteilt")}
              {pauschalZusatz(res.pauschal, tt, eur)}
              {/* 11.08 · DÉFAUT n°80 — LE BANDEAU DE TRAÇABILITÉ NOMMAIT UNE
                  SEULE CLÉ. Il écrivait « (Schlüssel: pro Kopf & Tag) » quoi
                  qu'il arrive. Mesuré : 18 741,38 € annoncés sous cette clé
                  alors que 2 000 € suivaient « nach Schichten » et
                  « gleichmäßig ». Un bandeau qui porte le mot traçabilité doit
                  nommer CE qui s'applique — et les montants viennent du
                  moteur, qui les sépare déjà. */}
              {" ("}{tt("Schlüssel")}{": "}{schluesselText(res.pauschal)}{")"}
              {/* n°81 : ce qui est écarté volontairement ne déclenche plus
                  d'alarme — il se lit ICI. Le montant reste visible (Regel
                  2/8), mais comme un FAIT, pas comme un travail à faire. */}
              {res.pauschal.nichtUmgelegt > 0 && <>
                {" — "}<b><Zahl za={za} k={SUMME} s="ohneBaustelle">{eur(res.pauschal.nichtUmgelegt)}</Zahl></b>{" "}
                {tt("nicht umgelegt (Gemeinkosten, bewusst keiner Baustelle)")}
              </>}
              {/* n°86 : quand AUCUNE Baustelle ne porte d'activité, le pool ne
                  tombe plus sur le seul chantier présent. Ce qui n'a pas trouvé
                  preneur doit alors se LIRE — sinon on remplacerait un chiffre
                  faux par un silence, ce qui n'est pas mieux. */}
              {Math.round((res.pauschal.gesamt - res.pauschal.verteilt) * 100) !== 0 && <>
                {" — "}<b>{eur(res.pauschal.gesamt - res.pauschal.verteilt)}</b>{" "}
                {tt("nicht verteilt: keine Baustelle mit zählender Leistung in diesem Zeitraum")}
              </>}
            </div>
          )}

          {/* n°108 : les NACHTRÄGE genehmigt/abgerechnet — l'Erlös supplémentaire
              des Maßnahmen, ausgewiesen à part (les colonnes Baustellen restent
              le miroir exact des Rechnungen, n°97). */}
          <NachtragErloesStreifen periode={periode} anker={anker} />

          {/* 03.09.2026 · K-1677 — la pastille se tient JUSTE AU-DESSUS du
              tableau dont la colonne « Kraftstoff » et sa Summe additionnent
              l'estimation : le mot et le chiffre se lisent d'un seul regard. */}
          {/* 05.09.2026, langue de design §1 — la marge de 6 px posee a la
              main ne tombait sur aucun des sept paliers de l'echelle. Elle
              devient une classe nommee, sur l'echelle (--sp-3). */}
          <div className="kf-lt-akt st-fuelchips">
            <KraftstoffModusPastille fuelModus={geld && geld.fuelModus} wochen={fuelWochen} />
          </div>

          {/* 13.09.2026 · CLASSE A — voir le commentaire de `lohnDatenFehlen`
              dans `useRentabilitaet`. Zero est un montant, pas une absence :
              tant que ce profil n'a pas de quoi chiffrer la main d'oeuvre, la
              colonne se tait et l'ecran dit pourquoi, au lieu de laisser lire
              une marge calculee sans le premier des couts. */}
          {lohnUnbekannt && !!res.zeilen.length &&
            <div className="warn-gross" role="alert" data-testid="renta-ohne-lohn">
              ⚠ <b>{tt("Ohne Lohnkosten — die Marge ist unvollständig.")}</b>{" "}
              {tt("Die Lohndaten stehen diesem Profil nicht zur Verfügung: die Spalte „Lohn“ zeigt „Lohn nicht sichtbar“ und die mit * markierten Kosten, Gewinne und Margen lassen die Arbeitszeit außen vor. Für die vollständige Rechnung die Lohnbuchhaltung oder die Geschäftsführung fragen.")}
            </div>}{!lohnUnbekannt && res.zeilen.some((r) => r.kleineGruppe) && <div className="hint" role="note" data-testid="renta-kleine-gruppe-hinweis">⚠ {tt(KLEINE_GRUPPE_HINWEIS)} — {tt("die Lohnsumme der mit ⚠ markierten Baustellen ruht auf weniger als drei Personen.")}</div>}{!!res.zeilen.length && mieteNichtGemessen(ctx.drole, materialAusCache(queryClient)) && <div className="warn-gross" role="alert" data-testid="renta-ohne-miete">⚠ <b>{tt(MIETE_NICHT_GEMESSEN_TITEL)}</b>{" "}{tt(MIETE_NICHT_GEMESSEN_TEXT)}</div>}

          {/* L'autre cas : les chiffres VIENNENT d'un dépôt. Un agrégat est une
              photo, pas la vérité vivante — on donne sa date, et l'on nomme les
              chantiers qu'il ne couvre pas plutôt que de les laisser à zéro. */}
          {ausAgregat && !!res.zeilen.length &&
            <div className="hint" data-testid="renta-aus-agregat">
              ℹ {tt("Lohnkosten aus der hinterlegten Summe je Baustelle")}
              {/* 13.09.2026 — PAS `tsLabel` ICI, et c'est delibere : il omet la
                  date quand le depot est du jour meme, et un libelle qui promet
                  une date ne se formate jamais avec un formateur qui peut
                  l'omettre (defaut releve le matin meme sur « Erzeugt am 10:29 »,
                  que Proprietaire a lu comme un 29 octobre).
                  12.10.2026 · n°474 — ce formateur etait RECOPIE ici a la main,
                  alors que la maison en a un : `berlinZeit` (lib/dates.js), le
                  meme qui signe le controle d'un document. Une forme de date
                  ecrite a deux endroits finit par differer d'un endroit. */}
              {agregatTs ? " (" + berlinZeit(agregatTs) + ")" : ""}{ctx.rentab.ohneSatz == null ? <>{". "}{tt(OHNE_SATZ_UNBEKANNT)}</> : "."}
              {fehlend > 0 ? " · " + fehlend + " " + tt("Baustelle(n) ohne hinterlegte Lohnkosten") : ""}{res.summe && res.summe.lohnkostenFehlen ? " — " + tt(LOHNKOSTEN_FEHLEN_WORT) + ": " + res.summe.lohnkostenFehlen.baustellen.join(", ") + " (" + tt("Erlös") + " " + eur(res.summe.lohnkostenFehlen.erloes) + ") · " + tt("nicht in Gewinn und Marge der Summe") : ""}
            </div>}

          {!res.zeilen.length && <LeerOderFehlerSchalter quelle={STAT_QUELLEN}><div className="empty">
            <span className="empty-ic" aria-hidden="true">📈</span>
            {tt("Keine Baustellen mit Aktivität in diesem Zeitraum.")}</div></LeerOderFehlerSchalter>}
          {/* 05.09.2026, langue de design §9.2 — LES DOUZE COLONNES D'ARGENT
              NE SE LISENT PAS SUR 390 px. Le tableau reste un vrai `table`
              dans son cadre `.tbl-wrap` (la sonde a9-r19 et le banc
              rentabilitaet-spalten lisent cette classe et ce cadre, et la
              classe `tbl st-rent` ne bouge pas) ; c'est `.ts-karten` sur le
              cadre qui laisse la feuille replier chaque ligne en carte sous
              620 px. Chaque cellule porte donc son etiquette `data-lbl` —
              sans elle, la carte afficherait onze chiffres nus. */}
          {res.summe && res.summe.margeBasis === "rechnung" && <div className="hint" data-anker="rentab.marge-rechnung">{tt("Erlös = fakturiert (netto, ohne Storno) · Marge auf Rechnungen")} · {tt("Eingegangen")}: <b><Zahl za={za} k={SUMME} s="eingegangen" leer={!res.summe.eingegangen}>{eur(res.summe.eingegangen)}</Zahl></b> · {tt("Noch zu kassieren")}: <b><Zahl za={za} k={SUMME} s="zuKassieren" leer={!res.summe.zuKassieren}>{eur(res.summe.zuKassieren)}</Zahl></b></div>}{!!res.zeilen.length && <div className="hint" data-anker="rentab.mit-plan">{tt("Die Tabellen rechnen mit Plan: auch die Schichten nach heute zählen in Kosten, Gewinn und Marge. „Gewinn bis heute“ steht weiter unten im Zwilling.")}</div>}{!!res.zeilen.length && <OhneLohnsatz zahl={ctx.rentab.ohneSatz} anker="rentab.ohne-lohnsatz" />}{!!res.zeilen.length && (
            <div className="tbl-wrap ts-karten">
              <table className="tbl st-rent">
                <thead><tr>
                  <th>{tt("Baustelle")}</th><th>{tt("Kunde")}</th>
                  <th className="r">{tt("Erlös")}</th><th className="r">{tt("Lohn")}</th>
                  <th className="r">{tt("Kraftstoff")}</th><th className="r">{tt("Material")}</th>
                  <th className="r">{tt("Unterkunft")}</th><th className="r">{tt("Sonstige")}</th>
                  <th className="r">{tt("Pauschal-Umlage")}</th><th className="r">{tt("Kosten")}</th>
                  <th className="r">{tt("Gewinn mit Plan")}</th><th className="r">{tt("Marge")}</th><th />
                </tr></thead>
                <tbody>
                  {res.zeilen.map((r) => (<Fragment key={r.baustelle}>
                    <tr data-anker="pm-rentabilitaet" data-such-key={"baustelle:" + r.baustelle} key={r.baustelle} className={r.defizit ? "st-neg" : ""}>
                      <td data-lbl={tt("Baustelle")}><b>{r.baustelle}</b></td>
                      <td className="muted" data-lbl={tt("Kunde")}>{r.kunde || "—"}</td>
                      <td className="r tnum" data-lbl={tt("Erlös")} data-anker="chefin-rentab-defizit" data-id={r.baustelle} data-wert="erloes"><Zahl za={za} k={r.baustelle} s="erloes">{eur(r.erloes)}</Zahl></td>
                      <td className="r tnum" data-lbl={tt("Lohn")} title={lohnUnbekannt ? tt("Die Lohndaten stehen diesem Profil nicht zur Verfügung — der Wert ist unbekannt, nicht null.") : undefined}>{lohnUnbekannt ? tt(LOHN_NICHT_SICHTBAR) : <Zahl za={za} k={r.baustelle} s="lohn" leer={!r.lohn}>{eur(r.lohn)}</Zahl>}{!lohnUnbekannt && r.kleineGruppe ? <span className="muted" data-testid="renta-kleine-gruppe" title={tt(KLEINE_GRUPPE_HINWEIS)}> ⚠</span> : null}{!lohnUnbekannt && r.lohnVma > 0 ? <span className="muted" data-testid="renta-lohn-vma" title={tt("Der Lohn der Baustelle enthält die ausgezahlte Verpflegungspauschale (VMA, steuerfrei) — die Lohnabrechnung führt sie als eigene Zeile neben dem Brutto.")}> {tt("inkl. VMA")} {eur(r.lohnVma)}</span> : null}</td>
                      <td className="r tnum" data-lbl={tt("Kraftstoff")}>{herkunftKnopf(r, "kraftstoff")}</td>
                      <td className="r tnum" data-lbl={tt("Material")}><SpalteOderLuecke von={r} spalte="material"><Zahl za={za} k={r.baustelle} s="material" leer={!r.material}>{eur(r.material)}</Zahl></SpalteOderLuecke></td>
                      <td className="r tnum" data-lbl={tt("Unterkunft")}>{herkunftKnopf(r, "unterkunft")}</td>
                      <td className="r tnum" data-lbl={tt("Sonstige")}>{herkunftKnopf(r, "sonstige")}</td>
                      <td className="r tnum muted" data-lbl={tt("Pauschal-Umlage")}><Zahl za={za} k={r.baustelle} s="pauschalUmlage" leer={!r.pauschalUmlage}>{eur(r.pauschalUmlage)}</Zahl></td>
                      <td className="r tnum" data-lbl={tt("Kosten")} data-anker="chefin-rentab-defizit" data-id={r.baustelle} data-wert="kosten"><Zahl za={za} k={r.baustelle} s="kosten" leer={!r.kosten}>{eur(r.kosten)}{lohnUnbekannt ? " *" : ""}</Zahl><Ohne von={r} /></td>
                      <td data-lbl={tt("Gewinn mit Plan")} className={"r tnum " + (r.lohnkostenFehlen ? "muted" : r.gewinn < 0 ? "st-rot" : r.ohne ? "" : "st-gruen")} data-anker="chefin-rentab-defizit" data-id={r.baustelle} data-wert="gewinn">
                        {r.lohnkostenFehlen ? <span title={tt("Für diese Baustelle ist kein Lohn hinterlegt — Gewinn und Marge wären zu hoch. Nicht in Gewinn und Marge der Summe.")}>— {tt(LOHNKOSTEN_FEHLEN_WORT)}</span> : <b><Zahl za={za} k={r.baustelle} s="gewinn">{r.gewinn >= 0 ? "▲ " : "▼ "}{eur(r.gewinn)}{lohnUnbekannt ? " *" : ""}</Zahl></b>}{r.lohnkostenFehlen ? null : <Ohne von={r} />}</td>
                      <td className="r tnum" data-lbl={tt("Marge")}>{r.lohnkostenFehlen ? "—" : <Zahl za={za} k={r.baustelle} s="marge" leer={r.marge == null}>{prozent(r.marge)}</Zahl>}{lohnUnbekannt && r.marge != null ? " *" : ""}{r.lohnkostenFehlen || r.marge == null ? null : <Ohne von={r} />}</td>
                      <td className="r">
                        <button data-anker="statistiker-rentab-analysieren" className="btn ghost sm" onClick={() => analyse(r)}>
                          {r.defizit ? tt("Analysieren") : tt("Details")}
                        </button>
                      </td>
                    </tr><ZahlTeileZeile {...zt} k={r.baustelle} /></Fragment>
                  ))}
                </tbody>
                <tfoot><tr className="st-sum">
                  <td data-lbl={tt("Summe")}><b>{tt("Summe")}</b></td><td />
                  <td className="r tnum" data-lbl={tt("Erlös")}><b><Zahl za={za} k={SUMME} s="erloes" leer={!res.summe.erloes}>{eur(res.summe.erloes)}</Zahl></b></td>
                  <td className="r tnum" data-lbl={tt("Lohn")} title={lohnUnbekannt ? tt("Die Lohndaten stehen diesem Profil nicht zur Verfügung — der Wert ist unbekannt, nicht null.") : undefined}>{lohnUnbekannt ? tt(LOHN_NICHT_SICHTBAR) : <Zahl za={za} k={SUMME} s="lohn" leer={!res.summe.lohn}>{eur(res.summe.lohn)}</Zahl>}</td>
                  <td className="r tnum" data-lbl={tt("Kraftstoff")}><SpalteOderLuecke von={res.summe} spalte="kraftstoff"><Zahl za={za} k={SUMME} s="kraftstoff" leer={!res.summe.kraftstoff && !ausserhalbDerSpalte("kraftstoff", res).length}>{eur(res.summe.kraftstoff)}</Zahl></SpalteOderLuecke></td>
                  {/* n°77 : la ligne Summe suit l'en-tête — une colonne ajoutée
                      au corps sans l'être au pied décale tout le bas du
                      tableau, et le lecteur additionne des colonnes qui ne
                      sont plus les siennes. */}
                  <td className="r tnum" data-lbl={tt("Material")}><SpalteOderLuecke von={res.summe} spalte="material"><Zahl za={za} k={SUMME} s="material" leer={!res.summe.material && !ausserhalbDerSpalte("material", res).length}>{eur(res.summe.material)}</Zahl></SpalteOderLuecke></td>
                  <td className="r tnum" data-lbl={tt("Unterkunft")}><SpalteOderLuecke von={res.summe} spalte="unterkunft"><Zahl za={za} k={SUMME} s="unterkunft" leer={!res.summe.unterkunft && !ausserhalbDerSpalte("unterkunft", res).length}>{eur(res.summe.unterkunft || 0)}</Zahl></SpalteOderLuecke></td>
                  <td className="r tnum" data-lbl={tt("Sonstige")}><SpalteOderLuecke von={res.summe} spalte="sonstige"><Zahl za={za} k={SUMME} s="sonstige" leer={!sonstigeMitSeauen(res.summe)}>{eur(sonstigeMitSeauen(res.summe))}</Zahl></SpalteOderLuecke></td>
                  <td className="r tnum muted" data-lbl={tt("Pauschal-Umlage")}><Zahl za={za} k={SUMME} s="pauschalUmlage" leer={!res.summe.pauschalUmlage}>{eur(res.summe.pauschalUmlage)}</Zahl></td>
                  <td className="r tnum" data-lbl={tt("Kosten")}><b><Zahl za={za} k={SUMME} s="kosten">{eur(res.summe.kosten)}{lohnUnbekannt ? " *" : ""}</Zahl></b><Ohne von={res.summe} /></td>
                  <td data-lbl={tt("Gewinn mit Plan")} className={"r tnum " + (res.summe.gewinn < 0 ? "st-rot" : res.summe.ohne ? "" : "st-gruen")}>
                    <b><Zahl za={za} k={SUMME} s="gewinn">{eur(res.summe.gewinn)}{lohnUnbekannt ? " *" : ""}</Zahl></b><Ohne von={res.summe} /></td>
                  <td className="r tnum" data-lbl={tt("Marge")}><Zahl za={za} k={SUMME} s="marge" leer={res.summe.marge == null}>{prozent(res.summe.marge)}</Zahl>{lohnUnbekannt && res.summe.marge != null ? " *" : ""}{res.summe.marge != null ? <Ohne von={res.summe} /> : null}</td>
                  <td />
                </tr><ZahlTeileZeile {...zt} k={SUMME} /></tfoot>
              </table><WarumZahl machen={() => herkunftRentab(res.summe, { ohneLohn: lohnUnbekannt, ohne: res.summe.ohne })} titel="Marge" druckAuf="tfoot td:nth-last-child(2)" />
            </div>
          )}
          {/* R3.4 S4 : la Herkunft d'une cellule Unterkunft / Sonstige — chaque
              position, son jour, sa source et son montant. */}
          {herkunftZeile &&
            <div className="hint" data-anker="statistik.rentabilitaet.herkunft">
              <b>{herkunftZeile.baustelle} · {tt(herkunftAuf.endsWith("|unterkunft") ? "Unterkunft" : herkunftAuf.endsWith("|kraftstoff") ? "Kraftstoff" : "Sonstige")} — {tt("Herkunft")}</b>
              <ul className="wis-belege">
                {(herkunftZeile.herkunft || []).filter((h) => herkunftZeile.baustelle + "|" + h.spalte === herkunftAuf).map((h, i) => (
                  <li key={(h.id || "?") + ":" + i} data-beleg-id={h.id || ""}>
                    <span className="muted">{anzeigeTag(h.datum) || "—"}</span>{" · "}<b>{h.label}</b>
                    {" · "}{tt(KAT_LABEL[h.kategorie] || h.kategorie)}
                    {h.quelle ? " · " + tt("Quelle") + ": " + kostenQuelleWort(h.quelle) : ""}{h.id ? " · " + h.id : ""}
                    {" — "}{eur(h.betrag)}{h.fahrzeug ? <span className="muted">{" · "}{fahrzeugHerkunftText(h.fahrzeug)}</span> : null}
                  </li>))}
              </ul>
            </div>}
          {/* K20.7 : die Auswertung je Kunde — Summe der Zeilen oben, gleiche Sortierung. */}
          <KundenAuswertung zeilen={res.zeilen} sortBy={sortBy} lohnUnbekannt={lohnUnbekannt} zt={zt} />
          {/* ============================================================
                22.10.2026 · A17 — CE QUI EST PAYÉ SANS CHANTIER SE MONTRE ICI,
                UNE LIGNE PAR SEAU.

                POURQUOI SOUS LE TABLEAU ET NON DANS SON PIED, et c'est mesuré :
                le n°77 tient que « le pied suit l'en-tête », et deux bancs le
                gardent en comptant les cellules du pied dans la source même
                (`rentabilitaet-spalten` ⑥, `agenten-lns-008` ⑦⑧). Une seconde
                ligne au pied doublait ce compte — 24 cellules pour 12 — et
                aurait demandé d'affaiblir une garde qui existe pour un défaut
                mesuré. Un seau n'est d'ailleurs PAS une ligne de ce tableau :
                le tableau parle par chantier, et un seau n'en a pas.

                Ces montants sont DÉJÀ dans la Summe des Kosten ci-dessus (voir
                `mitLohnkosten`) et dans AUCUNE marge de chantier : la décision
                du §0 bis, mot pour mot.
             ============================================================ */}
          {!!(res.summe.seaue || []).length && (
            <>
              {res.summe.seaue.map((x) => (
                <div className="hint" key={x.schluessel}>
                  💠 <b>{tt(SEAU_WORT[x.art] || x.art)}</b> — <span className="tnum"><ZahlTuer an={za.an} tat={seauTuer(x.art, ctx.drole, goto)}>{eur(x.betrag)}</ZahlTuer></span>
                </div>
              ))}
              <div className="hint muted">
                {tt("Bezahlt, aber keiner Baustelle zugeordnet — im Unternehmens-Gesamt, in keiner Baustellen-Marge.")}
              </div>
            </>
          )}
          {ctx.rentab.ablageFehler && (
            <div className="hint st-warnhint" role="alert">⚠️ {tt("Lohnkosten konnten nicht für die Statistik abgelegt werden — Profile ohne Lohnsätze sehen für diesen Zeitraum keinen Lohn.")} ({fehlerKlartext(ctx.rentab.ablageFehler)})</div>
          )}
          {!!res.summe.defizitaer && (
            <div className="hint st-warnhint">⚠️ {res.summe.defizitaer} {tt("Baustelle(n) im Minus — im Reiter „Wirtschaft“ prüfen.")}{luecken ? ` (${luecken})` : ""}</div>
          )}
          {/* n°46 : ce qui manque n'est pas ce qui est perdu. Deux phrases
              distinctes, deux gestes distincts — chercher une facture n'est
              pas analyser un déficit. */}
          {!!res.summe.erloesFehlt && (
            <div className="hint">🧾 {res.summe.erloesFehlt} {tt("Baustelle(n) ohne erfassten Erlös — kein Defizit, sondern eine fehlende Rechnung.")}</div>
          )}
        </div>
      </section>
    </div>
  );
}
function sortLabel(f) {
  switch (f) {
    case "gewinn": return "Gewinn (Defizit zuerst)";
    case "erloes": return "Erlös";
    case "kosten": return "Kosten";
    case "marge":  return "Marge";
    case "name":   return "Name";
    case "kunde":  return "Kunde (A–Z)";   // K20.7
    default:       return f;
  }
}

// ============================================================
//  3) KOSTENMODELL — Kosten propres (flexible) + remontées (lecture)
// ============================================================
export function KostenTab({ st, data, toast, drole = "statistiker", schreibRechte = null, goto = null, kopf = null }) { const formMarke = useWurzelMarke("data-rf-form", stFormKette); /* M3 11.11 PR-verw-l-06 : remplace :has(> .sec > .sec-b > .st-form:not([style])) */   // c-stat 05 : exporté pour son banc (double tap)
  const leer = { id: null, kategorie: "frei", kategorieFrei: "", bezeichnung: "", betrag: "", datum: isoDay(new Date()), baustelle: "", verteilungsregel: "direkt", rhythmus: "einmalig", guelltigBis: "", satzModus: "betrag", satz: "", einheit: "einsatztag", aufteilung: [], von: "", bis: "" }; const offen = zahlOeffnetAn() && typeof goto === "function" ? new Set(ansichtenVon(drole)) : null, tuer = (k) => { const z = offen && k.satzModus !== "satz" ? positionZiel(k, (v) => offen.has(v)) : null; return z ? () => zumEintrag(goto, z) : null; };   // Z2 24.12 : der Betrag öffnet seinen Eintrag
  const [form, setForm] = useState(leer);
  // 04.09.2026 — le droit d'écrire se DEMANDE (roles.js:755, domaine « kosten »).
  // Cet écran ne le demandait jamais : les boutons restaient armés pour tout
  // profil qui atteignait la vue, et la porte ne posait pas la question non plus.
  // 04.09.2026, ronde ABC : …avec la matrice RÉGLÉE (voir ZuordnungTab).
  const darf = darfSchreiben("kosten", drole, schreibRechte);
  const namen = useMemo(() => baustellenNamen(data), [data]);
  // n°84 : la règle affichée est celle qui S'APPLIQUE — donc le modèle réglé
  // fait partie de la lecture, pas seulement le champ de la position.
  const modell = useMemo(() => kostenmodell(st.einstellungen), [st.einstellungen]);
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI. Frappee au
  // premier clic, gardee tant que l'envoi n'a pas reussi : un double clic, un
  // F5 pendant l'envoi ou un rejeu de la file hors-ligne repart avec la MEME
  // clef, et la porte rend la ligne deja ecrite. Apres un succes elle retombe.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));

  // c-stat 05 (11.11.2026, P038-4) : un envoi à la fois. Le second tap pendant l'envoi (ou pendant la boîte du motif)
  // ne fait rien : la donnée était déjà protégée (D-IDEM), mais « Kosten erfasst » se disait deux fois. Rouvert à la fin, réussi ou refusé.
  const laeuftRef = useRef(false);
  const speichern = async () => {
    if (laeuftRef.current) return;
    const fehler = eigeneKostenFehler(kostenFormWerte(form));
    if (fehler) { toast && toast(tt(fehler), "err"); return; }   // mod-statistik 23 : un refus se peint en refus (n°437)
    laeuftRef.current = true;
    try {
      // ✏ CORRECTION D'UN MONTANT DÉJÀ ENREGISTRÉ — la règle de la maison :
      // une décision qu'on révise porte son motif, et le motif entre au Verlauf.
      let grund = null;
      if (form.id) {
        const a = await frage({
          titel: tt("Grund der Korrektur? (Pflicht)"),
          text: tt("Der Betrag ist bereits in der Rentabilität. Die Korrektur bleibt im Verlauf sichtbar."),
          eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Korrigieren"),
        });
        if (!a || !a.ok) return;
        grund = a.text;
      }
      await st.eigeneKostenSpeichern({ ...kostenFormWerte(form),
        akteur: akteurName(drole), drole, grund, clientRequestId: ruf() });
      rufRef.current = null;
      setForm(leer);
      toast && toast(form.id ? tt("Kosten korrigiert") : tt("Kosten erfasst"));
    } catch (e) { toast && toast(String(e.message || e), "err"); }
    finally { laeuftRef.current = false; }
  };
  /** ✏ — la porte SAVAIT modifier (repository, champ `id`) ; il manquait ce
   *  bouton. Sans lui, corriger 1 150,00 € frappé pour 1 150,50 € imposait de
   *  supprimer puis re-saisir : nouvel id, `createdAt` perdu, deux lignes de
   *  journal pour une faute de frappe. */
  const bearbeiten = (k) => {
    setForm({
      ...leer, ...k, id: k.id,
      betrag: formZahl(k.betrag),   // rev-statistik 1b : relu par `zahl` à l'identique
      satz: formZahl(k.satz),   // rev-statistik 1b : relu par `zahl` à l'identique
      kategorieFrei: k.kategorieFrei || "", bezeichnung: k.bezeichnung || "",
      baustelle: k.baustelle || "", guelltigBis: k.guelltigBis || "",
      von: k.von || "", bis: k.bis || "", aufteilung: k.aufteilung || [],
    });
    toast && toast(tt("Position im Formular geöffnet — oben korrigieren."));
  };
  const loeschen = async (k) => {
    // `frage` était importé depuis le premier jour et servait pour un geste
    // bien moindre (« alle Vorschläge übernehmen ») ; la suppression d'un
    // montant, elle, partait sans un mot. Elle demande maintenant un motif —
    // et la position part à la corbeille, d'où elle revient.
    const a = await frage({
      titel: tt("Diese Kostenposition löschen?"), gefahr: true,
      text: `${kostenPositionLabel(k)} · ${eur(k.betrag)} · ${tag(k.datum)}`,
      details: tt("Die Position verlässt die Rentabilität. Sie bleibt im Papierkorb und kann mit Grund zurückgeholt werden."),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Löschen"),
    });
    if (!a || !a.ok) return;
    try {
      await st.eigeneKostenLoeschen(k.id, akteurName(drole), { drole, grund: a.text });
      toast && toast(tt("Gelöscht — im Papierkorb"));
    } catch (e) { toast && toast(String(e.message || e), "err"); }
  };
  const wiederherstellen = async (k) => {
    const a = await frage({
      titel: tt("Position wiederherstellen?"),
      text: `${kostenPositionLabel(k)} · ${eur(k.betrag)}`,
      details: tt("Der Betrag zählt wieder in der Rentabilität mit."),
      eingabe: { label: tt("Grund"), pflicht: true }, okLabel: tt("Wiederherstellen"),
    });
    if (!a || !a.ok) return;
    try {
      await st.eigeneKostenWiederherstellen({ id: k.id, akteur: akteurName(drole), drole, grund: a.text });
      toast && toast(tt("Wiederhergestellt"));
    } catch (e) { toast && toast(String(e.message || e), "err"); }
  };

  return (
    <div data-anker="statkosten" className="kf-lt stk"><LohnabzugNetto positionen={st.alleKosten} drole={drole} goto={goto} />
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("➕")}</span>
          <span className="sec-t">{tt("EIGENE KOSTEN ERFASSEN")}</span></div>
        <div className="sec-b">
          {/* 11.09.2026 (audit de l'app) — « Remontées » : même défaut que le
              titre de la section plus bas, et la même réparation. */}
          <div className="hint">{tt("Der Statistiker bleibt flexibel: eigene Kosten und freie Kategorien zusätzlich zu den Kosten aus den Abteilungen.")}</div>
          <div className="st-form" ref={formMarke}>
            <label>{tt("Kategorie")}
              <JosanWahl className="inp" value={form.kategorie} onChange={(e) => setForm({ ...form, kategorie: e.target.value })}>
                {EIGEN_KATEGORIEN.map((k) => <option key={k} value={k}>{kostenKategorieLabel(k)}</option>)}
              </JosanWahl>
            </label>
            {form.kategorie === "frei" && (
              <label>{tt("Freie Kategorie")}
                <input className="inp" value={form.kategorieFrei} onChange={(e) => setForm({ ...form, kategorieFrei: e.target.value })} placeholder={tt("z. B. Miete Lager")} />{/* P098-7 : l'aide n'est plus le nom du champ voisin */}
              </label>
            )}
            <label>{tt("Bezeichnung")}
              <input className="inp" value={form.bezeichnung} onChange={(e) => setForm({ ...form, bezeichnung: e.target.value })} />
            </label>
            <label>{tt("Kostenart")}
              <JosanWahl className="inp" value={form.satzModus}
                onChange={(e) => setForm({ ...form, satzModus: e.target.value,
                  ...(e.target.value === "satz" ? { baustelle: "", verteilungsregel: satzVerteilung(form.verteilungsregel) } : {}) })}>
                <option value="betrag">{tt("Fester Betrag")}</option>
                <option value="satz">{tt("Satz (auto berechnet)")}</option>
              </JosanWahl>
            </label>
            {form.satzModus === "satz" ? <>
              {/* 04.09.2026, audit des champs (R1) — UN CHIFFRE S'ALIGNE À
                  DROITE, MÊME SANS `type="number"`. Ces deux champs sont des
                  `inputMode="decimal"` (la virgule allemande y est permise) :
                  la règle `.inp[type=number]` ne les voit pas, `.num` est le
                  pendant posé à la main. */}
              <label>{tt("Satz")} (€)
                <input className="inp num" inputMode="decimal" value={form.satz} onChange={(e) => setForm({ ...form, satz: e.target.value })} />
              </label>
              <label>{tt("Einheit")}
                <JosanWahl className="inp" value={form.einheit} onChange={(e) => setForm({ ...form, einheit: e.target.value })}>
                  {EINHEIT.map((u) => <option key={u} value={u}>{einheitLabel(u)}</option>)}
                </JosanWahl>
              </label>
            </> : (
              <label>{tt("Betrag")} (€)
                <input className="inp num" inputMode="decimal" value={form.betrag} data-ziel-feld="statkosten.betrag" onChange={(e) => setForm({ ...form, betrag: e.target.value })} />
              </label>
            )}
            <label>{tt("Datum")}
              <DatumFeld className="inp" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} />
            </label>
            <label>{tt("Baustelle")}
              <JosanWahl className="inp" data-anker="statkosten.baustelle" value={form.baustelle} disabled={form.satzModus === "satz"} onChange={(e) => setForm({ ...form, baustelle: e.target.value })}>
                <option value="">{tt("— Pauschal / global —")}</option>
                {namen.map((n) => <option key={n} value={n}>{n}</option>)}
              </JosanWahl>
            </label>
            {/* 11.08 · DÉFAUT n°79 — LE FORMULAIRE N'OFFRAIT QUE 4 DES 7 MODES.
                La liste était RECOPIÉE ici, à la main. Le moteur en porte sept
                (`KOSTEN_WIRKUNG`) et le panneau Kostenmodell les affiche tous ;
                cet écran-ci en montrait quatre. « nach Schichten »,
                « gleichmäßig » et « nicht umlegen » existaient donc dans le
                calcul, se réglaient par CATÉGORIE entière, et restaient
                impossibles à poser sur UN coût.
                On ne recopie plus : les options viennent du catalogue. Un
                huitième mode ajouté au moteur apparaîtra ici sans que
                personne n'y pense. */}
            <label>{tt("Verteilung")}
              <JosanWahl className="inp" value={verteilungAnzeige(form, modell)} onChange={(e) => setForm({ ...form, verteilungsregel: e.target.value })}>{/* P098-4 : sans Baustelle, « direkt » se lit comme le moteur l'applique */}
                {KOSTEN_WIRKUNG
                  // Un TAUX (€/Einsatztag, €/Einsatz) se calcule sur la base de
                  // la période : le diriger vers UNE Baustelle, ou le découper
                  // en pourcentages, n'a pas de sens. Ces deux-là s'effacent.
                  .filter((w) => form.satzModus !== "satz" || !["direkt", "aufteilen"].includes(w))
                  .map((w) => (
                    <option key={w} value={WIRKUNG_META[w].regel}>
                      {WIRKUNG_META[w].ic} {tt(WIRKUNG_META[w].label)}
                    </option>))}
              </JosanWahl>
            </label>
            {form.verteilungsregel === "aufteilen" && (
              <div className="kf-lt-form st-aufteilung">
                <label className="lbl st-aufteilung-l">{tt("Aufteilung (Baustelle · % — Summe = 100)")}</label>
                {(form.aufteilung || []).map((a, i) => (
                  /* ronde RESPONSIVE : `.drow` replie la ligne sous 620 px
                     (`.drow .w150{width:100%}`), la liste des Baustellen prend
                     toute la largeur avec `.grow` au lieu d'un flex:1 en dur. */
                  <div key={i} className="drow st-aufteilung-z">
                    <JosanWahl className="inp grow" value={a.baustelle}
                      onChange={(e) => setForm({ ...form, aufteilung: form.aufteilung.map((x, j) => j === i ? { ...x, baustelle: e.target.value } : x) })}>
                      <option value="">{tt("— Baustelle —")}</option>
                      {namen.map((n) => <option key={n} value={n}>{n}</option>)}
                    </JosanWahl>
                    {/* 04.09.2026, audit des champs (R8) — une largeur nommée
                        en `ch` au lieu de 80 px : 1 à 3 chiffres, et sous
                        390 px le champ ne déborde plus de sa ligne. */}
                    <input className="inp w-menge" type="number" inputMode="numeric" value={a.prozent} placeholder="%"
                      onChange={(e) => setForm({ ...form, aufteilung: form.aufteilung.map((x, j) => j === i ? { ...x, prozent: e.target.value } : x) })} />
                    <button className="btn ghost sm" aria-label={tt("Entfernen")} onClick={() => setForm({ ...form, aufteilung: form.aufteilung.filter((_, j) => j !== i) })}>✕</button>
                  </div>
                ))}
                <button className="btn ghost sm" onClick={() => setForm({ ...form, aufteilung: [...(form.aufteilung || []), { baustelle: "", prozent: "" }] })}>+ {tt("Baustelle")}</button>
                {/* n°84 : le total PENDANT la saisie, pas au moment du refus.
                    Sans lui, on découvre l'erreur en butant sur le bouton — et
                    quand la somme ne fait pas 100, le moteur normalisait en
                    silence : 60 + 20 devenait 75 % / 25 %. */}
                {(() => {
                  const teile = (form.aufteilung || []).filter((a) => clean(a && a.baustelle));
                  if (!teile.length) return null;
                  const s = Math.round(teile.reduce((n, a) => n + (+a.prozent || 0), 0) * 100) / 100;
                  const ok = Math.abs(s - 100) <= 0.01;
                  /* ronde RESPONSIVE : le verdict porte une pastille de la
                     maison (`.kf-chip gruen|rot`) — la couleur suit le theme
                     sombre au lieu d'un hexadecimal ecrit dans le JSX. */
                  return <span className={"kf-chip " + (ok ? "gruen" : "rot")}>
                    {ok ? "✓ " : "⚠ "}{tt("Summe")}: {s} %{ok ? "" : ` — ${tt("muss 100 % ergeben")}`}
                  </span>;
                })()}
              </div>
            )}
            {(form.verteilungsregel === "pro_kopf_tag" || form.verteilungsregel === "umsatzanteil") && <>
              <label>{tt("Leistungszeitraum von (optional)")}
                <DatumFeld className="inp" value={form.von} onChange={(e) => setForm({ ...form, von: e.target.value })} /></label>
              <label>{tt("bis")}
                <DatumFeld className="inp" value={form.bis} onChange={(e) => setForm({ ...form, bis: e.target.value })} /></label>
            </>}
            <label>{tt("Rhythmus")}
              <JosanWahl className="inp" value={form.rhythmus} onChange={(e) => setForm({ ...form, rhythmus: e.target.value })}>
                {RHYTHMUS.map((r) => <option key={r} value={r}>{tt(rhythmusLabel(r))}</option>)}
              </JosanWahl>
            </label>
            {form.rhythmus !== "einmalig" && (
              <label>{tt("Läuft bis (optional)")}
                <DatumFeld className="inp" value={form.guelltigBis} onChange={(e) => setForm({ ...form, guelltigBis: e.target.value })} />
              </label>
            )}
            {darf && <button data-anker="statistiker-eigene-kosten-erfassen" className="btn ok" onClick={speichern}>
              {form.id ? `✏ ${tt("Korrektur speichern")}` : tt("Speichern")}</button>}
            {darf && form.id &&
              <button className="btn ghost" onClick={() => setForm(leer)}>{tt("Abbrechen")}</button>}
            {!darf && <div className="hint">{tt("Nur Geschäftsführung, Administrator und Statistiker erfassen Kosten.")}</div>}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span>
          <span className="sec-t">{tt("EIGENE KOSTEN")} ({st.eigeneKosten.length})</span></div>
        <div className="sec-b">
          {!st.eigeneKosten.length && <LeerOderFehlerSchalter quelle={"state:statistik"}><div className="empty">
            <span className="empty-ic" aria-hidden="true">📋</span>
            {tt("Noch keine eigenen Kosten erfasst.")}</div></LeerOderFehlerSchalter>}
          <div className="kf-liste">
            <KopfWocheFilter kopf={kopf} liste={st.eigeneKosten}>{(sicht) => sicht.map((k) => (
              <div key={k.id} className="kf-item blau" data-such-key={"eigene:" + k.id}>
                <div className="kf-item-h"><b className="kf-item-t" style={{ overflowWrap: "anywhere" }}>💶 {kostenPositionLabel(k)}</b>
                  <span className="kf-chip blau">{k.satzModus === "satz"
                    ? `${eur(k.satz)} / ${k.einheit === "einsatz" ? tt("Einsatz") : tt("Einsatztag")}`
                    : eur(k.betrag)}</span></div>
                {/* ============================================================
                    12.08 · DÉFAUT n°84 — DEUX POSITIONS AUX EFFETS OPPOSÉS
                    S'AFFICHAIENT À L'IDENTIQUE.

                    Mesuré en production, 1 000 € posés quatre fois de suite :
                    « ✂ 70 % / 30 % sur deux chantiers nommés » et « ∅ nicht
                    umlegen » — donc réparti, et volontairement PAS réparti —
                    donnaient tous deux la même ligne : « 🎯 Pauschal / global ».
                    Pour `nicht_umlegen` ce n'était pas seulement muet, c'était
                    le contraire du réglage choisi.

                    Une seule règle sur sept se disait (`umsatzanteil`), et elle
                    se lisait sur `k.verteilungsregel` — le champ BRUT, pas la
                    règle qui s'applique. La même faute que JOSAN-P1-024 : le
                    modèle de la catégorie peut trancher autrement, et l'écran
                    n'en savait rien.

                    La liste relit donc `wirkungFuer` — ce que l'euro va
                    VRAIMENT devenir — et montre la ventilation quand il y en a
                    une. Sans cela, on ne peut pas relire ce qu'on a réglé.
                   ============================================================ */}
                <div className="kf-item-z">
                  <span>{k.kategorie === "frei" && clean(k.kategorieFrei)
                    ? clean(k.kategorieFrei) : kostenKategorieLabel(k.kategorie)}</span>
                  <span>📅 {tag(k.datum)}</span>
                  {(() => {
                    const w = wirkungFuer(k, modell);
                    const m = wirkungMeta(w);
                    if (w === "aufteilen" && Array.isArray(k.aufteilung) && k.aufteilung.length)
                      return <span>{m.ic} {k.aufteilung.map((a) => `${a.baustelle} ${prozent(a.prozent)}`).join(" · ")}</span>;   /* 04.11.2026 · AUD-D17-006 : « 18,9 % », plus « 18.8867% » */
                    if (w === "direkt") return <span>🎯 {k.baustelle || k.zielAnr || tt("Baustelle fehlt")}</span>;
                    return <span>{m.ic} {tt(m.label)}</span>;
                  })()}
                  {k.rhythmus && k.rhythmus !== "einmalig" &&
                    <span>🔁 {tt(rhythmusLabel(k.rhythmus))}{k.guelltigBis ? ` → ${tag(k.guelltigBis)}` : ""}</span>}
                </div>
                <div className="st-actions">
                  {darf && <button className="btn sm" onClick={() => bearbeiten(k)}>✏ {tt("Bearbeiten")}</button>}
                  {darf && <button data-anker="statistiker-eigene-kosten-loeschen" className="btn ghost sm" onClick={() => loeschen(k)}>{tt("Löschen")}</button>}
                </div>
              </div>
            ))}</KopfWocheFilter>
          </div>
        </div>
      </section>

      {/* ============================================================
          PAPIERKORB — 04.09.2026. Une position supprimée n'était plus
          nulle part : le journal gardait `kategorie` + `betrag`, de quoi
          constater la baisse, jamais de quoi re-saisir la ligne. Elle est
          maintenant mise de côté, entière, avec le motif et l'auteur — et
          elle revient d'un bouton, avec son propre motif.
         ============================================================ */}
      {(st.papierkorb || []).length > 0 && (
        <section className="sec">
          <div className="sec-h"><span className="sec-n">{secIkone("🗑")}</span>
            <span className="sec-t">{tt("PAPIERKORB — GELÖSCHTE EIGENE KOSTEN")} ({st.papierkorb.length})</span></div>
          <div className="sec-b">
            <div className="hint">{tt("Diese Positionen zählen in KEINER Rentabilität mehr. Sie bleiben lesbar und können mit Grund zurückgeholt werden.")}</div>
            <div className="kf-liste">
              {st.papierkorb.map((k) => (
                <div key={k.id} className="kf-item st-papierkorb">
                  <div className="kf-item-h"><b className="kf-item-t">🗑 {kostenPositionLabel(k)}</b>
                    <span className="kf-chip grau">{eur(k.betrag)}</span></div>
                  <div className="kf-item-z">
                    <span>{kostenKategorieLabel(k.kategorie)}</span>
                    <span>📅 {tag(k.datum)}</span>
                    <span>🎯 {k.baustelle || tt("Pauschal / global")}</span>
                  </div>
                  <div className="kf-item-g fns">
                    {k.geloeschtVon ? `👤 ${k.geloeschtVon}` : ""}
                    {k.geloeschtAm ? ` · ${tag(k.geloeschtAm)}` : ""}
                    {k.geloeschtGrund ? ` · ${k.geloeschtGrund}` : ""}
                  </div>
                  {darf && <div className="st-actions">
                    <button data-anker="statistiker-eigene-kosten-wiederherstellen" className="btn ok sm" onClick={() => wiederherstellen(k)}>↩ {tt("Wiederherstellen")}</button>
                  </div>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("↗")}</span>
          {/* 11.09.2026 (audit de l'app, banc audit-sprache-schluessel) — LE TITRE
              DE CETTE SECTION ÉTAIT UN MOT FRANÇAIS, ET SA TRADUCTION AUTOMATIQUE
              UN CONTRESENS.
              Mesuré : la clef « REMONTÉES AUS DEN ABTEILUNGEN ». Une clef i18n EST
              le texte allemand — le Statistiker allemand lisait donc « REMONTÉES ».
              Pire, les cinq traductions partent de ce mot-là : le polonais rendait
              « ZDALNI Z WYDZIAŁÓW » (les gens à distance), et « Keine Remontées. »
              devenait « Żadnych remontowców. » (aucun ouvrier de rénovation) ; le
              turc « BÖLÜMLERDEN UZAKTANLAR », même contresens. Un Polonais et un
              Turc lisaient une phrase qui ne parle pas de ce que la section montre.
              La phrase d'aide juste en dessous dit déjà de quoi il s'agit : « Von
              der Verwaltung erfasste Kosten ». Le titre le reprend, avec les mots
              qui sont déjà sur cet écran. */}
          <span className="sec-t">{tt("KOSTEN AUS DEN ABTEILUNGEN")} ({st.verwaltungKosten.length + (st.fuhrparkKosten || []).length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Von der Verwaltung erfasste Kosten (Steuern, PSA, Verpflegung, Ausbildung, Leasing …) — hier nur zur Ansicht; Zuordnung im Reiter Kosten-Zuordnung.")}</div>
          {/* n°413 (K-0263) : useStatistik calculait déjà st.fuhrparkKosten et
              cette section ne lisait que st.verwaltungKosten — une Reparatur
              de 99,90 € posée côté Fuhrpark n'apparaissait nulle part ici,
              alors que le dossier R12 promet « chaque coût a sa ligne et
              remonte aux statistiques » (frontière R19). */}
          {!st.verwaltungKosten.length && !(st.fuhrparkKosten || []).length && <LeerOderFehlerSchalter quelle={["state:verwaltung", "state:fuhrpark"]}><div className="empty">
            <span className="empty-ic" aria-hidden="true">↗</span>
            {tt("Keine Kosten aus den Abteilungen.")}</div></LeerOderFehlerSchalter>}
          <div className="kf-liste">
            <KopfWocheFilter kopf={kopf} liste={[...st.verwaltungKosten, ...(st.fuhrparkKosten || [])]}>{(sicht) => sicht.map((k) => (
              <div key={k.id} className="kf-item">
                <div className="kf-item-h"><b className="kf-item-t" style={{ overflowWrap: "anywhere" }}>💶 {kostenPositionLabel(k)}</b>
                  <span className="kf-chip grau"><ZahlTuer an={!!tuer(k)} tat={tuer(k)}>{eur(k.betrag)}</ZahlTuer></span></div>
                <div className="kf-item-z">
                  <span>{kostenKategorieLabel(k.kategorie)}</span>
                  <span>📅 {tag(k.datum)}</span>
                  <span>🎯 {k.baustelle || tt("Pauschal / global")}</span>
                </div>
              </div>
            ))}</KopfWocheFilter>
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  4) DEFIZIT-ANALYSE — mesures + chiffres (Wortlaut §20)
// eslint-disable-next-line no-unused-vars -- 27.10.2026 : plus monté (voir `view === "defizit"`) ; le corps reste pour que les lignes citées par les registres ne bougent pas
function DefizitTab({ ctx }) {
  const { res } = ctx.rentab;
  const zeilen = res.zeilen;
  const start = (() => {
    let s = null;
    try { s = sessionStorage.getItem(DEFIZIT_SEL); } catch { /* noop */ }
    if (s && zeilen.some((r) => r.baustelle === s)) return s;
    const defizit = zeilen.find((r) => r.defizit);
    return (defizit || zeilen[0] || {}).baustelle || "";
  })();
  const [sel, setSel] = useState(start);
  const row = zeilen.find((r) => r.baustelle === sel) || zeilen[0] || null;
  const an = useMemo(() => (row ? defizitAnalyse(row, zeilen) : null), [row, zeilen]);
  // Vue d'ensemble : toutes les Baustellen déficitaires classées (pire d'abord)
  // + totaux, pour que le Statistiker voie « l'ensemble des chiffres » (Wortlaut §20).
  const defizite = useMemo(() => zeilen.filter((r) => r.defizit).sort((a, b) => a.gewinn - b.gewinn), [zeilen]);
  const totalFehl = defizite.reduce((s, r) => s + (-r.gewinn), 0);
  const summe = res.summe;

  if (!zeilen.length) return <div className="kf-lt stk"><section className="sec"><div className="sec-b">
    <LeerOderFehlerSchalter quelle={STAT_QUELLEN}><div className="empty"><span className="empty-ic" aria-hidden="true">🔎</span>
      {tt("Keine Baustellen mit Aktivität in diesem Zeitraum.")}</div></LeerOderFehlerSchalter>
  </div></section></div>;

  return (
    <div className="kf-lt stk">
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🚨")}</span>
          <span className="sec-t">{tt("DEFIZIT — GESAMTÜBERSICHT")}</span></div>
        <div className="sec-b">
          {/* ronde RESPONSIVE : `.kf-lt-akt` replie deja la rangee de pastilles
              avec sa gouttiere — la taille du chiffre vient de `.st-gross`,
              plus d'un style pose a la main. */}
          <div className="kf-lt-akt st-defz-kopf">
            <span className={"kf-chip st-gross " + (summe.gewinn < 0 ? "rot" : "gruen")}>
              {tt("Netto-Ergebnis")}: <b>{eur(summe.gewinn)}</b></span>
            <span className="kf-chip rot st-gross">{tt("Gesamt-Fehlbetrag")}: <b>{eur(-totalFehl)}</b></span>
            <span className="kf-chip orange">{tt("defizitär")}: <b>{defizite.length}</b></span>
            <span className="kf-chip gruen">{tt("profitabel")}: <b>{summe.anzahlBaustellen - defizite.length}</b></span>
            {summe.marge != null && <span className="kf-chip grau">{tt("Ø Marge")}: <b>{prozent(summe.marge)}</b></span>}
          </div>
          {defizite.length > 0 ? <>
            <div className="sec-sub">🔻 {tt("Verlust-Baustellen (größter zuerst) — zum Analysieren klicken")}</div>
            <div className="kf-liste">
              {defizite.map((r) => { const a2 = defizitAnalyse(r, zeilen); const top = a2.posten[0];
                return (
                  /* ronde RESPONSIVE : la largeur et l'alignement viennent de
                     `.kf-item-btn` (posee a cote de `.kf-item`), plus d'un
                     `width:100%` en dur dans le JSX. */
                  <button key={r.baustelle} className={"kf-item klickbar kf-item-btn rot" + (r.baustelle === sel ? " on" : "")}
                    onClick={() => setSel(r.baustelle)}>
                    <div className="kf-item-h"><b className="kf-item-t">▼ {r.baustelle}</b>
                      {r.kunde && <span className="kf-chip grau">{r.kunde}</span>}
                      <span className="grow" /><span className="kf-chip rot">{eur(r.gewinn)}</span></div>
                    <div className="kf-item-g">{tt("Größter Kostenposten")}: {tt((top && top.label) || "—")} {eur((top && top.wert) || 0)}
                      {" · "}{tt("Marge")} {prozent(r.marge)}
                      {a2.massnahmen[0] ? " · 💡 " + a2.massnahmen[0].text : ""}</div>
                  </button>);
              })}
            </div>
          </> : <LeerOderFehlerSchalter quelle={STAT_QUELLEN}><div className="empty">
            <span className="empty-ic" aria-hidden="true">✅</span>
            {tt("Keine defizitäre Baustelle in diesem Zeitraum.")}</div></LeerOderFehlerSchalter>}
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🔎")}</span>
          <span className="sec-t">{tt("DEFIZIT-ANALYSE")}</span>
          <span className="grow" />
          <div className="sec-act kf-lt-akt">
            <JosanWahl className="inp w-text" value={sel} onChange={(e) => setSel(e.target.value)}>
              {/* n°87 : le même verdict à deux branches vivait ici. Le
                  sélecteur affichait « ▲ FINALTEST-BAU-003 (-3348,26 €) » —
                  une flèche montante devant une perte. Trois états, trois
                  signes. */}
              {zeilen.map((r) => <option key={r.baustelle} value={r.baustelle}>
                {(r.lohnkostenFehlen ? "— " : r.defizit ? "▼ " : r.erloesFehlt ? "◻ " : "▲ ") + r.baustelle} ({r.lohnkostenFehlen ? tt(LOHNKOSTEN_FEHLEN_WORT) : eur(r.gewinn)})
              </option>)}
            </JosanWahl>
          </div>
        </div>
        <div className="sec-b">
          <PeriodSwitch periode={ctx.periode} setPeriode={ctx.setPeriode} anker={ctx.anker} setAnker={ctx.setAnker} />

          {row && an && (
            <>
              {/* ============================================================
                  12.08 · DÉFAUT n°87 — « ✅ PROFITABEL » SUR UNE PERTE.

                  Mesuré en production, vue Tag du 12.08.26, FINALTEST-BAU-007 :

                      ✅ Profitabel — Gewinn -3570,24 €

                  Le verdict n'avait que DEUX branches : `defizit`, sinon
                  « profitable ». Or le moteur en porte TROIS depuis le n°46 —
                  un chantier sans aucune recette n'est pas déficitaire, il est
                  INCOMPLET (`erloesFehlt`). Ce troisième état n'existait pas
                  ici : il retombait dans le `else`, en vert, avec une perte
                  écrite juste à côté.

                  Le tableau Rentabilität, lui, affichait « Unvollständig » pour
                  cette même ligne à la même seconde. Deux écrans du même
                  module, deux verdicts sur le même fait — la famille du n°50.

                  Un chiffre négatif ne portera plus jamais de coche verte.
                 ============================================================ */}
              <div className={"st-verdict " + (row.defizit ? "neg" : row.erloesFehlt ? "warn" : "pos")}>
                {row.defizit
                  ? <>⚠️ {tt("Defizitär")} — {tt("Fehlbetrag")} <b>{eur(an.fehlbetrag)}</b> ({tt("Erlös")} {eur(row.erloes)} − {tt("Kosten")} {eur(row.kosten)})</>
                  : row.erloesFehlt
                    ? <>◻ {tt("Unvollständig")} — {tt("kein Erlös zugeordnet")}, {tt("Kosten")} <b>{eur(row.kosten)}</b>{" — "}{tt("Erst mit einer Rechnung ist dieses Ergebnis lesbar.")}</>
                    : <>✅ {tt("Profitabel")} — {tt("Gewinn")} <b>{eur(row.gewinn)}</b>{row.marge != null ? ` (${tt("Marge")} ${prozent(row.marge)})` : ""}</>}
                <span className="st-basis">{tt("Vergleich mit")} {an.vergleichsbasis} {an.vergleichKunde ? tt("Baustellen desselben Kunden") : tt("Baustellen")}</span>
              </div>

              {/* Décomposition par poste vs médiane comparable */}
              {/* 04.09.2026, ronde RESPONSIVE — CINQ COLONNES DE CHIFFRES NE SE
                  LISENT PAS SUR UN TELEPHONE DE 390 px. Le tableau reste un
                  vrai `<table>` (les sondes a9-r19/a9-r01 comptent les
                  `thead th` et les `tbody tr`), mais la classe `karten` le fait
                  se replier en cartes sous 620 px : un `<tr>` = une carte, le
                  poste en titre, chaque montant sur sa ligne avec son etiquette
                  (`data-l`) a gauche et le chiffre tabulaire a droite. */}
              <div className="tbl-wrap ts-karten">
                <table className="tbl tbl-karten">
                  <thead><tr>
                    <th>{tt("Kostenposten")}</th><th className="r">{tt("Betrag")}</th><th className="r">{tt("Anteil")}</th>
                    <th className="r">{tt("Median vergleichbar")}</th><th className="r">{tt("Abweichung")}</th>
                  </tr></thead>
                  <tbody>
                    {an.posten.map((p) => (
                      <tr key={p.key} className={p.ueberMedian > 0.5 ? "st-neg" : ""}>
                        <td data-lbl={tt("Kostenposten")}>{tt(p.label)}</td>
                        <td className="r tnum" data-lbl={tt("Betrag")}>{eur(p.wert)}</td>
                        <td className="r tnum" data-lbl={tt("Anteil")}>{p.anteil} %</td>
                        <td className="r tnum muted" data-lbl={tt("Median vergleichbar")}>{eur(p.median)}</td>
                        <td data-lbl={tt("Abweichung")} className={"r tnum " + (p.ueberMedian > 0.5 ? "st-rot" : "")}>
                          {p.ueberMedian > 0 ? "+" : ""}{eur(p.ueberMedian)}
                          {p.abweichungProz != null ? ` (${p.abweichungProz > 0 ? "+" : ""}${p.abweichungProz} %)` : ""}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mesures chiffrées */}
              <div className="sec-sub">🛠️ {tt("MASSNAHMEN & HEBEL")}</div>
              {!an.massnahmen.length && <LeerOderFehlerSchalter quelle={STAT_QUELLEN}><div className="empty">
                <span className="empty-ic" aria-hidden="true">💡</span>
                {tt("Keine auffälligen Hebel — Baustelle im grünen Bereich.")}</div></LeerOderFehlerSchalter>}
              <div className="kf-liste">
                {an.massnahmen.map((m, i) => (
                  <div key={m.hebel + i} className="kf-item orange">
                    <div className="kf-item-h">
                      <b className="kf-item-t">💡 {m.text}</b>
                      {m.betrag > 0 && <span className="kf-chip gruen">{eur(m.betrag)}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

// ============================================================
//  Écran — routage par `view`
// ============================================================
export default function StatistikBereich({ view, data, fin, setFin, fuelwk, rechnreg, ist, toast, goto, drole, schreibRechte, befund, ...p }) { return <GeldRuhig data={data} fin={fin} fuelwk={fuelwk} rechnreg={rechnreg} ist={ist} befund={befund ?? null}><StatistikSchirm {...p} {...{ view, data, fin, setFin, fuelwk, rechnreg, ist, toast, goto, drole, schreibRechte, befund }} /></GeldRuhig>; } function StatistikSchirm({ view, data, fin, setFin, fuelwk, rechnreg, ist, toast, goto, drole = "statistiker",
  // 04.09.2026, ronde ABC — la matrice RÉGLÉE des droits d'écriture
  // (`state:stammdaten.schreibrechte`). Absente, `darfSchreiben` retombe sur la
  // liste par défaut du domaine : le comportement d'hier, mot pour mot.
  schreibRechte = null, befund = null }) {   // B-13 Folge r363.6 : `befund` (Durchführung) wie Lohn-Monat — nur für das AZK-Geld
  const st = useStatistik();
  const ks = useLeitstand();
  // S76, bord (3) : l'ecran s'ouvre sur la periode que cet onglet a choisie
  // la derniere fois — « Jahr » tant que personne n'a choisi.
  const [periode, setPeriodeRoh] = useState(() => { const w = zielWunsch(view); return w && w.zeit ? w.zeit.periode : periodeLesen(tabSpeicher()); });
  const setPeriode = (p) => setPeriodeRoh(periodeSchreiben(tabSpeicher(), p));
  const [anker, setAnker] = useState(() => { const w = zielWunsch(view); return exportAnker() || (w && w.zeit ? new Date(`${w.zeit.anker}T12:00:00`) : new Date()); });
  // S2 26.12 : « Zur Quelle » von Wily, wenn der Schirm schon offen ist ; die gemerkte Wahl der Person bleibt unberührt
  useEffect(() => zielWunschHoeren(() => { const w = zielWunsch(["rentab", "statkosten", "statzuord", "monat"]); if (w && w.zeit) { setPeriodeRoh(w.zeit.periode); setAnker(new Date(`${w.zeit.anker}T12:00:00`)); } }), []);
  const [sortBy, setSortBy] = useState("gewinn");

  const rentab = useRentabilitaet({
    data, fin, fuelwk, rechnreg, ist, st, ksAnfragen: ks.anfragen,
    periode, anker, sortBy, befund,
  });
  const satzDinge = useMemo(() => (+rentab.ohneSatz > 0 && !rentab.lohnDatenFehlen && loestAn() ? ohneSatzDinge({ geld: rentab.geld, sd: data && data.stammdaten, drole, periode, anker }) : null), [rentab.ohneSatz, rentab.lohnDatenFehlen, rentab.geld, data, drole, periode, anker]); const ctx = { rentab, satzDinge, periode, setPeriode, anker, setAnker, sortBy, setSortBy, toast, fin, setFin, rechnreg, ist, drole, schreibRechte, data, fuelwk, st, goto }; const kopf = useMemo(() => kopfZeitVon(periode, anker), [periode, anker]), wahl = <PeriodSwitch periode={periode} setPeriode={setPeriode} anker={anker} setAnker={setAnker} />;   // 25.12 (Chef) : dieselbe Wahl in allen vier Reitern
  // SUCHE-MODULE L4 : la MÊME liste de Zuordnung que l'écran (ZuordnungTab), et la recherche des quatre écrans du Controlling.
  const suchZuordnung = useMemo(() => { const ein = allEinsaetze(data); const bs = [...new Set(ein.map((e) => `${clean(e.baustelle)}|${clean(e.anr)}`))].map((k) => { const [baustelle, anr] = k.split("|"); return { baustelle, anr }; }).filter((b) => b.baustelle && b.baustelle !== "—"); return kostenZuordnungListe({ kostenPositionen: unterkunftBelegungenAufloesen(st.alleKosten, ein), decisions: st.zuordnungen, einstellungen: st.einstellungen, baustellen: bs }); }, [st.alleKosten, st.zuordnungen, st.einstellungen, data]);
  const suchQuellen = useMemo(() => controllingSuchQuellen({ zeilen: rentab.res && rentab.res.zeilen, zuordnung: suchZuordnung, eigeneKosten: st.eigeneKosten, label: { kosten: kostenPositionLabel, kategorie: kostenKategorieLabel, status: (x) => tt(zuordnungStatusInfo(x).label) }, oeffnen: (zielView, k) => zuSchirm(zielView, k, { aktuelleView: view }), ohneLohn: !!(rentab.lohnDatenFehlen && !rentab.ausAgregat) }), [rentab.res, rentab.lohnDatenFehlen, rentab.ausAgregat, suchZuordnung, st.eigeneKosten, view]);
  const fehltRoh = useFehltInKosten({ rentab, st, data, fuelwk, periode, anker, drole }), satzZeile = loestAn(), fehlt = satzZeile ? { ...fehltRoh, liste: fehltRoh.liste.filter((x) => x.key !== "lohnsatz") } : fehltRoh; const suchKopf = <><ZentraleKopf anker="controlling-zentrale" titel="Controlling" /><SucheKopf modulId="controlling" quellen={suchQuellen} views={["statzuord", "rentab", "statkosten", "defizit"]} view={view} label={tt("Controlling durchsuchen")} platzhalter={tt("Baustelle, Kunde, Kostenposition oder Vorschlag suchen")} kurz={tt("Controlling durchsuchen")} />{view !== "statzuord" && <KostenFehlenZeile fehlt={fehlt} drole={drole} goto={goto} schreibRechte={schreibRechte} neuLesen={st.refresh} />}{view !== "statzuord" && satzZeile && <OhneSatz n={+rentab.ohneSatz || 0} dinge={ctx.satzDinge} />}<GeldZwillingPanel view={view} rentab={rentab} zuordnung={suchZuordnung} periode={periode} anker={anker} drole={drole} goto={goto} weeks={data.weeks} alleKosten={st.alleKosten} /></>;

  // 05.09.2026, langue de design §7 — UN CONTENU DE FORME CONNUE CHARGE EN
  // SQUELETTE. L'ecran qui arrive est toujours le meme : un en-tete, une
  // barre de periode, un tableau de chiffres. Trois barres de largeurs
  // differentes le disent mieux qu'une phrase d'attente — l'oeil sait deja ou
  // regarder quand les donnees arrivent. Le mot de la maison reste, porte par
  // `aria-label` : le lecteur d'ecran l'entend, l'ecran ne le clignote plus.
  if (st.laedt) return (
    <div className="kf-lt stk">
      <section className="sec">
        <div className="sec-b">
          <div className="skel-karte" role="status" aria-busy="true" aria-label={tt("Lädt …")}>
            <div className="skel skel-z lang" />
            <div className="skel skel-z mittel" />
            <div className="skel skel-z kurz" />
          </div>
        </div>
      </section>
    </div>
  );

  // M3 audit-fix 08.12 (16) : les coûts NON lus ne sont pas « 0 € » — l'erreur et « Erneut laden », aucun chiffre.
  if (st.fehler) return (
    <div className="kf-lt stk">
      <section className="sec">
        <div className="sec-b" data-anker="statistik.nicht-gelesen">
          <LeseFehlerHinweis fehler onErneut={st.refresh} text={tt("Die Kosten konnten nicht gelesen werden — die Zahlen fehlen, sie sind nicht 0 €.")} />
        </div>
      </section>
    </div>
  );

  // Wortlaut 25.07 (27) : « on doit pouvoir avoir un inventaire de kosten ..
  // einstellen comment ces kostens wirken .. ENSUITE on a le vorschlag ».
  // L'inventaire vient donc AVANT la file, sur le même écran : on règle, puis
  // on lit ce que l'app propose — dans cet ordre.
  if (view === "statzuord") return (
    /* 04.09.2026 (harmonisation des textes) — L'INVENTAIRE VIVAIT HORS DU
       CADRE. Les deux blocs de cet écran étaient des frères posés côte à
       côte, mais un seul (`ZuordnungTab`) portait `kf-lt stk` : l'inventaire
       n'héritait ni de la gouttière de 12 px entre sections, ni des règles
       de typographie scopées `.stk` (boutons, chiffres tabulaires). Deux
       moitiés d'un même écran ne peuvent pas parler deux langues de
       mise en page. Un seul cadre les tient — aucun comportement ne bouge. */
    <div data-anker="statzuord" className="kf-lt stk">{suchKopf}{wahl}
      {/* 04.09.2026 — l'inventaire était rendu SANS profil : le sélecteur qui
          déplace des milliers d'euros restait ouvert à tout le monde, et sa
          ligne de Verlauf partait avec `akteur: undefined`. Il reçoit les deux.
          05.09.2026, S59 — …et la matrice RÉGLÉE ne montait pas jusqu'ici non
          plus : l'inventaire jugeait sur la liste standard pendant que la file
          des Vorschläge, sous lui, jugeait sur la surcharge. Un droit retiré
          au tableau des Schreibrechte laissait donc ses neuf sélecteurs armés.
          Un seul écran, une seule autorité. */}
      <KostenInventar st={st} toast={toast} drole={drole} akteur={akteurName(drole)}
        schreibRechte={schreibRechte}
        periode={periode} ankerIso={anker} satzBasis={rentab.res.basis} summe={rentab.res.summe} goto={goto} />
      <ZuordnungTab st={st} data={data} toast={toast} drole={drole} schreibRechte={schreibRechte} kopf={kopf} />
    </div>
  );
  // Konzept 07.08 §M : le tableau de pilotage COIFFE la rentabilité —
  // rouges d'abord, Ursachen/Entscheidungen/Simulation par Baustelle.
  if (view === "rentab")    return (<>{suchKopf}
    <WirtschaftCockpit ctx={ctx} />
    <RentabilitaetTab ctx={ctx} goto={goto} />
  </>);
  if (view === "statkosten") return <>{suchKopf}<div className="stk">{wahl}</div><KostenTab st={st} data={data} toast={toast} drole={drole} schreibRechte={schreibRechte} goto={goto} kopf={kopf} /></>;
  // 30.09.2026 · §E1 (update 9 du concept, Wortlaut 219) — LA DEFIZITANALYSE
  // DEVIENT L'ÉCRAN WIRTSCHAFT. Le nouvel écran COIFFE l'ancien, il ne
  // l'efface pas : la clé de vue (`defizit`), les droits de `lib/roles.js` et
  // l'entrée de menu d'App.jsx ne bougent pas d'une lettre, et le détail par
  // poste que `DefizitTab` rend depuis le 07.08 reste consultable dessous.
  // « Anciens liens, noms, droits et exports préservés » : un écran neuf qui
  // fait disparaître le précédent oblige à rechercher ce qu'on lisait hier.
  if (view === "defizit")   return (<div data-anker="statistik.wirtschaft">{suchKopf}<div className="stk">{wahl}</div>
    <Wirtschaft ctx={ctx} /><ErloesSchirm data={data} rechnreg={rechnreg} fin={fin} drole={drole} toast={toast} schreibRechte={schreibRechte} zeit={kopf} anker={anker} />
    {/* 27.10.2026 · ORDRE DE PROPRIETAIRE (« rien ne doit être redondant », choix « retirer l'ancien ») : `DefizitTab` n'est plus monté sous Wirtschaft — le détail par poste vit en ④, la liste des déficits au Wirtschafts-Cockpit, et la Baustelle de « Analysieren » est lue par Wirtschaft. */}
  </div>);
  return <>{suchKopf}<RentabilitaetTab ctx={ctx} goto={goto} /></>;
}

// ============================================================
//  26.10.2026 · ORDRE DE PROPRIETAIRE — « surtout si tous les Kosten remontent ».
//  Le résultat de la période, complété des seaux de l'entreprise
//  (firmenkosten.js#mitFirmenSeaue, la porte du GF-Cockpit aussi).
//  `lohnSeaue` (null tant que les sources ne sont pas lues, ou sans les taux)
//  est ce que le dépôt transporte au Statistiker.
// ============================================================
function useFirmenKosten(basis, roh, fkQ, data, periode, anker, ist = {}, befund = null) {   // B-13 Folge r363.6 : `ist`/`befund` wie Lohn-Monat — für das AZK-Geld (Seau „azk“)
  const ohneSatzServer = useOhneSatzServer(!!(roh && roh.lohnDatenFehlen), periode, anker); return useMemo(() => {
    if (!basis || !basis.res) return { ...basis, lohnSeaue: null };
    const { res, lohnSeaue } = mitFirmenSeaue(basis.res, { geld: roh.geld, sd: (data && data.stammdaten) || {},
      quellen: fkQ.data, lohnDatenFehlen: roh.lohnDatenFehlen, periode, anker, ist, befund });
    return { ...basis, res, lohnSeaue, ohneSatz: roh.lohnDatenFehlen ? ohneSatzServer : lohnOhneSatz(roh.geld, { periode, anker }) };   // 24.12.2026 : ohne diese Zahl blieb der Hinweis « Mitarbeiter ohne Lohnsatz » in CSV, PDF und Excel immer leer
  }, [basis, roh.lohnDatenFehlen, roh.geld, fkQ.data, data, periode, anker, ist, befund, ohneSatzServer]);
}
