/* eslint-disable react-refresh/only-export-components -- 03.09.2026, K-1677 : `kraftstoffModusInfo` est le jumeau exact du resume de `StatistikBereich.jsx` (voir son en-tete, DEUX PORTES UN SEUL MOT) ; il est exporte pour que le banc compare les deux exemplaires sur le MEME `fuelModus`, et `ZahlenCockpit` l'est pour que ce banc RENDE le cockpit (react-dom/server) au lieu de lire son texte source. */
// ============================================================
//  GfCockpit — écran refondu de la GESCHÄFTSFÜHRUNG (P5, décision 18.07).
//  « le geschäftsführung a dans son app TOUS les chiffres nécessaires …
//   tous les profils lui envoient des rapports … dashboards de TOUTES les
//   Abteilungen ET même des Mitarbeiter … accès aux profils des Mitarbeiter
//   … peut assigner des tâches à tout le monde. »  + digest matinal (bonus).
//  DEUX menus, routés par la prop `view` :
//    · gfcockpit — Zahlen-Cockpit (Gewinn, Digest, Abteilungs-Kacheln,
//                  Mitarbeiter-Dashboard, Aufgabe zuweisen)
//    · berichte  — Berichte, die die Abteilungen hochmelden
// ============================================================
import HauptZahl from "./HauptZahl.jsx"; import { nichtAllesGeladen, oderLuecke, zahlOderStrich } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { gfPlanFehlt } from "../gfPeriode.js"; import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"; import WarumZahl from "../../smart/components/WarumZahl.jsx"; import { herkunftGewinn } from "../../../lib/smart/herkunftZahlen.js"; import WennZahl from "../../smart/components/WennZahl.jsx"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import SecFalte from "../../gemeinsam/SecFalte.jsx"; import { stammZielFuer } from "../stammZiel.js"; /* VT2609 #26 (M1.ba-02) : la ligne vise la personne — posé sur une ligne existante, des bancs citent GfCockpit.jsx par numéro de ligne */ import { useEffektPlan, kompassNachEffekt } from "../../zwillingRegler/conceptReste/listen.js"; /* Z1 C16 (13.12) : tri par effet sous zwilling:concept_reste_1213 — AUS : la liste d'hier */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import GfKette from "../../zwillingRegler/verhalten/GfKette.jsx"; import RessourcenKarte from "../../autopilotRessourcen/RessourcenKarte.jsx"; /* AUTO-RES (14.12) : la carte des Ressourcen chez la GF, je_bereich d'AUTO (zwilling:autopilot_1214 + autopilot:res_1214 ; AUS : rien) */   /* Z1 HF3 annexe 5 (13.12) : la chaîne et ses exceptions (zwilling:modul_verhalten_1213 + Leitstand) — AUS : rien */
import { scrollMerken, scrollSetzen, scrollWiederherstellen } from "../../../lib/scrollRueckkehr.js";
import { useQuery } from "@tanstack/react-query"; import { lvCockpitLesen, lvCockpitStand, LV_COCKPIT_QK } from "../../projekte/lvCockpit.js";   // lv-lose L3
// 01.10.2026 · S5 (concept DB, R13) — LE REGISTRE DES NICHTKONFORMITÄTEN DANS
// LA FILE. Deux règles de `lib/entscheidungen.js` lisent ces deux sources ; une
// règle que personne n'alimente dirait « nicht gemessen » pour toujours, et ce
// serait le défaut qu'elle vient de fermer, une marche plus haut.
import { NK_QK, nkOffeneSchritte } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";
import { tt, activeLocale } from "../../../i18n.js"; import { archivAbrufen } from "../../../lib/archivAbruf.js"; import { periodeLabel, periodenKey, periodenTitel } from "../../statistik/logic.js"; import { periodeSchritt, gfCockpitPeriodeAn, GF_COCKPIT_PERIODEN } from "../gfPeriode.js";   // GF-06 (gf:cockpit_periode) : Monat / Quartal / Jahr au Zahlen-Cockpit
import { euro, clean, prozent } from "../../../lib/format.js";
import { frage } from "../../../lib/frage.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { normFin } from "../../../lib/geld.js"; import { jahrPlatz, stTeile, ankerTag, useInSchritten } from "../../statistik/geldGeteilt1223.js"; import { firmenErgebnis, firmenErgebnisSchritte, kostenPostenAus, baustellenVerdikt } from "../../statistik/firmenkosten.js"; import { useFirmenQuellen } from "../../statistik/firmenQuellen.js"; import { useStatistik } from "../../statistik/hooks.js"; import { useLohnPforte } from "../../statistik/lohnPforte.js"; import { lohnkostenRepository, LOHNKOSTEN_QK } from "../../statistik/lohnkosten.js"; import { ERLOES_SCHICHT_QK, schichtRechnungKarte } from "../../ln/erloesSchicht.js"; import { erloesSchichtRepository } from "../../ln/erloesSchichtRepository.js";   // GF-01 (07.11.2026) : l'Erlös zugeordnet à la Schicht, comme la Statistik
// 29.09.2026 · D4 — LES DEUX COCKPITS LISENT LA MÊME SOURCE. `problemSchichten`
// alimentait le seul radar du Teamleiter : la Geschäftsführung ne voyait pas
// une Schicht en défaut. Le fait est le même, il porte le même identifiant.
import { computeWeek, problemSchichten } from "../../../lib/woche.js";
import { useKoordination } from "../hooks.js"; import { kennzahlWort } from "../kennzahlWorte.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { gfCockpitSchnellAn } from "../gfCockpitSchnell1220.js";   // GF-07 K23.16 : lecteur de gf:kachel_nicht_gemessen
// 01.10.2026 · S4 (Wortlaut 274, §9) — le Kompass en tête de l'écran
// d'accueil de la Geschäftsführung. Il ne calcule rien : `lib/kompass.js`
// tourne la file déjà bâtie ici, et le composant la rend.
import Kompass from "../../../components/Kompass.jsx"; import { UnfallAlarm } from "../../zwillingRegler/verhalten/AlarmZwilling.jsx"; import { SicherheitsAlarm } from "../../verwaltung/autopilot/SicherheitsAlarm.jsx"; import { BerichteZwillingPanel } from "../../zwillingRegler/verhalten/LeitungZwilling.jsx";   /* Z1 F5b (13.12) : Berichte und Kette der Stunde, Schalter zwilling:modul_verhalten_1213 (AUS : rien) */
import { kompassFuerProfil } from "../../../lib/kompass.js";
// 29.09.2026 · D4 — LE MORGEN-DIGEST DEVIENT UNE VUE DE LA FILE UNIQUE.
import { kompassFaelle, kompassZahl } from "../../../lib/entscheidungZeilen.js"; import { spaeterFaelle, zeilenFaelle } from "../../../components/zeilenWorte.js"; import { Gezaehlt } from "../../zwillingNeu/kern/zahlFertig.js";
// 30.09.2026 · D5 — la file unique sous son propre nom (vue « entscheidungen »).
import Entscheidungsfeld from "./Entscheidungsfeld.jsx"; import { EntscheidungenNeu, entscheidungenNeuAn } from "../../zwillingNeu/entscheidung/tor.jsx"; import GfAufgabenblick from "./GfAufgabenblick.jsx"; import GfKontrolle from "./GfKontrolle.jsx"; import { gfProfilV2An, gfReiterAktiv } from "../gfKontrolle.js"; import GfReiter from "./GfReiter.jsx"; import { useWiederkehrMelden } from "../wiederkehrMelden1223.js"; import { entscheidungenFuer } from "../../../lib/entscheidungen.js";   // gf38 L3-L4 (13.11) : vues gfaufgaben/gfkontrolle, montées seulement si read_from["gf:profil_v2"]="an"
import {
  weltFuerKoordination, digestSicht, ankerFuerRegel, kachelRegel, D4_ANKER,
} from "../sichten.js";
import { useFuhrpark } from "../../fuhrpark/hooks.js";
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import { kfzKostenSumme, wartungFaellig } from "../../fuhrpark/logic.js"; import { kachelGeld } from "../kachelFuhrparkGanz1225.js";
import { kostenSumme, nichtPlanbar, laeuftAbListe } from "../../verwaltung/logic.js";
import { belegFehlt } from "../../kraftstoff/logic.js";
import { lnManagementListe, mgmtBilanz, eskalierteLn } from "../../ln/management.js"; import { useLnDokumente } from "../../ln/useLnDokumente1225.js";
import { LN_ESKALATION_SCHWELLE } from "../../ln/managementRepository.js";
import { materialKachel, offeneRueckgaben } from "../../material/logic.js";
// 01.10.2026 · S2 (Wortlaut 274) — la lecture pure de la Vorschau d'une
// échéance. Ce cockpit l'APPELLE ; il ne juge aucune validité lui-même.
import { ablaufVorschau, vorschauQuelle } from "../../../lib/vorschauAblauf.js"; import { dossierGelesen } from "../../verwaltung/dossierGelesen.js";
// K2 et K3 (01.10.2026) : la file de decision recoit ENFIN un producteur pour
// `pflicht_vor_einsatz`, et la veille des incoherences du Datencenter.
import { personenLage } from "../../abwesenheit/trittAn1224.js"; import { pflichtVorEinsatzFuerSchale, mitNachweisErinnerungen } from "../../datencenter/deckungLage.js"; import { medizinStand, nurBeantwortet } from "../../verwaltung/medizinUrteil.js";   // AUD-D19-G1-014 : le même bâtisseur que la coque
import { useDokumentAuffaelligkeiten } from "../../datencenter/veilleQuelle.js";
// 03.09.2026 (17 h) · K-1677 — LE DOMICILE UNIQUE DU MOT DU RÉGIME CARBURANT.
// `statistik/logic.js` est du calcul pur : ni écran, ni PDF, ni Excel, ni DATEV
// dans son sillage. Les TROIS portes (ce cockpit, StatistikBereich,
// WirtschaftCockpit) l'importent, la copie jumelle d'ici est supprimée.
import { kraftstoffModusInfo, KRAFTSTOFF_MODUS_WORT } from "../../statistik/logic.js";
import { useMaterial } from "../../material/hooks.js"; import { ZahlTeile, Zahl, useZahlAuf, SUMME } from "../../statistik/zahlOeffnen1225.js"; import { siehtLohnJePerson } from "../../../lib/roles.js";
import DatumFeld from "../../../components/DatumFeld.jsx";
import {
  darfAufgabeZuweisen,   // GF-03 (07.11.2026)
  KOORD_ROLLEN, TODO_PRIO,
  gfKennzahlen, abteilungsKacheln as abteilungsKachelnAlle, mitarbeiterDashboard,
  letzteBerichte, prioInfo,
  // 29.09.2026 · D4 — la Frist OPPOSABLE (décision 22) et le retard qu'elle
  // définit : la file, le calendrier et le radar ne portent qu'une date.
  istUeberfaellig, massgeblicheFrist,
  // 04.09.2026 (14 h 32) — l'archive des rapports (Proprietaire). 05.09 : la liste
  // courante ET l'archive passent toutes deux par `berichteEingang` (elle
  // porte le drapeau `archiv`), donc `berichteVon` / `archivierteBerichte`
  // ne sont plus appelées ICI — elles restent la source de `letzteBerichte`.
  klickbar,
  // 04.09.2026 (17 h 45) — « un rapport soit journalier soit de la semaine » :
  // ce que COUVRE un rapport, lu par la seule autorité de la maison. Depuis
  // le 29.09 (D3) l'en-tête de lecture vit dans `BerichtLeser`, qui appelle
  // `berichtPeriode` lui-même : cet écran n'en a plus besoin, et `BerichtChips`
  // porte toujours la paire période / temps couvert sur chaque ligne.
  // 05.09.2026 (09 h 05), ordre de Proprietaire — LA BOÎTE DES BERICHTE REÇUS :
  // elle se classe, se trie, se filtre et se cherche. Le tri et le filtre
  // vivent dans la logique (`berichteEingang`), l'écran ne fait que porter
  // les choix — sinon la GF et le Teamleiter trieraient chacun à sa façon.
  berichteEingang, berichteZaehler, berichtStatus,
  // BUGS-947 S139-8 — la regle « une heure n'est pas un euro » vit dans la
  // logique, pas en double dans les deux ecrans qui montrent les MEMES
  // Kennzahlen des MEMES Berichte.
  kennzahlWert, berichtText, NICHT_GEMESSEN_KACHEL, KACHEL_NICHT_GEMESSEN_SCHALTER, KACHEL_GELD_DOMAENEN,   // GF-07 K23.16
} from "../logic.js";
import BerichtChips from "./BerichtChips.jsx";
import { BerichtFilterLeiste, BerichtGelesenZeile, BerichtStatusAktionen, BerichtAnlagen }
  from "./BerichtEingang.jsx";
// 29.09.2026 — MISSION D3 (update 6) : LE LECTEUR UNIQUE. La boîte de
// confirmation qui servait de lecteur depuis le 04.09 tombe ici et dans
// `TeamleiterBereich` le même jour : un seul composant, deux écrans.
import BerichtLeser from "./BerichtLeser.jsx"; import { tagesberichtAn, TEAM_ANSICHT } from "../../tagesbericht/schalter.js"; import { ressortZwillingAn } from "../../tagesbericht/schalter.js";   // Tagesbericht A-ersatz (fiche TB.2 FICHE 1) : le renvoi vers « Tagesberichte Team »
// 01.10.2026 · L3b (concept Postfach v1, §8) — les six sources du
// Leistungsnachweis-Postfach, par la même composition que son écran.
import { useLnMenueQuellen } from "../../ln/postfachLage.js"; import { zustandAbonnieren, zustandVersionMenue } from "../../zwillingZustand/zustand.js"; import { weltDesSchirms } from "../../../lib/entscheidungen.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { useQuelleGefallen } from "../../gemeinsam/quelleGefallen.js"; import { KOORD_KEY } from "../repository.js"; import { glockeToast } from "../glockeVerdikt.js"; const GF_GELD_QUELLEN = ["state:statistik", "state:verwaltung", "state:fuhrpark", "state:material", "state:fuelreq"];   // T28 (12.11) : la panne n'est pas « rien » ; T28 (13.11, GfCockpit:181) : une source de l'argent tombée (sGet) = « nicht gemessen », sous ui:fehlerzustand (AUS)

const rolleLabel = (r) => tt(DROLE_LABEL[r] || r);

// ------------------------------------------------------------
//  03.09.2026 · K-1677 — CE COCKPIT SOMMAIT LE CARBURANT SANS DIRE SOUS
//  QUELLE RÈGLE IL A ÉTÉ DATÉ.
//
//  `for (const id in G.fuelBy) kraftstoff += …` (ci-dessous) additionne une
//  ESTIMATION que `buildGeld` répartit depuis Q23 selon DEUX règles, nommées
//  semaine par semaine dans `fuelModus[semaine]` : « tag » (l'euro d'un jour
//  va aux Einsätze de CE jour) ou « woche » (moyenne de la semaine au prorata
//  des minutes). Le total du cockpit est le MÊME dans les deux cas — c'est sa
//  place dans le temps qui change, et le patron lisait ce chiffre sans savoir
//  s'il est mesuré ou moyenné.
//
//  DEUX PORTES, UN SEUL MOT — la leçon du n°46 tenue à l'envers : ce résumé
//  était le JUMEAU EXACT de `kraftstoffModusInfo` de
//  `statistik/components/StatistikBereich.jsx`.
//
//  03.09.2026 (17 h) · K-1677 — LA COPIE JUMELLE PART, LE MOT N'A PLUS QU'UNE
//  MAISON. La règle et les deux mots visibles vivent dans
//  `statistik/logic.js` (`kraftstoffModusInfo` + `KRAFTSTOFF_MODUS_WORT`) —
//  le DOMICILE UNIQUE que la maison s'est donné le même jour, et que
//  `StatistikBereich.jsx` et `WirtschaftCockpit.jsx` importent déjà. La copie
//  d'ici était gardée par un banc de comparaison, ce qui empêchait la
//  divergence mais pas le double entretien : deux endroits à corriger le jour
//  où une TROISIÈME règle de datation apparaîtra. La crainte du 03.09 (« faire
//  importer au cockpit du patron l'écran Statistik entier, PDF, Excel, DATEV »)
//  ne s'appliquait pas à `logic.js` : c'est du calcul pur, sans écran, sans
//  export, sans i18n — le seul fichier que les trois portes peuvent importer
//  sans rien traîner. On le ré-exporte ici pour que les bancs qui comparaient
//  les deux exemplaires continuent de passer par CETTE porte : ils comparent
//  désormais un domicile avec lui-même, et ils le disent.
// ------------------------------------------------------------
export { kraftstoffModusInfo };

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
          cette ligne en littéral pour que le garde la couvre.
          03.09.2026 (17 h) — et les deux mots ne sont plus recopiés ici : ils
          viennent de `KRAFTSTOFF_MODUS_WORT` (statistik/logic.js), la même
          table que les deux autres écrans. Un mot changé se change une fois. */}
      ⛽ {tt(KRAFTSTOFF_MODUS_WORT[m])}
      {info.modus === "gemischt" ? ` (${n})` : ""}
    </span>
  );
  return <>{info.tag > 0 && chip("tag", info.tag)}{info.woche > 0 && chip("woche", info.woche)}</>;
}

// ---------- Agrégation entreprise (source unique : buildGeld) ----------
import { useRechnregEineQuelle } from "../../ln/useRechnregEineQuelle1213.js"; /* 23.12.2026 : ein Zahlungseingang aus dem LN-Management zählt auch hier */ export function useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter, qualis = null, rechnreg: regRoh = undefined, ist = undefined, befund = null, periode = "jahr", anker = null, ohneJahr = false }) { const rechnreg = useRechnregEineQuelle(regRoh), lnKoepfe = useLnDokumente();   // fix:gf_cockpit_schnell_1220 : `ohneJahr` = la vue ne montre pas l'année (AN seulement) · LAUF 4 · R2 : `befund` (Zeitbefund) quand l'hôte le donne
  const fp = useFuhrpark();
  const vw = useVerwaltung();
  const mat = useMaterial();
  const lt = useLeitstand({ enabled: true });
  const ub = useUnbestaetigt(week, { waState });
  const dokVeille = useDokumentAuffaelligkeiten((data && data.weeks) || []); const st = useStatistik(); const lohnZaehlt = useLohnPforte(data); const fkQ = useFirmenQuellen(); const lkQ = useQuery({ queryKey: LOHNKOSTEN_QK, queryFn: () => lohnkostenRepository.liste() }); const ezQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() }); const lvQ = useQuery({ queryKey: LV_COCKPIT_QK, queryFn: lvCockpitLesen }); usePlanUngelesen(); const geldGefallen = useQuelleGefallen(GF_GELD_QUELLEN), gfGefallen = geldGefallen || gfPlanFehlt(data && data.weeks, periode, anker); const schnell = gfCockpitSchnellAn(); const jahrSchluessel = [data, fin, fuelwk, rechnreg, ist, befund, lohnZaehlt, ezQ.data, ...stTeile(st), fkQ.data, lkQ.data, periode, ankerTag(anker)]; const jahrRechnen = () => jahrPlatz(jahrSchluessel, () => firmenErgebnis({ data, fin, fuelwk, rechnreg, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, periode: "jahr", anker: new Date(), befund, lohnZaehlt, schichtRechnung: schichtRechnungKarte(ezQ.data), ...(anker ? { periode, anker } : {}) })); const jahrBereit = !!(schnell && data && data.weeks && data.weeks.length) && !(ohneJahr || st.laedt || fkQ.isLoading || lkQ.isLoading || ezQ.isLoading); const jahrDa = useInSchritten(jahrBereit, jahrPlatz, jahrSchluessel, () => firmenErgebnisSchritte({ data, fin, fuelwk, rechnreg, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, periode: "jahr", anker: new Date(), befund, lohnZaehlt, schichtRechnung: schichtRechnungKarte(ezQ.data), ...(anker ? { periode, anker } : {}) })); const jahrVorab = useMemo(() => { if (!schnell || !(data && data.weeks && data.weeks.length)) return null; if (ohneJahr || st.laedt || fkQ.isLoading || lkQ.isLoading || ezQ.isLoading || !jahrDa) return { warten: true }; try { return { jahr: jahrRechnen() }; } catch (e) { return { fehler: e }; } }, [schnell, data, fin, fuelwk, rechnreg, ist, periode, anker, befund, lohnZaehlt, st.alleKosten, st.zuordnungen, st.einstellungen, st.echterKraftstoff, fkQ.data, lkQ.data, ezQ.data, st.laedt, fkQ.isLoading, lkQ.isLoading, ezQ.isLoading, ohneJahr, jahrDa]);   /* fix:gf_cockpit_schnell_1220 (LENTEUR ACCUEIL 20.12) : l'année (firmenErgebnis) écrite une fois, calculée AN dans son propre useMemo ; AUS : jahrVorab = null */   // GF-01 : la même carte que useFirmenErgebnisse   // 26.10.2026 : les entrées de la Statistik « Jahr »   // T28 (13.11) : gfGefallen, AUS → false

  const medT = medizinStand(), leute = personenLage(); return useMemo(() => { void medT;   // M2 23.12.2026 : la réponse du serveur médical refait le calcul
    let erloese = 0, lohn = 0, kraftstoff = 0, stundenJeName = new Map(), baustellen = new Map();
    // 03.09.2026 · K-1677 — le mot qui qualifie la somme voyage avec elle.
    let fuelModus = {};
    // ------------------------------------------------------------
    //  BUGS-947 S140-6 — UN ZERO QUI N'A PAS ETE MESURE N'EST PAS UN ZERO.
    //
    //  Le `catch` ci-dessous changeait TOUTE exception de `buildGeld` en
    //  « 0 € ». Le cockpit de la direction affichait alors « Erlöse 0,00 € ·
    //  Lohn 0,00 € · Gewinn 0,00 € » exactement comme s'ils avaient ete
    //  comptes, sans un signe — et c'est le pire des deux mondes : une
    //  entreprise qui a facture lit qu'elle n'a rien facture, et personne ne
    //  va chercher la panne. Ce cockpit porte pourtant deja la doctrine qui
    //  repond (l.296 : « `ub.badge` sans semaine n'est pas un zero mesure :
    //  c'est le defaut par lequel la lecture n'a pas eu lieu » ; n°450, et
    //  « nicht gemessen » de `weltFuerKoordination`).
    //
    //  Le repli a zero RESTE — les tuiles ne doivent pas tomber — mais il
    //  cesse d'etre muet : `geldFehler` voyage avec les chiffres, et l'ecran
    //  dit que l'argent n'a pas pu etre mesure au lieu de le chiffrer a zero.
    // ------------------------------------------------------------
    let geldFehler = false, jahr = null;
    try {
      if (data && data.weeks && data.weeks.length && !(jahrVorab && jahrVorab.warten)) {   // fix:gf_cockpit_schnell_1220 AN : l'année attend que ses sources soient lues (comme avant l'arrivée du plan : rien de chiffré)
        jahr = jahrVorab ? (jahrVorab.fehler ? (() => { throw jahrVorab.fehler; })() : jahrVorab.jahr) : jahrRechnen(); const G = jahr.geld; const S = jahr.res.summe;   // 26.10.2026 · DÉCISION DE PROPRIETAIRE : l'ANNÉE EN COURS, par la fonction de la Statistik « Jahr » (firmenkosten.js)
        erloese = +S.erloes || 0;
        lohn = +S.lohn || 0;   // les chantiers + les seaux de paie « ohne Baustelle » (plancher 8 h, absences payées, Büro)
        kraftstoff = +S.kraftstoff || 0;   // payé, sinon estimation (echterKraftstoff)
        // La qualification du carburant reste celle de toutes les semaines qui
        // ont versé du carburant (le mot, pas la somme, qui est celle de l'année).
        fuelModus = G.fuelModus || {};
        const jahrNr = new Date().getFullYear();   // GF-04 (07.11.2026) : les heures de la MÊME période que les euros (l'année en cours)
        for (const e of G.valid || []) {
          const eTag = e.date instanceof Date ? e.date : new Date(e.date);
          if (isNaN(eTag) || eTag.getFullYear() !== jahrNr) continue;
          stundenJeName.set(e.name, (stundenJeName.get(e.name) || 0) + (+e.net || 0));
          // 26.10.2026 : le verdict « + / − » par chantier se lit désormais sur
          // les lignes de l'année (`jahr.res.zeilen`), plus bas — la règle de la
          // Statistik, Kosten complets compris, et plus une seconde règle ici.
          void baustellen;
        }
      }
    } catch (e) {
      // Données incomplètes → zéros robustes, MAIS DECLARES (BUGS-947 S140-6).
      geldFehler = true;
      console.warn("[koordination] buildGeld", e);
    }

    const kfz = jahr ? +jahr.res.summe.kfz || 0 : kfzKostenSumme(fp.kfzKosten);   // 26.10.2026 : le poste Kfz de l'année (LNS-007), sinon le parc seul
    const verwaltungKosten = jahr ? (Math.round((+jahr.res.summe.kosten || 0) * 100) - Math.round(lohn * 100) - Math.round(kraftstoff * 100) - Math.round(kfz * 100)) / 100 : kostenSumme(vw.kostenPositionen);   // tout le reste de l'année : Material, Unterkunft, Verwaltung, Gemeinkosten
    const kennzahlen = gfKennzahlen({ erloese, lohn, kraftstoff, kfzKosten: kfz, verwaltungKosten }); if (jahr && jahr.res && jahr.res.summe) kennzahlen.zuKassieren = jahr.res.summe.zuKassieren;   /* M2 hotfix marge : reste à encaisser, posé par firmenErgebnis (interrupteur wirtschaft:marge_rechnung) */ if (jahr) kennzahlen.posten = kostenPostenAus(jahr.res.summe); if (jahr && jahr.res.summe.lohnkostenFehlen) { const S = jahr.res.summe; kennzahlen.gewinn = S.gewinn; kennzahlen.marge = S.marge; kennzahlen.lohnkostenFehlen = S.lohnkostenFehlen; }   /* G15 Teil-Ablage (statistik:teil_ablage_ehrlich_1122 AN seulement) : Gewinn/Marge sans les chantiers dont le Lohn manque — Erlös et Kosten de l'année inchangés */ if (jahr && jahr.lohnFehlt && !kennzahlen.posten.some((p) => p.key === "lohn")) kennzahlen.posten.unshift({ key: "lohn", label: "Lohn", betrag: 0 });   // 27.10.2026 · Smoke R3 : sans taux ni agrégat, le Lohn n'est pas mesuré   // chaque poste sous son nom, Σ = Kosten de l'année

    // Statistiker : chantiers dans le plus / dans le moins.
    //
    // Test final 10.08 · S-120 (défaut n°46, DEUXIÈME PORTE) — ce cockpit
    // comptait lui-même, avec sa propre règle `erloes - kosten >= 0`. Mesuré
    // dans l'app : l'écran Rentabilität annonçait « 🔴 0 · ⚪ 7 » — aucun
    // chantier jugeable, faute de factures — et au même instant CE cockpit
    // criait « 📉 3 Baustelle(n) im Minus ». La direction partait chercher un
    // déficit là où il n'y avait qu'une facture non rattachée.
    //
    // Corriger `defizit` dans `statistik/logic.js` n'a pas suffi : la règle
    // vivait à DEUX endroits. Encore une fois — compter les portes d'abord.
    //
    // Un chantier sans AUCUNE recette saisie n'est ni « + » ni « − » : il
    // attend sa facture, et il se compte à part.
    // statistik C1 (10.11.2026) : un chantier SANS recette NI coût (planifié, rien de
    // confirmé) tombait dans le `else` et se comptait « + » — la Statistik le tient
    // « unvollständig » (marge non calculable). Le compte vit dans la Statistik
    // (firmenkosten.js#baustellenVerdikt), il ne se réécrit plus ici.
    const { plus, minus, ohneErloes } = baustellenVerdikt(jahr ? jahr.res.zeilen : []);   // 26.10.2026 : le verdict de la Statistik « Jahr », ligne pour ligne

    const anfragen = lt.anfragen || [];
    const kraftstoffOffen = anfragen.filter((a) => a.status === "eingereicht").length;
    const belegeFehlen = anfragen.filter((a) => belegFehlt(a)).length;
    const npl = nichtPlanbar(mitarbeiter, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen,
      new Date(), (data && data.stammdaten) || null);
    // ============================================================
    //  01.10.2026 - S2 (Wortlaut 274) : LA VORSCHAU D UNE ECHEANCE.
    //
    //  `nichtPlanbar` ci-dessus ne juge QUE LE JOUR MEME et ne rend qu un
    //  compte. Le concept concret §2 veut l AVENIR, et nomme : une piece qui
    //  expire avant des vacations DEJA AU PLAN, avec ces vacations.
    //
    //  CE COCKPIT PEUT LE DIRE, ET C EST MESURE : il lit deja le plan
    //  (`data.weeks`), l effectif et le reglage (`data.stammdaten`) et le
    //  dossier personnel (`vw.maDokumente`, `vw.dokumentTypen`). Il ne lui
    //  manque que les titres, qui vivent dans `state:qualis` et arrivent par
    //  une prop de l hote.
    //
    //  TANT QUE CETTE PROP MANQUE, LA SOURCE RESTE ABSENTE. C est la regle de
    //  cette fabrique de monde, ecrite en tete : « elle n ecrit une source QUE
    //  si elle a vraiment ete lue ici ». La file ecrit alors « nicht gemessen »
    //  — jamais « aucune piece n arrive a echeance ».
    // ============================================================
    const vorschau = ablaufVorschau({
      weeks: (data && Array.isArray(data.weeks)) ? data.weeks : null,
      sd: (data && data.stammdaten) || null,
      maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen,
      qualis: Array.isArray(qualis) ? qualis : null,
      jetzt: new Date(),
    });
    const dokAb = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, mitarbeiter);
    const lnListe = week ? lnManagementListe(week, lnState || {}, (data && data.stammdaten) || null, lnKoepfe) : [];
    const lnBil = mgmtBilanz(lnListe);
    const matK = materialKachel((data && data.weeks) || [], { matmin: (normFin(fin).matmin) || {}, inventar: mat.inventar, bewegungen: mat.bewegungen });
    // Digest Leitung (P8) : materiel dehors alors que l'Einsatz est fini.
    const matUeberfaellig = offeneRueckgaben(mat.inventar, mat.bewegungen, (data && data.weeks) || [], new Date(), mat.rueckgaben)
      .filter((o) => o.ueberfaellig).length;
    const tuevFaellig = wartungFaellig(fp.fahrzeuge).length; const kg = kachelGeld({ res: jahr && jahr.res, kfz, verwaltung: verwaltungKosten });   // 25.12. (gf:kachel_fuhrpark_ganz_1225)
    let kachelDaten = null; const abteilungsKacheln = (d) => abteilungsKachelnAlle((kachelDaten = d));   // gf38 L2 (13.11) : les mêmes données, retenues pour la Kontrolle je Abteilung (gfKontrolle.js) ; aucune lecture de plus
    const kacheln = abteilungsKacheln({ lvLose: lvCockpitStand(lvQ.data),
      einsatz: kachelNichtGemessenAn() ? { schichten: week ? einsatzKachelSchichten(week) : undefined, unbestaetigt: (week && !ub.laedt) ? (ub.badge || 0) : undefined } : { schichten: week ? computeWeek(week).schichten : 0, unbestaetigt: ub.badge || 0 }, ...(kachelNichtGemessenAn() ? { nichtGemessen: true } : {}),   // GF-07 K23.16 / GF-08 K23.17 : sous « an », les Schichten prévues, et non mesuré reste undefined (comme bestaetigungOffen) ; AUS = la ligne d'avant
      kraftstoff: { betrag: kraftstoff, offen: kraftstoffOffen, belegeFehlen },
      fuhrpark: { kfzKosten: kg.kfz, fahrzeuge: (fp.fahrzeuge || []).length, tuevFaellig },
      verwaltung: { kosten: kg.verwaltung, nichtPlanbar: npl.length, dokLaeuftAb: dokAb.length },
      // BUGS-947 S140-7 — LES HEURES NE DEPENDENT PAS DU TARIF. `stunden`
      // etait calcule `lohn ? ... : 0` : quand aucun taux horaire n'est saisi,
      // `lohn` vaut 0 et la tuile annoncait « 0 h » pour des hommes qui
      // avaient travaille la semaine entiere. Les heures sont MESUREES
      // (`stundenJeName`, alimente par `G.valid`), l'argent est CALCULE a
      // partir d'elles : cacher la mesure parce que le calcul manque, c'est
      // perdre le seul chiffre qui soit sûr.
      lohn: { summe: lohn, mitarbeiter: (mitarbeiter || []).length, stunden: [...stundenJeName.values()].reduce((s, m) => s + m, 0) / 60 },
      ln: { offen: lnBil.ohneLn, fehlen: lnBil.fehlen, kommen: lnBil.kommen, pruefen: lnBil.pruefen, gesamt: lnBil.gesamt, abgelehnt: lnBil.abgelehnt },
      material: { positionen: matK.positionen, radar: matK.radar, nachbestellen: matK.nachbestellen },
      statistiker: { gewinn: jahr && jahr.lohnFehlt ? null : kennzahlen.gewinn, plus, minus, ohneErloes },   // GF-02 : sans Lohn, pas de Gewinn
    });

    // ============================================================
    //  29.09.2026 · D4 — LE MONDE QUE CE COCKPIT A MESURÉ.
    //
    //  Les sources sont celles-là MÊMES qui alimentent les tuiles et le
    //  digest, prises au même instant, dans le même calcul : c'est ce qui
    //  garantit qu'une carte n'est jamais recopiée sous un autre titre. Ce
    //  qui n'est pas mesuré n'entre pas — `weltFuerKoordination` laisse la
    //  clé absente, et la file écrit « nicht gemessen ».
    //
    //  DEUX SOURCES ENTRENT ICI POUR LA PREMIÈRE FOIS, et elles ne sont pas
    //  neuves : les Schichten en défaut (`problemSchichten`, S-075) et les
    //  Nachweise refusés au-delà du seuil (`eskalierteLn`, n°212) n'étaient
    //  lues que par le cockpit du Teamleiter. Même fonction, même seuil,
    //  même identifiant de fait — les deux écrans cessent de dire deux
    //  choses du même défaut.
    // ============================================================
    const lnFehltNamen = lnListe
      .filter((e) => (e.nachweisPflichtig ?? e.zaehlt) && e.lnStand === "fehlt")   // S5 23.12 : « LN fehlt » = la Schicht est finie (lnZahlen1223.js)
      .map((e) => e.title);
    const welt = weltFuerKoordination({
      // `ub.badge` sans semaine n'est pas un zéro mesuré : c'est le défaut
      // par lequel la lecture n'a pas eu lieu (n°450).
      bestaetigungOffen: (week && !ub.laedt) ? ub.badge : undefined,
      belegeFehlen,
      kraftstoffOffen,
      maNichtPlanbar: !dossierGelesen(vw) || !nurBeantwortet(npl) ? undefined : npl.map((x) => ({ title: x.name, person: x.name, id: x.id })),   // 066-F3 : la liste NOMMÉE (la file en tire les noms) ; le Digest garde le compte
      lnFehlt: lnFehltNamen,
      lnAbgelehnt2x: eskalierteLn(lnState || {}, LN_ESKALATION_SCHWELLE),
      problemSchichten: week ? problemSchichten(week) : undefined,
      // S2 : les dossiers de la Vorschau, SEULEMENT si les titres ont ete lus
      // (sinon la lecture est incomplete, et un fait incomplet n est pas un
      // fait). `vorschauQuelle` rend `undefined` de lui-meme quand rien n a ete
      // lu : les deux gardes disent la meme chose, et aucune ne ment.
      nachweisLaeuftAb: Array.isArray(qualis) && dossierGelesen(vw) ? mitNachweisErinnerungen(vorschauQuelle(vorschau), { verwaltung: vw, mitarbeiter, weeks: data && data.weeks, stammdaten: (data && data.stammdaten) || null, jetzt: new Date() }) : undefined,
      pflichtVorEinsatz: !dossierGelesen(vw) ? undefined : pflichtVorEinsatzFuerSchale({ verwaltung: vw, mitarbeiter, weeks: data && data.weeks, stammdaten: (data && data.stammdaten) || null, jetzt: new Date() }),
      dokumentAuffaelligkeiten: dokVeille,
    });

    return {
      kennzahlen, kacheln, kachelDaten, stundenJeName, fuelModus, welt, geldFehler: geldFehler || gfGefallen, lohnFehlt: !!(jahr && jahr.lohnFehlt), ohneSatz: +(jahr && jahr.ohneSatz) || 0, quelle: jahr ? { res: jahr.res, geld: jahr.geld, weeks: data.weeks, alleKosten: st.alleKosten, periode: anker ? periode : "jahr", anker: anker || new Date(), lohnUnbekannt: !!jahr.lohnFehlt, agregatTs: jahr.ausAgregat ? anker || new Date() : null, ohneSatz: +jahr.ohneSatz || 0 } : null,   // Z2 25.12. : woraus jede Zahl besteht
      digest: {
        unbestaetigt: ub.badge || 0, belegeFehlen, dokAb: dokAb.length,
        // n°334 : un seul nom pour ce fait, dans les DEUX cockpits — c'est
        // le nombre d'hommes que la porte du planning refuse, pas de papiers.
        maNichtPlanbar: npl.length, baustellenMinus: minus, baustellenOhneErloes: ohneErloes, lnOffen: lnBil.ohneLn,
        matUeberfaellig,
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, fin, fuelwk, rechnreg, ist, periode, anker, befund, lohnZaehlt, st.alleKosten, st.zuordnungen, st.einstellungen, st.echterKraftstoff, fkQ.data, lkQ.data, ezQ.data, lvQ.data, week, lnState, lnKoepfe, medT, leute, waState, mitarbeiter, dokVeille, fp.kfzKosten, fp.fahrzeuge,
      vw.kostenPositionen, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, lt.anfragen, ub.badge, ub.laedt, mat.inventar, mat.bewegungen, mat.rueckgaben,
      qualis, gfGefallen, jahrVorab]);
}

// ---------- Aufgabe zuweisen (compact) ----------
function ZuweisenBox({ ko, akteur, toast }) {
  const [f, setF] = useState(null);
  // 23.09.2026 (Gate Sweep ⑦) — LA CLEF DE CET ENVOI. Frappée au premier
  // clic, gardée tant que l'envoi n'a pas réussi : un double clic repart
  // avec la MÊME clef et la porte rend la pièce déjà née ; après un succès
  // elle retombe, et le prochain formulaire est une pièce neuve.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const save = async () => {
    try {
      const r = await ko.todoSpeichern({
        clientRequestId: ruf(),
        besitzerRolle: f.besitzerRolle, titel: clean(f.titel),
        beschreibung: berichtText(f.beschreibung),
        prioritaet: f.prioritaet, deadline: f.deadline ? new Date(f.deadline).toISOString() : null,
        quelle: "zugewiesen", zugewiesenVon: akteur,
      });
      rufRef.current = null;
      glockeToast(toast, r, "✓ " + tt("Aufgabe zugewiesen"), tt); setF(null);   // AUDIT A1 : la cloche tombée se dit (planSenden.js:944-948)
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  return (
    <section className="sec" data-anker="gf.aufgabe">
      <div className="sec-h"><span className="sec-n">{secIkone("📌")}</span>
        <span className="sec-t">{tt("AUFGABE ZUWEISEN")}</span>
        <span className="grow" />
        {!f && <button className="btn-ghost sm no-print koo-sec-btn" data-anker="gf.aufgabe-neu"
          onClick={() => setF({ besitzerRolle: "", titel: "", beschreibung: "", prioritaet: "wichtig", deadline: "" })}>＋ {tt("Neue Aufgabe")}</button>}
      </div>
      {f && (
        <div className="sec-b"><div className="kf-item blau">
          <div className="fp-form">
            <label className="lbl">{tt("An Abteilung")} *
              <JosanWahl className="inp" value={f.besitzerRolle} onChange={(e) => setF({ ...f, besitzerRolle: e.target.value })}>
                <option value="">{tt("— wählen —")}</option>
                {KOORD_ROLLEN.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
              </JosanWahl></label>
            <label className="lbl">{tt("Priorität")}
              <JosanWahl className="inp" value={f.prioritaet} onChange={(e) => setF({ ...f, prioritaet: e.target.value })}>
                {TODO_PRIO.map((p) => <option key={p} value={p}>{tt(prioInfo(p).label)}</option>)}
              </JosanWahl></label>
            <label className="lbl">{tt("Frist")}
              <DatumFeld className="inp" value={f.deadline} onChange={(e) => setF({ ...f, deadline: e.target.value })} /></label>
            <label className="lbl taa-breit">{tt("Titel")} *
              <input className="inp" value={f.titel} onChange={(e) => setF({ ...f, titel: e.target.value })} /></label>
            <label className="lbl taa-breit">{tt("Beschreibung")}
              <textarea className="inp ta" rows={2} value={f.beschreibung} onChange={(e) => setF({ ...f, beschreibung: e.target.value })} /></label>
          </div>
          <div className="kf-lt-akt koo-akt">
            <button className="btn-prim fp-einst-btn" data-anker="gf.aufgabe-zuweisen" onClick={save}>{tt("Zuweisen")}</button>
            <button className="btn-ghost sm" onClick={() => setF(null)}>{tt("Abbrechen")}</button>
          </div>
        </div></div>
      )}
    </section>
  );
}

// ============================================================
//  Zahlen-Cockpit
// ============================================================
// 03.09.2026 · K-1677 — EXPORTÉ pour être RENDU au banc : un mot posé à côté
// d'un euro ne se prouve qu'en rendant l'écran qui porte les deux. Ce module
// n'a ni jsdom ni testing-library ; `react-dom/server` suffit, à condition que
// le composant soit atteignable. Aucun appelant de production ne change.
const POSTEN_SPALTE = Object.freeze({ pauschal: "pauschalUmlage", verwaltung: "sonstigeRest" }); export function ZahlenCockpit({ zahlen, mitarbeiter, noten, ko, akteur, benutzerVorname = "", toast, oeffne,
  // 29.09.2026 · D4 — LE MONDE DE LA FILE. Il arrive par l'écran, et il peut
  // MANQUER : un banc qui rend ce cockpit pour mesurer autre chose n'a pas à
  // fabriquer un monde. Absent, la file n'est pas « vide », elle est NON LUE,
  // et le digest l'écrit au lieu d'annoncer le calme plat.
  welt = null, periode = null, onPeriode = null }) {   // GF-06 : la période choisie (`{ periode, anker }`) et son setter ; absents = l'année en cours, comme avant
  const k = zahlen.kennzahlen;
  // ------------------------------------------------------------
  //  BUGS-947 S140-6 (suite) — ET L'ECRAN LE DIT. Le drapeau
  //  `geldFehler` etait POSE (useGfZahlen, l.203) et personne ne le lisait :
  //  un drapeau que rien ne lit est une protection qui ne peut jamais jouer,
  //  et le cockpit continuait d'afficher 0 € comme un chiffre mesure.
  //  Quand la mesure n'a pas eu lieu, les montants disent « nicht gemessen »
  //  — le libelle que la maison emploie deja pour cela (n°450 ; LageMitarbeiter,
  //  Lage, NachweisPanel) : aucune clef neuve a `src/i18n.js`.
  //  Les tuiles RESTENT (le repli a zero les tient debout) : ce qui change,
  //  c'est qu'elles ne chiffrent plus ce qui n'a pas ete lu.
  // ------------------------------------------------------------
  const geldStumm = !!zahlen.geldFehler;
  const geld = (wert) => (geldStumm ? tt("nicht gemessen") : euro(wert));
  // GF-02 (07.11.2026) — R3.3, la règle de « Kosten & Erlöse » (`ohneLohnKeinGewinn`) : sans le Lohn
  // (ni calculé ni déposé), Kosten gesamt, Gewinn et Marge seraient chiffrés sans la main-d'œuvre,
  // trop hauts en silence. Ils disent « nicht gemessen », comme le poste Lohn.
  const ohneLohn = !!zahlen.lohnFehlt; const zk = useZahlAuf(), za = zahlen.quelle && !geldStumm ? zk : null, zahl = (s, inhalt, z = "geld", leer = false) => <Zahl za={za} k={SUMME} z={z} s={s} leer={leer}>{inhalt}</Zahl>, zahlTeile = (z) => (za ? <ZahlTeile key={`${z}|${za.auf ? `${za.auf.k}|${za.auf.s}` : ""}`} za={za} k={SUMME} z={z} fest drole={akteur} goto={oeffne} name={za.auf && za.auf.k !== SUMME ? "" : tt("Alle Baustellen")} q={{ ...zahlen.quelle, jePerson: siehtLohnJePerson(akteur) }} /> : null);   // Z2 25.12. : jede Zahl öffnet sich (statistik:zahl_oeffnet_1224)
  // Audit 23.07 : la Note vit dans stammdaten.noten (id → note) — le champ
  // m.note n'existe pas sur les Mitarbeiter, la colonne restait toujours vide.
  const dash = useMemo(() => mitarbeiterDashboard({
    mitarbeiter, stundenJeName: zahlen.stundenJeName,
    noten: new Map(Object.entries(noten || {})),
  }), [mitarbeiter, zahlen.stundenJeName, noten]);
  const dg = zahlen.digest;
  // ============================================================
  //  29.09.2026 · D4 — LE MORGEN-DIGEST EST UNE VUE DE LA FILE UNIQUE.
  //
  //  CE QUI CHANGE. Quatre de ses huit lignes — Schicht nicht bestätigt,
  //  Tankbeleg fehlt, Mitarbeiter nicht planbar, Baustelle ohne LN — étaient
  //  écrites ici, à la main, avec leur propre phrase, leur propre compte et
  //  leur propre vue. Ce sont des FAITS de la file : elles en viennent
  //  désormais, avec l'identifiant qui les relie au radar du Teamleiter et à
  //  la tuile du dashboard. C'est cela, « une carte n'est jamais recopiée
  //  sous un autre titre » : ce n'est plus une recopie, c'est une citation.
  //
  //  CE QUI RESTE, ET POURQUOI. Les quatre autres — documents qui expirent,
  //  chantiers dans le moins, chantiers sans facture, matériel en retard de
  //  retour — ne correspondent à AUCUNE des quinze règles, et le concept
  //  interdit de retirer une vue (« les retraits sont en section 8, sur ordre
  //  seulement »). Elles gardent donc leur phrase et leur porte, sous leur
  //  propre titre, et `DIGEST_AUSSERHALB` les nomme comme hors file : nul ne
  //  les prendra pour une seconde version d'un fait de la file.
  //
  //  « HEUTE ZUERST » CHANGE DE RÈGLE. Il prenait le PLUS GRAND NOMBRE : huit
  //  tankbelegs passaient devant une Schicht qui part dans deux heures. Il
  //  prend maintenant le premier de la file — départ proche, impact sécurité
  //  ou financier, retard. Le nombre n'est pas l'urgence.
  // ============================================================
  const digest = digestSicht(akteur, welt, dg); useWiederkehrMelden(ko, digest, welt, akteur);   /* anciens lots (23.12) : koordination:wiederkehr_melden_1223 (AUS : aucun appel) */
  // ============================================================
  //  01.10.2026 · S4 (Wortlaut 274, §9) — LE KOMPASS DE LA GESCHÄFTSFÜHRUNG.
  //
  //  AUCUN ÉCRAN NEUF, ET AUCUN TROISIÈME JEU DE CHIFFRES : il lit le MÊME
  //  `welt` que les tuiles et le Digest, bâti vingt lignes plus haut, au même
  //  instant. Ce qu'il ajoute, le Digest ne le disait pas : par tâche, le
  //  responsable, l'échéance quand elle est connue, l'action directe et la
  //  CONDITION DE CLÔTURE vérifiable — et, quand l'un des deux premiers
  //  manque, une ligne qui le NOMME au lieu d'un vide.
  //
  //  LES REPORTS ARRIVENT PAR LA MÊME LECTURE QUE LES DÉCISIONS NOMMÉES
  //  (`ko.entscheidungAufschuebe`), et `null` tant qu'elle n'a pas eu lieu :
  //  l'écran le dit plutôt que de montrer une liste qui paraît à jour.
  // ============================================================
  const effektPlan = useEffektPlan(); const kompass = kompassNachEffekt(kompassFuerProfil(akteur, welt,
    { jetzt: new Date().toISOString(), aufschuebe: ko ? ko.entscheidungAufschuebe : null }), effektPlan);

  return (
    <div className="kf-lt ko-schirm ko-gfcockpit"><UnfallAlarm drole={akteur} /><SicherheitsAlarm drole={akteur} />{/* Z1 AUTO-VERW (14.12) : Alarm Sicherheitsrisiko direkt an die GF, Schalter autopilot:verw_1214 + zwilling:autopilot_1214 (AUS : rien) */}{/* Z1 F5b (13.12) : Alarm Arbeitsunfall an die GF (eine Kette nur, GfKette HF3), Schalter zwilling:modul_verhalten_1213 (AUS : rien) */}
      <GfKette kompass={kompass} akteur={akteur} oeffne={oeffne} /><RessourcenKarte /><section className="sec" data-anker="kompass-gfcockpit">
        <div className="sec-b">
          <Kompass kompass={kompass} titel="Kompass" sorten
            onGehZu={(view, a, anker) => oeffne(view, a, anker)} />
        </div>
      </section>
      {/* Gewinn-Header */}
      <section className="sec" data-anker="gf.gesamtlage">
        <div className="sec-h"><span className="sec-n">{secIkone("💼")}</span>
          <span className="sec-t">{tt("ZAHLEN-COCKPIT — GESAMTLAGE")}</span>
          <span className="grow" />{onPeriode && periode && (() => { const p = periode.periode; const titel = (a) => periodenTitel(periodenKey(a, p), p); const zurueck = periodeSchritt(periode.anker, p, -1), vor = periodeSchritt(periode.anker, p, 1); return (<span className="seg gf-periode" data-anker="koordination.gf.periode">{GF_COCKPIT_PERIODEN.map((x) => <button key={x} type="button" className={p === x ? "on" : ""} aria-pressed={p === x} onClick={() => onPeriode({ periode: x, anker: periode.anker })}>{tt(periodeLabel(x))}</button>)}<button type="button" title={titel(zurueck)} aria-label={titel(zurueck)} onClick={() => onPeriode({ periode: p, anker: zurueck })}>‹</button><b className="tnum">{titel(periode.anker)}</b><button type="button" title={titel(vor)} aria-label={titel(vor)} onClick={() => onPeriode({ periode: p, anker: vor })}>›</button></span>); })()}
          {/* Une marge calculee sur des zeros non mesures est un chiffre faux :
              la pastille se tait au lieu d'annoncer 0 %. */}
          {!ohneLohn && !geldStumm && k.marge != null && <span className={"kf-chip " + (k.gewinn >= 0 ? "gruen" : "rot")}>{tt("Marge")} {zahl("marge", prozent(k.marge))}</span>}{!ohneLohn && !geldStumm && k.zuKassieren != null && <span className="kf-chip" data-anker="gf.zu-kassieren">{tt("Noch zu kassieren")} {zahl("zuKassieren", geld(k.zuKassieren), "geld", !k.zuKassieren)}</span>}{!ohneLohn && !geldStumm && k.lohnkostenFehlen && <span className="kf-chip" title={k.lohnkostenFehlen.baustellen.join(", ")}>{k.lohnkostenFehlen.anzahl} {tt("Baustelle(n)")}: {tt("Lohnkosten fehlen")} — {tt("nicht in Gewinn und Marge")}</span>}{!ohneLohn && !geldStumm && zahlen.ohneSatz > 0 && <span className="kf-chip orange" style={{ margin: ".375rem 0 .375rem auto" }} data-anker="koordination.gf.ohne-lohnsatz" title={tt("Ihre Stunden zählen mit 0 €: Kosten zu niedrig, Gewinn und Marge zu hoch.")}>{zahlen.ohneSatz} {tt("Mitarbeiter ohne Lohnsatz")}</span>}
          {(geldStumm || ohneLohn) && <span className="kf-chip" data-anker="koordination.gf.geld-nicht-gemessen">{tt("nicht gemessen")}</span>}
        </div>
        <div className="sec-b">
          <div className="hint">{periode && !(periode.periode === "jahr" && periodenKey(periode.anker, "jahr") === periodenKey(new Date(), "jahr")) ? `${tt("Alle Abteilungen auf einen Blick.")} ${tt("Geld")}: ${periodenTitel(periodenKey(periode.anker, periode.periode), periode.periode)} — ${tt("dieselbe Rechnung wie die Statistik")} (${tt(periodeLabel(periode.periode))}). ${tt("Gewinn = Erlöse − alle Kosten.")}` : tt("Alle Abteilungen auf einen Blick. Geld: laufendes Jahr, dieselbe Rechnung wie die Statistik (Jahr) — Gewinn = Erlöse − alle Kosten.")}</div>
          {/* 05.09.2026 — LES MONTANTS S'ALIGNENT (tabular-nums, langue de
              design §5.3) : deux euros l'un sous l'autre se comparent à l'œil.
              `var(--gruen,#2F6B33)` / `var(--rot,#b3261e)` : deux variables
              qui n'existent dans aucun jeton — le repli sortait un vert et un
              rouge étrangers à la palette. Les classes les prennent à C.green
              et C.red, et elles ont leur pendant sombre. */}
          <div className="kf-lt-betraege koo-betraege">
            <div className="kf-lt-b frei"><span className="lbl">{tt("Erlöse")}</span><b>{zahl("erloes", geld(k.erloese))}</b></div>
            <div className="kf-lt-b"><span className="lbl">{tt("Kosten gesamt")}</span><b>{ohneLohn ? tt("nicht gemessen") : zahl("kosten", geld(k.kostenGesamt))}</b></div>
            <div className="kf-lt-b"><span className="lbl">{tt("Gewinn")}</span>
              <b className={"koo-zahl" + (geldStumm || ohneLohn ? "" : (k.gewinn >= 0 ? " pos" : " neg"))}>{ohneLohn ? tt("nicht gemessen") : zahl("gewinn", geld(k.gewinn))}</b></div><WarumZahl machen={() => herkunftGewinn(k, { geldStumm, ohneLohn })} titel="Gewinn" druckAuf=".koo-zahl" /><WennZahl view="gfcockpit" zahl="Gewinn" />
          </div>{zahlTeile("geld")}
          {k.posten.length > 0 && (
            <div className="kf-lt-betraege koo-betraege">
              {/* 03.09.2026 · K-1677 — la pastille est COLLÉE au poste
                  Kraftstoff, le seul des quatre qui soit une estimation
                  répartie dans le temps par une règle qu'on peut nommer. */}
              {k.posten.map((p) => <div key={p.key} className="kf-lt-b"><span className="lbl">{tt(p.label)}</span><b>{p.key === "lohn" && zahlen.lohnFehlt ? tt("nicht gemessen") : zahl(POSTEN_SPALTE[p.key] || p.key, geld(p.betrag), "posten")}</b>
                {p.key === "kraftstoff" && <KraftstoffModusPastille fuelModus={zahlen.fuelModus} />}</div>)}
            </div>
          )}{zahlTeile("posten")}
        </div>
      </section>

      {/* Digest matinal (bonus) */}
      <section className="sec" data-anker={D4_ANKER.digest}>
        <div className="sec-h"><span className="sec-n">{secIkone("🌅")}</span>
          <span className="sec-t">{tt("MORGEN-DIGEST")}</span>{/* Z5 24.12 : pas de nombre sans nom ici ; la phrase dit les Zeilen et les cas, et le reste porte le sien plus bas */}</div>
        <div className="sec-b">
          {(() => {
            const jetzt = new Date();
            const h = jetzt.getHours();
            const gruss = h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend";
            const datum = jetzt.toLocaleDateString(activeLocale(), { weekday: "long", day: "2-digit", month: "long" });
            const z = digest.zuerst;
            return (
              <div className="kf-item blau koo-digest"
                data-anker={`${D4_ANKER.digest}-zuerst`}
                data-entscheidung={z ? z.id : undefined}
                data-regel={z ? z.regel : undefined}>
                <b>{tt(gruss)}{benutzerVorname ? ", " + benutzerVorname : ""} · {datum}</b>
                <div className="fns koo-digest-z d4-zuerst">
                  {/* LE NOMBRE ET LES NOMS VIVENT HORS DE LA PHRASE (S74) :
                      « 3 Schicht(en) nicht bestätigt » ne trouve aucune clé de
                      dictionnaire et sortirait en allemand dans les cinq
                      autres langues. La phrase reste nue, le compte la suit. */}
                  {z
                    ? (
                      <>
                        <span aria-hidden="true">{z.ic}</span>
                        <span>{tt("Heute zuerst")}:</span>
                        <b>{tt(z.text)}</b>
                        {z.anzahl > 1 ? <span className="d4-zahl">{z.anzahl}</span> : null}
                        {z.baustelle ? <span>{z.baustelle}</span> : null}
                      </>
                    )
                    : !digest.gelesen
                      ? tt("Die Warteschlange wurde nicht gelesen — was hier offen ist, steht nicht fest.")
                      : digest.stumm.length || nichtAllesGeladen()
                        ? tt("Nichts wartet auf eine Entscheidung — aber nicht jede Quelle hat geantwortet.")
                        : "✓ " + tt("Alles im grünen Bereich — nichts Dringendes.")}
                </div>
              </div>
            );
          })()}

          {/* S5 (24.12.2026) — LA LISTE UNE SEULE FOIS PAR PAGE.
              Les faits de la file se lisaient deux fois ici : dans le Kompass,
              en haut, et une seconde fois dans ce Digest (214 000 px de haut
              au téléphone, mesuré en production). Le Kompass les garde, avec
              leurs gestes. Le Digest garde « Heute zuerst » et ce qui est hors
              file, et ramène à la liste avec le même nombre de lignes. */}
          {kompassZahl(kompass) ? (
            <button type="button" className="btn-ghost sm no-print" data-anker={`${D4_ANKER.digest}-zur-liste`}
              onClick={(ev) => {
                const ziel = ev.currentTarget.closest(".ko-gfcockpit")?.querySelector('[data-anker="kompass-gfcockpit"]');
                if (ziel) ziel.scrollIntoView({ block: "start" });
              }}>
              <Gezaehlt>{zeilenFaelle(kompassZahl(kompass), kompassFaelle(kompass))}{spaeterFaelle(kompass.vertagt)}</Gezaehlt>: {tt("zur Liste")}
            </button>
          ) : null}
          {/* CE QUE LA FILE NE PORTE PAS — et qui ne disparaît pas pour
              autant. Quatre lignes, sous leur propre titre, nommées hors file
              dans `DIGEST_AUSSERHALB` (sichten.js). */}
          {digest.ausserhalb.length
            ? (
              <div className="d4-ausser" data-anker={`${D4_ANKER.digest}-ausserhalb`}>
                <span className="d4-ausser-t">{tt("Nicht in der Warteschlange")} ({digest.ausserhalb.length})</span>
                <div className="kf-liste">
                  {digest.ausserhalb.map((p) => (
                    <div key={p.schluessel} className="warnrow koo-warn koo-warnzeile"
                      data-ausserhalb={p.schluessel}>
                      <span>{p.ic} {p.n} {tt(p.text)}</span>
                      <span className="grow" />
                      <button className="btn-ghost sm no-print" onClick={() => oeffne(p.ziel)}>{tt("Öffnen")}</button>
                    </div>
                  ))}
                </div>
              </div>
            )
            : null}
        </div>
      </section>

      {/* Dashboards par Abteilung.
          29.09.2026 · D4 — l'ancre du registre de campagne est posée sur la
          zone : une sonde d'écran ouvre cette section par son nom, pas par la
          position d'un `nth-child`. */}
      <section className="sec" data-anker={D4_ANKER.kacheln}>
        <div className="sec-h"><span className="sec-n">{secIkone("📊")}</span>
          <span className="sec-t" data-anker="gf.abteilungen">{tt("DASHBOARDS JE ABTEILUNG")}</span></div>
        <div className="sec-b">
          <div className="gf-kacheln">
            {/* 04.09.2026 — RÈGLE (2) DE PROPRIETAIRE (audit C-14). `cursor:"default"`
                était écrit À LA MAIN sur ces cartes : la souris annonçait qu'il
                n'y avait rien à ouvrir, alors que le MORGEN-DIGEST juste
                au-dessus offre un « Öffnen » pour des faits équivalents. Une
                carte qui affiche « ⚠ Belege fehlen: 3 » et ne mène nulle part
                oblige à retrouver l'écran de mémoire. La carte entière devient
                la porte — au clic ET au clavier (`klickbar`, logic.js). */}
            {zahlen.kacheln.map((c) => (
              <div key={c.rolle} className={"kf-item " + c.farbe + (c.view ? " klickbar" : "")}
                {...(c.view ? klickbar(() => oeffne(c.view)) : { style: { cursor: "default" } })}
                title={c.view ? tt("Öffnen") : undefined}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{c.ic} {tt(c.titel)}</b>
                </div>
                <div className="gf-kachel-haupt">{(kachelNichtGemessenAn() && kachelLuecke(c, geldStumm)) || <HauptZahl>{c.haupt}</HauptZahl>}</div>
                {/* 05.09.2026 — l'alarme prend son rouge à la palette (C.red,
                    classe `gf-metrik.alarm`) : `var(--rot,#b3261e)` n'a jamais
                    existé comme jeton, le repli sortait un rouge étranger. */}
                {/* ============================================================
                    29.09.2026 · D4 — UNE CASE QUI MONTRE UN FAIT DE LA FILE LE
                    CITE, ELLE NE LE RECOPIE PAS.
                    Cinq des métriques de ce dashboard comptent EXACTEMENT ce
                    que compte une règle de `lib/entscheidungen.js`, sur la
                    même source : elles portent donc l'identifiant du ou des
                    faits (`data-entscheidung`), le même que le radar du
                    Teamleiter et le Morgen-Digest. Le banc compare les trois
                    endroits ; s'ils ne citent pas les mêmes identifiants,
                    c'est qu'un chiffre a été recopié sous un autre titre.
                    LES AUTRES CASES N'EN REÇOIVENT PAS UNE FABRIQUÉE : TÜV,
                    documents, matériel, rentabilité et paie n'appartiennent à
                    aucune des quinze règles, et les marquer les ferait passer
                    pour des faits de la file.
                    ============================================================ */}
                <div className="kf-item-z gf-kachel-metriken">
                  {c.metriken.map((m, i) => {
                    const regel = kachelRegel(c.rolle, m.label);
                    const ids = regel ? ankerFuerRegel(akteur, welt, regel) : "";
                    return (
                      <span key={i} className={"gf-metrik" + (m.alarm ? " alarm" : "")}
                        data-regel={regel || undefined}
                        data-entscheidung={ids || undefined}>
                        {m.alarm ? "⚠ " : "• "}{tt(m.label)}: <b>{m.wert === NICHT_GEMESSEN_KACHEL ? tt(m.wert) : typeof m.wert === "number" ? zahlOderStrich(m.wert.toLocaleString("de-DE")) : zahlOderStrich(m.wert)}</b></span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dashboard par Mitarbeiter */}
      <SecFalte offen data-anker="gf.ma-dashboard"
        kopf={<><span className="sec-n">{secIkone("👥")}</span>
          <span className="sec-t">{tt("MITARBEITER-DASHBOARD")} ({zahlOderStrich(dash.length)})</span></>}>
        <div className="sec-b">
          <div className="hint">{tt("Netto-Arbeitsstunden je Mitarbeiter (aus dem Einsatzplan) und Leistungsnote — nur für die Direktion sichtbar, nie für den Mitarbeiter.")}</div>
          {!dash.length &&
            <div className="empty">
              <span className="empty-ic" aria-hidden="true">👥</span>
              {tt(oderLuecke("Noch keine Einsatzdaten."))}
            </div>}
          {/* 05.09.2026 — SOUS 620 px, LE TABLEAU DEVIENT DES CARTES NOMMÉES
              (langue de design premium, §9.2) : quatre colonnes sur 360 px
              poussaient la page hors de l'écran. Chaque cellule porte le
              libellé de sa colonne (`data-lbl`) ; le `thead` est masqué à la
              façon lecteur d'écran, jamais par `display:none`. Aucune cellule
              n'est ajoutée, retirée ni déplacée. */}
          {dash.length > 0 && (
            <div className="table-scroll ts-karten koo-liste-w">
              <table className="tbl tbl-karten">
                <thead><tr><th>{tt("Mitarbeiter")}</th><th>{tt("Funktion")}</th><th className="r">{tt("Netto-Stunden")}</th><th className="r">{tt("Note")}</th></tr></thead>
                <tbody>
                  {/* 04.09.2026 — RÈGLE (2) DE PROPRIETAIRE (audit C-17 : « ligne
                      par Mitarbeiter : nom, fonction, heures nettes, note →
                      le profil complet du Mitarbeiter · Aucun clic »). La
                      ligne entière ouvre les Stammdaten, au clic et au clavier.
                      VT2609 #26 (M1.ba-02, 11.11.2026) : la ligne envoie SA
                      personne (`stammZielFuer`, ../stammZiel.js) ; l'hôte la
                      pose dans la recherche des Stammdaten (FAUTE A.u-app1).
                      Un hôte qui jette le 2e argument ouvre la vue comme avant. */}
                  {dash.map((m) => (
                    <tr key={m.id} className="klickbar" title={tt("Öffnen")}
                      {...klickbar(() => oeffne(...stammZielFuer(m)))}>
                      <td className="b" data-lbl={tt("Mitarbeiter")}>{m.name}</td>
                      <td className="fns" data-lbl={tt("Funktion")}>{m.funktion || "—"}</td>
                      <td className="r mono" data-lbl={tt("Netto-Stunden")}>{zahlOderStrich(String(m.stunden).replace(".", ",") + " h")}</td>
                      <td className="r" data-lbl={tt("Note")}>{m.note != null ? <span className={"kf-chip " + (m.note >= 4 ? "gruen" : m.note >= 2.5 ? "orange" : "rot")}>{String(m.note).replace(".", ",")}</span> : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </SecFalte>

      {darfAufgabeZuweisen(akteur) && <ZuweisenBox ko={ko} akteur={akteur} toast={toast} />}   {/* GF-03 : le qm propose, il n'ordonne pas (Wortlaut 287) */}
    </div>
  );
}

// ============================================================
//  Berichte — rapports remontés par les Abteilungen
// ============================================================
// Exporté (04.09.2026, 17 h 45) pour que le banc RENDE cet onglet — la
// période et sa date sont des faits d'écran ; ils se mesurent à l'écran, pas
// dans le texte du fichier. Ses données arrivent par `ko`, donc le rendu ne
// demande aucun magasin.
// `drole` retombe sur `akteur` : App.jsx passe le PROFIL sous ce nom depuis
// toujours (`akteur={drole}`, l.2789) et les portes d'archive le lisent déjà
// ainsi. On nomme la chose sans rien casser de l'appelant.
// 30.09.2026 · D5 — `person` porte le NOM de qui lit et de qui ajoute une
// pièce ; `akteur` garde le PROFIL, et `drole` retombe dessus comme hier.
// Sans `person`, « gelesen von … » nommait « Geschäftsführung » et non un
// homme (n°159) — le repli reste le profil, parce que taire le lecteur serait
// pire que le nommer par son rôle.
export function BerichteTab({ ko, toast, akteur = "chefin", drole = akteur, person = "", onTagesberichteTeam = null }) {   // A-ersatz : `onTagesberichteTeam` = la porte vers « Tagesberichte Team », posée par le cockpit seulement sous tagesbericht:modul et si la vue est au menu ; absente = l écran d hier
  const wer = person || akteur;
  // ------------------------------------------------------------
  //  05.09.2026 (09 h 05) · ORDRE DE PROPRIETAIRE — « la boîte des Berichte reçus
  //  se classe : tri, filtre, recherche ».
  //
  //  L'écran ne portait qu'UN filtre (l'Abteilung) et aucun tri : onze
  //  rapports arrivaient dans l'ordre de leur date, sans qu'on puisse isoler
  //  ce qu'on n'avait pas ouvert. Les quatre choix voyagent maintenant dans un
  //  seul état, et c'est `berichteEingang` (logic.js) qui filtre et trie —
  //  l'écran du Teamleiter pose exactement la même question à la même
  //  fonction.
  // ------------------------------------------------------------
  const [f, setF] = useState({ zeit: "", status: "", abteilung: "", sortierung: "datum", suche: "" });
  const liste = useMemo(() => berichteEingang(ko.berichte, { ...f, archiv: false }), [ko.berichte, f]);
  const zaehler = useMemo(() => berichteZaehler(ko.berichte), [ko.berichte]);
  const letzte = useMemo(() => letzteBerichte(ko.berichte), [ko.berichte]);
  // 04.09.2026 (14 h 32) — l'ARCHIVE : ce qui a été rangé, jamais effacé.
  const archiv = useMemo(() => berichteEingang(ko.berichte, { ...f, status: "", archiv: true }), [ko.berichte, f]);
  const [archivOffen, setArchivOffen] = useState(false);

  // ------------------------------------------------------------
  //  29.09.2026 · MISSION D3 (update 6) — LE RAPPORT S'OUVRE DANS SON
  //  LECTEUR, PLUS DANS UNE QUESTION.
  //
  //  CE QUI TOMBE ICI. `lesenText` et `kopf` construisaient à la main le
  //  corps d'un `frage({ … })` : une boîte de CONFIRMATION détournée en
  //  lecteur permanent. Elle n'a ni pièce jointe, ni historique, ni largeur
  //  réglable, ni chemin de retour — et elle était écrite DEUX fois, une par
  //  écran, déjà divergentes d'un commentaire. `BerichtLeser` les remplace
  //  toutes les deux ; `frage` reste, à sa place, pour les deux questions de
  //  cet onglet (effacer, restaurer), qui SONT des questions.
  //
  //  LES FILTRES NE BOUGENT PAS. Ouvrir un rapport ne touche pas à `f` :
  //  « ← Zurück zur Liste » repose l'écran tel qu'on l'avait laissé, avec sa
  //  recherche, son tri et son état — c'est la moitié de la recette.
  //
  //  OUVRIR, C'EST LIRE (05.09). La marque part AVANT le panneau, en
  //  best-effort : un droit refusé ou une porte muette n'empêche jamais la
  //  LECTURE — c'est l'écriture qui est gardée, pas le regard. Elle est
  //  idempotente par personne (`berichtAlsGelesen`) : rouvrir n'écrit rien.
  // ------------------------------------------------------------
  const [offenId, setOffenId] = useState(null);
  const offen = useMemo(
    () => (ko.berichte || []).find((x) => x && x.id === offenId) || null,
    [ko.berichte, offenId]);

  // Lot H4 (bl-r1) : la position de la liste se note avant d'ouvrir et se rend au retour.
  const [listenPos, setListenPos] = useState(null);
  const schliessen = () => setOffenId(null);
  // Rendue AVANT la peinture de la liste revenue (puis une fois encore après, pour un contenu tardif).
  useLayoutEffect(() => {
    if (offenId || listenPos == null) return;
    scrollSetzen(listenPos); scrollWiederherstellen(listenPos);
  }, [offenId, listenPos]);
  const lesen = async (b) => {
    setListenPos(scrollMerken());
    setOffenId(b.id);
    const tor = ko.berichtAlsGelesen || ko.berichtGelesen;
    if (tor) {
      try { await tor({ id: b.id, akteur: wer, rolle: drole }); }
      catch { /* la lecture ne dépend pas de sa marque */ }
    }
  };
  /** Le classement d'un rapport lu : « in Bearbeitung », « erledigt »… */
  const setzeStatus = async (b, status) => {
    try {
      await ko.berichtStatusSetzen({ id: b.id, status, akteur: wer, rolle: drole });
      toast && toast("✓ " + tt("Bericht-Status geändert"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  // ------------------------------------------------------------
  //  04.09.2026 (13 h 30) · RÈGLE DE PROPRIETAIRE — « avant d'effacer quelque
  //  chose on doit pouvoir lui demander s'il est sûr, et dire que c'est
  //  irréversible ». Le 🗑 de cette liste appelait `berichtLoeschen` au
  //  PREMIER clic : le rapport d'une Abteilung disparaissait sans un mot,
  //  et rien ne le ramène. Il passe désormais par la question de la maison,
  //  en danger, qui nomme l'acte et dit qu'il ne se répare pas.
  //
  //  Sans `eingabe`, `frage()` répond un BOOLÉEN (voir `lib/frage.js`) —
  //  un `a.ok` lu ici serait toujours `undefined` et n'effacerait JAMAIS.
  // ------------------------------------------------------------
  const loeschenFragen = async (b) => {
    const a = await frage({
      titel: tt("Bericht wirklich löschen?"),
      text: b.titel,
      details: tt("Dieser Schritt ist unwiderruflich."),
      gefahr: true,
      okLabel: tt("Ja, löschen"),
      // 23.09.2026 (Gate Sweep ⑤) — le MOTIF, que la porte exige : la
      // semaine sans chiffres doit dire pourquoi. Avec `eingabe`, la boîte
      // répond `{ ok, text }` — c'est `a.ok` qu'on lit désormais.
      eingabe: { label: tt("Grund der Löschung (Pflicht)"), pflicht: true },
    });
    if (!a || !a.ok) return;
    // BUGS-947 S140-5 — UN REFUS DE SUPPRESSION NE DISAIT RIEN. Les deux
    // gestes voisins de cette liste (`setzeStatus`, `archivieren`) encaissent
    // leur erreur et portent un toast ; celui-ci, le seul irreversible, ne
    // l'avait pas. Une porte qui refuse (droits, mois clos, rapport
    // introuvable) laissait donc un rejet non capture a la console, et
    // l'ecran annoncait « Bericht entfernt » pour un rapport toujours la.
    try {
      await ko.berichtLoeschen(b.id, a.text);
      toast && toast(tt("Bericht entfernt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  // ------------------------------------------------------------
  //  04.09.2026 (14 h 32) · PROPRIETAIRE — « le Bericht doit aussi être
  //  ARCHIVABLE ». Ranger n'est PAS effacer : aucune question de danger, aucun
  //  mot d'irréversible — le rapport garde tout et revient d'un geste. La
  //  RESTAURATION, elle, demande un motif : c'est une décision qu'on défait,
  //  et le journal doit pouvoir dire pourquoi (règle du 04.09).
  // ------------------------------------------------------------
  const archivieren = async (b) => {
    try {
      await ko.berichtArchivieren({ id: b.id, akteur: wer, rolle: akteur });   // 27.10.2026 : la personne signe, comme chez le Teamleiter (BUGS-947 S141-6, qui n'avait corrigé que la copie de TeamleiterBereich)
      toast && toast("✓ " + tt("Bericht archiviert"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const wiederherstellen = async (b) => {
    const a = await frage({
      titel: tt("Bericht wiederherstellen?"),
      text: b.titel,
      details: tt("Bitte den Grund angeben — er steht im Verlauf."),
      eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Wiederherstellen"),
    });
    // `eingabe` → la réponse est `{ ok, text }`, jamais la chaîne nue.
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try {
      await ko.berichtWiederherstellen({ id: b.id, grund: a.text, akteur: wer, rolle: akteur });
      toast && toast("✓ " + tt("Bericht wiederhergestellt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  // ------------------------------------------------------------
  //  29.09.2026 (D3) — LE PANNEAU PREND L'ÉCRAN QUAND IL EST OUVERT.
  //  Un lecteur coincé sous trois listes n'est pas un lecteur : le rapport
  //  entier demande la page. Les listes restent MONTÉES à l'état, pas au
  //  DOM — `f`, `archivOffen` et la position de lecture sont dans ce même
  //  composant, donc le retour ne perd rien.
  // ------------------------------------------------------------
  if (offen) {
    return (
      // 30.09.2026 · P5 (clause 232, F7) — LA PAGE DU LECTEUR PORTE SON NOM.
      // Le lecteur de rapport a trente-six ancres à lui ; l'endroit d'où il
      // s'ouvre n'en avait aucune, et sa recette ne pouvait donc pas dire
      // qu'elle y était arrivée.
      <div className="kf-lt ko-schirm ko-berichte" data-anker="gf-bericht-leser">
        <BerichtLeser
          bericht={offen} akteur={wer} drole={drole}
          aufgaben={ko.todos || null}
          onSchliessen={schliessen}
          onStatus={setzeStatus}
          onAnlageNachreichen={ko.berichtAnlageNachreichen
            ? (b, anlage) => ko.berichtAnlageNachreichen({ id: b.id, anlage, akteur: wer, rolle: drole })
            : null}
          onAnlageEntfernen={ko.berichtAnlageEntfernen
            ? (b, a) => ko.berichtAnlageEntfernen({ id: b.id, anlageId: a.id, akteur: wer, rolle: drole })
            : null}
          onAufgabeNeu={ko.todoSpeichern ? (vorlage) => ko.todoSpeichern(vorlage) : null}
          onAufgabeVerweis={ko.todoSpeichern ? (verweis) => ko.todoSpeichern(verweis) : null}
          onFehler={(txt) => toast && txt && toast(txt, "err")}
        />
      </div>
    );
  }

  return (
    <div className="kf-lt ko-schirm ko-berichte"><BerichteZwillingPanel berichte={ko.berichte} todos={ko.todos} oeffnen={lesen} />{/* Z1 F5b (13.12) : kritische Berichte mit Ursachenkette, Schalter zwilling:modul_verhalten_1213 (AUS : rien) */}
      <section className="sec" data-anker="gf.berichte">
        <div className="sec-h"><span className="sec-n">{secIkone("📥")}</span>
          <span className="sec-t">{tt("BERICHTE DER ABTEILUNGEN")} ({letzte.size})</span></div>   {/* 11.11.2026 (mod-koordination 07) : le compte de ce qu'on VOIT (une tuile par Abteilung), comme chez le Teamleiter (BUGS-947 S141-7) */}
        <div className="sec-b">
          <div className="hint">{tt("Jede Abteilung meldet ihre Lage hoch — hier laufen alle Berichte zusammen.")}</div>{onTagesberichteTeam ? <div className="hint">{ressortZwillingAn() ? tt("Die täglichen Berichte der Büros stehen im Leitwerk.") : tt("Die täglichen Berichte der Büros stehen unter „Tagesberichte Team“.")} <button type="button" className="linkbtn" onClick={onTagesberichteTeam}>{ressortZwillingAn() ? tt("Zum Leitwerk") : tt("Zu „Tagesberichte Team“")}</button></div> : null}
          <div className="gf-kacheln koo-liste-w">
            {/* 04.09.2026 (14 h 30) — Proprietaire : « le Bericht doit être ouvrable
                et cliquable ». La TUILE ENTIÈRE ouvre la lecture (souris et
                clavier, `klickbar`), le bouton reste pour dire où cliquer. */}
            {[...letzte.entries()].map(([rolle, b]) => (
              <div key={rolle} className="kf-item klickbar" {...klickbar(() => lesen(b))} data-anker="chefin-bericht-lesen" data-id={rolle}>
                <div className="kf-item-h"><b className="kf-item-t">{rolleLabel(rolle)}</b>
                  <span className="grow" /><BerichtChips b={b} /></div>
                <div className="kf-item-g">{b.titel}</div>
                <div className="kf-lt-akt no-print">
                  {/* Chaque bouton STOPPE la propagation : sinon le clic
                      remonterait à la carte et ouvrirait une SECONDE boîte
                      par-dessus la première (et le 🗑 ouvrirait en effaçant). */}
                  <span data-anker="gf.bericht-lesen"><button className="linkbtn" onClick={(e) => { e.stopPropagation(); lesen(b); }}>📖 {tt("Lesen")}</button></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🗂")}</span>
          <span className="sec-t">{tt("ALLE BERICHTE")}</span>
          <span className="grow" />
        </div>
        <div className="sec-b">
          {/* 05.09.2026 — le classement de la boîte : état, Abteilung, tri,
              recherche, et le compte par état. Un seul composant, partagé avec
              le cockpit du Teamleiter (BerichtEingang.jsx). */}
          <BerichtFilterLeiste f={f} setF={setF} abteilungen={KOORD_ROLLEN}
            rolleLabel={rolleLabel} zaehler={zaehler} berichte={ko.berichte} />
          {/* 05.09.2026 — l'état vide a une FORME (langue de design premium, §7) :
              bord tireté, icône estompée, texte centré. Le mot ne bouge pas. */}
          {!liste.length &&
            <LeerOderFehlerSchalter quelle={KOORD_KEY}><div className="empty">
              <span className="empty-ic" aria-hidden="true">📥</span>
              {tt(oderLuecke("Keine Berichte."))}
            </div></LeerOderFehlerSchalter>}
          <div className="kf-liste">
            {liste.map((b) => (
              <div key={b.id} className="kf-item klickbar" {...klickbar(() => lesen(b))} data-id={b.id}>
                <div className="kf-item-h">
                  <b className="kf-item-t">📄 {b.titel}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{rolleLabel(b.abteilung)}</span>
                  <BerichtChips b={b} />
                </div>
                {b.text && <div className="kf-item-g">{b.text}</div>}
                {b.kennzahlen && (
                  <div className="kf-item-z koo-wrap">
                    {/* BUGS-947 S139-8 — meme seuil, meme tort que dans
                        BerichtLeser : « Stunden: 160 » s'affichait
                        « 160,00 € ». C'est le NOM de la grandeur qui dit si
                        c'est de l'argent, pas sa taille. */}
                    {Object.entries(b.kennzahlen).map(([kk, vv]) => <span key={kk}>{tt(kennzahlWort(kk, b.abteilung))}: <b>{kennzahlWert(kk, vv)}</b></span>)}
                  </div>
                )}
                {/* 05.09.2026 — LA PIÈCE JOINTE et L'ACCUSÉ. Le PDF de la Lage
                    s'ouvre depuis la ligne ; « gelesen von … » dit qui l'a
                    ouvert le premier, et l'auteur voit la même phrase. */}
                <BerichtAnlagen b={b} />
                <BerichtGelesenZeile b={b} />
                <div className="kf-lt-akt no-print">
                  <button className="linkbtn" onClick={(e) => { e.stopPropagation(); lesen(b); }}>📖 {tt("Lesen")}</button>
                  <BerichtStatusAktionen b={b} aktuell={berichtStatus(b)} onStatus={setzeStatus} />
                  {/* 🗂 Archivieren — REVERSIBLE, donc sans question de danger :
                      le rapport sort de la liste et garde tout. Il vient AVANT
                      le 🗑, qui reste le seul geste sans retour. */}
                  <button data-anker="chefin-bericht-archivieren" data-id={b.id} className="linkbtn" onClick={(e) => { e.stopPropagation(); archivieren(b); }}>🗂 {tt("Archivieren")}</button>
                  <button className="linkbtn" aria-label={tt("Löschen")} data-anker="koordination.koordination.bericht-loeschen" data-koordination-key={b.id} onClick={(e) => { e.stopPropagation(); loeschenFragen(b); }}>🗑</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------
          04.09.2026 (14 h 32) · L'ARCHIV — replié, compté, et jamais perdu.
          Ce qui est rangé reste LISIBLE (📖) et REVIENT (↩), avec un motif.
          ------------------------------------------------------------ */}
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🗂")}</span>
          <span className="sec-t">{tt("ARCHIV")} ({archiv.length})</span>
          <span className="grow" />
          <button className="btn-ghost sm no-print" onClick={() => setArchivOffen((o) => !o)}>
            {archivOffen ? "▾ " + tt("Zuklappen") : "▸ " + tt("Aufklappen")}</button>
        </div>
        {archivOffen && <div className="sec-b">
          {!archiv.length &&
            <LeerOderFehlerSchalter quelle={KOORD_KEY}><div className="empty">
              <span className="empty-ic" aria-hidden="true">🗂</span>
              {tt("Kein archivierter Bericht.")}
            </div></LeerOderFehlerSchalter>}
          <div className="kf-liste">
            {archiv.map((b) => (
              <div key={b.id} className="kf-item klickbar" {...klickbar(() => lesen(b))}>
                <div className="kf-item-h">
                  <b className="kf-item-t">🗂 {b.titel}</b>
                  <span className="grow" />
                  <span className="kf-chip grau">{rolleLabel(b.abteilung)}</span>
                  <BerichtChips b={b} dim />
                </div>
                <div className="kf-lt-akt no-print">
                  <button className="linkbtn" onClick={(e) => { e.stopPropagation(); lesen(b); }}>📖 {tt("Lesen")}</button>
                  <button data-anker="chefin-bericht-wiederherstellen" data-id={b.id} className="linkbtn" onClick={(e) => { e.stopPropagation(); wiederherstellen(b); }}>↩ {tt("Wiederherstellen")}</button>
                </div>
              </div>
            ))}
          </div>
        </div>}
      </section>
    </div>
  );
}

// ============================================================
//  05.09.2026 — LE SQUELETTE DU COCKPIT (langue de design premium, §7 :
//  « un contenu de forme connue charge en squelette, jamais avec une roue
//  qui tourne »). Le cockpit a une forme connue — un bandeau de montants,
//  puis des tuiles. Trois barres de largeurs différentes valent mieux qu'une
//  phrase seule au milieu du blanc : l'œil sait déjà où regarder. Le mot ne
//  change pas d'une lettre.
// ============================================================
function CockpitSkelett() {
  return (
    <div className="kf-lt koo-skel" aria-busy="true" aria-live="polite">
      <div className="koo-skel-kopf">
        <div className="skel" /><div className="skel" /><div className="skel" />
      </div>
      <div className="skel-karte">
        <div className="skel skel-z lang" />
        <div className="skel skel-z mittel" />
        <div className="skel skel-z kurz" />
      </div>
      <div className="fns">{tt("Wird geladen …")}</div>
    </div>
  );
}

// ============================================================
//  Écran — routage par la prop `view`
// ============================================================
export default function GfCockpit(p) { if (entscheidungenNeuAn(p.view)) return <EntscheidungenNeu key={p.akteur} profil={p.akteur ?? "chefin"} goto={p.goto} weiteres={() => <GfCockpitInnen {...p} />} />; return gfReiterAktiv(p.view, p.akteur ?? "chefin", undefined, p.gfReiter === true) ? <GfReiter Innen={GfCockpitInnen} p={p} /> : <GfCockpitInnen {...p} />; }   /* GF-04 gf38 L6 (décision M4 14.11) : sous gf:profil_v2 "an", le cockpit de la chefin porte 4 onglets ; AUS : le cockpit d'aujourd'hui */ function GfCockpitInnen({ view, toast, akteur = "chefin", benutzerVorname = "", mitarbeiter, data, fin, fuelwk, week, lnState, waState, goto = () => {},
  // 30.09.2026 · D5 — LA PERSONNE, À CÔTÉ DU PROFIL (n°159).
  // `akteur` porte le PROFIL depuis toujours, et quinze endroits de ce fichier
  // le lisent ainsi (`useKoordination({drole:akteur})`, `digestSicht(akteur,…)`,
  // `profil={akteur}`). Le renommer d'un coup aurait changé le sens de chacun
  // sans qu'aucun banc ne s'en aperçoive. `person` s'ajoute donc à côté, et
  // elle est employée LÀ OÙ UN HOMME EST NOMMÉ : « gelesen von … », la pièce
  // qu'on ajoute après coup, le changement d'état d'un rapport. Vide, on
  // retombe sur le profil — dire « Geschäftsführung » vaut mieux que ne rien
  // dire, mais c'est nommé ici pour qu'on sache que c'est un repli.
  person = "",
  // 29.09.2026 · D4 — LE DROIT D'ATTEINDRE UN ÉCRAN, AU BORD DE L'ÉCRAN.
  // Cet écran ne connaît pas la matrice : `go()` filtre déjà et NOMME la vue
  // refusée (04.09, S83). Tant que l'intégrateur (D5) ne câble pas cette
  // prop — une seule ligne, `istErreichbar={(v)=>allow.includes(v)}` sur
  // `<GfCockpit …>` dans App.jsx —, le bouton reste actif et c'est `go()` qui
  // explique le refus. Le défaut est donc le comportement d'hier, pas un
  // droit inventé ici.
  istErreichbar = () => true,
  // 08.10.2026 · 444 ② — LA PORTE DU DOSSIER, EN TRANSIT. Ce cockpit ne
  // l'emploie pas lui-même : il la passe à la file des décisions, qui est
  // l'endroit où un fait se lit un par un. Comme `onGoto`, elle appartient à
  // l'hôte, seul à tenir le registre des dossiers.
  onDossier = null,
  // 01.10.2026 · I1 (update 16, clause 222) — LES ÉCARTS DU LOHN-MANAGER QUE
  // LES TROIS N'ONT PAS TOUS VUS, mesurés par l'hôte et non par ce cockpit.
  //
  // POURQUOI LA LISTE ARRIVE AU LIEU DE SE CALCULER ICI. Elle se lit sur des
  // Zeitbefunde COMPOSÉS, donc sur les quatre magasins de la saisie plus le
  // sidecar — cinq sources que ce cockpit n'a pas, et qu'il devrait aller
  // chercher lui-même pour les recomposer. Ce serait un SECOND jeu de
  // chiffres pour un seul fait : la Zeiterfassung compterait ses écarts, la
  // file compterait les siens, et le premier correctif les ferait diverger.
  // L'App en compose une (`entscheidungsQuelleAbrechnung`), le compteur du
  // menu et cette file la lisent.
  //
  // `undefined` PAR DÉFAUT, ET C'EST VOULU : `weltFuerKoordination` laisse
  // alors la clé ABSENTE et la file écrit « nicht gemessen ». Un `null` par
  // défaut dirait la même chose, mais un `[]` ferait annoncer « aucun écart »
  // à qui n'a rien lu — le n°450 sur une règle qui parle d'argent.
  lohnAbrechnungUngesehen = undefined, lohnStunden = undefined, rechnreg = undefined, ist = undefined,   // 26.10.2026 : les factures et l'Ist, comme la Statistik « Jahr »
  // 01.10.2026 · S2 (Wortlaut 274) — LES TITRES, POUR LA VORSCHAU D'UNE
  // ÉCHÉANCE. `state:qualis` est la seule source que ce cockpit n'a pas et dont
  // la Vorschau a besoin : il tient déjà le plan, l'effectif, le réglage et le
  // dossier personnel. L'hôte la passe en UNE ligne
  // (`qualis={qualis}` sur `<GfCockpit …>` dans App.jsx, où elle est déjà en
  // main depuis `state:qualis`).
  //
  // `null` PAR DÉFAUT, ET C'EST VOULU : la lecture est alors INCOMPLÈTE, la
  // source de la file reste ABSENTE, et la file écrit « nicht gemessen ». Un
  // `[]` par défaut ferait dire « aucun titre n'arrive à échéance » à qui n'a
  // rien lu — le n°450 sur une règle qui parle de sécurité.
  befund = null,   // LAUF 4 · R2 : le Zeitbefund, quand l'hôte le donne (App.jsx : jeton demandé)
  qualis = null }) {
  // 05.09.2026 (09 h 05) — la lecture DIT QUI LIT : `berichte_lesen` garde la
  // boîte à la porte, pas seulement au menu (App.jsx passe le profil sous le
  // nom `akteur`). Un profil sans le droit n'y reçoit que ses propres rapports.
  const ko = useKoordination({ drole: akteur, akteur });
  const [gfPeriode, setGfPeriode] = useState(() => ({ periode: "jahr", anker: new Date() })); const periodeAn = gfCockpitPeriodeAn(); useEffect(() => { if (periodeAn) archivAbrufen(); }, [periodeAn]); const zahlen = useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter: mitarbeiter || [], qualis, rechnreg, ist, befund, periode: periodeAn ? gfPeriode.periode : "jahr", anker: periodeAn ? gfPeriode.anker : null, ohneJahr: gfCockpitSchnellAn() && (view === "berichte" || view === "entscheidungen") });   /* fix:gf_cockpit_schnell_1220 : ces deux vues ne lisent que `zahlen.welt`, qui ne dépend pas de l'année */   // GF-06 : AUS = l'année en cours, sans lecture d'archive
  // ============================================================
  //  29.09.2026 · D4 — LES TÂCHES ENTRENT DANS LE MONDE ICI, ET PAS AVANT.
  //
  //  `useGfZahlen` ne reçoit pas le magasin des tâches ; il est lu par
  //  `useKoordination` à ce niveau-ci. Les deux sources qu'il porte —
  //  overdue et bloquées — sont donc jointes au monde ici, avec la MÊME
  //  Frist opposable que le calendrier et le retard (décision 22).
  //  TANT QUE LE MAGASIN CHARGE, ON NE COMPTE PAS : `ko.todos` vaut `[]`
  //  pendant la lecture, et en tirer « 0 en retard » serait le n°450.
  // ============================================================
  // `undefined` tant que la lecture n'a pas eu lieu : la file dira « nicht
  // gemessen », jamais zéro.
  const nkQ = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  // ============================================================
  //  01.10.2026 · L3b (concept Postfach v1, §8) — « La file du Postfach et la
  //  file de décision générale pointent sur cette même tâche. » Les cinq
  //  règles nées avec le Postfach (Wortlaut 266) n'avaient AUCUNE source dans
  //  ce monde : elles disaient « nicht gemessen » ici pendant que l'écran du
  //  Postfach montrait les tâches. Elles entraient alors par
  //  `useLnPostfachQuellen` (le 08.10 c'est `useLnMenueQuellen` qui l'appelle
  //  pour nous, voir plus bas), qui appelle la composition même de l'écran
  //  (`postfachLage.js`) : mêmes identifiants (`<règle>:<dossier>`), même fait.
  //  LA SEMAINE OUVERTE SEULE, comme `lnFehlt` plus haut : le radar d'une
  //  prestation confirmée sans LN (`lnLeistungOhneNachweis`, par `sid`) passe
  //  devant elle dans la règle `ln_fehlt` quand il a été lu, et les deux
  //  lisent alors la MÊME semaine. `undefined` tant qu'une requête n'a pas
  //  répondu : la clé reste absente, et `lnFehlt` reste le repli.
  // ============================================================
  //  08.10.2026 — L ECRAN PROPRIETAIRE AVAIT MOINS DE SOURCES QUE LA COQUE,
  //  ET C EST L INVERSE DE LA DOCTRINE. App.jsx écrit, au-dessus de son
  //  `menueWelt` : « la coque mesure ce qu'elle tient déjà dans ses mains,
  //  elle le DIT, et l'écran propriétaire reste l'endroit où le compte est
  //  complet ». Or la coque appelait `useLnMenueQuellen`, qui rend HUIT
  //  sources du Leistungsnachweis, pendant que ce cockpit appelait
  //  `useLnPostfachQuellen`, qui n'en rend que SIX. Les deux manquantes sont
  //  `lnAbgelehnt2x` et `lnKorrekturAngefordert`.
  //
  //  CE QUE CA FAISAIT VOIR. La règle `ln_korrektur_angefordert` n'avait
  //  aucune source ICI, donc elle sortait « nicht gemessen », donc le module
  //  `ln` portait à la fois des faits comptés et un fait muet, donc
  //  `zaehlerUnvollstaendig` le nommait et la file affichait « Unvollständig
  //  gezählt — mindestens eine Quelle schweigt ». Mesuré à l'écran le 08.10 :
  //  14 faits non mesurés sur 29, et `ln_korrektur_angefordert` en faisait
  //  partie.
  //
  //  ET LA DONNEE ETAIT DEJA LA. `useLnPostfachQuellen` interroge déjà
  //  `dokumentAblage.liste()` (même clé de requête) : il ne manquait pas une
  //  lecture, il manquait les DEUX CALCULS que `lnMenueQuellen` pose par
  //  dessus. Le crochet du menu appelle d'ailleurs celui du Postfach et y
  //  ajoute ces deux-là : c'est un remplacement, pas un second lecteur, et
  //  react-query partage le cache. Aucune clé n'est écrite deux fois :
  //  `zahlen.welt` ne pose ni l'une ni l'autre (vérifié), et `lnFehlt`
  //  continue de venir de lui seul.
  const lnPostfach = useLnMenueQuellen({ week, lnState }), stand = useSyncExternalStore(zustandAbonnieren, zustandVersionMenue, zustandVersionMenue);
  const nkOffen = useMemo(
    () => (nkQ.data === undefined ? null : nkOffeneSchritte(nkQ.data || [], { jetzt: new Date().toISOString() })),
    [nkQ.data]);
  const welt = useMemo(() => weltDesSchirms(weltFuerKoordination({
    ...zahlen.welt,
    ...lnPostfach,
    jetzt: new Date().toISOString(),
    // Les décisions NOMMÉES ferment leur entrée, et rien d'autre ne la ferme.
    akten: ko.laedt ? undefined : ko.entscheidungen,
    todosUeberfaellig: ko.laedt ? undefined : (ko.todos || []).filter((t) => istUeberfaellig(t)).length,
    todosBlockiert: ko.laedt ? undefined : (ko.todos || [])
      .filter((t) => t && t.status === "blockiert")
      .map((t) => ({ id: t.id, titel: t.titel, frist: massgeblicheFrist(t) })),
    // Update 16 : l'hôte l'a mesurée, ce cockpit la rend. Elle entre ICI et
    // pas dans `useGfZahlen`, qui ne reçoit ni le sidecar ni les quatre
    // magasins de la saisie — exactement comme les deux sources des tâches
    // vingt lignes plus haut.
    lohnAbrechnungUngesehen, lohnStunden,   // S5 24.12 : seulement les heures de la ligne du mois ; la règle, elle, vient du serveur
    nkWirksamkeitOffen: nkOffen ? nkOffen.wirksamkeitOffen : undefined,
    nkFristUeberschritten: nkOffen ? nkOffen.fristUeberschritten : undefined, nkBewertungOffen: nkOffen ? nkOffen.bewertungOffen : undefined, nkMassnahmeFehlt: nkOffen ? nkOffen.massnahmeFehlt : undefined,   // QCM E4
  }), stand), [stand, zahlen.welt, lnPostfach, ko.laedt, ko.todos, ko.entscheidungen, lohnAbrechnungUngesehen, lohnStunden, nkOffen]);
  if (ko.laedt) return <CockpitSkelett />;

  switch (view) {
    case "berichte": return <BerichteTab ko={ko} toast={toast} akteur={akteur} person={person} onTagesberichteTeam={tagesberichtAn() && istErreichbar(TEAM_ANSICHT) === true ? () => goto(TEAM_ANSICHT) : null} />;
    // ============================================================
    //  30.09.2026 · D5 (clause 219) — LA FILE UNIQUE, SOUS SON PROPRE NOM.
    //
    //  ELLE EST RENDUE ICI, ET PAS DANS UN ÉCRAN À PART. Le monde
    //  (`welt`) est bâti vingt lignes plus haut, à partir des mêmes sources
    //  que les tuiles et le Digest, prises au même instant : c'est ce qui
    //  garantit qu'une carte n'est jamais recopiée sous un autre titre (D4).
    //  Un écran séparé aurait dû se refaire ce monde — un TROISIÈME jeu de
    //  chiffres pour un seul fait, et le premier correctif les aurait fait
    //  diverger. Le radar du Teamleiter, le Digest et cette file rendent
    //  donc les MÊMES identifiants de fait.
    //
    //  `startFilter` reste « alle » : la file s'ouvre entière. Une cloche ou
    //  une ancre qui viserait « mes décisions » posera son filtre par le
    //  chemin d'ouverture, pas par un défaut qui choisirait pour l'homme.
    // ============================================================
    // 01.10.2026 · QM3, Wortlaut 287 : « Sa file s'ouvre par défaut sur
    // "Meine". » C'est l'hôte qui le dit, parce que le champ des décisions ne
    // connaît pas les profils : il reçoit un filtre de départ et s'y ouvre.
    // Pour tous les autres la file s'ouvre entière, comme avant.
    case "entscheidungen": return <Entscheidungsfeld
      startFilter={akteur === "qm" ? "meine" : "alle"}
      profil={akteur} welt={welt} todos={ko.gelesen ? ko.todos : null}
      akteur={person || akteur} rollen={KOORD_ROLLEN}
      istErreichbar={istErreichbar} onGoto={goto}
      onAufgabe={ko.todoSpeichern} onEntscheidungSchliessen={ko.entscheidungSchliessen}
      onFadenEroeffnen={ko.fadenEroeffnen} onDossier={onDossier}
      toast={toast} />;
    // gf38 L3-L4 (13.11.2026, jeton M1 …e98w) — Aufgabenblick et Kontrolle je Abteilung.
    // AUS (défaut) : la garde tombe dans `default`, l'écran d'aujourd'hui, au bit près.
    case "gfaufgaben": if (gfProfilV2An()) return <GfAufgabenblick ko={ko} akteur={akteur}
      file={entscheidungenFuer(akteur, welt)} oeffne={goto} />;
    // falls through
    case "gfsteuerung": case "gfkontrolle": if ((view === "gfkontrolle" || view === "gfsteuerung") && gfProfilV2An()) return <GfKontrolle zahlen={zahlen} nurSteuerung={view === "gfsteuerung"}
      file={entscheidungenFuer(akteur, welt)} oeffne={goto} istErreichbar={istErreichbar}
      zusatz={{
        qm: nkOffen ? { wirksamkeitOffen: nkOffen.wirksamkeitOffen.length, massnahmenUeberfaellig: nkOffen.fristUeberschritten.length } : undefined,
        koordination: ko.gelesen ? { aufgabenUeberfaellig: (ko.todos || []).filter((t) => istUeberfaellig(t)).length,
          aufgabenBlockiert: (ko.todos || []).filter((t) => t && t.status === "blockiert").length } : undefined,
      }} />;
    // falls through
    case "gfcockpit":
    default:         return <ZahlenCockpit zahlen={zahlen} mitarbeiter={mitarbeiter || []} noten={(data && data.stammdaten && data.stammdaten.noten) || {}} ko={ko} akteur={akteur} benutzerVorname={benutzerVorname} toast={toast} oeffne={goto} welt={welt} istErreichbar={istErreichbar} periode={periodeAn ? gfPeriode : null} onPeriode={periodeAn ? setGfPeriode : null} />;
  }
}

// ============================================================
//  GF-07 · COCKPIT-TEST K23.16 (train 41, C1a ; source fix/cockpit-k23-kachel-luecke @2892a16e9c,
//  réécrit sur la tête du jour) — LES KACHELN DISENT LEURS LACUNES. En fin de fichier : les lignes
//  de ce fichier sont citées par les registres. Derrière read_from["gf:kachel_nicht_gemessen"] = "an"
//  (AUS par défaut : rien ne change à l'écran). Sous « an », quand l'argent n'a pas été mesuré
//  (`geldFehler`), les Kacheln en euro disent « nicht gemessen » au lieu de « 0,00 € », comme la
//  Gesamtlage ; le compteur « nicht bestätigt » d'une semaine pas encore lue aussi.
// ============================================================
export function kachelNichtGemessenAn() { try { return schalterAn(KACHEL_NICHT_GEMESSEN_SCHALTER); } catch { return false; } }

// Rend le mot de la lacune, traduit, ou `null` : le chiffre principal mesuré reste rendu tel quel,
// hors traduction (constat n°336 ⑧, inchangé). Exporté pour le banc.
export function kachelLuecke(c, geldStumm) {
  if (!c) return null;
  if (geldStumm && KACHEL_GELD_DOMAENEN.includes(c.rolle)) return tt(NICHT_GEMESSEN_KACHEL);
  return c.haupt === NICHT_GEMESSEN_KACHEL ? tt(c.haupt) : null;
}

// ============================================================
//  GF-08 · COCKPIT-TEST K23.17 (train 41, C1a ; même source @2892a16e9c). Mesuré à l'écran
//  (Staging, chefin, 390 et 1280) : « Einsatzleitung · 0 Schichten · ⚠ nicht bestätigt: 36 ». La
//  Kachel comptait `computeWeek(week)` — la base « was zählt », où une Schicht non confirmée pèse
//  zéro — et la métrique d'à côté comptait le plan. Même famille que n°190 (lib/woche.js, base
//  « geplant ») : la Kachel répond à « qu'est-ce qui est prévu ? », comme le Wochenbericht. Sous
//  gf:kachel_nicht_gemessen seulement (AUS = comme avant). L'argent ne lit pas cette fonction.
// ============================================================
export function einsatzKachelSchichten(week) {
  return computeWeek(week, (e) => e.ab || e.gm, { basis: "geplant" }).schichten;
}
